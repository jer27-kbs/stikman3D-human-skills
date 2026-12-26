// The kitten, its shadow, the blanket and the small things of "Hold On", and the fingers.
import { useMemo } from 'react';
import * as THREE from 'three';
import { clamp, mix, rnd, seg, type V3 } from '../engine/ease.ts';
import { add, mul, solve, toWorld, type Actor } from '../engine/rig.ts';
import { Board, Glow } from '../engine/world';
import { GIVE, LAST } from './hold.story.ts';
import { brother, cape, cat, FLAME, gate, GATE, KB, KNOT, LAND, lapY, legsOf, shade, WALL, WINDOW, type Cat } from './hold.timing.ts';

export const paint = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!);
  const x = new THREE.CanvasTexture(e); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; return x;
};
const Ball: React.FC<{ p: V3; r: number | V3; color: string; rot?: V3; flat?: boolean }> = ({ p, r, color, rot, flat }) => (
  <mesh position={p} rotation={rot} scale={typeof r === 'number' ? [r, r, r] : r} castShadow={!flat}><sphereGeometry args={[1, 24, 18]} />{flat ? <meshBasicMaterial color={color} /> : <meshStandardMaterial color={color} roughness={0.85} />}</mesh>
);
const Limb: React.FC<{ a: V3; b: V3; r: number; color: string }> = ({ a, b, r, color }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = Math.max(0.001, d.length());
  return <mesh position={mix(a, b, 0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())} castShadow><capsuleGeometry args={[r, L, 6, 12]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>;
};
const Curve: React.FC<{ pts: V3[]; r: number; color: string }> = ({ pts, r, color }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 20, r, 10), [pts.flat().map((v) => v.toFixed(4)).join()]);
  return <mesh geometry={geo} castShadow><meshStandardMaterial color={color} roughness={0.9} /></mesh>;
};

