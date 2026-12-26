// Where does the eye go? Colour, grey and phone-size pictures of a film, with the intended focal point measured.
//   node scripts/look.ts <episode> [film.mp4]     default film: the newest of out/<ep>-final|preview|animatic.mp4
// Writes out/<ep>-look.jpg (for each beat: colour, grey, phone size) and out/<ep>-look.json. Judges a RENDER, not a storyboard.
import { spawnSync } from 'node:child_process';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { FPS, type Timing } from '../src/engine/episode.ts';
import { lab } from '../src/engine/palette.ts';
import { project } from '../src/engine/type/cues.ts';

/** Phone glance: everything is measured on a picture this small. */
export const W = 90, H = 160;
export type Look = { /** Lightness step between the focal point and what surrounds it, 0..100 (survives in grey). */ grey: number; /** Same with colour included. */ colour: number; /** Strongest other spot in the frame compared with the focal point: above 1 it pulls harder. */ rival: number; at: [number, number] };

/** rgb: W*H*3 bytes. x, y: focal point, 0..1. */
export function measure(rgb: Uint8Array, x: number, y: number): Look {
  const n = W * H, L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) [L[i], A[i], B[i]] = lab([rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]]);
  // Difference between a small disc and the ring around it, anywhere in the picture.
  const step = (cx: number, cy: number): [number, number] => {
    const s = [0, 0, 0, 0], r = [0, 0, 0, 0];
    for (let j = Math.max(0, cy - 14); j <= Math.min(H - 1, cy + 14); j++) for (let i = Math.max(0, cx - 14); i <= Math.min(W - 1, cx + 14); i++) {
      const d = Math.hypot(i - cx, j - cy), to = d <= 5 ? s : d >= 8 && d <= 14 ? r : null, k = j * W + i;
      if (to) { to[0] += L[k]; to[1] += A[k]; to[2] += B[k]; to[3]++; }
    }
    const v = [0, 1, 2].map((q) => s[q] / (s[3] || 1) - r[q] / (r[3] || 1));
    return [Math.abs(v[0]), Math.hypot(...v)];
  };
  const best = (cx: number, cy: number, reach: number, side: (i: number, j: number) => boolean) => { let g = 0, c = 0, p: [number, number] = [cx, cy];
    for (let j = Math.max(6, cy - reach); j <= Math.min(H - 7, cy + reach); j += 2) for (let i = Math.max(6, cx - reach); i <= Math.min(W - 7, cx + reach); i += 2) if (side(i, j)) { const [a, b] = step(i, j); if (a > g) g = a; if (b > c) { c = b; p = [i, j]; } } return { g, c, p }; };
  const fx = Math.round(x * W), fy = Math.round(y * H), here = best(fx, fy, 6, () => true), else_ = best(W / 2, H / 2, H, (i, j) => Math.hypot(i - fx, j - fy) > 24);
  return { grey: here.g, colour: here.c, rival: else_.c / Math.max(1, here.c), at: [else_.p[0] / W, else_.p[1] / H] };
}
/** Beyond these a phone viewer has to search. Chosen by comparing the sheets of two finished films with these numbers (see references/quality-control.md): a guide, not a standard. */
export const LIMIT = { grey: 12, colour: 16, rival: 2 };
export const verdict = (m: Look) => [m.grey < LIMIT.grey && `lost in grey (${m.grey.toFixed(0)}, ${LIMIT.grey} at least): light the subject or darken what is behind it`, m.colour < LIMIT.colour && `melts into the background (${m.colour.toFixed(0)}, ${LIMIT.colour} at least)`, m.rival > LIMIT.rival && `something at ${m.at.map((v) => `${Math.round(v * 100)}%`).join(' x ')} pulls ${m.rival.toFixed(1)} times harder`].filter(Boolean) as string[];

export const frame = (film: string, t: number, w: number, h: number) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', t.toFixed(3), '-i', film, '-frames:v', '1', '-vf', `scale=${w}:${h}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 26 }); if (r.status !== 0 || r.stdout.length < w * h * 3) throw new Error(`no picture at ${t}s in ${film}\n${r.stderr}`); return new Uint8Array(r.stdout); };

async function main() {
  const { timings } = await import('../src/episodes/index.ts');
  const [id, given] = process.argv.slice(2), ep: Timing | undefined = timings[id];
  if (!ep?.view || !ep.focus) { console.error(`usage: node scripts/look.ts <${Object.keys(timings).join('|')}> [film.mp4]   (the episode needs "view" and "focus")`); process.exit(1); }
  const film = given ?? ['final', 'preview', 'animatic'].map((m) => `out/${id}-${m}.mp4`).filter((f) => existsSync(f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  if (!film) { console.error('nothing rendered yet: npm run render <episode> animatic'); process.exit(1); }
  const times = [...new Set([0, ...(ep.story?.beats.map((b) => b.still ?? (b.from + b.to) / 2) ?? ep.keyMoments)])].filter((t) => t < ep.duration - 1 / FPS);
  const w = 216, h = 384, cols = Math.min(8, times.length), rows = Math.ceil(times.length / cols), cell = 2 * h + H + 12, sheet = new Uint8Array(cols * (w + 6) * rows * cell * 3), SW = cols * (w + 6), out: object[] = [];
  let bad = 0;
  for (const [n, t] of times.entries()) {
    const big = frame(film, t, w, h), small = frame(film, t, W, H), p = project(ep.focus(t), ep.view(t)), x = p.x / 1080, y = p.y / 1920, m = measure(small, x, y), v = verdict(m); if (v.length) bad++;
    out.push({ t, ...m, problems: v }); console.log(`${v.length ? 'LOOK' : 'ok  '} ${t.toFixed(2).padStart(6)}s  grey ${m.grey.toFixed(0).padStart(2)}  colour ${m.colour.toFixed(0).padStart(2)}  rival ${m.rival.toFixed(1)}  ${v.join('; ')}`);
    const ox = (n % cols) * (w + 6), oy = Math.floor(n / cols) * cell;
    const put = (i: number, j: number, c: number[]) => { const k = (j * SW + i) * 3; sheet[k] = c[0]; sheet[k + 1] = c[1]; sheet[k + 2] = c[2]; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 3, c = [big[k], big[k + 1], big[k + 2]], g = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; put(ox + i, oy + j, c); put(ox + i, oy + h + j, [g, g, g]); }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 3; put(ox + i, oy + 2 * h + j, [small[k], small[k + 1], small[k + 2]]); }
    const ring = (u: number, q: number, r: number, c: number[]) => { for (let a = 0; a < 400; a++) for (const d of [0, 1]) { const i = Math.round(u * w + Math.cos(a) * (r + d)), j = Math.round(q * h + Math.sin(a) * (r + d)); if (i >= 0 && j >= 0 && i < w && j < h) put(ox + i, oy + h + j, c); } };
    ring(x, y, 16, [80, 230, 120]); if (m.rival > LIMIT.rival) ring(m.at[0], m.at[1], 12, [255, 80, 80]);
  }
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${SW}x${rows * cell}`, '-i', '-', '-frames:v', '1', '-q:v', '3', `out/${id}-look.jpg`], { input: sheet }); if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
  writeFileSync(`out/${id}-look.json`, JSON.stringify({ film, limits: LIMIT, moments: out }, null, 1));
  console.log(`${bad} of ${times.length} moments to look at. out/${id}-look.jpg: colour, grey (green = where the eye should go, red = what pulls harder), phone size. Measured on ${film}. A hint, not a judge: open the sheet.`);
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
