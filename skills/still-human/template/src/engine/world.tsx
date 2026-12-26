// A place, not a backdrop: layers of depth, texture, glow. Use it so that no shot has an empty background.
import { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import * as THREE from 'three';
import { rnd, type V3 } from './ease';
import { travelled, type Wind } from './wind';

const paint = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!);
  const x = new THREE.CanvasTexture(e); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; return x;
};
let grain: THREE.Texture | undefined, mottle: THREE.Texture | undefined;
/** Light wood grain, multiplied by the material colour. */
export const woodMap = () => (grain ??= paint(512, 128, (c) => {
  c.fillStyle = '#F4EDE4'; c.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 70; i++) {
    const y = rnd(i) * 128, a = 1 + rnd(i + 9) * 3; c.strokeStyle = `rgba(${90 + 60 * rnd(i + 5)},${55 + 30 * rnd(i + 6)},30,${0.08 + 0.2 * rnd(i + 7)})`; c.lineWidth = 0.6 + 1.6 * rnd(i + 3);
    c.beginPath(); for (let x = 0; x <= 512; x += 16) c.lineTo(x, y + a * Math.sin((x / 512) * Math.PI * 2 + rnd(i + 2) * 6)); c.stroke();
  }
  for (let i = 0; i < 3; i++) for (let r = 9; r > 1; r -= 2.5) { c.strokeStyle = 'rgba(80,45,25,.35)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(90 + i * 160, 25 + rnd(i + 70) * 80, r * 1.8, r, 0, 0, 7); c.stroke(); }
}));
const groundMap = () => (mottle ??= paint(512, 512, (c) => {
  c.fillStyle = '#E6E6E6'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) { const v = Math.round(150 + 105 * rnd(i + 11)); c.fillStyle = `rgba(${v},${v},${v},.3)`; c.beginPath(); c.ellipse(rnd(i) * 512, rnd(i + 4000) * 512, 3 + 13 * rnd(i + 21), 2 + 6 * rnd(i + 31), 0, 0, 7); c.fill(); }
}));
/** A real-looking wooden board. */
export const Board: React.FC<{ pos: V3; size: V3; color: string; rot?: V3 }> = ({ pos, size, color, rot }) => (
  <mesh position={pos} rotation={rot} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.78} map={woodMap()} /></mesh>
);
/** Ground with irregular tone; wet 0..1 lets a mirrored copy of the scene show through. Draw the mirror with <Mirror>. */
export const Ground: React.FC<{ color: string; wet?: number }> = ({ color, wet = 0 }) => {
  const map = useMemo(() => { const m = groundMap().clone(); m.repeat.set(16, 16); m.needsUpdate = true; return m; }, []);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow renderOrder={-1}><planeGeometry args={[90, 90]} /><meshStandardMaterial color={color} map={map} roughness={0.95 - 0.6 * wet} transparent={wet > 0} opacity={1 - 0.3 * wet} /></mesh>;
};
export const Mirror: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => <>{children}{on && <group scale={[1, -1, 1]}>{children}</group>}</>;

