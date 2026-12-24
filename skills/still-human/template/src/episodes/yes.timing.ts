// Every yes is a box you carry. One camera, one line from left to right: him, three favours, his own front door.
import { clamp, inOutSine, mix, outCubic, seg, track, type V3 } from '../engine/ease.ts';
import type { Timing } from '../engine/episode.ts';
import { knob } from '../engine/props.geometry.ts';
import { add, solve, STAND, STAND_HIP, toLocal, toWorld, type Actor, type Pose } from '../engine/rig.ts';
import { turn, walk, type WalkPlan } from '../engine/walk.ts';
import { ASK, END, yesStory } from './yes.story.ts';

export const BOX = 0.34, TINY = 0.2;
const E = Math.PI / 2, HOLD = 0.36, LIFT = 1.03;
const STOPS = [-0.85, 0, 0.85, 1.85];
/** Hand-over of each box, start and end. */
export const GIVE: [number, number][] = [[0.25, 1.0], [2.55, 3.3], [4.95, 5.8]];
export const DROP = 10.9;
const NO = 11.75;
export const DOOR: V3 = [2.25, 0, -1.3];
export const door = (t: number) => -track(t, [[13.92, 0], [14.55, 1.35], [16.1, 1.35], [16.65, 0.05]]);
const legs: WalkPlan[] = [
  { from: [STOPS[0], 0], to: [STOPS[1], 0], t0: 1.2, t1: 2.45, stride: 0.42 },
  { from: [STOPS[1], 0], to: [STOPS[2], 0], t0: 3.5, t1: 4.85, stride: 0.4 },
  { from: [STOPS[2], 0], to: [STOPS[3], 0], t0: 6.0, t1: 7.6, stride: 0.34, lift: 0.06 },
];
const AT_DOOR: V3 = [2.42, 0, -0.93], TO_DOOR = Math.atan2(AT_DOOR[0] - STOPS[3], AT_DOOR[2]), INSIDE: [number, number] = [2.3, -2.35], IN = Math.atan2(INSIDE[0] - AT_DOOR[0], INSIDE[1] - AT_DOOR[2]) + 2 * Math.PI;
/** How much he carries, 0..3. */
const load = (t: number) => (t > DROP ? 0 : GIVE.reduce((s, [, b]) => s + seg(t, b - 0.3, b + 0.1), 0));
/** He frees a hand for the door and the pile tips. */
const reachOut = (t: number) => track(t, [[8.0, 0], [8.4, 1], [8.6, 1], [8.8, 0]]);
const tip = (t: number) => track(t, [[8.2, 0], [8.6, 1], [8.95, -0.35], [9.2, 0]]);

export const hero = (t: number): Actor => {
  let a: Actor;
  if (t < 12.2) a = walk(t, legs.find((l) => t < l.t1) ?? legs[2]);
  else if (t < 12.65) a = turn(t, { pos: [STOPS[3], 0, 0], from: E, to: TO_DOOR, t0: 12.2, t1: 12.65 });
  else if (t < 14.1) a = walk(t, { from: [STOPS[3], 0], to: [AT_DOOR[0], AT_DOOR[2]], t0: 12.65, t1: 13.85, stride: 0.45 });
  else if (t < 14.55) a = turn(t, { pos: AT_DOOR, from: TO_DOOR, to: IN, t0: 14.1, t1: 14.55 });
  else a = walk(t, { from: [AT_DOOR[0], AT_DOOR[2]], to: INSIDE, t0: 14.55, t1: 16.15, stride: 0.48 });
  const p = a.pose, k = load(t), free = seg(t, DROP, DROP + 0.34, inOutSine), rest = seg(t, DROP + 0.45, DROP + 1.0);
  if (t < 12.2) {
    const ready = seg(t, 0, 0.3), hold = (s: number): V3 => [0.17 * s, LIFT - 0.03, HOLD - 0.03];
    p.hip[1] -= 0.022 * k + 0.012 * Math.max(0, k - 2) * Math.sin(t * 9); p.lean = -0.015 * k; p.curl = 0.06 + 0.03 * k; p.headPitch = 0.02;
    // Who is asking, the door, the small box: the head goes there before the body does anything.
    p.headYaw = -0.6 + 0.4 * track(t, [[0, 1], [1.1, 1], [1.4, 0], [2.4, 0], [2.7, 1], [3.2, 1], [3.5, 0], [4.7, 0], [5.0, 1], [5.6, 1], [5.9, 0]]) + 0.85 * track(t, [[7.6, 0], [7.95, 1], [8.7, 1], [9.0, 0], [9.85, 0], [10.1, 1], [10.45, 1], [10.7, 0]]) - 0.2 * seg(t, 9.1, 9.4) * (1 - track(t, [[9.8, 0], [10.05, 1], [10.45, 1], [10.7, 0]]));
    const open = (s: number): V3 => [0.4 * s, 1.16, 0.2];
    p.handL = mix(mix(mix(STAND.handL, hold(1), ready), open(1), free), STAND.handL, rest);
    p.handR = mix(mix(mix(STAND.handR, hold(-1), ready), open(-1), free), STAND.handR, rest);
    p.handL = mix(p.handL, [0.42, 1.12, 0.22], reachOut(t));
    p.curl = mix(p.curl, 0.05, rest); p.headPitch = mix(p.headPitch, -0.03, rest);
  } else if (t < 12.8) p.headYaw = -0.8 * (1 - seg(t, 12.3, 12.75));
  else if (t >= 13.4 && t < 14.6) {
    const on = track(t, [[13.4, 0], [13.88, 1], [14.05, 1], [14.4, 0]]);
    p.lean += 0.17 * on; p.handR = mix(p.handR, toLocal(a, knob(DOOR, 0, Math.max(-0.12, door(t)))), on);
  }
  return a;
};
const slot = (t: number, i: number): V3 => toWorld(hero(t), [0, LIFT + BOX * (i + 0.5), HOLD]);

