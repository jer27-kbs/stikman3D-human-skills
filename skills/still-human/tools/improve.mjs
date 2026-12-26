#!/usr/bin/env node
// The only way to change this skill: save, change, test, then keep or go back. Needs Node 22.18+, nothing to install.
//   node tools/improve.mjs note   --by "<agent>" --what "<what was observed, and the correction>"   a lesson for the next films, no code touched
//   node tools/improve.mjs start  --by "<agent>" --why "<the problem, seen on which film>"          saves a copy, reserves the skill
//   node tools/improve.mjs test   [--project <folder with node_modules>]                            can be run as often as needed
//   node tools/improve.mjs finish --what "<what changed>" [--project <folder>]                      runs the tests; keeps the change only if they pass
//   node tools/improve.mjs undo                                                                     puts back the copy made by start
//   node tools/improve.mjs status
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(process.env.STILL_HUMAN_SKILL ?? join(dirname(fileURLToPath(import.meta.url)), '..')), HISTORY = join(ROOT, 'history'), OPEN = join(HISTORY, 'open.json'), KEEP = 8;
/** What is saved and restored. Recordings are only ever added, so their index is enough. */
const PARTS = ['SKILL.md', 'references', 'template', 'tools', 'sounds/library.json'], SKIP = new Set(['node_modules', 'out', '.cache']);
const [cmd, ...rest] = process.argv.slice(2), opt = (k) => { const i = rest.indexOf(`--${k}`); return i < 0 ? undefined : rest[i + 1]; };
const stop = (m) => { console.error(m); process.exit(1); }, day = () => new Date().toISOString().slice(0, 10), read = (f) => readFileSync(f, 'utf8');
const open = () => (existsSync(OPEN) ? JSON.parse(read(OPEN)) : undefined);
const files = (base, p = '') => { const f = join(base, p); if (!existsSync(f)) return []; return statSync(f).isDirectory() ? readdirSync(f).filter((n) => !SKIP.has(n)).flatMap((n) => files(base, join(p, n))) : [p]; };
const all = (base) => PARTS.flatMap((p) => files(base, p.split('/').join(sep)));
/** Agents search folders for files called SKILL.md: a saved one must have another name, or it is offered as a second skill. */
const inCopy = (f) => (f === 'SKILL.md' ? 'SKILL.saved.md' : f), saved = (from) => [...(existsSync(join(from, 'SKILL.saved.md')) ? ['SKILL.md'] : []), ...all(from).filter((f) => f !== 'SKILL.md')];
const save = (to) => { for (const f of all(ROOT)) cpSync(join(ROOT, f), join(to, inCopy(f)), { recursive: true }); };
const changed = (from) => { const a = new Set(saved(from)), b = new Set(all(ROOT)); return [...new Set([...a, ...b])].filter((f) => !a.has(f) || !b.has(f) || !readFileSync(join(from, inCopy(f))).equals(readFileSync(join(ROOT, f)))).map((f) => f.split(sep).join('/')).sort(); };
const run = (args, cwd) => new Promise((done) => { const p = spawn(process.execPath, args, { cwd }); let out = ''; p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d)); p.on('error', (e) => done({ ok: false, out: String(e) })); p.on('close', (c) => done({ ok: c === 0, out })); });
const count = (out) => (out.match(/^PASS /gm) ?? []).length;

