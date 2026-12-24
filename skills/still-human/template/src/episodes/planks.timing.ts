// A father takes his house apart, plank by plank, so that his son can climb to a star.
import { clamp, mix, seg, track, type V3 } from '../engine/ease.ts';
import { alive, cheer, collapse, getUp, handsOnCheeks, handToMouth, hold, hop, hugSelf, kneel, neck, nod, openArms, shiver, sigh, sob, stoop, touch, wipeTear } from '../engine/acting.ts';
import type { Timing } from '../engine/episode.ts';
import { feel, type Face } from '../engine/face.ts';
import { add, mul, sit, solve, STAND, toLocal, toWorld, type Actor, type Pose } from '../engine/rig.ts';
import { stepTo, turn, walk } from '../engine/walk.ts';
import { broken, melody } from '../engine/audio/music.ts';
import { AGAIN, BACK, BUILD, CUT, DID, DREAM, FALL, FOR_YOU, HELP, HIGHER, HIT, JOY, LINE, LOOK, MAN, MISS, OPEN, planksStory, PRO, PROMISE, real, RET, RISE, SEES, STOP, TEEN, TOP, WILL, WIN } from './planks.story.ts';
export { AGAIN, BACK, BUILD, CUT, FALL, HELP, HIT, JOY, MAN, OPEN, PRO, RET, RISE, SEES, TEEN, TOP, WIN };

const E = Math.PI / 2;
/** Everything below, down to `opening`, runs on film time: seconds since the first picture of the staircase. The edit (CUT, in planks.story.ts) decides what is kept. */
/** The son's joy at the top is counted from here. */ export const LIFT = TOP;
/** The house: a frame that never changes, and seven planks that do. The last one is the only roof he has left. */
export const HX = -1.33, EAVE = 1.96, APEX = 2.46, HALF = 0.6, SLOPE = Math.atan2(APEX - EAVE, HALF);
export const step = (i: number): V3 => [0.2 + i * 0.3, 0.3 * (i + 1), 0];
export const STAR: V3 = [2.0, 4.06, 0];
export type Plank = { pos: V3; rot: V3 }; // length along local z; rot applied in order Y, X, Z
const roof = (side: 1 | -1, d: number): Plank => ({ pos: [HX + side * (HALF - d * Math.cos(SLOPE)), EAVE + d * Math.sin(SLOPE), 0], rot: [0, 0, -side * SLOPE] });
const wall = (y: number): Plank => ({ pos: [HX, y, -0.5], rot: [0, -E, -E] });
export const SLOTS: Plank[] = [roof(1, 0.2), roof(1, 0.58), roof(-1, 0.58), wall(1.44), wall(1.8), wall(1.08), roof(-1, 0.2)];
/** The plank that breaks, and the one that replaces it on the same posts. */ export const WEAK = 5, LAST = 6;
const tread = (i: number): Plank => ({ pos: add(step(Math.min(i, WEAK)), [0, -0.04, 0]), rot: [0, 0, 0] });

type Haul = { i: number; pull: [number, number]; turn?: [number, number]; walk: [number, number]; place: [number, number]; age: number };
/** The three planks we see him give; the others go between shots. */
export const HAULS: Haul[] = [
  { i: 0, pull: [2.1, 2.6], walk: [3.1, 4.2], place: [4.75, 5.45], age: 0 },
  { i: 3, turn: [8.3, 8.85], pull: [9.7, 10.2], walk: [10.8, 12.38], place: [12.8, 13.4], age: 0.5 },
  { i: LAST, pull: [HELP + 1.2, HELP + 1.65], walk: [RISE - 0.85, RISE + 0.24], place: [RISE + 0.62, RISE + 1.27], age: 1 },
];
const haul = (t: number) => HAULS[t < TEEN ? 0 : t < MAN ? 1 : 2];
const CARRY: V3 = [0.2, 1.62, 0.1];
/** Both hands under the edge of the board he carries. */
const CARRIES = (s: 1 | -1): V3 => (s > 0 ? [0.2, 1.47, 0.28] : [0.14, 1.48, 0.41]);
const spot = (h: Haul): V3 => [-0.42, 0, h.i === 0 ? 0 : -0.42], under = (h: Haul): V3 => [step(Math.min(h.i, WEAK))[0] + (h.i === LAST ? 0.26 : 0), 0, -0.86]; // the last time, beside the post: we must see his face
const heading = (h: Haul) => Math.atan2(under(h)[0] - spot(h)[0], under(h)[2] - spot(h)[2]);
const old = (p: Pose, k: number, t: number) => { p.curl += 0.08 + 0.3 * k + 0.012 * Math.sin(t * 1.8); p.headPitch -= 0.12 * k; };
const crouch = (p: Pose, k: number) => { p.hip = [0, mix(p.hip[1], 0.48, k), -0.03 * k]; p.lean += 0.85 * k; };

