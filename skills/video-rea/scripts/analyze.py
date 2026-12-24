"""Measure a video so it can be reverse engineered: format, cuts, timed contact sheets, on-screen text, speech, sound.

usage: python analyze.py VIDEO OUT_DIR [--every SECONDS] [--start S] [--end S] [--lang fr] [--no-speech]
Writes OUT_DIR/report.json and sheet-01.jpg, sheet-02.jpg ... Nothing leaves the computer.
Speech uses a model already on this machine; --download-model allows fetching the multilingual one (about 500 MB).
"""
import argparse, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument('video'); p.add_argument('out')
p.add_argument('--every', type=float, help='seconds between pictures (default: about 40 pictures for the whole film)')
p.add_argument('--start', type=float, default=0); p.add_argument('--end', type=float)
p.add_argument('--lang'); p.add_argument('--no-speech', action='store_true'); p.add_argument('--download-model', action='store_true')
a = p.parse_args()
try:
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    sys.exit('Needs Pillow and numpy: python -m pip install pillow numpy')
for tool in ('ffmpeg', 'ffprobe'):
    if not shutil.which(tool): sys.exit(f'{tool} is not installed')

src, out = Path(a.video).resolve(), Path(a.out)
if not src.is_file(): sys.exit(f'No such file: {src}')
out.mkdir(parents=True, exist_ok=True)
run = lambda *c: subprocess.run(c, capture_output=True)
info = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(src)).stdout or b'{}')
video = next((s for s in info.get('streams', []) if s['codec_type'] == 'video'), None)
if not video: sys.exit('No picture in this file')
sound = any(s['codec_type'] == 'audio' for s in info['streams'])
length = float(info['format']['duration']); end = min(a.end or length, length); span = end - a.start
if span <= 0: sys.exit(f'Nothing to analyse between {a.start} and {end} (film: {length:.1f} s)')
cut = ['-ss', str(a.start), '-t', str(span), '-i', str(src)]
report = {'file': src.name, 'seconds': round(length, 2), 'analysed': [a.start, round(end, 2)], 'size': f"{video['width']}x{video['height']}", 'fps': video['r_frame_rate']}

# Shots. A hard cut is a strong picture change; long moves and flashes can fool it: confirm on the sheets.
log = run('ffmpeg', '-hide_banner', *cut, '-vf', "scale=180:-2,select='gt(scene,0.06)',metadata=print:key=lavfi.scene_score,showinfo", '-an', '-f', 'null', '-').stderr.decode(errors='replace')
found = [(round(a.start + float(t), 2), float(v)) for t, v in re.findall(r'pts_time:([\d.]+)[\s\S]*?scene_score=([\d.]+)', log)]
cuts = [t for t, v in found if v > .25]
report['possibleCuts'] = [t for t, v in found if v <= .25][:40]  # same colours on both sides, fast camera or flash
report['cuts'] = cuts; report['averageShot'] = round(span / (len(cuts) + 1), 2)

