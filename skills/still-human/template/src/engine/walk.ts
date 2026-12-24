// Walk planned as discrete footfalls: a planted foot has a fixed world position, so it cannot slide.
import { clamp, inOutSine, lerp, mix, seg, type V3 } from './ease.ts';
import { BODY, sit, STAND, STAND_HIP, toLocal, toWorld, type Actor, type Pose } from './rig.ts';

export type WalkPlan = { from: [number, number]; to: [number, number]; t0: number; t1: number; stride?: number; lift?: number };

const plan = (w: WalkPlan) => {
  const dx = w.to[0] - w.from[0], dz = w.to[1] - w.from[1], D = Math.hypot(dx, dz);
  const n = Math.max(2, Math.round(D / (w.stride ?? 0.5))); // strides; one closing step follows, feet together
  return { D, n, yaw: Math.atan2(dx, dz), dir: [dx / D, dz / D] as const };
};
// Constant speed with a soft start and stop.
const R = 0.16;
const progress = (x: number) => {
  const v = 1 / (1 - R);
  if (x < R) return (v * x * x) / (2 * R);
  if (x > 1 - R) return 1 - (v * (1 - x) ** 2) / (2 * R);
  return v * (x - R / 2);
};

/** Steps completed (fractional) at normalised time x. The body travels during the first n, then stands for the closing step. */
const stepsAt = (x: number, n: number) => (x * (n + 1) < n ? progress((x * (n + 1)) / n) * n : x * (n + 1));

/** Actor walking in a straight line, standing before t0 and after t1. Override arms/head on the returned pose. */
export function walk(t: number, w: WalkPlan): Actor {
  const { D, n, yaw, dir } = plan(w), S = D / (n - 0.5);
  const x = clamp((t - w.t0) / (w.t1 - w.t0)), s = stepsAt(x, n), body = Math.min(D, S * (s < 1 ? (s * s) / 2 : s - 0.5)); // half a stride to set off
  const land = (k: number) => (k < 0 ? 0 : k >= n - 1 ? D : (k + 1) * S);
  const cur = Math.min(n, Math.floor(s));
  const foot = (side: number) => {
    const swinging = cur % 2 === side && x < 1 && x > 0;
    const last = cur % 2 === side ? cur - 2 : cur - 1;
    const u = swinging ? inOutSine(clamp((s - cur) / 0.9)) : 0;
    const z = swinging ? lerp(land(last), land(cur), u) : land(x >= 1 ? n : last);
    const h = Math.sin(Math.PI * u) * (w.lift ?? 0.09);
    return { z: z - body, y: BODY.ankle + h, toe: swinging ? 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.5)) * (1 - u) : 0 };
  };
  const L = foot(0), Rr = foot(1);
  const reach = (BODY.thigh + BODY.shin) * 0.992;
  const cap = (f: typeof L) => f.y + Math.sqrt(Math.max(0.2, reach ** 2 - f.z ** 2));
  const hipY = Math.min(STAND_HIP, cap(L), cap(Rr));
  const amp = clamp(Math.min(s, n - s)), swing = clamp((L.z - Rr.z) / 0.6, -1, 1) * amp;
  const pose: Pose = {
    ...STAND, hip: [0, hipY, 0], lean: 0.02 + 0.05 * amp, twist: swing * 0.12,
    footL: [0.085, L.y, L.z], footR: [-0.085, Rr.y, Rr.z], toeL: L.toe, toeR: Rr.toe,
    handL: [0.17, hipY - 0.1 + Math.abs(swing) * 0.06, 0.07 - swing * 0.2],
    handR: [-0.17, hipY - 0.1 + Math.abs(swing) * 0.06, 0.07 + swing * 0.2],
  };
  const pos: V3 = [w.from[0] + dir[0] * body, 0, w.from[1] + dir[1] * body];
  return { pos, yaw, pose };
}

/** Times (s) at which each foot touches down; feed them to the audio cues so steps stay in sync. */
export function footfalls(w: WalkPlan): number[] {
  const { n } = plan(w), out: number[] = [];
  for (let k = 0; k <= n; k++) {
    let a = 0, b = 1;
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (stepsAt(m, n) < k + 0.9) a = m; else b = m; }
    out.push(w.t0 + a * (w.t1 - w.t0));
  }
  return out;
}