/** The last one: from under his own roof, inside the house, and (next shot) behind the stairs, while his son gets up and sees nothing. */
const DRY: V3 = [HX - 0.4, 0, 0.25];
function helper(t: number): Actor {
  const h = HAULS[2], S = under(h);
  if (t < RISE) return { pos: DRY, yaw: E, pose: { ...STAND } };
  if (t < h.walk[1]) return walk(t, { from: [1.25, S[2]], to: [S[0], S[2]], t0: h.walk[0], t1: h.walk[1], stride: 0.4 });
  return turn(t, { pos: S, from: E, to: 0, t0: h.walk[1], t1: h.place[0] });
}
function carrier(t: number): Actor {
  if (t >= MAN) return helper(t);
  const h = haul(t), R = spot(h), S = under(h), H = heading(h), wake = h.i === 0 ? 0.9 : -1;
  if (t < h.pull[1]) return h.i === 0 ? turn(t, { pos: R, from: E, to: -E, t0: wake, t1: 1.65 }) : turn(t, { pos: R, from: 0.5, to: -E, t0: h.turn![0], t1: h.turn![1] });
  if (t < h.walk[0]) return turn(t, { pos: R, from: -E, to: H, t0: h.pull[1], t1: h.walk[0] });
  if (t < h.walk[1]) return walk(t, { from: [R[0], R[2]], to: [S[0], S[2]], t0: h.walk[0], t1: h.walk[1], stride: mix(0.5, 0.42, h.age) });
  return turn(t, { pos: S, from: H, to: 0, t0: h.walk[1], t1: h.place[0] });
}
export function plank(t: number, i: number): Plank {
  const h = haul(t);
  if (t >= AGAIN || i < h.i) return tread(i);
  if (i > h.i) return SLOTS[i];
  const a = carrier(t), s = SLOTS[i], out = seg(t, ...h.pull), set = seg(t, ...h.place), on: Plank = { pos: toWorld(a, CARRY), rot: [0, a.yaw, -E] };
  const p: Plank = { pos: mix(s.pos, on.pos, out), rot: mix(s.rot, on.rot, out) };
  if (set <= 0) return p;
  const g = tread(i); // up or down to its height first, then forward onto the post
  return { pos: [mix(p.pos[0], g.pos[0], seg(set, 0, 0.6)), mix(p.pos[1], g.pos[1] + 0.03 * (1 - seg(set, 0.85, 1)), seg(set, 0, 0.75)), mix(p.pos[2], g.pos[2], seg(set, 0.25, 0.9))], rot: mix(p.rot, g.rot, seg(set, 0, 0.6)) };
}
export const father = (t: number): Actor => alive(fatherAct(t), t, 1);
const fatherAct = (t: number): Actor => {
  if (t >= JOY) return happyPair(t).father;
  if (t >= BUILD) { // he cannot believe it
    const a: Actor = { pos: [-1.9, 0, 0.75], yaw: 0.75, pose: { ...STAND } }, p = a.pose;
    p.curl += 0.2 - 0.2 * seg(t, BUILD, BUILD + 1); p.headPitch = 0.05 - 0.4 * seg(t, BUILD + 0.3, BUILD + 2.6); p.headYaw = track(t, [[BUILD, 0.3], [BUILD + 1.2, -0.1], [BUILD + 2.4, 0.2]]);
    stoop(p, 0.6, t); p.lean -= 0.06 * seg(t, BUILD + 0.5, BUILD + 1); handsOnCheeks(p, seg(t, BUILD + 0.45, BUILD + 0.95));
    return a;
  }
  if (t >= RET) return embrace(t).father;
  if (t >= AGAIN) { // on his chair, where the house was
    const a: Actor = { pos: [HX, 0, 0], yaw: E, pose: { ...sit(0.44) } }, p = a.pose, B = BACK, notice = seg(t, B + 1.15, B + 1.5), wave = seg(t, B + 2.2, B + 2.65);
    p.curl += 0.3 - 0.22 * notice; p.headPitch = mix(-0.28, -0.55, notice);
    shiver(p, t, 1 - 0.7 * notice); sob(p, t, 1 - notice);
    const f = photoAt(t), edge = (x: number): V3 => toLocal(a, toWorld({ pos: f, yaw: E }, [x, -0.04, 0.03])); p.handL = edge(0.2); p.handR = edge(-0.2); // he keeps the picture dry, not himself
    wipeTear(p, t, seg(t, B + 1.4, B + 1.75) * (1 - seg(t, B + 2.05, B + 2.4)), -1);
    p.handL = mix(p.handL, [0.36 + 0.07 * Math.sin((t - B) * 8) * wave, 1.42, 0.16] as V3, wave);
    return a;
  }
  if (t >= MAN) return helpAct(t);
  const h = haul(t), a = carrier(t), p = a.pose, c = plank(t, h.i);
  old(p, h.age, t);
  const grab = seg(t, h.pull[0] - 0.44, h.pull[0] - 0.02), out = seg(t, ...h.pull), set = seg(t, h.place[0] - 0.15, h.place[0] + 0.58), let_ = seg(t, h.place[1] + 0.02, h.place[1] + 0.45);
  if (h.i === 0) { const tip = seg(t, 1.7, 2.05) * (1 - seg(t, 2.25, 2.6)); p.hip = add(p.hip, [0, 0.075 * tip, 0]); p.footL = add(p.footL, [0, 0.075 * tip, 0]); p.footR = add(p.footR, [0, 0.075 * tip, 0]); p.toeL = p.toeR = 0.55 * tip; }
  const low = clamp((1.02 - step(h.i)[1]) / 0.72);
  if (low > 0) crouch(p, low * seg(t, h.place[0] - 0.12, h.place[0] + 0.42) * (1 - seg(t, h.place[1] + 0.25, h.place[1] + 0.8)));
  // Where the two hands hold the wood: at the house, on the shoulder, at the step.
  const at = (s: 1 | -1): V3 => {
    const o = SLOTS[h.i].pos, there: V3 = h.i === 0 ? [HX + HALF + 0.02, EAVE - 0.05, 0.17 * s] : [HX + 0.5, o[1] - 0.05 + 0.08 * s, o[2] + 0.06 * s];
    const shoulder = CARRIES(s);
    const front = toLocal(a, [c.pos[0] + 0.11 * s, c.pos[1] - 0.06, c.pos[2] - 0.5]);
    return mix(mix(toLocal(a, there), shoulder, out), front, set);
  };
  const on = grab * (1 - let_);
  p.handL = mix(p.handL, at(1), on); p.handR = mix(p.handR, at(-1), on);
  // Eyes: the boy, the star, his house. When he stands sideways the head turns a little to us, so that we can read him.
  const toUs = 0.62 * (1 - seg(t, h.pull[0] - 0.05, h.pull[1]));
  if (h.i === 0) {
    p.headPitch += -0.42 * track(t, [[0, 0.2], [0.35, 1], [0.75, 1], [1.0, 0]]) + 0.42 * seg(t, 5.55, 5.95); p.headYaw += track(t, [[0, -0.5], [0.9, -0.5], [1.65, toUs]]) * (t < h.pull[0] - 0.05 ? 1 : toUs / 0.62);
    p.curl -= 0.1 * seg(t, 6.3, 6.6); if (t > 6) cheer(p, t, 0.75 * seg(t, 6.35, 6.7));
  } else {
    const M = TEEN, back = seg(t, ...h.turn!); // he looks at his son, then at what is left, breathes, and gives
    p.headYaw += 0.45 * (1 - back) * seg(t, M + 0.1, M + 0.5) + toUs * back;
    p.headPitch -= 0.3 * seg(t, M + 0.1, M + 0.5) * (1 - back); p.headPitch += 0.2 * seg(t, 8.85, 9.2) * (1 - seg(t, 9.7, 10)); p.curl += 0.16 * seg(t, 8.9, 9.25) * (1 - seg(t, 9.45, 9.7));
    handToMouth(p, seg(t, 8.65, 8.95) * (1 - seg(t, 9.0, 9.34)), 1);
  }
  return a;
};

