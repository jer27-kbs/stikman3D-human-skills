// The Answer: two neighbours who say good night with their lamps. See answer.story.ts for the script.
import { mix, outCubic, seg, track, type V3 } from '../engine/ease.ts';
import type { Timing } from '../engine/episode.ts';
import { knob } from '../engine/props.geometry.ts';
import { add, BODY, solve, STAND, STAND_HIP, toLocal, toWorld, type Actor } from '../engine/rig.ts';
import { turn, walk } from '../engine/walk.ts';
import { answerStory, CAPTION } from './answer.story.ts';

export const CUTS = [5, 10, 13.4, 18.2, 20.6, 22.6];
const [REVERSE, STREET, ROOM, DOOR, FACE, TOGETHER] = CUTS;
/** Switch presses of the lamp; it starts lit. */
export const CLICKS = [0.45, 0.75, 1.15, 1.45, 6.0, 6.35, 6.75, 7.1, 10.35, 23.4, 23.8, 24.2];
export const lampOn = (t: number) => { const k = CLICKS.filter((c) => c <= t).length, last = CLICKS[k - 1] ?? -9; const on = k % 2 === 0 ? 1 : 0; return on ? seg(t, last, last + 0.05) : 1 - seg(t, last, last + 0.09, outCubic); };
/** The window opposite: a tired flicker, then nothing. */
export const theirWindow = (t: number) => (t < 0.95 ? 1 : t < 1.02 ? 0.35 : t < 1.2 ? 0.95 : t < 1.27 ? 0.2 : t < 1.5 ? 0.8 : 0);

export const LAMP: V3 = [0.36, 0.72, -0.84];
const SWITCH: V3 = [LAMP[0] - 0.05, 0.96, LAMP[2] + 0.03], GLASS: V3 = [-0.27, 1.4, -1.09];
export const DOOR_POS: V3 = [2.35, 0, -0.3], DOOR_YAW = -Math.PI / 2;
export const doorOpen = (t: number) => (t < DOOR ? 0 : track(t, [[DOOR, 0.75], [19.1, 1.6]]));
export const STAIRS = [10.9, 11.35, 11.8, 12.25, 12.7]; // each floor lights up, the last is the street door
const HOME: V3 = [-0.1, 0, -0.62], LEAVE: V3 = [1.38, 0, -0.25], HEADING = Math.atan2(LEAVE[0] - HOME[0], LEAVE[2] - HOME[2]);
const breathe = (t: number, rate = 1.9, size = 0.02) => size * Math.sin(t * rate);

export const host = (t: number): Actor => {
  if (t < ROOM) {
    const a: Actor = { pos: HOME, yaw: Math.PI, pose: { ...STAND } }, p = a.pose;
    const first = t < REVERSE, press = first ? track(t, [[1.6, 1], [2.1, 0]]) : track(t, [[5.3, 0], [5.9, 1], [7.2, 1], [7.7, 0]]);
    const look = first ? seg(t, 1.9, 2.7) : seg(t, 7.3, 8.0), drop = seg(t, 8.7, 9.7), bow = seg(t, 9.0, 9.95);
    p.lean = 0.02 + 0.03 * press + 0.1 * look; p.curl = 0.06 + 0.34 * drop + breathe(t);
    p.headPitch = 0.04 + 0.08 * press - 0.1 * look + 0.46 * bow; p.headYaw = -0.16 * press + (first ? -0.12 * look : 0);
    p.handR = mix(p.handR, toLocal(a, SWITCH), press);
    const touch = first ? 0 : track(t, [[7.5, 0], [8.2, 1], [8.9, 1], [9.8, 0.0]]);
    p.handL = mix(p.handL, toLocal(a, GLASS), touch);
    return a;
  }
  if (t < DOOR) {
    let a: Actor;
    if (t < 16.75) a = turn(t, { pos: HOME, from: Math.PI, to: HEADING, t0: 16.1, t1: 16.75 });
    else a = walk(t, { from: [HOME[0], HOME[2]], to: [LEAVE[0], LEAVE[2]], t0: 16.75, t1: 18.35, stride: 0.5 });
    const p = a.pose, down = 1 - seg(t, 15.35, 15.95), arrive = seg(t, 16.1, 16.7);
    p.curl += 0.32 * down + breathe(t) * (1 - arrive); p.headPitch += 0.42 * (1 - seg(t, 15.3, 15.6));
    p.headYaw = 0.95 * seg(t, 15.32, 15.62) * (1 - arrive); // head first: toward the knock
    if (t < 14.4) p.handR = mix(toLocal(a, SWITCH), p.handR, seg(t, 13.5, 14.2));
    return a;
  }
  if (t < TOGETHER) {
    const a: Actor = { pos: LEAVE, yaw: Math.PI / 2, pose: { ...STAND } }, p = a.pose, see = seg(t, 19.75, 20.05), up = seg(t, 21.05, 21.4), open = seg(t, 21.2, 22.0);
    const pull = 1 - seg(t, 18.55, 19.05);
    p.curl = 0.2 - 0.17 * open + breathe(t); p.lean = 0.03 + 0.06 * see * (1 - up);
    p.headPitch = 0.04 + 0.2 * see * (1 - up) - 0.05 * up; p.headRoll = 0.1 * seg(t, 21.5, 22.0); p.headYaw = -0.3 * see * (1 - 0.6 * up); // toward the bulb, then the face
    p.handR = mix(STAND.handR, toLocal(a, knob(DOOR_POS, DOOR_YAW, Math.min(1.25, doorOpen(t)))), pull);
    return a;
  }
  const a: Actor = { pos: [-0.27, 0, -0.62], yaw: Math.PI, pose: { ...STAND } }, p = a.pose, side = seg(t, 25.2, 25.75);
  p.curl = 0.06 + breathe(t); p.lean = 0.07 - 0.04 * side; p.headYaw = -0.12 * seg(t, 23.2, 23.6) * (1 - side) - 0.72 * side; p.headPitch = 0.02; p.headRoll = -0.07 * seg(t, 25.7, 26.4);
  return a;
};

