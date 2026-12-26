import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { useMemo } from 'react';
import { useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { C } from './brand';
import { lerp, rnd, type V3 } from './ease';

const Cam: React.FC<{ pos: V3; look: V3; fov: number; roll?: number }> = ({ pos, look, fov, roll = 0 }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  cam.position.set(...pos); cam.fov = fov; cam.near = 0.1; cam.far = 80;
  cam.lookAt(...look); if (roll) cam.rotateZ(roll); cam.updateProjectionMatrix();
  return null;
};

/** One 3D view. Use one per episode, or two stacked for a comparison (see Versus). */
export const Stage: React.FC<{
  cam: { pos: V3; look: V3; fov?: number; roll?: number }; bg?: string; fog?: [number, number]; ambient?: number;
  width?: number; height?: number; children: React.ReactNode;
}> = ({ cam, bg = C.charcoal, fog = [7, 20], ambient = 0.35, width, height, children }) => {
  const v = useVideoConfig();
  return (
    <ThreeCanvas width={width ?? v.width} height={height ?? v.height} shadows="percentage" gl={{ antialias: true }}>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, ...fog]} />
      <Cam pos={cam.pos} look={cam.look} fov={cam.fov ?? 34} roll={cam.roll} />
      <hemisphereLight args={[C.blue, '#1a1410', ambient]} />
      {children}
    </ThreeCanvas>
  );
};

/** Gradient sky all around. Give the Stage and its fog the `low` colour, so that the ground melts into the horizon. */
export const Sky: React.FC<{ high: string; low: string }> = ({ high, low }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a; uniform vec3 b; varying vec3 d; void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(-0.02,0.34,normalize(d).y)),1.);\n#include <colorspace_fragment>\n}',
  }), []);
  mat.uniforms.a.value.set(high); mat.uniforms.b.value.set(low);
  return <mesh material={mat} renderOrder={-10}><sphereGeometry args={[60, 32, 24]} /></mesh>;
};
/** Small warm lights rising slowly: only for a moment of joy. */
export const Sparks: React.FC<{ t: number; k: number; count?: number; at?: V3; area?: V3 }> = ({ t, k, count = 40, at = [0, 0, 0], area = [4, 4, 2] }) => (
  <>{Array.from({ length: count }, (_, i) => {
    const u = (rnd(i) + t * (0.08 + 0.07 * rnd(i + 50))) % 1, s = 0.011 + 0.018 * rnd(i + 90);
    return <mesh key={i} position={[at[0] + (rnd(i + 10) - 0.5) * area[0] + 0.1 * Math.sin(t * 1.5 + i), at[1] + u * area[1], at[2] + (rnd(i + 20) - 0.5) * area[2]]} scale={s * k * Math.sin(Math.PI * u)}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#FFE3A3" /></mesh>;
  })}</>
);

const beamMat = (color: string, opacity: number) =>
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(color) }, o: { value: opacity } },
    vertexShader: `varying float h; varying vec3 n; varying vec3 e;
      void main(){ h = uv.y; vec4 p = modelViewMatrix*vec4(position,1.); e = normalize(-p.xyz); n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*p; }`,
    fragmentShader: `uniform vec3 c; uniform float o; varying float h; varying vec3 n; varying vec3 e;
      void main(){ float edge = pow(abs(dot(n,e)), 1.8); gl_FragColor = vec4(c, o*edge*pow(h,1.6)); }`,
  });

/** Motivated key light: real shadow-casting spot plus an optional soft visible beam. */
export const Spot: React.FC<{ from: V3; at: V3; color?: string; power?: number; angle?: number; beam?: number; shadow?: boolean }> = ({
  from, at, color = C.amber, power = 60, angle = 0.5, beam = 0.12, shadow = true,
}) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...at);
  const mat = useMemo(() => beamMat(color, beam), [color]);
  mat.uniforms.o.value = beam;
  const d = new THREE.Vector3(...from).sub(new THREE.Vector3(...at)), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <>
      <primitive object={target} />
      <spotLight position={from} target={target} color={color} intensity={power} angle={angle} penumbra={0.7} decay={2} distance={0}
        castShadow={shadow} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.035} shadow-radius={3} />
      {beam > 0 && (
        <mesh position={[(from[0] + at[0]) / 2, (from[1] + at[1]) / 2, (from[2] + at[2]) / 2]} quaternion={q} material={mat} renderOrder={5}>
          <cylinderGeometry args={[0.05, Math.tan(angle * 0.8) * L, L, 48, 1, true]} />
        </mesh>
      )}
    </>
  );
};

