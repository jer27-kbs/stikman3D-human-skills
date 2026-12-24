// Comparison format: a puddle in front of a bench. The doer is already resting when the overthinker finally dares.
import { mix, outCubic, seg, smooth, track, type V3 } from '../engine/ease.ts';
import type { Timing } from '../engine/episode.ts';
import { BODY, sit, solve, type Actor } from '../engine/rig.ts';
import { footfalls, SEAT_BACK, sitDown, turn, walk, type WalkPlan } from '../engine/walk.ts';

export const cross: WalkPlan = { from: [-2.7, 0], to: [0.72, 0], t0: -0.5, t1: 2.4, stride: 0.56 };
export const leave: WalkPlan = { from: [-0.97, 0], to: [0.2, 0], t0: 5.8, t1: 7.2, stride: 0.45 };

export const PUDDLE_X = -0.35;
export const BENCH_POS: V3 = [0.72, 0, -SEAT_BACK];

export const doer = (t: number): Actor => {
  if (t < 2.4) return walk(t, cross);
  const a = turn(t, { pos: [0.72, 0, 0], from: Math.PI / 2, to: 0, t0: 2.4, t1: 3.1 });
  if (t < 3.1) return a;
  const seated = { ...sit(), lean: -0.12, curl: 0.12 };
  a.pose = sitDown(seg(t, 3.1, 3.95), seated);
  // Settles, looks around, then waits, looking back toward the water.
  a.pose.curl += 0.08 * seg(t, 3.9, 4.3, outCubic) + 0.02 * Math.sin(t * 2);
  a.pose.headPitch = track(t, [[3.1, 0.2], [3.9, 0.04], [4.4, -0.3], [5.4, -0.3], [5.9, 0.05]]);
  a.pose.headYaw = track(t, [[5.4, 0], [6.0, -0.9], [7.0, -0.9], [7.5, 0]]);
  return a;
};

export const overthinker = (t: number): Actor => {
  const a = walk(t, leave), p = a.pose;
  const lean = track(t, [[0, 0.22], [1.0, 0.3], [1.5, 0.05], [3.4, 0.05], [4.0, 0.42], [4.9, 0.42], [5.5, 0.04]]);
  const before = 1 - seg(t, 5.5, 5.9);
  p.lean += lean * before; p.curl += 0.25 * before;
  p.hip = [p.hip[0], p.hip[1] - (0.015 + 0.3 * seg(t, 3.5, 4.0) * (1 - seg(t, 4.9, 5.4))) * before, p.hip[2] - 0.12 * lean * before];
  p.headPitch = track(t, [[0, 0.45], [1.3, 0.45], [1.7, 0.1], [2.3, 0.1], [2.7, 0.5], [5.2, 0.45], [5.6, 0.1], [7.1, 0.1], [7.5, 0.3]]);
  p.headYaw = track(t, [[1.5, 0], [1.8, -0.8], [2.2, -0.8], [2.6, 0], [7.15, 0], [7.5, -1.2]]);
  // Toe test: the left foot reaches out over the water, dips, snaps back.
  const dip = track(t, [[0.15, 0], [0.75, 1], [1.05, 1], [1.3, 0]], smooth);
  p.footL = mix(p.footL, [0.07, BODY.ankle + 0.05, 0.3] as V3, dip); p.toeL += 0.5 * dip;
  p.footL[1] += 0.08 * Math.sin(Math.PI * dip);
  // Hand to chin while thinking, then arms out for balance.
  const chin = seg(t, 1.5, 2.0) * (1 - seg(t, 5.3, 5.7));
  const h = solve(p).head; // follow the real head, so the hand stays at the chin when the body folds
  const head: V3 = [-0.02, h[1] - 0.19 + 0.02 * Math.sin(t * 9) * seg(t, 2.6, 3), h[2] + 0.12];
  p.handR = mix(p.handR, head, chin);
  p.handL = mix(p.handL, [0.1, p.hip[1] + 0.2, 0.2 + 0.2 * p.lean] as V3, chin);
  const wobble = dip * outCubic(1);
  p.handL = mix(p.handL, [0.5, p.hip[1] + 0.3, 0.1] as V3, wobble); p.handR = mix(p.handR, [-0.5, p.hip[1] + 0.3, 0.05] as V3, wobble);
  return a;
};

const bodyX = (w: WalkPlan, t: number) => walk(t, w).pos[0];
/** Steps that come down within the water. */
export const wet = (w: WalkPlan) => footfalls(w).filter((t) => Math.abs(bodyX(w, t) + 0.14 - PUDDLE_X) < 0.32);
export const camera = () => ({ pos: [0.5, 1.4, 4.9] as V3, look: [0, 1.06, 0] as V3 });

export const puddle: Timing = {
  id: 'puddle', duration: 8,
  actors: (t) => ({ overthinker: overthinker(t), doer: doer(t) }),
  audio: {
    space: 'street', camera, seat: 'creak/wood',
    surface: (p) => (Math.abs(p[0] - PUDDLE_X) < 0.36 ? [['footstep/puddle', 2], ['footstep/concrete', -6]] : 'footstep/concrete'),
    cloth: { overthinker: -9, doer: -12 },
    beds: [{ sound: 'city/night', db: () => -5, fadeIn: 0.2, fadeOut: 0.6, why: 'quiet street' }],
    shots: [{ sound: 'piano', note: 67, at: 7.5, db: -6, why: 'that was it?' }],
  },
  keyMoments: [0.1, 0.8, 1.2, 2.0, 2.8, 3.5, 4.4, 5.8, 6.5, 7.9],
};
