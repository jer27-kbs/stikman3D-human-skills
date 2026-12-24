// The shared sound library: real recordings with their source and licence.
//   node scripts/sounds.ts list [words]                 what is already here
//   node scripts/sounds.ts search <words> [--by]        library, then FSD50K (Freesound recordings), then Freesound if a key is set
//   node scripts/sounds.ts add fsd:<id>|freesound:<id> --as <kind> [--material m] [--type hit|bed|tone] [--from s --to s] [--tags a,b]
//   node scripts/sounds.ts import <file> --as <kind> --source <url> --license "CC0 1.0" --author <name> [...same options]
//   node scripts/sounds.ts generate "<prompt>" --as <kind> [--seconds n]     last resort: ElevenLabs, needs ELEVENLABS_API_KEY
//   node scripts/sounds.ts credits [id...]              attribution text
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { analyse, decode, DIR, encodeFlac, load, save, type Sound } from '../src/engine/audio/library.ts';

const argv = process.argv.slice(2), cmd = argv.shift(), opt: Record<string, string> = {}, rest: string[] = [];
while (argv.length) { const a = argv.shift()!; if (a.startsWith('--')) opt[a.slice(2)] = argv[0] && !argv[0].startsWith('--') ? argv.shift()! : 'true'; else rest.push(a); }
const die = (m: string): never => { console.error(m); process.exit(1); };
const HF = 'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main';
type Meta = { split: string; title: string; description: string; tags: string[]; license: string; uploader: string };

