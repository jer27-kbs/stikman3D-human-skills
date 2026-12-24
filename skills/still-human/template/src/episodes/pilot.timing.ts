// Pilot: someone sits alone in the rain; another arrives, hesitates, and shares the umbrella.
import { mix, outCubic, seg, smooth, track, type V3 } from '../engine/ease.ts';
import { canopy } from '../engine/props.geometry.ts';
import type { Timing } from '../engine/episode.ts';
import { sit, sitSlumped, toLocal, toWorld, type Actor } from '../engine/rig.ts';
import { walk, type WalkPlan } from '../engine/walk.ts';

/** Shared by picture and sound. */
export const camera = (t: number) => { const k = seg(t, 0, 8); return { pos: mix<V3>([-1.5, 1.6, 5.9], [-1.15, 1.45, 5.1], k), look: mix<V3>([0.0, 1.12, 0], [0.06, 1.1, 0], k) }; };
export const SITTER: V3 = [-0.32, 0, 0];
export const arrive: WalkPlan = { from: [3.0, 0.3], to: [0.55, 0.3], t0: -0.3, t1: 2.5, stride: 0.52 };
const SHARE_GRIP: V3 = [0.12, 1.38, 0.2];

export const sitter = (t: number): Actor => {
  const notice = seg(t, 5.0, 5.9), turn = seg(t, 5.7, 6.5);
  const open = { ...sit(), lean: 0.12, curl: 0.22, headPitch: -0.08, handL: [0.09, 0.6, 0.36] as V3, handR: [-0.09, 0.6, 0.36] as V3 };
  const pose = mix(sitSlumped(), open, notice);
  pose.headYaw = 0.68 * turn; pose.headPitch -= 0.22 * turn; pose.twist = 0.18 * turn;
  pose.curl += 0.025 * Math.sin(t * 1.9); // breathing
  return { pos: SITTER, yaw: 0.12, pose };
};

/** 0 = umbrella over the walker, 1 = over the sitter. A first small reach is taken back: the hesitation. */
const offer = (t: number) => track(t, [[2.7, 0], [3.1, 0.2], [3.35, 0.2], [3.65, 0.05], [3.95, 0.05], [4.85, 1]], smooth);

export const walker = (t: number): Actor & { grip: V3; axis: V3 } => {
  const a = walk(t, arrive), k = offer(t), bob = a.pose.hip[1] - 0.95;
  const own = toWorld(a, [-0.17, 1.31 + bob, 0.27]);
  const grip = mix(own, SHARE_GRIP, k);
  const axis = mix<V3>([0.02, 1, -0.06], [-0.5, 0.72, -0.2], k);
  a.pose.handR = toLocal(a, grip);
  a.pose.lean += 0.05 * k;
  a.pose.headPitch = track(t, [[1.6, 0.05], [2.4, 0.3], [3.35, 0.3], [3.65, 0.5], [4.1, 0.34], [6.6, 0.3], [6.9, 0.44], [7.2, 0.26]]);
  a.pose.headRoll = 0.1 * seg(t, 6.6, 7.2, outCubic);
  a.pose.curl += 0.02 * Math.sin(t * 2.1 + 1) * seg(t, 2.5, 3);
  return { ...a, grip, axis };
};

export const pilot: Timing = {
  id: 'pilot', duration: 8,
  actors: (t) => ({ sitter: sitter(t), walker: walker(t) }),
  contacts: (t) => {
    const w = walker(t);
    return [{ name: 'walker right hand / umbrella grip', a: toWorld(w, w.pose.handR), b: w.grip, from: 0, to: 8 }];
  },
  audio: {
    space: 'street', camera, seat: 'creak/wood',
    surface: () => [['footstep/wet', 0], ['footstep/concrete', -5]],
    cloth: { sitter: -9, walker: -7 },
    beds: [
      { sound: 'rain/street', db: (t) => -1 - 3 * seg(t, 4.0, 5.2), occlusion: (t) => 0.2 * seg(t, 4.0, 5.2), fadeIn: 0.25, fadeOut: 0.8, why: 'the world; draws back a little once we are under the canvas' },
      { sound: 'city/night', db: () => -13, fadeIn: 0.25, fadeOut: 0.8, why: 'a city that goes on without them' },
      { sound: 'rain/umbrella', track: 'object', pos: (t) => { const w = walker(t); return canopy(w.grip, w.axis); }, db: (t) => -3 + 6 * seg(t, 3.95, 4.9), fadeOut: 0.8, why: 'drops on the canvas: arrives with the walker, then shelters both' },
    ],
    shots: [
      { sound: 'cloth/jacket', at: 4.3, pos: (t) => { const w = walker(t); return canopy(w.grip, w.axis); }, db: -13, fadeIn: 0.12, why: 'the canvas swings over' },
      { sound: 'creak/wood', at: 5.32, pos: SITTER, db: -13, why: 'the bench, as the sitter straightens' },
      { sound: 'cello', note: 38, at: 4.95, db: -13, fadeIn: 0.9, length: 3.1, track: 'texture', why: 'warmth, felt more than heard' },
      { sound: 'cello', note: 57, at: 5.75, db: -16, fadeIn: 0.7, length: 2.3, track: 'texture', why: 'opens as the head turns' },
      { sound: 'piano', note: 69, at: 5.55, db: -6, why: 'the head comes up' },
      { sound: 'piano', note: 74, at: 6.45, db: -5, why: 'eyes meet' },
    ],
  },
  keyMoments: [0.3, 1.6, 2.6, 3.2, 3.8, 4.4, 5.0, 5.9, 6.6, 7.8],
};