const askerAt = (i: number): V3 => [STOPS[i] + 0.53, 0, -0.45];
const toHim = (i: number) => Math.atan2(STOPS[i] + HOLD - askerAt(i)[0], 0.45);
const inArms = (a: { pos: V3; yaw: number }): V3 => toWorld(a, [0, LIFT + BOX / 2, HOLD]);
/** Where they take their boxes back. */
const FLOOR: V3[] = [[2.28, BOX / 2, 0.22], [2.72, BOX / 2, 0.85], [1.5, BOX / 2, 0.86]];
const FETCH: V3 = [1.5, 0, 0.36], PICK = 17.75, AWAY = 18.4;
const back: WalkPlan = { from: [FETCH[0], FETCH[2]], to: [-0.6, 0.5], t0: AWAY + 0.45, t1: AWAY + 3.4, stride: 0.55 };
const out = Math.atan2(back.to[0] - back.from[0], back.to[1] - back.from[1]);

export const boxPos = (t: number, i: number): V3 => {
  const [a, b] = GIVE[i], up = seg(t, a, a + (b - a) * 0.6), over = seg(t, a + (b - a) * 0.35, b);
  if (t <= DROP) {
    const from = inArms({ pos: askerAt(i), yaw: toHim(i) }), to = slot(t, i), walking = clamp(load(t) - 1) * (legs.some((l) => t > l.t0 && t < l.t1) ? 1 : 0);
    const lean = i * (0.012 * Math.sin(t * 7.5) * walking + 0.085 * tip(t)) * over;
    return [mix(from[0], to[0], over) + lean, mix(from[1], to[1], up), mix(from[2], to[2], over)];
  }
  const s = slot(DROP, i), g = FLOOR[i], T = Math.sqrt((s[1] - g[1]) / 4.9), u = t - DROP, k = clamp(u / T);
  if (i === 2 && t > PICK) return carried(t);
  return [mix(s[0], g[0], k), u < T ? s[1] - 4.9 * u * u : g[1] + 0.05 * Math.max(0, Math.sin(Math.PI * clamp((u - T) / 0.2))), mix(s[2], g[2], k)];
};
export const boxTurn = (t: number, i: number): V3 => {
  if (t <= DROP) return [0, 0, -0.06 * i * tip(t)];
  const k = clamp((t - DROP) / 0.55);
  return i === 2 && t > PICK ? [0, mix(0.2, 0, seg(t, PICK, AWAY)), 0] : [k * [0.0, Math.PI * 2, 0][i], k * [0.12, -0.25, 0.2][i], k * [0, 0, 0][i] + Math.sin(Math.PI * k) * [0.2, -0.3, 0.6][i]];
};
export const landings = FLOOR.map((g, i) => DROP + Math.sqrt((slot(DROP, i)[1] - g[1]) / 4.9));
export const print = (t: number, i: number) => seg(t, GIVE[i][1] - 0.05, GIVE[i][1] + 0.12) * (i === 2 ? 1 - seg(t, AWAY - 0.2, AWAY + 0.2) : 1); // back in its owner's arms it is only a box

