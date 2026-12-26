// Production notes are plain data. The 3D renderer still consumes the same Story.
import type { Story } from '../src/engine/story.ts';
import { FPS } from '../src/engine/episode.ts';

export const passes = ['opening', 'action', 'climax'] as const;
export type Windows = Record<typeof passes[number], [number, number]>;
export type Thought = {
  who: string; state: string; notices: string; understands: string; decides: string;
  at: number; body: string; response: string;
  release?: { initiator: string; partner: string; separate: number; partnerMoves: number };
};
export type Shot = {
  from: number; to: number; phase: string; intensity: number;
  position: string; lens: string; move: string; subject: string; why: string; transition: string;
  weight: string; secondary: string; sync: string; thoughts: Thought[];
};
export type Direction = { shots: Shot[]; rough: Windows };
export type DirectedStory = Story & { direction: Direction };
export const directionOf = (story: Story) => (story as Partial<DirectedStory>).direction;
export const frame = (t: number) => Math.round(t * FPS);

export function reviewWindows(w: Windows, duration: number): string[] {
  const errors: string[] = [];
  for (const key of passes) {
    const [a,b] = w?.[key] ?? [];
    if (![a,b].every(Number.isFinite) || a < 0 || b > duration || frame(b) <= frame(a) ||
        (key === 'opening' && a !== 0)) errors.push('rough ' + key + ': use a visible interval within the film, opening starts at zero');
  }
  return errors;
}

export function reviewDirection(d: Direction, duration: number, cuts?: number[]): string[] {
  const errors = reviewWindows(d.rough, duration);
  const shots = d.shots ?? [];
  let decisions = 0;
  for (const [i, s] of shots.entries()) {
    const fail = (message: string) => errors.push('shot ' + (i+1) + ' at ' + s.from + 's: ' + message);
    if (s.from !== (shots[i-1]?.to ?? 0) || !(s.to <= duration && frame(s.to) > frame(s.from))) fail('gap, overlap or empty shot');
    if (!Number.isInteger(s.intensity) || s.intensity < 1 || s.intensity > 5) fail('intensity must be 1 to 5');
    for (const k of ['phase','position','lens','move','subject','why','transition','weight','secondary','sync'] as const)
      if (!s[k]?.trim()) fail('missing ' + k);
    for (const t of s.thoughts ?? []) {
      decisions++;
      for (const k of ['who','state','notices','understands','decides','body','response'] as const)
        if (!t[k]?.trim()) fail('thought missing ' + k);
      if (!(t.at >= s.from && t.at < s.to)) fail('decision outside shot');
      const r = t.release;
      if (r) {
        if (!r.initiator?.trim() || r.initiator !== t.who || !r.partner?.trim() || r.partner === t.who)
          fail('name the person letting go and the other hand');
        if (!(r.separate >= t.at && frame(r.separate) < frame(r.partnerMoves) && frame(r.partnerMoves) < frame(duration)))
          fail('release: let the initiator break contact before the other hand moves away');
      }
    }
  }
  if (!decisions) errors.push('direction: mark the moment of decision');
  if (shots.at(-1)?.to !== duration) errors.push('direction: shots must cover the entire film');
  if (cuts && shots.slice(1).map(s => frame(s.from)).join() !== cuts.map(frame).join())
    errors.push('direction: shot starts disagree with timing.cuts');
  return errors;
}

export function directionHTML(d: Direction, esc: (v: unknown) => string): string {
  const list = d.shots ?? [];
  const curve = list.map(s => `<div title="${esc(s.phase)}" style="flex:${Number(s.to-s.from)};height:${Number(s.intensity)*20}%;background:#FFD17A"></div>`).join('');
  const ranges = passes.map(k => esc(k + ' ' + (d.rough?.[k] ?? []).join('–') + ' s')).join(' · ');
  return `<h2>Intensity · 1–5</h2><div style="height:84px;display:flex;align-items:end;gap:2px">${curve}</div>
  <p>${list.map(s => esc(s.phase + ' ' + s.intensity)).join(' → ')}</p><p>Rough · ${ranges}</p>
  <h2>Shot direction</h2>${list.map((s,i) => `<article class="tone"><b>${i+1} · ${esc(s.from)}–${esc(s.to)} s · ${esc(s.subject)}</b>
  <p>${[s.position,s.lens,s.move,s.why,s.transition].map(esc).join(' · ')}</p>
  <dl><dt>Weight</dt><dd>${esc(s.weight)}</dd><dt>Follow-through</dt><dd>${esc(s.secondary)}</dd><dt>Sound</dt><dd>${esc(s.sync)}</dd></dl>
  ${(s.thoughts ?? []).map(t => `<p class="c">${esc(t.who)} · ${esc(t.at)} s · ${esc(t.decides)}</p>
  <p>${[t.state,t.notices,t.understands,t.body,t.response].map(esc).join(' → ')}</p>
  ${t.release ? '<p>' + esc(t.release.initiator + ' · ' + t.release.separate + ' s → ' + t.release.partner + ' · ' + t.release.partnerMoves + ' s') + '</p>' : ''}`).join('')}</article>`).join('')}`;
}