const raise = (t: number) => seg(t, 19.0, 19.55, outCubic);
export const visitor = (t: number): Actor => {
  if (t < TOGETHER) {
    // Out of breath: fast breathing that slows down.
    const a: Actor = { pos: [2.24, 0, -0.3], yaw: -Math.PI / 2, pose: { ...STAND } }, p = a.pose, k = raise(t), calm = 1 - 0.7 * seg(t, 18.2, 21.5);
    p.curl = 0.16 + 0.05 * calm * Math.sin(t * 8.5); p.lean = 0.06; p.headPitch = 0.02; p.headRoll = 0.13 * seg(t, 20.5, 20.9);
    const shake = seg(t, 19.75, 19.85) * (1 - seg(t, 20.35, 20.5)) * 0.022 * Math.sin((t - 19.75) * 26);
    p.handL = mix([0.17, 1.02, 0.2] as V3, [0.2 + shake, 1.36, 0.36] as V3, k);
    return a;
  }
  const a: Actor = { pos: [0.21, 0, -0.62], yaw: Math.PI, pose: { ...STAND } }, p = a.pose, side = seg(t, 26.0, 26.5), press = track(t, [[TOGETHER, 0.55], [23.25, 1], [24.4, 1], [25.0, 0]]);
  p.curl = 0.07 + breathe(t + 1, 2.2); p.lean = 0.05; p.headYaw = -0.2 * press * (1 - side) + 0.72 * side; p.headPitch = 0.05 + 0.12 * press; p.headRoll = 0.07 * seg(t, 26.4, 27);
  p.handR = mix(p.handR, toLocal(a, SWITCH), press);
  p.handL = [0.13, 1.06, 0.27];
  return a;
};
/** The dead bulb sits in the visitor's left hand. */
export const bulb = (t: number): V3 => { const a = visitor(t); return add(toWorld(a, solve(a.pose).armL.end), [0, 0.03, 0]); };

export const view = (t: number): { pos: V3; look: V3; fov: number } => {
  if (t < REVERSE) { const k = seg(t, 1.8, 5.4); return { pos: mix<V3>([0.8, 1.6, 2.1], [0.72, 1.62, 1.6], k), look: mix<V3>([0.0, 1.4, -1.2], [0.05, 1.45, -1.2], k), fov: 34 }; }
  if (t < STREET) { const k = seg(t, 5, 10); return { pos: mix<V3>([-0.15, 1.5, -4.5], [-0.15, 1.5, -4.15], k), look: [0.06, 1.36, -0.62], fov: 30 }; }
  if (t < ROOM) { const k = seg(t, 10.8, 12.9); return { pos: [-0.1, 1.6, -1.3], look: mix<V3>([-0.35, 1.55, -7], [-0.05, -1.7, -7], k), fov: 40 }; }
  if (t < DOOR) { const k = seg(t, 16.5, 18.4); return { pos: mix<V3>([0.75, 1.5, 4.0], [1.3, 1.45, 3.9], k), look: mix<V3>([0.22, 1.12, -0.6], [1.35, 1.1, -0.4], k), fov: 38 }; }
  if (t >= FACE && t < TOGETHER) { const k = seg(t, FACE, 22.8); return { pos: mix<V3>([2.27, 1.55, 1.02], [2.24, 1.55, 0.95], k), look: [1.53, 1.47, -0.31], fov: 47 }; }
  if (t < TOGETHER) { const k = seg(t, 18.2, 22.6); return { pos: mix<V3>([0.05, 1.52, 3.0], [0.2, 1.5, 2.7], k), look: [1.78, 1.18, -0.3], fov: 42 }; }
  const k = seg(t, 24.6, 28.4); return { pos: mix<V3>([-0.15, 1.5, -4.6], [-0.15, 1.52, -5.2], k), look: [0.05, 1.36, -0.62], fov: 30 };
};
const headOf = (a: Actor): V3 => toWorld(a, solve(a.pose).head);
export const THEIRS: V3 = [-0.7, 1.7, -7];
const focus = (t: number): V3 => {
  if (t < REVERSE) return mix<V3>([LAMP[0], 1.17, LAMP[2]], THEIRS, seg(t, 1.8, 2.4));
  if (t < STREET) return headOf(host(t));
  if (t < ROOM) return mix<V3>(THEIRS, [0.45, 1.7 - 4.1 * seg(t, 10.9, 12.7), -7], seg(t, 10.7, 11));
  if (t < DOOR) return headOf(host(t));
  if (t < FACE) return bulb(t);
  if (t < TOGETHER) return headOf(host(t));
  return mix<V3>([LAMP[0], 1.17, LAMP[2]], mix(headOf(host(t)), headOf(visitor(t)), 0.5), seg(t, 24.6, 25.4));
};

