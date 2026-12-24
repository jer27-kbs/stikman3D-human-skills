// Reads the animation itself and returns every moment that should make a sound, at 1/240 s precision.
import { clamp, type V3 } from '../ease.ts';
import type { Timing } from '../episode.ts';
import { BODY, len, solve, sub, toWorld } from '../rig.ts';

export type Hit = { type: 'foot' | 'touch' | 'sit' | 'impact' | 'move'; at: number; who: string; what: string; pos: V3; /** 0..1 */ strength: number; length?: number; sound?: string };
const STEP = 1 / 240;

export function detect(e: Timing): Hit[] {
  // One run per figure and per shot: someone may enter or be repositioned at a cut, and that makes no sound.
  type Run = { who: string; o: number; f: Record<string, V3>[] };
  const out: Hit[] = [], runs: Run[] = [], total = Math.floor(e.duration / STEP), cutAt = new Set((e.cuts ?? []).map((c) => Math.ceil(c / STEP - 0.25))) /* a cut written 29.467 happens at 29.4667 */;
  let open: Record<string, Run> = {};
  for (let i = 0; i <= total; i++) {
    if (cutAt.has(i)) open = {};
    const now = e.actors(i * STEP);
    for (const who of Object.keys(open)) if (!now[who]) delete open[who];
    for (const [who, a] of Object.entries(now)) {
      const s = solve(a.pose);
      if (!open[who]) runs.push((open[who] = { who, o: i, f: [] }));
      open[who].f.push({ hip: toWorld(a, s.hip), chest: toWorld(a, s.chest), handL: toWorld(a, s.armL.end), handR: toWorld(a, s.armR.end), footL: toWorld(a, s.legL.end), footR: toWorld(a, s.legR.end) });
    }
  }
  for (const { who, o, f } of runs) {
    const n = f.length - 1;
    const speed = (j: string, i: number, d = 4) => len(sub(f[Math.min(n, i + d)][j], f[Math.max(0, i - d)][j])) / (2 * d * STEP);
    // Feet: lifted, then back on the ground.
    for (const j of ['footL', 'footR']) {
      let top = 0, lifted = f[0][j][1] > BODY.ankle + 0.012, t0 = 0;
      for (let i = 1; i <= n; i++) {
        const h = f[i][j][1] - BODY.ankle;
        if (h > 0.012) { if (!lifted) { lifted = true; top = 0; t0 = i; } top = Math.max(top, h); }
        else if (lifted && h < 0.003) { lifted = false; const travel = len(sub(f[i][j], f[t0][j])); out.push({ type: 'foot', at: (o + i) * STEP, who, what: j, pos: f[i][j], strength: clamp(0.35 + top * 2.2 + travel * 0.35) }); }
      }
    }
    // Weight arriving on a seat: the hip comes down fast, then stops low.
    for (let i = 24, last = -1e9; i < n - 12; i++) {
      const vy = (k: number) => (f[k + 4].hip[1] - f[k - 4].hip[1]) / (8 * STEP);
      if (f[i].hip[1] < 0.62 && vy(i) > -0.12 && vy(i - 20) < -0.2 && i - last > 120) { last = i; out.push({ type: 'sit', at: (o + i) * STEP, who, what: 'hip', pos: f[i].hip, strength: clamp(-vy(i - 20) * 1.2) }); }
    }
    // Hands: a very hard stop is an impact; a clear gesture moves clothing.
    for (const j of ['handL', 'handR', 'chest']) {
      const v: number[] = []; for (let i = 0; i <= n; i++) v[i] = Math.max(0, speed(j, i) - (j === 'chest' ? 0 : 0.8 * speed('chest', i)));
      for (let i = 12; i < n - 12; i++) if (v[i] > 1.6 && v[i + 10] < 0.15) { out.push({ type: 'impact', at: (o + i + 10) * STEP, who, what: j, pos: f[i + 10][j], strength: clamp(v[i] / 4) }); i += 60; }
      for (let i = 1; i < n; i++) {
        if (v[i] < 0.12) continue;
        const a = i; let p = i; while (i < n && v[i] >= 0.12) { if (v[i] > v[p]) p = i; i++; }
        if ((i - a) * STEP > 0.08 && v[p] > 0.2) out.push({ type: 'move', at: (o + p) * STEP, who, what: j, pos: f[p][j], strength: clamp(v[p] / 1.6), length: (i - a) * STEP });
      }
    }
  }
  for (const c of e.contacts?.(0) ?? []) if (c.from > 0) { const k = e.contacts!(c.from).find((x) => x.name === c.name)!; out.push({ type: 'touch', at: c.from, who: '', what: c.name, pos: k.a, strength: 0.6, sound: c.sound }); }
  // One rustle per gesture: both hands and the chest usually move together.
  const moves = out.filter((h) => h.type === 'move').sort((a, b) => b.strength - a.strength), kept: Hit[] = [];
  for (const m of moves) if (!kept.some((k) => k.who === m.who && Math.abs(k.at - m.at) < 0.4)) kept.push(m);
  return [...out.filter((h) => h.type !== 'move'), ...kept].sort((a, b) => a.at - b.at);
}
