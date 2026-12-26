import { directionHTML, directionOf, reviewDirection } from './direction.ts';
// One self-contained page: the script, one picture per beat, the viewer's mind and the colour script.
//   node scripts/storyboard.ts <episode>    paper version, before any 3D: reads src/episodes/<episode>.story.ts, draws the sketches, runs the script checks -> out/<episode>-script.html
//   npm run render <episode> board          the same page with rendered pictures
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { Tone } from '../src/engine/craft.ts';
import { gap, grey, lightness } from '../src/engine/palette.ts';
import { reviewStory, scriptText, type Beat, type Mark, type Story } from '../src/engine/story.ts';
import { reviewText } from '../src/engine/type/cues.ts';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const sec = (t: number) => String(+t.toFixed(2));

/** Flat drawing of the composition: where the masses are, in the planned colours. Not a preview of the 3D picture. */
export function sketch(marks: Mark[], tone: Tone, mono = false): string {
  const paint = (c: string) => (mono ? grey(c) : c), role = (r = 'figure') => paint(({ back: tone.back, figure: tone.figure, accent: tone.accent, second: tone.second ?? tone.back, dark: '#0B0E14' } as Record<string, string>)[r] ?? r), W = 180, H = 320;
  const draw = ([kind, x, y, size, color, lean = 0]: Mark) => { const h = size * H, c = role(color), X = x * W, Y = y * H, r = h * 0.13, line = `stroke="${c}" stroke-width="${(h * 0.07).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" fill="none"`, p = (...v: number[]) => v.map((n) => (n * h).toFixed(1)).join(' ');
    const body = ({
      figure: `<path ${line} d="M${p(0, -0.24)}L${p(0, 0.12)}M${p(0, 0.12)}L${p(-0.11, 0.48)}M${p(0, 0.12)}L${p(0.11, 0.48)}M${p(0, -0.16)}L${p(0.16, 0.02)}L${p(0.27, -0.06)}M${p(0, -0.16)}L${p(-0.12, 0.08)}"/><circle cy="${p(-0.36)}" r="${r}" fill="${c}"/>`,
      sit: `<path ${line} d="M${p(0, -0.14)}L${p(-0.03, 0.3)}L${p(0.24, 0.08)}L${p(0.27, 0.44)}M${p(0, -0.04)}L${p(0.17, 0.16)}"/><circle cy="${p(-0.32)}" r="${h * 0.17}" fill="${c}"/>`,
      hand: `<path ${line} style="stroke-width:${h * 0.3}" d="M${p(-0.9, 0)}L${p(0, 0)}"/>${[-0.22, -0.07, 0.08, 0.22].map((k) => `<path ${line} style="stroke-width:${h * 0.13}" d="M${p(0, k * 0.8)}L${p(0.42, k)}"/>`).join('')}`,
      disc: `<circle r="${h / 2}" fill="${c}"/>`, box: `<rect x="${-h * 0.27}" y="${-h / 2}" width="${h * 0.54}" height="${h}" fill="${c}"/>`,
      shade: `<path fill="${c}" d="M${p(-0.62, 0.05)}L${p(-0.3, -0.16)}L${p(-0.24, -0.5)}L${p(-0.06, -0.24)}L${p(0.08, -0.46)}L${p(0.16, -0.18)}L${p(0.62, -0.1)}L${p(0.6, 0.5)}L${p(-0.1, 0.5)}L${p(-0.14, 0.24)}L${p(-0.5, 0.22)}L${p(-0.2, 0.12)}Z"/>`,
      cloth: `<path fill="${c}" d="M${p(0, -0.5)}C${p(0.3, -0.5)} ${p(0.34, 0.1)} ${p(0.46, 0.5)}L${p(-0.46, 0.5)}C${p(-0.34, 0.1)} ${p(-0.3, -0.5)} ${p(0, -0.5)}Z"/>${[[-0.12, 0], [0.16, 0.2], [-0.22, 0.32], [0.05, -0.24]].map(([a, b]) => `<circle cx="${a * h}" cy="${b * h}" r="${h * 0.035}" fill="${paint('#FFDC87')}"/>`).join('')}`,
      cat: `<path fill="${c}" d="M${p(-0.3, 0.5)}C${p(-0.4, 0)} ${p(-0.2, -0.1)} ${p(-0.26, -0.5)}L${p(-0.1, -0.32)}L${p(0.1, -0.32)}L${p(0.26, -0.5)}C${p(0.2, -0.1)} ${p(0.4, 0)} ${p(0.3, 0.5)}Z"/>`,
    } as Record<Mark[0], string>)[kind];
    return `<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${lean})">${body}</g>`; };
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="sketch"><rect width="${W}" height="${H}" fill="${paint(tone.back)}"/>${tone.second ? `<rect y="${H * 0.8}" width="${W}" height="${H * 0.2}" fill="${paint(tone.second)}"/>` : ''}${marks.map(draw).join('')}</svg>`;
}

export function storyboard(s: Story, duration: number, pictures: string[] = [], problems?: string[]): string {
  const row = (k: string, v: unknown) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`, c = s.craft, tones = c?.tones ?? [], toneAt = (b: Beat) => tones.find((q) => b.from >= q.from - 0.02 && b.from < q.to) ?? tones[0];
  const chip = (h: string, name: string) => `<span class="chip"><i style="background:${esc(h)}"></i><i style="background:${grey(h)}"></i>${esc(name)}<br><code>${esc(h)}</code></span>`;
  const picture = (b: Beat, i: number) => { const q = toneAt(b); return pictures[i] ? `<img alt="" src="data:image/jpeg;base64,${pictures[i]}"><div class="mono"><img alt="grey thumbnail" style="width:90px;filter:grayscale(1)" src="data:image/jpeg;base64,${pictures[i]}"></div>` : b.sketch && q ? `${sketch(b.sketch, q)}<div class="mono">${sketch(b.sketch, q, true)}<small>grey, phone size</small></div>` : ''; };
  return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(s.title)} - storyboard</title><style>
