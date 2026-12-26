import { useMemo } from 'react';
import * as THREE from 'three';
import { C } from './brand';
import { mix, type V3 } from './ease';
import { digits, type Hand } from './hands';

const UP = new THREE.Vector3(0, 1, 0);
const Joint: React.FC<{ a: V3; b: V3; r: number; outline: number; color: string }> = ({ a, b, r, outline, color }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = Math.max(0.0005, Math.round(d.length() * 1e5) / 1e5), q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const [skin, line] = useMemo(() => [new THREE.CapsuleGeometry(r, L, 8, 16), new THREE.CapsuleGeometry(r + outline, L, 6, 14)], [r, L, outline]);
  return <group position={mix(a, b, 0.5)} quaternion={q}><mesh geometry={skin} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.6} /></mesh>{outline > 0 && <mesh geometry={line}><meshBasicMaterial color="#050608" side={THREE.BackSide} /></mesh>}</group>;
};
/** Three fingers and a thumb on the round hand of a figure. In the Stage, outside any scaled group: a Hand is in world space. */
export const Fingers: React.FC<{ h: Hand; outline?: number; color?: string }> = ({ h, outline = 0.0022, color = C.ivory }) => <>{digits(h).map((d, i) => <Joint key={i} {...d} outline={outline} color={color} />)}</>;
