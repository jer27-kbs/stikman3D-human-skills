// Prop dimensions that sound and timing also need: no React import.
import type { V3 } from './ease.ts';

export const UMBRELLA = { above: 0.86, below: 0.075, r: 0.64 };
/** World position of a Door's knob; same pos, yaw and open as the prop. */
export const knob = (pos: V3, yaw: number, open: number): V3 => {
  const x = -0.445 + 0.8 * Math.cos(open) - 0.055 * Math.sin(open), z = 0.8 * Math.sin(open) + 0.055 * Math.cos(open), c = Math.cos(yaw), s = Math.sin(yaw);
  return [pos[0] + x * c + z * s, pos[1] + 1, pos[2] - x * s + z * c];
};
/** Centre of the canopy for a grip point and shaft direction. */
export const canopy = (grip: V3, axis: V3): V3 => {
  const n = Math.hypot(...axis) || 1;
  return [0, 1, 2].map((i) => grip[i] + (axis[i] / n) * (UMBRELLA.above - 0.12)) as V3;
};
