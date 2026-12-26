// "Hold On": a boy, his sister, a promise made with a hand, and a shadow that does not get smaller when he is brave.
import { alive, kneel, nearFace, nod, shiver, sigh, sob } from '../engine/acting.ts';
import type { Shot } from '../engine/audio/scene.ts';
import { clamp, mix, rnd, seg, track, type V3 } from '../engine/ease.ts';
import type { Timing } from '../engine/episode.ts';
import { feel, soften, type Face } from '../engine/face.ts';
import { handOf, turnHand, type Hand } from '../engine/hands.ts';
import { add, BODY, dot, mul, norm, sit, solve, STAND, STAND_HIP, sub, toLocal, toWorld, type Actor, type Pose } from '../engine/rig.ts';
import { stepTo } from '../engine/walk.ts';
import { CLIMB, END, FALL, GIVE, HELD, HIDE, HOLD, holdStory, LAST, LET, LOW, MEM, NEVER, RISE, SAID, SEE, STEP, TOUCH, VOW } from './hold.story.ts';

const E = Math.PI / 2;
/** Drawing scale of the two children. Their actors live in their own units: world = own x scale. */
export const KB = 0.7, KS = 0.55;
const own = (p: V3, k: number): V3 => mul(p, 1 / k), inside = (a: Actor, k: number, w: V3): V3 => toLocal(a, own(w, k));
export const world = (a: Actor, k: number, p: V3): V3 => mul(toWorld(a, p), k);

// ------------------------------------------------------------------ the house (metres)
export const WALL = -0.75, RISER = 0.22, RUNG = 0.24, FLIGHT = 6, LAND = RISER * FLIGHT, ZB = -0.34;
/** Where one stands: -2 and -1 = the floor in front of the stairs, 0 to 4 = the steps, 5 = the landing. */
export const at = (i: number): V3 => (i < 0 ? [-0.65 + 0.23 * i, 0, ZB] : [-0.6 + RUNG * i, RISER * (i + 1), ZB]);
const TOP: V3 = [0.56, LAND, ZB], spot = (i: number): V3 => (i === 5 ? TOP : at(i));
export const GATE = { x0: 0.89, x1: 1.51, top: LAND + 1.5 }, PHOTO: V3 = [0.665, LAND + 0.99, WALL + 0.03], WINDOW: V3 = [-0.95, 3.72, WALL];
/** A long low chest at the edge of the landing: from below it hides the lantern and the kitten. */
export const CHEST = { x: 1.42, z: 0.43, w: 1.0, h: 0.24, d: 0.12 };
export const LAMP: V3 = [1.36, LAND, 0.05], FLAME: V3 = [LAMP[0], LAND + 0.055, LAMP[2]];
export const inMemory = (t: number) => t >= MEM && t < STEP;
/** Her door opens towards the landing. 0 = closed, 0.28 = a thread of light, 0.45 = room for one arm, 2.5 = wide open. */
export const gate = (t: number) => (inMemory(t) ? 2.5 : track(t, [[0, 0.45], [TOUCH + 0.4, 0.45], [TOUCH + 1.1, 0.95], [18.15, 0.95], [19.1, 0.28], [HOLD, 0.28], [HOLD + 0.35, 0.5], [HOLD + 1.0, 0.95], [SEE + 0.1, 0.95], [SEE + 1.2, 2.5]]));
/** The two thunderclaps on the joined hands, and a first one that opens the night again. */
export const BOLTS = [STEP + 0.2, LET + 0.05, HOLD + 1.0];
export const flash = (t: number) => BOLTS.reduce((k, b) => k + (t >= b && t < b + 0.8 ? Math.exp(-9 * (t - b)) + 0.7 * (t > b + 0.17 ? Math.exp(-10 * (t - b - 0.17)) : 0) : 0), 0);
export const lights = (t: number) => (inMemory(t) ? 1 : 0);

// ------------------------------------------------------------------ the kitten and its shadow
const CAST = 0.55, between = (s: number): V3 => [FLAME[0] + (CAST - FLAME[0]) / s, LAND, FLAME[2] - (FLAME[2] - WALL) / s];
/** Size of the shadow. It breathes, it swells with every fright, and it is at its largest while he holds her hand. Only the kitten makes it small. */
const PLACE: [number, number][] = [
  [0, 7.4], [0.9, 7.8], [MEM, 7.5], [STEP + 0.25, 7.6], [STEP + 0.6, 10.2], [HIDE, 10], [HIDE + 1, 9.4], [TOUCH, 9.4], [LET, 9.2], [LET + 0.4, 11.4], [NEVER, 11], [RISE, 8.6], [CLIMB + 0.5, 8.8], [CLIMB + 1.0, 11.4], [HOLD, 11.4], [HOLD + 1.0, 11.4], [HOLD + 1.35, 13], [SEE + 1.7, 12.6], [SEE + 2.4, 2.1],
];
export type Cat = { pos: V3; yaw: number; /** 1 = back arched, fur up. */ fear: number; walk: number; sit: number; shake: number; headYaw: number; headPitch: number; wrapped: number; where: 'behind' | 'out' | 'lap' };
export const KIT = 0.96;
const LAPCAT: V3 = [0.38, LAND + 0.045, -0.05];
export function cat(t: number): Cat {
  const calm = { fear: 0, walk: 0, sit: 1, shake: 0, headYaw: 0, headPitch: 0, wrapped: 0 };
  if (t >= LAST) return { ...calm, pos: LAPCAT, yaw: -0.95, headYaw: 0.1, headPitch: -0.06 + 0.12 * seg(t, LAST + 0.8, LAST + 2) + 0.02 * Math.sin((t - LAST) * 2.4), where: 'lap' };
  const hiss = [BOLTS[0], BOLTS[1], CLIMB + 0.65, BOLTS[2], SEE + 0.3].reduce((k, h) => k + (t > h && t < h + 0.8 ? Math.sin((Math.PI * (t - h)) / 0.8) : 0), 0);
  const p = between(track(t, PLACE)), soft = seg(t, SEE + 1.6, SEE + 2.3), go = seg(t, SEE + 1.7, SEE + 2.4);
  return { pos: [p[0], p[1], p[2] + 0.0005 * Math.sin(t * 38)], yaw: mix(-E, -E + 0.55, soft), fear: clamp(0.7 + 0.3 * Math.sin(t * 2.1) * 0.25 + 0.35 * hiss) * (1 - soft), walk: go > 0 && go < 1 ? go * 3 : 0, sit: seg(t, SEE + 2.45, SEE + 2.8), shake: 1 - 0.75 * seg(t, GIVE + 1, GIVE + 1.5), headYaw: 0.1 * soft, headPitch: -0.12 * hiss - 0.22 * soft, wrapped: seg(t, GIVE + 1.0, GIVE + 1.2), where: t < SEE ? 'behind' : 'out' };
}
/** A ray from the bulb, through the kitten, to the wall. */
export const shade = (t: number) => { const c = cat(t), s = (FLAME[2] - WALL) / Math.max(0.03, FLAME[2] - c.pos[2]); return { s: s * 1.12, x: FLAME[0] + (c.pos[0] - FLAME[0]) * s, y: FLAME[1] + (LAND - FLAME[1]) * s, fear: c.fear, sit: c.sit, wrapped: c.wrapped, k: inMemory(t) || t >= LAST ? 0 : 1 }; };