/** Old now, under the last board of his roof. He sees his son fall, looks up at his only shelter, and takes it down. */
function helpAct(t: number): Actor {
  const a = helper(t), p = a.pose, h = HAULS[2], H = HELP, c = plank(t, LAST);
  stoop(p, t < RISE ? 1 - 0.75 * seg(t, H + 0.85, H + 1.15) : 1 - 0.6 * seg(t, ...h.place), t);
  if (t < RISE) {
    const out = seg(t, ...h.pull), shock = seg(t, H + 0.02, H + 0.4), up = seg(t, H + 0.55, H + 0.8) * (1 - seg(t, H + 1.4, H + 1.65)), grab = seg(t, H + 0.72, H + 1.15);
    p.headYaw = -0.75 + 0.25 * shock * (1 - out); p.headPitch += -0.5 * up + 0.05; p.lean += 0.12 * shock * (1 - up);
    if (t < H) { hugSelf(p, 1); shiver(p, t, 0.7); return a; }
    hugSelf(p, 1 - seg(t, H, H + 0.4)); handsOnCheeks(p, shock * (1 - seg(t, H + 0.45, H + 0.95)));
    const tip = grab * (1 - out); p.hip = add(p.hip, [0, 0.075 * tip, 0]); p.footL = add(p.footL, [0, 0.075 * tip, 0]); p.footR = add(p.footR, [0, 0.075 * tip, 0]); p.toeL = p.toeR = 0.55 * tip;
    const hand = (s: 1 | -1): V3 => mix(toLocal(a, [HX - 0.4, 2.02, 0.2 - 0.13 * s]), CARRIES(s), out);
    p.handL = mix(p.handL, hand(1), grab); p.handR = mix(p.handR, hand(-1), grab); p.lean += 0.1 * grab * (1 - out);
    shiver(p, t, 0.9 * seg(t, H + 1.65, H + 1.9)); // the rain reaches him
    return a;
  }
  const set = seg(t, h.place[0] - 0.1, h.place[0] + 0.46), let_ = seg(t, h.place[1] + 0.02, h.place[1] + 0.35);
  const at_ = (s: 1 | -1): V3 => mix<V3>(CARRIES(s), toLocal(a, [c.pos[0] + 0.11 * s, c.pos[1] - 0.06, c.pos[2] - 0.5]), set);
  p.handL = mix(at_(1), p.handL, let_); p.handR = mix(at_(-1), p.handR, let_); p.headPitch -= 0.25 * set; p.headYaw -= 0.35 * (1 - set);
  return a;
}
/** The two halves of the plank that broke, from the crack to the ground. */
export const broken5 = (t: number): Plank[] => [-1, 1].map((s) => {
  const u = Math.max(0, t - FALL), from = add(step(WEAK), [0, -0.04, 0.27 * s]), y = Math.max(0.05 + 0.03 * (s > 0 ? 1 : 0), from[1] - 4.6 * Math.max(0, u - (s > 0 ? 0.03 : 0.12)) ** 2), k = clamp((from[1] - y) / (from[1] - 0.08));
  return { pos: [from[0] + 0.14 * s * k + 0.1 * k, y, from[2] + 0.12 * s * k], rot: [0.7 * k * s, s * (0.9 * k * (1 - 0.95 * seg(k, 0.8, 1))), 0] };
});
/** The family photo: on the wall, then against his chest in the rain, then on the chair. */
export const photoAt = (t: number): V3 => (t < AGAIN ? [HX - 0.05, 0.66, -0.43] : t < RET ? [HX + 0.27, 0.86 + 0.006 * Math.sin(t * 9), 0] : [HX, 0.68, 0]);
export const size = (t: number) => (t < TEEN ? 0.62 : t < MAN ? 0.82 : 1);
const at = (p: V3, s: number): V3 => mul(p, 1 / s);
/** In his own units: draw him inside a group scaled by size(t). */
export const son = (t: number): Actor => alive(sonAct(t), t, 2);
const sonAct = (t: number): Actor => {
  const s = size(t);
  const reach = (p: Pose, k: number, sway = 0) => { p.handL = mix(p.handL, [0.15, 1.9, 0.24 + sway] as V3, k); p.handR = mix(p.handR, [-0.15, 1.9, 0.24 - sway] as V3, k); p.headPitch = mix(p.headPitch, -0.5, k); p.lean = mix(p.lean, 0.0, k); p.curl = mix(p.curl, 0, k); };
  if (t < TEEN) {
    const a = stepTo(t, { from: at([-0.1, 0, 0], s), to: at(step(0), s), yaw: E, t0: 5.47, t1: 6.2 }), p = a.pose, down = seg(t, 1.0, 1.4) * (1 - seg(t, 4.3, 4.7)), won = seg(t, 6.13, 6.52);
    const jump = (t0: number) => { const u = clamp((t - t0) / 0.42); return 0.62 * u * (1 - u); };
    a.pos = add(a.pos, [0, jump(-0.18) + jump(0.42) + jump(6.3) + jump(6.75), 0]);
    p.curl += 0.32 * down + 0.012 * Math.sin(t * 2.2); // too short: the shoulders fall
    reach(p, 1 - seg(t, 0.95, 1.35), 0.03 * Math.sin(t * 9));
    p.headPitch += track(t, [[1.0, 0], [1.4, 0.4], [2.2, 0.4], [2.6, -0.35], [4.3, -0.3], [4.7, 0.35], [5.9, 0.3], [6.2, 0]]);
    p.headYaw = -0.6 * (1 - 0.35 * won); cheer(p, t, won);
    return a;
  }
  if (t < MAN) {
    const a: Actor = { pos: at(step(2), s), yaw: E, pose: { ...STAND } }, p = a.pose, ask = 1 - seg(t, 8.9, 9.4);
    p.headPitch -= 0.3 * (1 - ask); reach(p, ask, 0.02 * Math.sin(t * 7)); p.headYaw = -0.6; p.curl += 0.012 * Math.sin(t * 2.2);
    return a;
  }
  if (t < TOP) return ordeal(t);
  if (t < RET) {
    const a = onTop(t), p = a.pose, P = LIFT, w = star(t), S = SEES;
    const grip = (x: number) => { const g = toLocal(a, [w[0], w[1] - 0.05, w[2]]); return [g[0] + x, g[1], g[2] - 0.05] as V3; };
    const won = seg(t, P + 0.95, P + 1.25) * (1 - seg(t, P + 2.9, P + 3.1)), sees = seg(t, P + 2.95, P + 3.15), falls = seg(t, P + 3.4, P + 4.0);
    p.headPitch = -0.45 * (1 - seg(t, TOP + 0.4, TOP + 0.95)) - 0.12 * won + 0.2 * sees; p.curl = 0.06 - 0.12 * won + 0.26 * falls; p.lean += 0.1 * sees * (1 - falls);
    p.headYaw = track(t, [[TOP, -0.75], [TOP + 0.4, -0.75], [TOP + 0.95, 0], [P + 2.2, 0], [P + 2.85, 0.75]]);
    const got = seg(t, TOP - 0.02, TOP + 0.13), c = solve(p).chest; p.handL = mix(add(c, [0.13, 0.45, 0.2]), grip(0.13), got); p.handR = mix(add(c, [-0.13, 0.45, 0.2]), grip(-0.13), got);
    if (t >= S) { // the tears come, one hand on his mouth; then he knows what to do
      const go = seg(t, S + 1.35, S + 1.75); p.headYaw = 0.85 - 0.3 * go + 0.16 * Math.sin((t - S) * 7) * seg(t, S + 0.3, S + 0.5) * (1 - seg(t, S + 1.0, S + 1.3));
      sob(p, t, 0.6 * (1 - go)); p.headPitch -= 0.12; p.lean += 0.12 * go; p.handL = mix(p.handL, add(solve(p).chest, [0.02, -0.1, 0.14]), seg(t, S + 0.08, S + 0.45)); p.handR = grip(0); if (t < S + 0.45) p.handL = mix(grip(0.13), p.handL, seg(t, S + 0.08, S + 0.45));
    }
    return a;
  }
  if (t < BUILD) return embrace(t).son;
  if (t < JOY) { // he throws up board after board
    const a: Actor = { pos: [0.98, 0, 0.6], yaw: -0.7, pose: { ...STAND } }, p = a.pose, c = solve(p).chest, u = 0.5 - 0.5 * Math.cos(((t - BUILD) / 1.0) * 2 * Math.PI), k = seg(t, BUILD, BUILD + 0.3) * (1 - seg(t, BUILD + 3.0, BUILD + 3.4));
    p.headPitch = -0.12 - 0.22 * u * k - 0.2 * (1 - k); p.lean += 0.1 * (1 - u) * k;
    p.handL = mix(p.handL, add(c, [0.16, -0.12 + 0.42 * u, 0.36 - 0.12 * u]), k); p.handR = mix(p.handR, add(c, [-0.16, -0.12 + 0.42 * u, 0.36 - 0.12 * u]), k);
    return a;
  }
  return happyPair(t).son;
};
/** The storm: he nearly has it, the step breaks, he falls, he lies there, he remembers his promise, he gets up and climbs again. */
const LAND: V3 = [0.42, 0, 0.75];
const climb = (t: number, t0: number): Actor => { const a = stepTo(t, { from: step(4), to: step(5), yaw: E, t0, t1: t0 + 0.7 }), p = a.pose; p.headYaw = -0.55; p.headPitch = -0.35 + 0.3 * seg(t, t0 - 0.1, t0 + 0.1) * (1 - seg(t, t0 + 0.45, t0 + 0.75)); return a; };
/** The second time he does not only stretch: he jumps. */
const leap = (t: number) => hop(t, TOP - 0.12, 0.34, 0.5);
function ordeal(t: number): Actor {
  if (t < FALL) { // on his toes, fingers a hand away from the star
    const a = climb(t, MAN + 0.3), p = a.pose, k = seg(t, MAN + 0.95, MAN + 1.55), w = 0.015 * Math.sin(t * 9), tip = 0.07 * k;
    p.hip = add(p.hip, [0, tip, 0]); p.footL = add(p.footL, [0, tip, 0]); p.footR = add(p.footR, [0, tip, 0]); p.toeL = p.toeR = 0.5 * k; p.side += 0.02 * Math.sin(t * 5) * k; p.lean += 0.06 * k; p.headPitch -= 0.15 * k;
    const c = toWorld(a, solve(p).chest); p.handL = mix(p.handL, toLocal(a, add(c, [0.2, 0.49 + w, -0.09])), k); p.handR = mix(p.handR, toLocal(a, add(c, [0.12, 0.4 - w, 0.16])), k);
    return a;
  }
  if (t < HIT) {
    const u = t - FALL, T = HIT - FALL, x = u / T, a: Actor = { pos: [mix(step(5)[0], LAND[0], x), step(5)[1] * (1 - x * x), LAND[2] * x], yaw: E, pose: { ...STAND } }, g = collapse(HIT, HIT);
    const was = ordeal(FALL - 1e-4).pose, wave = 0.1 * Math.sin(t * 12), air: Pose = { ...STAND, lean: 0.3, curl: 0.1, headPitch: -0.35, headYaw: -0.8, elbowOut: 0.6, handL: [0.36, 1.7 + wave, 0.36], handR: [-0.36, 1.64 - wave, 0.44], footL: [0.12, 0.34, -0.35], footR: [-0.12, 0.16, -0.12] };
    a.pose = x < 0.45 ? mix(was, air, seg(x, 0, 0.45)) : mix(air, { ...g, headYaw: -0.95 }, seg(x, 0.45, 1))
    return a;
  }
  if (t < AGAIN) {
    const up0 = RISE + 0.25, up1 = RISE + 1.45, a: Actor = { pos: LAND, yaw: E, pose: t < HELP ? collapse(t, HIT) : getUp(t, up0, up1) }, p = a.pose, low = seg(t, HIT + 0.55, HIT + 0.95) * (1 - seg(t, up0, up0 + 0.3)), lift = seg(t, HIT + 0.75, HIT + 1.15);
    p.headYaw = -0.95 + 0.35 * seg(t, up0 + 0.6, up1); p.headPitch += 0.28 * seg(t, HIT, HIT + 0.3) * (1 - lift) - 0.32 * lift * (1 - seg(t, up0 + 0.5, up1)) - 0.4 * seg(t, up1 - 0.35, up1); p.headRoll = 0.12 * low;
    p.handR = mix(p.handR, add(neck(p), [-0.06, -0.03, 0.15]), seg(t, HIT + 0.9, HIT + 1.25) * (1 - seg(t, up0, up0 + 0.25))); // his mother's scarf in his fist
    p.handR = mix(p.handR, add(neck(p), [-0.05, -0.06, 0.13]), seg(t, up0 + 0.75, up1)); p.curl += 0.012 * Math.sin(t * 7) * low;
    return a;
  }
  const a = climb(t, AGAIN + 0.02), p = a.pose, k = seg(t, AGAIN + 0.3, TOP); // the same step, and this time it holds
  a.pos = add(a.pos, [0, leap(t), 0]); const c = solve(p).chest; p.handL = mix(p.handL, add(c, [0.13, 0.45, 0.2]), k); p.handR = mix(p.handR, add(c, [-0.13, 0.45, 0.2]), k); p.headPitch = mix(p.headPitch, -0.45, k); p.headYaw = mix(p.headYaw, -0.75, k);
  return a;
}
/** The son on the last step: takes the star, jumps for joy, turns to show it. */
function onTop(t: number): Actor {
  const a = t < LIFT + 1.9 ? turn(t, { pos: step(5), from: E, to: 0.25, t0: TOP + 0.4, t1: TOP + 0.95 }) : turn(t, { pos: step(5), from: 0.25, to: -E, t0: LIFT + 2.2, t1: LIFT + 2.9 });
  a.pos = add(a.pos, [0, leap(t) + hop(t, LIFT + 1.15, 0.13) + hop(t, LIFT + 1.6, 0.13), 0]);
  return a;
}
/** In the rain: he runs back, lets the star fall, and holds his father. */
export function embrace(t: number): { father: Actor; son: Actor } {
  const R = RET, came = walk(t, { from: [1.6, 0.7], to: [-0.085, 0.7], t0: R - 0.15, t1: R + 1.72, stride: 0.56, lift: 0.06 });
  const F: Actor = { pos: [-0.52, 0, 0.53], yaw: E, pose: { ...STAND } }, f = F.pose, s = came.pose, close = seg(t, R + 2.75, R + 3.35), sees = seg(t, R + 0.35, R + 0.6), looks = seg(t, R + 2.0, R + 2.3) * (1 - seg(t, R + 2.6, R + 2.9));
  stoop(f, 0.55, t); f.curl += 0.2 * (1 - sees) - 0.04 * close; f.lean -= 0.02 * close; f.headYaw = -0.55 - 0.15 * close; f.headPitch += 0.15 - 0.2 * sees + 0.12 * close + 0.22 * looks; f.headRoll = 0.12 * close;
  const calm = seg(t, R + 1.2, R + 1.6); s.lean += 0.05 * (1 - calm) + 0.03 * close; s.curl -= 0.02 * close; f.lean -= 0.04 * calm * (1 - close); f.headYaw -= 0.2 * calm * (1 - close); s.headYaw = 0.5 + 0.2 * Math.max(close, 0.8 * calm); s.headPitch += 0.12 * close; s.headRoll = -0.12 * close;
  shiver(f, t, 1 - close); sob(s, t, 0.35 * close * (1 - 0.6 * seg(t, R + 4.2, R + 4.8)));
  hugSelf(f, 1 - seg(t, R + 0.55, R + 0.95)); openArms(f, seg(t, R + 0.6, R + 1.05) * 0.8 * (1 - 0.85 * seg(t, R + 1.5, R + 1.9))); f.handL = mix(f.handL, add(solve(f).chest, [0.02, -0.07, 0.17]), looks); // his hand finds her scarf
  if (t < R + 3.4) { // the star in his hand, then her scarf, from his neck to his father's
    const L = s.handL; openArms(s, seg(t, R + 0.35, R + 0.9) * 0.85); s.handL = mix(add(L, [0.08, 0.16, 0.16]), s.handL, seg(t, R + 1.15, R + 1.45));
    const w = scarfPath(t, came, F), on = seg(t, R + 1.3, R + 1.65), grip = (z: number) => toLocal(came, add(w, [0.03, -0.02, z])); s.handL = mix(s.handL, grip(0.11), on); s.handR = mix(s.handR, grip(-0.11), on);
  }
  const f0: Actor = { ...F, pose: { ...f } }, s0: Actor = { ...came, pose: { ...s } };
  hold(F, s0, close); hold(came, f0, close, 0.06);
  const pat = 0.05 * Math.max(0, Math.sin((t - R - 3.6) * 7)) * seg(t, R + 3.6, R + 3.9); f.handR = add(f.handR, [0, pat, 0]);
  return { father: F, son: came };
}
const scarfPath = (t: number, s: Actor, f: Actor): V3 => { const k = seg(t, RET + 1.7, RET + 2.3), p = mix(toWorld(s, neck(s.pose)), toWorld(f, neck(f.pose)), k); return [p[0], p[1] + 0.13 * Math.sin(Math.PI * k), p[2]]; };
/** Her scarf: too big for the child, right for the man, then around his father. Position, facing, size of the wearer, sway. */
export const scarf = (t: number): { pos: V3; yaw: number; k: number; sway: number; back: number } => {
  const F = father(t), S = son(t), sway = 0.12 * Math.sin(t * 2.3) + 0.05 * Math.sin(t * 5.1);
  if (t < RET) { const k = size(t); return { pos: mul(toWorld(S, neck(S.pose)), k), yaw: S.yaw, k, sway, back: 0 }; }
  if (t < BUILD) { const u = seg(t, RET + 1.7, RET + 2.3); return { pos: scarfPath(t, S, F), yaw: mix(S.yaw, F.yaw + 2 * Math.PI * 0, u), k: 1, sway, back: -0.35 * (1 - seg(t, RET + 1, RET + 1.5)) }; }
  return { pos: toWorld(F, neck(F.pose)), yaw: F.yaw, k: 1, sway, back: 0 };
};
/** In front of the new house: the gift, the tears of joy, the jumps, arm in arm. */
export function happyPair(t: number): { father: Actor; son: Actor } {
  const J = JOY, F: Actor = { pos: [-0.93, 0, 1], yaw: 0.35, pose: { ...STAND } }, S: Actor = { pos: [-0.38, 0, 1], yaw: -0.35, pose: { ...STAND } }, f = F.pose, s = S.pose;
  const party = seg(t, J + 2.3, J + 2.75) * (1 - seg(t, J + 4.15, J + 4.6)), arm = seg(t, J + 4.3, J + 4.85), moved = seg(t, J + 1.3, J + 1.6) * (1 - seg(t, J + 1.95, J + 2.35));
  F.pos = add(F.pos, [0, [2.6, 3.08, 3.56].reduce((y, x) => y + hop(t, J + x, 0.13), 0), 0]); S.pos = add(S.pos, [0, [2.5, 2.96, 3.42, 3.88].reduce((y, x) => y + hop(t, J + x, 0.2), 0), 0]);
  const sway = 0.03 * Math.sin((t - J) * 2.4) * arm;
  f.headYaw = track(t, [[J, 0.2], [J + 0.5, 0.2], [J + 1.0, 0.55], [J + 2.2, 0.55], [J + 2.6, -0.1], [J + 4.4, -0.05]]); f.headPitch = -0.3 * (1 - seg(t, J + 0.6, J + 1)) - 0.12 * party; f.curl += 0.12 * moved - 0.03; f.side = 0.13 * arm + sway; f.headRoll = 0.1 * arm;
  s.headYaw = track(t, [[J, 0.1], [J + 0.4, -0.5], [J + 2.1, -0.5], [J + 2.5, 0.1], [J + 4.4, 0.05]]); s.headPitch = -0.1 * party; s.side = -0.13 * arm + sway; s.headRoll = -0.1 * arm;
  stoop(f, 0.6 * (1 - 0.5 * party), t);
  const gift = seg(t, J + 0.35, J + 0.75) * (1 - seg(t, J + 1.9, J + 2.3)), c = solve(s).chest; s.handL = mix(s.handL, add(c, [0.45, 0.18, 0.12]), gift); s.handR = mix(s.handR, add(c, [-0.2, -0.05, 0.42]), gift * 0.8);
  f.handR = add(f.handR, [-0.03 * arm, 0.08 * arm, 0]); s.handL = add(s.handL, [0.03 * arm, 0.08 * arm, 0]);
  handToMouth(f, moved, -1); cheer(f, t, party); cheer(s, t + 0.2, party);
  f.handL = mix(f.handL, toLocal(F, toWorld(S, add(solve(s).chest, [-0.03, -0.1, -0.12]))), arm); s.handR = mix(s.handR, toLocal(S, toWorld(F, add(solve(f).chest, [0.03, -0.24, -0.12]))), arm);
  s.handL = mix(s.handL, add(solve(s).chest, [0.29 + 0.06 * Math.sin(t * 9), 0.38, 0.08]), seg(t, J + 5.5, J + 5.9) * (1 - seg(t, J + 9, J + 9.5)));
  const up = seg(t, J + 5.3, J + 5.8); // then both look up at her
  f.headPitch -= 0.42 * up; s.headPitch -= 0.42 * up; f.headYaw -= 0.1 * up; s.headYaw += 0.1 * up;
  return { father: F, son: S };
}
/** Where the star is: out of reach, in his hands, then hanging in the house. */
export const star = (t: number): V3 => {
  if (t < TOP) return STAR;
  if (t < RET) {
    const P = LIFT, a = onTop(t), up = seg(t, P + 1.0, P + 1.3) * (1 - seg(t, P + 1.95, P + 2.25)), out = seg(t, P + 2.4, P + 2.85) * (1 - seg(t, P + 3.25, P + 3.7)), low = seg(t, P + 3.4, P + 4.1);
    return mix(STAR, toWorld(a, t >= SEES ? [-0.2, 0.98, 0.25] : [0.03, 1.24 + 0.8 * up + 0.12 * out - 0.14 * low, 0.27 - 0.19 * up + 0.12 * out]), seg(t, TOP + 0.13, TOP + 0.75));
  }
  if (t < BUILD) { // carried, then dropped: his father matters more
    const D = RET + 1.1, held = (x: number) => { const a = embrace(x).son; return toWorld(a, add(solve(a.pose).armL.end, [0.05, -0.06, 0.08])); };
    if (t < D) return held(t);
    const p = held(D), u = t - D, y = Math.max(0.17, p[1] - 4.9 * u * u);
    return [p[0] - 0.12 * Math.min(u, 0.45), y, Math.min(1.05, p[2] + 0.5 * Math.min(u, 0.45))];
  }
  return mix<V3>([0.45, 0.9, 0.9], TIP, seg(t, BUILD + 2.75, JOY + 0.35));
};
/** The new house: centre, width, wall height, top of the roof. Boards land one after the other. */
export const BIG = { x: -0.62, w: 2.5, wall: 2.4, apex: 3.4, z: -0.4 };
export const TIP: V3 = [BIG.x, 3.72, -0.35];
/** The mother, above them, in the place of honour. */ export const PORTRAIT: V3 = [BIG.x, 2.2, BIG.z + 0.1];
export const lands = (i: number) => BUILD + 0.55 + i * 0.15; // 0-7 walls, 8-13 roof, 14 door and windows
export const sonPoint = (t: number, up = 0): V3 => { const a = son(t), h = toWorld(a, solve(a.pose).head); return mul([h[0], h[1] + up, h[2]], size(t)); };
export const home = (t: number) => (t < TEEN ? 1 - 0.25 * seg(t, 2, 2.6) : t < MAN ? 0.6 - 0.15 * seg(t, 9.7, 10.2) : t < AGAIN ? 0.4 * (1 - seg(t, HELP + 1.15, HELP + 1.45)) : 0); // the lamp of the house
export const age = (t: number) => (t < TEEN ? 0 : t < MAN ? 0.5 : 1); // the father's years, with his son's size
export const rain = (t: number) => (t < MAN ? 0 : t < TOP ? 0.8 + 0.2 * seg(t, MAN, MAN + 1.1) : 1 - seg(t, BUILD + 0.1, BUILD + 1.3));
/** 0 night, 1 morning. */
export const dawn = (t: number) => seg(t, BUILD + 0.1, BUILD + 3.4);

