import { directionOf, passes, frame, reviewWindows, type Windows } from './direction.ts';
// node scripts/render.ts <episode> board|animatic|keys|preview|final
//   board    storyboard: one picture per beat + the script -> out/<ep>-storyboard.html
//   animatic 378x672 with the real sound                    -> out/<ep>-animatic.mp4
//   keys     contact sheet of the episode's keyMoments   -> out/<ep>-keys.jpg
//   preview  540x960 film with sound + motion sheet      -> out/<ep>-preview.mp4, -motion.jpg
//   final    1080x1920 CRF 18 + technical QA             -> out/<ep>-final.mp4, -qa.json
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { FPS } from '../src/engine/episode.ts';
import { timings } from '../src/episodes/index.ts';

const [id, mode] = process.argv.slice(2), ep = timings[id];
if (!ep || !['rough', 'board', 'animatic', 'keys', 'preview', 'final'].includes(mode)) { console.error(`usage: node scripts/render.ts <${Object.keys(timings).join('|')}> <rough|board|animatic|keys|preview|final>`); process.exit(1); }
const run = (cmd: string, args: string[]) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) { console.error(`${cmd} ${args.join(' ')}\n${(r.stdout ?? '').slice(-3000)}\n${(r.stderr ?? r.error?.message ?? '').slice(-3000)}`); process.exit(1); }
  return r.stdout + r.stderr;
};
const remotion = (...a: string[]) => run(process.execPath, ['node_modules/@remotion/cli/remotion-cli.js', ...a]);
const started = Date.now();
mkdirSync('out', { recursive: true });

