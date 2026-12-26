// Why each thing happens. One rule of this world, a threat that comes nearer, answers that cost something. See references/intensity.md.
type Seen = { see: string; at: number };
export type Chain = {
  /** The one limit that makes the story inevitable, visible in the first 3 s: "one lamp, two roads". Everything else follows from it. */ rule: Seen;
  /** What comes nearer: seen at least three times, each time bigger, closer or louder. */ threat?: { what: string; grows: Seen[] };
  /** Each answer solves the moment and opens a worse problem. from: what caused the problem. 'chance' is luck: once, at the start. */
  turns: { at: number; problem: string; from: 'rule' | 'threat' | 'answer' | 'chance'; answer: string }[];
  /** The object that goes from hand to hand. It keeps its one meaning; who holds it and what giving it costs change. */ object?: { thing: string; passes: Seen[] };
  /** The same gesture at both ends of the film, and what is different. */ bookend: { first: string; last: string };
};
const empty = (x?: string) => !x?.trim();

export function reviewChain(c: Chain, duration: number): string[] {
  const out: string[] = [], order = (name: string, at: number[]) => at.forEach((t, i) => { if (i && t <= at[i - 1]) out.push(`chain: ${name}: ${t}s comes after ${at[i - 1]}s`); if (t < 0 || t > duration) out.push(`chain: ${name}: ${t}s is outside the film`); });
  if (empty(c.rule.see)) out.push('chain: no rule: which limit makes this story impossible to avoid?'); else if (c.rule.at > 3) out.push(`chain: the rule of the story is only seen at ${c.rule.at}s (3s at most)`);
  if (c.threat) {
    const g = c.threat.grows; order('threat', g.map((x) => x.at));
    if (g.length < 3) out.push(`chain: the threat (${c.threat.what}) is seen growing ${g.length} time(s), 3 at least`);
    g.forEach((x, i) => { const d = x.at - (g[i - 1]?.at ?? 0); if (d > 10) out.push(`chain: nobody sees the threat for ${d.toFixed(1)}s before ${x.at}s: keep it in the background, or it is forgotten`); });
    if (g.length && g.at(-1)!.at < duration * 0.5) out.push('chain: the threat stops growing in the first half');
  }
  if (c.turns.length < 3) out.push(`chain: ${c.turns.length} turn(s), 3 at least`);
  order('turns', c.turns.map((x) => x.at));
  c.turns.forEach((x, i) => {
    if (empty(x.problem) || empty(x.answer)) out.push(`chain: turn at ${x.at}s: write the problem and the answer`);
    if (x.from === 'chance' && i) out.push(`chain: "${x.problem}" (${x.at}s) happens by luck: make it the price of the previous answer, of the rule or of the threat`);
    const d = x.at - (c.turns[i - 1]?.at ?? 0); if (d > 9) out.push(`chain: ${d.toFixed(1)}s without anything getting worse before ${x.at}s`);
  });
  if (c.turns.length > 2 && !c.turns.slice(1).some((x) => x.from === 'answer')) out.push('chain: no answer ever costs anything: at least one must create the next problem');
  if (c.object) { order('object', c.object.passes.map((x) => x.at)); if (c.object.passes.length < 2) out.push(`chain: ${c.object.thing} never changes hands: it is only decoration`); }
  if (empty(c.bookend.first) || empty(c.bookend.last)) out.push('chain: no gesture of the opening comes back at the end'); else if (c.bookend.first.trim().toLowerCase() === c.bookend.last.trim().toLowerCase()) out.push('chain: the last gesture is the first one unchanged: what is different now?');
  return out;
}