// ------------------------------------------------------------------ the two hands: the subject of the film
/** Where they meet: in front of the crack of her door, at the height of both hearts. The same place, the same framing, three times. */
const MEET: V3 = [0.8, LAND + 0.66, -0.54], KNEELING: V3 = [0.83, LAND + 0.4, -0.42];
/** How closed each of his fingers is on hers: first, second, third. */
const FINGERS: [number, number][][] = [0, 1, 2].map((i) => [
  [MEM, 0.12], [MEM + 1.0 + 0.32 * i, 0.12], [MEM + 1.38 + 0.32 * i, 1], [STEP - 0.001, 1], [STEP, 0.1],
  [TOUCH + 0.95 + 0.1 * i, 0.1], [TOUCH + 1.3 + 0.1 * i, 1], [LET + 0.32 + 0.3 * (2 - i), 1], [LET + 0.56 + 0.3 * (2 - i), 0], [LOW - 0.01, 0], [LOW, 0.12], [LOW + 2.1 + 0.12 * i, 0.12], [LOW + 2.75 + 0.12 * i, 1.1], [RISE + 4 * 0.99, 0.8], [HOLD - 0.6, 0.06],
  [HOLD + 0.72 + 0.08 * i, 0.06], [HOLD + 0.98 + 0.08 * i, 1],
  // the second thunder: one finger lifts, waits, and comes back
  ...(i === 0 ? ([[HOLD + 1.42, 1], [HOLD + 1.75, 0.18], [HOLD + 2.25, 0.14], [HOLD + 2.6, 1.05]] as [number, number][]) : ([[HOLD + 1.3, 1], [HOLD + 1.75, i === 1 ? 0.78 : 0.95], [HOLD + 2.2, i === 1 ? 0.78 : 0.95], [HOLD + 2.5, 1.05]] as [number, number][])),
]) as [number, number][][];
export const fingers = (t: number) => FINGERS.map((f) => track(t, f)) as V3;
/** 1 while his hand is on hers. */
const joined = (t: number) => (t >= MEM && t < STEP ? 1 : t < TOUCH ? 0 : t < LET + 1.6 ? seg(t, TOUCH + 0.3, TOUCH + 0.9) * (1 - seg(t, LET + 1.12, LET + 1.6)) : t < HOLD ? 0 : 1);
const fright = (t: number) => seg(t, HOLD + 1.05, HOLD + 1.3) * (1 - 0.8 * seg(t, HOLD + 2.5, HOLD + 3.4)) + 0.8 * seg(t, LET + 0.08, LET + 0.3) * (1 - seg(t, LET + 1.2, LET + 1.8));
/** The centre of his palm when he holds her. */
const palm = (t: number): V3 => {
  if (t >= LAST) return LAPHANDS;
  if (t >= GIVE) return KNEELING;
  const k = fright(t); return add(MEET, [0.0042 * k * Math.sin(t * 43), 0.0035 * k * Math.sin(t * 51 + 1) + 0.02 * seg(t, SEE + 1.4, SEE + 2.0), 0.002 * k * Math.sin(t * 37)]);
};
/** How her palm lies in his. */
const INHIS: V3 = [-0.01, 0.016, 0.038], DOWN: V3 = norm([0.6, -0.8, 0.05]);

// ------------------------------------------------------------------ the boy
type Step = [t0: number, t1: number, from: number, to: number];
/** Every step he takes, always facing the stairs: even when he runs away he goes backwards. */
export const STEPS: Step[] = [
  [STEP + 0.42, STEP + 0.92, -1, -2],
  [HIDE + 0.05, HIDE + 0.62, 0, 1], [HIDE + 0.8, HIDE + 1.32, 1, 2], [HIDE + 1.36, HIDE + 1.84, 2, 3], [HIDE + 1.92, HIDE + 2.38, 3, 4],
  [FALL + 0.02, FALL + 0.3, 4, 3], [FALL + 0.3, FALL + 0.56, 3, 2], [FALL + 0.56, FALL + 0.8, 2, 1],
  [CLIMB + 0.1, CLIMB + 0.62, 1, 2], [CLIMB + 1.35, CLIMB + 1.85, 2, 3], [CLIMB + 1.88, CLIMB + 2.34, 3, 4],
  [SEE + 1.4, SEE + 2.0, 4, 5],
];
const steps = (t: number): Actor => {
  let last: Step | undefined;
  for (const s of STEPS) { if (t < s[0]) break; last = s; if (t <= s[1]) return stepTo(t, { from: own(spot(s[2]), KB), to: own(spot(s[3]), KB), yaw: E, t0: s[0], t1: s[1] }); }
  const where = inMemory(t) ? 4 : !last ? -1 : t >= CLIMB && last[0] < CLIMB ? 1 : t >= HIDE && last[0] < HIDE ? 0 : last[3];
  return { pos: own(spot(where), KB), yaw: E, pose: { ...STAND } };
};
/** Sitting on the floor, folded on himself; then halfway up; then up. */
const HUDDLE: Pose = { ...STAND, hip: [0, 0.1, 0], lean: 0.12, curl: 0.5, headPitch: 0.05, footL: [0.1, BODY.ankle, 0.42], footR: [-0.085, BODY.ankle, 0.42], handL: [0.06, 0.36, 0.36], handR: [-0.06, 0.3, 0.4], elbowOut: 0.35 };
const HALFWAY: Pose = { ...STAND, hip: [0, 0.5, 0.06], lean: 0.42, curl: 0.2, footL: [0.1, BODY.ankle, 0.42], footR: [-0.09, 0.08, -0.28], toeR: 1.05, handL: [0.12, 0.6, 0.42], handR: [-0.2, 0.42, 0.24] };
const ahead = (p: V3): V3 => add(p, [0, 0, 0.42]);
const RISEN: Pose = { ...STAND, hip: ahead(STAND.hip), handL: ahead(STAND.handL), handR: ahead(STAND.handR), footL: ahead(STAND.footL), footR: ahead(STAND.footR) };
const HIT = FALL + 1.18, LANDED: V3 = [-1.17, 0, -0.2], CORNER: V3 = [-1.22, 0, 0.0];
const put = (p: Pose, side: 1 | -1, to: V3, k: number) => { if (side > 0) p.handL = mix(p.handL, to, k); else p.handR = mix(p.handR, to, k); };
/** Both hands hold the blanket closed under his chin. */
const clutch = (p: Pose, k: number, low = 0) => { const c = solve(p).chest; put(p, 1, add(c, [0.05, 0.02 - low, 0.15]), k); put(p, -1, add(c, [-0.045, -0.03 - low, 0.16]), k); p.elbowOut = mix(p.elbowOut, 0.3, k); };
/** The knot of the blanket. */
export const KNOT: V3 = [0, 0.03, 0.07];
const kneeling = (at0: V3, k: number, yaw: number): Actor => { const a: Actor = { pos: own(at0, k), yaw, pose: { ...STAND } }; kneel(a.pose, 1); a.pose.hip = [0, 0.37, 0.2]; a.pose.footL = [-a.pose.footR[0], a.pose.footR[1], a.pose.footR[2]]; a.pose.toeL = a.pose.toeR; return a; };