// ------------------------------------------------------------------ the kitten
const tinted = (c: string, k: number) => (k >= 1 ? c : `#${new THREE.Color(c).lerp(new THREE.Color('#0B1226'), 1 - k).getHexString()}`);
/** light 1 = seen, 0 = only a dark shape. */
export const Kitten: React.FC<{ c: Cat; t: number; scale?: number; blink?: number; light?: number }> = ({ c, t, scale = 1, blink = 0, light = 1 }) => {
  const [FUR, DARK, CREAM] = ['#E8914A', '#B5602A', '#FBE3C6'].map((x) => tinted(x, light));
  const s = c.sit, lift = (i: number) => (c.walk > 0 ? Math.max(0, Math.sin(c.walk * Math.PI * 2 + i * Math.PI)) : 0), sweep = (i: number) => (c.walk > 0 ? 0.032 * Math.cos(c.walk * Math.PI * 2 + i * Math.PI) : 0);
  const held = false; // only the head and the chest show
  const arch = c.fear * (1 - s);
  const shake = 0.0022 * c.shake * Math.sin(t * 62), head: V3 = mix<V3>([0, 0.158, 0.1], [0, 0.205, 0.045], s), wag = Math.sin(t * 2.3) * 0.02, body = (rx: number, y: number, z: number): V3 => [rx, y, z];
  return (
    <group position={c.pos} rotation={[0, c.yaw, 0]} scale={scale}>
      <group position={[shake, 0.006 * (lift(0) + lift(1)) * (1 - s), 0]}>
        <mesh position={mix<V3>([0, 0.095, -0.01], [0, 0.098, -0.022], s)} rotation={[mix(Math.PI / 2, 0.42, s), 0, 0]} scale={mix<V3>([0.056, 0.098, 0.056], [0.068, 0.1, 0.066], s)} castShadow><sphereGeometry args={[1, 28, 20]} /><meshStandardMaterial color={FUR} roughness={0.9} /></mesh>
        {arch > 0.02 && <Ball p={[0, 0.108 + 0.034 * arch, -0.012]} r={[0.046, 0.05, 0.066]} color={FUR} />}
        {[-0.05, -0.015, 0.02].map((z, i) => <mesh key={i} position={mix<V3>([0, 0.099, z], [0, 0.07 + 0.034 * i, -0.036 + 0.008 * i], s)} rotation={[mix(0, Math.PI / 2 + 0.35, s), 0, 0]} scale={mix<V3>([0.054, 0.054, 0.009], [0.0675 - 0.006 * i, 0.0675 - 0.006 * i, 0.008], s)}><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color={DARK} roughness={0.9} /></mesh>)}
        <Ball p={mix<V3>([0, 0.095, 0.062], [0, 0.112, 0.028], s)} r={mix<V3>([0.04, 0.042, 0.036], [0.044, 0.058, 0.04], s)} color={CREAM} />
        {!held && [-1, 1].map((e, i) => <group key={e}>
          <Limb a={body(e * 0.028, 0.09, mix(0.062, 0.05, s))} b={body(e * 0.026, 0.02 + 0.022 * lift(i), 0.07 + sweep(i))} r={0.0155} color={FUR} />
          <Ball p={[e * 0.026, 0.015 + 0.022 * lift(i), 0.079 + sweep(i)]} r={[0.018, 0.014, 0.022]} color={CREAM} />
          <Limb a={mix<V3>([e * 0.034, 0.085, -0.062], [e * 0.05, 0.05, -0.03], s)} b={mix<V3>([e * 0.034, 0.02 + 0.022 * lift(1 - i), -0.07 + sweep(1 - i)], [e * 0.056, 0.022, 0.03], s)} r={mix(0.0175, 0.026, s)} color={FUR} />
          <Ball p={mix<V3>([e * 0.034, 0.015 + 0.022 * lift(1 - i), -0.062 + sweep(1 - i)], [e * 0.056, 0.015, 0.055], s)} r={[0.018, 0.014, 0.023]} color={CREAM} />
        </group>)}
        {!held && <Curve r={0.0135 + 0.009 * arch} color={FUR} pts={[mix<V3>([0, 0.1, -0.1], [0, 0.03, -0.075], s), mix<V3>([0.01 + wag, 0.13, -0.145], [0.07, 0.018, -0.08], s), mix<V3>([0.015 + wag, 0.19, -0.155], [0.105, 0.018, -0.01], s), mix<V3>([0.01 + 1.6 * wag, 0.235, -0.13], [0.085, 0.02, 0.06], s)]} />}
        <group position={head} rotation={new THREE.Euler(c.headPitch, c.headYaw, 0.05 * Math.sin(t * 1.7), 'YXZ')}>
          <Ball p={[0, 0, 0]} r={[0.068, 0.06, 0.06]} color={FUR} />
          {[-1, 1].map((e) => <group key={e}>
            <mesh position={[e * 0.04, 0.056, -0.006]} rotation={[-0.12, 0, -e * 0.32]} scale={[1, 1, 0.55]} castShadow><coneGeometry args={[0.026, 0.056, 18]} /><meshStandardMaterial color={FUR} roughness={0.9} /></mesh>
            <mesh position={[e * 0.039, 0.053, 0.004]} rotation={[-0.12, 0, -e * 0.32]} scale={[1, 1, 0.5]}><coneGeometry args={[0.016, 0.04, 16]} /><meshStandardMaterial color={tinted('#F2A79B', light)} roughness={0.9} /></mesh>
            <mesh position={[e * 0.0275, 0.004, 0.0515]} scale={[0.0148, 0.0175 * Math.max(0.1, 1 - blink), 0.009]}><sphereGeometry args={[1, 18, 14]} /><meshBasicMaterial color="#1B1512" /></mesh>
            {blink < 0.5 && light > 0 && <><Ball flat p={[e * 0.0275 + 0.005, 0.011, 0.0605]} r={0.0044} color="#FFFFFF" /><Ball flat p={[e * 0.0275 - 0.004, -0.003, 0.0605]} r={0.0022} color="#FFE2B8" /></>}
            <Ball p={[e * 0.0115, -0.021, 0.052]} r={[0.0155, 0.012, 0.012]} color={CREAM} />
            {[-0.004, 0.006].map((y) => <mesh key={y} position={[e * 0.05, -0.02 + y, 0.053]} rotation={[0, -e * 0.45, Math.PI / 2 - e * y * 22]}><cylinderGeometry args={[0.0008, 0.0008, 0.055, 5]} /><meshBasicMaterial color={tinted('#FFF6E6', light)} /></mesh>)}
            <mesh position={[e * 0.02, 0.046, 0.036]} rotation={[-0.75, 0, e * 0.2]} scale={[0.0042, 0.016, 0.004]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={DARK} /></mesh>
          </group>)}
          <mesh position={[0, 0.05, 0.036]} rotation={[-0.8, 0, 0]} scale={[0.0045, 0.02, 0.004]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={DARK} /></mesh>
          <Ball flat p={[0, -0.0135, 0.063]} r={[0.0062, 0.0045, 0.004]} color={tinted('#E77D7D', light)} />
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ the shadow on the wall
/** The part of the wall it can cover, in metres. */
const AREA = { x: -3.4, y: -0.9, w: 6.2 }, PX = 1536, P = PX / AREA.w;
/** Drawn in kitten units: u towards what it looks at, v up from the floor. fear 0 = a kitten, 1 = what the boy sees. */
const beast = (c: CanvasRenderingContext2D, S: number, x: number, feet: number, f: number, mouth: number, t: number) => {
  c.save(); c.translate((x - AREA.x) * P, PX - (feet - AREA.y) * P); c.scale(-S * P, -S * P);
  const poly = (pts: [number, number][]) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fill(); }, sway = 0.004 * Math.sin(t * 2.6);
  c.fillStyle = c.strokeStyle = '#05060F'; c.lineCap = c.lineJoin = 'round';
  const top = (k: number): [number, number] => { const a = [-0.108, 0.08], b = [-0.13, 0.17 + 0.06 * f], d = [-0.05, 0.185 + 0.11 * f], e = [0.05, 0.145 + 0.05 * f], q = 1 - k; return [0, 1].map((i) => q * q * q * a[i] + 3 * q * q * k * b[i] + 3 * q * k * k * d[i] + k * k * k * e[i]) as [number, number]; };
  c.beginPath(); c.moveTo(-0.108, 0.08); for (let i = 1; i <= 24; i++) c.lineTo(...top(i / 24)); c.lineTo(0.105, 0.135); c.lineTo(0.095, 0.075); c.quadraticCurveTo(-0.01, 0.06 + 0.1 * f, -0.108, 0.08); c.fill(); c.lineWidth = 0.016; c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...top(i / 24)); c.stroke();
  if (f > 0.05) for (let i = 0; i < 15; i++) { const [a, b] = top(0.08 + 0.9 * (i / 14)), [p, q] = top(0.1 + 0.9 * (i / 14)), dx = p - a, dy = q - b, L = Math.hypot(dx, dy), h = f * (0.026 + 0.03 * rnd(i + 7)) * (1 + 0.12 * Math.sin(t * 9 + i)); poly([[a - (dx / L) * 0.013, b - (dy / L) * 0.013], [a - (dy / L) * h - 0.012, b + (dx / L) * h], [a + (dx / L) * 0.013, b + (dy / L) * 0.013]]); }
  for (const [from, to] of [[0.082, 0.1 + 0.04 * f], [0.055, 0.052 + 0.012 * f], [-0.084, -0.1 - 0.03 * f], [-0.058, -0.055 - 0.005 * f]]) {
    poly([[from - 0.02, 0.11], [to - 0.0135, 0], [to + 0.02, 0], [from + 0.02, 0.11]]);
    for (let j = 0; j < 3; j++) poly([[to - 0.004 + 0.011 * j, 0.012], [to + 0.012 + 0.014 * j + 0.012 * f, -0.002 - 0.014 * f], [to + 0.004 + 0.011 * j, 0]]);
  }
  c.lineWidth = 0.019 + 0.012 * f; c.beginPath(); c.moveTo(-0.1, 0.105); c.bezierCurveTo(-0.165, 0.13, -0.15 - 0.02 * f, 0.2 + 0.03 * f, -0.165 + 0.03 * f + 3 * sway, 0.25 + 0.075 * f); c.stroke();
  const hu = 0.14 + 0.012 * f, hv = 0.178 - 0.012 * f + sway;
  poly([[0.03, 0.15 + 0.05 * f], [hu - 0.02, hv + 0.04], [hu, hv - 0.04], [0.09, 0.08]]);
  c.beginPath(); c.ellipse(hu, hv, 0.052, 0.049, 0, 0, 7); c.fill();
  poly([[hu - 0.048, hv + 0.015], [hu - 0.046 - 0.035 * f, hv + 0.086 + 0.055 * f], [hu - 0.008, hv + 0.046]]); poly([[hu - 0.004, hv + 0.047], [hu + 0.02 - 0.018 * f, hv + 0.092 + 0.06 * f], [hu + 0.036, hv + 0.03]]);
  c.beginPath(); c.ellipse(hu + 0.045, hv - 0.012 + 0.008 * mouth, 0.026 + 0.014 * f, 0.019, -0.1, 0, 7); c.fill();
  if (mouth > 0.05) {
    poly([[hu - 0.02, hv - 0.03], [hu + 0.064, hv - 0.035 - 0.05 * mouth], [hu + 0.05, hv - 0.055 - 0.05 * mouth], [hu - 0.03, hv - 0.05]]);
    c.globalCompositeOperation = 'destination-out'; poly([[hu + 0.004, hv - 0.026], [hu + 0.11, hv - 0.012], [hu + 0.11, hv - 0.036 - 0.052 * mouth], [hu + 0.056, hv - 0.032 - 0.046 * mouth]]); c.globalCompositeOperation = 'source-over';
    for (const [a, L] of [[0.066, 0.03], [0.044, 0.016], [0.028, 0.012]]) poly([[hu + a - 0.006, hv - 0.012], [hu + a + 0.002, hv - 0.018 - L * mouth], [hu + a + 0.008, hv - 0.012]]);
    poly([[hu + 0.045, hv - 0.034 - 0.04 * mouth], [hu + 0.055, hv - 0.012 - 0.036 * mouth], [hu + 0.06, hv - 0.036 - 0.045 * mouth]]);
  }
  c.lineWidth = 0.0022; for (const a of [-0.25, 0.05, 0.35]) { c.beginPath(); c.moveTo(hu + 0.05, hv - 0.008); c.lineTo(hu + 0.05 + 0.05 * Math.cos(a), hv - 0.004 + 0.05 * Math.sin(a)); c.stroke(); }
  c.restore();
};
/** The same animal sitting down, then under the cape: a head, two ears, and a small bell. */
const seated = (c: CanvasRenderingContext2D, S: number, x: number, feet: number, wrapped: number) => {
  c.save(); c.translate((x - AREA.x) * P, PX - (feet - AREA.y) * P); c.scale(-S * P, -S * P); c.fillStyle = '#05060F';
  c.beginPath(); c.ellipse(-0.022, 0.098, 0.066, 0.1, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0.05, 0.205, 0.062, 0.058, 0, 0, 7); c.fill();
  for (const e of [0.012, 0.068]) { c.beginPath(); c.moveTo(e - 0.024, 0.242); c.lineTo(e - 0.004, 0.302); c.lineTo(e + 0.026, 0.244); c.fill(); }
  c.beginPath(); c.moveTo(0.05, 0.12); c.lineTo(0.082, 0); c.lineTo(-0.08, 0); c.lineTo(-0.05, 0.12); c.fill();
  if (wrapped > 0) { c.globalAlpha *= wrapped; c.beginPath(); c.moveTo(0.05, 0.165); c.quadraticCurveTo(0.09, 0.09, 0.14, 0); c.lineTo(-0.165, 0); c.quadraticCurveTo(-0.1, 0.09, -0.05, 0.165); c.fill(); }
  c.restore();
};
let sheet: { c: CanvasRenderingContext2D; map: THREE.CanvasTexture } | undefined;
/** Real projection: every point of the wall, the floor or the door asks where the ray from the bulb goes on to, and reads the drawing there.
 *  Below the landing, the boards stop the light of the lantern: that part of the wall is darker (low). flat = the drawing is already on the wall. */
const caster = (map: THREE.Texture) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: map }, k: { value: 1 }, low: { value: 1 }, flat_: { value: 0 }, L: { value: new THREE.Vector3(...FLAME) }, area: { value: new THREE.Vector4(AREA.x, AREA.y, AREA.w, LAND) }, wall: { value: WALL }, edge: { value: 0.48 }, ink: { value: new THREE.Vector3(0.02, 0.024, 0.06) } },
  vertexShader: 'varying vec3 p; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D map; uniform vec3 L; uniform vec4 area; uniform float k, low, flat_, wall, edge; uniform vec3 ink; varying vec3 p;
    void main() {
      float g = flat_ > 0.5 ? 1.0 : (L.z - wall) / max(0.01, L.z - p.z); vec2 q = (L.xy + (p.xy - L.xy) * g - area.xy) / area.z;
      float a = q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 ? 0.0 : texture2D(map, q).a;
      float h = L.y + (p.y - L.y) * (L.x - edge) / max(0.01, L.x - p.x), under = p.x < edge ? smoothstep(0.012, -0.03, h - area.w) * mix(0.16, 0.5, clamp(p.y / area.w, 0.0, 1.0)) * low : 0.0;
      a = mix(a, 0.0, step(0.5, 1.0 - flat_) * smoothstep(0.012, -0.03, h - area.w) * step(p.x, edge)); gl_FragColor = vec4(ink, max(a, under) * k);
    }`,
});
/** The shadow, on the wall (with the openings of the door and of the window), on the boards of the landing and on the door itself. */
export const WallShadow: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  if (!sheet) { const e = document.createElement('canvas'); e.width = e.height = PX; const map = new THREE.CanvasTexture(e); map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; sheet = { c: e.getContext('2d')!, map }; }
  const { c, map } = sheet, sh = shade(t), g = gate(t), W = GATE.x1 - GATE.x0, H = GATE.top - LAND;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, PX, PX);
  if (k > 0) { c.filter = `blur(${(0.6 + 0.6 * (sh.s - 1)).toFixed(2)}px)`; if (sh.k > 0) { if (sh.sit < 1) { c.globalAlpha = 1 - sh.sit; beast(c, sh.s, sh.x, sh.y, sh.fear, clamp((sh.fear - 0.5) * 2.2), t); } if (sh.sit > 0) { c.globalAlpha = sh.sit; seated(c, sh.s, sh.x, sh.y, sh.wrapped); } c.globalAlpha = 1; } c.filter = 'none'; }
  map.needsUpdate = true;
  const wall = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-3.4, 0); s.lineTo(2.8, 0); s.lineTo(2.8, 5.2); s.lineTo(-3.4, 5.2); s.closePath();
    const d = new THREE.Path(); d.moveTo(GATE.x0, LAND); d.lineTo(GATE.x0, GATE.top); d.lineTo(GATE.x1, GATE.top); d.lineTo(GATE.x1, LAND); d.closePath(); s.holes.push(d);
    const o = new THREE.Path(); o.absarc(WINDOW[0], WINDOW[1], 0.29, 0, Math.PI * 2, true); s.holes.push(o); return new THREE.ShapeGeometry(s, 40);
  }, []);
  const mat = useMemo(() => caster(map), []), u = mat.uniforms; u.k.value = k; u.flat_.value = 0; u.low.value = sh.k;
  return <>
    <mesh geometry={wall} material={mat} position={[0, 0, WALL + 0.055]} renderOrder={3} />
    {<mesh material={mat} position={[1.35, LAND + 0.009, (WALL + FLAME[2]) / 2 - 0.02]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}><planeGeometry args={[1.74, FLAME[2] - WALL - 0.04]} /></mesh>}
    {<group position={[GATE.x1, LAND, WALL]} rotation={[0, g, 0]}><mesh material={mat} position={[-W / 2, H / 2, 0.05]} renderOrder={3}><planeGeometry args={[W - 0.012, H - 0.012]} /></mesh></group>}
  </>;
};

// ------------------------------------------------------------------ the blanket
const NU = 34, NV = 18;
/** Blue wool and golden stars, a pale border. `lit` = the stars alone, which catch the light of a lamp. */
const wool = (lit: boolean) => paint(512, 512, (c) => {
  c.fillStyle = lit ? '#000000' : '#6C9FE8'; c.fillRect(0, 0, 512, 512);
  if (!lit) for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '30,50,100'},.07)`; c.fillRect(rnd(i) * 512, rnd(i + 900) * 512, 2 + rnd(i + 5) * 20, 2); }
  c.fillStyle = '#FFDC87'; for (let i = 0; i < 26; i++) { const x = 40 + 86 * (i % 6) + (Math.floor(i / 6) % 2) * 42, y = 60 + 92 * Math.floor(i / 6); c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 7.5 : 17, a = (j / 10) * Math.PI * 2 - Math.PI / 2; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.fill(); }
  c.strokeStyle = lit ? '#2A2416' : '#F6EBD2'; c.lineWidth = 22; c.strokeRect(6, 6, 500, 500);
});
/** Where a point of the blanket is, in the world. u -1..1 from one front edge to the other, v 0..1 from the collar to the hem. */
function wrap(t: number): (u: number, v: number) => V3 {
  const k = cat(t), into = seg(t, GIVE + 0.35, GIVE + 1.05), reach = seg(into, 0.55, 1);
  const bundle = (u: number, v: number): V3 => { const f = Math.PI + u * mix(1.2, 2.55, reach) + k.yaw, fold = 0.075 * Math.sin(u * 8 + 1) + 0.05 * Math.sin(u * 15 + 2 * v), r = mix(0.052, 0.15, v ** 0.75) * (1 + 1.5 * v * fold); return [k.pos[0] + r * Math.sin(f) - 0.012 * Math.sin(k.yaw), k.pos[1] + mix(0.174, 0.006, v ** 1.1), k.pos[2] + r * Math.cos(f) - 0.012 * Math.cos(k.yaw)]; };
  if (into >= 1) return bundle;
  const a = brother(t), s = solve(a.pose), m = cape(t), w = (p: V3): V3 => mul(toWorld(a, p), KB), L = Math.hypot(s.hip[1] - s.chest[1], s.hip[2] - s.chest[2]) || 1, D: V3 = [0, (s.hip[1] - s.chest[1]) / L, (s.hip[2] - s.chest[2]) / L], B: V3 = [0, -D[2], D[1]], turn = 0.75 * a.pose.headYaw;
  const D2 = mix<V3>([0, -1, 0], D, m.low), back = (u: number, v: number): V3 => {
    const d = v * 0.84 - 0.045, f = u * mix(1.72 - 0.25 * v, 2.5 + 0.1 * v, m.shut), r = mix(0.078 + 0.16 * v ** 0.8, 0.125 + 0.17 * v ** 0.55, m.shut) + 0.013 * v * Math.sin(u * 15 + 1), c: V3 = d < L ? add(s.chest, mul(D, d)) : add(s.hip, mul(D2, d - L)), out = r * Math.cos(f) + 0.3 * m.swing * v ** 1.6;
    const p = add(c, [r * 1.12 * Math.sin(f) + 0.015 * v * Math.sin(t * 2.1 + u * 3), B[1] * out, B[2] * out]); return [p[0], Math.max(p[1], a.pos[1] > 0.02 && m.low === 0 ? -9 : 0.03), p[2]];
  };
  const floor = 0.02, drop = Math.min(s.head[1] - 0.04, 0.98); // sitting, it reaches the floor; standing, his knees
  const tent = (u: number, v: number): V3 => {
    const h = s.head; if (v < 0.36) { const al = (v / 0.36) * 1.72, f = u * 1.92, R = 0.212 + 0.006 * Math.sin(u * 11), x = R * Math.sin(al) * Math.sin(f), z = -R * Math.sin(al) * Math.cos(f) - 0.015; return [h[0] + x * Math.cos(turn) + z * Math.sin(turn), h[1] + R * Math.cos(al) + 0.012, h[2] - x * Math.sin(turn) + z * Math.cos(turn)]; }
    const q = (v - 0.36) / 0.64, f = u * mix(1.92, 2.42, q), R = mix(0.21, drop < 0.97 ? 0.42 : 0.33, Math.sin(q * 1.57) ** 0.75) * (1 + 0.05 * q * Math.sin(u * 14)), tu = turn * (1 - q) ** 1.5, x = R * Math.sin(f), z = -R * 1.05 * Math.cos(f), cx = mix(h[0], 0, q), cz = drop < 0.97 ? mix(h[2] - 0.015, 0.13, q) : mix(h[2] - 0.015, s.hip[2] + 0.03, q);
    return [cx + x * Math.cos(tu) + z * Math.sin(tu), Math.max(floor, h[1] - 0.02 - q * drop), cz - x * Math.sin(tu) + z * Math.cos(tu)];
  };
  return (u, v) => { const p = w(m.hood > 0 ? mix(back(u, v), tent(u, v), m.hood) : back(u, v)); if (into <= 0) return p; const q = mix(p, bundle(u, v), into); return [q[0], q[1] + 0.28 * Math.sin(Math.PI * into), q[2] + 0.16 * Math.sin(Math.PI * into)]; };
}
/** Around the three of them: over their knees, and on their shoulders. */
function around(t: number): { lap: (u: number, v: number) => V3; shoulders: (u: number, v: number) => V3 } {
  const legs = legsOf(t), Z = (u: number) => -0.145 + 0.43 * u, sh = (z: number) => LAND + 0.03 + Math.max(0.36 * Math.exp(-(((z + 0.37) / 0.17) ** 4)), 0.275 * Math.exp(-(((z - 0.075) / 0.15) ** 4)), 0.2);
  const lap = (u: number, v: number): V3 => { const x = 0.52 - 0.46 * v, z = Z(u) * (1 + 0.04 * v) + 0.006 * Math.sin(v * 9), end = Math.max(0, Math.abs(u) - 0.86) / 0.14; return [x + 0.012 * Math.sin(u * 17) * v, lapY(x, z, legs) + 0.006 * Math.sin(u * 21 + v * 5) + 0.005 * Math.sin(v * 17 + u * 6) - 0.16 * end * end, z]; };
  const shoulders = (u: number, v: number): V3 => { const z = Z(u), y = sh(z), side = Math.max(0, Math.abs(u) - 0.8) / 0.2; const p: V3 = v < 0.3 ? [mix(0.45, 0.53, v / 0.3), y - 0.12 * (1 - v / 0.3) ** 1.5, z] : [mix(0.53, 0.7, ((v - 0.3) / 0.7) ** 0.6), mix(y, LAND + 0.01, ((v - 0.3) / 0.7) ** 1.3), z]; return [p[0] - 0.05 * side + 0.006 * Math.sin(u * 23 + v * 4), p[1] - 0.09 * side * side, p[2]]; };
  return { lap, shoulders };
}
const Cloth: React.FC<{ at: (u: number, v: number) => V3; nu: number; nv: number; lit: number }> = ({ at, nu, nv, lit }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, nu, nv), [nu, nv]), map = useMemo(() => wool(false), []), stars = useMemo(() => wool(true), []), p = geo.attributes.position;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.setXYZ(j * (nu + 1) + i, ...at((i / nu) * 2 - 1, j / nv));
  // the pattern follows the length of the cloth, so that the stars are not pulled out of shape by the folds
  const run = (n: number, m: number, q: (i: number, j: number) => number) => { const s = [0]; for (let i = 1; i <= n; i++) { let d = 0; for (let j = 0; j <= m; j++) { const a = q(i, j), b = q(i - 1, j); d += Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b)); } s.push(s[i - 1] + d / (m + 1)); } return s.map((x) => x / s[n]); };
  const us = run(nu, nv, (i, j) => j * (nu + 1) + i), vs = run(nv, nu, (j, i) => j * (nu + 1) + i), uv = geo.attributes.uv; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) uv.setXY(j * (nu + 1) + i, us[i], 1 - vs[j]);
  uv.needsUpdate = true; p.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} frustumCulled={false} castShadow receiveShadow><meshStandardMaterial map={map} emissiveMap={stars} emissive="#FFFFFF" emissiveIntensity={lit} side={THREE.DoubleSide} roughness={1} /></mesh>;
};
export const Blanket: React.FC<{ t: number; lit: number }> = ({ t, lit }) => {
  if (t >= LAST) { const c = around(t); return <><Cloth key="lap" at={c.lap} nu={3 * NU} nv={3 * NV} lit={lit} /><Cloth key="shoulders" at={c.shoulders} nu={2 * NU} nv={NV} lit={lit} /></>; }
  const tied = t < GIVE + 0.3, a = brother(t), s = solve(a.pose), knot = tied ? mul(toWorld(a, add(s.chest, KNOT)), KB) : undefined, ear = (e: number) => mul(toWorld(a, add(s.chest, add(KNOT, [e * 0.075, -0.02, 0.012]))), KB);
  return <><Cloth key="one" at={wrap(t)} nu={NU} nv={NV} lit={lit} />{knot && <><Ball p={knot} r={0.027} color="#F6EBD2" />{[-1, 1].map((e) => <Limb key={e} a={knot} b={ear(e)} r={0.014} color="#F6EBD2" />)}</>}</>;
};