if (mode === 'board' && !ep.story) { console.error(`${id} has no beat sheet: add <id>.story.ts first`); process.exit(1); }
if (mode === 'rough') {
  // Use absolute scene frames for each excerpt so motion and edit timing stay intact.
  const args = process.argv.slice(4), audio = args.at(-1) === 'sound';
  if (audio) args.pop();
  const t = args.map(Number);
  const windows: Windows | undefined = args.length === 6
    ? { opening: [t[0],t[1]], action: [t[2],t[3]], climax: [t[4],t[5]] }
    : !args.length && ep.story ? directionOf(ep.story)?.rough : undefined;
  if (!windows) throw Error('Give direction.rough or six times in seconds: opening from/to, action from/to, climax from/to. Append sound for audio.');
  const problems = reviewWindows(windows, ep.duration);
  if (problems.length) throw Error(problems.join('\n'));
  if (audio) run(process.execPath, ['scripts/audio.ts', id]);
  for (const key of passes) {
    const [start,end] = windows[key].map(frame);
    const base = `out/${id}-rough-${key}`, tmp = `${base}-raw.mp4`;
    remotion('render', 'src/index.ts', id, tmp, '--codec=h264', '--muted', '--scale=0.35', '--crf=26', `--frames=${start}-${end-1}`);
    const ff = ['-y','-loglevel','error','-i',tmp];
    run('ffmpeg', [...ff, ...(audio ? ['-ss',String(start/FPS),'-i',`out/${id}.wav`,'-map','0:v','-map','1:a','-c:a','aac','-t',String((end-start)/FPS)] : ['-an']), '-c:v','copy',base+'.mp4']);
    run('ffmpeg', [...ff,'-an','-vf',`setpts=2*(PTS-STARTPTS),fps=${FPS}`,'-c:v','libx264','-crf','20',base+'-slow.mp4']);
    rmSync(tmp);
    console.log(`${base}.mp4 (${start/FPS}–${end/FPS} s, ${audio ? 'sound' : 'muted'}) and ${base}-slow.mp4 (silent half speed)`);
  }
} else if (mode === 'keys' || mode === 'board') {
  const moments = mode === 'board' ? ep.story!.beats.map((b) => b.still ?? (b.from + b.to) / 2) : ep.keyMoments;
  const frames = moments.map((t) => Math.min(Math.round(t * FPS), Math.round(ep.duration * FPS) - 1));
  const dir = `out/${id}-${mode}`;
  rmSync(dir, { recursive: true, force: true });
  // One browser session for all frames is much faster than one `remotion still` each.
  const bundle = `out/bundle-${id}`;
  remotion('bundle', 'src/index.ts', `--out-dir=${bundle}`);
  const { selectComposition, renderStill, openBrowser } = await import('@remotion/renderer');
  const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
  const composition = await selectComposition({ serveUrl: bundle, id, puppeteerInstance: browser });
  mkdirSync(dir, { recursive: true });
  for (const [i, frame] of frames.entries())
    await renderStill({ serveUrl: bundle, composition, frame, scale: mode === 'board' ? 0.35 : 0.5, imageFormat: 'jpeg', output: `${dir}/${String(i).padStart(2, '0')}.jpg`, logLevel: 'error', puppeteerInstance: browser });
  await browser.close({ silent: true });
  const cols = Math.min(5, frames.length);
  run('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/%02d.jpg`, '-vf', `scale=360:-2,tile=${cols}x${Math.ceil(frames.length / cols)}:padding=6`, '-frames:v', '1', `out/${id}-${mode}.jpg`]);
  rmSync(bundle, { recursive: true, force: true });
  console.log(`out/${id}-${mode}.jpg  (left to right: ${moments.join(', ')} s; single frames in ${dir}/)`);
  if (mode === 'board') {
    const { storyboard } = await import('./storyboard.ts');
    writeFileSync(`out/${id}-storyboard.html`, storyboard(ep.story!, ep.duration, frames.map((_, i) => readFileSync(`${dir}/${String(i).padStart(2, '0')}.jpg`).toString('base64'))));
    console.log(`out/${id}-storyboard.html`);
  }
} else {
  run(process.execPath, ['scripts/audio.ts', id]);
  const silent = `out/${id}-silent.mp4`, out = `out/${id}-${mode}.mp4`;
  remotion('render', 'src/index.ts', id, silent, '--codec=h264', '--muted', ...(mode === 'animatic' ? ['--scale=0.35', '--crf=26'] : mode === 'preview' ? ['--scale=0.5', '--crf=23'] : ['--crf=18']));
  run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', `out/${id}.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out]);
  rmSync(silent);
  if (mode !== 'final') {
    // One wide sheet for the whole film: 4 pictures per second up to 12 s, 2 beyond.
    const rate = ep.duration > 12 ? 2 : 4, n = Math.ceil(ep.duration * rate);
    run('ffmpeg', ['-y', '-loglevel', 'error', '-i', out, '-vf', `fps=${rate},scale=170:-2,tile=10x${Math.ceil(n / 10)}:padding=4`, '-frames:v', '1', `out/${id}-motion.jpg`]);
    console.log(`out/${id}-motion.jpg  (${rate} pictures per second)`);
  }
  const probe = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', out], { encoding: 'utf8' }).stdout);
  const v = probe.streams.find((s: any) => s.codec_type === 'video'), a = probe.streams.find((s: any) => s.codec_type === 'audio');
  const scan = run('ffmpeg', ['-hide_banner', '-i', out, '-vf', 'blackdetect=d=0.1:pix_th=0.03,freezedetect=n=-65dB:d=0.7', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const sum = scan.slice(scan.lastIndexOf('Summary:')), num = (re: RegExp) => Number(sum.match(re)?.[1]);
  const quiet: { problem?: string }[] = JSON.parse(readFileSync(`out/${id}-audio.json`, 'utf8')).silences ?? [];
  const qa = {
    file: out, size: `${v.width}x${v.height}`, fps: v.r_frame_rate, codec: v.codec_name, pixFmt: v.pix_fmt, seconds: Number(probe.format.duration), expectedSeconds: ep.duration,
    audio: a?.codec_name ?? null, lufs: num(/I:\s+(-?[\d.]+) LUFS/), truePeakDb: num(/Peak:\s+(-?[\d.]+) dBFS/),
    silences: quiet.length ? quiet.flatMap((q) => q.problem ?? []) : 'none planned',
    black: scan.match(/black_start:[^\n]*/g) ?? [], frozen: scan.match(/freeze_(start|duration): [\d.]+/g) ?? [], megabytes: +(probe.format.size / 1e6).toFixed(2), renderSeconds: Math.round((Date.now() - started) / 1000),
  };
  writeFileSync(`out/${id}-${mode}-qa.json`, JSON.stringify(qa, null, 2));
  console.log(JSON.stringify(qa, null, 2));
}
