/**
 * Basic on-device speaker check. Builds a voiceprint from MFCC statistics (means and standard
 * deviations of coefficients 1–12 over voiced frames) and compares recordings by cosine
 * similarity. Everything stays in the browser; the voiceprint never leaves the device.
 * This is a lightweight check, not a production-grade biometric.
 */

const SAMPLE_RATE = 16_000;
const FRAME = 400;      // 25 ms
const HOP = 160;        // 10 ms
const NFFT = 512;
const MELS = 26;
const CEPS = 13;
const STORAGE_KEY = "lpr.voiceprint.v1";

export type Voiceprint = { vector: number[]; samples: number };

async function decodeToMono16k(blob: Blob): Promise<Float32Array> {
  const buf = await blob.arrayBuffer();
  const ctx = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const decoded = await ctx.decodeAudioData(buf.slice(0));
  const length = Math.ceil(decoded.duration * SAMPLE_RATE);
  const off = new OfflineAudioContext(1, Math.max(1, length), SAMPLE_RATE);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const rendered = await off.startRendering();
  return rendered.getChannelData(0);
}

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < len / 2; k++) {
        const wr = Math.cos(ang * k), wi = Math.sin(ang * k);
        const ar = re[i + k + len / 2], ai = im[i + k + len / 2];
        const tr = ar * wr - ai * wi, ti = ar * wi + ai * wr;
        re[i + k + len / 2] = re[i + k] - tr; im[i + k + len / 2] = im[i + k] - ti;
        re[i + k] += tr; im[i + k] += ti;
      }
    }
  }
}

const hz2mel = (f: number) => 2595 * Math.log10(1 + f / 700);
const mel2hz = (m: number) => 700 * (10 ** (m / 2595) - 1);

let filters: Float64Array[] | null = null;
function melFilters(): Float64Array[] {
  if (filters) return filters;
  const lo = hz2mel(80), hi = hz2mel(SAMPLE_RATE / 2);
  const pts = Array.from({ length: MELS + 2 }, (_, i) => mel2hz(lo + ((hi - lo) * i) / (MELS + 1)));
  const bins = pts.map((f) => Math.floor(((NFFT + 1) * f) / SAMPLE_RATE));
  filters = Array.from({ length: MELS }, (_, m) => {
    const fl = new Float64Array(NFFT / 2 + 1);
    for (let k = bins[m]; k < bins[m + 1]; k++) fl[k] = (k - bins[m]) / Math.max(1, bins[m + 1] - bins[m]);
    for (let k = bins[m + 1]; k < bins[m + 2]; k++) fl[k] = (bins[m + 2] - k) / Math.max(1, bins[m + 2] - bins[m + 1]);
    return fl;
  });
  return filters;
}

function mfccFrames(pcm: Float32Array): number[][] {
  const fl = melFilters();
  const frames: { energy: number; c: number[] }[] = [];
  const win = Float64Array.from({ length: FRAME }, (_, i) => 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (FRAME - 1)));
  for (let start = 0; start + FRAME <= pcm.length; start += HOP) {
    const re = new Float64Array(NFFT), im = new Float64Array(NFFT);
    let energy = 0;
    for (let i = 0; i < FRAME; i++) {
      const pre = pcm[start + i] - 0.97 * (start + i > 0 ? pcm[start + i - 1] : 0);
      re[i] = pre * win[i];
      energy += pcm[start + i] ** 2;
    }
    fft(re, im);
    const power = Array.from({ length: NFFT / 2 + 1 }, (_, k) => (re[k] ** 2 + im[k] ** 2) / NFFT);
    const logMel = fl.map((f) => Math.log(1e-10 + f.reduce((s, w, k) => s + w * power[k], 0)));
    const c = Array.from({ length: CEPS }, (_, n) =>
      logMel.reduce((s, v, m) => s + v * Math.cos((Math.PI * n * (m + 0.5)) / MELS), 0));
    frames.push({ energy: energy / FRAME, c });
  }
  if (frames.length === 0) return [];
  const sorted = frames.map((f) => f.energy).sort((a, b) => a - b);
  const threshold = sorted[Math.floor(sorted.length * 0.4)]; // keep the louder 60%: voiced speech
  return frames.filter((f) => f.energy >= threshold && f.energy > 1e-6).map((f) => f.c.slice(1));
}

export async function embed(blob: Blob): Promise<number[]> {
  const frames = mfccFrames(await decodeToMono16k(blob));
  if (frames.length < 20) throw new Error("recording too short or too quiet");
  const dims = frames[0].length;
  const mean = Array.from({ length: dims }, (_, d) => frames.reduce((s, f) => s + f[d], 0) / frames.length);
  const std = Array.from({ length: dims }, (_, d) => Math.sqrt(frames.reduce((s, f) => s + (f[d] - mean[d]) ** 2, 0) / frames.length));
  return [...mean, ...std];
}

export function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

export function loadVoiceprint(): Voiceprint | null {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"); } catch { return null; }
}

export function saveVoiceprint(vectors: number[][]): Voiceprint {
  const dims = vectors[0].length;
  const vector = Array.from({ length: dims }, (_, d) => vectors.reduce((s, v) => s + v[d], 0) / vectors.length);
  const vp = { vector, samples: vectors.length };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vp));
  return vp;
}

export const clearVoiceprint = () => localStorage.removeItem(STORAGE_KEY);

export const VOICE_THRESHOLD = 0.85;