type View = { pos: V3; look: V3; fov: number };
const WIDE: View = { pos: [0.5, 2.1, 13], look: [0.15, 1.95, 0], fov: 34 }, HIM: View = { pos: [0.75, 1.75, 5.1], look: [-0.62, 1.5, 0], fov: 34 };
/** Wide to understand, close to feel. */
export const view = (t: number): View => {
  if (t < TEEN) return mix<View>(mix<View>(WIDE, { pos: [-0.2, 1.5, 5.9], look: [-0.45, 1.35, 0], fov: 34 }, seg(t, 0.75, 1.45) * (1 - seg(t, 2.75, 3.6))), { pos: [2.0, 1.55, 5.1], look: [0.24, 1.35, 0], fov: 34 }, seg(t, 5.2, 6.2));
  if (t < MAN) return mix(WIDE, HIM, seg(t, 8.35, 9.1));
  if (t < HELP) { // the storm, then his fingers near the star, then the fall: the star stays in the picture, far above him
    const near: View = { pos: [2.2, 3.0, 4.9], look: [1.72, 3.02, 0], fov: 34 }, down: View = { pos: [1.35, 1.25, 9.2], look: [1.3, 1.7, 0], fov: 34 }, close: View = { pos: [1.6, 0.85, 5.6], look: [1.5, 0.82, 0.4], fov: 34 };
    const v = mix(mix(mix(WIDE, near, seg(t, MAN + 0.15, MAN + 1.2)), down, seg(t, FALL + 0.08, HIT + 0.05)), close, seg(t, HIT + 0.55, HIT + 1.7)), hit = Math.exp(-7 * Math.max(0, t - HIT)) * (t > HIT ? 1 : 0);
    return { ...v, look: add(v.look, [0, 0.05 * hit * Math.sin((t - HIT) * 55), 0]) };
  }
  if (t < RISE) return mix<View>({ pos: [-0.8, 1.6, 4.7], look: [-1.45, 1.74, 0], fov: 34 }, { pos: [-0.9, 1.65, 4.1], look: [-1.5, 1.72, 0], fov: 34 }, seg(t, HELP, RISE));
  if (t < AGAIN) return mix<View>({ pos: [1.5, 1.0, 5.9], look: [1.42, 0.98, 0], fov: 34 }, { pos: [1.5, 1.6, 8.5], look: [1.45, 1.85, 0], fov: 34 }, seg(t, RISE + 0.3, AGAIN));
  if (t < BACK) return mix<View>(mix<View>({ pos: [2.25, 3.0, 5.0], look: [1.75, 2.98, 0], fov: 34 }, { pos: [2.25, 3.65, 4.1], look: [1.8, 3.42, 0], fov: 34 }, seg(t, AGAIN + 0.3, TOP + 0.8)), { pos: [1.35, 3.5, 3.1], look: [1.66, 3.32, 0], fov: 34 }, seg(t, LIFT + 1.8, LIFT + 3.3));
  if (t < SEES) { const k = seg(t, BACK, SEES); return { pos: mix<V3>([1.2, 3.1, 1.15], [0.55, 2.55, 1.1], k), look: mix<V3>([-1.24, 1.02, 0], [-1.26, 1.02, 0], k), fov: 40 }; }
  if (t < RET) return { pos: mix<V3>([0.75, 3.45, 2.5], [0.85, 3.45, 2.2], seg(t, SEES, RET)), look: [1.62, 3.36, 0], fov: 34 };
  if (t < BUILD) return mix<View>({ pos: [0.2, 1.6, 7.2], look: [0.25, 1.3, 0.6], fov: 34 }, { pos: [-0.25, 1.65, 3.9], look: [-0.3, 1.36, 0.6], fov: 34 }, seg(t, RET + 0.5, RET + 2.0));
  const big: View = { pos: [-0.2, 2.1, 12.2], look: [-0.5, 1.95, 0], fov: 34 };
  if (t < JOY) return big;
  return mix<View>(mix(big, { pos: [-0.5, 1.85, 8.2], look: [-0.62, 1.9, 0], fov: 34 }, seg(t, JOY + 0.1, JOY + 1.2)), { pos: [-0.64, 1.85, 6.7], look: [-0.64, 2.0, 0.6], fov: 34 }, seg(t, JOY + 3.4, JOY + 5.2));
};
const headOf = (a: Actor): V3 => toWorld(a, solve(a.pose).head);
const focus = (t: number): V3 => t < 5.3 ? [track(t, [[0, 0.8], [1.2, -0.3], [2.3, -0.6], [4.4, 0.2]]), 1.7, 0]
  : t < TEEN ? sonPoint(t) : t < MAN ? headOf(father(t)) : t < HELP ? sonPoint(t) : t < RISE ? headOf(father(t)) : t < BACK ? sonPoint(t) : t < SEES ? headOf(father(t)) : t < RET ? sonPoint(t)
  : t < BUILD ? mix(headOf(father(t)), sonPoint(t), 0.5) : t < JOY ? [-0.6, 1.9, 0] : mix(headOf(father(t)), sonPoint(t), 0.5);

