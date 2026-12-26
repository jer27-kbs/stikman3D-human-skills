// One wind for the whole picture: scarves, leaves, streaks, grass and bodies read the same function of time, so they always agree.
import { clamp, mix, rnd, seg, type V3 } from './ease.ts';
import { add, mul, norm, solve, sub, type Actor } from './rig.ts';

/** dir: where the air goes (unit, world); force: 0 calm, 0.3 breeze, 0.6 hard to walk, 1 storm. Must be continuous in time. */
export type Wind = (t: number) => { dir: V3; force: number };
/** A gust between 0 and 1: arrives fast, leaves slowly. */
export const gust = (t: number, at: number, hold = 0.6, rise = 0.3, fall = 1.1) => seg(t, at, at + rise) * (1 - seg(t, at + rise + hold, at + rise + hold + fall));
/** Air is never steady: a small irregular change around 1. */
export const breath = (t: number, seed = 0) => 1 + 0.09 * Math.sin(t * 2.3 + seed) + 0.06 * Math.sin(t * 5.1 + seed * 2.7) + 0.03 * Math.sin(t * 9.7 + seed * 1.3);

const STEP = 1 / 60, sums = new WeakMap<Wind, number[]>();
/** Metres the air has travelled since t = 0. Particles use it, never `t * force`: otherwise everything jumps when the wind changes. */
export function travelled(wind: Wind, t: number): number {
  let s = sums.get(wind); if (!s) sums.set(wind, (s = [0]));
  const i = Math.max(0, t) / STEP, n = Math.floor(i); while (s.length <= n + 1) { const k = s.length; s.push(s[k - 1] + 9 * wind((k - 0.5) * STEP).force * STEP); }
  return s[n] + (s[n + 1] - s[n]) * (i - n);
}
/** Points of a strip of cloth held at `root`: hangs in calm air, streams in wind, and the wave runs from the knot to the tip. heavy: 1 scarf, 0.5 ribbon, 2.5 blanket. */
export function streamer(root: V3, length: number, wind: Wind, t: number, o: { heavy?: number; n?: number; seed?: number } = {}): V3[] {
  const { heavy = 1, n = 10, seed = 0 } = o, out: V3[] = [root], d = length / n; let p = root;
  for (let i = 1; i <= n; i++) {
    const w = wind(Math.max(0, t - i * 0.022)), f = w.force, u = i / n, lift = Math.atan((5.5 * f * f + 0.6 * f) / heavy) * (0.72 + 0.28 * u), side: V3 = norm([-w.dir[2], 0, w.dir[0]]);
    const wave = travelled(wind, t) * 1.9 - i * 0.75 + seed, a = lift + (0.05 + 0.3 * u) * Math.min(1, f * 1.5) * Math.sin(wave), b = (0.03 + 0.34 * u) * Math.min(1, f * 1.4) * Math.sin(wave * 0.71 + 1.3);
    p = add(p, mul(norm(add(add(mul(w.dir, Math.sin(a)), [0, -Math.cos(a), 0]), mul(side, b))), d)); out.push(p);
  }
  return out;
}
/** The body answers: hips and chest go against the wind, knees bend, gusts are felt. Feet stay where they are. Call it after the pose, before the hands touch something. */
export function brace(a: Actor, wind: Wind, t: number, k = 1): Actor {
  const w = wind(t), late = wind(Math.max(0, t - 0.12)).force, f = Math.min(1.2, late) * k, c = Math.cos(a.yaw), s = Math.sin(a.yaw), x = w.dir[0] * c - w.dir[2] * s, z = w.dir[0] * s + w.dir[2] * c, p = a.pose, was = solve(p).chest;
  const shove = (w.force - late) * k, tremble = 0.012 * f * f * Math.sin(t * 27) + 0.02 * f * Math.sin(t * 7.3), lean = 0.34 * f - 0.9 * shove, move: V3 = [-x * 0.1 * f, -0.07 * f, -z * 0.1 * f];
  p.hip = add(p.hip, move); p.lean += -z * lean + tremble; p.side += -x * lean * 0.8; p.curl += 0.12 * f; p.headPitch += 0.16 * f;
const d = sub(solve(p).chest, was); p.handL = add(p.handL, d); p.handR = add(p.handR, d); return a;
}
export type Bit = { pos: V3; turn: V3; size: number; alpha: number };
/** Things carried by the wind, in a box around `at` (follow the camera with it). Each leaves on one side and comes back on the other, faded at both ends. */
export function carried(wind: Wind, t: number, count: number, o: { at?: V3; box?: V3; seed?: number; speed?: number; fall?: number } = {}): Bit[] {
  const { at = [0, 1.4, 0], box = [9, 4.5, 5], seed = 0, speed = 1, fall = 0.12 } = o, w = wind(t), way = travelled(wind, t) * speed, L = box[0];
  const side: V3 = norm([-w.dir[2], 0, w.dir[0]]);
  return Array.from({ length: count }, (_, i) => {
    const r = (k: number) => rnd(seed * 977 + i * 7 + k), v = 0.65 + 0.7 * r(0), run = r(1) * L + way * v - (at[0] * w.dir[0] + at[2] * w.dir[2]), u = (((run % L) + L) % L) / L, h = r(2) * box[1] - way * v * fall;
    const y = ((h % box[1]) + box[1]) % box[1] - box[1] / 2 + 0.16 * Math.sin(way * 0.8 + i), z = (r(3) - 0.5) * box[2] + 0.2 * Math.sin(way * 0.55 + i * 2);
    return { pos: add(add(at, mul(w.dir, (u - 0.5) * L)), add([0, y, 0], mul(side, z))), turn: [way * (0.8 + r(4)) + i, way * 0.6 * r(5) + i, way * 1.1 * r(6)], size: 0.6 + 0.8 * r(7), alpha: Math.min(1, 6 * u, 6 * (1 - u)) * clamp(w.force * 2.2) };
  });
}
/** Mistakes a viewer would feel: air that jumps, turns round by itself, or blows the same from the first to the last second. */
export function reviewWind(wind: Wind, duration: number): string[] {
  const out: string[] = [], N = Math.round(duration * 30); let lo = 9, hi = 0, jump = 0, at = 0, turn = 0; const first = wind(0).dir;
  for (let f = 0; f <= N; f++) {
    const w = wind(f / 30), p = wind(Math.max(0, f - 1) / 30), d = Math.abs(w.force - p.force); lo = Math.min(lo, w.force); hi = Math.max(hi, w.force); if (d > jump) { jump = d; at = f / 30; }
    turn = Math.max(turn, Math.acos(clamp((w.dir[0] * first[0] + w.dir[2] * first[2]) / Math.max(1e-6, Math.hypot(w.dir[0], w.dir[2]) * Math.hypot(first[0], first[2])), -1, 1)));
  }
  if (jump > 0.14) out.push(`wind: the force jumps by ${jump.toFixed(2)} in one frame at ${at.toFixed(2)}s: build it with gust() or seg()`);
  if (hi >= 0.4 && hi - lo < 0.25) out.push('wind: it blows the same all along, so nobody feels it any more: calm, gust, calm');
  if (turn > 1.05) out.push(`wind: it turns by ${(turn * 57.3).toFixed(0)} degrees during the film: one direction, or the viewer loses the map`);
  return out;
}
/** Where the free end of a scarf starts: at the neck, on the side the air goes to. */
export const knot = (neckAt: V3, wind: Wind, t: number, r = 0.07): V3 => { const w = wind(t); return add(neckAt, mul(w.dir, r * clamp(0.4 + w.force))); };
