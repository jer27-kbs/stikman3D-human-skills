// Places library recordings in space and sums them into independent stems. Node only.
import { join } from 'node:path';
import { clamp, rnd, type V3 } from '../ease.ts';
import type { Timing } from '../episode.ts';
import { dot, len, norm, sub } from '../rig.ts';
import { detect, type Hit } from './events.ts';
import { amp, db, decode, DIR, load, SR, type Sound, type Take } from './library.ts';
import { playScore } from './score.ts';
import { TRACKS, type AudioScene, type Space, type Spec, type Track } from './scene.ts';

type Stereo = [Float32Array, Float32Array];
export type Placed = { at: number; frame: number; track: Track; cause: string; sound: string; take: number; db: number; pan: number; metres: number; peakAt: number };
/** Level of a hit at 0 dB and at the reference distance: its loudest 50 ms, in dBFS. */
const HIT = -24, BED = -30, TONE = -27, REF = 5;
const SPACES: Record<Space, { rt: number; wet: number; bright: number; pre: number }> = {
  open: { rt: 0.25, wet: -30, bright: 3500, pre: 0.012 }, street: { rt: 0.85, wet: -21, bright: 3000, pre: 0.022 },
  room: { rt: 0.38, wet: -17, bright: 4500, pre: 0.006 }, hall: { rt: 1.7, wet: -13, bright: 3800, pre: 0.02 },
};

const files = new Map<string, Float32Array[]>();
const audio = (s: Sound) => { if (!files.has(s.id)) files.set(s.id, decode(join(DIR, s.file))); return files.get(s.id)!; };
const mono = (c: Float32Array[]) => (c.length === 1 ? c[0] : c[0].map((v, i) => (v + c[1][i]) / 2));
const lowpass = (x: Float32Array, hz: number) => { const k = 1 - Math.exp((-2 * Math.PI * hz) / SR); let y = 0, z = 0; return x.map((v) => { y += k * (v - y); z += k * (y - z); return z; }); };
const highpass = (x: Float32Array, hz: number) => { const l = lowpass(x, hz); return x.map((v, i) => v - l[i]); };
const at = (x: Float32Array, p: number) => { const i = Math.floor(p), f = p - i; return i < 0 || i + 1 >= x.length ? 0 : x[i] * (1 - f) + x[i + 1] * f; };

/** Every library sound that answers a spec. Attribution-free recordings win; generated ones are used only when nothing else exists. */
let library: Sound[] | undefined;
export function choose(spec: Spec): Sound[] {
  library ??= load();
  const [kind, material] = spec.split('/'), all = library.filter((s) => s.kind === kind || s.id === spec);
  let c = all.filter((s) => s.id === spec || !material || s.material === material);
  if (!c.length) throw new Error(`no "${spec}" in the sound library${all.length ? ` (${kind} exists as: ${[...new Set(all.map((s) => s.material ?? 'plain'))].join(', ')})` : ''}.\nFind one: node scripts/sounds.ts search ${kind} ${material ?? ''}`);
  for (const rule of [(s: Sound) => s.origin === 'recorded', (s: Sound) => !s.attribution]) if (c.some(rule)) c = c.filter(rule);
  return c;
}

