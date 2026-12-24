import { WorldText } from './type/WorldText';
import { useMemo } from 'react';
import * as THREE from 'three';
import { C } from './brand';
import { rnd, type V3 } from './ease';
import { canopy, UMBRELLA } from './props.geometry.ts';

type P = { pos?: V3; yaw?: number };
export const Box: React.FC<{ pos: V3; size: V3; color: string; rough?: number; rot?: V3 }> = ({ pos, size, color, rough = 0.8, rot }) => (
  <mesh position={pos} rotation={rot} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={rough} /></mesh>
);
const Rod: React.FC<{ a: V3; b: V3; r: number; color: string }> = ({ a, b, r, color }) => {
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length();
  return (
    <mesh position={A.clone().addScaledVector(D, 0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())} castShadow>
      <cylinderGeometry args={[r, r, L, 14]} /><meshStandardMaterial color={color} roughness={0.5} metalness={0.3} />
    </mesh>
  );
};

export const BENCH_SEAT = 0.44;
/** Faces +Z. Origin is the ground under the front half of the seat, where the sitter's hips go. */
export const Bench: React.FC<P & { width?: number }> = ({ pos = [0, 0, 0], yaw = 0, width = 1.3 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    {[-0.13, 0.0, 0.13].map((z) => <Box key={z} pos={[0, BENCH_SEAT - 0.02, z]} size={[width, 0.04, 0.115]} color="#6B4A33" />)}
    {[0.62, 0.77].map((y, i) => <Box key={y} pos={[0, y, -0.25 - i * 0.03]} size={[width, 0.11, 0.035]} color="#6B4A33" rot={[-0.18, 0, 0]} />)}
    {[-1, 1].map((s) => (
      <group key={s} position={[s * (width / 2 - 0.12), 0, 0]}>
        <Rod a={[0, 0, 0.16]} b={[0, 0.41, 0.13]} r={0.018} color="#23272E" />
        <Rod a={[0, 0, -0.2]} b={[0, 0.41, -0.18]} r={0.018} color="#23272E" />
        <Rod a={[0, 0.4, -0.18]} b={[0, 0.85, -0.31]} r={0.018} color="#23272E" />
      </group>
    ))}
  </group>
);

/** The lamp only glows: add a <Spot from={[x, height - 0.12, z + 0.38]}> for the actual light. */
export const StreetLamp: React.FC<P & { glow?: number; height?: number }> = ({ pos = [0, 0, 0], yaw = 0, glow = 1, height: h = 2.95 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <Rod a={[0, 0, 0]} b={[0, h - 0.05, 0]} r={0.032} color="#262B33" />
    <Rod a={[0, h - 0.07, 0]} b={[0, h, 0.36]} r={0.022} color="#262B33" />
    <mesh position={[0, h - 0.06, 0.38]}><coneGeometry args={[0.15, 0.13, 24, 1, true]} /><meshStandardMaterial color="#262B33" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, h - 0.11, 0.38]}><sphereGeometry args={[0.06, 20, 16]} /><meshBasicMaterial color={new THREE.Color('#FFD9A8').multiplyScalar(0.4 + 0.6 * glow)} /></mesh>
  </group>
);