/** Three on the top step, facing the way he came from. */
const SEAT = { b: [0.55, at(4)[1], -0.37] as V3, s: [0.55, at(4)[1], 0.08] as V3, yb: -E + 0.16, ys: -E + 0.02 }, LAPHANDS: V3 = [0.285, LAND + 0.265, -0.19], LAPIN: V3 = [-0.03, 0.029, 0.01];
const seated = (p: V3, k: number, yaw: number, foot: number): Actor => { const a: Actor = { pos: own(p, k), yaw, pose: sit(RISER / k) }; a.pose.footL = [0.09, BODY.ankle, foot]; a.pose.footR = [-0.09, BODY.ankle, foot]; return a; };

export const brother = (t: number): Actor => alive(brotherAct(t), t, 1);
function brotherAct(t: number): Actor {
  if (t >= LAST) {
    const a = seated(SEAT.b, KB, SEAT.yb, 0.27), p = a.pose, look = seg(t, LAST + 2.5, LAST + 3.0), calm = seg(t, LAST + 3.7, LAST + 4.4);
    p.curl += 0.05 + 0.014 * Math.sin((t - LAST) * 2.1); p.lean += 0.04 + 0.05 * look; p.headYaw = track(t, [[LAST, 0.5], [LAST + 1.2, 0.62], [LAST + 2.4, 0.62], [LAST + 3.0, 0.5], [LAST + 3.9, 0.5], [LAST + 4.6, 0.62]]); p.headPitch = 0.02 + 0.16 * look - 0.12 * calm; p.headRoll = 0.1 + 0.08 * calm;
    p.handL = inside(a, KB, LAPHANDS); p.handR = [-0.17, 0.47, 0.26]; p.elbowOut = 0.45; return a;
  }
  if (t >= GIVE) { // on his knees: one hand gives, the other holds
    const a = kneeling([0.42, LAND, -0.3], KB, E - 0.12), p = a.pose, give = seg(t, GIVE + 0.35, GIVE + 0.95), untie = seg(t, GIVE + 0.08, GIVE + 0.3) * (1 - give), k = cat(t).pos, looks = seg(t, GIVE + 1.25, GIVE + 1.7);
    p.lean += 0.08 + 0.1 * give * (1 - 0.9 * looks); p.headYaw = -0.5 + 0.12 * looks; p.headPitch = 0.16 * (1 - looks) - 0.05 * looks;
    put(p, -1, add(solve(p).chest, [-0.04, 0.0, 0.12]), untie); put(p, -1, inside(a, KB, [k[0] - 0.24, LAND + 0.22, k[2] + 0.05]), give); p.handL = inside(a, KB, palm(t)); p.elbowOut = 0.45; return a;
  }
  if (t >= LOW && t < CLIMB) return low(t);
  if (t >= FALL + 0.8 && t < LOW) { // the last steps are missing: he lands sitting
    const u = clamp((t - FALL - 0.8) / (HIT - FALL - 0.8)), from = own(at(1), KB), to = own(LANDED, KB), a: Actor = { pos: [mix(from[0], to[0], u), from[1] * (1 - u * u) + 0.1 * Math.sin(Math.PI * u), mix(from[2], to[2], u)], yaw: E, pose: { ...mix(STAND, HUDDLE, seg(u, 0, 1)) } }, p = a.pose, air = Math.sin(Math.PI * u), sat = seg(t, HIT, HIT + 0.35);
    p.lean = mix(-0.2 * u, 0.1, sat); p.headPitch = 0.1 - 0.2 * u + 0.3 * sat; p.headYaw = -0.5; put(p, 1, [0.36, mix(1.1, 0.5, u), 0.34], clamp(1.6 * air) * (1 - sat)); put(p, -1, [-0.31, mix(1.0, 0.45, u), 0.28], clamp(1.6 * air) * (1 - sat));
    p.footL = add(p.footL, [0, 0.12 * air, 0.1 * air]); p.footR = add(p.footR, [0, 0.06 * air, -0.06 * air]); return a;
  }
  const a = steps(t), p = a.pose;
  if (t < MEM) { clutch(p, 1, 0.1 * (1 - seg(t, 0.42, 0.85))); p.headYaw = -0.55; p.headPitch = -0.34; p.lean -= 0.05 * seg(t, 0.4, 0.8); p.curl += 0.08 + 0.1 * seg(t, 0.4, 0.8); shiver(p, t, 0.3); return a; }
  if (t < STEP) { // the promise
    const m = t - MEM; p.lean += 0.24 + 0.15 * seg(m, 0.95, 1.5); p.curl += 0.05 + 0.08 * seg(m, 0.95, 1.5); p.headYaw = -0.42; p.headPitch = track(m, [[0, 0.02], [0.9, 0.02], [1.5, 0.22]]); nod(p, m, 2.1, 1); p.handL = inside(a, KB, palm(t)); p.elbowOut = 0.35; return a;
  }
  if (t < HIDE) { // it swells, he steps back, he pulls the blanket up
    const s = seg(t, STEP + 0.24, STEP + 0.42), back = s * (1 - seg(t, STEP + 1.5, STEP + 2)), hide = seg(t, STEP + 2.05, STEP + 2.5);
    clutch(p, 1 - 0.0 * s); p.headYaw = -0.55; p.headPitch = -0.34 - 0.08 * s + 0.4 * hide; p.lean -= 0.18 * back; p.curl += 0.12 + 0.12 * hide; p.hip = add(p.hip, [0, -0.05 * back - 0.03 * hide, 0]); put(p, 1, nearFace(p, 0.1, 0.06, 0.26), 0.9 * back); shiver(p, t, 0.8 * s);
    const h = hide * (1 - 0.65 * seg(t, HIDE - 0.25, HIDE)); put(p, 1, nearFace(p, 0.17, 0.12, 0.12), h); put(p, -1, nearFace(p, -0.17, 0.12, 0.12), h); return a;
  }
  if (t < TOUCH) { // blind, one hand in front
    const c0 = solve(p).chest; p.lean += 0.12; p.curl += 0.14; p.headPitch = 0.26; p.headYaw = -0.5; const c = solve(p).chest; void c0; p.handL = add(c, [0.06 + 0.05 * Math.sin(t * 2.6), 0.0 + 0.04 * Math.sin(t * 3.7), 0.47]); p.handR = add(c, [-0.05, -0.05, 0.15]); p.elbowOut = 0.4; return a;
  }
  if (t < FALL) {
    const k = joined(t), s = seg(t, LET + 0.08, LET + 0.28), off = seg(t, LET + 1.12, LET + 1.6), up = seg(t, TOUCH + 1.0, TOUCH + 1.6);
    p.lean += 0.2 + 0.17 * up - 0.16 * off; p.curl += 0.24 - 0.2 * up + 0.12 * s; p.headYaw = -0.5 - 0.12 * off; p.headPitch = 0.2 - 0.14 * up - 0.16 * s + 0.24 * off; p.hip = add(p.hip, [0, 0.0, 0]); shiver(p, t, 0.5 * s);
    const c = solve(p).chest, search = add(inside(a, KB, palm(t)), [0.05 * Math.sin(t * 5), -0.05, -0.2]); p.handR = add(c, [-0.05, -0.05, 0.15]); p.handL = t < LET ? mix(search, inside(a, KB, palm(t)), k) : mix(add(c, [0.05, 0.05, 0.27]), inside(a, KB, palm(t)), k); p.elbowOut = 0.35; return a;
  }
  if (t < FALL + 0.8) { const c = solve(p).chest; p.lean -= 0.14; p.headYaw = -0.5; p.headPitch = 0.02; p.handR = add(c, [-0.06, -0.04, 0.17]); p.handL = add(c, [mix(0.05, 0.24, seg(t, FALL, FALL + 0.4)), mix(0.05, 0.12, seg(t, FALL, FALL + 0.4)), 0.27 + 0.03 * Math.sin(t * 16)]); p.elbowOut = 0.45; return a; }
  // Second climb, nothing on his head, eyes on it.
  const stop = seg(t, CLIMB + 0.66, CLIMB + 0.86) * (1 - seg(t, CLIMB + 1.2, CLIMB + 1.5)), open = seg(t, CLIMB + 2.1, CLIMB + 2.75), bang = seg(t, HOLD + 1.04, HOLD + 1.22), stay = seg(t, HOLD + 1.95, HOLD + 2.5), sees = seg(t, SEE + 0.35, SEE + 0.75), c0 = solve(p).chest;
  const f = t < HOLD ? 0 : fright(t);
  p.headYaw = -0.5 - 0.06 * bang; p.headPitch = -0.3 + 0.12 * open + 0.36 * bang * (1 - stay) + 0.1 * stay + (t >= SEE ? 0.26 * sees : 0); p.lean += 0.05 - 0.2 * seg(t, SEE + 1.4, SEE + 2.0) - 0.16 * stop + 0.28 * open - 0.1 * bang * (1 - stay) + 0.06 * stay; p.curl += 0.08 + 0.1 * stop + 0.1 * bang * (1 - 0.6 * stay); if (stop > 0) sigh(p, t, CLIMB + 0.8); shiver(p, t, 0.5 * stop + 0.8 * f); p.hip = add(p.hip, [0, -0.012 * stop, 0]);
  const c = solve(p).chest; void c0; const fist: V3 = add(c, [-0.1, -0.24, 0.2]); p.handR = mix(p.handR, fist, 0.9); p.elbowOut = 0.4; p.handL = mix(add(c, [0.12, -0.24, 0.22]), inside(a, KB, palm(t)), open); return a;
}
/** Under the blanket: the hand that failed. Then up; the knees give way; up again without it over his head. */
function low(t: number): Actor {
  const p: Pose = { ...track(t, [[RISE + 0.15, HUDDLE], [RISE + 0.75, HALFWAY], [RISE + 0.95, HALFWAY], [RISE + 1.32, HUDDLE], [RISE + 2.0, HUDDLE], [RISE + 2.6, HALFWAY], [RISE + 2.72, HALFWAY], [RISE + 3.3, RISEN]]) }, a: Actor = { pos: own(CORNER, KB), yaw: 0.72, pose: p };
  const arc = (x: number, y: number) => Math.sin(Math.PI * clamp((t - RISE - x) / (y - x))), sees = 1 - seg(t, LOW + 2.75, LOW + 3.15), turn = seg(t, LOW + 0.35, LOW + 0.95), doubt = seg(t, RISE + 0.7, RISE + 0.9) * (1 - seg(t, RISE + 1.4, RISE + 1.8)), gaze = seg(t, RISE + 1.45, RISE + 1.9);
  p.footR = add(p.footR, [0, 0.09 * arc(0.15, 0.75) + 0.09 * arc(0.95, 1.32) + 0.09 * arc(2.0, 2.6) + 0.08 * arc(2.72, 3.3), 0]);
  p.headPitch = mix(p.headPitch, 0.3 * sees - 0.12 * (1 - sees), t < RISE ? 1 : 1 - seg(t, RISE, RISE + 0.3)) + (t >= RISE ? mix(0, -0.32, clamp(seg(t, RISE + 0.3, RISE + 0.6) - 0.5 * doubt + gaze)) : 0); p.headYaw = 0.28 * (1 - sees);
  sob(p, t, 0.6 * (1 - seg(t, LOW + 1.6, LOW + 2.4))); shiver(p, t, 0.3 * (1 - seg(t, LOW + 2.2, LOW + 2.8)) + 0.8 * doubt);
  const h = solve(p).chest, tremble = 1 - seg(t, LOW + 2.2, LOW + 2.8), near = t < RISE ? 1 : 1 - seg(t, RISE + 0.1, RISE + 0.6);
  put(p, 1, add(h, [0.1, mix(-0.16, -0.045, turn) + 0.008 * tremble * Math.sin(t * 47), 0.33 + 0.006 * tremble * Math.sin(t * 39)]), near); const fist = seg(t, RISE + 2.6, RISE + 3.2); if (fist > 0) { const c = solve(p).chest; put(p, 1, add(c, [0.13, -0.22, 0.22]), fist); put(p, -1, add(c, [-0.13, -0.24, 0.2]), fist); } p.elbowOut = 0.35; return a;
}