const crouch = (k: number): Partial<Pose> => ({ hip: [0, mix(STAND_HIP, 0.42, k), -0.2 * k], lean: mix(0.02, 1.12, k), curl: mix(0.06, 0.25, k), headPitch: mix(0.04, 0.1, k) });
function fetcher(t: number): Actor {
  const from = askerAt(2), h = Math.atan2(FETCH[0] - from[0], FETCH[2] - from[2]);
  let a: Actor;
  if (t < 16.4) a = turn(t, { pos: from, from: 1.15, to: h, t0: 15.95, t1: 16.4 });
  else if (t < 17.4) a = walk(t, { from: [from[0], from[2]], to: [FETCH[0], FETCH[2]], t0: 16.4, t1: 17.4, stride: 0.4 });
  else if (t < AWAY + 0.45) a = turn(t, { pos: FETCH, from: h, to: out, t0: AWAY, t1: AWAY + 0.42 });
  else a = walk(t, back);
  const down = seg(t, 17.2, 17.68) * (1 - seg(t, PICK, AWAY));
  if (down > 0) Object.assign(a.pose, crouch(down));
  const grab = seg(t, 17.42, PICK - 0.03);
  if (grab > 0) { // both hands under or at the sides of the box
    const g: V3 = t < PICK ? FLOOR[2] : held(t, a), y = g[1] - mix(-0.12, BOX / 2 + 0.03, seg(t, PICK, AWAY));
    const l = toLocal(a, [g[0], y, g[2]]);
    a.pose.handL = mix(a.pose.handL, [0.2, l[1], l[2] - 0.05], grab); a.pose.handR = mix(a.pose.handR, [-0.2, l[1], l[2] - 0.05], grab);
  }
  return a;
}
const held = (t: number, a: Actor): V3 => mix(FLOOR[2], inArms(a), seg(t, PICK, AWAY));
const carried = (t: number): V3 => held(t, fetcher(t));

export const asker = (t: number, i: number): Actor => {
  const pos = askerAt(i), yaw = toHim(i), [g0, g1] = GIVE[i];
  if (i === 2 && t > 15.95) return fetcher(t);
  const a = t < g1 + 0.4 ? { pos, yaw, pose: { ...STAND } } : turn(t, { pos, from: yaw, to: 1.15, t0: g1 + 0.5 + i * 0.1, t1: g1 + 1.1 + i * 0.1 }), p = a.pose;
  const lets = seg(t, g1, g1 + 0.45), b = boxPos(Math.min(t, g1), i);
  const grip = (s: number): V3 => { const c = toLocal(a, [b[0], b[1] - BOX / 2 - 0.03, b[2]]); return [c[0] + 0.17 * s, c[1], c[2] - 0.06]; };
  if (lets < 1) { p.handL = mix(grip(1), STAND.handL, lets); p.handR = mix(grip(-1), STAND.handR, lets); }
  p.lean = 0.02 + 0.13 * seg(t, g0, g1) * (1 - lets); p.curl = 0.06 + 0.015 * Math.sin(t * 1.9 + i);
  p.headRoll = 0.1 * seg(t, g0 - 0.5, g0) * (1 - lets) - 0.12 * seg(t, 16.35, 16.8) * (1 - seg(t, 18, 18.6));
  p.curl += 0.1 * track(t, [[DROP + 0.45, 0], [DROP + 0.6, -1], [DROP + 1.3, 0]]); // they start at the crash
  return a;
};
/** The last one, already waiting beside the door with something tiny. */
export const last = (t: number): Actor => {
  const a: Actor = { pos: [2.98, 0, 0.12], yaw: -E, pose: { ...STAND } }, p = a.pose, offer = seg(t, 9.0, 9.45), off = seg(t, 12.6, 13.4), look = seg(t, 12.9, 13.3) * (1 - seg(t, 16.4, 16.8));
  p.handL = mix(mix([0.1, 1.0, 0.24] as V3, [0.09, 1.16, 0.46] as V3, offer), [0.1, 1.0, 0.24] as V3, off); p.handR = [-p.handL[0], p.handL[1], p.handL[2]];
  p.lean = 0.02 + 0.08 * offer * (1 - off); p.curl = 0.06 + 0.015 * Math.sin(t * 1.7) - 0.08 * track(t, [[DROP + 0.4, 0], [DROP + 0.55, 1], [DROP + 1.4, 0]]);
  p.headYaw = -0.75 * look; p.headRoll = 0.12 * offer * (1 - seg(t, DROP, DROP + 0.3)); p.headPitch = 0.04 + 0.32 * seg(t, 16.5, 16.9);
  return a;
};
export const tiny = (t: number): V3 => { const a = last(t); return toWorld(a, add(a.pose.handL, [-a.pose.handL[0], TINY * 0.38 + 0.03, 0.03])); };

export const view = (t: number): { pos: V3; look: V3; fov: number } => {
  const [x, d, y] = track(t, [[0, [1.07, 12.6, 1.72]], [1.2, [1.07, 12.6, 1.72]], [5.8, [1.45, 11, 1.72]], [7.8, [1.95, 9.2, 1.68]], [10.8, [2.02, 8.4, 1.46]], [12.2, [2.02, 8.4, 1.46]], [14, [2.1, 8.6, 1.5]], [16, [2.05, 9, 1.6]], [18.6, [1.55, 10.4, 1.7]]], inOutSine);
  return { pos: [x + 0.7, 1.75, d], look: [x, y, 0], fov: 34 };
};
const headTop = (a: Actor): V3 => add(toWorld(a, solve(a.pose).head), [0, 0.17, 0]);
const head = (a: Actor): V3 => toWorld(a, solve(a.pose).head);

