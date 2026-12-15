/**
 * Extracts top N visually distinct dominant HEX colors from an image or canvas.
 */

function toHex(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
}

function colorDistSq(a: [number, number, number], b: [number, number, number]): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

export function extractPaletteFromImageData(
  imageData: ImageData,
  maxColors = 5
): string[] {
  const data = imageData.data;
  const buckets = new Map<
    string,
    { count: number; rSum: number; gSum: number; bSum: number; satWeight: number }
  >();

  // Step through pixels (stride for speed)
  for (let i = 0; i < data.length; i += 16) {
    const a = data[i + 3];
    if (a < 120) continue; // ignore transparent pixels
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const qr = r >> 4;
    const qg = g >> 4;
    const qb = b >> 4;
    const key = `${qr}-${qg}-${qb}`;

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    const weight = 1 + sat * 1.4;

    const existing = buckets.get(key);
    if (existing) {
      existing.count += 1;
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.satWeight += weight;
    } else {
      buckets.set(key, {
        count: 1,
        rSum: r,
        gSum: g,
        bSum: b,
        satWeight: weight,
      });
    }
  }

  const sorted = Array.from(buckets.values()).sort(
    (a, b) => b.satWeight - a.satWeight
  );

  const chosen: [number, number, number][] = [];
  for (const b of sorted) {
    const rgb: [number, number, number] = [
      b.rSum / b.count,
      b.gSum / b.count,
      b.bSum / b.count,
    ];
    if (chosen.every((c) => colorDistSq(c, rgb) > 2200)) {
      chosen.push(rgb);
      if (chosen.length >= maxColors) break;
    }
  }

  return chosen.map(([r, g, b]) => `#${toHex(r)}${toHex(g)}${toHex(b)}`);
}

export async function extractPaletteFromUrl(
  url: string,
  maxColors = 5
): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const w = 96;
        const h = Math.max(1, Math.round((img.height / Math.max(1, img.width)) * w));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve([]);
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        resolve(extractPaletteFromImageData(imageData, maxColors));
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => resolve([]);
    img.src = url;
  });
}

/**
 * Simple real-time chroma key (green or blue screen) with spill suppression.
 */
export function applyChromaKeyToImageData(
  imageData: ImageData,
  mode: "green" | "blue",
  tolerance: number, // 0..100
  spill: number // 0..100
): void {
  const data = imageData.data;
  const thresh = (tolerance / 100) * 145 + 15;
  const softness = 32;
  const spillFactor = spill / 100;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const keyDiff =
      mode === "green"
        ? g - Math.max(r, b)
        : b - Math.max(r, g);

    if (keyDiff > thresh) {
      data[i + 3] = 0;
    } else if (keyDiff > thresh - softness) {
      const alphaScale = (thresh - keyDiff) / softness;
      data[i + 3] = Math.round(data[i + 3] * Math.max(0, Math.min(1, alphaScale)));
      if (spillFactor > 0) {
        if (mode === "green") {
          data[i + 1] = Math.round(g - keyDiff * spillFactor * 0.7);
        } else {
          data[i + 2] = Math.round(b - keyDiff * spillFactor * 0.7);
        }
      }
    } else if (spillFactor > 0 && keyDiff > 10) {
      if (mode === "green") {
        data[i + 1] = Math.round(g - keyDiff * spillFactor * 0.45);
      } else {
        data[i + 2] = Math.round(b - keyDiff * spillFactor * 0.45);
      }
    }
  }
}