// ------------------------------------------------------------------ the little sister
const SILL: V3 = [0.99, LAND, -0.72], FRONT: V3 = [1.05, LAND, -0.64];
export const sister = (t: number): Actor => alive(sisterAct(t), t, 4);
function sisterAct(t: number): Actor {
  if (t >= LAST) {
    const a = seated(SEAT.s, KS, SEAT.ys, 0.33), p = a.pose, sleep = seg(t, LAST + 0.7, LAST + 1.7), air = Math.sin((t - LAST) * 1.9 + 1);
    p.side = mix(-0.22, -0.4, sleep); p.headRoll = mix(-0.02, -0.16, sleep); p.headYaw = mix(0.1, 0.32, sleep); p.headPitch = mix(0.02, 0.2, sleep); p.curl += 0.05 + 0.02 * air; const free = seg(t, LAST + 2.1, LAST + 2.7);
    p.handR = inside(a, KS, add(add(LAPHANDS, LAPIN), [0.004 * free, 0, 0.005 * free])); p.handL = [0.16, 0.66, 0.3]; p.elbowOut = 0.5; return a;
  }
  if (t >= GIVE) { const a = kneeling([1.1, LAND, -0.7], KS, -0.95), p = a.pose; p.lean += 0.1; const look = seg(t, GIVE + 0.95, GIVE + 1.35); p.headYaw = mix(0.75, 0.25, look); p.headPitch = mix(0.3, 0.0, look); p.handL = inside(a, KS, add(palm(t), INHIS)); p.handR = add(solve(p).chest, [-0.06, -0.16, 0.16]); p.elbowOut = 0.4; return a; }
  if (inMemory(t)) { const m = t - MEM, a: Actor = { pos: own([0.97, LAND, -0.76], KS), yaw: -1.0, pose: { ...STAND } }, p = a.pose, hope = seg(m, 1.9, 2.4); const sad = seg(m, 0.35, 0.85) * (1 - hope); p.lean += 0.06 + 0.1 * sad; p.curl += 0.3 * sad; p.hip = add(p.hip, [0, -0.04 * sad, 0]); p.headYaw = 0.12; p.headPitch = 0.22 * sad - 0.08 - 0.06 * hope; p.handL = inside(a, KS, add(palm(t), INHIS)); return a; }
  const out = seg(t, SEE + 0.75, SEE + 1.3), a: Actor = t >= SEE + 0.75 ? stepTo(t, { from: own(SILL, KS), to: own(FRONT, KS), yaw: -1.0, t0: SEE + 0.75, t1: SEE + 1.35 }) : { pos: own(SILL, KS), yaw: -1.0, pose: { ...STAND } }, p = a.pose, c0 = solve(p).chest;
  p.lean += 0.07; p.headYaw = 0.1; p.headPitch = 0.05; if (t >= NEVER && t < HOLD) p.handR = add(c0, [0.02, -0.12, 0.17]);
  const reach = (o: V3) => inside(a, KS, add(MEET, o)), chest = (): V3 => add(solve(p).chest, [0.03, -0.08, 0.17]);
  if (t < TOUCH) { p.handL = reach([0.025, 0.006 * Math.sin(t * 4), 0.03]); shiver(p, t, 0.3); return a; }
  if (t < NEVER) { const k = joined(t), s = seg(t, LET + 0.1, LET + 0.3); p.curl += 0.1 * s; p.headPitch -= 0.05 * s; p.handL = mix(reach([0.03, 0.004, 0.03]), inside(a, KS, add(palm(t), INHIS)), t < LET ? k : 1 - seg(t, LET + 0.9, LET + 1.3)); return a; }
  if (t < HOLD) { // the empty hand; then the door
    const looks = seg(t, NEVER + 0.35, NEVER + 0.95), home = seg(t, NEVER + 1.75, NEVER + 2.45), grief = seg(t, NEVER + 0.7, NEVER + 1.6), pull = seg(t, NEVER + 2.5, NEVER + 2.95);
    p.headYaw = 0.1 + 0.2 * looks * (1 - home); p.headPitch = 0.03 + 0.25 * looks - 0.06 * home; p.curl += 0.2 * grief; p.hip = add(p.hip, [0, -0.04 * grief, 0]); sob(p, t, 0.45 * grief);
    p.handL = mix(reach([0.03, 0.004 - 0.02 * looks, 0.03]), chest(), home); const edge: V3 = [GATE.x1 - 0.6 * Math.cos(gate(t)), LAND + 0.6, WALL - 0.02 + 0.6 * Math.sin(gate(t))], sh = solve(p).shR, to = sub(inside(a, KS, edge), sh), L = Math.hypot(...to); p.handR = mix(p.handR, add(sh, mul(to, Math.min(1, 0.54 / L))), pull); return a;
  }
  const comes = seg(t, HOLD + 0.2, HOLD + 0.75), s = seg(t, HOLD + 1.12, HOLD + 1.3), eased = seg(t, HOLD + 2.5, HOLD + 3.1);
  p.curl += 0.1 * (1 - comes) + 0.16 * s * (1 - eased); p.headPitch = 0.12 * (1 - comes) + 0.16 * eased * (1 - out); const glad = seg(t, SEE + 1.75, SEE + 2.25); p.lean += 0.12 * glad; p.curl += 0.22 * glad; p.hip = add(p.hip, [0, -0.05 * s * (1 - eased) - 0.03 * glad, 0]); shiver(p, t, 0.6 * s * (1 - eased));
  p.headYaw = 0.1 + track(t, [[SEE + 0.2, 0], [SEE + 0.55, 0.85], [SEE + 1.75, 0.85], [SEE + 2.15, 0.1]]); if (t >= SEE) p.headPitch += track(t, [[SEE + 0.3, 0], [SEE + 0.6, 0.16], [SEE + 1.75, 0.16], [SEE + 2.1, 0.26], [SEE + 2.6, 0.26], [SEE + 2.9, 0]]);
  p.handL = mix(chest(), inside(a, KS, add(palm(t), INHIS)), comes); return a;
}

