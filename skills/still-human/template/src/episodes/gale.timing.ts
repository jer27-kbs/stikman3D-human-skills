// Ten seconds of wind, to copy the technique from: a walker on a ridge, a gust, a hand that misses, then holds. Not a full story: no beat sheet.
import { blend, chase, dive, handheld, jolt, type View } from '../engine/camera.ts';
import { alive, nearFace } from '../engine/acting.ts';
import { add, STAND, toLocal, toWorld, type Actor } from '../engine/rig.ts';
import { mix, outCubic, seg, track, type V3 } from '../engine/ease.ts';
import type { Timing } from '../engine/episode.ts';
import { feel } from '../engine/face.ts';
import { walk } from '../engine/walk.ts';
import { brace, breath, gust, type Wind } from '../engine/wind.ts';

export const CLOSE = 3.6, CALM = 7.2, GRIP = 5.9, POST: V3 = [1.02, 0, -0.14];
/** The whole film hangs on this line: rising gusts, then nothing. */
export const wind: Wind = (t) => ({ dir: [-0.98, 0, 0.199], force: (0.4 + 0.42 * gust(t, 2.3, 0.4, 0.35, 0.9) + 0.5 * gust(t, 4.2, 1.7, 0.4, 0.9)) * breath(t) * (1 - 0.92 * seg(t, 6.5, 8.2)) });

const HELD: V3 = [0.12, 1.12, 0.1], reach = (t: number) => track(t, [[4.0, 0], [4.7, 0.84], [5.0, 0.86], [5.35, 0.62], [GRIP, 1]]);
export const walker = (t: number): Actor => {
  if (t >= CALM) { const a: Actor = { pos: [0.02, 0, 0.06], yaw: 1.15, pose: { ...STAND } }; a.pose.headYaw = -0.25 - 0.3 * seg(t, 8.4, 9); a.pose.curl += 0.12 * (1 - seg(t, 7.3, 8.3)); a.pose.headPitch = 0.02; return alive(a, t, 1); }
  const a = brace(walk(t, { from: [-3.3, 0], to: [-0.5, 0], t0: -0.6, t1: 3.5, stride: 0.42 }), wind, t);
  a.pose.headYaw -= 0.35; a.pose.handL = mix(a.pose.handL, nearFace(a.pose, 0.02, 0.1, 0.25), seg(t, 2.3, 2.7) * (1 - seg(t, 3.7, 4.3))); // the far arm, so that the face stays visible
  const k = reach(t); a.pose.lean += 0.12 * k; a.pose.handR = mix(a.pose.handR, toLocal(a, HELD), k); return a;
};
export const friend = (t: number): Actor => {
  if (t >= CALM) { const a: Actor = { pos: [0.5, 0, -0.08], yaw: -0.95, pose: { ...STAND } }; a.pose.headYaw = 0.2; a.pose.handL = mix(a.pose.handL, toLocal(a, add(toWorld(walker(t), [-0.16, 1.32, 0.03]), [0.03, 0.05, 0])), seg(t, 7.5, 8.2)); return alive(a, t, 2); }
  const a = brace({ pos: [0.66, 0, -0.02], yaw: -Math.PI / 2, pose: { ...STAND, footL: [0.13, STAND.footL[1], 0.16], footR: [-0.1, STAND.footR[1], -0.16] } }, wind, t, 0.3);
  a.pose.headYaw += 0.45; const k = reach(t); a.pose.lean += 0.34 * k; a.pose.handL = mix(a.pose.handL, toLocal(a, HELD), k); a.pose.handR = toLocal(a, [POST[0] - 0.05, 1.16, POST[2]]); return a;
};
const hips = (t: number): V3 => { const w = walker(Math.min(t, CLOSE)); return [w.pos[0], 1.05, 0]; };
export const view = (t: number): View => {
  const f = wind(t).force;
  if (t < CLOSE) return handheld(dive(t, 0, 1.9, { pos: [11, 5, 25], look: [0.4, -2.2, 0], fov: 40 }, chase(t, hips, [0.9, 0.05, 5.1], { fov: 36, lift: -0.1 }), outCubic), t, f);
  if (t < CALM) return jolt(handheld(blend({ pos: [-0.35, 0.85, 4.75], look: [0.12, 1.12, 0], fov: 36, roll: 0.05 }, { pos: [0.35, 1.0, 4.2], look: [0.12, 1.14, 0], fov: 36, roll: -0.07 }, seg(t, CLOSE, 6.2)), t, f, 2), t, [[GRIP, 0.7]]);
  return blend({ pos: [0.26, 1.3, 4.9], look: [0.26, 0.98, 0], fov: 36 }, { pos: [0.26, 1.32, 4.3], look: [0.26, 1.06, 0], fov: 36 }, seg(t, CALM, 10));
};
export const faces = (t: number) => ({ walker: feel(t, [[0, 'effort'], [2.4, 'worry'], [4.0, 'effort'], [5.05, 'shock', 0.15], [5.6, 'effort'], [6.3, 'hope', 0.6], [7.5, 'happy']]), friend: feel(t, [[0, 'worry'], [4.0, 'effort'], [5.05, 'shock', 0.15], [5.6, 'effort'], [6.3, 'hope', 0.6], [7.4, 'happy']]) });

export const gale: Timing = {
  id: 'gale', duration: 10, cuts: [CLOSE, CALM], wind, view, faces,
  actors: (t) => ({ walker: walker(t), friend: friend(t) }),
  contacts: (t) => t < CALM ? [
    { name: 'the two hands', a: toWorld(walker(t), walker(t).pose.handR), b: toWorld(friend(t), friend(t).pose.handL), from: GRIP, to: CALM - 0.04 },
  ] : [],
  focus: (t) => (t < CLOSE ? hips(t) : t < CALM ? HELD : [0.3, 1.3, 0]),
  mustSee: [{ name: 'the walker', at: (t) => [walker(t).pos[0], 0.85, 0], size: 1.7, from: 1.6, to: 3.5 }],
  audio: {
    space: 'open', camera: view, surface: () => [['footstep/concrete', -8]], cloth: { walker: -8, friend: -10 },
    beds: [{ sound: 'wind/chimney', db: (t) => -20 + 19 * Math.min(1, wind(t).force), fadeIn: 0.1, fadeOut: 0.8, why: 'the same function as the scarves: it rises with the gust and leaves with it' }],
    shots: [{ sound: 'cloth/jacket', at: GRIP, pos: HELD, db: -4, why: 'the hands close on each other' }],
  },
  keyMoments: [0, 0.6, 1.1, 1.9, 2.8, 3.5, 4.75, 5.35, 6.0, 6.9, 7.3, 8.3, 9.8],
};
