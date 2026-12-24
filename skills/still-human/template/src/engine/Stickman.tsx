import { useMemo } from 'react';
import * as THREE from 'three';
import { C } from './brand';
import { rnd, type V3 } from './ease';
import type { Face } from './face.ts';
import { add, BODY, len, mul, solve, sub, type Actor } from './rig';

const UP = new THREE.Vector3(0, 1, 0);
type Look = { color: string; outline: number };

const Bone: React.FC<{ a: V3; b: V3; r: number } & Look> = ({ a, b, r, color, outline }) => {
  const d = sub(b, a), L = Math.round(len(d) * 1e4) / 1e4;
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...d).normalize()), [d[0], d[1], d[2]]);
  return (
    <group position={mul(add(a, b), 0.5)} quaternion={q}>
      <mesh castShadow receiveShadow>
        <capsuleGeometry args={[r, L, 8, 20]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      {outline > 0 && (
        <mesh>
          <capsuleGeometry args={[r + outline, L, 6, 16]} />
          <meshBasicMaterial color="#050608" side={THREE.BackSide} />
        </mesh>
      )}
    </group>
  );
};

const INK = '#14181F', HEAD = BODY.head;
/** A drawn line that follows the curve of the head. Points are x, y on the face. */
const Stroke: React.FC<{ pts: [number, number][]; r: number; color?: string; out?: number }> = ({ pts, r, color = INK, out = 0.002 }) => {
  const key = pts.map((p) => p.map((v) => v.toFixed(4)).join()).join('|');
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, Math.sqrt(Math.max(0.0004, (HEAD + out) ** 2 - x * x - y * y))))), 14, r, 8), [key, r, out]);
  const end = pts[pts.length - 1], z = (p: [number, number]) => Math.sqrt(Math.max(0.0004, (HEAD + out) ** 2 - p[0] ** 2 - p[1] ** 2));
  return <><mesh geometry={geo}><meshBasicMaterial color={color} /></mesh>{[pts[0], end].map((p, i) => <mesh key={i} position={[p[0], p[1], z(p)]}><sphereGeometry args={[r, 10, 8]} /><meshBasicMaterial color={color} /></mesh>)}</>;
};
/** Brows, eyes, mouth and tears. Bigger than the two neutral dots, because a feeling must be read on a phone. */
const Expression: React.FC<{ face: Face; t: number; blink: number }> = ({ face: f, t, blink }) => {
  const open = Math.max(0, f.open), w = 0.036 + 0.018 * Math.abs(f.smile), my = -0.07, bend = 0.026 * f.smile;
  return (
    <>
      {[-1, 1].map((e) => {
        const x = e * 0.056, brow = 0.074 + 0.02 * f.lift, tilt = 0.02 * f.brow;
        return (
          <group key={e}>
            {f.joy > 0.5
              ? <Stroke pts={[[x - 0.026, 0.006], [x - 0.014, 0.024], [x, 0.03], [x + 0.014, 0.024], [x + 0.026, 0.006]]} r={0.0065} />
              : <mesh position={[x, 0.014, Math.sqrt(HEAD ** 2 - x * x) - 0.004]} scale={[0.02 + 0.003 * f.wide, 0.031 * (1 + 0.32 * f.wide) * Math.max(0.12, 1 - blink), 0.011]}><sphereGeometry args={[1, 18, 14]} /><meshBasicMaterial color={INK} /></mesh>}
            {f.joy <= 0.5 && blink < 0.5 && <mesh position={[x + 0.007, 0.028, Math.sqrt(HEAD ** 2 - x * x) + 0.006]}><sphereGeometry args={[0.0052, 10, 8]} /><meshBasicMaterial color="#FFFFFF" /></mesh>}
            <Stroke pts={[[x - e * 0.028, brow + tilt], [x, brow + 0.004], [x + e * 0.028, brow - tilt]]} r={0.0058} />
            {f.tears > 0.05 && <Stroke color="#7CCBFF" out={0.005} pts={[[x + e * 0.004, -0.018], [x + e * 0.01, -0.018 - 0.045 * f.tears], [x + e * 0.012, -0.022 - 0.085 * f.tears]]} r={0.0055 + 0.003 * f.tears} />}
            {f.tears > 0.15 && [0, 1].map((i) => { // drops that run down the cheek, then fall
              const u = (t * 0.85 + i * 0.5 + (e > 0 ? 0.23 : 0) + rnd(i + 3) * 0.1) % 1, on = u < 0.55, y = on ? -0.02 - 0.19 * u : -0.1245 - 1.5 * (u - 0.55) ** 2 - 0.1 * (u - 0.55), cx = x + e * 0.012;
              return <mesh key={i} position={[cx, y, (on ? Math.sqrt(Math.max(0.001, HEAD ** 2 - cx * cx - y * y)) : 0.09 + 0.02 * u) + 0.008]} scale={[1, 1.35, 1].map((v) => v * (0.008 + 0.006 * f.tears) * (u > 0.9 ? (1 - u) * 10 : 1)) as V3}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#8ED4FF" /></mesh>;
            })}
          </group>
        );
      })}
      {open > 0.08
        ? <><mesh position={[0, my + 0.3 * bend, Math.sqrt(HEAD ** 2 - my * my) - 0.006]} rotation={[0.42, 0, 0]} scale={[w * (0.62 + 0.3 * Math.max(0, f.smile)), 0.008 + 0.03 * open, 0.012]}><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#3A1218" /></mesh>
          {f.smile > 0.3 && <mesh position={[0, my - 0.012 * open, Math.sqrt(HEAD ** 2 - my * my) + 0.001]} rotation={[0.42, 0, 0]} scale={[w * 0.5, 0.012 * open, 0.008]}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#D9626B" /></mesh>}</>
        : <Stroke pts={[[-w, my + bend], [-w * 0.5, my + bend * 0.25], [0, my], [w * 0.5, my + bend * 0.25], [w, my + bend]]} r={0.0062} />}
    </>
  );
};

/** The years, drawn with one thing only: hair on the lip, the brows and the chin that turns grey, then white. 0 = none. */
const Years: React.FC<{ age: number }> = ({ age }) => {
  const white = new THREE.Color('#3F434E').lerp(new THREE.Color('#FBFBF7'), Math.min(1, Math.max(0, (age - 0.45) / 0.5))), old = Math.max(0, (age - 0.6) / 0.4), on = (x: number, y: number, out = 0) => Math.sqrt(Math.max(0.0004, (HEAD + out) ** 2 - x * x - y * y));
  const Tuft: React.FC<{ x: number; y: number; r: V3; tilt?: number; z?: number }> = ({ x, y, r, tilt = 0, z }) => <mesh position={[x, y, z ?? on(x, y)]} rotation={[0, 0, tilt]} scale={r} castShadow><sphereGeometry args={[1, 18, 12]} /><meshStandardMaterial color={white} roughness={1} /></mesh>;
  return (
    <>
      {[-1, 1].map((e) => <group key={e}>
        <Tuft x={e * 0.03} y={-0.035} r={[0.036, 0.0125, 0.014]} tilt={-e * 0.28} />
        <Tuft x={e * 0.157} y={0.005} z={-0.005} r={[0.022, 0.05, 0.05]} />{old > 0 && <Tuft x={e * 0.15} y={0.055} z={-0.055} r={[0.03 * old, 0.05 * old, 0.055 * old]} />}
        {old > 0 && <Stroke pts={[[e * 0.028, 0.093], [e * 0.056, 0.1], [e * 0.086, 0.09]]} r={0.009 * old} color={`#${white.getHexString()}`} out={0.004} />}
      </group>)}
      {old > 0 && Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + ((i - 5) / 5) * 1.12, x = 0.128 * Math.cos(a), y = 0.128 * Math.sin(a); return <Tuft key={i} x={x} y={y - 0.012 * old} z={on(x, y) - 0.012} r={[0.03 * old, 0.036 * old * (1 + 0.45 * Math.cos((i - 5) / 3.2)), 0.026 * old]} />; })}
    </>
  );
};