// ------------------------------------------------------------------ fingers
export function hands(t: number): { boy: [Hand, Hand]; girl: [Hand, Hand] } {
  const of = (a: Actor, k: number, side: 1 | -1) => handOf(a, side, k), turnTo = turnHand;
  const b = brother(t), g = sister(t); let bl = of(b, KB, 1), br = of(b, KB, -1), gl = of(g, KS, 1), gr = of(g, KS, -1);
  const own_ = fingers(t), front: V3 = [0, 0, 1], shut: V3 = [1, 1, 1], tight = 0.92;
  // his left hand
  if (t < MEM || (t >= STEP && t < HIDE)) { bl = { ...bl, curl: shut, thumb: 0.8 }; br = { ...br, curl: shut, thumb: 0.8 }; }
  else if (t >= HIDE && t < TOUCH) { bl = { ...turnTo(bl, [1, 0.12, 0], [0, -0.6, 0.8], 0.8), curl: [0.12, 0.16, 0.22], thumb: 0 }; br = { ...br, curl: shut, thumb: 0.8 }; }
  else if (inMemory(t) || (t >= TOUCH && t < LOW)) { const k = t < LET ? joined(t) : 1 - seg(t, LET + 1.2, LET + 1.7); bl = { ...turnTo(bl, DOWN, front, k), curl: own_, thumb: tight * Math.max(...own_) * (t > LET && t < STEP + 99 ? own_[0] : 1) }; if (t < MEM || t > STEP) br = { ...br, curl: shut, thumb: 0.8 }; }
  else if (t < CLIMB) { const near = 1 - seg(t, RISE + 0.1, RISE + 0.6), up: V3 = [-0.25, 0.95, 0.12], to = world(b, KB, solve(b.pose).head); bl = { ...turnTo(bl, up, norm(add(norm(sub(to, bl.at)), [0.7, 0, 0.9])), near), curl: t < RISE ? own_ : mix(own_, shut, 1), thumb: own_[1] * 0.9 }; br = { ...br, curl: t < RISE ? shut : [0.6, 0.65, 0.7] }; }
  else if (t < GIVE) { const k = seg(t, CLIMB + 2.0, CLIMB + 2.7); bl = { ...turnTo(bl, DOWN, front, k), curl: mix<V3>(shut, own_, seg(t, CLIMB + 1.9, CLIMB + 2.4)), thumb: t < HOLD + 0.6 ? 0.1 : tight * seg(t, HOLD + 0.75, HOLD + 1.05) * (0.45 + 0.55 * own_[0]) }; br = { ...br, curl: shut, thumb: 0.8 }; }
  else if (t < LAST) { bl = { ...turnTo(bl, DOWN, front, 1), curl: shut, thumb: tight }; const open = seg(t, GIVE + 0.3, GIVE + 0.7) * (1 - 0.6 * seg(t, GIVE + 0.95, GIVE + 1.2)); br = { ...br, curl: mix<V3>(shut, [0.25, 0.3, 0.35], open) }; }
  else { bl = { ...turnTo(bl, [0.14, -0.75, 0.65], [-0.745, 0.352, 0.567], 1), curl: mix<V3>(shut, [1.06, 1.06, 1.06], seg(t, LAST + 3.0, LAST + 3.4)), thumb: 0.95 }; br = { ...br, curl: [0.5, 0.5, 0.5] }; }
  // her hand
  const inHand = inMemory(t) || (t >= HOLD + 0.2 && t < LAST) || (t >= TOUCH && t < NEVER);
  if (inHand) { const k = t >= HOLD && t < SEE ? seg(t, HOLD + 0.2, HOLD + 0.75) : 1, off = t > LET && t < NEVER ? seg(t, LET + 0.9, LET + 1.3) : 0; gl = { ...turnTo(gl, [-0.93, -0.32, 0.04], [0, 0, -1], k), curl: mix<V3>([0.3, 0.32, 0.36], [0.08, 0.12, 0.2], off), thumb: 0.25 }; }
  else if (t < TOUCH) { const wait = seg(t, STEP + 1.2, STEP + 1.8) * (t >= STEP ? 1 : 0); gl = { ...turnTo(gl, [-0.93, 0.05 + 0.2 * wait, 0.1], [0, -0.4, 0.9], 1), curl: mix<V3>([0.55, 0.6, 0.66], [0.05, 0.08, 0.14], wait), thumb: 0.3 * (1 - wait) }; }
  else if (t < HOLD) { const home = seg(t, NEVER + 1.75, NEVER + 2.45), looks = seg(t, NEVER + 0.35, NEVER + 0.95); gl = { ...turnTo(gl, mix<V3>([-0.93, -0.32, 0.04], [-0.8, 0.25, 0.4], looks), mix<V3>([0, 0, -1], [0.1, 0.9, 0.5], looks), 1 - home), curl: mix<V3>([0.08, 0.12, 0.2], [0.95, 0.95, 0.95], Math.max(home, 0.18 * looks)), thumb: 0.8 * home }; }
  if (t >= LAST) { const free = seg(t, LAST + 2.1, LAST + 2.8); gr = { ...turnTo(gr, mix<V3>([-0.65, -0.3, -0.67], [-0.68, -0.12, -0.7], free), [0.745, -0.352, -0.567], 1), curl: mix<V3>([0.85, 0.85, 0.85], [0.02, 0.06, 0.1], free), thumb: 0.5 * (1 - free) }; gl = { ...gl, curl: [0.6, 0.6, 0.6] }; }
  return { boy: [bl, br], girl: [gl, gr] };
}