const outdoors = (t: number) => seg(t, STREET - 0.25, STREET + 0.1) * (1 - seg(t, ROOM - 0.1, ROOM + 0.25));
const climb = [13.55, 13.83, 14.1, 14.36, 14.62, 14.88];
export const answer: Timing = {
  id: 'answer', duration: 28, cuts: CUTS, view, focus, story: answerStory,
  actors: (t): Record<string, Actor> => (t < DOOR ? { host: host(t) } : { host: host(t), visitor: visitor(t) }),
  contacts: (t) => [
    ...[[0, 1.6], [5.9, 7.2]].map(([from, to]) => ({ name: 'host hand on lamp', a: toWorld(host(t), solve(host(t).pose).armR.end), b: SWITCH, from, to })),
    { name: 'visitor hand on lamp', a: toWorld(visitor(t), solve(visitor(t).pose).armR.end), b: SWITCH, from: 23.25, to: 24.4 },
    { name: 'host hand on knob', a: toWorld(host(t), solve(host(t).pose).armR.end), b: knob(DOOR_POS, DOOR_YAW, Math.min(1.25, doorOpen(t))), from: DOOR, to: 18.55 },
  ],
  text: [{ kind: 'caption', text: CAPTION, at: 2.1, until: 4.95, event: 1.5, adds: 'the habit, how long it lasted, and that someone was there', y: 190 }],
  audio: {
    space: 'room', camera: view, surface: () => [['footstep/wood', -5]], cloth: { host: -12, visitor: -12 },
    // Behind the door until it opens.
    occlusion: (p, t) => (p[0] > 2.3 && t < DOOR ? 0.75 : 0),
    beds: [{ sound: 'city/night', db: (t) => -1 + 3 * outdoors(t) - 5 * seg(t, 7.4, 8.6) * (1 - seg(t, 9.6, 10)) - 3 * seg(t, 22.6, 24), occlusion: (t) => 0.55 * (1 - outdoors(t)), fadeIn: 0.15, fadeOut: 0.9, why: 'the street behind the glass; it opens when we go outside' }],
    shots: [
      ...CLICKS.map((at) => ({ sound: 'switch/lamp', at, db: at === 10.35 ? -24 : -10, pos: LAMP, why: 'the lamp switch: the voice of the film' })),
      ...climb.map((at, i) => ({ sound: 'footstep/stairs', at, db: -4 + i * 1.1, pos: [4.6 - i * 0.35, -1.6 + i * 0.3, -0.3] as V3, why: 'off-screen: someone climbs the stairs' })),
      ...[15.2, 15.42, 15.64].map((at) => ({ sound: 'knock/door', at, db: -2, pos: DOOR_POS, why: 'three knocks' })),
      { sound: 'door/wood', at: 18.25, db: -9, pos: DOOR_POS, why: 'the door opens' },
      ...[19.85, 20.12, 20.33].map((at) => ({ sound: 'bulb', at, db: -13, pos: [1.9, 1.4, -0.1] as V3, why: 'loose filament in the dead bulb' })),
      { sound: 'cello', note: 38, at: 21.1, db: -7, fadeIn: 0.9, length: 4.2, track: 'texture', why: 'he understands' },
      { sound: 'cello', note: 57, at: 24.3, db: -10, fadeIn: 0.9, length: 3.6, track: 'texture', why: 'opens with the light' },
      { sound: 'piano', note: 69, at: 24.25, db: -2, why: 'the answer' }, { sound: 'piano', note: 74, at: 25.6, db: -2, why: 'he turns to them' }, { sound: 'piano', note: 78, at: 26.5, db: -3, why: 'resolution, inside the hold' },
    ],
  },
  keyMoments: [0.1, 1.3, 4.2, 6.9, 8.2, 9.8, 12.2, 15.6, 17.4, 18.5, 20.1, 22.0, 23.1, 24.6, 27],
};