/** Pivot on the spot in small steps, the short way round, instead of spinning on planted feet. */
export function turn(t: number, w: { pos: V3; from: number; to: number; t0: number; t1: number }): Actor {
  let by = w.to - w.from;
  while (by > Math.PI + 1e-6) by -= 2 * Math.PI;
  while (by < -Math.PI - 1e-6) by += 2 * Math.PI;
  if (Math.abs(by) > 2.6) { // too far for two steps: four
    const half = w.from + by / 2, mid = (w.t0 + w.t1) / 2;
    return t < mid ? turn(t, { ...w, to: half, t1: mid }) : turn(t, { ...w, from: half, to: w.from + by, t0: mid });
  }
  w = { ...w, to: w.from + by };
  const m = (w.t0 + w.t1) / 2, leadsLeft = w.to > w.from;
  const a: Actor = { pos: w.pos, yaw: lerp(w.from, w.to, seg(t, w.t0, w.t1)), pose: { ...STAND } };
  const foot = (rest: V3, first: boolean): V3 => {
    const k = first ? seg(t, w.t0, m) : seg(t, m, w.t1);
    const p = mix(toWorld({ pos: w.pos, yaw: w.from }, rest), toWorld({ pos: w.pos, yaw: w.to }, rest), k);
    p[1] += 0.06 * Math.sin(Math.PI * k);
    return toLocal(a, p);
  };
  a.pose.footL = foot(STAND.footL, leadsLeft); a.pose.footR = foot(STAND.footR, !leadsLeft);
  return a;
}

/** How far behind the standing feet the seat must be: put the bench at this distance behind the actor. */
export const SEAT_BACK = 0.43;
/** k = 0 standing, 1 seated, feet planted throughout. `seated` may be any variant of sit(). Reverse k to stand up. */
export function sitDown(k: number, seated: Pose = sit(), standing: Pose = STAND): Pose {
  const back = (p: V3): V3 => [p[0], p[1], p[2] - SEAT_BACK];
  const goal: Pose = { ...seated, hip: back(seated.hip), handL: back(seated.handL), handR: back(seated.handR), footL: standing.footL, footR: standing.footR };
  const p = mix(standing, goal, k), bow = Math.sin(Math.PI * k);
  p.lean += 0.6 * bow; // the trunk tips forward so the weight stays over the feet
  p.handL[2] += 0.22 * bow; p.handR[2] += 0.22 * bow;
  return p;
}

/** One step up or down, both feet, from one level to another. Positions are the ground point between the feet. */
export function stepTo(t: number, w: { from: V3; to: V3; yaw: number; t0: number; t1: number }): Actor {
  const T = w.t1 - w.t0, body = seg(t, w.t0 + 0.22 * T, w.t1 - 0.08 * T), a: Actor = { pos: mix(w.from, w.to, body), yaw: w.yaw, pose: { ...STAND } };
  const foot = (rest: V3, t0: number): V3 => {
    const u = clamp((t - t0) / (0.48 * T)), p = toWorld({ pos: w.from, yaw: w.yaw }, rest), q = toWorld({ pos: w.to, yaw: w.yaw }, rest), over = seg(u, 0.3, 1), up = seg(u, 0, 0.75);
    return toLocal(a, [lerp(p[0], q[0], over), lerp(p[1], q[1], up) + 0.07 * Math.sin(Math.PI * u), lerp(p[2], q[2], over)]);
  };
  const L = foot(STAND.footL, w.t0), Rr = foot(STAND.footR, w.t0 + 0.5 * T), cap = (f: V3) => f[1] + Math.sqrt(Math.max(0.15, ((BODY.thigh + BODY.shin) * 0.992) ** 2 - f[2] ** 2));
  a.pose.footL = L; a.pose.footR = Rr; a.pose.hip = [0, Math.min(STAND_HIP, cap(L), cap(Rr)), 0];
  a.pose.lean += 0.22 * Math.sin(Math.PI * clamp((t - w.t0) / T));
  return a;
}