export const faces = (t: number): Record<string, Face> => ({
  father: t < TEEN ? feel(t, [[0, 'tender'], [1.0, 'worry'], [1.9, 'effort', 0.2], [2.7, 'calm'], [5.5, 'tender'], [6.25, 'joy', 0.25]])
    : t < MAN ? feel(t, [[TEEN, 'tender'], [8.6, 'worry'], [9.4, 'tender'], [9.72, 'effort', 0.2], [10.4, 'sad']])
    : t < TOP ? feel(t, [[MAN, 'worry'], [HELP - 0.1, 'shock', 0.1], [HELP + 0.6, 'worry'], [HELP + 1.0, 'effort', 0.2], [HELP + 1.65, 'cold', 0.25], [RISE + 0.6, 'effort']])
    : t < RET ? feel(t, [[BACK, 'cry'], [BACK + 1.15, 'wonder', 0.2], [BACK + 1.8, 'brave']])
    : t < BUILD ? feel(t, [[RET, 'cry'], [RET + 0.35, 'wonder', 0.2], [RET + 0.95, 'happyTears', 0.5], [RET + 2.0, 'brave', 0.3], [RET + 2.9, 'happyTears', 0.4]])
    : t < JOY ? feel(t, [[BUILD, 'tender'], [BUILD + 0.35, 'wonder', 0.25]])
    : feel(t, [[JOY, 'wonder'], [JOY + 1.2, 'happyTears', 0.4], [JOY + 2.35, 'joy'], [JOY + 5.5, 'happyTears', 0.5]]),
  son: t < TEEN ? feel(t, [[0, 'hope'], [0.95, 'sad', 0.3], [2.2, 'hope'], [6.1, 'joy', 0.2]])
    : t < MAN ? feel(t, [[TEEN, 'laugh'], [9, 'hope']])
    : t < TOP ? feel(t, [[MAN, 'effort'], [MAN + 0.95, 'hope'], [MAN + 1.45, 'laugh', 0.25], [FALL, 'shock', 0.12], [HIT + 0.1, 'cold', 0.2], [HIT + 0.6, 'cry', 0.4], [RISE + 0.15, 'worry', 0.3], [RISE + 0.45, 'effort', 0.35], [AGAIN + 0.55, 'hope']])
    : t < RET ? feel(t, [[TOP, 'hope'], [TOP + 0.45, 'laugh', 0.2], [TOP + 0.95, 'joy', 0.2], [LIFT + 2.2, 'laugh'], [LIFT + 2.95, 'shock', 0.18], [LIFT + 3.55, 'cry', 0.5]])
    : t < BUILD ? feel(t, [[RET, 'cry'], [RET + 3.7, 'happyTears', 0.6]])
    : t < JOY ? feel(t, [[BUILD, 'happy'], [BUILD + 2.6, 'laugh']])
    : feel(t, [[JOY, 'laugh'], [JOY + 2.3, 'joy'], [JOY + 5.5, 'laugh']]),
});

