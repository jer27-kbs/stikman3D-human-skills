// Library storage and measurement. Node only: never import this from a .tsx file.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const SR = 48000;
/** One library for every episode and project. */
export const DIR = process.env.STILL_HUMAN_SOUNDS ?? join(homedir(), '.claude', 'skills', 'still-human', 'sounds');
/** at = start of the attack (s), end = where it has decayed, db = level of its loudest 50 ms. */
export type Take = { start: number; at: number; end: number; db: number };
export type Sound = {
  id: string; kind: string; material?: string; type: 'hit' | 'bed' | 'tone'; tags: string[]; file: string; seconds: number; channels: number;
  takes: Take[]; hz?: number; title: string; author: string; source: string; license: string; licenseUrl: string; attribution: boolean; origin: 'recorded' | 'generated'; added: string;
};
const file = () => join(DIR, 'library.json');
export const load = (): Sound[] => (existsSync(file()) ? JSON.parse(readFileSync(file(), 'utf8')) : []);
export const save = (s: Sound[]) => { mkdirSync(DIR, { recursive: true }); writeFileSync(file(), JSON.stringify(s.sort((a, b) => (a.id < b.id ? -1 : 1)), null, 1)); };

export function decode(path: string): Float32Array[] {
  const p = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', path], { encoding: 'utf8' });
  const n = Math.min(2, parseInt(p.stdout, 10) || 1);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path, '-map', '0:a:0', '-ac', String(n), '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`cannot decode ${path}: ${r.stderr ?? 'ffmpeg not found'}`);
  const x = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.byteLength));
  return Array.from({ length: n }, (_, c) => Float32Array.from({ length: x.length / n }, (_, i) => x[i * n + c]));
}
export const interleave = (ch: ArrayLike<number>[]) => { const n = ch.length, o = new Float32Array(ch[0].length * n); for (let c = 0; c < n; c++) for (let i = 0; i < ch[c].length; i++) o[i * n + c] = ch[c][i]; return Buffer.from(o.buffer); };
export function encodeFlac(ch: Float32Array[], out: string) {
  mkdirSync(DIR, { recursive: true });
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', String(ch.length), '-i', '-', '-sample_fmt', 's16', '-c:a', 'flac', out], { input: interleave(ch), maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(String(r.stderr));
}
export const db = (x: number) => 20 * Math.log10(Math.max(1e-9, x));
export const amp = (d: number) => 10 ** (d / 20);

/** RMS envelope in 5 ms hops, after removing rumble so that handling noise is not taken for an event. */
export function envelope(ch: Float32Array[], hop = 240): Float32Array {
  const n = Math.floor(ch[0].length / hop), e = new Float32Array(n), k = 1 - Math.exp((-2 * Math.PI * 90) / SR);
  for (const c of ch) { let lp = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = i * hop; j < (i + 1) * hop; j++) { lp += k * (c[j] - lp); s += (c[j] - lp) ** 2; } e[i] += s / hop / ch.length; } }
  return e.map(Math.sqrt);
}
const quantile = (a: ArrayLike<number>, q: number) => Array.from(a).sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(q * a.length))];

