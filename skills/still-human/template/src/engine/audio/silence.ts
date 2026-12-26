// Does the sound really step back where the script says so? Measured on the mix, because one cloth heard from very near is enough to fill a silence.
import type { Placed } from './mixer.ts';

export type Quiet = { at: number; seconds: number; /** How much quieter than just before, in dB. */ drop: number; problem?: string };
const db = (v: number) => 20 * Math.log10(v + 1e-9);
/** sum: left and right of the whole mix. A silence keeps breath and room: it must be 8 dB under what comes before, and nothing may jump out of it. */
export function reviewSilences(sum: [Float32Array, Float32Array], silences: { at: number; seconds: number }[], placed: Placed[], rate: number): Quiet[] {
  const level = (a: number, b: number) => { const i0 = Math.max(0, Math.round(a * rate)), i1 = Math.min(sum[0].length, Math.round(b * rate)); let s = 0; for (let i = i0; i < i1; i++) s += (sum[0][i] ** 2 + sum[1][i] ** 2) / 2; return db(Math.sqrt(s / Math.max(1, i1 - i0))); };
  const every = (a: number, b: number, w: number) => { const out: { t: number; v: number }[] = []; for (let t = a; t + w <= b + 1e-6; t += w / 2) out.push({ t, v: level(t, t + w) }); return out; };
  return silences.map(({ at, seconds }) => {
    const before = every(Math.max(0, at - 3), at, 0.4), inside = every(at, at + seconds, 0.2); if (!before.length || !inside.length) return { at, seconds, drop: 0, problem: `silence at ${at}s: too short or too early to be measured` };
    const loud = Math.max(...before.map((x) => x.v)), sorted = inside.map((x) => x.v).sort((a, b) => a - b), drop = +(loud - sorted[Math.floor(sorted.length / 2)]).toFixed(1), peak = inside.reduce((a, b) => (b.v > a.v ? b : a));
    if (drop >= 8 && loud - peak.v >= 3) return { at, seconds, drop };
    // a sound that starts in the silence is a better suspect than the tail of what came before
    const from = drop >= 8 ? peak.t - 0.3 : at - 0.6, near = placed.filter((p) => p.at >= from && p.at <= (drop >= 8 ? peak.t + 0.2 : at + seconds)), who = near.sort((a, b) => b.db - a.db)[0];
    const what = drop < 8 ? `only ${drop} dB quieter than just before (8 at least)` : `something jumps out at ${peak.t.toFixed(1)}s, ${(loud - peak.v).toFixed(1)} dB under what came before (3 at least)`;
    return { at, seconds, drop, problem: `silence at ${at.toFixed(1)}s for ${seconds}s: ${what}${who ? `. Look at "${who.cause}" (${who.sound}, ${who.at.toFixed(1)}s, ${who.metres} m from the camera${who.metres < 2 ? ': a close-up makes it loud, lower its db' : ''})` : '. The ambience itself does not go down: give its db a dip'}` };
  });
}