/** Soft halo facing the camera: lamps, stars, windows. */
export const Glow: React.FC<{ pos: V3; size: number; color?: string; k?: number }> = ({ pos, size, color = '#FFC47A', k = 1 }) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.18, 'rgba(255,255,255,.42)'); g.addColorStop(0.5, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }), []);
  mat.color.set(color); mat.opacity = k;
  return <sprite position={pos} scale={[size, size, 1]} material={mat} renderOrder={6} />;
};
/** Small twinkling stars, far away. */
export const StarField: React.FC<{ t: number; k?: number; count?: number }> = ({ t, k = 1, count = 170 }) => (
  <>{Array.from({ length: count }, (_, i) => {
    const s = (0.02 + 0.045 * rnd(i + 300) ** 3) * (0.75 + 0.25 * Math.sin(t * (1 + 2 * rnd(i)) + i));
    return <mesh key={i} position={[(rnd(i + 1) - 0.5) * 30, 3.2 + rnd(i + 100) * 13, -26]} scale={s * 1.6}><circleGeometry args={[1, 8]} /><meshBasicMaterial color="#E8F0FF" transparent opacity={k * (0.45 + 0.55 * rnd(i + 200))} fog={false} depthWrite={false} /></mesh>;
  })}</>
);
/** Three ridges, each paler with distance, with a few lit houses. near/far = colours of the first and last ridge. */
export const Hills: React.FC<{ near: string; far: string; lights?: number }> = ({ near, far, lights = 0 }) => {
  const ridges = useMemo(() => [0, 1, 2].map((j) => {
    const s = new THREE.Shape(); s.moveTo(-26, -2);
    for (let x = -26; x <= 26; x += 0.5) s.lineTo(x, 0.7 + j * 0.85 + (0.5 + 0.3 * j) * Math.sin(x * (0.32 - 0.05 * j) + j * 2.1) + 0.2 * Math.sin(x * 0.9 + j));
    s.lineTo(26, -2); return s;
  }), []);
  return <>{ridges.map((s, j) => <mesh key={j} position={[0, 0, -11 - j * 4]}><shapeGeometry args={[s]} /><meshBasicMaterial color={new THREE.Color(near).lerp(new THREE.Color(far), j / 2.4)} fog={false} /></mesh>)}
    {lights > 0 && Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[(rnd(i + 61) - 0.5) * 13, 0.35 + rnd(i + 71) * 0.7, -10.9]}><planeGeometry args={[0.07, 0.09]} /><meshBasicMaterial color="#FFCB85" transparent opacity={lights * 0.9} fog={false} /></mesh>)}</>;
};
/** Round, simple trees. */
export const Trees: React.FC<{ at: [number, number, number][]; color: string; trunk?: string; t?: number }> = ({ at, color, trunk = '#4A3529', t = 0 }) => (
  <>{at.map(([x, z, s], i) => (
    <group key={i} position={[x, 0, z]} scale={s} rotation={[0, 0, 0.012 * Math.sin(t * 1.1 + i)]}>
      <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.07, 0.11, 1.2, 12]} /><meshStandardMaterial color={trunk} map={woodMap()} /></mesh>
      {([[0, 1.75, 0, 0.72], [-0.45, 1.45, 0.1, 0.5], [0.46, 1.5, 0.05, 0.52], [0.1, 2.25, 0, 0.5]] as number[][]).map(([a, b, c, r], j) => <mesh key={j} position={[a, b, c]} castShadow><icosahedronGeometry args={[r, 3]} /><meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.86 + 0.09 * j)} roughness={1} /></mesh>)}
    </group>
  ))}</>
);
/** Tufts of grass outside the acting area: |z| or |x| larger than `clear`. */
export const Grass: React.FC<{ color: string; count?: number; clear?: [number, number]; flowers?: number; /** Lie down under the wind (see wind.ts). */ wind?: Wind; t?: number }> = ({ color, count = 1100, clear = [3.1, 1.7], flowers = 0, wind, t = 0 }) => {
  const mesh = useMemo(() => {
    const g = new THREE.ConeGeometry(0.016, 0.2, 4); g.translate(0, 0.1, 0);
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1 }), count), o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      let x = (rnd(i) - 0.5) * 15, z = -8 + rnd(i + 5000) * 11; if (Math.abs(x) < clear[0] && Math.abs(z) < clear[1]) z = z > 0 ? clear[1] + rnd(i + 8) * 1.4 : -clear[1] - rnd(i + 8) * 3;
      o.position.set(x, 0, z); o.rotation.set((rnd(i + 1) - 0.5) * 0.7, rnd(i + 2) * 6, (rnd(i + 3) - 0.5) * 0.7); o.scale.setScalar(0.5 + rnd(i + 4) * 0.9); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color().setScalar(0.72 + 0.4 * rnd(i + 6)));
    }
    m.frustumCulled = false; return m;
  }, [count, clear[0], clear[1]]);
  (mesh.material as THREE.MeshStandardMaterial).color.set(color);
  if (wind) {
    // Lean every blade downwind; the wave crosses the field with the gust.
    const base = (mesh.userData.base ??= Float32Array.from(mesh.instanceMatrix.array)) as Float32Array, m = new THREE.Matrix4(), q = new THREE.Matrix4(), p = new THREE.Vector3(), { dir, force } = wind(t), axis = new THREE.Vector3(dir[2], 0, -dir[0]).normalize(), way = travelled(wind, t);
    for (let i = 0; i < count; i++) { m.fromArray(base, i * 16); p.setFromMatrixPosition(m); m.setPosition(0, 0, 0); q.makeRotationAxis(axis, Math.min(1.25, force * (1 + 0.3 * Math.sin(way * 1.6 - (p.x * dir[0] + p.z * dir[2]) * 1.4 + rnd(i))))); m.premultiply(q); m.setPosition(p); mesh.setMatrixAt(i, m); }
    mesh.instanceMatrix.needsUpdate = true;
  }
  return <><primitive object={mesh} />{flowers > 0 && Array.from({ length: 60 }, (_, i) => { const x = (rnd(i + 900) - 0.5) * 9, back = rnd(i + 910) > 0.45; return <mesh key={i} position={[x, 0.14 * flowers, back ? -1.9 - rnd(i + 920) * 3 : 1.9 + rnd(i + 920)]} scale={flowers * (0.02 + 0.016 * rnd(i + 930))}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={['#FFE08A', '#FFFFFF', '#F19AA8'][i % 3]} emissive="#555044" /></mesh>; })}</>;
};
/** Finishing: darker corners and a breath of warm light. Place between the Stage and the text. */
export const Grade: React.FC<{ vignette?: number; warm?: number }> = ({ vignette = 0.45, warm = 0 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 68% at 50% 47%, rgba(5,8,18,0) 45%, rgba(5,8,18,${vignette}) 115%)` }} />
    {warm > 0 && <AbsoluteFill style={{ background: `linear-gradient(200deg, rgba(255,205,130,${0.22 * warm}), rgba(255,180,120,0) 60%)`, mixBlendMode: 'screen' }} />}
  </AbsoluteFill>
);
