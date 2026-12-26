// node scripts/audio.ts <episode>   -> out/<ep>.wav, out/<ep>-stems/*.wav, out/<ep>-audio.json, out/<ep>-credits.txt
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { interleave, SR } from '../src/engine/audio/library.ts';
import { mix, rms } from '../src/engine/audio/mixer.ts';
import { TRACKS } from '../src/engine/audio/scene.ts';
import { reviewSilences } from '../src/engine/audio/silence.ts';
import { FPS } from '../src/engine/episode.ts';
import { timings } from '../src/episodes/index.ts';

const id = process.argv[2], ep = timings[id];
if (!ep) { console.error(`usage: node scripts/audio.ts <${Object.keys(timings).join('|')}>`); process.exit(1); }
const ff = (args: string[], input?: Buffer) => { const r = spawnSync('ffmpeg', ['-y', '-hide_banner', ...args], { input, maxBuffer: 1 << 28 }); if (r.status !== 0) { console.error(String(r.stderr ?? 'ffmpeg not found').slice(-2000)); process.exit(1); } return String(r.stderr); };
const raw = ['-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-'];

const { stems, placed, hits, used } = mix(ep), dir = `out/${id}-stems`;
mkdirSync(dir, { recursive: true });
const N = stems.foley[0].length, sum: [Float32Array, Float32Array] = [new Float32Array(N), new Float32Array(N)];
const levels: Record<string, number | null> = {};
for (const k of TRACKS) {
  const s = stems[k], l = rms(s); levels[k] = l < -150 ? null : +l.toFixed(1);
  if (levels[k] === null) continue;
  ff([...raw, '-c:a', 'pcm_s24le', `${dir}/${k}.wav`], interleave(s));
  for (const c of [0, 1]) for (let i = 0; i < N; i++) sum[c][i] += s[c][i];
}
const quiet = reviewSilences(sum, ep.story?.craft?.silences ?? [], placed, SR);
// Master: rumble off, light glue, then one constant gain to -16 LUFS so the dynamics stay natural, with a safety ceiling.
const glue = 'highpass=f=28,acompressor=threshold=-20dB:ratio=1.6:attack=25:release=250:knee=6', all = interleave(sum);
const measured = ff([...raw, '-af', `${glue},ebur128=peak=true`, '-f', 'null', '-'], all), summary = measured.slice(measured.lastIndexOf('Summary:')), I = Number(summary.match(/I:\s+(-?[\d.]+)/)![1]), top = Number(summary.match(/Peak:\s+(-?[\d.]+)/)![1]);
// Crushing footsteps to gain loudness makes them sound fake: trim peaks by 7 dB at most, and accept a quieter film.
const CEILING = -2.5, wanted = -16 - I, gain = Math.min(wanted, CEILING + 7 - top), trim = Math.max(0, top + gain - CEILING);
ff([...raw, '-af', `${glue},volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=0.75:attack=4:release=80:level=false,aresample=${SR}`, '-c:a', 'pcm_s16le', `out/${id}.wav`], all);

// Sync: does the energy in the stem really rise where the animation says so? (5 ms resolution)
const sync = placed.filter((p) => p.cause.endsWith('lands')).filter((p, i, a) => i === 0 || a[i - 1].at !== p.at).map((p) => {
  const e = (t: number) => { const a = Math.max(0, Math.round(t * SR)); return amp2(a, Math.min(N, a + 240)); }, before = e(p.at - 0.03);
  // A step is heel then toe, and the toe can be the louder one: time the first clear rise, not the loudest moment.
  let v = 0; for (let t = p.at - 0.03; t < p.at + 0.07; t += 0.0025) v = Math.max(v, e(t));
  let on = p.at - 0.03; while (on < p.at + 0.07 && e(on) < before + (v - before) * 0.4) on += 0.0025;
  return { at: p.at, soundMs: +((on - p.at) * 1000).toFixed(1), frames: +((on - p.at) * FPS).toFixed(2) };
});
function amp2(a: number, b: number) { let s = 0; for (let i = a; i < b; i++) s += stems.foley[0][i] ** 2 + stems.foley[1][i] ** 2; return Math.sqrt(s / (b - a || 1)); }
writeFileSync(`out/${id}-audio.json`, JSON.stringify({ stemsRmsDb: levels, detected: hits.length, sync, worstSyncFrames: Math.max(0, ...sync.map((s) => Math.abs(s.frames))), silences: quiet, generatedSounds: used.filter((s) => s.origin === 'generated').map((s) => s.id), placed }, null, 1));
const line = (s: (typeof used)[number]) => `"${s.title}" by ${s.author} - ${s.source} - ${s.license}`, need = used.filter((s) => s.attribution);
writeFileSync(`out/${id}-credits.txt`, `${ep.audio.score ? `Music: "${ep.audio.score.title}", supplied by the user. Its rights were not checked: make sure you may publish it.\n\n` : ''}${need.length ? `REQUIRED in the video description:\n${need.map(line).join('\n')}\n\n` : 'No attribution required.\n\n'}All sounds used:\n${used.map(line).join('\n')}\n`);
console.log(`peaks trimmed by ${trim.toFixed(1)} dB${gain < wanted ? `; film left about ${(wanted - gain).toFixed(1)} dB under -16 LUFS to keep impacts natural` : ''}\nout/${id}.wav: ${hits.length} events found in the animation, ${placed.length} sounds placed, ${used.length} recordings\nstems (dB RMS): ${JSON.stringify(levels)}\nworst step sync: ${Math.max(0, ...sync.map((s) => Math.abs(s.frames)))} frame\n${need.length ? `ATTRIBUTION REQUIRED: see out/${id}-credits.txt` : 'no attribution required'}`);
for (const q of quiet) console.log(q.problem ? `LOOK ${q.problem}` : `ok   silence at ${q.at.toFixed(1)}s: ${q.drop} dB quieter than just before`);
