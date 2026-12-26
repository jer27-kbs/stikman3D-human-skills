import { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from './ease';
import { carried, knot, streamer, travelled, type Wind } from './wind';

type Box3 = { at?: V3; box?: V3; seed?: number };
const strip = (lines: { p: V3; w: number }[][], eye?: V3, across?: V3) => {
  const pos: number[] = [], idx: number[] = [], a = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Vector3(); let n = 0;
  for (const l of lines) l.forEach(({ p, w }, i) => {
    const q = l[Math.min(l.length - 1, i + 1)].p, o = l[Math.max(0, i - 1)].p; d.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize();
    if (eye) { a.set(eye[0] - p[0], eye[1] - p[1], eye[2] - p[2]); s.crossVectors(d, a).normalize(); } else s.set(...across!);
    pos.push(p[0] + s.x * w, p[1] + s.y * w, p[2] + s.z * w, p[0] - s.x * w, p[1] - s.y * w, p[2] - s.z * w); if (i) idx.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2;
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** Fine lines of moving air. Few and thin: they show the direction, they are not rain. eye = position of the camera. */
export const WindLines: React.FC<Box3 & { t: number; wind: Wind; eye: V3; count?: number; opacity?: number; color?: string }> = ({ t, wind, eye, count = 14, opacity = 0.5, color = '#E6EEF8', at, box, seed = 1 }) => {
  const f = wind(t).force, dir = wind(t).dir, w = travelled(wind, t), g = strip(carried(wind, t, count, { at, box, seed, speed: 1.7, fall: 0.03 }).map((b, i) => Array.from({ length: 12 }, (_, k) => {
    const u = k / 11, L = (0.5 + 1.1 * f) * b.size; return { p: [b.pos[0] - dir[0] * L * (1 - u), b.pos[1] - dir[1] * L * (1 - u) + 0.07 * Math.sin(u * 4 + i + w * 0.3), b.pos[2] - dir[2] * L * (1 - u)] as V3, w: 0.0045 * b.alpha * Math.sin(Math.PI * (0.04 + 0.92 * u)) };
  })), eye);
  return <mesh geometry={g} frustumCulled={false} renderOrder={7}><meshBasicMaterial color={color} transparent opacity={opacity * Math.min(1, f * 1.6)} side={THREE.DoubleSide} depthWrite={false} fog={false} /></mesh>;
};
/** Leaves, scraps or snow carried by the wind. Colours: one or two of the film's palette. */
export const Debris: React.FC<Box3 & { t: number; wind: Wind; count?: number; size?: number; colors?: string[]; fall?: number; round?: boolean }> = ({ t, wind, count = 40, size = 0.045, colors = ['#C98B4A', '#8C5A38'], fall, round, at, box, seed = 2 }) => {
  const geo = useMemo(() => { if (round) return new THREE.CircleGeometry(0.5, 10); const s = new THREE.Shape(); s.moveTo(0, -0.9); s.quadraticCurveTo(0.62, 0, 0, 0.9); s.quadraticCurveTo(-0.62, 0, 0, -0.9); return new THREE.ShapeGeometry(s, 6); }, [round]);
  return <>{carried(wind, t, count, { at, box, seed, fall }).map((b, i) => <mesh key={i} geometry={geo} position={b.pos} rotation={b.turn} scale={size * b.size * Math.max(0.001, b.alpha)}><meshStandardMaterial color={colors[i % colors.length]} side={THREE.DoubleSide} roughness={0.9} /></mesh>)}</>;
};
let puff: THREE.Texture | undefined;
const soft = () => { if (puff) return puff; const e = document.createElement('canvas'); e.width = e.height = 128; const c = e.getContext('2d')!, g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.45, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return (puff = new THREE.CanvasTexture(e)); };
/** Torn mist or spray running with the wind: gives depth and speed. Keep it off the faces. */
export const Mist: React.FC<Box3 & { t: number; wind: Wind; count?: number; size?: number; opacity?: number; color?: string }> = ({ t, wind, count = 12, size = 2.4, opacity = 0.3, color = '#B9C8DC', at, box, seed = 3 }) => (
  <>{carried(wind, t, count, { at, box, seed, speed: 0.55, fall: 0 }).map((b, i) => <sprite key={i} position={b.pos} scale={[size * b.size * 1.7, size * b.size, 1]} renderOrder={5}><spriteMaterial map={soft()} color={color} transparent opacity={opacity * b.alpha} depthWrite={false} /></sprite>)}</>
);
/** A strip of cloth that hangs or streams: end of a scarf, ribbon, torn flag. root = where it is held, in the world. */
export const Streamer: React.FC<{ root: V3; length: number; width?: number; wind: Wind; t: number; color: string; heavy?: number; seed?: number; stripe?: string }> = ({ root, length, width = 0.085, wind, t, color, heavy, seed, stripe }) => {
  const pts = streamer(root, length, wind, t, { heavy, seed, n: 16 }), d = wind(t).dir, f = Math.min(1, wind(t).force * 1.6), across = new THREE.Vector3(-d[2] * (1 - f), 0.9 * f + 0.05, d[0] * (1 - f) + 0.35).normalize().toArray() as V3;
  const cloth = strip([pts.map((p, i) => ({ p, w: (width / 2) * (i ? 1 : 0.7) }))], undefined, across), edge = strip([pts.map((p, i) => ({ p: [p[0], p[1], p[2] - 0.004] as V3, w: (width / 2) * (i ? 1 : 0.7) + 0.006 }))], undefined, across);
  const band = stripe ? strip([pts.slice(12, 14).map((p) => ({ p: [p[0], p[1], p[2] + 0.004] as V3, w: width / 2 }))], undefined, across) : undefined;
  return <><mesh geometry={edge} frustumCulled={false}><meshBasicMaterial color="#050608" side={THREE.DoubleSide} /></mesh><mesh geometry={cloth} castShadow frustumCulled={false}><meshStandardMaterial color={color} roughness={0.95} side={THREE.DoubleSide} /></mesh>{band && <mesh geometry={band} frustumCulled={false}><meshStandardMaterial color={stripe} side={THREE.DoubleSide} /></mesh>}</>;
};
/** Scarf that reads the wind: a wrap round the neck and two free ends. neckAt = toWorld(actor, neck(actor.pose)). */
export const WindScarf: React.FC<{ neckAt: V3; wind: Wind; t: number; color: string; stripe?: string; length?: number; seed?: number }> = ({ neckAt, wind, t, color, stripe, length = 0.62, seed = 0 }) => {
  const root = knot(neckAt, wind, t);
  return <><mesh position={neckAt} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.052, 0.034, 12, 24]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
    <Streamer root={root} length={length} wind={wind} t={t} color={color} stripe={stripe} seed={seed} /><Streamer root={[root[0], root[1] - 0.025, root[2] + 0.02]} length={length * 0.72} wind={wind} t={t} color={color} stripe={stripe} seed={seed + 2.2} heavy={1.25} /></>;
};
