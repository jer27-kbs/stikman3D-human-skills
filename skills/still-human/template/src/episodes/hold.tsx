import { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { clamp, mix, rnd, seg, type V3 } from '../engine/ease.ts';
import { FPS } from '../engine/episode';
import { solve } from '../engine/rig.ts';
import { Rim, Spot, Stage } from '../engine/Stage';
import { blinkOn, Stickman } from '../engine/Stickman';
import { TextLayer } from '../engine/type/Text';
import { Board, Glow, Grade, woodMap } from '../engine/world';
import { Fingers } from '../engine/Fingers';
import { Blanket, Kitten, Lantern, OnHead, paint, Parents, Pigtails, WallShadow } from './hold.props';
import { CLIMB, GIVE, HOLD, LAST, LET, LOW, MEM, NEVER, RISE, SEE, STEP, TOUCH } from './hold.story.ts';
import { asleep, at, brother, cat, CHEST, eyesShut, faces, FLAME, flash, FLIGHT, gate, GATE, hands, hold, inMemory, KB, KIT, KS, LAMP, LAND, lights, PHOTO, RISER, RUNG, sister, view, WALL, WINDOW, world } from './hold.timing.ts';

const blend = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)).getHexString()}`;
/** Painted wood: no grain, so that tall pieces stay calm. */
const Paint: React.FC<{ pos: V3; size: V3; color: string; rot?: V3; calm?: boolean }> = ({ pos, size, color, rot, calm }) => <mesh position={pos} rotation={rot} castShadow receiveShadow={!calm}><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>;
/** Warm light on the wall, behind the shadow. */
const Halo: React.FC<{ pos: V3; size: number; k: number; color: string; front?: boolean }> = ({ pos, size, k, color, front }) => {
  const map = useMemo(() => paint(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(0.7, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), []);
  return <mesh position={pos} renderOrder={front ? 7 : 1}><planeGeometry args={[size, size]} /><meshBasicMaterial map={map} color={color} transparent opacity={k} blending={THREE.AdditiveBlending} depthWrite={false} depthTest={!front} fog={false} /></mesh>;
};
/** The light of the lantern on the wall. It stops at the frame of her door: an open door has no wall to light. */
const LanternOnWall: React.FC<{ k: number; g: number }> = ({ k, g }) => {
  const map = useMemo(() => paint(256, 256, (c) => { const r = c.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.45)'); r.addColorStop(0.7, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }), []);
  const parts = useMemo(() => {
    const R = 2.7, cx = 0.95, cy = FLAME[1] + 0.7, x0 = cx - R, x1 = cx + R, y0 = cy - R, y1 = cy + R;
    return [[x0, GATE.x0, y0, y1], [GATE.x1, x1, y0, y1], [GATE.x0, GATE.x1, GATE.top, y1], [GATE.x0, GATE.x1, y0, LAND], [GATE.x0, GATE.x1, LAND, GATE.top]].map(([a, b, c, d]) => {
      const q = new THREE.PlaneGeometry(b - a, d - c), p = q.attributes.position, uv = q.attributes.uv; q.translate((a + b) / 2, (c + d) / 2, 0); for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / (2 * R), (p.getY(i) - y0) / (2 * R)); return q; });
  }, []);
  return <>{parts.map((q, i) => <mesh key={i} geometry={q} position={[0, 0, WALL + (i === 4 ? 0.042 : 0.03)]} renderOrder={1}><meshBasicMaterial map={map} color="#FF9A4A" transparent opacity={k * (i === 4 ? 0.6 * clamp(1 - g / 0.3) : 1)} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh>)}</>;
};
const WOOD = '#B98357', DEEP = '#8A5A3C', CREAM = '#EADBC2', FRONT = -0.7, BACK = 0.5, MID = (FRONT + BACK) / 2, DEPTH = BACK - FRONT;

/** Wallpaper: soft stripes and small flowers. One tile is 60 cm. */
const paper = () => paint(512, 512, (c) => {
  c.fillStyle = '#F1EFEA'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(120,140,165,.17)'; c.fillRect(i * 128, 0, 62, 512); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(i * 128 + 64, 0, 3, 512); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 96, y = j * 128 + (i % 2) * 64 + 30; c.fillStyle = 'rgba(205,140,120,.6)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 7 * Math.cos(k * 1.257), y + 7 * Math.sin(k * 1.257), 4.4, 0, 7); c.fill(); } c.fillStyle = 'rgba(245,215,140,.95)'; c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); c.strokeStyle = 'rgba(110,140,110,.55)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y + 11); c.quadraticCurveTo(x + 8, y + 24, x - 2, y + 38); c.stroke(); }
});
const Wall: React.FC<{ color: string }> = ({ color }) => {
  const [geo, map] = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-5, -0.05); s.lineTo(4, -0.05); s.lineTo(4, 5.2); s.lineTo(-5, 5.2); s.closePath();
    const d = new THREE.Path(); d.moveTo(GATE.x0, LAND); d.lineTo(GATE.x0, GATE.top); d.lineTo(GATE.x1, GATE.top); d.lineTo(GATE.x1, LAND); d.closePath(); s.holes.push(d);
    const w = new THREE.Path(); w.absarc(WINDOW[0], WINDOW[1], 0.29, 0, Math.PI * 2, true); s.holes.push(w);
    const m = paper(); m.repeat.set(1 / 0.6, 1 / 0.6); return [new THREE.ShapeGeometry(s, 48), m];
  }, []);
  return <mesh geometry={geo} position={[0, 0, WALL]} receiveShadow><meshStandardMaterial map={map} color={color} roughness={0.95} /></mesh>;
};
/** Round window over the stairs. Closed in the memory; since then the storm has pushed it open: that is how the kitten came in. */
const RoundWindow: React.FC<{ t: number }> = ({ t }) => {
  const g = inMemory(t) ? 0 : 1.15, f = flash(t), day = 0;
  const half = useMemo(() => [-1, 1].map((e) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.27, e < 0 ? Math.PI / 2 : -Math.PI / 2, e < 0 ? Math.PI * 1.5 : Math.PI / 2, false); return new THREE.ShapeGeometry(s, 24); }), []);
  return (
    <group position={[WINDOW[0], WINDOW[1], WALL]}>
      <mesh position={[0, 0, -0.5]}><planeGeometry args={[1.5, 0.86]} /><meshBasicMaterial color={blend(blend('#23375F', '#E9F1FF', f), '#FFD9A0', day)} fog={false} /></mesh>
      {Array.from({ length: 34 }, (_, i) => { const y = 0.45 - ((rnd(i) + t * (1.9 + rnd(i + 40))) % 1) * 0.9; return <mesh key={i} position={[(rnd(i + 80) - 0.5) * 0.85 + y * 0.12, y, -0.3 + 0.1 * rnd(i + 9)]} rotation={[0, 0, -0.12]}><planeGeometry args={[0.0045, 0.1]} /><meshBasicMaterial color="#C9DBF5" transparent opacity={0.6 * (1 - day)} fog={false} /></mesh>; })}
      <mesh position={[0, 0, 0.02]} castShadow><torusGeometry args={[0.3, 0.032, 14, 56]} /><meshStandardMaterial color={CREAM} roughness={0.6} /></mesh>
      <Board pos={[0, -0.33, 0.05]} size={[0.62, 0.045, 0.13]} color={CREAM} />
      {[-1, 1].map((e, i) => <group key={e} position={[e * 0.27, 0, 0.03]} rotation={[0, e * g, 0]}><group position={[-e * 0.27, 0, 0]}>
        <mesh geometry={half[i]}><meshStandardMaterial color="#A9C4EE" transparent opacity={0.16} roughness={0.15} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        <mesh position={[e * 0.012, 0, 0]}><boxGeometry args={[0.022, 0.54, 0.02]} /><meshStandardMaterial color={CREAM} /></mesh><mesh position={[e * 0.135, 0, 0]}><boxGeometry args={[0.27, 0.018, 0.018]} /><meshStandardMaterial color={CREAM} /></mesh>
      </group></group>)}
    </group>
  );
};
/** Her door, hinged on the right, opening towards her. Behind it, a small warm room. */
const HerRoom: React.FC<{ t: number }> = ({ t }) => {
  const g = gate(t), W = GATE.x1 - GATE.x0, H = GATE.top - LAND, warm = clamp(g / 1.0);
  return (
    <>
      <mesh position={[1.3, 2.4, -2.5]}><planeGeometry args={[4.4, 3]} /><meshStandardMaterial color="#F0B9A0" roughness={1} emissive="#B5674A" emissiveIntensity={0.3} /></mesh>
      <mesh position={[1.3, LAND - 0.002, -1.63]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[4.4, 1.76]} /><meshStandardMaterial color="#B9805C" emissive="#5E3520" emissiveIntensity={0.35} /></mesh><mesh position={[1.3, GATE.top + 0.1, -1.66]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[4.4, 1.7]} /><meshStandardMaterial color="#E9B79C" emissive="#8A4F35" emissiveIntensity={0.4} /></mesh>
      <mesh position={[0.72, LAND + 0.004, -1.7]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.5, 40]} /><meshStandardMaterial color="#F3D9C4" roughness={1} emissive="#7A4A34" emissiveIntensity={0.3} /></mesh>
      <Paint pos={[1.3, LAND + 0.17, -2.15]} size={[1.05, 0.3, 0.5]} color="#D98A83" /><Paint pos={[1.3, LAND + 0.36, -2.15]} size={[1.0, 0.12, 0.5]} color="#F6D9C8" /><mesh position={[1.62, LAND + 0.5, -2.2]} scale={[0.17, 0.09, 0.1]}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#FFF3E4" /></mesh>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[0.8 + 0.14 * i, LAND + 1.24 - 0.09 * Math.sin((i / 6) * Math.PI), -2.4]}><sphereGeometry args={[0.022, 12, 10]} /><meshBasicMaterial color={['#FFE6A6', '#FFC2A8', '#CFE3FF'][i % 3]} /></mesh>)}
      <mesh position={[1.36, LAND + 0.8, -2.35]}><sphereGeometry args={[0.085, 24, 18]} /><meshBasicMaterial color="#FFE2A6" /></mesh><Glow pos={[1.36, LAND + 0.8, -2.2]} size={0.95} color="#FFCB85" k={0.42} />
      {g > 0.01 && <><pointLight position={[1.2, LAND + 1.2, -1.6]} color="#FFB878" intensity={0.6 * warm} distance={4.5} /><Spot from={[1.0, LAND + 1.35, -1.9]} at={[0.85, LAND, 0.1]} color="#FFC78C" power={1.2 * warm} angle={0.42} beam={0.05 * warm} shadow={false} /></>}
      {/* frame in dark wood, so that two white hands stand out in front of it; and leaf */}
      {[GATE.x0 - 0.035, GATE.x1 + 0.035].map((x) => <Paint key={x} pos={[x, LAND + H / 2, WALL + 0.01]} size={[0.075, H, 0.13]} color="#8A5238" />)}<Paint pos={[(GATE.x0 + GATE.x1) / 2, GATE.top + 0.04, WALL + 0.015]} size={[W + 0.2, 0.085, 0.15]} color="#8A5238" />
      <group position={[GATE.x1, LAND, WALL]} rotation={[0, g, 0]}><group position={[-W / 2, H / 2, 0]}>
        <Paint calm pos={[0, 0, 0]} size={[W - 0.012, H - 0.012, 0.04]} color="#C8746F" />{[[0, 0.36, 0.52], [0, -0.33, 0.6]].map(([x, y, h]) => <group key={y}><Paint calm pos={[x, y, 0.004]} size={[W - 0.17, h, 0.044]} color="#A95C5B" /><Paint calm pos={[x, y, 0.008]} size={[W - 0.2, h - 0.03, 0.044]} color="#D98A83" /></group>)}
        <mesh position={[-W / 2 + 0.065, -0.06, 0.04]}><sphereGeometry args={[0.026, 18, 14]} /><meshStandardMaterial color="#E9C27A" metalness={0.4} roughness={0.35} /></mesh>
        <mesh position={[0.02, 0.42, 0.029]}><planeGeometry args={[0.2, 0.15]} /><meshStandardMaterial map={drawing()} roughness={1} /></mesh>
      </group></group>
    </>
  );
};
let sheetOfPaper: THREE.Texture | undefined;
/** What she has drawn on her door: the two of them, hand in hand. */
const drawing = () => (sheetOfPaper ??= paint(200, 150, (c) => { c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, 200, 150); c.lineCap = 'round'; const m = (x: number, k: number, col: string) => { c.strokeStyle = col; c.lineWidth = 6; const l = (a: number, b: number, d: number, e: number) => { c.beginPath(); c.moveTo(x + a * k, 132 - b * k); c.lineTo(x + d * k, 132 - e * k); c.stroke(); }; l(0, 40, -12, 0); l(0, 40, 12, 0); l(0, 40, 0, 74); l(0, 66, -26, 50); l(0, 66, 26, 50); c.beginPath(); c.arc(x, 132 - 92 * k, 15 * k, 0, 7); c.stroke(); }; m(78, 1.05, '#4C78B8'); m(126, 0.78, '#D9606B'); c.fillStyle = '#F3B94A'; c.beginPath(); c.arc(172, 28, 13, 0, 7); c.fill(); }));

const Stairs: React.FC = () => (
  <>
    {Array.from({ length: FLIGHT }, (_, i) => { const [x, y] = at(i), top = i === FLIGHT - 1, w = top ? 3 : RUNG, cx = top ? x - RUNG / 2 + w / 2 : x; return (
      <group key={i}>
        <mesh position={[cx, (y - 0.03) / 2, MID]} castShadow receiveShadow><boxGeometry args={[w, y - 0.03, DEPTH]} /><meshStandardMaterial color="#E4D5BB" roughness={0.85} /></mesh>{!top && <><Paint pos={[x, (y - 0.03) / 2, BACK + 0.004]} size={[RUNG - 0.035, y - 0.12, 0.012]} color="#CDBB9E" /><Paint pos={[x, (y - 0.03) / 2, BACK + 0.007]} size={[RUNG - 0.055, y - 0.14, 0.012]} color="#E9DCC5" /></>}
        <Board pos={[cx - 0.012, y - 0.017, MID + 0.012]} size={[w + 0.03, 0.035, DEPTH + 0.05]} color={WOOD} />
        {!top && <><mesh position={[x - 0.012, y + 0.0035, -0.14]} receiveShadow><boxGeometry args={[RUNG + 0.034, 0.009, 0.62]} /><meshStandardMaterial color="#8E4A55" roughness={1} /></mesh><mesh position={[x - RUNG / 2 - 0.027, y - RISER / 2 + 0.002, -0.14]}><boxGeometry args={[0.008, RISER, 0.62]} /><meshStandardMaterial color="#7C3E4A" roughness={1} /></mesh>
          {[-0.425, 0.145].map((z) => <mesh key={z} position={[x - 0.012, y + 0.0055, z]}><boxGeometry args={[RUNG + 0.035, 0.008, 0.022]} /><meshStandardMaterial color="#E3BE7C" roughness={1} /></mesh>)}</>}
      </group>); })}
    {/* a rail along the wall */}
    {[0, 2, 4].map((i) => <Board key={i} pos={[at(i)[0], at(i)[1] + 0.42, WALL + 0.05]} size={[0.03, 0.03, 0.09]} color={DEEP} />)}
    <mesh position={[(at(0)[0] + at(4)[0]) / 2 - 0.05, (at(0)[1] + at(4)[1]) / 2 + 0.42, WALL + 0.09]} rotation={[0, 0, Math.atan2(RISER, RUNG) - Math.PI / 2]} castShadow><capsuleGeometry args={[0.022, 1.5, 6, 14]} /><meshStandardMaterial color={DEEP} map={woodMap()} roughness={0.6} /></mesh>
    {/* under the landing: books, boxes, a ball */}
    <mesh position={[1.14, 0.62, BACK + 0.004]}><planeGeometry args={[1.12, 1.0]} /><meshStandardMaterial color="#3A2A26" roughness={1} /></mesh>
    {[0.1, 0.44, 0.78, 1.14].map((y) => <Board key={y} pos={[1.14, y, BACK + 0.05]} size={[1.18, 0.035, 0.12]} color={WOOD} />)}{[0.55, 1.14, 1.73].map((x) => <Board key={x} pos={[x, 0.62, BACK + 0.05]} size={[0.035, 1.06, 0.12]} color={WOOD} />)}
    {[0, 1, 2].flatMap((r) => [0, 1].flatMap((c) => Array.from({ length: 8 }, (_, i) => { const n = r * 20 + c * 9 + i; if (rnd(n + 3) > 0.84) return null; const h = 0.17 + 0.09 * rnd(n); return <mesh key={n} position={[0.6 + c * 0.59 + i * 0.061, 0.118 + r * 0.34 + h / 2, BACK + 0.05]} rotation={[0, 0, rnd(n + 8) > 0.8 ? 0.12 : 0]}><boxGeometry args={[0.036 + 0.018 * rnd(n + 1), h, 0.09]} /><meshStandardMaterial color={['#B5626A', '#5E83B4', '#E0B45E', '#6E9A82', '#D9CDB8', '#8A6BA0'][Math.floor(rnd(n + 2) * 6)]} roughness={0.9} /></mesh>; })))}
  </>
);
/** The boy's corner at the foot of the stairs. */
const Corner: React.FC = () => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1, 0, 2]} receiveShadow><planeGeometry args={[12, 8]} /><meshStandardMaterial color="#B0835F" map={floorMap()} roughness={0.8} /></mesh>
    {Array.from({ length: 24 }, (_, i) => <Paint key={i} pos={[-3.25 + i * 0.112, 0.4, WALL + 0.012]} size={[0.105, 0.8, 0.02]} color={i % 2 ? '#DFD2BA' : '#E6DAC4'} />)}<Paint pos={[-1.95, 0.815, WALL + 0.025]} size={[2.7, 0.04, 0.05]} color={CREAM} /><Paint pos={[-1.95, 0.05, WALL + 0.025]} size={[2.7, 0.1, 0.045]} color={CREAM} />
    {/* bed */}
    <Board pos={[-1.8, 0.075, -0.3]} size={[1.5, 0.11, 0.86]} color={DEEP} /><mesh position={[-1.8, 0.19, -0.3]} castShadow receiveShadow><boxGeometry args={[1.44, 0.14, 0.82]} /><meshStandardMaterial color="#F2E9DA" roughness={1} /></mesh>
    <mesh position={[-1.8, 0.262, -0.16]} receiveShadow><boxGeometry args={[1.47, 0.02, 0.58]} /><meshStandardMaterial color="#C97F6E" roughness={1} /></mesh>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[-1.8, 0.2735, -0.36 + i * 0.14]}><boxGeometry args={[1.475, 0.004, 0.03]} /><meshStandardMaterial color="#F0D8B8" roughness={1} /></mesh>)}
    <Board pos={[-2.56, 0.32, -0.3]} size={[0.06, 0.62, 0.9]} color={DEEP} />{[-2.18, -1.42].map((x) => <mesh key={x} position={[x, 0.32, -0.6]} rotation={[-0.35, 0, 0]} scale={[0.26, 0.13, 0.07]} castShadow><sphereGeometry args={[1, 28, 18]} /><meshStandardMaterial color="#FBF5EA" roughness={1} /></mesh>)}
    {/* toys */}
    {<><mesh position={[-2.05, 0.1, 0.62]} castShadow><sphereGeometry args={[0.1, 28, 20]} /><meshStandardMaterial color="#E0B45E" roughness={0.7} /></mesh><mesh position={[-2.05, 0.1, 0.62]} rotation={[0.4, 0, 0.5]}><torusGeometry args={[0.1, 0.008, 8, 40]} /><meshStandardMaterial color="#B5626A" /></mesh></>}
    {[[-2.32, 0.035, 0.42, '#B5626A'], [-2.3, 0.1, 0.43, '#5E83B4'], [-2.33, 0.16, 0.41, '#E0B45E']].map(([x, y, z, c], i) => <Board key={i} pos={[x as number, y as number, z as number]} size={[0.24, 0.058, 0.17]} rot={[0, 0.3 * i, 0]} color={c as string} />)}
    {/* boots against the side of the stairs */}
    {[-0.08, 0.1].map((x, i) => <group key={i} position={[x + 0.3, 0, 0.62]} rotation={[0, 0.25 * (i ? 1 : -1), 0]}><mesh position={[0, 0.1, 0]} castShadow><cylinderGeometry args={[0.045, 0.045, 0.2, 18]} /><meshStandardMaterial color="#E0B45E" roughness={0.45} /></mesh><mesh position={[0, 0.032, 0.045]} scale={[0.05, 0.035, 0.085]} castShadow><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color="#E0B45E" roughness={0.45} /></mesh></group>)}
  </>
);
let planksOnFloor: THREE.Texture | undefined;
const floorMap = () => (planksOnFloor ??= (() => { const m = paint(1024, 512, (c) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) { const v = 205 + 40 * rnd(r * 3 + i); c.fillStyle = `rgb(${v},${v - 9},${v - 22})`; c.fillRect(i * 512 + (r % 2) * 256 - 256, r * 128, 512, 128); c.fillRect(i * 512 + (r % 2) * 256 + 768, r * 128, 512, 128); } c.drawImage(woodMap().image as HTMLCanvasElement, 0, 0, 1024, 512); }); m.repeat.set(5, 6); return m; })());
const Landing: React.FC<{ t: number }> = ({ t }) => {
  const c = CHEST;
  return (
    <>
      <mesh position={[1.15, LAND + 0.004, -0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.3, 0.62]} /><meshStandardMaterial color="#8E4A55" roughness={1} /></mesh>
      <Paint pos={[c.x, LAND + c.h / 2 - 0.02, c.z]} size={[c.w, c.h - 0.04, c.d]} color="#6E93A8" />{[0.09].map((y) => <Paint key={y} pos={[c.x, LAND + y + 0.02, c.z + 0.002]} size={[c.w + 0.002, 0.006, c.d]} color="#517287" />)}<Paint pos={[c.x, LAND + c.h - 0.02, c.z]} size={[c.w + 0.04, 0.045, c.d + 0.04]} color="#8FB2C4" />{[-1, 1].map((e) => <Paint key={e} pos={[c.x + e * 0.36, LAND + c.h / 2 - 0.02, c.z + 0.004]} size={[0.045, c.h - 0.04, c.d + 0.012]} color="#C99A55" />)}
      <mesh geometry={STAR} position={[c.x, LAND + 0.105, c.z + c.d / 2 + 0.008]}><meshStandardMaterial color="#F6EBD2" /></mesh>
      {<Lantern pos={LAMP} glow={inMemory(t) ? 0.42 : 0.55} />}
      <Parents pos={PHOTO} h={0.25} />
    </>
  );
};
const STAR = (() => { const s = new THREE.Shape(); for (let j = 0; j <= 10; j++) { const r = j % 2 ? 0.03 : 0.07, a = (j / 10) * Math.PI * 2 + Math.PI / 2; if (j) s.lineTo(r * Math.cos(a), r * Math.sin(a)); else s.moveTo(r * Math.cos(a), r * Math.sin(a)); } return new THREE.ShapeGeometry(s); })();
/** The lamp that dies, hanging over the stairs. */
const Pendant: React.FC<{ t: number }> = ({ t }) => { const on = lights(t); return (
  <group position={[-0.35, 4.9, -0.2]}><mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.006, 0.006, 0.9, 6]} /><meshBasicMaterial color="#2A2320" /></mesh><mesh position={[0, -0.93, 0]} castShadow><coneGeometry args={[0.24, 0.2, 32, 1, true]} /><meshStandardMaterial color="#C97F6E" side={THREE.DoubleSide} roughness={0.8} /></mesh><mesh position={[0, -1.0, 0]}><sphereGeometry args={[0.06, 18, 14]} /><meshBasicMaterial color={on > 0.2 ? '#FFF0C8' : '#5B5A62'} /></mesh>{on > 0 && <Glow pos={[0, -1.0, 0.1]} size={1.6} k={0.75 * on} />}</group>); };

/** The memory: the same house, warmer and a little faded, with soft edges (the look the memories have in "Planks"). */
const Memory: React.FC<{ on: boolean; since: number; children: React.ReactNode }> = ({ on, since, children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: on ? 'sepia(0.32) saturate(1.2) brightness(0.98) contrast(1.02)' : 'none' }}>{children}</AbsoluteFill>
    {on && <AbsoluteFill style={{ background: 'radial-gradient(ellipse 64% 54% at 50% 50%, rgba(255,226,170,0) 48%, rgba(255,226,176,.42) 100%, rgba(255,232,190,.75) 130%)' }} />}
    {on && <AbsoluteFill style={{ backgroundColor: '#FFE9C4', opacity: 0.7 * (1 - seg(since, 0, 0.22)) }} />}
  </AbsoluteFill>
);
/** Colours of the walls, sequence by sequence (see the colour script in hold.story.ts). */
const PAPER = { night: '#56678A', dark: '#3E4A66', warm: '#D9A878', red: '#8A4048', gold: '#C08A66' };
export const Hold: React.FC = () => {
  const t = useCurrentFrame() / FPS + 1e-7, cam = view(t), B = brother(t), S = sister(t), k = cat(t), f = faces(t), H = hands(t), past = inMemory(t), z = flash(t), g = gate(t);
  const red = t >= NEVER && t < LOW ? 1 : 0, under = t >= LOW && t < CLIMB ? 1 : 0, both = t >= HOLD && t < SEE ? 1 : 0, close = t >= TOUCH && t < LET + 1.7 ? 1 : 0, gold = t >= SEE ? 1 : 0, end = t >= LAST ? 1 : 0, night = past ? 0 : 1, black = both * seg(t, HOLD + 1.1, HOLD + 1.5);
  const paper_ = past ? PAPER.warm : red ? PAPER.red : gold ? PAPER.gold : both ? PAPER.dark : PAPER.night, warmHand = close || both;
  const nb = world(B, KB, solve(B.pose).head), ns = world(S, KS, solve(S.pose).head), face: V3 = past ? mix(nb, ns, 0.5) : red ? ns : gold ? (end ? [0.3, LAND + 0.6, 0.3] : [0.85, LAND + 0.7, -0.3]) : nb, crack = clamp((g - 0.2) / 0.6);
  const picture = (
    <>
      <Stage cam={cam} bg={past ? '#4A3024' : gold ? '#2A1C22' : '#0D1424'} fog={[14, 30]} ambient={(past ? 0.75 : gold ? 0.42 : under ? 0.42 : both ? 0.34 : 0.5) + 1.3 * z}>
        <Wall color={blend(paper_, '#DCE6FF', 0.5 * z * night)} /><RoundWindow t={t} /><HerRoom t={t} /><Stairs /><Corner /><Landing t={t} /><Pendant t={t} />
        {past && <><Spot from={[-0.4, 5.0, 2.8]} at={[0.8, 1.7, -0.4]} color="#FFC98A" power={78} angle={0.55} beam={0} /><directionalLight position={[1.5, 3, 5]} color="#FFE2BC" intensity={0.7} /><pointLight position={[1.15, LAND + 0.95, -0.15]} color="#FFB060" intensity={0.7} distance={2.6} /></>}
        {!past && <>
          <Spot from={[-2.6, 5.4, 4.2]} at={end ? [0.3, 1.5, -0.2] : [-0.5, 0.9, -0.2]} color={blend('#A9C0EE', '#FFFFFF', z)} power={(gold ? 20 : red ? 18 : both ? 24 : 40) + 230 * z} angle={0.62} beam={0} />
          <directionalLight position={[-2, 3, 6]} color={gold ? '#FFD9B0' : '#A9C1F2'} intensity={gold ? 0.35 : both ? 0.12 : 0.3} />
          <pointLight position={[FLAME[0], FLAME[1] + 0.12, FLAME[2]]} color="#FFA64E" intensity={gold ? 2.6 : 1.5} distance={7} decay={1.35} /><LanternOnWall k={(gold ? 0.62 : 0.5) * (1 - 0.55 * black)} g={g} />
          {/* what comes out of her room: the only warm thing of the night */}
          <pointLight position={[0.92, LAND + 0.72, -0.38]} color="#FFB468" intensity={(warmHand ? 0.62 : 0.3) * crack * (1 - 0.35 * black) * (gold ? 0 : 1)} distance={1.5} decay={1.2} />
        </>}
        {/* a soft light that follows the face or the hands, so that they stay readable in the dark */}
        <pointLight position={end ? [-0.55, LAND + 0.85, 0.8] : warmHand ? [0.62, LAND + 0.95, 0.55] : [face[0] + (gold ? 0.05 : -0.2), face[1] + 0.35, face[2] + (under ? 1.5 : 1.9)]} color={past || red || gold ? '#FFE3C4' : warmHand ? '#FFE9D2' : '#D5E1FF'} intensity={past ? 1.9 : red ? 2.6 : gold ? 2.7 : both ? mix(1.5, 1.05, black) : close ? 1.6 : under ? 3.2 : 4.0} distance={5} />
        {end > 0 && <pointLight position={[0.75, LAND + 0.32, 0.42]} color="#FFC070" intensity={1.0} distance={2.4} decay={1.3} />}
        <Rim from={[2.5, 4, -3]} color={past || gold ? '#FFD9A0' : '#9FBCFF'} power={0.8} />
        <WallShadow t={t} k={(gold ? 0.8 : 0.88) * night} />
        {(k.where !== 'behind') && <Kitten c={k} t={t} scale={KIT} blink={end ? asleep(t) : blinkOn(t, [SEE + 1.2, SEE + 2.9, GIVE + 0.7, GIVE + 1.9])} />}
        <Blanket t={t} lit={end ? 0.75 : under ? 0.42 : past ? 0.1 : 0.32} />
        <group scale={KB}><Stickman actor={B} outline={0.006 / KB} face={f.brother} time={t} blink={Math.max(eyesShut(t), blinkOn(t, [0.9, 2.2, 3.9, 6.3, 14.1, 20.6, 22.0, 24.0, 25.6, 27.1, 28.4, 29.7, 33.4, 34.9, 37.3, 40.2, 41.9, 43.1]))} /></group>
        <group scale={KS}><Stickman actor={S} outline={0.006 / KS} face={f.sister} time={t} blink={end ? Math.max(asleep(t), blinkOn(t, [LAST + 0.4])) : blinkOn(t, [2.05, 3.5, 11.3, 16.3, 17.6, 29.6, 32.4, 34.0, 35.1, 36.9, 38.1])} /><OnHead actor={S}><Pigtails t={t} /></OnHead></group>
        {[...H.boy, ...H.girl].map((h, i) => <Fingers key={i} h={h} />)}
      </Stage>
      <Grade vignette={past ? 0.4 : gold ? 0.5 : both ? 0.6 : 0.62} warm={past ? 0.25 : gold ? 0.35 : 0} />
    </>
  );
  void CLIMB; void RISE; void STEP;
  return <><Memory on={past} since={t - MEM}>{picture}</Memory><TextLayer cues={hold.text} t={t} cam={cam} /></>;
};