// ---------------------------------------------------------------- opening: its own seconds, 0 to PRO (film time OPEN and after)
export const KID = 0.62;
/** Table with the photo, window with the star behind it. */
export const ROOM = { photo: [-0.66, 0.84, 0] as V3, table: 0.62, window: [0.36, 1.98] as [number, number], star: [0.4, 2.08, -1.9] as V3 };
export function opening(t: number): { father: Actor; son: Actor } {
  if (t < WIN) { // he is already coming when we enter; one hand to his own eye, then down to his son's height
    const look = seg(t, 1.75, 2.15), kid = turn(t, { pos: at([-0.24, 0, 0.1], KID), from: -E, to: 0.95, t0: 1.65, t1: 2.2 }), k = kid.pose, up = seg(t, 2.7, 3.2); k.handR = mix(k.handR, add(solve(k).chest, [0.02, -0.1, 0.15]), up);
    k.headYaw = mix(0.72, 0.1, look) + 0.35 * up; k.headPitch = mix(0.24, -0.24, look) - 0.3 * up; k.curl += 0.2 * (1 - look); sigh(k, t, 0.6);
    const f = toLocal(kid, at([ROOM.photo[0] + 0.21, ROOM.photo[1] + 0.07 * Math.sin(t * 2.3), 0.06], KID)); k.handL = mix(k.handL, f, 1 - seg(t, 1.45, 1.85)); // his fingers on the frame
    const dad = walk(t, { from: [1.2, -0.12], to: [0.72, -0.12], t0: -0.45, t1: 0.65, stride: 0.42 }), p = dad.pose, down = seg(t, 1.4, 2.15), wipe = seg(t, 0.65, 0.95) * (1 - seg(t, 1.2, 1.5)), point = seg(t, 2.1, 2.5);
    kneel(p, down); p.headYaw = 0.5 - 0.15 * point; p.headPitch += 0.22 * seg(t, 0.4, 0.75) * (1 - down) - 0.38 * point * (1 - 0.8 * seg(t, 3.6, 4.0)); p.curl += 0.12 * seg(t, 0.6, 0.9) * (1 - down);
    wipeTear(p, t, wipe, 1); touch(dad, add(mul(toWorld(kid, solve(k).shL), KID), [0.03, 0.05, 0.02]), seg(t, 2.0, 2.35), 1);
    p.handR = mix(p.handR, add(solve(p).shR, [-0.06, 0.42, 0.34]), point);
    return { father: dad, son: kid };
  }
  const W = WIN, kid: Actor = { pos: at([-0.21, 0, 0.08], KID), yaw: 0.12, pose: { ...STAND } }, k = kid.pose, reach_ = seg(t, W + 0.15, W + 0.45);
  k.headPitch = -0.3; k.handL = mix(k.handL, [0.27, 1.57, 0.44], reach_); k.handR = mix(k.handR, [-0.27, 1.6, 0.44], reach_);
  k.hip = add(k.hip, [0, 0.05 * reach_, 0]); k.footL = add(k.footL, [0, 0.05 * reach_, 0]); k.footR = add(k.footR, [0, 0.05 * reach_, 0]); k.toeL = k.toeR = 0.4 * reach_;
  const dad: Actor = { pos: [0.22, 0, -0.5], yaw: -0.1, pose: { ...STAND } }, p = dad.pose, far = seg(t, W + 0.35, W + 0.6) * (1 - seg(t, W + 0.95, W + 1.2)), him = seg(t, W + 1.0, W + 1.3); kneel(p, 1); // the star is far; he looks at his son; he nods
  p.headYaw = 0.25 * far - 0.7 * him; p.headPitch = 0.1 - 0.42 * far + 0.06 * him; sigh(p, t, W + 0.75); nod(p, t, W + 1.35); touch(dad, add(mul(toWorld(kid, solve(k).shL), KID), [0.0, 0.05, 0]), 1, -1);
  return { father: dad, son: kid };
}
export const openingView = (t: number): View => t < WIN
  ? mix<View>({ pos: [-0.26, 1.14, 3.8], look: [-0.24, 1.08, 0], fov: 34 }, { pos: [0.06, 1.35, 5.4], look: [0.05, 1.34, 0], fov: 34 }, seg(t, 0.1, 1.05))
  : { pos: mix<V3>([0.03, 1.12, 3.5], [0.03, 1.13, 3.2], seg(t, WIN, PRO)), look: [0.01, 1.18, 0], fov: 34 };