function documents() {
  const bad = [], skill = read(join(ROOT, 'SKILL.md')), head = skill.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '', about = head.match(/^description:\s*(.+)$/m)?.[1] ?? '';
  if (!/^name:\s*still-human\s*$/m.test(head)) bad.push('SKILL.md: the header must keep "name: still-human"');
  if (!about || about.length > 1024) bad.push(`SKILL.md: description is ${about.length} characters; several agents refuse more than 1024`);
  if (skill.split('\n').length > 300) bad.push('SKILL.md: more than 300 lines: move details to a file of references/');
  const cited = new Set([...skill.matchAll(/`(?:references\/)?([a-z-]+\.md)`/g)].map((m) => m[1]));
  for (const f of readdirSync(join(ROOT, 'references'))) if (!cited.has(f)) bad.push(`references/${f}: SKILL.md never says when to read it`);
  for (const m of skill.matchAll(/`references\/([\w-]+\.md)`/g)) if (!existsSync(join(ROOT, 'references', m[1]))) bad.push(`SKILL.md mentions references/${m[1]}, which does not exist`);
  if (files(HISTORY).some((f) => f.endsWith('SKILL.md'))) bad.push('history/ holds a file named SKILL.md: agents would take it for a second skill');
  // This skill has a public version: nothing personal may enter it.
  for (const f of all(ROOT)) {
    if (!/\.(md|mjs|ts|tsx|json)$/.test(f) || /package-lock|library\.json/.test(f)) continue;
    const s = read(join(ROOT, f)), hit = s.match(/[\w.+-]+@[\w-]+\.(?:com|fr|net|org|io)\b/) ?? s.match(/(?:[A-Z]:[\\/]Users[\\/]|\/home\/|\/Users\/)[\w.-]+/) ?? s.match(/\b(?:sk-|ghp_|github_pat_|AKIA|xox[bp]-)[\w-]{12,}/);
    if (hit) bad.push(`${f}: personal or secret data (${hit[0].slice(0, 12)}...)`);
  }
  return bad;
}
/** Type check in a temporary copy that borrows the packages of an existing project. */
async function types() {
  const places = [opt('project'), process.cwd(), open()?.project].filter(Boolean).map((p) => resolve(p)), home = places.find((p) => existsSync(join(p, 'node_modules', 'typescript')));
  if (!home) return undefined;
  const tmp = mkdtempSync(join(tmpdir(), 'still-human-')), link = join(tmp, 'node_modules');
  try { for (const f of files(join(ROOT, 'template'))) cpSync(join(ROOT, 'template', f), join(tmp, f)); symlinkSync(join(home, 'node_modules'), link, 'junction'); return await run([join(home, 'node_modules', 'typescript', 'bin', 'tsc'), '--noEmit', '-p', tmp], tmp); }
  finally { try { unlinkSync(link); } catch { /* never created */ } if (!existsSync(link)) rmSync(tmp, { recursive: true, force: true }); } // the link goes first: the packages of the project must not be touched
}
async function tests() {
  const T = join(ROOT, 'template'), bad = documents();
  const [rules, films, ts] = await Promise.all([run(['scripts/regress.ts'], T), run(['scripts/check.ts'], T), types()]);
  if (!rules.ok) bad.push(`npm test\n${rules.out.split('\n').filter((l) => /FAIL|Error|expected/.test(l)).join('\n')}`);
  if (!films.ok) bad.push(`npm run check\n${films.out.trim().split('\n').slice(-15).join('\n')}`);
  if (ts && !ts.ok) bad.push(`types\n${ts.out.trim().split('\n').slice(0, 15).join('\n')}`);
  const n = { rules: count(rules.out), films: count(films.out) }, o = open(), before = o?.count;
  if (before && n.rules < before.rules) bad.push(`npm test had ${before.rules} tests, now ${n.rules}: a test is never removed to make a change pass`);
  if (before && n.films < before.films) bad.push(`${before.films} example films passed, now ${n.films}`);
  const code = o ? changed(join(HISTORY, o.saved)).some((f) => /\.tsx?$/.test(f)) : false;
  if (code && !ts) bad.push('code changed but types were not checked: give --project <a still-human project where npm install was run>');
  return { bad, n, typed: !!ts };
}
const report = (r) => { for (const b of r.bad) console.log(`FAIL ${b}`); console.log(`${r.bad.length ? 'NOT READY' : 'PASS'}: ${r.n.rules} rule tests, ${r.n.films} example films, types ${r.typed ? 'checked' : 'not checked'}`); };