/** age 0..1: moustache, then white hair and beard (see Years). face + time: full expression (see face.ts); without it, two quiet dots. outline: dark contour in metres (0 = none). eyes: two tiny marks that make the gaze readable; false = blank head. */
export const Stickman: React.FC<{ actor: Actor; color?: string; outline?: number; eyes?: boolean; blink?: number; face?: Face; time?: number; age?: number }> = ({
  actor, color = C.ivory, outline = 0.009, eyes = true, blink = 0, face, time = 0, age = 0,
}) => {
  const s = solve(actor.pose), p = actor.pose, B = BODY, k = { color, outline };
  return (
    <group position={actor.pos} rotation={[0, actor.yaw, 0]}>
      <Bone a={s.hip} b={s.mid} r={B.rTorso} {...k} />
      <Bone a={s.mid} b={s.chest} r={B.rTorso} {...k} />
      <Bone a={s.chest} b={s.head} r={0.036} {...k} />
      <Bone a={s.shL} b={s.armL.mid} r={B.rLimb} {...k} />
      <Bone a={s.armL.mid} b={s.armL.end} r={B.rLimb * 0.94} {...k} />
      <Bone a={s.shR} b={s.armR.mid} r={B.rLimb} {...k} />
      <Bone a={s.armR.mid} b={s.armR.end} r={B.rLimb * 0.94} {...k} />
      <Bone a={s.hipL} b={s.legL.mid} r={B.rLimb * 1.1} {...k} />
      <Bone a={s.legL.mid} b={s.legL.end} r={B.rLimb} {...k} />
      <Bone a={s.hipR} b={s.legR.mid} r={B.rLimb * 1.1} {...k} />
      <Bone a={s.legR.mid} b={s.legR.end} r={B.rLimb} {...k} />
      <Bone a={s.legL.end} b={s.toeL} r={0.05} {...k} />
      <Bone a={s.legR.end} b={s.toeR} r={0.05} {...k} />
      {[s.armL.end, s.armR.end].map((h, i) => (
        <mesh key={i} position={h} castShadow><sphereGeometry args={[B.rHand, 20, 16]} /><meshStandardMaterial color={color} roughness={0.62} /></mesh>
      ))}
      <group position={s.head} rotation={new THREE.Euler(p.lean * 0.5 + p.curl * 0.5 + p.headPitch, p.twist + p.headYaw, -p.headRoll - p.side, 'YXZ')}>
        <mesh castShadow receiveShadow><sphereGeometry args={[B.head, 40, 32]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
        {outline > 0 && <mesh><sphereGeometry args={[B.head + outline, 32, 24]} /><meshBasicMaterial color="#050608" side={THREE.BackSide} /></mesh>}
        {age > 0.05 && <Years age={age} />}
        {face && <Expression face={face} t={time} blink={blink} />}
        {eyes && !face && [-1, 1].map((e) => (
          <mesh key={e} position={[e * 0.052, 0.012, B.head * 0.935]} scale={[0.0135, 0.021 * Math.max(0.12, 1 - blink), 0.009]}>
            <sphereGeometry args={[1, 14, 12]} /><meshStandardMaterial color="#14181F" roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Blinks that mean something: one per change of thought or large shift of gaze, at the given times. */
export const blinkOn = (t: number, times: number[]) => { const a = times.find((x) => t >= x && t < x + 0.2); return a === undefined ? 0 : Math.sin(((t - a) / 0.2) * Math.PI); };
/** Regular blinks, for background figures and long neutral holds. Natural blink amount (0..1) at time t; use a different seed per character. */
export const blinkAt = (t: number, seed = 0) => {
  const phase = (t + seed * 1.37) % (2.9 + (seed % 3) * 0.6);
  return phase < 0.16 ? Math.sin((phase / 0.16) * Math.PI) : 0;
};
