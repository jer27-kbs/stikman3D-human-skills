// A finished piece of music under the film: one take, never cut, never stretched. Node only.
// Music built on a loop repeats the same bars with more and more instruments. Played at several shifts that are whole loops apart,
// the sparse and the full version of the same bar fall exactly together: moving from one to the other adds or removes players, it is not a cut.
import { existsSync } from 'node:fs';
import { clamp } from '../ease.ts';
import { amp, db, decode, SR } from './library.ts';

export type Score = {
  /** Path from the project folder. */
  file: string; title: string;
  /** second in the music = second in the film + shift. weight: how much of this version we hear, 0..1. */
  layers: { shift: number; weight: (t: number) => number; why: string }[];
  /** Level of the whole music over time. Ramps only. */
  db: (t: number) => number;
  /** How far it steps back under a strong sound of the film, in dB. */
  duck?: number;
};
type Stereo = [Float32Array, Float32Array];
/** Two versions of one bar are partly the same sound: this keeps the level steady while one replaces the other. */
const ALIKE = 0.6;

export function playScore(s: Score, into: Stereo, sounds: Stereo[]) {
  if (!existsSync(s.file)) throw new Error(`music file not found: ${s.file}`);
  const c = decode(s.file), src = [c[0], c[1] ?? c[0]], N = into[0].length, H = 480, steps = Math.ceil(N / H) + 1;
  // Loudness of the film's own sounds every 10 ms, then the dip: quick to step back, slow to return.
  const dip = new Float32Array(steps); let hold = 0;
  for (let k = 0; k < steps; k++) {
    let e = 0; for (let i = k * H; i < Math.min(N, (k + 3) * H); i++) for (const x of sounds) e += x[0][i] ** 2 + x[1][i] ** 2;
    hold = Math.max(clamp((db(Math.sqrt(e / (6 * H))) + 36) / 14) * (s.duck ?? 3), hold - 0.07); dip[k] = hold;
  }
  for (let k = steps - 2; k >= 0; k--) dip[k] = Math.max(dip[k], dip[k + 1] - 0.3);
  const gains = Array.from({ length: steps }, (_, k) => {
    const t = (k * H) / SR, w = s.layers.map((l) => clamp(l.weight(t)));
    let p = 0; for (let a = 0; a < w.length; a++) for (let b = 0; b < w.length; b++) p += w[a] * w[b] * (a === b ? 1 : ALIKE);
    return w.map((v) => (v / Math.sqrt(p || 1)) * amp(s.db(t) - dip[k]));
  });
  for (const [n, l] of s.layers.entries()) {
    const shift = Math.round(l.shift * SR);
    for (let i = 0; i < N; i++) {
      const k = Math.floor(i / H), u = (i % H) / H, g = gains[k][n] * (1 - u) + gains[k + 1][n] * u, p = i + shift;
      if (g > 0 && p >= 0 && p < src[0].length) { into[0][i] += src[0][p] * g; into[1][i] += src[1][p] * g; }
    }
  }
}
