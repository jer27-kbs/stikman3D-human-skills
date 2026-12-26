// The second half of the script: does the hero really change, does each shot earn its place, does the eye know where to go, does it end once?
// Data and arithmetic only. See references/scene-design.md and references/color-script.md.
import { chroma, gap, hue, lightness } from './palette.ts';
import type { Beat, Story } from './story.ts';
import type { TextCue } from './type/cues.ts';

type Asked = { ask: string; /** When it is opened (s). */ at: number; /** What we SEE that answers it. */ answer: string; answered: number };
/** One entry per sequence. Colours are the ones meant for the finished picture, not the lamp settings. */
export type Tone = {
  from: number; to: number; name: string;
  /** What is behind the subject. */ back: string; /** The subject as lit here. */ figure: string; /** The thing that matters most beside them (symbol, door, star). */ accent: string; /** Second large area. */ second?: string;
  /** The one thing to look at. */ focus: string; /** Where the light comes from and why it is there. */ light: string;
  /** What changes from the previous sequence, and what it means. */ change: string;
  /** Only if the subject must melt into the background on purpose: why. */ hidden?: string;
};
export type Craft = {
  /** What we feel for ("will he let her down again?") and what we wonder about ("what is this shadow?") are two questions. Both get an answer we can see. */
  questions: { emotional: Asked; mystery?: Asked };
  /** The changed hero does what they could not do before, while the danger is still there. */
  proof?: { /** First time, the failure. */ before: { see: string; at: number }; /** Second time. */ after: { see: string; at: number }; danger: { see: string; /** When it stops. */ until: number } };
  /** Every action or framing shown twice, and what is different the second time. */
  repeats: { what: string; at: number[]; differs: Partial<Record<'risk' | 'sacrifice' | 'knowledge' | 'intention' | 'consequence', string>> }[];
  /** Three different last pictures, each a gesture; the index of the chosen one; when it starts. Nothing new is said after that. */
  endings: { gesture: string; verdict: string }[]; ending: number; close: number;
  /** Moments where the sound steps back, on purpose. */ silences: { at: number; seconds: number; why: string }[];
  /** With every line removed: what is still understood, and what is lost. */ wordless: string;
  /** Colour script, covering the whole film. */ tones: Tone[];
  /** Parts this story does without, and why it is still worth watching. */ without?: Partial<Record<'struggle' | 'proof' | 'mystery' | 'chain', string>>;
};

/** Lightness step a phone still shows in full sun, and total difference for the accent. */
export const SEPARATE = { figure: 22, accent: 30 };
const empty = (x?: string) => !x?.trim(), words = (s: string) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) ?? []);
const common = (a: string, b: string) => { const p = words(a), q = words(b); let n = 0; for (const w of p) if (q.has(w)) n++; return { n, share: n / Math.max(1, Math.min(p.size, q.size)) }; }, alike = (a: string, b: string) => common(a, b).share;
const between = (h: number, k: number) => Math.min(Math.abs(h - k), 360 - Math.abs(h - k));

export function reviewTones(tones: Tone[], duration: number): string[] {
  const out: string[] = []; if (!tones.length) return ['colour: no colour script'];
  tones.forEach((q, i) => {
    const at = `colour: "${q.name}" (${q.from.toFixed(1)}-${q.to.toFixed(1)}s)`, p = tones[i - 1]; let all: string[];
    if (Math.abs(q.from - (p?.to ?? 0)) > 0.05) out.push(`${at}: gap or overlap with the previous sequence`);
    for (const k of ['focus', 'light', 'change'] as const) if (empty(q[k])) out.push(`${at}: "${k}" is empty`);
    try { all = [q.back, q.figure, q.accent, ...(q.second ? [q.second] : [])]; all.forEach(lightness); } catch (e) { out.push(`${at}: ${(e as Error).message}`); return; }
    const step = Math.abs(lightness(q.figure) - lightness(q.back)), sep = gap(q.accent, q.back);
    if (empty(q.hidden)) {
      if (step < SEPARATE.figure) out.push(`${at}: in grey the subject melts into the background (${step.toFixed(0)}, ${SEPARATE.figure} at least): light the subject or darken what is behind`);
      if (sep < SEPARATE.accent) out.push(`${at}: the accent ${q.accent} is too close to the background ${q.back} (${sep.toFixed(0)}, ${SEPARATE.accent} at least)`);
    }
    const around = [q.back, ...(q.second ? [q.second] : [])].filter((c) => chroma(c) > 12);
    if (around.length && chroma(q.accent) > 12 && around.every((c) => between(hue(c), hue(q.accent)) < 25) && Math.abs(lightness(q.accent) - lightness(q.back)) < 30) out.push(`${at}: background, set and accent share one colour family: change the material, the light or the colour of the object that matters`);
  });
  if (Math.abs(tones.at(-1)!.to - duration) > 0.05) out.push('colour: the colour script does not cover the whole film');
  if (tones.length > 1 && new Set(tones.map((q) => q.back.toLowerCase())).size === 1) out.push('colour: the background never changes: the colour tells nothing');
  return out;
}

