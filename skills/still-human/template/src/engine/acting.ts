// Emotional gestures to layer on any standing or sitting pose: set the body first, then call these. k = 0..1.
import { clamp, mix, track, type V3 } from './ease.ts';
import { add, BODY, solve, STAND, toLocal, type Actor, type Pose } from './rig.ts';

/** A point near the face, following the head: x to the figure's left, y up, z in front of the face. */
export function nearFace(p: Pose, x: number, y: number, z: number): V3 {
  const h = solve(p).head, yaw = p.twist + p.headYaw, s = Math.sin(yaw), c = Math.cos(yaw);
  return add(h, [x * c + z * s, y, -x * s + z * c]);
}
/** Parabola of a small jump, metres. The feet leave the ground because the whole figure does. */
export const hop = (t: number, t0: number, height = 0.16, T = 0.42) => { const u = clamp((t - t0) / T); return 4 * height * u * (1 - u); };

export const shiver = (p: Pose, t: number, k: number) => { p.side += 0.014 * k * Math.sin(t * 34); p.curl += 0.16 * k + 0.012 * k * Math.sin(t * 41); p.headPitch += 0.06 * k; };
export const sob = (p: Pose, t: number, k: number) => { const b = Math.max(0, Math.sin(t * 9)) * Math.max(0, Math.sin(t * 2.6)); p.curl += k * (0.14 + 0.07 * b); p.headPitch += k * (0.1 - 0.05 * b); };
/** Arms wrapped around oneself: cold, fear, loneliness. */
export const hugSelf = (p: Pose, k: number) => { const c = solve(p).chest; p.handL = mix(p.handL, add(c, [-0.09, -0.17, 0.17]), k); p.handR = mix(p.handR, add(c, [0.09, -0.24, 0.16]), k); p.elbowOut = mix(p.elbowOut, 0.6, k); };
export const handToMouth = (p: Pose, k: number, side: 1 | -1 = 1) => put(p, side, nearFace(p, 0.03 * side, -0.085, BODY.head + 0.045), k);
/** Back of the hand across the cheek; run k from 0 to 1 and back. */
export const wipeTear = (p: Pose, t: number, k: number, side: 1 | -1 = 1) => put(p, side, nearFace(p, side * (0.075 + 0.03 * Math.sin(t * 11)), -0.03, BODY.head + 0.03), k);
export const handsOnCheeks = (p: Pose, k: number) => { put(p, 1, nearFace(p, 0.17, -0.07, 0.1), k); put(p, -1, nearFace(p, -0.17, -0.07, 0.1), k); };
/** A hand held flat above the head against rain or sun. */
export const shieldHead = (p: Pose, k: number, side: 1 | -1 = 1) => { put(p, side, nearFace(p, 0.05 * side, 0.2, 0.12), k); p.curl += 0.12 * k; };
export const cheer = (p: Pose, t: number, k: number) => { const c = solve(p).chest, w = 0.05 * Math.sin(t * 13); p.handL = mix(p.handL, add(c, [0.31 + w, 0.37, 0.06]), k); p.handR = mix(p.handR, add(c, [-0.31 + w, 0.37, 0.06]), k); p.curl -= 0.1 * k; };
/** Arms open wide toward someone. */
export const openArms = (p: Pose, k: number) => { const c = solve(p).chest; p.handL = mix(p.handL, add(c, [0.42, 0, 0.3]), k); p.handR = mix(p.handR, add(c, [-0.42, 0, 0.3]), k); };
/** Hands on the other one's back. Stand about 0.4 m apart, a little offset in depth so that both faces stay visible. */
export function hold(a: Actor, other: Actor, k: number, low = 0) {
  const s = solve(other.pose).chest, back = (x: number, y: number): V3 => { const c = Math.cos(other.yaw), n = Math.sin(other.yaw), z = -0.1; return [other.pos[0] + (s[0] + x) * c + (s[2] + z) * n, other.pos[1] + s[1] + y, other.pos[2] - (s[0] + x) * n + (s[2] + z) * c]; };
  a.pose.handL = mix(a.pose.handL, toLocal(a, back(-0.1, -0.1 - low)), k); a.pose.handR = mix(a.pose.handR, toLocal(a, back(0.1, -0.22 - low)), k); a.pose.elbowOut = mix(a.pose.elbowOut, 0.8, k);
}
function put(p: Pose, side: 1 | -1, at: V3, k: number) { if (side > 0) p.handL = mix(p.handL, at, k); else p.handR = mix(p.handR, at, k); }

