import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { neck } from '../engine/acting';
import { rnd, seg, type V3 } from '../engine/ease';
import { FPS } from '../engine/episode';
import { toWorld } from '../engine/rig';
import { ContactShadow, Rim, Sky, Spot, Stage } from '../engine/Stage';
import { blinkAt, Stickman } from '../engine/Stickman';
import { Debris, Mist, WindLines, WindScarf } from '../engine/WindScene';
import { Glow, Grade, Grass, Hills, woodMap } from '../engine/world';
import { faces, friend, POST, view, walker, wind } from './gale.timing.ts';

const tint = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
/** Loose stones along the edge: near ones cross the picture faster than the hills, which is what gives speed. */
const ROCKS = Array.from({ length: 70 }, (_, i) => ({ x: (rnd(i) - 0.5) * 34, front: i % 2 === 0, s: 0.1 + 0.32 * rnd(i + 40) ** 2, r: rnd(i + 80) * 6 }));

/** The drop: broken rock down to the mist. */
const CLIFF = Array.from({ length: 150 }, (_, i) => ({ p: [(rnd(i + 300) - 0.5) * 30, -0.9 - 7 * rnd(i + 400), 0.75 + 0.5 * rnd(i + 500)] as V3, s: [0.5 + 0.9 * rnd(i + 600), 0.35 + 0.8 * rnd(i + 700), 0.35] as V3, r: rnd(i + 800) * 0.6 }));

export const Gale: React.FC = () => {
  const t = useCurrentFrame() / FPS, A = walker(t), B = friend(t), v = view(t), F = faces(t), f = wind(t).force, calm = seg(t, 6.9, 8.6), low = tint('#7F93B5', '#F0C79A', calm), swing = -Math.atan(1.5 * f) + 0.12 * f * Math.sin(t * 8);
  const box: V3 = [9, 4, 4], at: V3 = [v.look[0], 1.5, 0.4], lamp: V3 = [POST[0] - 0.3 + 0.2 * Math.sin(swing), 1.86 - 0.2 * Math.cos(swing), POST[2]];
  return (
    <>
      <Stage bg={low} fog={[12, 75]} ambient={0.9} cam={v}>
        <group position={v.pos}><Sky high={tint('#26365E', '#6E8FC0', calm)} low={low} /></group>
        <group position={[0, -6.5, -6]} scale={[1.7, 1.5, 1]}><Hills near={tint('#2C3D5E', '#5A6B86', calm)} far={tint('#5F7499', '#C6B2A6', calm)} /></group>
        <Spot from={[4.5, 6, 6]} at={[0.2, 0.8, 0]} color={tint('#DCE6F6', '#FFE2B8', calm)} power={210} angle={0.5} beam={0} />
        <Rim from={[-3, 4, -5]} color="#BFD2F2" power={2} />
        <pointLight position={lamp} color="#FFB45E" intensity={2.4} distance={4} />
        {/* the ridge: narrow, with nothing on either side */}
        <mesh position={[0, -4, -0.2]} receiveShadow castShadow><boxGeometry args={[60, 8, 2.3]} /><meshStandardMaterial color="#6A7283" roughness={1} /></mesh>
        {CLIFF.map((c, i) => <mesh key={i} position={c.p} rotation={[c.r, c.r * 2, c.r * 3]} scale={c.s} receiveShadow castShadow><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={['#717A8C', '#5C6577', '#828A99'][i % 3]} roughness={1} /></mesh>)}
        <directionalLight position={[8, 3, 12]} color="#C9D6EE" intensity={0.7} />
        {ROCKS.map((r, i) => <mesh key={i} position={[r.x, r.front ? -0.02 - r.s * 0.2 : 0, r.front ? 0.92 : -1.25]} rotation={[r.r, r.r * 2, r.r]} scale={r.s} castShadow receiveShadow><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 3 ? '#6B7384' : '#4C5464'} roughness={1} /></mesh>)}
        <group position={[0, 0, -0.75]} scale={[1, 1, 0.1]}><Grass color={tint('#8C9A6A', '#C2AE6C', calm)} count={900} clear={[0, 0]} wind={wind} t={t} /></group>
        <mesh position={[POST[0], 0.98, POST[2]]} castShadow><cylinderGeometry args={[0.045, 0.055, 1.96, 14]} /><meshStandardMaterial color="#6D4C35" map={woodMap()} /></mesh>
        <mesh position={[POST[0] - 0.16, 1.88, POST[2]]} castShadow><boxGeometry args={[0.4, 0.045, 0.05]} /><meshStandardMaterial color="#6D4C35" map={woodMap()} /></mesh>
        <mesh position={lamp} rotation={[0, 0, swing]} castShadow><cylinderGeometry args={[0.05, 0.06, 0.13, 14]} /><meshStandardMaterial color="#FFD08A" emissive="#FFB04E" emissiveIntensity={1.6} /></mesh>
        <Glow pos={lamp} size={0.95} k={0.75} />
        <Stickman actor={A} face={F.walker} blink={blinkAt(t, 1)} time={t} />
        <Stickman actor={B} face={F.friend} color="#C9D8EE" blink={blinkAt(t, 2)} time={t} />
        <WindScarf neckAt={toWorld(A, neck(A.pose))} wind={wind} t={t} color="#D9483B" stripe="#F4D9B0" />
        <WindScarf neckAt={toWorld(B, neck(B.pose))} wind={wind} t={t} color="#E2A63A" stripe="#FFF1D2" seed={1.4} />
        <ContactShadow pos={A.pos} size={[0.8, 0.5]} /><ContactShadow pos={B.pos} size={[0.8, 0.5]} />
        <Mist t={t} wind={wind} at={[v.look[0], -1.2, -2.5]} box={[22, 3, 5]} size={4.5} count={16} opacity={0.45} color={tint('#C6D3E6', '#FBE3C6', calm)} />
        <Mist t={t} wind={wind} at={[v.look[0], 4.2, -9]} box={[34, 5, 6]} size={8} count={14} seed={9} opacity={0.55 * (1 - calm)} color="#3A4968" />
        <Mist t={t} wind={wind} at={[v.look[0], -6, 3]} box={[34, 3, 6]} size={7} count={16} seed={12} opacity={0.6} color="#A9B9D4" />
        <Debris t={t} wind={wind} at={[v.look[0], 1.3, 2.4]} box={[6, 3, 1]} count={9} size={0.05} seed={7} />
        <Debris t={t} wind={wind} at={at} box={box} count={60} size={0.055} colors={['#D08A45', '#8F5A35', '#E3B062']} />
        <WindLines t={t} wind={wind} eye={v.pos} at={at} box={box} />
      </Stage>
      <Grade vignette={0.4} warm={0.8 * calm} />
    </>
  );
};
