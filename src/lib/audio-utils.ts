/**
 * Client-side Web Audio utilities:
 * Slices an AudioBuffer by In/Out seconds, applies optional pitch/speed ratio
 * via OfflineAudioContext resampling, and encodes a standard 16-bit PCM WAV Blob.
 */

export async function exportTrimmedWavBlob(
  audioBuffer: AudioBuffer,
  startSec: number,
  endSec: number,
  playbackRate = 1
): Promise<Blob> {
  const safeStart = Math.max(0, Math.min(audioBuffer.duration, startSec));
  const safeEnd = Math.max(safeStart + 0.05, Math.min(audioBuffer.duration, endSec));
  const sourceDuration = safeEnd - safeStart;
  const rate = Math.max(0.5, Math.min(2, playbackRate));
  const outDuration = Math.max(0.05, sourceDuration / rate);

  const sampleRate = audioBuffer.sampleRate;
  const numChannels = Math.min(2, audioBuffer.numberOfChannels);
  const frameCount = Math.max(1, Math.ceil(outDuration * sampleRate));

  const offline = new OfflineAudioContext(numChannels, frameCount, sampleRate);
  const source = offline.createBufferSource();
  source.buffer = audioBuffer;
  source.playbackRate.value = rate;
  source.connect(offline.destination);
  source.start(0, safeStart, sourceDuration);

  const rendered = await offline.startRendering();
  return encodeAudioBufferToWav(rendered);
}

export function encodeAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i] || 0));
      view.setInt16(
        offset,
        sample < 0 ? sample * 0x8000 : sample * 0x7fff,
        true
      );
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}