// --- Small human gestures: what people do when nobody asks them to act. ---
/** Never perfectly still: breath, weight and gaze drift a little. Apply last, to every figure, with a different seed. */
export function alive(a: Actor, t: number, seed = 0): Actor {
  const p = a.pose;
  p.curl += 0.013 * Math.sin(t * 1.9 + seed * 2); p.side += 0.007 * Math.sin(t * 0.9 + seed); p.headRoll += 0.022 * Math.sin(t * 0.73 + seed * 3); p.headYaw += 0.025 * Math.sin(t * 0.61 + seed * 5);
  return a;
}
/** Down on one knee, to a child's height: the left foot steps forward 0.72 m, the hips end 0.36 m in front of the starting point. */
export function kneel(p: Pose, k: number) {
  if (k <= 0) return;
  const s = clamp(k / 0.55), d = clamp((k - 0.08) / 0.92), e = d * d * (3 - 2 * d), f = s * s * (3 - 2 * s);
  p.footL = [0.085 + 0.015 * f, BODY.ankle + 0.1 * Math.sin(Math.PI * s), 0.72 * f]; p.footR = [-0.085, BODY.ankle + 0.02 * e, 0]; p.toeR = 1.05 * e;
  p.hip = [0, mix(p.hip[1], 0.5, e), 0.36 * e]; p.lean += 0.25 * Math.sin(Math.PI * e) + 0.06 * e;
  p.handL = add(p.handL, [0, -0.38 * e, 0.42 * e]); p.handR = add(p.handR, [0, -0.38 * e, 0.42 * e]);
}
/** A breath let out: the chest rises, then everything drops a little. Lasts about 1.1 s. */
export const sigh = (p: Pose, t: number, t0: number) => { const u = clamp((t - t0) / 1.1), s = Math.sin(Math.PI * 2 * u) * (u < 1 ? 1 : 0); p.curl -= 0.1 * s; p.lean -= 0.03 * s; p.headPitch -= 0.06 * s; };
export const nod = (p: Pose, t: number, t0: number, times = 2) => { const u = (t - t0) / (0.34 * times); if (u > 0 && u < 1) p.headPitch += 0.2 * Math.sin(Math.PI * times * u) ** 2; };
/** Hand on someone's shoulder, back or cheek: `at` in the world. */
export const touch = (a: Actor, at: V3, k: number, side: 1 | -1 = 1) => put(a.pose, side, toLocal(a, at), k);
/** Base of the neck, in the figure's own space: where a scarf sits. */
export const neck = (p: Pose): V3 => { const s = solve(p); return mix(s.chest, s.head, 0.3); };

// --- Falling and getting up: the two moves a story about effort cannot do without. ---
/** Flat on the ground, face down, body stretched toward his own +Z; the feet stay where he landed. */
export const LYING: Pose = { ...STAND, hip: [0, 0.13, 0.88], lean: 1.48, curl: 0, headPitch: -0.3, handL: [0.27, 0.06, 1.38], handR: [-0.27, 0.06, 1.38], footL: [0.1, BODY.ankle, 0], footR: [-0.1, BODY.ankle, 0], toeL: 1.2, toeR: 1.2, elbowOut: 0.9 };
const LANDED: Pose = { ...STAND, hip: [0, 0.8, 0], lean: 0.3, curl: 0.2, handL: [0.34, 1.05, 0.35], handR: [-0.34, 1.05, 0.35], elbowOut: 0.7 };
const FOLDED: Pose = { ...LYING, hip: [0, 0.4, 0.24], lean: 1.05, curl: 0.2, handL: [0.24, 0.1, 0.8], handR: [-0.24, 0.1, 0.8], toeL: 0.6, toeR: 0.6 };
const ON_HANDS: Pose = { ...LYING, hip: [0, 0.42, 0.44], lean: 1.2, headPitch: -0.6, handL: [0.23, 0.06, 1.0], handR: [-0.23, 0.06, 1.0] };
const ONE_KNEE: Pose = { ...STAND, hip: [0, 0.5, 0.37], lean: 0.4, footL: [0.1, BODY.ankle, 0.72], footR: [-0.085, 0.08, 0], toeR: 1.05, handL: [0.12, 0.6, 0.72], handR: [-0.15, 0.72, 0.6] };
const UP: Pose = { ...STAND, hip: add(STAND.hip, [0, 0, 0.72]), handL: add(STAND.handL, [0, 0, 0.72]), handR: add(STAND.handR, [0, 0, 0.72]), footL: add(STAND.footL, [0, 0, 0.72]), footR: add(STAND.footR, [0, 0, 0.72]) };
/** From the instant the feet hit the ground (t0) to lying still, 0.45 s later. Add t0 to `impacts`. */
export const collapse = (t: number, t0: number): Pose => ({ ...track(t, [[t0, LANDED], [t0 + 0.17, FOLDED], [t0 + 0.45, LYING]]) });
/** From lying to standing 0.72 m further on: hands, one knee, up. Give it 1.2 s or more: it is the moment people admire. */
export function getUp(t: number, t0: number, t1: number): Pose {
  const D = t1 - t0, k = (a: number, b: number) => clamp((t - t0 - a * D) / ((b - a) * D)), p = { ...track(t, [[t0, LYING], [t0 + 0.3 * D, ON_HANDS], [t0 + 0.6 * D, ONE_KNEE], [t1, UP]]) };
  p.footL = add(p.footL, [0, 0.1 * Math.sin(Math.PI * k(0.3, 0.6)), 0]); p.footR = add(p.footR, [0, 0.07 * Math.sin(Math.PI * k(0.6, 1)), 0]);
  return p;
}
/** What the years do: k = 0 young, 1 old. Bent back, bent knees, a small tremor. Same person, slower. */
export const stoop = (p: Pose, k: number, t: number) => { p.curl += 0.26 * k + 0.01 * k * Math.sin(t * 5.3); p.headPitch -= 0.1 * k; p.hip = add(p.hip, [0, -0.02 * k, -0.02 * k]); };