// ------------------------------------------------------------------ small things
/** Follows the head of a figure, inside its own scaled group. */
export const OnHead: React.FC<{ actor: Actor; children: React.ReactNode }> = ({ actor, children }) => { const p = actor.pose; return <group position={actor.pos} rotation={[0, actor.yaw, 0]}><group position={solve(p).head} rotation={new THREE.Euler(p.lean * 0.5 + p.curl * 0.5 + p.headPitch, p.twist + p.headYaw, -p.headRoll - p.side, 'YXZ')}>{children}</group></group>; };
/** Two pigtails with rose ribbons: the little one. */
export const Pigtails: React.FC<{ t: number }> = ({ t }) => <>{[-1, 1].map((e) => <group key={e} position={[e * 0.148, 0.082, -0.03]} rotation={[0, 0, e * (0.95 + 0.06 * Math.sin(t * 3 + e))]}>
  <Ball p={[0, 0, 0]} r={[0.036, 0.03, 0.036]} color="#E87575" /><mesh position={[0, -0.085, 0]} rotation={[0, 0, 0]} scale={[0.046, 0.085, 0.046]} castShadow><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#F5F6FA" roughness={0.6} /></mesh>
</group>)}</>;
/** Father, mother, the two of them, before. */
export const Parents: React.FC<{ pos: V3; h?: number; rot?: V3; ribbon?: boolean }> = ({ pos, h = 0.36, rot, ribbon = true }) => {
  const map = useMemo(() => paint(300, 360, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#FFE3AE'); g.addColorStop(0.65, '#F3B98A'); g.addColorStop(1, '#8FA672'); c.fillStyle = g; c.fillRect(0, 0, 300, 360); c.fillStyle = '#FFF3CF'; c.beginPath(); c.arc(232, 62, 27, 0, 7); c.fill();
    const man = (x: number, k: number, arms: [number, number][], pig?: boolean) => { const y = 336; c.strokeStyle = c.fillStyle = '#FFFDF6'; c.lineCap = 'round'; const L = (a: number, b: number, d: number, e: number, w = 15) => { c.lineWidth = w * k; c.beginPath(); c.moveTo(x + a * k, y - b * k); c.lineTo(x + d * k, y - e * k); c.stroke(); }; L(0, 95, -14, 3); L(0, 95, 14, 3); L(0, 95, 0, 175, 19); for (const [a, b] of arms) L(0, 165, a, b); c.beginPath(); c.arc(x, y - 212 * k, 34 * k, 0, 7); c.fill(); if (pig) { c.fillStyle = '#E87575'; for (const e of [-1, 1]) { c.beginPath(); c.arc(x + e * 36 * k, y - 222 * k, 9, 0, 7); c.fill(); } } c.strokeStyle = '#3A3036'; c.lineWidth = 3.4; c.beginPath(); c.arc(x, y - 208 * k, 14 * k, 0.25, 2.9); c.stroke(); c.fillStyle = '#3A3036'; for (const e of [-1, 1]) { c.beginPath(); c.arc(x + e * 11 * k, y - 217 * k, 3.6 * k, 0, 7); c.fill(); } };
    man(88, 1.12, [[-34, 108], [55, 128]]); man(212, 1.02, [[34, 108], [-52, 128]]); man(129, 0.62, [[-34, 200], [38, 120]]); man(176, 0.5, [[34, 230], [-34, 130]], true);
  }), []);
  return <group position={pos} rotation={rot}><Board pos={[0, 0, 0]} size={[h * 0.92, h * 1.08, 0.025]} color="#8A5A38" /><mesh position={[0, 0, 0.0135]}><planeGeometry args={[h * 0.76, h * 0.912]} /><meshStandardMaterial map={map} roughness={0.7} emissiveMap={map} emissive="#FFFFFF" emissiveIntensity={0.22} /></mesh>
    {ribbon && <mesh position={[h * 0.3, h * 0.4, 0.017]} rotation={[0, 0, -0.78]}><planeGeometry args={[h * 0.62, h * 0.075]} /><meshStandardMaterial color="#14151C" roughness={0.6} side={THREE.DoubleSide} /></mesh>}</group>;
};
/** A battery lantern: a yellow base with its switch, a small glass, a cap and a handle. No wire, so it can shine when the house is dark. */
export const Lantern: React.FC<{ pos: V3; glow?: number; k?: number }> = ({ pos, glow = 0.5, k = 1 }) => (
  <group position={pos}>
    <mesh position={[0, 0.014, 0]} castShadow><cylinderGeometry args={[0.04, 0.044, 0.028, 28]} /><meshStandardMaterial color="#E8B23E" roughness={0.5} /></mesh><mesh position={[0, 0.015, 0.043]}><boxGeometry args={[0.018, 0.01, 0.006]} /><meshStandardMaterial color="#3A3036" /></mesh>
    <mesh position={[0, 0.058, 0]}><cylinderGeometry args={[0.03, 0.034, 0.06, 28]} /><meshBasicMaterial color={k > 0.1 ? '#FFE9B8' : '#CDBFA2'} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.036 * Math.cos(i * 1.571 + 0.78), 0.058, 0.036 * Math.sin(i * 1.571 + 0.78)]}><cylinderGeometry args={[0.0028, 0.0028, 0.062, 6]} /><meshStandardMaterial color="#3A3036" /></mesh>)}
    <mesh position={[0, 0.098, 0]} castShadow><cylinderGeometry args={[0.022, 0.04, 0.022, 28]} /><meshStandardMaterial color="#E8B23E" roughness={0.5} /></mesh>
    <mesh position={[0, 0.106, 0]} scale={[0.036, 0.05, 0.036]}><torusGeometry args={[1, 0.09, 8, 28, Math.PI]} /><meshStandardMaterial color="#3A3036" roughness={0.6} /></mesh>
    {k > 0 && <Glow pos={[0, 0.06, 0.05]} size={glow} color="#FFB765" k={0.7 * k} />}
  </group>
);