/** hit: one take per isolated event. bed: the steadiest long stretch. tone: a single pitched note, with its frequency. */
export function analyse(ch: Float32Array[], type: Sound['type']): Pick<Sound, 'seconds' | 'channels' | 'takes' | 'hz'> {
  const hop = 240, dt = hop / SR, env = envelope(ch, hop), seconds = ch[0].length / SR, base = { seconds, channels: ch.length };
  const level = (a: number, b: number) => { let s = 0; for (let i = a; i < b; i++) s += env[i] ** 2; return db(Math.sqrt(s / Math.max(1, b - a))); };
  if (type === 'bed') {
    const need = Math.min(env.length, Math.round(Math.max(6, Math.min(20, seconds * 0.8)) / dt));
    let best = { a: 0, v: Infinity };
    for (let a = 0; a + need <= env.length; a += 50) { const w: number[] = []; for (let i = a; i + 100 <= a + need; i += 100) w.push(level(i, i + 100)); const m = w.reduce((x, y) => x + y, 0) / w.length, v = Math.max(...w.map((x) => Math.abs(x - m))); if (v < best.v) best = { a, v }; }
    return { ...base, takes: [{ start: best.a * dt, at: best.a * dt, end: (best.a + need) * dt, db: level(best.a, best.a + need) }] };
  }
  const floor = quantile(env, 0.25), peak = quantile(env, 0.997), on = Math.max(floor * 3, peak * 0.16), takes: Take[] = [];
  for (let i = 1; i < env.length; i++) {
    if (env[i] < on || env[i - 1] >= on) continue;
    let p = i; for (let j = i; j < Math.min(env.length, i + 30); j++) if (env[j] > env[p]) p = j;
    const quiet = Math.max(floor * 1.5, env[p] * 0.05), max = 0.7 / dt;
    if (type === 'tone') { takes.push({ start: Math.max(0, i * dt - 0.02), at: i * dt, end: Math.min(seconds, i * dt + 12), db: level(Math.max(0, p - 5), Math.min(env.length, p + 5)) }); break; }
    let e = p; while (e < env.length - 1 && e - i < max && !(env[e] < quiet && env[Math.min(env.length - 1, e + 4)] < quiet)) e++;
    let a = i; while (a > 0 && i - a < 6 && env[a - 1] > floor * 1.3) a--;
    // A heel tick can precede the real contact: the ear times the hit on the main attack.
    let main = i; while (main < p && env[main] < env[p] * 0.45) main++;
    if (Math.max(env[main], env[main + 1] ?? 0, env[main + 2] ?? 0) < env[p] * 0.6) while (main < p && env[main] < env[p] * 0.75) main++; // soft scrape first, contact after
    takes.push({ start: Math.max(0, a * dt - 0.004), at: main * dt, end: e * dt, db: level(Math.max(0, p - 5), Math.min(env.length, p + 5)) });
    i = Math.max(p + 24, Math.min(e, p + 60));
  }
  // Keep the clear ones: weak half-events and clicks sound like mistakes when they are placed alone.
  const top = Math.max(...takes.map((t) => t.db)), good = takes.filter((t) => t.db > top - 14 && t.end - t.start > 0.03).slice(0, 40);
  // Leave room for the natural decay: up to 0.3 s, but never into the next event.
  for (const t of good) { const next = Math.min(seconds, ...takes.filter((n) => n.at > t.at).map((n) => n.start)); t.end = type === 'tone' ? t.end : Math.max(t.end, Math.min(t.at + 0.3, next)); }
  return { ...base, takes: type === 'tone' ? good.slice(0, 1) : good, ...(type === 'tone' && good[0] ? { hz: pitch(ch[0], good[0].at + 0.08) } : {}) };
}
/** Fundamental by normalised autocorrelation, 50-1200 Hz. */
function pitch(x: Float32Array, at: number) {
  const s = Math.round(at * SR), N = 6000, c = (l: number) => { let a = 0, b = 0, d = 0; for (let i = s; i < s + N; i++) { a += x[i] * x[i + l]; b += x[i] ** 2; d += x[i + l] ** 2; } return a / Math.sqrt(b * d + 1e-12); };
  const v: number[] = []; let best = 0;
  for (let l = 40; l < 960; l++) { v[l] = c(l); best = Math.max(best, l > 45 ? v[l] : 0); }
  for (let l = 46; l < 959; l++) if (v[l] > best * 0.93 && v[l] >= v[l - 1] && v[l] >= v[l + 1]) { const d = (v[l - 1] - v[l + 1]) / (2 * (v[l - 1] - 2 * v[l] + v[l + 1]) || 1); return Math.round((SR / (l + d)) * 100) / 100; }
  return undefined;
}