/** Only licences that allow commercial, monetised use of an edited film. */
const licence = (url: string): { name: string; url: string; attribution: boolean } | null =>
  /publicdomain\/zero|CC0|Creative Commons 0/i.test(url) ? { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', attribution: false }
  : /licenses\/by\/(\d\.\d)/i.test(url) ? { name: `CC BY ${url.match(/by\/(\d\.\d)/i)![1]}`, url, attribution: true }
  : /^CC BY \d\.\d$/i.test(url) ? { name: url.toUpperCase(), url: `https://creativecommons.org/licenses/by/${url.slice(6)}/`, attribution: true } : null;

const get = async (url: string, headers: Record<string, string> = {}) => {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(100_000) });
  if (!r.ok) die(`${r.status} ${r.statusText} from ${new URL(url).host}`);
  return r;
};
async function index(): Promise<Record<string, Meta>> {
  const f = join(DIR, '.cache', 'fsd50k.json');
  if (!existsSync(f)) {
    mkdirSync(join(DIR, '.cache'), { recursive: true });
    const all: Record<string, Meta> = {};
    await Promise.all(['dev', 'eval'].map(async (split) => {
      for (const [id, v] of Object.entries(await (await get(`${HF}/metadata/${split}_clips_info_FSD50K.json`)).json() as Record<string, any>))
        if (licence(v.license)) all[id] = { split, title: v.title, tags: v.tags, license: v.license, uploader: v.uploader, description: v.description.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').slice(0, 220) };
    }));
    writeFileSync(f, JSON.stringify(all));
  }
  return JSON.parse(readFileSync(f, 'utf8'));
}
const has = (text: string) => rest.join(' ').toLowerCase().split(/\s+/).every((w) => text.toLowerCase().includes(w));
const line = (s: Sound) => `${s.id.padEnd(26)} ${s.kind}${s.material ? `/${s.material}` : ''} ${s.type} ${s.takes.length} take(s) ${s.seconds.toFixed(1)}s ${s.origin} | ${s.license} | ${s.title} by ${s.author}`;

/** Converts to 48 kHz FLAC, finds the usable takes and measures them, then records where it came from. */
function store(tmp: string, base: Pick<Sound, 'title' | 'author' | 'source' | 'license' | 'licenseUrl' | 'attribution' | 'origin'>, key: string) {
  const kind = opt.as ?? die('missing --as <kind>'), type = (opt.type ?? 'hit') as Sound['type'];
  if (!['hit', 'bed', 'tone'].includes(type)) die('--type must be hit, bed or tone');
  const id = `${kind}-${opt.material ? `${opt.material}-` : ''}${key}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  let ch = decode(tmp);
  if (opt.from || opt.to) ch = ch.map((c) => c.slice(Math.round(Number(opt.from ?? 0) * 48000), opt.to ? Math.round(Number(opt.to) * 48000) : undefined));
  const s: Sound = { id, kind, material: opt.material, type, tags: (opt.tags ?? '').split(',').filter(Boolean), file: `${id}.flac`, ...base, added: new Date().toISOString().slice(0, 10), ...analyse(ch, type) };
  if (!s.takes.length) die(`${id}: no usable take found. Listen to the file, then set --from/--to or --type bed.`);
  encodeFlac(ch, join(DIR, s.file));
  save([...load().filter((x) => x.id !== id), s]);
  console.log(`added ${line(s)}`);
}
async function download(url: string, name: string, headers = {}) {
  const f = join(DIR, '.cache', name);
  mkdirSync(join(DIR, '.cache'), { recursive: true });
  if (!existsSync(f) || !statSync(f).size) { writeFileSync(`${f}.part`, Buffer.from(await (await get(url, headers)).arrayBuffer())); renameSync(`${f}.part`, f); }
  return f;
}
const FS = process.env.FREESOUND_API_KEY;

if (cmd === 'list') load().filter((s) => has(JSON.stringify(s))).forEach((s) => console.log(line(s)));
else if (cmd === 'search') {
  const mine = load().filter((s) => has(JSON.stringify(s)));
  console.log(`LIBRARY (${mine.length})`); mine.forEach((s) => console.log('  ' + line(s)));
  const hits = Object.entries(await index()).filter(([, v]) => (opt.by || /zero/.test(v.license)) && has(`${v.title} ${v.tags.join(' ')} ${v.description}`));
  console.log(`FSD50K (${hits.length}${opt.by ? '' : ', CC0 only; --by adds attribution licences'})`);
  hits.slice(0, 40).forEach(([id, v]) => console.log(`  fsd:${id} ${licence(v.license)!.name} | ${v.title} | ${v.description.slice(0, 110)}`));
  if (FS) {
    const q = new URLSearchParams({ query: rest.join(' '), filter: `license:(${opt.by ? '"Creative Commons 0" OR "Attribution"' : '"Creative Commons 0"'})`, fields: 'id,name,username,license,duration,avg_rating', page_size: '20', sort: 'rating_desc' });
    const r: any = await (await get(`https://freesound.org/apiv2/search/text/?${q}`, { Authorization: `Token ${FS}` })).json();
    console.log(`FREESOUND (${r.count})`); r.results.forEach((x: any) => console.log(`  freesound:${x.id} ${x.duration.toFixed(1)}s ${x.avg_rating.toFixed(1)}/5 | ${x.name} by ${x.username}`));
  } else console.log('FREESOUND skipped: set FREESOUND_API_KEY (free, https://freesound.org/apiv2/apply)');
} else if (cmd === 'add') {
  for (const ref of rest) {
    const [from, id] = ref.split(':');
    if (from === 'fsd') {
      const m = (await index())[id] ?? die(`fsd:${id} is unknown or not licensed for commercial use`), l = licence(m.license)!;
      const f = await download(`${HF}/clips/${m.split}/${id}.wav`, `fsd-${id}.wav`);
      store(f, { title: m.title.trim(), author: m.uploader, source: `https://freesound.org/s/${id}/`, license: l.name, licenseUrl: l.url, attribution: l.attribution, origin: 'recorded' }, id); rmSync(f);
    } else if (from === 'freesound') {
      if (!FS) die('FREESOUND_API_KEY is not set');
      const m: any = await (await get(`https://freesound.org/apiv2/sounds/${id}/?fields=id,name,username,license,previews,url`, { Authorization: `Token ${FS}` })).json();
      const l = licence(m.license) ?? die(`licence not usable commercially: ${m.license}`);
      const f = await download(m.previews['preview-hq-ogg'], `freesound-${id}.ogg`);
      store(f, { title: m.name, author: m.username, source: m.url, license: l.name, licenseUrl: l.url, attribution: l.attribution, origin: 'recorded' }, id); rmSync(f);
    } else die('use fsd:<id> or freesound:<id>');
  }
} else if (cmd === 'import') {
  const l = licence(opt.license ?? '');
  if (!opt.source || !opt.author || !opt.license) die('import needs --source, --license and --author: an asset without provenance cannot be used');
  // Films are monetised and sounds are edited: no NC, ND, SA, sampling+, personal or editorial-only terms.
  if (/\b(nc|nd|sa)\b|non.?commercial|no.?deriv|share.?alike|sampling|personal|editorial|unknown/i.test(opt.license)) die(`"${opt.license}" does not allow this use: choose another recording`);
  store(rest[0], { title: opt.title ?? rest[0].split(/[\\/]/).pop()!, author: opt.author, source: opt.source, license: l?.name ?? opt.license, licenseUrl: l?.url ?? opt['license-url'] ?? opt.source, attribution: l ? l.attribution : opt['no-attribution'] !== 'true', origin: 'recorded' }, opt.name ?? String(Date.now()).slice(-8));
} else if (cmd === 'generate') {
  const key = process.env.ELEVENLABS_API_KEY ?? die('ELEVENLABS_API_KEY is not set. See the official skill: https://github.com/elevenlabs/skills/tree/main/sound-effects');
  const text = rest.join(' '), body = { text, model_id: 'eleven_text_to_sound_v3', duration_seconds: opt.seconds ? Number(opt.seconds) : null, prompt_influence: 0.5, loop: opt.type === 'bed' };
  const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192', { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) die(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  mkdirSync(join(DIR, '.cache'), { recursive: true });
  const f = join(DIR, '.cache', 'generated.mp3'); writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  store(f, { title: text, author: 'ElevenLabs', source: 'https://elevenlabs.io/sound-effects', license: 'ElevenLabs terms (commercial use needs a paid plan)', licenseUrl: 'https://elevenlabs.io/terms-of-use', attribution: false, origin: 'generated' }, opt.name ?? String(Date.now()).slice(-8)); rmSync(f);
} else if (cmd === 'rescan') { // re-measure the takes of the stored files
  save(load().map((s) => ({ ...s, ...analyse(decode(join(DIR, s.file)), s.type) })));
} else if (cmd === 'credits') {
  for (const s of load().filter((x) => !rest.length || rest.includes(x.id))) console.log(`${s.attribution ? 'REQUIRED' : 'courtesy'}  "${s.title}" by ${s.author}, ${s.source}, ${s.license}`);
} else die('commands: list, search, add, import, generate, rescan, credits');
