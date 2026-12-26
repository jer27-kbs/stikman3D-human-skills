// Text as data: when it appears, which visible event justifies it. No React, so `npm run check` can judge it.
import { clamp, inOutSine, lerp, outCubic, seg, type V3 } from '../ease.ts';

/** Area free of platform interface on TikTok, Reels and Shorts, for a 1080x1920 frame. */
export const FRAME = { w: 1080, h: 1920 };
export const SAFE = { top: 160, bottom: 370, left: 70, right: 130 };

type Base = {
  at: number; until: number;
  /** Time of the visible event this text answers. It must appear with it or just after, never announce it. */
  event: number;
  /** What the picture cannot say by itself. If you cannot fill this in, delete the text. */
  adds: string;
};
export type TextCue = Base & (
  | { kind: 'title'; text: string; y?: number }
  | { kind: 'caption'; text: string; y?: number }
  | { kind: 'stamp'; text: string; corner?: 'left' | 'right' }
  | { kind: 'counter'; from: number; to: number; end: number; unit?: string; digits?: number; y?: number }
  | { kind: 'bubble'; text: string; from: 'left' | 'right'; anchor?: (t: number) => V3; typing?: number; y?: number; /** Letter height in px, default 42. Larger only for the word the film turns on. */ size?: number }
);

/** Quiet entrance and exit: a short rise and fade, nothing else moves. */
export const presence = (t: number, at: number, until: number, rise = 14) => {
  const a = seg(t, at, at + 0.5, outCubic), b = seg(t, until - 0.4, until, inOutSine);
  return { opacity: a * (1 - b), y: rise * (1 - a) };
};
export const count = (t: number, c: { at: number; end: number; from: number; to: number }) => lerp(c.from, c.to, clamp((t - c.at) / (c.end - c.at)));

/** World point to pixels, with the same camera as the Stage. */
export function project(p: V3, cam: { pos: V3; look: V3; fov: number; roll?: number }, w = FRAME.w, h = FRAME.h): { x: number; y: number } {
  const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
  const f = unit(sub(cam.look, cam.pos)), r0 = unit(cross(f, [0, 1, 0])), u0 = cross(r0, f), c = Math.cos(cam.roll ?? 0), s = Math.sin(cam.roll ?? 0), turn = (a: V3, b: V3, k: number): V3 => [a[0] * c + b[0] * k, a[1] * c + b[1] * k, a[2] * c + b[2] * k], r = turn(r0, u0, s), u = turn(u0, r0, -s), d = sub(p, cam.pos), z = dot(d, f), k = h / 2 / Math.tan((cam.fov * Math.PI) / 360) / z;
  return { x: w / 2 + dot(d, r) * k, y: h / 2 - dot(d, u) * k };
}

/** Problems a viewer would feel: too fast to read, too early, too much at once. */
export function reviewText(cues: TextCue[], duration: number): string[] {
  const out: string[] = [], name = (c: TextCue) => ('text' in c ? `"${c.text}"` : `counter ${c.from}-${c.to}`);
  for (const c of cues) {
    const n = 'text' in c ? c.text.length : 4, need = 0.9 + n * 0.055, typing = c.kind === 'bubble' ? c.typing ?? 0 : 0;
    if (c.until - c.at - typing < need) out.push(`${name(c)} is on screen ${(c.until - c.at - typing).toFixed(1)}s, reading it takes ${need.toFixed(1)}s`);
    if (c.at < c.event - 0.05) out.push(`${name(c)} appears before its event (${c.at}s < ${c.event}s)`);
    if (c.at > c.event + 0.8) out.push(`${name(c)} appears ${(c.at - c.event).toFixed(1)}s after its event`);
    if (c.until > duration) out.push(`${name(c)} stays after the end of the film`);
    if (!c.adds.trim()) out.push(`${name(c)} does not say what it adds to the picture`);
    if (n > 60) out.push(`${name(c)} is ${n} characters long: 60 at most`);
  }
  const reading = cues.filter((c) => c.kind === 'title' || c.kind === 'caption').sort((a, b) => a.at - b.at);
  reading.forEach((c, i) => { const p = reading[i - 1]; if (p && c.at < p.until) out.push(`${name(p)} and ${name(c)} must be read at the same time`); });
  return out;
}