export { canopy, UMBRELLA };
/** grip = world position of the hand; axis = direction of the shaft (toward the canopy). */
export const Umbrella: React.FC<{ grip: V3; axis: V3; color?: string }> = ({ grip, axis, color = C.rose }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...axis).normalize());
  const geo = useMemo(() => {
    // Eight panels, scalloped at the rim.
    const g = new THREE.SphereGeometry(1, 64, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y = a.getY(i), z = a.getZ(i), r = Math.hypot(x, z), th = Math.atan2(z, x);
      const sag = Math.abs(Math.sin(th * 4)) * r;
      a.setXYZ(i, x * (1 - 0.05 * sag), y + 0.045 * sag * r, z * (1 - 0.05 * sag));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const s = UMBRELLA.r / 0.97;
  return (
    <group position={grip} quaternion={q}>
      <Rod a={[0, -UMBRELLA.below, 0]} b={[0, UMBRELLA.above + 0.07, 0]} r={0.011} color="#C9CED6" />
      <mesh position={[0.035, -UMBRELLA.below, 0]} rotation={[Math.PI, 0, 0]}><torusGeometry args={[0.035, 0.014, 10, 20, Math.PI]} /><meshStandardMaterial color="#5A3B28" /></mesh>
      <mesh geometry={geo} position={[0, UMBRELLA.above - s * 0.52, 0]} scale={[s, s * 0.55, s]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Distant buildings with a few lit windows. */
export const Skyline: React.FC<{ z?: number; seed?: number; lit?: number }> = ({ z = -9, seed = 1, lit = 0.22 }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 11; i++) {
    const w = 1.5 + rnd(seed + i) * 1.1, h = 3.5 + rnd(seed + i * 3.3) * 5, x = (i - 5) * 1.9, d = z - rnd(seed + i * 7) * 2;
    out.push(<mesh key={i} position={[x, h / 2, d]}><boxGeometry args={[w, h, 1]} /><meshBasicMaterial color={i % 2 ? '#101A29' : '#0D1521'} fog={false} /></mesh>);
    for (let r = 0; r < Math.floor(h / 0.55) - 1; r++) for (let c = 0; c < 4; c++) if (rnd(seed + i * 91 + r * 13 + c * 5) < lit)
      out.push(<mesh key={`${i}-${r}-${c}`} position={[x + (c - 1.5) * (w / 4.6), 0.7 + r * 0.55, d + 0.51]}><planeGeometry args={[0.15, 0.22]} /><meshBasicMaterial color={rnd(i + r + c) > 0.3 ? '#8A6A45' : '#3D5678'} fog={false} /></mesh>);
  }
  return <>{out}</>;
};

export const Chair: React.FC<P & { color?: string }> = ({ pos = [0, 0, 0], yaw = 0, color = '#5D4636' }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <Box pos={[0, 0.42, 0]} size={[0.42, 0.04, 0.42]} color={color} />
    <Box pos={[0, 0.76, -0.2]} size={[0.42, 0.26, 0.03]} color={color} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <Rod key={`${x}${z}`} a={[x * 0.18, 0, z * 0.18]} b={[x * 0.18, z < 0 ? 0.85 : 0.41, z * 0.19]} r={0.018} color={color} />)}
  </group>
);
export const Table: React.FC<P & { size?: [number, number] }> = ({ pos = [0, 0, 0], yaw = 0, size = [1.1, 0.65] }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <Box pos={[0, 0.72, 0]} size={[size[0], 0.045, size[1]]} color="#6B4A33" />
    {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Rod key={`${x}${z}`} a={[x * (size[0] / 2 - 0.06), 0, z * (size[1] / 2 - 0.06)]} b={[x * (size[0] / 2 - 0.06), 0.7, z * (size[1] / 2 - 0.06)]} r={0.024} color="#4C3424" />))}
  </group>
);
/** Hinged on its left edge; open in radians. */
export const Door: React.FC<P & { open?: number; color?: string }> = ({ pos = [0, 0, 0], yaw = 0, open = 0, color = '#8A929D' }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <Box pos={[-0.48, 1.05, 0]} size={[0.07, 2.1, 0.12]} color="#3A414B" /><Box pos={[0.48, 1.05, 0]} size={[0.07, 2.1, 0.12]} color="#3A414B" /><Box pos={[0, 2.13, 0]} size={[1.03, 0.07, 0.12]} color="#3A414B" />
    <group position={[-0.445, 0, 0]} rotation={[0, -open, 0]}>
      <Box pos={[0.445, 1.04, 0]} size={[0.88, 2.07, 0.045]} color={color} />
      {[0.55, 1.5].map((y) => <Box key={y} pos={[0.445, y, 0.026]} size={[0.6, 0.72, 0.012]} color="#79818C" />)}
      <mesh position={[0.8, 1.0, 0.055]}><sphereGeometry args={[0.032, 16, 12]} /><meshStandardMaterial color="#D8B384" metalness={0.6} roughness={0.35} /></mesh>
    </group>
  </group>
);
export const WindowPane: React.FC<P & { color?: string }> = ({ pos = [0, 1.5, 0], yaw = 0, color = '#2C4A74' }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <mesh><planeGeometry args={[0.8, 0.95]} /><meshBasicMaterial color={color} /></mesh>
    {[-0.4, 0, 0.4].map((x) => <Box key={x} pos={[x, 0, 0.01]} size={[0.035, 0.98, 0.04]} color="#3A414B" />)}
    {[-0.48, 0, 0.48].map((y) => <Box key={y} pos={[0, y, 0.01]} size={[0.83, 0.035, 0.04]} color="#3A414B" />)}
  </group>
);
/** Put it at the hand's world position with the holder's yaw: the screen faces the holder and lights them. */
export const Phone: React.FC<{ pos: V3; yaw: number; tilt?: number; glow?: number }> = ({ pos, yaw, tilt = 0.6, glow = 1 }) => (
  <group position={pos} rotation={[-tilt, yaw + Math.PI, 0, 'YXZ']}>
    <Box pos={[0, 0, 0]} size={[0.085, 0.165, 0.012]} color="#15181D" rough={0.3} />
    <mesh position={[0, 0, 0.0075]}><planeGeometry args={[0.074, 0.15]} /><meshBasicMaterial color={new THREE.Color('#A9CBFF').multiplyScalar(0.08 + 0.92 * glow)} /></mesh>
    <pointLight position={[0, 0, 0.12]} color="#A9CBFF" intensity={0.25 * glow} distance={1.6} />
  </group>
);
export const Puddle: React.FC<{ pos: V3; size?: [number, number]; ripples?: { at: number; x: number }[]; t: number }> = ({ pos, size = [0.34, 0.24], ripples = [], t }) => (
  <group position={[pos[0], 0, pos[2]]}>
    <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[size[0], size[1], 1]}><circleGeometry args={[1, 48]} /><meshStandardMaterial color="#33557F" roughness={0.12} metalness={0.35} emissive="#132A47" /></mesh>
    {ripples.flatMap((r, i) => [0, 0.18, 0.36].map((d) => {
      const k = (t - r.at - d) / 1.1;
      return k > 0 && k < 1 ? <mesh key={`${i}${d}`} position={[r.x, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.05 + 0.2 * k, 0.04 + 0.14 * k, 1]}><ringGeometry args={[0.93, 1, 40]} /><meshBasicMaterial color="#CFE2FF" transparent opacity={0.7 * (1 - k)} /></mesh> : null;
    }))}
  </group>
);
/** Ballistic droplets thrown up at `at`. */
export const Splash: React.FC<{ pos: V3; at: number; t: number; power?: number }> = ({ pos, at, t, power = 1 }) => {
  const u = t - at;
  if (u < 0 || u > 0.6) return null;
  return <>{Array.from({ length: Math.round(16 * power) + 4 }, (_, i) => {
    const a = rnd(i + 40) * Math.PI * 2, v = (0.4 + rnd(i + 70) * 0.7) * power, y = (1.1 + rnd(i + 90) * 1.1) * power * u - 4.9 * u * u;
    return y < 0 ? null : <mesh key={i} position={[pos[0] + Math.cos(a) * v * u, 0.01 + y, pos[2] + Math.sin(a) * v * u]}><sphereGeometry args={[0.011, 8, 6]} /><meshStandardMaterial color="#BFD8FF" roughness={0.2} /></mesh>;
  })}</>;
};
/** Bedside or desk lamp. pos = point on the table; the switch is on the stem at y + 0.24. on: 0..1. Lights the scene itself. */
export const TableLamp: React.FC<{ pos: V3; on: number; power?: number }> = ({ pos, on, power = 2.6 }) => (
  <group position={pos}>
    <mesh position={[0, 0.015, 0]} castShadow><cylinderGeometry args={[0.075, 0.085, 0.03, 28]} /><meshStandardMaterial color="#3A2E27" roughness={0.5} /></mesh>
    <Rod a={[0, 0, 0]} b={[0, 0.36, 0]} r={0.013} color="#8C6B47" />
    <mesh position={[0, 0.43, 0]}><cylinderGeometry args={[0.085, 0.15, 0.2, 32, 1, true]} /><meshStandardMaterial color="#CDB79A" emissive="#FFB061" emissiveIntensity={1.15 * on} side={THREE.DoubleSide} roughness={0.9} /></mesh>
    <pointLight position={[0, 0.45, 0]} color="#FFBE7C" intensity={power * on} distance={6} decay={1.7} />
  </group>
);
/** Five-pointed star that gives light. size = radius in metres. */
export const Star: React.FC<{ pos: V3; size?: number; glow?: number; light?: number; yaw?: number }> = ({ pos, size = 0.2, glow = 1, light = 2, yaw = 0 }) => {
  const shape = useMemo(() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.46 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; }, []);
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <mesh scale={size}><extrudeGeometry args={[shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }]} /><meshStandardMaterial color="#FFD690" emissive="#FFB24D" emissiveIntensity={0.9 * glow} roughness={0.5} /></mesh>
      <pointLight position={[0, 0, 0.35]} color="#FFC47A" intensity={light * glow} distance={7} decay={1.6} />
    </group>
  );
};
/** Cardboard box, pos = centre. The label is printed on the side facing +Z; print 0..1 makes it appear. */
export const Carton: React.FC<{ pos: V3; rot?: V3; size?: V3; label?: string; print?: number; color?: string }> = ({ pos, rot = [0, 0, 0], size: [w, h, d] = [0.44, 0.34, 0.44], label, print = 1, color = '#A97B4E' }) => (
  <group position={pos} rotation={rot}>
    <Box pos={[0, 0, 0]} size={[w, h, d]} color={color} rough={0.95} />
    <Box pos={[0, h / 2 - 0.001, 0]} size={[0.06, 0.006, d + 0.004]} color="#D9BE93" /><Box pos={[0, h / 2 - 0.045, d / 2]} size={[0.06, 0.09, 0.006]} color="#D9BE93" />
    {label && print > 0 && <WorldText pos={[0, -0.03, d / 2 + 0.006]} size={h * 0.6} depth={0} color="#17120C" tracking={0.03} opacity={print}>{label}</WorldText>}
  </group>
);
/** A light bulb held upright; dead: blackened glass. */
export const Bulb: React.FC<{ pos: V3; tilt?: number; dead?: boolean }> = ({ pos, tilt = 0, dead = true }) => (
  <group position={pos} rotation={[0, 0, tilt]}>
    <mesh position={[0, 0.045, 0]} castShadow><cylinderGeometry args={[0.022, 0.018, 0.05, 20]} /><meshStandardMaterial color="#B9BEC6" metalness={0.7} roughness={0.35} /></mesh>
    <mesh position={[0, 0.115, 0]} castShadow><sphereGeometry args={[0.052, 28, 20]} /><meshStandardMaterial color={dead ? '#8A8178' : '#FFE2B5'} emissive={dead ? '#000000' : '#FFC27A'} roughness={0.12} transparent opacity={0.92} /></mesh>
    {dead && <mesh position={[0, 0.115, 0]}><sphereGeometry args={[0.053, 24, 12, 0, Math.PI * 2, 0, 1.15]} /><meshStandardMaterial color="#17130F" roughness={0.5} /></mesh>}
  </group>
);
/** Wall in the XY plane with a rectangular opening [x0, x1, y0, y1]; frame = window bars and sill, or a bare door hole. */
export const WallWithHole: React.FC<P & { x: [number, number]; h?: number; hole: [number, number, number, number]; color?: string; frame?: boolean }> = ({ pos = [0, 0, 0], yaw = 0, x, h = 2.7, hole: [a, b, lo, hi], color = '#3B4454', frame = true }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <Box pos={[(x[0] + a) / 2, h / 2, 0]} size={[a - x[0], h, 0.1]} color={color} /><Box pos={[(b + x[1]) / 2, h / 2, 0]} size={[x[1] - b, h, 0.1]} color={color} />
    {lo > 0 && <Box pos={[(a + b) / 2, lo / 2, 0]} size={[b - a, lo, 0.1]} color={color} />}<Box pos={[(a + b) / 2, (hi + h) / 2, 0]} size={[b - a, h - hi, 0.1]} color={color} />
    {frame && <>
      <Box pos={[(a + b) / 2, lo, 0]} size={[b - a + 0.1, 0.04, 0.2]} color="#8B8F98" /><Box pos={[(a + b) / 2, hi, 0]} size={[b - a + 0.06, 0.05, 0.14]} color="#8B8F98" />
      <Box pos={[a, (lo + hi) / 2, 0]} size={[0.045, hi - lo, 0.14]} color="#8B8F98" /><Box pos={[b, (lo + hi) / 2, 0]} size={[0.045, hi - lo, 0.14]} color="#8B8F98" />
    </>}
  </group>
);
export type Pane = { x: number; y: number; w?: number; h?: number; on: number; color?: string };
/** Building across the street, flat and unlit: only its windows glow. */
export const Facade: React.FC<{ z: number; panes: Pane[]; color?: string; y?: [number, number]; width?: number }> = ({ z, panes, color = '#141D2C', y = [-5, 7], width = 12 }) => (
  <group position={[0, 0, z]}>
    <mesh position={[0, (y[0] + y[1]) / 2, -0.05]}><planeGeometry args={[width, y[1] - y[0]]} /><meshBasicMaterial color={color} fog={false} /></mesh>
    {panes.map(({ x, y: py, w = 0.5, h = 0.66, on, color: c = '#FFC27A' }, i) => (
      <group key={i} position={[x, py, 0]}>
        <mesh><planeGeometry args={[w + 0.08, h + 0.08]} /><meshBasicMaterial color="#222E42" fog={false} /></mesh>
        <mesh position={[0, 0, 0.01]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={new THREE.Color('#0B111B').lerp(new THREE.Color(c), on)} fog={false} /></mesh>
        <mesh position={[0, 0, 0.02]}><planeGeometry args={[0.03, h]} /><meshBasicMaterial color="#222E42" fog={false} /></mesh>
      </group>
    ))}
  </group>
);
/** Scarf around a neck (see neck() in acting.ts). len = length of the tails; sway bends them. */
export const Scarf: React.FC<{ pos: V3; yaw: number; len?: number; sway?: number; color?: string; back?: number }> = ({ pos, yaw, len = 0.4, sway = 0, color = '#D8566F', back = 0 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    {[[0, 0.078, 0.036], [-0.045, 0.092, 0.034]].map(([y, R, r], i) => <mesh key={i} position={[0, y, 0.012 * i]} rotation={[Math.PI / 2 + 0.2, 0, 0]} castShadow><torusGeometry args={[R, r, 14, 36]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>)}
    {[[0.045, len, 0.05], [-0.03, len * 0.72, -0.06]].map(([x, l, a], i) => (
      <group key={i} position={[x, -0.05, 0.105]} rotation={[-0.12 + back * 1.5 + 0.4 * sway * (i ? 0.7 : 1), 0, a + sway * (i ? -0.5 : 0.8)]}>
        <Box pos={[0, -l / 2, 0]} size={[0.085, l, 0.024]} color={color} rough={0.95} />
        <Box pos={[0, -l + 0.05, 0.001]} size={[0.088, 0.03, 0.026]} color="#F6E3DA" /><Box pos={[0, -l + 0.1, 0.001]} size={[0.088, 0.014, 0.026]} color="#F6E3DA" />
      </group>
    ))}
  </group>
);
let star_: THREE.Shape | undefined;
const star5 = () => { if (!star_) { star_ = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.46 : 1; star_[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } star_.closePath(); } return star_; };
/** Family picture in a frame, facing +Z: she points at a star above the child. `note`: her handwriting under the picture; the frame grows downward, `pos` stays the centre of the picture. */
export const Photo: React.FC<{ pos: V3; rot?: V3; h?: number; scarf?: string; note?: string[] }> = ({ pos, rot = [0, 0, 0], h = 0.42, scarf = '#D8566F', note }) => {
  const u = h / 0.42, Flat: React.FC<{ x: number; y: number; w?: number; hh?: number; r?: number; c: string; z?: number }> = ({ x, y, w, hh, r, c, z = 0.02 }) => <mesh position={[x, y, z]}>{r ? <circleGeometry args={[r, 28]} /> : <planeGeometry args={[w!, hh!]} />}<meshBasicMaterial color={c} /></mesh>;
  const Person = (x: number, s: number, c: string) => { const y = -0.15 + 0.2 * s; return <group key={x}><Flat x={x} y={y - 0.09 * s} w={0.042 * s} hh={0.17 * s} c="#2B2A33" /><Flat x={x} y={y - 0.09 * s} w={0.032 * s} hh={0.16 * s} c={c} z={0.021} /><Flat x={x} y={y + 0.035 * s} r={0.052 * s} c="#2B2A33" z={0.022} /><Flat x={x} y={y + 0.035 * s} r={0.046 * s} c={c} z={0.023} />
    {[-1, 1].map((e) => <Flat key={e} x={x + e * 0.016 * s} y={y + 0.045 * s} r={0.0055 * s} c="#14181F" z={0.024} />)}<mesh position={[x, y + 0.028 * s, 0.024]} rotation={[0, 0, Math.PI]}><ringGeometry args={[0.013 * s, 0.018 * s, 16, 1, 0, Math.PI]} /><meshBasicMaterial color="#14181F" /></mesh></group>; };
  return (
    <group position={pos} rotation={[rot[0], rot[1], rot[2], 'YXZ']} scale={u}>
      <Box pos={[0, 0, 0]} size={[0.46, 0.42, 0.03]} color="#B98242" rough={0.5} /><Flat x={0} y={0} w={0.4} hh={0.36} c="#FFE3B4" z={0.0165} />
      {note && <><Box pos={[0, -0.26, 0]} size={[0.46, 0.14, 0.03]} color="#B98242" rough={0.5} /><Flat x={0} y={-0.25} w={0.42} hh={0.135} c="#FFFBF0" z={0.0165} />{note.map((l, i) => <WorldText key={l} pos={[0, -0.222 - i * 0.056, 0.018]} size={0.05} depth={0} color="#7A2C3E" opacity={1}>{l}</WorldText>)}</>}
      {/* her long hair and bun, behind the face */}
      <Flat x={-0.115} y={0.1} r={0.071} c="#6B3F2A" z={0.0215} /><Flat x={-0.115} y={0.055} w={0.142} hh={0.09} c="#6B3F2A" z={0.0215} /><Flat x={-0.115} y={0.176} r={0.028} c="#6B3F2A" z={0.0216} />
      {Person(-0.115, 1.05, '#F5F6FA')}{Person(0.115, 1.12, '#B4BFCF')}{Person(0, 0.68, '#F5F6FA')}
      <mesh position={[0, 0.125, 0.026]} scale={0.036}><shapeGeometry args={[star5()]} /><meshBasicMaterial color="#F2A93B" /></mesh><mesh position={[-0.062, 0.062, 0.0255]} rotation={[0, 0, -0.75]}><planeGeometry args={[0.013, 0.1]} /><meshBasicMaterial color="#2B2A33" /></mesh>
      <Flat x={-0.115} y={0.008} w={0.07} hh={0.03} c={scarf} z={0.025} /><Flat x={-0.102} y={-0.03} w={0.022} hh={0.07} c={scarf} z={0.025} />
    </group>
  );
};