/** Cool light from behind that detaches the silhouette from a dark background. */
export const Rim: React.FC<{ from?: V3; color?: string; power?: number }> = ({ from = [-3, 4, -4], color = C.blue, power = 1.6 }) => (
  <directionalLight position={from} color={color} intensity={power} />
);

export const Floor: React.FC<{ color?: string; roughness?: number; opacity?: number }> = ({ color = '#1b1e24', roughness = 0.9, opacity = 1 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow renderOrder={-1}>
    <planeGeometry args={[60, 60]} />
    <meshStandardMaterial color={color} roughness={roughness} transparent={opacity < 1} opacity={opacity} />
  </mesh>
);

/** Wet or polished ground: draws `children` normally and again mirrored below a slightly transparent floor. */
export const WetGround: React.FC<{ color?: string; wet?: number; children: React.ReactNode }> = ({ color = '#141a24', wet = 0.2, children }) => (
  <>
    {children}
    <group scale={[1, -1, 1]}>{children}</group>
    <Floor color={color} roughness={0.35} opacity={1 - wet} />
  </>
);

/** Soft dark blob that grounds a figure or prop even where the shadow map is faint. */
export const ContactShadow: React.FC<{ pos: V3; size?: [number, number]; opacity?: number }> = ({ pos, size = [0.5, 0.5], opacity = 0.55 }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { o: { value: opacity } },
    vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float o; varying vec2 u; void main(){ gl_FragColor=vec4(0.,0.,0.,o*smoothstep(1.,0.,length(u))); }',
  }), []);
  mat.uniforms.o.value = opacity;
  return <mesh position={[pos[0], 0.004, pos[2]]} rotation={[-Math.PI / 2, 0, 0]} material={mat}><planeGeometry args={size} /></mesh>;
};

type Shelter = { pos: V3; r: number };
/** Deterministic rain. Drops stop at shelters (an umbrella canopy, a roof), which is what makes shelter readable. */
export const Rain: React.FC<{ t: number; count?: number; shelters?: Shelter[]; opacity?: number; area?: number }> = ({
  t, count = 900, shelters = [], opacity = 0.32, area = 7,
}) => {
  const H = 6, L = 0.2, WIND = 0.07;
  const lines = new Float32Array(count * 6), rings: { x: number; z: number; k: number }[] = [];
  for (let i = 0; i < count; i++) {
    const x0 = (rnd(i) - 0.5) * area, z = (rnd(i + 5000) - 0.62) * area, v = 7 + rnd(i + 9000) * 2.5;
    const y = H - ((rnd(i + 2000) * H + t * v) % H), x = x0 - y * WIND;
    const hit = shelters.some((s) => y < s.pos[1] + 0.12 && Math.hypot(x - s.pos[0], z - s.pos[2]) < s.r);
    if (!hit) lines.set([x, y, z, x - L * WIND, y + L, z], i * 6);
    const k = (H - y) / v;
    if (i % 5 === 0 && k < 0.24 && !shelters.some((s) => Math.hypot(x0 - s.pos[0], z - s.pos[2]) < s.r)) rings.push({ x: x0, z, k: k / 0.24 });
  }
  return (
    <>
      <lineSegments frustumCulled={false} key={count}>
        <bufferGeometry><bufferAttribute key={t} attach="attributes-position" args={[lines, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#B9CCE6" transparent opacity={opacity} />
      </lineSegments>
      {rings.map((r, i) => (
        <mesh key={i} position={[r.x, 0.008, r.z]} rotation={[-Math.PI / 2, 0, 0]} scale={lerp(0.015, 0.075, r.k)}>
          <ringGeometry args={[0.8, 1, 20]} /><meshBasicMaterial color="#B9CCE6" transparent opacity={0.4 * (1 - r.k)} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
};