/** The blanket: closed around him, over his head, on his back, around the kitten, around the three of them. */
export const cape = (t: number) => ({
  shut: t < MEM || (t >= STEP && t < HIDE) ? 1 : 0,
  hood: t >= STEP && t < CLIMB ? (t < LET ? seg(t, STEP + 2.15, STEP + 2.65) : 1 - seg(t, RISE + 2.35, RISE + 2.95)) : 0,
  swing: t >= FALL && t < HIT ? -0.25 : 0.12 * Math.sin(t * 2), low: t >= HIT && t < LOW ? seg(t, HIT, HIT + 0.3) : 0,
});
/** Under the blanket on their knees: the steps, then the legs. */
export const lapY = (x: number, z: number, legs: V3[]) => { const base = LAND + 0.018 - 0.92 * Math.max(0, 0.46 - x); return base + legs.reduce((h, [a, b, c]) => Math.max(h, (b + 0.055 - base) * Math.exp(-(Math.max(0, Math.sqrt((x - a) ** 2 + 0.8 * (z - c) ** 2) - 0.035) ** 2) / 0.009)), 0); };
export const legsOf = (t: number): V3[] => ([[brother(t), KB], [sister(t), KS]] as [Actor, number][]).flatMap(([a, k]) => { const s = solve(a.pose); return [[s.hipL, s.legL], [s.hipR, s.legR]].flatMap(([h, l]) => { const g = l as { mid: V3; end: V3 }, path = [h as V3, g.mid, g.end]; return [0, 1].flatMap((i) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((q) => mul(toWorld(a, mix(path[i], path[i + 1], q)), k))); }); });
export const eyesShut = (t: number) => (t >= STEP + 2.3 && t < LET ? seg(t, STEP + 2.3, STEP + 2.5) * (1 - seg(t, TOUCH + 1.0, TOUCH + 1.2)) : t >= HOLD && t < SEE ? seg(t, HOLD + 1.2, HOLD + 1.36) * (1 - seg(t, HOLD + 2.75, HOLD + 2.95)) : 0);
export const asleep = (t: number) => seg(t, LAST + 0.9, LAST + 1.6);

export const faces = (t: number): Record<string, Face> => ({
  brother: soften(feel(t, [[0, 'worry'], [MEM - 0.03, 'hope', 0.02], [MEM + 0.8, 'tender', 0.4], [STEP - 0.03, 'worry', 0.02], [STEP + 0.24, 'shock', 0.12], [STEP + 1.9, 'worry', 0.25], [HIDE - 0.03, 'effort', 0.02], [TOUCH + 0.95, 'hope', 0.35], [LET + 0.08, 'shock', 0.1], [FALL + 0.1, 'worry', 0.3], [HIT, 'cold', 0.1], [LOW - 0.03, 'cry', 0.02], [LOW + 1.9, 'sad', 0.4], [LOW + 2.6, 'effort', 0.4], [RISE + 0.72, 'worry', 0.15], [RISE + 1.7, 'effort', 0.35], [CLIMB + 0.5, 'worry', 0.2], [CLIMB + 1.35, 'effort', 0.3], [HOLD + 0.7, 'hope', 0.25], [HOLD + 1.04, 'shock', 0.1], [HOLD + 1.9, 'effort', 0.25], [HOLD + 3.0, 'worry', 0.4], [SEE + 0.4, 'wonder', 0.25], [SEE + 2.4, 'tender', 0.4], [LAST - 0.03, 'tender', 0.02], [LAST + 2.7, 'joy', 0.35], [LAST + 3.9, 'tender', 0.5]]), seg(t, LAST + 2.7, LAST + 3)),
  sister: soften(feel(t, [[0, 'worry'], [MEM - 0.03, 'worry', 0.02], [MEM + 0.4, 'sad', 0.3], [MEM + 1.9, 'hope', 0.35], [STEP - 0.03, 'worry', 0.02], [TOUCH + 0.9, 'hope', 0.3], [LET + 0.08, 'shock', 0.1], [LET + 1.0, 'worry', 0.3], [NEVER + 0.35, 'sad', 0.3], [NEVER + 0.75, 'cry', 0.4], [HOLD - 0.03, 'sad', 0.02], [HOLD + 0.6, 'hope', 0.25], [HOLD + 1.12, 'shock', 0.1], [HOLD + 2.6, 'wonder', 0.4], [SEE + 1.8, 'happyTears', 0.35], [GIVE - 0.03, 'tender', 0.02], [GIVE + 0.65, 'happy', 0.3], [LAST - 0.03, 'happy', 0.02], [LAST + 0.7, 'tender', 0.6]]), t >= GIVE ? 1 : 0),
});