export const openingFaces = (t: number): Record<string, Face> => ({
  son: feel(t, [[0, 'sad'], [2.0, 'worry'], [2.7, 'wonder', 0.3], [WIN + 0.1, 'laugh', 0.3], [WIN + 1.5, 'hope']]),
  father: feel(t, [[0, 'tender'], [0.45, 'sad', 0.35], [1.5, 'tender'], [WIN + 0.35, 'worry', 0.25], [WIN + 1.15, 'brave', 0.35]]),
});
const kidHead = (t: number, up = 0): V3 => { const a = opening(t).son, h = toWorld(a, solve(a.pose).head); return mul([h[0], h[1] + up, h[2]], KID); };
const dadHead = (t: number, up = 0): V3 => { const h = headOf(opening(t).father); return [h[0], h[1] + up, h[2]]; };
/** One clock for everything: the edit says which film time is on screen; before OPEN + PRO we are inside, in the opening's own seconds. */
export const inside = (f: number) => f < OPEN + PRO + 1e-6;
const when = <T>(a: (t: number) => T, b: (f: number) => T) => (now: number): T => { const f = CUT.film(now + 1e-7); return inside(f) ? a(f - OPEN) : b(f); };
const see = when(openingView, view), shots = <T extends { at: number }>(x: T[]) => x.filter((s) => CUT.kept(s.at)).map((s) => ({ ...s, at: real(s.at) }));
const remembers = (now: number) => CUT.memories.reduce((k, m) => Math.max(k, seg(now, m.at - 0.12, m.at + 0.02) * (1 - seg(now, m.until - 0.02, m.until + 0.15))), 0), M0 = CUT.memories[0].at;