body{margin:0;background:#080A0D;color:#F5F6FA;font:16px/1.5 Manrope,Segoe UI,sans-serif}main{max-width:1080px;margin:auto;padding:40px 20px}
h1{font-size:44px;margin:0}h2{margin:48px 0 12px;font-size:22px;color:#FFB86B}dl{display:grid;grid-template-columns:150px 1fr;gap:6px 18px;margin:0}dt{color:#9AA5B4}dd{margin:0}
.b{display:grid;grid-template-columns:240px 1fr;gap:26px;padding:26px 0;border-top:1px solid #232B38}.b img,.b svg{width:240px;border-radius:6px;display:block;overflow:hidden}.b .mono{display:flex;gap:10px;align-items:end;margin-top:8px;color:#9AA5B4}.b .mono svg{width:68px}
.b h3{margin:0 0 8px;font-size:18px}.c{font-size:21px;margin:10px 0;padding-left:14px;border-left:3px solid #FFB86B}.w{color:#E87575}ol{padding-left:20px}
.strip{display:flex;height:64px;border-radius:6px;overflow:hidden}.strip div{position:relative;min-width:0}.strip i{position:absolute;left:0;right:0;bottom:0;height:22px}.strip u{position:absolute;left:50%;top:10px;width:20px;height:20px;margin-left:-10px;border-radius:50%}
.tone{padding:18px 0;border-top:1px solid #232B38}.chips{display:flex;flex-wrap:wrap;gap:16px;margin:8px 0 12px}.chip{font-size:13px;line-height:1.35}.chip i{display:inline-block;width:44px;height:44px;border-radius:4px 0 0 4px;float:left}.chip i+i{border-radius:0 4px 4px 0;margin-right:10px}
@media(max-width:640px){.b{grid-template-columns:1fr}dl{grid-template-columns:1fr}dt{margin-top:8px}}</style><main>
<h1>${esc(s.title)}</h1><p>${esc(s.premise)}</p>${pictures.length ? '' : '<p class="w">Paper storyboard: flat sketches in the planned colours. Nothing here has been animated or rendered.</p>'}
${problems ? `<h2>Script checks</h2>${problems.length ? `<ol class="w">${problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>` : '<p>No structural hole found. This does not say whether the story is good.</p>'}` : ''}
<dl>${row('Insight', s.insight)}${row('Goal', s.goal)}${row('Stakes', s.stakes)}${row('Promise', s.promise)}${row('We understand', s.payoff.intellectual)}${row('We feel', s.payoff.emotional)}${s.plant ? row('Planted detail', `${sec(s.plant.at)}s: ${s.plant.what}`) : ''}${row('Shared by', s.share)}${row('Colour', s.colour)}${Object.entries(s.acting).map(([k, v]) => row(`Acting: ${k}`, v)).join('')}</dl>
${c ? `<h2>Questions and change</h2><dl>${Object.entries(c.questions).map(([k, q]) => row(k === 'emotional' ? 'Emotional question' : 'Mystery', `${q.ask} (${sec(q.at)}s) → ${q.answer} (${sec(q.answered)}s)`)).join('')}${c.proof ? row('Before', `${sec(c.proof.before.at)}s: ${c.proof.before.see}`) + row('Proof of change', `${sec(c.proof.after.at)}s: ${c.proof.after.see}`) + row('Danger still there', `${c.proof.danger.see} (until ${sec(c.proof.danger.until)}s)`) : ''}${c.repeats.map((r) => row(`Comes back: ${r.what}`, `${r.at.map(sec).join(' / ')}s. ${Object.entries(r.differs).map(([k, v]) => `${k}: ${v}`).join('; ')}`)).join('')}${c.silences.map((q) => row(`Silence ${sec(q.at)}s`, `${q.seconds}s: ${q.why}`)).join('')}${row('Without any line', c.wordless)}${Object.entries(c.without ?? {}).map(([k, v]) => row(`No ${k}`, v)).join('')}</dl>
${s.chain ? `<h2>Why each thing happens</h2><dl>${row('Rule', `${s.chain.rule.see} (${sec(s.chain.rule.at)}s)`)}${s.chain.threat ? row('Threat', `${s.chain.threat.what}: ${s.chain.threat.grows.map((g) => `${g.see} (${sec(g.at)}s)`).join(' → ')}`) : ''}${s.chain.turns.map((q) => row(`${sec(q.at)} s`, `${q.problem} → ${q.answer} (from the ${q.from})`)).join('')}${s.chain.object ? row(s.chain.object.thing, s.chain.object.passes.map((g) => `${g.see} (${sec(g.at)}s)`).join(' → ')) : ''}${row('First gesture', s.chain.bookend.first)}${row('Last gesture', s.chain.bookend.last)}</dl>` : ''}
<h2>Colour script</h2><div class="strip">${tones.map((q) => `<div title="${esc(q.name)}" style="flex:${q.to - q.from};background:${esc(q.back)}"><u style="background:${esc(q.accent)}"></u><i style="background:${esc(q.figure)}"></i></div>`).join('')}</div>
${tones.map((q) => `<div class="tone"><b>${sec(q.from)}-${sec(q.to)} s · ${esc(q.name)}</b><div class="chips">${chip(q.back, 'background')}${q.second ? chip(q.second, 'second') : ''}${chip(q.figure, 'subject')}${chip(q.accent, 'accent')}</div><dl>${row('Look at', q.focus)}${row('Light', q.light)}${row('Change', q.change)}${row('Separation', `subject ${Math.abs(lightness(q.figure) - lightness(q.back)).toFixed(0)} in grey, accent ${gap(q.accent, q.back).toFixed(0)}${q.hidden ? ` (hidden on purpose: ${q.hidden})` : ''}`)}</dl></div>`).join('')}` : ''}
<h2>Three openings</h2><ol>${s.hooks.map((h, i) => `<li>${i === s.chosen ? '<b>Chosen.</b> ' : ''}${esc(h.image)}<br>Question: ${esc(h.question)}<br>${esc(h.verdict)}</li>`).join('')}</ol>
${c ? `<h2>Three last gestures</h2><ol>${c.endings.map((h, i) => `<li>${i === c.ending ? `<b>Chosen, from ${sec(c.close)}s.</b> ` : ''}${esc(h.gesture)}<br>${esc(h.verdict)}</li>`).join('')}</ol>` : ''}
${directionOf(s) ? directionHTML(directionOf(s)!, esc) : ''}
<h2>Beats</h2>${s.beats.map((b, i) => `<section class="b"><div>${picture(b, i)}</div><div><h3>${sec(b.from)}-${sec(b.to)} s · ${esc(b.shot)}</h3><p>${b.link === 'opening' ? '' : `<b>${b.link === 'but' ? 'But' : b.link === 'therefore' ? 'Therefore' : 'Meanwhile'}</b> (${esc(b.because)}): `}${esc(b.action)}</p>
${[...(b.says ?? []), ...(b.caption ? [b.caption] : [])].map((l) => `<p class="c">${esc(l)}</p>`).join('')}<dl>${b.play ? row('Wants', b.play.wants) + row('Changes', `${b.play.from} → ${b.play.to}`) + row('We look at', b.play.eye) + row('Why we leave', b.play.cut) : ''}${row('Sound', b.sound)}${row('Viewer knows', b.knows)}${row('Assumes', b.assumes)}${row('Wonders', b.question)}${row('Feels', b.emotion)}${row('Purpose', b.purpose.join(', '))}<dt>Weakness</dt><dd class="w">${esc(b.weakness)}</dd></dl></div></section>`).join('')}
<h2>Story tests</h2><dl>${Object.entries(s.tests).map(([k, v]) => row(k, v)).join('')}</dl></main></html>`;
}

/** Everything that can be judged on paper. */
export function reviewScript(s: Story, requireDirection = false): { duration: number; problems: string[] } {
  const duration = s.beats.at(-1)!.to, text = scriptText(s);
  const d = directionOf(s);
  const notes: string[] = d ? reviewDirection(d, duration) : requireDirection ? ['missing direction: add shots and rough intervals'] : [];
  if (requireDirection && s.struggle && !s.chain && !s.craft?.without?.chain?.trim()) notes.push('chain: a story with an ordeal needs its rule, its threat and the price of each answer (references/intensity.md), or a reason in craft.without.chain');
  return { duration, problems: [...notes, ...reviewStory(s, duration, text), ...reviewText(text, duration).map((m) => `text: ${m}`)] };
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const directed = process.argv[2] === '--directed', id = process.argv[directed ? 3 : 2] ?? '', file = new URL(`../src/episodes/${id}.story.ts`, import.meta.url);
  if (!/^[\w-]+$/.test(id) || !existsSync(file)) { console.error('usage: node scripts/storyboard.ts <episode>   (needs src/episodes/<episode>.story.ts)'); process.exit(1); }
  const s = Object.values(await import(file.href)).find((x): x is Story => !!x && typeof x === 'object' && 'beats' in x && 'hooks' in x);
  if (!s) { console.error(`${id}.story.ts exports no Story`); process.exit(1); }
  const { duration, problems } = reviewScript(s, directed); mkdirSync('out', { recursive: true });
  writeFileSync(`out/${id}-script.html`, storyboard(s, duration, [], problems));
  console.log(`${problems.length ? 'FAIL' : 'PASS'} ${id} on paper: ${duration.toFixed(1)}s, ${s.beats.length} beats`); for (const p of problems) console.log(`  ${p}`);
  console.log(`out/${id}-script.html  (sketches, not renders)`); process.exit(problems.length ? 1 : 0);
}
