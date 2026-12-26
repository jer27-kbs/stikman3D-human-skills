// The script as data: written before the animation, read by `npm run check` and turned into a storyboard.
import { reviewChain, type Chain } from './chain.ts';
import { reviewCraft, type Craft } from './craft.ts';
import type { Mood } from './face.ts';
import type { TextCue } from './type/cues.ts';

export type Purpose = 'inform' | 'context' | 'curiosity' | 'attachment' | 'stakes' | 'challenge' | 'plant' | 'payoff' | 'breathe';
/** kind, x and y of its centre and height, all 0..1 of the frame, colour role or #RRGGBB, lean in degrees. */
export type Mark = ['figure' | 'sit' | 'hand' | 'disc' | 'box' | 'shade' | 'cloth' | 'cat', number, number, number, string?, number?];
export type Beat = {
  from: number; to: number;
  /** Framing and camera. */ shot: string;
  /** What we see happen. */ action: string;
  /** Exact on-screen words. Leave out when the image stands alone. */ caption?: string;
  /** Short spoken lines shown as bubbles. */ says?: string[];
  sound: string;
  /** The viewer's mind. */ knows: string; assumes: string; question: string; emotion: string;
  purpose: Purpose[];
  /** How it follows from the previous beat. There is no "and then". */ link: 'opening' | 'but' | 'therefore' | 'meanwhile';
  /** The cause or the obstacle, in words. */ because: string;
  /** Honest guess at why someone would leave here. */ weakness: string;
  /** Time of the storyboard picture (default: middle of the beat). */ still?: number;
  /** The person in this shot: what they want now, their state before and after, the one thing we look at, why we leave ('same shot' when there is no cut). */
  play?: { wants: string; from: string; to: string; eye: string; cut: string };
  /** Drawing for the paper storyboard, before any 3D (see scripts/storyboard.ts). */ sketch?: Mark[];
};
/** Can someone who knows nothing follow it? Written before the beats. */
export type Clarity = {
  /** The whole film in one sentence a child understands, 20 words at most. */ say: string;
  /** The abstract idea and the object that makes it visible: "saying yes" -> "a box you must carry". */ idea: string; object: string;
  /** What the hero wants and what stands in the way, as things on screen, and since when (s). */
  want: { see: string; from: number }; /** The situation that makes the hero need it. */ why?: { see: string; from: number }; against: { see: string; from: number };
  /** What the main symbol stands for: ONE meaning, said in words on screen once (`said` = that text). 'literal' when nothing is a symbol. A symbol with two possible meanings has none. */ sign?: 'literal' | { thing: string; means: string; said: string };
  /** Everything the viewer must deduce because it is not shown. Two at most. */ leaps: string[];
  /** Words of someone who watched without any explanation. Leave empty until it really happened. */ blind?: { who: string; said: string; understood: boolean };
};
/** Why would anyone care? A clear film with nothing to lose is still boring. */
export type Heart = {
  /** Two people (or one person and what they love) and the tie between them. */ bond: string;
  /** What is lost, by whom, and how we SEE it shrink: three visible stages or more, each worse. */ cost: { who: string; what: string; stages: string[] };
  /** What the viewer knows before the hero does, which makes them wait. */ tension: string;
  /** A choice that costs the hero something, not an event that happens to them. */ choice: string;
  /** The same person or place, first and last picture. */ before: string; after: string;
  /** Who the viewer thinks of. */ about: string;
};
/** The ordeal: what makes people hold their breath, then admire. Seen, with the second it happens. See references/suspense.md. */
type Seen = { see: string; at: number };
export type Struggle = {
  /** So close that we believe it. */ attempt: Seen; /** Then the fall: worse than before he tried. */ setback: Seen; /** Lowest point: still, quiet. */ low: Seen;
  /** What makes him get up: a promise, a person, never "because he is strong". */ reason: Seen; /** He gets up, and it is hard. */ rise: Seen; /** The second try succeeds. */ win: Seen;
  /** Who pays for the victory, and with what. */ price: string;
};
/** An event and what it does to someone. The check looks for the change on the face and in the body, and for a camera close enough to see it. */
export type Reaction = { at: number; who: string; event: string; mood: Mood; body: string };
export type Story = {
  /** Every important event, with the reaction of everyone it touches. */ reactions?: Reaction[];
  clarity?: Clarity; heart?: Heart; struggle?: Struggle; /** Longest duration allowed, 45 s unless the user asks for more. */ limit?: number;
  /** Why this script was set aside. The check then reports it instead of judging it. */ shelved?: string;
  /** Date the user approved the finished film, when it was made before the craft block existed. The newer rules are then not applied to it (a craft block, when there is one, is still checked). */ approved?: string;
  craft?: Craft; /** Rule, threat and price of each answer: for stories with danger or an ordeal. */ chain?: Chain;
  title: string; insight: string; premise: string; goal: string; stakes: string;
  hooks: { image: string; question: string; verdict: string }[]; /** Index of the chosen hook. */ chosen: number;
  /** The question the opening asks, and its answers. */ promise: string;
  payoff: { at: number; intellectual: string; emotional: string };
  /** Detail visible early that changes meaning later. */ plant?: { at: number; what: string };
  share: string; acting: Record<string, string>; colour: string;
  /** Written verdicts of the story tests, failures included. */ tests: Record<'silent' | 'caption' | 'silhouette' | 'causality' | 'hookPayoff' | 'emotion' | 'mobile' | 'share' | 'originality', string>;
  beats: Beat[];
};