// ------------------------------------------------------------------ camera
type View = { pos: V3; look: V3; fov: number };
/** h = height of the picture in metres at the point it looks at; up and round = from above and from the side, in radians. */
const shot = (p: V3, h: number, up = 0, round = 0): View => { const R = h * 1.6354; return { pos: [p[0] + R * Math.cos(up) * Math.sin(round), p[1] + R * Math.sin(up), p[2] + R * Math.cos(up) * Math.cos(round)], look: p, fov: 34 }; };
const WIDE = shot([0.08, 1.7, -0.3], 5.2, -0.03, -0.05);
/** The framing that comes back three times: the promise, the hand that opens, the hand that holds. */
const HANDS = shot([0.79, LAND + 0.595, -0.53], 0.52, 0.05, -0.12);
/** With him on the stairs, the same in both climbs. i = the step he is on. */
const climbed = (t: number) => STEPS.filter((s) => s[2] >= 0 && s[3] <= 4 && s[3] > s[2] && (t < FALL) === (s[0] < FALL)).reduce((k, s) => k + seg(t, s[0] - 0.12, s[1] + 0.16), t < FALL ? 0 : 1);
const beside = (t: number): View => { const u = climbed(t) / 4; return shot([mix(-0.42, 0.44, u), mix(1.28, 2.06, u), -0.34], 2.45, -0.03, -0.06); };
const headAt = (a: Actor, k: number): V3 => world(a, k, solve(a.pose).head);
export function view(t: number): View {
  if (t < MEM) return WIDE;
  if (t < STEP) return mix(shot([0.74, LAND + 0.76, -0.5], 1.3, 0.05, -0.12), HANDS, seg(t, MEM + 0.75, MEM + 1.55));
  if (t < HIDE) return mix(WIDE, shot([-0.18, 1.5, -0.3], 3.9, -0.03, -0.05), seg(t, STEP + 0.5, STEP + 1.7));
  if (t < TOUCH) return beside(t);
  if (t < FALL) return mix(mix(HANDS, shot([0.79, LAND + 0.605, -0.53], 0.44, 0.05, -0.12), seg(t, LET, LET + 0.9)), shot([0.55, LAND + 0.86, -0.36], 0.86, 0.02, -0.12), seg(t, LET + 1.15, LET + 1.6));
  if (t < NEVER) return mix(shot([0.1, 1.9, -0.3], 3.6, 0, -0.05), shot([-0.75, 1.0, -0.2], 3.1, 0.05, -0.05), seg(t, FALL + 0.1, HIT + 0.2));
  if (t < LOW) return mix(shot([0.93, LAND + 0.74, -0.62], 1.02, 0.04, -0.3), shot([0.93, LAND + 0.76, -0.62], 0.86, 0.04, -0.3), seg(t, NEVER, NEVER + 2.2));
  if (t < CLIMB) return mix(mix(shot([-1.16, 0.53, 0.12], 1.12, 0.06, 0.35), shot([-1.15, 0.53, 0.12], 0.94, 0.06, 0.35), seg(t, LOW, LOW + 2.4)), shot([-0.86, 0.96, 0], 2.5, 0.03, 0.12), seg(t, RISE - 0.1, RISE + 0.6));
  if (t < HOLD) return beside(t);
  if (t < SEE) return mix(HANDS, shot([0.72, LAND + 0.94, -0.5], 1.55, 0.02, -0.12), seg(t, HOLD + 2.75, HOLD + 3.55));
  if (t < GIVE) return shot([0.95, LAND + 0.5, -0.3], mix(2.5, 2.3, seg(t, SEE, GIVE)), 0.46, 0.02);
  if (t < LAST) return mix(shot([0.99, LAND + 0.34, -0.3], 1.8, 0.42, 0.04), shot([1.0, LAND + 0.35, -0.3], 1.7, 0.42, 0.04), seg(t, GIVE, LAST));
  return mix(shot([0.45, LAND + 0.3, -0.16], 1.35, 0.36, -0.92), shot([0.42, LAND + 0.31, -0.17], 1.06, 0.36, -0.92), seg(t, LAST + 0.4, LAST + 3.0));
}
/** Where the eye should be: always one thing at a time. */
const focus = (t: number): V3 => {
  const b = headAt(brother(t), KB), g = headAt(sister(t), KS), h = palm(t);
  if (t < MEM) return b;
  if (t < STEP) return mix(mix(b, g, 0.5), h, seg(t, MEM + 0.75, MEM + 1.4));
  if (t < HIDE) return b;
  if (t < TOUCH) return b;
  if (t < FALL) return mix(h, b, seg(t, LET + 1.15, LET + 1.6));
  if (t < NEVER) return b;
  if (t < LOW) return mix(mix(g, h, 0.7), g, seg(t, NEVER + 1.7, NEVER + 2.3));
  if (t < CLIMB) return t < RISE ? mix(world(brother(t), KB, solve(brother(t).pose).armL.end), b, 0.4) : b;
  if (t < HOLD) return mix(b, h, 0.6 * seg(t, CLIMB + 2.2, CLIMB + 2.7));
  if (t < SEE) return mix(h, mix(b, g, 0.5), seg(t, HOLD + 2.75, HOLD + 3.4));
  if (t < GIVE) return add(cat(t).pos, [0, 0.14, 0]);
  if (t < LAST) return add(cat(t).pos, [0, 0.18, 0]);
  return mix(add(LAPCAT, [0, 0.2, 0]), LAPHANDS, seg(t, LAST + 1.4, LAST + 2.2));
};

// ------------------------------------------------------------------ sound
const wood = (): Shot[] => STEPS.filter((s) => s[3] >= 0).flatMap(([t0, t1, from, to]) => [0.48, 0.98].map((u, i) => ({ sound: 'footstep/stairs', at: t0 + u * (t1 - t0), db: t0 >= FALL && t0 < HIT ? -3 : -7 - i, pos: at(Math.max(from, to) === 5 ? 4 : Math.max(to, 0)), why: 'his feet on the stairs' })));
const HERS: V3 = [1.2, LAND + 0.7, WALL], note = (n: number, t: number, db: number, why: string): Shot => ({ sound: 'piano', note: n, at: t, db: db + 5, why }), low_ = (n: number, t: number, length: number, db: number, why: string): Shot => ({ sound: 'cello', note: n, at: t, db: db + 4, fadeIn: 0.6, length, track: 'texture', why });
/** The storm. Gone in the memory; held back when they touch; almost nothing under "You said never."; it leaves after the kitten. */
const storm = (t: number) => (inMemory(t) ? -50 : track(t, [[0, 0], [TOUCH + 0.9, 0], [TOUCH + 1.6, -9], [LET, -9], [LET + 0.1, 0], [FALL + 1.2, -2], [NEVER, -16], [LOW, -16], [LOW + 0.6, -10], [CLIMB, -3], [HOLD + 0.8, -5], [HOLD + 1.3, -3], [HOLD + 1.75, -17], [HOLD + 2.7, -17], [SEE, -10], [SEE + 2, -14], [LAST + 0.5, -24]]));

