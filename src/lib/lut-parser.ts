export interface ParsedCubeLut {
  title: string;
  size: number;
  domainMin: [number, number, number];
  domainMax: [number, number, number];
  // Flattened RGB triplets length = size^3 * 3 (order: R fastest, then G, then B per Adobe .cube spec)
  data: Float32Array;
}

export function parseCubeLut(text: string): ParsedCubeLut {
  const lines = text.split(/\r?\n/);
  let title = "Untitled LUT";
  let size = 0;
  let domainMin: [number, number, number] = [0, 0, 0];
  let domainMax: [number, number, number] = [1, 1, 1];
  const values: number[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    if (line.startsWith("TITLE")) {
      const match = line.match(/TITLE\s+"?([^"]+)"?/i);
      if (match) title = match[1].trim();
      continue;
    }
    if (line.startsWith("LUT_3D_SIZE")) {
      const parts = line.split(/\s+/);
      size = parseInt(parts[1] || "0", 10);
      continue;
    }
    if (line.startsWith("DOMAIN_MIN")) {
      const parts = line.split(/\s+/).slice(1).map(Number);
      if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
        domainMin = [parts[0], parts[1], parts[2]];
      }
      continue;
    }
    if (line.startsWith("DOMAIN_MAX")) {
      const parts = line.split(/\s+/).slice(1).map(Number);
      if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
        domainMax = [parts[0], parts[1], parts[2]];
      }
      continue;
    }
    if (/^[A-Z_]+/.test(line)) {
      continue;
    }

    const parts = line.split(/\s+/);
    if (parts.length >= 3) {
      const r = Number(parts[0]);
      const g = Number(parts[1]);
      const b = Number(parts[2]);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        values.push(r, g, b);
      }
    }
  }

  if (size <= 0) {
    const cubeRoot = Math.round(Math.cbrt(values.length / 3));
    size = cubeRoot > 1 ? cubeRoot : 2;
  }

  const expected = size * size * size * 3;
  const data = new Float32Array(expected);
  const copyLen = Math.min(values.length, expected);
  for (let i = 0; i < copyLen; i++) {
    data[i] = values[i];
  }

  return { title, size, domainMin, domainMax, data };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Applies a 3D .cube LUT to an ImageData buffer in-place using trilinear interpolation.
 * intensity: 0..1
 */
export function applyCubeLutToImageData(
  imageData: ImageData,
  lut: ParsedCubeLut,
  intensity = 1
): void {
  const { size, domainMin, domainMax, data: table } = lut;
  if (size < 2 || table.length < size * size * size * 3) return;

  const pixels = imageData.data;
  const maxIdx = size - 1;
  const invR = 1 / Math.max(1e-6, domainMax[0] - domainMin[0]);
  const invG = 1 / Math.max(1e-6, domainMax[1] - domainMin[1]);
  const invB = 1 / Math.max(1e-6, domainMax[2] - domainMin[2]);
  const strideG = size;
  const strideB = size * size;
  const mix = clamp01(intensity);

  const sample = (rI: number, gI: number, bI: number, ch: number) =>
    table[(bI * strideB + gI * strideG + rI) * 3 + ch];

  for (let i = 0; i < pixels.length; i += 4) {
    const origR = pixels[i] / 255;
    const origG = pixels[i + 1] / 255;
    const origB = pixels[i + 2] / 255;

    const rNorm = clamp01((origR - domainMin[0]) * invR) * maxIdx;
    const gNorm = clamp01((origG - domainMin[1]) * invG) * maxIdx;
    const bNorm = clamp01((origB - domainMin[2]) * invB) * maxIdx;

    const r0 = Math.floor(rNorm);
    const g0 = Math.floor(gNorm);
    const b0 = Math.floor(bNorm);
    const r1 = r0 < maxIdx ? r0 + 1 : maxIdx;
    const g1 = g0 < maxIdx ? g0 + 1 : maxIdx;
    const b1 = b0 < maxIdx ? b0 + 1 : maxIdx;

    const dr = rNorm - r0;
    const dg = gNorm - g0;
    const db = bNorm - b0;

    let outR = 0;
    let outG = 0;
    let outB = 0;

    for (let ch = 0; ch < 3; ch++) {
      const c000 = sample(r0, g0, b0, ch);
      const c100 = sample(r1, g0, b0, ch);
      const c010 = sample(r0, g1, b0, ch);
      const c110 = sample(r1, g1, b0, ch);
      const c001 = sample(r0, g0, b1, ch);
      const c101 = sample(r1, g0, b1, ch);
      const c011 = sample(r0, g1, b1, ch);
      const c111 = sample(r1, g1, b1, ch);

      const c00 = c000 + (c100 - c000) * dr;
      const c10 = c010 + (c110 - c010) * dr;
      const c01 = c001 + (c101 - c001) * dr;
      const c11 = c011 + (c111 - c011) * dr;

      const c0 = c00 + (c10 - c00) * dg;
      const c1 = c01 + (c11 - c01) * dg;
      const c = c0 + (c1 - c0) * db;

      if (ch === 0) outR = c;
      else if (ch === 1) outG = c;
      else outB = c;
    }

    const finalR = origR + (outR - origR) * mix;
    const finalG = origG + (outG - origG) * mix;
    const finalB = origB + (outB - origB) * mix;

    pixels[i] = Math.round(clamp01(finalR) * 255);
    pixels[i + 1] = Math.round(clamp01(finalG) * 255);
    pixels[i + 2] = Math.round(clamp01(finalB) * 255);
  }
}