if (cmd === 'note') {
  const by = opt('by'), what = opt('what'); if (!by || !what) stop('note needs --by and --what');
  const f = join(ROOT, 'references', 'lessons.md'), line = `- ${day()} (${by}) ${what.replace(/\s+/g, ' ').trim()}\n`, was = read(f);
  writeFileSync(f, was.trimEnd() + '\n' + line); const bad = documents().filter((b) => b.startsWith(join('references', 'lessons.md')));
  if (bad.length) { writeFileSync(f, was); stop(`not written: ${bad.join('; ')}`); } console.log('lesson added to references/lessons.md');
} else if (cmd === 'start') {
  const by = opt('by'), why = opt('why'), o = open(); if (!by || !why) stop('start needs --by and --why');
  if (o) stop(`already being changed by ${o.by} since ${o.at} (${o.why}). Wait, or ask the user before "undo".`);
  const now = await tests(), folder = new Date().toISOString().replace(/[:.]/g, '-'); if (now.bad.length) console.log(`note: before any change, ${now.bad.length} problem(s) already exist:\n${now.bad.join('\n')}`);
  save(join(HISTORY, folder)); writeFileSync(OPEN, JSON.stringify({ by, why, at: new Date().toISOString(), saved: folder, count: now.n, project: opt('project') && resolve(opt('project')) }, null, 1));
  for (const old of readdirSync(HISTORY).filter((d) => /^\d{4}-/.test(d)).sort().slice(0, -KEEP)) rmSync(join(HISTORY, old), { recursive: true, force: true });
  console.log(`saved in history/${folder}. Change the files, then: test, finish (or undo).`);
} else if (cmd === 'test') { const r = await tests(); report(r); process.exit(r.bad.length ? 1 : 0);
} else if (cmd === 'finish') {
  const o = open(), what = opt('what'); if (!o) stop('nothing was started'); if (!what) stop('finish needs --what');
  const list = changed(join(HISTORY, o.saved)); if (!list.length) stop('no file changed: use undo to release the skill');
  const r = await tests(); report(r); if (r.bad.length) stop('The change is not accepted yet: correct it, or undo.');
  const log = join(ROOT, 'CHANGELOG.md'), text = existsSync(log) ? read(log) : '# Changes to this skill\n\nNewest first. Written by `tools/improve.mjs finish`.\n', cut = text.indexOf('\n## '), entry = `\n## ${day()}, ${o.by}\n- Problem: ${o.why}\n- Change: ${what}\n- Files: ${list.join(', ')}\n- Tests: ${r.n.rules} rules, ${r.n.films} films, types ${r.typed ? 'checked' : 'unchanged'}. Copy before: history/${o.saved}\n`;
  writeFileSync(log, cut < 0 ? text.trimEnd() + '\n' + entry : text.slice(0, cut) + entry + text.slice(cut)); rmSync(OPEN);
  console.log(`kept: ${list.length} file(s) changed, written in CHANGELOG.md`);
} else if (cmd === 'undo') {
  const o = open(); if (!o) stop('nothing was started'); const from = join(HISTORY, o.saved), list = changed(from), aside = join(HISTORY, `undone-${o.saved}`);
  for (const f of list) { const here = join(ROOT, f), was = join(from, inCopy(f)); if (existsSync(here)) { mkdirSync(dirname(join(aside, f)), { recursive: true }); renameSync(here, join(aside, inCopy(f))); } if (existsSync(was)) cpSync(was, here); }
  rmSync(OPEN); console.log(`${list.length} file(s) put back. What was tried is kept in history/${relative(HISTORY, aside)}`);
} else { const o = open(); console.log(o ? `being changed by ${o.by} since ${o.at}: ${o.why}\nchanged so far: ${changed(join(HISTORY, o.saved)).join(', ') || 'nothing'}` : 'free: nobody is changing this skill'); if (cmd && cmd !== 'status') process.exit(1); }
