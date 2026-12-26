// Hands with three fingers and a thumb, for close shots where a hand tells the story. World space, no React or three import.
// The round hand of the figure is the palm; <Fingers h={...}> (Fingers.tsx) draws the rest on it.
import { mix, seg, type V3 } from './ease.ts';
import { add, BODY, dot, mul, norm, solve, sub, toWorld, type Actor } from './rig.ts';

/** at: middle of the palm; r: its radius; dir: where the fingers point; n: the side they close to; side: 1 left hand, -1 right hand. */
export type Hand = { at: V3; r: number; dir: V3; n: V3; side: 1 | -1; /** 0 straight .. 1 closed, one number per finger. */ curl: V3; thumb: number };
export const OPEN: V3 = [0.05, 0.1, 0.16], REST: V3 = [0.42, 0.46, 0.5], FIST: V3 = [1, 1, 1];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const flat = (n: V3, d: V3): V3 => norm(sub(n, mul(d, dot(n, d))));

/** The hand as the arm leaves it: fingers along the forearm, half closed towards the body. scale = drawing scale of the figure. */
export const handOf = (a: Actor, side: 1 | -1, scale = 1, curl: V3 = REST, thumb = 0.4): Hand => {
  const s = solve(a.pose), arm = side > 0 ? s.armL : s.armR, w = (p: V3) => mul(toWorld(a, p), scale), at = w(arm.end), dir = norm(sub(at, w(arm.mid)));
  return { at, r: BODY.rHand * scale, dir, n: flat(sub(w([-side, 0, 0.25]), w([0, 0, 0])), dir), side, curl, thumb };
};
/** Turn a hand at the wrist: fingers towards `dir`, palm towards `n`. k 0..1 to get there smoothly. */
export const turnHand = (h: Hand, dir: V3, n: V3, k = 1): Hand => { const d = norm(mix(h.dir, norm(dir), k)); return { ...h, dir: d, n: flat(mix(h.n, n, k), d) }; };
/** Fingers that close or open one after the other: from one curl to another between t0 and t1. A hand never closes in one block. */
export const fingersTo = (t: number, t0: number, t1: number, from: V3, to: V3): V3 => { const d = (t1 - t0) * 0.6; return [0, 1, 2].map((i) => mix(from[i], to[i], seg(t, t0 + i * (t1 - t0) * 0.2, t0 + i * (t1 - t0) * 0.2 + d))) as V3; };
/** Where the palm of another hand (radius r) lies when it rests in this one: give it to the other figure as hand target, and to `contacts`. */
export const inPalm = (h: Hand, r = h.r): V3 => add(h.at, mul(h.n, 0.5 * (h.r + r)));

/** Every bone of the fingers: two for each finger, two for the thumb. */
export function digits(h: Hand): { a: V3; b: V3; r: number }[] {
  const { at, r, dir, n } = h, thumbSide = mul(cross(n, dir), h.side), bend = (d: V3, a: number): V3 => add(mul(d, Math.cos(a)), mul(n, Math.sin(a)));
  const fingers = [0, 1, 2].flatMap((i) => {
    const c = h.curl[i], spread = (1 - Math.min(1, c)) * 0.16 * (1 - i), d0 = add(mul(dir, Math.cos(spread)), mul(thumbSide, Math.sin(spread))), long = i === 1 ? 1.08 : i === 2 ? 0.9 : 1, a1 = 0.1 + 1.42 * c, a2 = a1 + 0.12 + 1.35 * c;
    const base = add(at, add(mul(dir, 0.62 * r), mul(thumbSide, (1 - i) * 0.66 * r))), m = add(base, mul(bend(d0, a1), 1.5 * r * long)), e = add(m, mul(bend(d0, a2), 1.15 * r * long));
    return [{ a: base, b: m, r: 0.34 * r }, { a: m, b: e, r: 0.32 * r }];
  });
  const c = h.thumb, d = add(mul(thumbSide, mix(0.86, 0.6, c)), mul(dir, mix(0.5, 0.35, c))), a1 = 0.15 + 0.95 * c, base = add(at, mul(thumbSide, 0.55 * r)), m = add(base, mul(bend(norm(d), a1), 1.05 * r));
  const e = add(m, mul(norm(add(bend(norm(add(d, mul(dir, 0.4))), a1 + 0.7 * c), mul(thumbSide, -0.55 * c))), 0.95 * r));
  return [...fingers, { a: base, b: m, r: 0.36 * r }, { a: m, b: e, r: 0.34 * r }];
}