export const yes: Timing = {
  id: 'yes', duration: 21.2, view, story: yesStory,
  focus: (t) => (t < DROP ? mix<V3>(head(hero(t)), slot(t, 1), 0.5) : t < 15.5 ? head(hero(t)) : mix<V3>([2.3, 1.2, -1.2], [mix(boxPos(t, 2)[0], 1.3, seg(t, 19, 20)), 1, 0], seg(t, 15.8, 16.8))),
  actors: (t) => ({ hero: hero(t), one: asker(t, 0), two: asker(t, 1), three: asker(t, 2), last: last(t) }),
  contacts: (t) => [
    { name: 'hand on knob', a: toWorld(hero(t), solve(hero(t).pose).armR.end), b: knob(DOOR, 0, Math.max(-0.12, door(t))), from: 13.9, to: 14.03 },
  ],
  mustSee: [
    { name: 'the hero', at: (t) => toWorld(hero(t), [0, 0.95, 0]), size: 1.9, from: 0, to: 14 },
    { name: 'the HOME sign', at: () => [DOOR[0], 2.64, -1.2], size: 0.26, from: 0, to: 14 },
    { name: 'the next box', at: (t) => boxPos(t, 1), size: BOX, from: 0, to: 3 },
    { name: 'the pile', at: (t) => boxPos(t, 1), size: BOX * 3, from: 6, to: DROP },
    { name: 'the last request', at: tiny, size: TINY * 1.3, from: 9, to: 12 },
  ],
  text: [
    { kind: 'bubble', from: 'left', text: ASK[0], at: -0.5, until: 1.75, event: -0.5, adds: 'what is being asked', anchor: (t) => headTop(asker(t, 0)) },
    { kind: 'bubble', from: 'left', text: ASK[1], at: 2.1, until: 3.6, event: 2.1, adds: 'the same again, less polite', anchor: (t) => headTop(asker(t, 1)) },
    { kind: 'bubble', from: 'left', text: ASK[2], at: 4.4, until: 6.0, event: 4.4, adds: 'not even a question any more', anchor: (t) => headTop(asker(t, 2)) },
    { kind: 'bubble', from: 'right', text: ASK[3], at: 9.0, until: 10.75, event: 9.0, adds: 'it never stops', anchor: (t) => headTop(last(t)) },
    { kind: 'bubble', from: 'right', text: ASK[4], size: 96, at: NO, until: 13.3, event: NO, adds: 'the first word he says', anchor: (t) => headTop(hero(t)) },
    { kind: 'caption', text: END, at: 18.4, until: 20.98, event: AWAY, adds: 'what the easy walk proves', y: 330 },
  ],
  audio: {
    space: 'street', camera: view, surface: () => 'footstep/concrete', cloth: { hero: -8, one: -14, two: -14, three: -10, last: -14 },
    beds: [{ sound: 'city/night', db: (t) => -12 - 5 * seg(t, DROP + 0.5, DROP + 0.8) * (1 - seg(t, 13.2, 14.5)), fadeIn: 0.1, fadeOut: 0.8, why: 'evening street' }],
    shots: [
      ...GIVE.map(([, b], i) => ({ sound: 'box/handle', at: b, db: -6 + 2 * i, pos: (t: number) => boxPos(t, i), why: 'a box lands on the pile' })),
      { sound: 'box/handle', at: 8.62, db: -8, pos: (t) => boxPos(t, 1), why: 'the pile nearly goes' },
      ...landings.map((at, i) => ({ sound: 'box/fall', at, db: -1 - i, pos: FLOOR[i], why: 'he lets go of everything' })),
      { sound: 'door/wood', at: 13.92, db: -8, pos: DOOR, why: 'his door opens' }, { sound: 'door/wood', at: 16.55, db: -12, pos: DOOR, why: 'and closes' },
      { sound: 'box/handle', at: PICK, db: -12, pos: FLOOR[2], why: 'one hand under, no effort' },
      { sound: 'piano', note: 62, at: 13.95, db: -5, why: 'warm light from inside' }, { sound: 'piano', note: 69, at: 14.6, db: -5, why: 'he goes home' }, { sound: 'piano', note: 74, at: 18.7, db: -6, why: 'the last thought' },
    ],
  },
  keyMoments: [0, 1.1, 3.4, 5.9, 7.7, 8.5, 9.6, 10.4, 11.2, 12, 13.9, 15, 17.3, 18.5, 20],
};