export function reviewCraft(s: Story, duration: number, text: TextCue[] = []): string[] {
  const c = s.craft; if (!c) return ['craft: no craft block: nobody checked the change of the hero, the repetitions, the ending or the colours (references/scene-design.md)'];
  const out: string[] = [], { emotional: e, mystery: m } = c.questions, skip = (k: 'proof' | 'mystery') => !empty(c.without?.[k]);
  const asked = (k: string, q: Asked) => { if (empty(q.ask) || empty(q.answer)) out.push(`questions: the ${k} needs a question and an answer we can see`); if (q.at > 0.25 * duration) out.push(`questions: the ${k} only opens at ${q.at.toFixed(1)}s: first quarter of the film`); if (q.answered <= q.at || q.answered > duration) out.push(`questions: the ${k} is never answered on screen`); };
  asked('emotional question', e);
  if (m) { asked('mystery', m); if (alike(m.ask, e.ask) > 0.8) out.push('questions: the mystery and the emotional question are the same: solving one would leave nothing to feel'); if (Math.abs(m.answered - e.answered) < 1) out.push('questions: both answers fall at the same moment: one hides the other, leave 1s at least'); }
  else if (!skip('mystery')) out.push('questions: no mystery: name it, or say in `without.mystery` why the story does not need one');
  const p = c.proof;
  if (!p) { if (!skip('proof')) out.push('proof: nothing shows that the hero has changed: which act was impossible at the start? (or `without.proof`)'); }
  else {
    if ([p.before.see, p.after.see, p.danger.see].some(empty)) out.push('proof: before, after and danger must be things we see');
    if (p.after.at <= p.before.at) out.push('proof: the act comes before the failure it repairs');
    if (p.after.at > p.danger.until - 0.5) out.push(`proof: the danger stops at ${p.danger.until.toFixed(1)}s and the brave act comes at ${p.after.at.toFixed(1)}s: nothing is brave once it is safe. Let them act while "${p.danger.see}" is still there, 0.5s at least`);
  }
  // Two far-apart beats that tell almost the same action must be a declared repetition.
  const inside = (b: Beat, t: number) => t >= b.from - 0.02 && t < b.to;
  s.beats.forEach((b, i) => s.beats.slice(0, i).forEach((a) => {
    const k = common(a.action, b.action); if (k.share > 0.6 && k.n > 5 && !c.repeats.some((r) => r.at.some((t) => inside(a, t)) && r.at.some((t) => inside(b, t)))) out.push(`repeat: ${b.from.toFixed(1)}s tells the same action as ${a.from.toFixed(1)}s: cut it, or say in \`repeats\` what is different`);
  }));
  for (const r of c.repeats) { if (r.at.length < 2) out.push(`repeat: "${r.what}": give the time of each occurrence`); if (!Object.values(r.differs).some((x) => !empty(x))) out.push(`repeat: "${r.what}" comes back with the same risk, price, knowledge, intention and result: change one, or cut it`); }
  if (new Set(c.endings.map((x) => x.gesture.trim().toLowerCase())).size < 3) out.push(`ending: ${c.endings.length} ending(s): write 3 different last gestures before choosing`);
  if (!c.endings[c.ending]) out.push('ending: none chosen');
  if (c.close < Math.max(e.answered, m?.answered ?? 0) - 0.01) out.push('ending: the last picture starts before both questions are answered');
  if (duration - c.close < 1.5) out.push(`ending: the last gesture lasts ${(duration - c.close).toFixed(1)}s: 1.5s at least`);
  const said = text.filter((x): x is TextCue & { text: string } => 'text' in x), late = said.filter((x) => x.at > c.close + 0.01), after = said.filter((x) => x.at > e.answered + 0.6 && x.kind !== 'title');
  if (late.length) out.push(`ending: "${late[0].text.replace(/\n/g, ' ')}" comes after the last gesture has started: the film ends twice`);
  if (after.length > 2) out.push(`ending: ${after.length} lines after the emotional answer (${after.map((x) => `"${x.text.replace(/\n/g, ' ')}"`).join(', ')}): the film explains itself, 2 at most`);
  if (!c.silences.length) out.push('sound: no planned silence: where does the sound step back so that we listen?');
  for (const q of c.silences) if (empty(q.why) || q.seconds < 0.4 || q.at + q.seconds > duration) out.push(`sound: the silence at ${q.at}s needs a reason and at least 0.4s inside the film`);
  if (empty(c.wordless)) out.push('craft: write what is still understood with every line removed (wordless)');
  s.beats.forEach((b, i) => {
    const at = `beat ${b.from.toFixed(1)}-${b.to.toFixed(1)}s`, q = b.play; if (!q) { out.push(`${at}: no "play": what does the person want, what changes in them, where do we look, why do we cut?`); return; }
    for (const k of ['wants', 'from', 'to', 'eye', 'cut'] as const) if (empty(q[k])) out.push(`${at}: play.${k} is empty`);
    if (q.from.trim().toLowerCase() === q.to.trim().toLowerCase() && !b.purpose.includes('breathe')) out.push(`${at}: the person feels the same before and after: merge it with a neighbour`);
    const n = s.beats[i - 1]?.play; if (n && alike(n.wants, q.wants) > 0.9 && n.to === q.to) out.push(`${at}: same intention and same result as the previous beat: merge them`);
  });
  return [...out, ...reviewTones(c.tones, duration)];
}