/** Structural holes only: a clean result does not mean a good story. */
export function reviewStory(s: Story, duration: number, text: TextCue[] = []): string[] {
  const out: string[] = [], at = (b: Beat) => `beat ${b.from}-${b.to}s`, empty = (x?: string) => !x?.trim();
  const c = s.clarity, h = s.heart;
  if (!h) out.push('heart: no heart block, so nobody checked that there is something to lose');
  else {
    for (const k of ['bond', 'tension', 'choice', 'before', 'after', 'about'] as const) if (empty(h[k])) out.push(`heart: "${k}" is empty`);
    if (empty(h.cost.what) || empty(h.cost.who)) out.push('heart: nobody loses anything');
    if (h.cost.stages.length < 3) out.push(`heart: the price is seen growing ${h.cost.stages.length} time(s), 3 at least`);
    if (!empty(h.before) && h.before.trim() === h.after.trim()) out.push('heart: nothing has changed between the first and the last picture');
  }
  const g = s.struggle, limit = s.limit ?? 45;
  if (duration > limit) out.push(`the film lasts ${duration.toFixed(1)}s, ${limit}s at most: cut whole stretches first, then speed (engine/edit.ts)`);
  if (!g) { if (empty(s.craft?.without?.struggle)) out.push('struggle: no ordeal: he tries, falls, gets up, wins. Without a fall there is no suspense and nobody to admire (or say in craft.without.struggle what holds the attention instead)'); }
  else {
    const order = [['attempt', g.attempt], ['setback', g.setback], ['low', g.low], ['reason', g.reason], ['rise', g.rise], ['win', g.win]] as const;
    order.forEach(([k, x], i) => { if (empty(x.see)) out.push(`struggle: "${k}" is not something we see`); const p = order[i - 1]; if (p && x.at < p[1].at) out.push(`struggle: "${k}" (${x.at}s) comes before "${p[0]}" (${p[1].at}s)`); });
    if (empty(g.price)) out.push('struggle: nobody pays for the victory');
    const u = g.setback.at / duration; if (u < 0.25 || u > 0.65) out.push(`struggle: the fall comes at ${(u * 100).toFixed(0)}% of the film: 25 to 65%, late enough to care and early enough to recover`);
    if (g.rise.at - g.setback.at < 1.5) out.push(`struggle: he is up ${(g.rise.at - g.setback.at).toFixed(1)}s after the fall: 1.5s at least, or nobody has time to doubt`);
    if (g.win.at - g.rise.at < 1.5) out.push(`struggle: he wins ${(g.win.at - g.rise.at).toFixed(1)}s after getting up: 1.5s at least, show the effort`);
  }
  const r = s.reactions ?? [], sad: Mood[] = ['cry', 'sad', 'brave'], glad: Mood[] = ['joy', 'laugh', 'happyTears'];
  if (!r.length) out.push('reactions: nobody reacts to anything: list the events and what they do to each figure');
  else {
    if (!r.some((x) => sad.includes(x.mood))) out.push('reactions: no low point on any face');
    if (!r.some((x) => glad.includes(x.mood))) out.push('reactions: no moment of joy on any face');
    const times = [...r.map((x) => x.at).sort((a, b) => a - b), duration];
    times.forEach((x, i) => { const d = x - (times[i - 1] ?? 0); if (d > 6) out.push(`reactions: ${d.toFixed(1)}s without anyone reacting, before ${x}s`); });
    if (duration - Math.min(...r.filter((x) => glad.includes(x.mood) && x.at > duration * 0.6).map((x) => x.at)) < 4) out.push('reactions: the final joy lasts less than 4s: it is the reward, give it time');
  }
  if (!c) out.push('clarity: no clarity block, so nobody checked that a stranger can follow it');
  else {
    const n = c.say.trim().split(/\s+/).length;
    if (n > 20) out.push(`clarity: the one-sentence version has ${n} words: simplify the idea, not the sentence`);
    if (empty(c.object)) out.push('clarity: the idea has no object: nothing to see');
    if (!c.sign) out.push('clarity: say what the main symbol stands for (sign), or that nothing is a symbol (\'literal\')');
    else if (c.sign !== 'literal') { const { thing, means, said } = c.sign; if (empty(means)) out.push(`clarity: ${thing} stands for nothing precise`); if (!text.some((k) => 'text' in k && k.text === said)) out.push(`clarity: the words that explain ${thing} ("${said}") are never on screen`); }
    if (c.want.from > 1) out.push(`clarity: what the hero wants is only visible at ${c.want.from}s (1s at most)`);
    if (!c.why || empty(c.why.see)) out.push('clarity: nothing explains why the hero wants it: open with the situation that makes them need it');
    else if (c.why.from > 3) out.push(`clarity: the reason for the goal only shows at ${c.why.from}s (3s at most)`);
    if (c.against.from > 3) out.push(`clarity: what stands in the way is only visible at ${c.against.from}s (3s at most)`);
    if (c.leaps.length > 2) out.push(`clarity: the viewer must guess ${c.leaps.length} things (2 at most): show them instead`);
    if (c.blind && !c.blind.understood) out.push(`clarity: ${c.blind.who} did not understand: "${c.blind.said}"`);
  }
  if (s.hooks.length < 3) out.push(`${s.hooks.length} hook(s): write at least 3 before choosing`);
  if (new Set(s.hooks.map((h) => h.question.toLowerCase())).size < s.hooks.length) out.push('two hooks ask the same question: they are not alternatives');
  if (!s.hooks[s.chosen]) out.push('no hook chosen');
  if (Object.values(s.tests).some(empty)) out.push('a story test has no written verdict');
  s.beats.forEach((b, i) => {
    const p = s.beats[i - 1];
    if (Math.abs(b.from - (p?.to ?? 0)) > 0.01) out.push(`${at(b)}: gap or overlap with the previous beat`);
    if (i > 0 && (b.link === 'opening' || empty(b.because))) out.push(`${at(b)}: say why it follows ("but" or "therefore")`);
    if (!b.purpose.length) out.push(`${at(b)}: no narrative purpose, cut it`);
    if (p && p.knows === b.knows && p.emotion === b.emotion && !b.purpose.includes('breathe')) out.push(`${at(b)}: changes neither what we know nor what we feel`);
    if (b.to - b.from > 6) out.push(`${at(b)}: ${(b.to - b.from).toFixed(1)}s for one change, split or shorten it`);
    for (const k of ['action', 'sound', 'knows', 'assumes', 'question', 'emotion', 'weakness'] as const) if (empty(b[k])) out.push(`${at(b)}: "${k}" is empty`);
    if (b.caption && !text.some((c) => 'text' in c && c.text === b.caption)) out.push(`${at(b)}: caption "${b.caption}" is not in the episode's text cues`);
  });
  for (const c of text) if ('text' in c && !s.beats.some((b) => b.caption === c.text || b.says?.includes(c.text))) out.push(`text "${c.text}" was never planned in the beat sheet`);
  if (Math.abs((s.beats.at(-1)?.to ?? 0) - duration) > 0.05) out.push('the beats do not cover the whole film');
  if (duration - s.payoff.at < 1.5) out.push(`only ${(duration - s.payoff.at).toFixed(1)}s after the payoff: leave at least 1.5s to feel it`);
  if (s.plant && s.plant.at > duration * 0.4) out.push('the planted detail comes late: it will read as an explanation');
  if (!s.approved || s.craft) out.push(...reviewCraft(s, duration, text));
  if (s.chain) out.push(...reviewChain(s.chain, duration));
  return out;
}

/** Before any animation: the lines of the beat sheet as text cues, one after the other, so that reading time and endings can already be judged. */
export function scriptText(s: Story): TextCue[] {
  return s.beats.flatMap((b) => { const lines = [...(b.says ?? []).map((text) => ({ text, kind: 'bubble' as const })), ...(b.caption ? [{ text: b.caption, kind: 'caption' as const }] : [])], need = lines.map((l) => 0.9 + l.text.length * 0.055), sum = need.reduce((x, y) => x + y, 0), rest = Math.max(0, b.to - b.from - sum) / 2; let t = b.from + Math.min(0.5, rest);
    return lines.map((l, i) => { const at = t, until = Math.min(b.to, at + need[i]); t = until; return { ...l, at, until, event: at, adds: 'planned', ...(l.kind === 'bubble' ? { from: 'left' as const } : {}) } as TextCue; }); });
}