export const planks: Timing = {
  id: 'planks', duration: CUT.end, cuts: CUT.cuts, impacts: [real(HIT)], view: see, faces: when(openingFaces, faces), story: planksStory,
  focus: when((t) => (t < WIN ? mix(kidHead(t), dadHead(t), 0.45 * seg(t, 0.6, 1.9)) : mix(kidHead(t), dadHead(t), 0.5)), focus),
  actors: when((t): Record<string, Actor> => { const o = opening(t); return { father: alive(o.father, t, 1), son: alive(o.son, t, 2) }; }, (t) => ({ father: father(t), son: son(t) })),
  scale: when(() => ({ father: 1, son: KID }), (t) => ({ father: 1, son: size(t) })),
  mustSee: [
    { name: 'the photo', at: () => ROOM.photo, size: 0.36, from: 0, to: WIN - 0.1 }, { name: 'the star in the window', at: () => ROOM.star, size: 0.2, from: 2, to: WIN - 0.1 },
    { name: 'the star at once', at: () => STAR, size: 0.36, from: PRO, to: real(0.75) }, { name: 'the first step and the star', at: () => STAR, size: 0.36, from: real(4.59), to: real(5.1) },
    { name: 'the house with its hole', at: () => [HX, 1.25, 0], size: 2.4, from: real(4.59), to: real(5.1) },
    { name: 'the star he almost touches', at: () => STAR, size: 0.36, from: real(MAN + 0.1), to: real(FALL) }, { name: 'the star, far above the fallen man', at: () => STAR, size: 0.36, from: real(HIT), to: real(HIT + 0.55) },
    { name: 'the board, his last roof', at: () => SLOTS[LAST].pos, size: 0.25, from: real(HELP), to: real(HELP + 1.15) }, { name: 'the new step going up behind him', at: (t) => plank(CUT.film(t), LAST).pos, size: 0.2, from: real(RISE + 0.75), to: real(AGAIN - 0.05) },
    { name: 'the father in the rain', at: () => [HX, 0.85, 0], size: 1.0, from: real(BACK + 0.4), to: real(BACK + 3) },
    { name: 'the new house', at: () => [BIG.x, 1.9, BIG.z], size: 3.8, from: real(BUILD), to: real(JOY + 0.55) },
    { name: 'the star on the roof at the end', at: () => TIP, size: 0.5, from: CUT.end - 0.6, to: CUT.end - 0.05 }, { name: 'her portrait at the end', at: () => PORTRAIT, size: 0.6, from: real(JOY + 1), to: CUT.end - 0.05 },
  ],
  text: [
    { kind: 'bubble', from: 'left', text: MISS, at: 0.08, until: 1.6, event: 0, adds: 'who the woman in the photo is', size: 50, anchor: (t) => kidHead(t, 0.14) },
    { kind: 'bubble', from: 'right', text: DREAM, at: 1.62, until: WIN - 0.02, event: 1.6, adds: 'the star is his dream, and she believed in it', size: 46, anchor: (): V3 => [-0.34, 1.4, 0] },
    { kind: 'bubble', from: 'left', text: WILL, at: WIN + 0.18, until: WIN + 1.8, event: WIN + 0.12, adds: 'he promises her', size: 46, anchor: (t) => add(kidHead(t, 0.17), [-0.1, 0, 0]) },
    { kind: 'caption', text: LINE, at: M0 + 0.03, until: CUT.memories.at(-1)!.until + 0.08, event: M0, adds: 'what every step was made of', y: 236 },
    ...([
      [HIGHER, 'left', 5.86, 7.38, 'what he asks for', 1.25], [HIGHER, 'left', TEEN + 0.06, TEEN + 1.72, 'years later, the same word', 0.3],
      [PROMISE, 'left', HIT + 0.55, HELP - 0.01, 'why he will get up', 0.24], [DID, 'left', TOP + 0.5, TOP + 2.4, 'whom he did it for', 0.92], [LOOK, 'right', TOP + 2.42, BACK - 0.01, 'he wants to share it with him', 0.45], [FOR_YOU, 'left', JOY + 0.5, JOY + 2.4, 'who the house is for', 0.62],
    ] as [string, 'left' | 'right', number, number, string, number][]).map(([text, from, a, b, adds, up]) => ({ kind: 'bubble' as const, from, text, at: real(a), until: real(b), event: real(a) - 0.03, adds, size: text === DID ? 50 : text === PROMISE ? 46 : 42, anchor: (t: number) => add(sonPoint(CUT.film(t), up), [text === FOR_YOU ? 0.9 : 0, 0, 0]) })),
  ],
  audio: {
    space: 'open', camera: see, surface: () => [['footstep/wood', -4]], cloth: { father: -11, son: -14 }, hush: CUT.memories,
    beds: [
      { sound: 'city/night', db: when((t) => (t < WIN ? -30 : -24), (t) => -21 - 6 * seg(t, MAN, MAN + 1) - 30 * dawn(t)), fadeIn: 0.1, fadeOut: 0.5, why: 'a calm evening' },
      // Loud storm, then almost nothing when he is on the ground: silence makes people hold their breath.
      { sound: 'rain/street', db: (now) => when(() => -70, (t) => (t < MAN ? -70 : -9 - 11 * seg(t, HIT, HIT + 0.35) * (1 - seg(t, HELP - 0.05, HELP + 0.1)) - 5 * seg(t, RISE, RISE + 0.3) * (1 - seg(t, AGAIN - 0.3, AGAIN)) - 7 * seg(t, TOP, TOP + 0.5) * (1 - seg(t, LIFT + 2.9, LIFT + 3.3)) - 5 * seg(t, RET + 1.6, RET + 2.4) - 45 * seg(t, BUILD, BUILD + 1.4)))(now) - 24 * remembers(now), why: 'the weather the house no longer stops' },
      { sound: 'birds/park', db: when(() => -70, (t) => -60 + 42 * dawn(t)), fadeOut: 0.8, why: 'morning' },
    ],
    shots: [
      ...[0.1, 1.1, 2.1, 3.1, 4.1].map((at) => ({ sound: 'clock-tick', at, db: -20, pos: [0.9, 1.6, -1] as V3, why: 'the silence of a house where someone is missing' })),
      // Her tune: three falling notes and one that rises. It returns when he keeps his promise, with the memories, and at the end.
      ...melody(0.2, [[0, 76], [0.6, 74], [1.2, 72]], -8, 'her tune, unfinished'), ...broken(1.6, [53, 60, 65, 69], { beats: 6, why: 'he kneels' }), ...melody(2.5, [[0, 77], [0.7, 76], [1.35, 79]], -8, 'she believed in him'),
      ...broken(WIN + 0.1, [48, 55, 64, 67], { beats: 5, why: 'hope' }), ...melody(WIN + 0.25, [[0, 76], [0.6, 79], [1.2, 84]], -8, 'he promises'),
      ...shots([
        { sound: 'plank/pull', at: 2.15, db: -5, pos: SLOTS[0].pos, why: 'a plank leaves the house' }, { sound: 'plank/knock', at: 5.42, db: -4, pos: step(0), why: 'it becomes a step' },
        ...[5.82, 6.19].map((at) => ({ sound: 'footstep/wood', at, db: -5, pos: step(0), why: 'he climbs' })), { sound: 'plank/pull', at: 9.75, db: -5, pos: SLOTS[3].pos, why: 'another one' },
        { sound: 'thunder', at: MAN + 0.02, db: -6, why: 'the storm' }, ...[0.62, 0.98].map((x) => ({ sound: 'footstep/wood', at: MAN + x, db: -6, pos: step(5), why: 'one more step' })), { sound: 'creak/wood', at: MAN + 1.35, db: -8, pos: step(5), why: 'the step complains' },
        { sound: 'plank/knock', at: FALL - 0.02, db: 2, pos: step(5), why: 'it breaks' }, { sound: 'plank/pull', at: FALL, db: 1, pos: step(5), why: 'the wood tears' }, { sound: 'creak/wood', at: FALL - 0.2, db: -4, pos: step(5), why: 'one second too late' }, { sound: 'body/fall', at: HIT, db: 1, pos: [0.9, 0.1, 0.75] as V3, why: 'he hits the ground' }, { sound: 'footstep/puddle', at: HIT + 0.02, db: -5, pos: [1.2, 0, 0.75] as V3, why: 'mud and water' }, { sound: 'plank/knock', at: FALL + 0.68, db: -9, pos: [1.6, 0, -0.3] as V3, why: 'half a plank after him' },
        { sound: 'breath/in', at: HIT + 0.95, db: -6, pos: [2.0, 0.2, 0.75] as V3, why: 'he is alive, and beaten' },
        { sound: 'plank/pull', at: HELP + 1.24, db: -3, pos: SLOTS[LAST].pos, why: 'his last roof' }, { sound: 'cloth', at: RISE + 0.35, db: -7, pos: [1.6, 0.4, 0.75] as V3, why: 'he pushes on his hands' }, { sound: 'plank/knock', at: RISE + 1.24, db: -4, pos: step(5), why: 'the step is there again' },
        ...[0.35, 0.71].map((x) => ({ sound: 'footstep/wood', at: AGAIN + x, db: -4, pos: step(5), why: 'it holds' })),
        { sound: 'breath/in', at: LIFT + 2.98, db: -9, pos: () => sonPoint(LIFT + 3), why: 'he stops breathing' },
        { sound: 'plank/place', at: RET + 1.45, db: -9, pos: [0.1, 0.1, 1] as V3, why: 'the star falls' },
        { sound: 'cloth', at: RET + 1.75, db: -10, pos: [-0.3, 1.5, 0.6] as V3, why: 'her scarf around his neck' },
        ...Array.from({ length: 14 }, (_, i) => ({ sound: i % 2 ? 'hammer/wood' : 'plank/knock', at: lands(i), db: -10, pos: [BIG.x, 0.3 + i * 0.2, BIG.z] as V3, why: 'the new house goes up' })),
      ]),
      ...broken(PRO + 0.1, [48, 55, 60, 64], { beats: 6, db: -17 }), ...broken(real(4.59), [53, 60, 65, 69], { beats: 6, db: -16 }), ...melody(real(5.9), [[0, 76], [0.4, 79], [0.8, 84]], -9, 'the first step'),
      ...broken(real(TEEN), [45, 52, 60, 64], { beats: 6, db: -16, why: 'it costs him' }), ...melody(real(8.7), [[0, 72], [0.6, 71], [1.1, 69]], -10, 'worry'),
      // The climb: quicker and higher, and it stops dead when the step breaks.
      ...broken(real(MAN + 0.1), [45, 52, 57, 60, 64], { beats: 9, step: 0.2, db: -12, why: 'the storm' }), ...melody(real(MAN + 0.5), [[0, 76], [0.4, 79], [0.8, 81], [1.15, 83]], -7, 'almost'),
      { sound: 'cello', note: 45, at: real(HIT + 0.35), db: -11, fadeIn: 0.6, length: 3, track: 'texture' as const, why: 'he is beaten' },
      ...melody(real(HELP + 0.9), [[0, 69], [0.55, 71]], -10, 'he gives the last one'), ...melody(real(HIT + 0.6), [[0, 76], [0.6, 74], [1.2, 72]], -9, 'her tune, very low: the promise'), ...melody(real(RISE + 0.3), [[0, 72], [0.4, 76], [0.8, 79], [1.15, 81]], -6, 'he gets up'), ...broken(real(RISE + 0.35), [45, 52, 57, 64], { beats: 6, step: 0.22, db: -12, why: 'he gets up' }), ...broken(real(AGAIN), [53, 60, 65, 69, 72], { beats: 5, step: 0.17, db: -10, why: 'again' }),
      ...broken(real(TOP + 0.55), [48, 55, 64, 67, 72], { beats: 9, step: 0.2, db: -11, why: 'joy' }), ...melody(real(TOP + 0.7), [[0, 84], [0.4, 86], [0.8, 88], [1.3, 91]], -5, 'he did it'),
      // then nothing: when he sees his father the music stops.
      { sound: 'cello', note: 50, at: real(BACK + 0.4), db: -6, fadeIn: 0.5, length: M0 - real(BACK + 0.4) + 3.6, track: 'texture' as const, why: 'he sees' },
      ...broken(M0 + 0.02, [57, 60, 64, 69], { beats: 9, step: 0.25, db: -15, why: 'he remembers' }), ...melody(M0 + 0.05, [[0, 76], [0.76, 74], [1.52, 72]], -6, 'her tune, one note for each memory'),
      ...broken(real(RET + 1.7), [45, 52, 60, 64], { beats: 4, step: 0.36, db: -13, why: 'her scarf' }), ...melody(real(RET + 1.75), [[0, 76], [0.5, 74], [1.0, 72], [1.5, 79], [2.1, 77]], -6, 'her tune, for his father'), ...broken(real(RET + 3.4), [53, 60, 65, 69], { beats: 4, step: 0.3, db: -12, why: 'the embrace' }),
      ...broken(real(BUILD + 0.1), [55, 59, 62, 67], { beats: 6, step: 0.2, db: -11, why: 'they build' }), ...broken(real(BUILD + 1.9), [55, 60, 64, 67, 72], { beats: 6, step: 0.2, db: -10, why: 'they build' }), ...melody(real(BUILD + 0.4), [[0, 74], [0.45, 76], [0.9, 79], [1.35, 81], [1.8, 83]], -7, 'rising'),
      ...broken(real(JOY + 0.1), [48, 55, 60, 64, 67], { beats: 7, step: 0.27, db: -10, why: 'home' }), ...melody(real(JOY + 0.3), [[0, 84], [0.6, 83], [1.2, 79]], -5, 'home'), ...broken(real(JOY + 2.4), [53, 60, 65, 69, 72], { beats: 7, step: 0.22, db: -9, why: 'joy' }), ...melody(real(JOY + 2.45), [[0, 81], [0.42, 84], [0.84, 86], [1.26, 88]], -5, 'joy'),
      ...melody(real(JOY + 4.5), [[0, 76], [0.32, 74], [0.64, 72]], -6, 'her tune, at home'), ...[48, 55, 64, 72].map((note, i) => ({ sound: 'piano', note, at: CUT.end - 0.95 + 0.05 * i, db: -8, why: 'it rests at last' })),
      { sound: 'cello', note: 57, at: real(RET + 1.7), db: -9, fadeIn: 0.6, length: 3.2, track: 'texture' as const, why: 'the embrace' },
      { sound: 'cello', note: 60, at: real(JOY + 0.3), db: -11, fadeIn: 0.4, length: 5, track: 'texture' as const, why: 'joy that lasts' },
    ],
  },
  keyMoments: [0.4, 1.1, 2.9, WIN + 0.8, WIN + 1.7, ...[0.3, 2.3, 4.9, 6.6, TEEN + 1.6, 10.2, MAN + 0.2, MAN + 1.7, FALL + 0.35, HIT + 0.45, HIT + 1.9, HELP + 0.4, HELP + 1.1, HELP + 1.85, RISE + 0.3, RISE + 1.0, AGAIN - 0.1, AGAIN + 0.5, TOP + 1.35, LIFT + 3.2, BACK + 0.8, BACK + 2.9].map(real), ...CUT.memories.map((m) => m.at + 0.4), ...[SEES + 0.8, RET + 0.9, RET + 2.4, RET + 4.2, BUILD + 1.4, JOY + 1.6, JOY + 2.8, JOY + 5.0].map(real), CUT.end - 0.1],
};