/** What the camera hears of a point: level, side, dullness. */
function hear(scene: AudioScene, p: V3, t: number) {
  const c = scene.camera(t), d = sub(p, c.pos), m = Math.max(0.6, len(d)), f = norm(sub(c.look, c.pos)), right = norm([-f[2], 0, f[0]]);
  const side = dot(norm(d), right), occ = clamp(scene.occlusion?.(p, t) ?? 0);
  // A phone frame is about 20 degrees wide: widen it, but never to a hard side.
  return { metres: m, pan: clamp(side * 2.1, -0.75, 0.75), db: -20 * Math.log10(m / REF) - occ * 9, cut: clamp(17000 / (1 + (m / 14) ** 2), 900, 17000) * (1 - occ) ** 2 + 700 * occ };
}
const sides = (pan: number): [number, number] => [Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2, Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2];

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, cr = new Float64Array(h), ci = new Float64Array(h); for (let k = 0; k < h; k++) { cr[k] = Math.cos((-2 * Math.PI * k) / L); ci[k] = Math.sin((-2 * Math.PI * k) / L); }
    for (let i = 0; i < n; i += L) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, x = re[b] * cr[k] - im[b] * ci[k], y = re[b] * ci[k] + im[b] * cr[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
function convolve(x: Float32Array, h: Float32Array): Float32Array {
  let n = 1; while (n < x.length + h.length) n <<= 1;
  // Both inputs are real: pack one in each part, multiply once.
  const re = new Float64Array(n), im = new Float64Array(n); re.set(x); im.set(h); fft(re, im);
  const a = new Float64Array(n), b = new Float64Array(n);
  for (let k = 0; k < n; k++) { const j = (n - k) & (n - 1), xr = (re[k] + re[j]) / 2, xi = (im[k] - im[j]) / 2, hr = (im[k] + im[j]) / 2, hi = (re[j] - re[k]) / 2; a[k] = xr * hr - xi * hi; b[k] = -(xr * hi + xi * hr); }
  fft(a, b); // inverse through conjugation
  return Float32Array.from({ length: x.length }, (_, i) => a[i] / n);
}
/** Diffuse outdoor or indoor tail with a few early reflections, unit energy. */
function impulse(s: Space, seed: number): Float32Array {
  const { rt, bright, pre } = SPACES[s], n = Math.round((rt + pre) * 1.1 * SR), h = new Float32Array(n), p = Math.round(pre * SR);
  for (let i = p; i < n; i++) h[i] = (rnd(i * 1.37 + seed) * 2 - 1) * Math.exp((-6.9 * (i - p)) / (rt * SR)) * Math.min(1, (i - p) / (0.02 * SR));
  const o = lowpass(h, bright);
  for (let k = 0; k < 6; k++) o[p + Math.round(rnd(seed + k * 9) * 0.05 * SR)] += (k % 2 ? -1 : 1) * 0.12 * (1 - k / 8);
  const e = Math.sqrt(o.reduce((a, v) => a + v * v, 0));
  return o.map((v) => v / e);
}

export function mix(ep: Timing): { stems: Record<Track, Stereo>; placed: Placed[]; hits: Hit[]; used: Sound[] } {
  const scene = ep.audio, N = Math.round(ep.duration * SR), hits = detect(ep), placed: Placed[] = [], used = new Set<Sound>();
  const blank = (): Stereo => [new Float32Array(N), new Float32Array(N)];
  const stems = Object.fromEntries(TRACKS.map((k) => [k, blank()])) as Record<Track, Stereo>, sends = Object.fromEntries(TRACKS.map((k) => [k, blank()])) as Record<Track, Stereo>;
  const last = new Map<string, string>(); let seed = 1;

  const hit = (spec: Spec, time: number, track: Track, level: number, pos: V3 | undefined, cause: string, o: { note?: number; length?: number; fadeIn?: number; centre?: boolean } = {}) => {
    seed++;
    const wanted = o.note === undefined ? undefined : 440 * 2 ** ((o.note - 69) / 12), pool = choose(spec);
    // Notes use the nearest recorded pitch. Everything else picks a different take each time.
    let options: { s: Sound; k: number; take: Take }[] = wanted
      ? [pool.filter((s) => s.hz).sort((a, b) => Math.abs(Math.log(a.hz! / wanted)) - Math.abs(Math.log(b.hz! / wanted)))[0]].map((s) => ({ s, k: 0, take: s.takes[0] }))
      : pool.flatMap((s) => s.takes.map((take, k) => ({ s, k, take })));
    if (options.length > 1) options = options.filter((x) => `${x.s.id}:${x.k}` !== last.get(spec));
    const { s, k, take } = options[Math.floor(rnd(seed * 3.1) * options.length)];
    last.set(spec, `${s.id}:${k}`); used.add(s);
    const rate = wanted ? wanted / s.hz! : 1 + (rnd(seed * 5.7) - 0.5) * 0.07, vary = wanted ? 0 : (rnd(seed * 7.3) - 0.5) * 3;
    const src = mono(audio(s)), h = pos ? hear(scene, pos, time) : { metres: REF, pan: 0, db: 0, cut: 17000 };
    const dur = Math.min((take.end - take.start) / rate, o.length ?? 1e9), n = Math.round(dur * SR), lead = (take.at - take.start) / rate;
    const x = new Float32Array(n), fi = Math.max(0.003, o.fadeIn ?? 0), fo = Math.min(wanted ? 1.2 : 0.2, dur * 0.55);
    for (let i = 0; i < n; i++) x[i] = at(src, (take.start + (i / SR) * rate) * SR) * Math.min(1, i / SR / fi) * Math.sin((Math.PI / 2) * clamp((dur - i / SR) / fo)) ** 2;
    // Some takes hide a knock after the measured attack: level the take on its loudest 50 ms, wherever it is.
    let top = 0; if (!wanted) for (let i = 0, sum = 0, W = Math.round(0.05 * SR); i < n; i++) { sum += x[i] ** 2 - (i >= W ? x[i - W] ** 2 : 0); if (sum > top) top = sum; }
    const over = wanted ? 0 : Math.max(0, 10 * Math.log10(Math.max(1e-12, top / (0.05 * SR))) - take.db);
    const y = lowpass(wanted ? x : highpass(x, 70), h.cut), g = amp((wanted ? TONE : HIT) - take.db - over + level + h.db + vary), [gl, gr] = sides(h.pan);
    const start = Math.round((time - lead) * SR), late = Math.round(Math.abs(h.pan) * 0.00035 * SR); let peak = 0, pk = 0;
    for (let i = 0; i < n; i++) {
      const v = y[i] * g, l = start + i + (h.pan > 0 ? late : 0), r = start + i + (h.pan < 0 ? late : 0);
      if (l >= 0 && l < N) { stems[track][0][l] += v * gl; sends[track][0][l] += v; }
      if (r >= 0 && r < N) { stems[track][1][r] += v * gr; sends[track][1][r] += v; }
      if (Math.abs(v) > peak) { peak = Math.abs(v); pk = start + i; }
    }
    placed.push({ at: +time.toFixed(4), frame: Math.round(time * 30), track, cause, sound: s.id, take: k, db: +(level + h.db + vary).toFixed(1), pan: +h.pan.toFixed(2), metres: +h.metres.toFixed(1), peakAt: +(pk / SR).toFixed(4) });
  };

  // 1. Whatever the animation does.
  for (const e of hits) {
    if (scene.hush?.some((q) => e.at > q.at - 0.05 && e.at < q.until)) continue;
    const loud = 14 * Math.log10(Math.max(0.1, e.strength) / 0.8);
    if (e.type === 'foot') { const m = scene.surface(e.pos, e.at); for (const [spec, d] of typeof m === 'string' ? [[m, 0] as [Spec, number]] : m) hit(spec, e.at, 'foley', d + loud, e.pos, `${e.who} ${e.what} lands`); }
    else if (e.type === 'move') { const c = scene.cloth?.[e.who] ?? -9; if (Number.isFinite(c)) hit('cloth', Math.max(0, e.at - 0.06), 'foley', c + loud, e.pos, `${e.who} moves (${e.what})`, { fadeIn: 0.04 }); }
    else if (e.type === 'sit') { if (scene.seat) hit(scene.seat, e.at, 'object', -6 + loud, e.pos, `${e.who} sits`); }
    else if (e.sound) hit(e.sound, e.at, 'object', loud, e.pos, e.what);
  }
  // 2. Placed sounds and notes.
  for (const s of scene.shots ?? []) hit(s.sound, s.at, s.track ?? (s.note !== undefined ? 'music' : 'object'), s.db ?? 0, typeof s.pos === 'function' ? s.pos(s.at) : s.pos, s.why, s);
  // 3. Beds: looped with crossfades, steered every 10 ms.
  for (const [bi, b] of scene.beds.entries()) {
    const s = choose(b.sound)[0], c = audio(s), take = s.takes[0], [stemL, stemR] = stems[b.track ?? 'ambience'], S = sends[b.track ?? 'ambience']; used.add(s);
    const X = Math.round(1.2 * SR), L = Math.round((take.end - take.start) * SR) - X;
    const read = (src: Float32Array, shift: number) => { const o = new Float32Array(N), base = Math.round(take.start * SR); for (let i = 0; i < N; i++) { const p = (i + shift) % L, v = src[base + p]; o[i] = p < X ? v * Math.sin((p / X) * (Math.PI / 2)) + src[base + p + L] * Math.cos((p / X) * (Math.PI / 2)) : v; } return highpass(o, 45); };
    // A mono recording surrounds us by playing two different moments of it left and right.
    const l = read(c[0], X + bi * 7919), r = b.pos ? l : c.length > 1 ? read(c[1], X + bi * 7919) : read(c[0], X + bi * 7919 + Math.round(L * 0.47));
    let yl = 0, yr = 0, zl = 0, zr = 0, g0 = -1, p0 = 0; const H = 480;
    for (let i = 0; i < N; i += H) {
      const t = i / SR, h = b.pos ? hear(scene, b.pos(t), t) : { db: 0, pan: 0, cut: 17000 }, occ = clamp(b.occlusion?.(t) ?? 0);
      const g = amp(BED - take.db + b.db(t) + h.db - occ * 8) * clamp(t / (b.fadeIn ?? 0.08) + 0.02) * clamp((ep.duration - t - 0.01) / (b.fadeOut ?? 0.6)), k = 1 - Math.exp((-2 * Math.PI * Math.min(h.cut, 17000 * (1 - occ) ** 2 + 800)) / SR);
      if (g0 < 0) { g0 = g; p0 = h.pan; }
      for (let j = 0; j < H && i + j < N; j++) {
        const u = j / H, G = g0 + (g - g0) * u, [a, d] = sides(p0 + (h.pan - p0) * u);
        yl += k * (l[i + j] - yl); zl += k * (yl - zl); yr += k * (r[i + j] - yr); zr += k * (yr - zr);
        stemL[i + j] += zl * G * a; stemR[i + j] += zr * G * d;
        if (b.pos) { S[0][i + j] += zl * G * 0.5; S[1][i + j] += zr * G * 0.5; }
      }
      g0 = g; p0 = h.pan;
    }
  }
  // 4. The place answers. Recorded ambience already contains its own space.
  const wet = SPACES[scene.space].wet;
  for (const k of TRACKS) for (const c of [0, 1]) {
    if (!sends[k][c].some((v) => v !== 0)) continue;
    const w = convolve(sends[k][c], impulse(scene.space, 11 + c * 31)), g = amp(wet + (k === 'music' || k === 'texture' ? 9 : 6));
    for (let i = 0; i < N; i++) stems[k][c][i] += w[i] * g;
  }
  // 5. A finished piece of music is already mixed: it gets no room, and steps back under the film's own sounds.
  if (scene.score) playScore(scene.score, stems.music, [stems.foley, stems.object]);
  // No click at the last sample.
  for (const k of TRACKS) for (const c of [0, 1]) for (let i = 0; i < 2400; i++) stems[k][c][N - 1 - i] *= i / 2400;
  return { stems, placed: placed.sort((a, b) => a.at - b.at), hits, used: [...used] };
}
export const rms = (x: Stereo, a = 0, b = x[0].length) => { let s = 0; for (const c of x) for (let i = a; i < b; i++) s += c[i] ** 2; return db(Math.sqrt(s / (2 * (b - a)))); };
