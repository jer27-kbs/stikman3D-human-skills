// A camera that lives the danger: comes down on the people, runs with them, takes the shock, then becomes quiet again. Pure functions of time.
import { clamp, inOutSine, mix, type Ease, type V3 } from './ease.ts';
import { add, len, mul, norm, sub } from './rig.ts';

/** roll in radians, + tilts the horizon down on the right. */
export type View = { pos: V3; look: V3; fov: number; roll?: number };
export const blend = (a: View, b: View, k: number): View => ({ ...mix({ pos: a.pos, look: a.look, fov: a.fov }, { pos: b.pos, look: b.look, fov: b.fov }, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k) });

/** From very far to very near in one move. The distance shrinks by the same factor at each instant: with a straight blend nothing happens, then everything at once. */
export function dive(t: number, t0: number, t1: number, far: View, near: View, ease: Ease = inOutSine): View {
  const k = ease(clamp((t - t0) / (t1 - t0))), a = sub(far.pos, far.look), b = sub(near.pos, near.look), d = len(a) * (len(b) / len(a)) ** k, look = mix(near.look, far.look, (d - len(b)) / Math.max(1e-6, len(a) - len(b)));
  return { pos: add(look, mul(norm(mix(norm(a), norm(b), k)), d)), look, fov: mix(far.fov, near.fov, k), roll: mix(far.roll ?? 0, near.roll ?? 0, k) };
}
/** Runs with someone, a little late like a person holding a camera, and looks a little ahead of them. offset = place of the camera from the subject. */
export function chase(t: number, subject: (t: number) => V3, offset: V3, o: { lag?: number; lead?: number; fov?: number; lift?: number } = {}): View {
  const { lag = 0.3, lead = 0.12, fov = 36, lift = 0 } = o, N = 8, mean = (from: number, to: number) => { let s: V3 = [0, 0, 0]; for (let i = 0; i < N; i++) s = add(s, subject(Math.max(0, from + ((to - from) * (i + 0.5)) / N))); return mul(s, 1 / N); };
  return { pos: add(mean(t - 2 * lag, t), offset), look: add(mean(t - lead, t + 2 * lead), [0, lift, 0]), fov };
}
/** Small slow movements of someone who holds the camera in the wind. k: 0 tripod .. 1 storm. Never more than about 1 degree. */
export function handheld(v: View, t: number, k: number, seed = 0): View {
  const d = len(sub(v.look, v.pos)), n = (f: number, p: number) => Math.sin(t * f + seed + p) * 0.62 + Math.sin(t * f * 2.37 + seed * 1.7 + p * 2) * 0.38;
  return { ...v, look: add(v.look, [0.014 * d * k * n(2.6, 0), 0.011 * d * k * n(3.3, 2), 0]), roll: (v.roll ?? 0) + 0.011 * k * n(1.9, 4) };
}
/** The shock of one blow: a short kick that dies in 0.4 s. hits: [time, strength 0..1]. Only for something the viewer sees hit. */
export function jolt(v: View, t: number, hits: [number, number][]): View {
  let y = 0, r = 0; const d = len(sub(v.look, v.pos));
  for (const [at, s] of hits) { const u = t - at; if (u > 0 && u < 0.6) { const e = s * Math.exp(-u * 8) * clamp(u / 0.05); y += e * Math.cos(u * 34); r += e * Math.sin(u * 29); } }
  return { ...v, look: add(v.look, [0, -0.03 * d * y, 0]), roll: (v.roll ?? 0) + 0.03 * r };
}
/** What makes people look away: long shaking, a horizon that never comes back level. */
export function reviewCamera(view: (t: number) => View, duration: number, cuts: number[] = []): string[] {
  const out: string[] = [], F = 30, same = (a: number, b: number) => !cuts.some((c) => c > a + 1e-6 && c <= b + 1e-6), aim = (t: number) => { const v = view(t); return norm(sub(v.look, v.pos)); };
  let shaking = 0, first = 0, tilt = 0, tiltAt = 0;
  for (let f = 1; f < duration * F - 1; f++) {
    const t = f / F, a = t - 1 / F, b = t + 1 / F, r = view(t).roll ?? 0; if (Math.abs(r) > tilt) { tilt = Math.abs(r); tiltAt = t; }
    if (!same(a, b)) continue;
    const p = aim(a), q = aim(t), s = aim(b), roll = (view(b).roll ?? 0) - 2 * r + (view(a).roll ?? 0);
    if (Math.hypot(p[0] - 2 * q[0] + s[0], p[1] - 2 * q[1] + s[1], p[2] - 2 * q[2] + s[2]) + Math.abs(roll) > 0.006 && !shaking++) first = t;
  }
  const end = Math.abs(view(duration - 1 / F).roll ?? 0);
  if (shaking > 0.12 * duration * F) out.push(`camera: it shakes for ${(shaking / F).toFixed(1)}s, from ${first.toFixed(1)}s: keep jolt() for a blow we see, 0.4s each`);
  if (tilt > 0.3) out.push(`camera: the horizon tilts by ${(tilt * 57.3).toFixed(0)} degrees at ${tiltAt.toFixed(1)}s: 17 at most, or people lose their balance too`);
  if (end > 0.03) out.push('camera: the film ends on a tilted horizon: come back level when they are safe');
  return out;
}