export const hold: Timing = {
  id: 'hold', duration: END, cuts: [MEM, STEP, HIDE, TOUCH, FALL, NEVER, LOW, CLIMB, HOLD, SEE, GIVE, LAST], impacts: [STEP + 0.3, LET + 0.2, FALL + 0.3, FALL + 0.6, FALL + 0.85, HIT, RISE + 1.25], view, focus, faces, story: holdStory,
  actors: (t) => ({ brother: brother(t), sister: sister(t) }), scale: () => ({ brother: KB, sister: KS }),
  contacts: (t) => {
    const b = brother(t), g = sister(t), his = world(b, KB, solve(b.pose).armL.end), hers = world(g, KS, solve(g.pose).armL.end), right = world(g, KS, solve(g.pose).armR.end);
    return [{ name: 'her hand in his, the promise', a: hers, b: add(his, INHIS), from: MEM, to: STEP - 0.05 }, { name: 'her hand in his, first time', a: hers, b: add(his, INHIS), from: TOUCH + 0.95, to: LET + 0.85 }, { name: 'her hand in his, second time', a: hers, b: add(his, INHIS), from: HOLD + 0.8, to: LAST - 0.05 }, { name: 'their hands on the blanket', a: right, b: add(his, LAPIN), from: LAST, to: END }];
  },
  mustSee: [
    { name: 'the boy, first picture', at: (t) => add(headAt(brother(t), KB), [0, -0.4, 0]), size: 1.1, from: 0, to: MEM - 0.05 }, { name: 'her door, first picture', at: () => HERS, size: 1.4, from: 0, to: MEM - 0.05 },
    { name: 'the promise', at: palm, size: 0.13, from: MEM, to: STEP - 0.05 }, { name: 'the hand that opens', at: palm, size: 0.13, from: TOUCH, to: LET + 1.1 }, { name: 'her empty hand', at: () => MEET, size: 0.1, from: NEVER, to: NEVER + 1.7 },
    { name: 'the hand that holds', at: palm, size: 0.13, from: HOLD, to: SEE - 0.05 }, { name: 'the kitten', at: (t) => add(cat(t).pos, [0, 0.13, 0]), size: 0.24, from: SEE, to: END - 0.05 }, { name: 'the lantern beside the kitten', at: () => add(LAMP, [0, 0.07, 0]), size: 0.14, from: SEE, to: LAST - 0.05 }, { name: 'the hands on the blanket', at: () => LAPHANDS, size: 0.1, from: LAST, to: END - 0.05 },
  ],
  text: [
    { kind: 'bubble', text: VOW, from: 'left', at: MEM + 0.92, until: STEP - 0.05, event: MEM + 0.92, adds: 'that this gesture is a promise', anchor: () => [0.7, LAND + 0.75, -0.5], size: 50 },
    { kind: 'bubble', text: SAID, from: 'right', at: NEVER + 0.95, until: NEVER + 2.9, event: NEVER + 0.75, adds: 'what he has broken', anchor: () => add(headAt(sister(NEVER + 1.2), KS), [0, 0.13, 0]), size: 50 },
    { kind: 'bubble', text: HELD, from: 'right', at: GIVE + 0.75, until: LAST - 0.02, event: GIVE + 0.7, adds: 'that she has forgiven him', anchor: () => add(headAt(sister(GIVE + 1.2), KS), [0.2, 0.15, 0]), size: 50 },
  ],
  audio: {
    space: 'room', camera: view, surface: () => [['footstep/wood', -5]], cloth: { brother: -11, sister: -15 }, hush: [{ at: MEM, until: STEP }],
    beds: [
      { sound: 'rain/roof', db: (t) => -8 + storm(t), fadeIn: 0.05, why: 'the storm above them' }, { sound: 'wind/chimney', db: (t) => -16 + storm(t) * 1.4, pos: () => WINDOW, why: 'the round window' },
      { sound: 'cat/purr', track: 'object', db: (t) => -60 + 40 * seg(t, GIVE + 1.1, GIVE + 1.8) + 6 * seg(t, LAST, LAST + 1), pos: () => cat(LAST).pos, fadeOut: 0.8, why: 'the monster is warm' },
    ],
    shots: [
      { sound: 'breath/in', at: 0.35, db: -7, pos: () => headAt(brother(0.4), KB), why: 'he is afraid' }, { sound: 'cloth', at: 0.5, db: -7, pos: at(-1), why: 'he holds his blanket tighter' },
      { sound: 'thunder', at: BOLTS[0], db: -4, why: 'the night comes back' }, { sound: 'cloth', at: STEP + 2.2, db: -4, pos: at(-1), why: 'the blanket over his head' }, ...wood(),
      { sound: 'door/creak', at: TOUCH + 0.5, db: -14, pos: HERS, why: 'her door opens a little more' }, { sound: 'thunder', at: BOLTS[1], db: -2.5, why: 'the first thunder on their hands' }, { sound: 'breath/in', at: LET + 0.3, db: -11, pos: MEET, why: 'he is terrified' },
      { sound: 'body/fall', at: HIT, db: -5, pos: LANDED, why: 'he lands on the floor' }, { sound: 'breath/sniff', at: NEVER + 0.5, db: -17, pos: SILL, why: 'she tries not to cry' }, { sound: 'door/creak', at: NEVER + 2.62, db: -22, pos: HERS, why: 'her door closes' }, { sound: 'door/wood', at: NEVER + 3.48, db: -17, pos: HERS, why: 'it stops, almost closed' },
      { sound: 'breath/sniff', at: LOW + 0.5, db: -9, pos: CORNER, why: 'he is crying' }, { sound: 'creak/wood', at: RISE + 0.5, db: -9, pos: CORNER, why: 'the floor under his knee' }, { sound: 'body/fall', at: RISE + 1.3, db: -14, pos: CORNER, why: 'he sits down again' }, { sound: 'creak/wood', at: RISE + 2.5, db: -8, pos: CORNER, why: 'he gets up' }, { sound: 'cloth', at: RISE + 2.5, db: -4, pos: CORNER, why: 'the blanket slides off his head' },
      { sound: 'cat/hiss', at: CLIMB + 0.62, db: -4, pos: FLAME, why: 'it grows' }, { sound: 'breath/in', at: CLIMB + 0.95, db: -6, pos: at(2), why: 'he breathes, and goes on' }, { sound: 'door/creak', at: HOLD + 0.05, db: -13, pos: HERS, why: 'she opens' },
      { sound: 'thunder', at: BOLTS[2], db: -2.5, length: 0.65, why: 'the second thunder on their hands' }, { sound: 'breath/in', at: HOLD + 1.8, db: -24, pos: MEET, why: 'his breath' }, { sound: 'breath/in', at: HOLD + 2.35, db: -26, pos: SILL, why: 'hers' }, { sound: 'cloth', at: HOLD + 2.5, db: -25, pos: MEET, why: 'his hand closes tighter' },
      { sound: 'cat/mew', at: SEE + 0.3, db: -3, pos: () => cat(SEE + 0.4).pos, why: 'so small' }, { sound: 'cat/mew', at: SEE + 2.7, db: -8, pos: () => cat(SEE + 2.7).pos, why: 'it comes out' }, { sound: 'cloth', at: GIVE + 0.6, db: -4, pos: () => cat(GIVE).pos, why: 'the blanket around it' },
      // Three notes: a promise that does not end. They come back once, complete.
      note(64, MEM + 1.05, -7, 'the promise, one note a finger'), note(67, MEM + 1.45, -7, 'the promise'), note(71, MEM + 1.85, -6, 'the promise, left open'), low_(52, MEM + 0.5, 2.6, -15, 'her room, that evening'),
      low_(55, TOUCH + 1.1, 1.5, -13, 'one held note: is it won?'), note(64, LOW + 2.2, -9, 'the first note of the promise: he remembers'), low_(45, CLIMB + 1.3, 2.7, -14, 'he goes on'),
      note(64, SEE + 1.9, -11, 'it was only this'), low_(48, SEE + 1.8, 5, -14, 'warmth'), note(67, GIVE + 1.1, -11, 'she speaks to him'),
      note(64, LAST + 1.3, -7, 'the promise'), note(67, LAST + 1.85, -7, 'the promise'), note(72, LAST + 2.6, -5, 'the promise, kept: his fingers stay closed'), low_(48, LAST + 1.1, 4.1, -12, 'rest'),
    ],
  },
  keyMoments: [0.6, 2.0, 2.9, 3.6, 5.3, 6.4, 7.2, 8.0, 9.2, 10.2, 11.4, 12.7, 13.1, 13.8, 14.4, 15.3, 16.2, 17.1, 18.2, 18.8, 19.9, 21.2, 22.3, 23.4, 24.2, 25.2, 25.9, 26.6, 27.4, 28.7, 29.5, 30.2, 31.1, 31.8, 32.9, 33.6, 34.6, 35.6, 36.5, 37.2, 38.2, 39.0, 40.6, 41.6, 43.5],
};
void rnd; void STAND_HIP;
