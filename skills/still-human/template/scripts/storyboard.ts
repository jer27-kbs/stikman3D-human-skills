// One self-contained page: the script, one picture per beat, and the viewer's mind.
import type { Timing } from '../src/engine/episode.ts';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export function storyboard(ep: Timing, pictures: string[]): string {
  const s = ep.story!, row = (k: string, v: unknown) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`;
  return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(s.title)} - storyboard</title><style>
body{margin:0;background:#080A0D;color:#F5F6FA;font:16px/1.5 Manrope,Segoe UI,sans-serif}main{max-width:1080px;margin:auto;padding:40px 20px}
h1{font-size:44px;margin:0}h2{margin:48px 0 12px;font-size:22px;color:#FFB86B}dl{display:grid;grid-template-columns:150px 1fr;gap:6px 18px;margin:0}dt{color:#9AA5B4}dd{margin:0}
.b{display:grid;grid-template-columns:240px 1fr;gap:26px;padding:26px 0;border-top:1px solid #232B38}.b img{width:240px;border-radius:6px;display:block}
.b h3{margin:0 0 8px;font-size:18px}.c{font-size:21px;margin:10px 0;padding-left:14px;border-left:3px solid #FFB86B}.w{color:#E87575}ol{padding-left:20px}
@media(max-width:640px){.b{grid-template-columns:1fr}dl{grid-template-columns:1fr}dt{margin-top:8px}}</style><main>
<h1>${esc(s.title)}</h1><p>${esc(s.premise)}</p>
<dl>${row('Insight', s.insight)}${row('Goal', s.goal)}${row('Stakes', s.stakes)}${row('Promise', s.promise)}${row('We understand', s.payoff.intellectual)}${row('We feel', s.payoff.emotional)}${s.plant ? row('Planted detail', `${s.plant.at}s: ${s.plant.what}`) : ''}${row('Shared by', s.share)}${row('Colour', s.colour)}${Object.entries(s.acting).map(([k, v]) => row(`Acting: ${k}`, v)).join('')}</dl>
<h2>Three hooks</h2><ol>${s.hooks.map((h, i) => `<li>${i === s.chosen ? '<b>Chosen.</b> ' : ''}${esc(h.image)}<br>Question: ${esc(h.question)}<br>${esc(h.verdict)}</li>`).join('')}</ol>
<h2>Beats</h2>${s.beats.map((b, i) => `<section class="b"><img alt="" src="data:image/jpeg;base64,${pictures[i]}"><div><h3>${b.from}-${b.to} s · ${esc(b.shot)}</h3><p>${b.link === 'opening' ? '' : `<b>${b.link === 'but' ? 'But' : b.link === 'therefore' ? 'Therefore' : 'Meanwhile'}</b> (${esc(b.because)}): `}${esc(b.action)}</p>
${b.caption ? `<p class="c">${esc(b.caption)}</p>` : ''}<dl>${row('Sound', b.sound)}${row('Viewer knows', b.knows)}${row('Assumes', b.assumes)}${row('Wonders', b.question)}${row('Feels', b.emotion)}${row('Purpose', b.purpose.join(', '))}<dt>Weakness</dt><dd class="w">${esc(b.weakness)}</dd></dl></div></section>`).join('')}
<h2>Story tests</h2><dl>${Object.entries(s.tests).map(([k, v]) => row(k, v)).join('')}</dl></main></html>`;
}