# Pictures with their time, in reading order.
every = a.every or max(0.25, round(span / 40, 2))
with tempfile.TemporaryDirectory() as tmp:
    run('ffmpeg', '-v', 'error', *cut, '-vf', f'fps={1 / every}:round=down:start_time=0,scale=720:-2', '-q:v', '3', f'{tmp}/%05d.jpg')
    files = sorted(Path(tmp).glob('*.jpg'))
    if not files: sys.exit('No picture could be read')
    font = ImageFont.load_default(size=22)
    with Image.open(files[0]) as first: fw, fh = first.size
    wide = fw > fh
    w, cols, rows = (400, 4, 4) if wide else (236, 7, 2); h = round(w * fh / fw)
    sheets = []
    for n in range(0, len(files), cols * rows):
        part = files[n:n + cols * rows]
        sheet = Image.new('RGB', (cols * (w + 4), -(-len(part) // cols) * (h + 30)), '#111'); d = ImageDraw.Draw(sheet)
        for i, f in enumerate(part):
            x, y = i % cols * (w + 4), i // cols * (h + 30)
            with Image.open(f) as im: sheet.paste(im.resize((w, h)), (x, y + 26))
            d.text((x + 6, y), f'{a.start + (n + i) * every:.2f}s', font=font, fill='#ffd24a')
        name = f'sheet-{n // (cols * rows) + 1:02d}.jpg'; sheet.save(out / name, quality=88); sheets.append(name)
    report['sheets'], report['every'] = sheets, every
    # On-screen text: only a help, decorative type is often misread.
    if shutil.which('tesseract'):
        seen = []
        for i in range(0, len(files), max(1, round(0.5 / every))):
            tsv = run('tesseract', str(files[i]), '-', '--psm', '11', 'tsv').stdout.decode(errors='replace').splitlines()[1:]
            words = [c[11] for c in (l.split('\t') for l in tsv) if len(c) > 11 and float(c[10]) > 70 and len(re.sub(r'\W', '', c[11])) > 1]
            line = ' '.join(words); t = round(a.start + i * every, 2)
            if line and (not seen or seen[-1]['text'] != line): seen.append({'at': t, 'text': line})
        report['textGuess'] = seen
    else: report['textGuess'] = 'tesseract is not installed: read the text on the sheets'

if sound:
    raw = np.frombuffer(run('ffmpeg', '-v', 'error', *cut, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-').stdout, np.float32)
    step = 800  # 50 ms
    level = 20 * np.log10(np.sqrt(np.mean(raw[:len(raw) // step * step].reshape(-1, step) ** 2, 1)) + 1e-6)
    report['levelPerSecond'] = [round(float(x)) for x in [level[i:i + 20].mean() for i in range(0, len(level), 20)]]
    base = np.array([np.median(level[max(0, i - 6):i]) if i else level[0] for i in range(len(level))]); jumps, last = [], -9.0
    for i in np.where((level - base > 9) & (level > -38))[0]:
        if i * .05 - last > .25: jumps.append(round(a.start + float(i) * .05, 2))
        last = float(i) * .05
    report['suddenSounds'] = jumps
    lufs = re.findall(r'I:\s+(-?[\d.]+) LUFS', run('ffmpeg', '-hide_banner', *cut, '-vn', '-af', 'ebur128', '-f', 'null', '-').stderr.decode(errors='replace'))
    report['lufs'] = float(lufs[-1]) if lufs else None
    if a.no_speech: report['speech'] = 'skipped'
    else:
        try:
            from faster_whisper import WhisperModel
            wav = out / 'speech.wav'; run('ffmpeg', '-y', '-v', 'error', *cut, '-vn', '-ac', '1', '-ar', '16000', str(wav))
            model = None
            for name, local in ([('small', False)] if a.download_model else [(n, True) for n in ('small', 'medium', 'base', 'small.en', 'base.en')]):
                try: model = WhisperModel(name, device='cpu', compute_type='int8', local_files_only=local); break
                except Exception: continue
            if not model: raise RuntimeError('no speech model on this computer; ask the user, then add --download-model')
            report['speechModel'] = name + (' (English only: another language comes out as nonsense)' if name.endswith('.en') else '')
            segs, meta = model.transcribe(str(wav), language=a.lang, vad_filter=True)
            report['speech'] = [{'from': round(a.start + s.start, 2), 'to': round(a.start + s.end, 2), 'text': s.text.strip(), 'unsure': s.no_speech_prob > .5 or s.avg_logprob < -1} for s in segs]
            report['language'] = meta.language
        except ImportError: report['speech'] = 'not transcribed: faster-whisper is not installed'
        except Exception as e: report['speech'] = f'not transcribed: {e}'
else: report['speech'] = 'the film has no sound'
(out / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding='utf8')
print(json.dumps(report, ensure_ascii=False))
