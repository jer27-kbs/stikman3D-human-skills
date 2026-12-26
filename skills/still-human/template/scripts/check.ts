import { directionOf, reviewDirection } from './direction.ts';
// Physical checks on every frame, without rendering: node scripts/check.ts [episode...]
import { FPS } from '../src/engine/episode.ts';
import { BODY, len, solve, sub, toWorld } from '../src/engine/rig.ts';
import type { V3 } from '../src/engine/ease.ts';
import { choose } from '../src/engine/audio/mixer.ts';
import { faceGap, looksAngry, MOODS } from '../src/engine/face.ts';
import { reviewCamera } from '../src/engine/camera.ts';
import { reviewStory } from '../src/engine/story.ts';
import { reviewWind } from '../src/engine/wind.ts';
import { project, reviewText } from '../src/engine/type/cues.ts';
import { timings } from '../src/episodes/index.ts';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(timings);
let failed = false;
for (const id of ids) {
  const e = timings[id];
  if (!e) { console.error(`unknown episode "${id}". Known: ${Object.keys(timings).join(', ')}`); process.exit(1); }
  const worst = new Map<string, { v: number; t: number; n: number }>();
  const note = (k: string, v: number, t: number) => { const w = worst.get(k); worst.set(k, { v: Math.max(v, w?.v ?? 0), t: !w || v > w.v ? t : w.t, n: (w?.n ?? 0) + 1 }); };
  const gaze: Record<string, number[]> = {}, prev: Record<string, Record<string, V3>> = {}, vel: Record<string, Record<string, V3>> = {};
  for (let f = 0; f < e.duration * FPS; f++) {
    const t = f / FPS;
    if (e.cuts?.some((c) => Math.round(c * FPS) === f)) for (const k of Object.keys(prev)) { delete prev[k]; delete vel[k]; delete gaze[k]; } // time may be skipped at a cut
    for (const [name, a] of Object.entries(e.actors(t))) {
      const s = solve(a.pose), look = [a.yaw + a.pose.headYaw, a.pose.headPitch, a.pose.headRoll], was = gaze[name];
      if (was) { const d = Math.max(...look.map((v, i) => Math.abs(Math.atan2(Math.sin(v - was[i]), Math.cos(v - was[i]))))); if (d > 0.25) note(`${name}: head snaps (rad/frame)`, d, t); }
      gaze[name] = look;
      for (const [limb, r] of Object.entries({ 'left arm': s.armL, 'right arm': s.armR, 'left leg': s.legL, 'right leg': s.legR }))
        if (r.miss > 0.012) note(`${name}: ${limb} target out of reach (m)`, r.miss, t);
      const now: Record<string, V3> = { hip: toWorld(a, s.hip), head: toWorld(a, s.head), 'left hand': toWorld(a, s.armL.end), 'right hand': toWorld(a, s.armR.end), 'left foot': toWorld(a, s.legL.end), 'right foot': toWorld(a, s.legR.end) };
      for (const [j, p] of Object.entries(now)) {
        const q = prev[name]?.[j];
        if (j.endsWith('foot')) {
          if (p[1] < BODY.ankle - 0.015) note(`${name}: ${j} below the floor (m)`, BODY.ankle - p[1], t);
          if (q && p[1] < BODY.ankle + 0.001 && q[1] < BODY.ankle + 0.001) { const d = Math.hypot(p[0] - q[0], p[2] - q[2]); if (d > 0.006) note(`${name}: ${j} slides while planted (m/frame)`, d, t); }
        }
        if (q) {
          const v = sub(p, q), u = vel[name]?.[j];
          if (u && len(sub(v, u)) > 0.075 && !e.impacts?.some((x) => Math.abs(x - t) < 0.25)) note(`${name}: ${j} jerks (m/frame²)`, len(sub(v, u)), t);
          (vel[name] ??= {})[j] = v;
        }
      }
      prev[name] = now;
    }
    for (const c of e.contacts?.(t) ?? []) if (t >= c.from && t <= c.to && len(sub(c.a, c.b)) > 0.015) note(`contact lost: ${c.name} (m)`, len(sub(c.a, c.b)), t);
  }
  const extra = reviewText(e.text ?? [], e.duration).map((m) => `text: ${m}`);
  if (e.story?.approved && !e.story.craft) console.log(`note ${id}: approved ${e.story.approved}, before the craft and colour checks existed: they were not run`);
  else if (e.story?.approved) console.log(`note ${id}: approved ${e.story.approved}, before the smile check existed: it was not run`);
  if (e.story?.shelved) console.log(`note ${id}: script set aside (${e.story.shelved})`);
  else if (e.story) extra.push(...reviewStory(e.story, e.duration, e.text).map((m) => `story: ${m}`));
  const direction = e.story && directionOf(e.story);
  if (direction) extra.push(...reviewDirection(direction, e.duration, e.cuts ?? []));
  else if (!e.story) console.log(`note ${id}: no beat sheet (story), structure not checked`);
  else if (!e.story.shelved && !e.story.approved) console.log(`note ${id}: no shot plan (direction), shots not checked`);
  if (e.wind) extra.push(...reviewWind(e.wind, e.duration));
  if (e.view && !e.story?.approved && !e.story?.shelved) extra.push(...reviewCamera(e.view, e.duration, e.cuts));
  if (e.view && e.focus) {
    const see = (t: number) => { const p = project(e.focus!(t), e.view!(t)); return { x: p.x / 1080, y: p.y / 1920 }; };
    let off = 0, first = 0;
    for (let f = 0; f < e.duration * FPS; f++) { const p = see(f / FPS); if (p.x < 0.05 || p.x > 0.95 || p.y < 0.08 || p.y > 0.81) { if (!off++) first = f / FPS; } }
    if (off) extra.push(`framing: the focal point is at the edge or under the platform interface for ${off} frames, from ${first.toFixed(2)}s`);
    for (const c of e.cuts ?? []) { const a = see(c - 1 / FPS), b = see(c + 1e-4), d = Math.hypot((a.x - b.x) * 9 / 16, a.y - b.y); if (d > 0.38) extra.push(`eye trace: at the cut ${c}s the eye must jump ${d.toFixed(2)} of the frame height`); }
  }
  if (e.view) for (const m of e.mustSee ?? []) {
    let small = Infinity, out = 0, first = 0;
    for (let f = Math.ceil(m.from * FPS); f <= Math.min(m.to, e.duration - 1 / FPS) * FPS; f++) {
      const t = f / FPS, p = m.at(t), a = project([p[0], p[1] - m.size / 2, p[2]], e.view(t)), b = project([p[0], p[1] + m.size / 2, p[2]], e.view(t));
      small = Math.min(small, a.y - b.y);
      if (a.x < 40 || a.x > 1040 || b.y < 60 || a.y > 1920 * 0.81) if (!out++) first = t;
    }
    if (out) extra.push(`must see: ${m.name} is cut or under the platform interface for ${out} frames, from ${first.toFixed(2)}s`);
    if (small < 48) extra.push(`must see: ${m.name} is only ${small.toFixed(0)} px high (48 at least on 1920): too small on a phone`);
  }
  if (!e.story?.shelved) for (const r of e.story?.reactions ?? []) {
    const label = `reaction: ${r.who} at ${r.at}s (${r.event})`, seen = (t: number) => e.faces?.(t)[r.who], cut = Math.max(0, ...(e.cuts ?? []).filter((c) => c <= r.at + 1e-6)), next = Math.min(e.duration, ...(e.cuts ?? []).filter((c) => c > r.at + 1e-6));
    const from = seen(Math.max(cut, r.at - 0.1)); let best = Infinity, px = 0, turned = -1, moved = 0; const start = e.actors(Math.max(cut, r.at - 0.1))[r.who], s0 = start && solve(start.pose);
    if (!from || !s0) { extra.push(`${label}: no face or no figure`); continue; }
    for (let t = r.at; t < Math.min(next, r.at + 1.4); t += 1 / FPS) {
      const a = e.actors(t)[r.who], face = seen(t); if (!a || !face) continue;
      const k = e.scale?.(t)[r.who] ?? 1, s = solve(a.pose), h = toWorld(a, s.head).map((v) => v * k) as V3; best = Math.min(best, faceGap(face, MOODS[r.mood]));
      for (const j of ['head', 'chest', 'hip'] as const) moved = Math.max(moved, len(sub(toWorld(a, s[j]), toWorld(start, s0[j]))));
      moved = Math.max(moved, len(sub(toWorld(a, s.armL.end), toWorld(start, s0.armL.end))), len(sub(toWorld(a, s.armR.end), toWorld(start, s0.armR.end))));
      if (e.view) { const v = e.view(t), up = project([h[0], h[1] + BODY.head * k, h[2]], v), lo = project([h[0], h[1] - BODY.head * k, h[2]], v), yaw = a.yaw + a.pose.twist + a.pose.headYaw, to = Math.atan2(v.pos[0] - h[0], v.pos[2] - h[2]); px = Math.max(px, Math.abs(lo.y - up.y)); turned = Math.max(turned, Math.cos(yaw - to)); }
    }
    if (best > 0.45) extra.push(`${label}: the face never shows "${r.mood}" within 1.4s`);
    if (moved < 0.05) extra.push(`${label}: the body does not react (${(moved * 100).toFixed(0)} cm)`);
    if (e.view && turned < 0.35) extra.push(`${label}: the face is turned away from the camera`);
    if (e.view && px < (['cry', 'joy', 'shock', 'happyTears', 'brave'].includes(r.mood) ? 110 : 64)) extra.push(`${label}: the head is only ${px.toFixed(0)} px high: bring the camera closer`);
  }
  if (e.faces && e.view && !e.story?.approved && !e.story?.shelved) for (const who of Object.keys(e.faces(0))) {
    let n = 0, first = 0;
    for (let f = 0; f < e.duration * FPS; f += 3) {
      const t = f / FPS, a = e.actors(t)[who], face = e.faces(t)[who]; if (!a || !face) continue;
      const k = e.scale?.(t)[who] ?? 1, p = a.pose, h = toWorld(a, solve(p).head).map((v) => v * k) as V3, d = sub(e.view(t).pos, h), side = Math.cos(a.yaw + p.twist + p.headYaw - Math.atan2(d[0], d[2])), px = (2 * BODY.head * k * 1920) / (2 * len(d) * Math.tan((e.view(t).fov * Math.PI) / 360)); // too small to be read under 110 px
      if (px > 110 && side > 0.35 && looksAngry(face, Math.atan2(d[1], Math.hypot(d[0], d[2])) + p.lean * 0.5 + p.curl * 0.5 + p.headPitch) && !n++) first = t;
    }
    if (n > 3) extra.push(`smile: ${who} is seen from above from ${first.toFixed(1)}s with level brows, which looks angry: use soften(face) from face.ts, or lower the camera (${(n / 10).toFixed(1)}s in all)`);
  }
  for (const spec of new Set([...e.audio.beds, ...(e.audio.shots ?? [])].map((s) => s.sound).concat(e.audio.seat ?? []))) try { choose(spec); } catch (x) { extra.push(`sound: ${(x as Error).message.split('\n')[0]}`); }
  console.log(`${worst.size + extra.length ? 'FAIL' : 'PASS'} ${id}: ${Math.round(e.duration * FPS)} frames`);
  for (const m of extra) { failed = true; console.log(`  ${m}`); }
  for (const [k, w] of worst) { failed = true; console.log(`  ${k}: worst ${w.v.toFixed(3)} at ${w.t.toFixed(2)}s, ${w.n} frame(s)`); }
}
process.exit(failed ? 1 : 0);
