// Stick-figure skeleton. Metres. Character-local space: +Z forward, +X = the character's LEFT, +Y up.
import type { V3 } from './ease.ts';

export const BODY = {
  torso: 0.52, neck: 0.2, head: 0.165,
  upperArm: 0.29, foreArm: 0.29, thigh: 0.45, shin: 0.45,
  shoulderW: 0.115, hipW: 0.065, ankle: 0.06, foot: 0.13,
  rTorso: 0.07, rLimb: 0.05, rHand: 0.056,
};
export const STAND_HIP = BODY.ankle + (BODY.thigh + BODY.shin) * 0.992;

export type Pose = {
  hip: V3;
  lean: number; // forward pitch of the spine (rad)
  curl: number; // slump: extra forward bend of the upper back
  side: number; // sideways bend, + toward the character's left
  twist: number; // shoulder yaw relative to hips, + toward left
  headPitch: number; // + looks down
  headYaw: number; // + looks to the character's left
  headRoll: number;
  handL: V3; handR: V3; // wrist targets, solved by IK
  footL: V3; footR: V3; // ankle targets, solved by IK
  toeL: number; toeR: number; // foot pitch, + = toes down
  elbowOut: number; // 0 elbows behind the body, 1 elbows out to the sides
};
export type Actor = { pos: V3; yaw: number; pose: Pose };

export const STAND: Pose = {
  hip: [0, STAND_HIP, 0], lean: 0.02, curl: 0.06, side: 0, twist: 0,
  headPitch: 0.04, headYaw: 0, headRoll: 0,
  handL: [0.17, STAND_HIP - 0.1, 0.07], handR: [-0.17, STAND_HIP - 0.1, 0.07],
  footL: [0.085, BODY.ankle, 0], footR: [-0.085, BODY.ankle, 0.0],
  toeL: 0, toeR: 0, elbowOut: 0.25,
};
// `{ ...STAND }` shares these arrays: write p.hip = add(p.hip, ...), never p.hip[1] += ... (frozen, so the mistake throws).
for (const v of Object.values(STAND)) Object.freeze(v);
/** seat = height of the seat surface. Feet stay flat when seat is about 0.40-0.50. */
export const sit = (seat = 0.44): Pose => ({
  ...STAND, hip: [0, seat + BODY.rTorso, 0], lean: 0.05, curl: 0.15,
  handL: [0.12, seat + 0.15, 0.32], handR: [-0.12, seat + 0.15, 0.32],
  footL: [0.1, BODY.ankle, 0.44], footR: [-0.1, BODY.ankle, 0.42],
});
/** Head down, elbows toward the knees, hands hanging together. */
export const sitSlumped = (seat = 0.44): Pose => ({
  ...sit(seat), lean: 0.38, curl: 0.6, headPitch: 0.42,
  handL: [0.045, seat + 0.03, 0.53], handR: [-0.045, seat + 0.01, 0.53], elbowOut: 0.7,
});

// --- vectors ---
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a: V3) => Math.hypot(...a);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));

export const toWorld = (a: { pos: V3; yaw: number }, p: V3): V3 => {
  const c = Math.cos(a.yaw), s = Math.sin(a.yaw);
  return [a.pos[0] + p[0] * c + p[2] * s, a.pos[1] + p[1], a.pos[2] - p[0] * s + p[2] * c];
};
/** Use this to put a hand on a world-space object: pose.handR = toLocal(actor, gripPoint). */
export const toLocal = (a: { pos: V3; yaw: number }, w: V3): V3 => {
  const c = Math.cos(a.yaw), s = Math.sin(a.yaw), d = sub(w, a.pos);
  return [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c];
};

/** Two-bone IK. Limb lengths are always preserved; `miss` is how far the target was out of reach. */
export function ik(root: V3, target: V3, a: number, b: number, pole: V3) {
  const v = sub(target, root), want = len(v), dir = norm(v);
  const d = Math.min(Math.max(want, Math.abs(a - b) + 1e-3), (a + b) * 0.9995);
  const along = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - along * along));
  const bend = norm(sub(pole, mul(dir, dot(pole, dir))));
  return { mid: add(root, add(mul(dir, along), mul(bend, h))), end: add(root, mul(dir, d)), miss: Math.max(0, want - d) };
}

export function solve(p: Pose) {
  const B = BODY, half = B.torso / 2;
  const up = (pitch: number): V3 => norm([Math.sin(p.side), Math.cos(pitch) * Math.cos(p.side), Math.sin(pitch) * Math.cos(p.side)]);
  const mid = add(p.hip, mul(up(p.lean - p.curl * 0.35), half));
  const chest = add(mid, mul(up(p.lean + p.curl * 0.65), half));
  const head = add(chest, mul(up(p.lean + p.curl * 0.8 + p.headPitch * 0.45), B.neck + B.head * 0.35));
  const across: V3 = [Math.cos(p.twist), 0, -Math.sin(p.twist)];
  const drop: V3 = [0, -0.035, 0];
  const shL = add(add(chest, mul(across, B.shoulderW)), drop), shR = add(add(chest, mul(across, -B.shoulderW)), drop);
  const hipL = add(p.hip, [B.hipW, 0, 0]), hipR = add(p.hip, [-B.hipW, 0, 0]);
  const o = p.elbowOut;
  const armL = ik(shL, p.handL, B.upperArm, B.foreArm, [o, -0.35, -(1 - o)]);
  const armR = ik(shR, p.handR, B.upperArm, B.foreArm, [-o, -0.35, -(1 - o)]);
  const legL = ik(hipL, p.footL, B.thigh, B.shin, [0.06, 0.1, 1]);
  const legR = ik(hipR, p.footR, B.thigh, B.shin, [-0.06, 0.1, 1]);
  const toe = (ankle: V3, pitch: number): V3 => add(ankle, [0, -Math.sin(pitch) * B.foot - 0.008, Math.cos(pitch) * B.foot]);
  return {
    hip: p.hip, mid, chest, head, shL, shR, hipL, hipR, armL, armR, legL, legR,
    toeL: toe(legL.end, p.toeL), toeR: toe(legR.end, p.toeR),
  };
}
