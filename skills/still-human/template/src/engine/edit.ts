// The edit of a film, kept apart from its animation: which stretches stay, in what order, how fast.
// Shorten a film here, not by re-animating it. The animation keeps its own clock ("film time"); the viewer sees "real" seconds.
import { FPS } from './episode.ts';

export type Take = {
  /** Film time. */ from: number; to: number;
  /** 1.1 = ten per cent faster. Beyond about 1.25 people look like puppets, unless it is meant to be a time-lapse. */ speed?: number;
  /** false: only the speed changes, the shot goes on. */ cut?: boolean;
  /** A stretch the viewer has already lived: a memory. real() and kept() ignore it, so sounds and texts are not placed twice. */ again?: boolean;
};

export function edit(takes: Take[], start = 0) {
  let at = start;
  const all = takes.map((k) => { // each take lasts a whole number of frames, so a cut never falls between two pictures
    const c = { cut: true, again: false, ...k, at }, long = Math.max(1, Math.round(((k.to - k.from) / (k.speed ?? 1)) * FPS)) / FPS; at += long; return { ...c, speed: (k.to - k.from) / long }; }), list = all.filter((k) => !k.again);
  const end = +at.toFixed(3), last = list[list.length - 1], round = (x: number) => +x.toFixed(3);
  const take = (t: number) => { let c = all[0]; for (const k of all) if (t >= k.at - 1e-6) c = k; return c; };
  return {
    end, /** The take on screen at real time t: `again` says whether it is a memory, `at` when it began. */ take,
    /** Film time to seconds on screen. A time that was cut out goes to the next picture that was kept. */
    real: (f: number) => { const c = list.find((k) => f < k.to - 1e-9) ?? last; return round(c.at + Math.min(c.to - c.from, Math.max(0, f - c.from)) / c.speed); },
    /** Seconds on screen to film time. */
    film: (t: number) => { const c = take(t); return Math.min(c.to - 1e-6, c.from + Math.max(0, t - c.at) * c.speed); },
    /** Was this film time kept? Filter sounds and texts with it. */
    kept: (f: number) => list.some((k) => f >= k.from - 1e-6 && f < k.to - 1e-6),
    /** Real times of the shot changes, the start excluded. */
    cuts: all.slice(1).filter((k) => k.cut).map((k) => round(k.at)),
    /** Real start of each memory. */
    memories: all.filter((k) => k.again).map((k) => ({ at: round(k.at), until: round(k.at + (k.to - k.from) / k.speed) })),
  };
}
