// Typography that lives in the scene: lit, fogged, hidden by whoever walks in front of it, with real thickness.
import { useEffect, useMemo, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import * as THREE from 'three';
import { C } from '../brand';
import type { V3 } from '../ease';
import { FONT, fontsReady } from './fonts';

const PX = 200;
function draw(text: string, family: string, weight: number, tracking: number) {
  const c = document.createElement('canvas'), x = c.getContext('2d')!, font = `${weight} ${PX}px "${family}"`;
  x.font = font; x.letterSpacing = `${tracking * PX}px`;
  const lines = text.split('\n'), w = Math.max(...lines.map((l) => x.measureText(l).width - tracking * PX));
  c.width = Math.ceil(w + PX * 0.3); c.height = Math.ceil(lines.length * PX * 1.08 + PX * 0.3);
  x.font = font; x.letterSpacing = `${tracking * PX}px`; x.fillStyle = '#fff'; x.textBaseline = 'middle';
  lines.forEach((l, i) => x.fillText(l, (c.width - (x.measureText(l).width - tracking * PX)) / 2, PX * 0.15 + (i + 0.54) * PX * 1.08));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return { t, w: c.width / PX, h: c.height / PX };
}
/** size = letter height in metres. depth = thickness in metres (0 = painted on a surface). rot x = -PI/2 lays it on the ground. */
export const WorldText: React.FC<{ children: string; pos: V3; rot?: V3; size?: number; depth?: number; color?: string; font?: keyof typeof FONT; weight?: number; tracking?: number; opacity?: number; glow?: number }> = ({
  children, pos, rot = [0, 0, 0], size = 0.3, depth = 0.03, color = C.ivory, font = 'label', weight = 600, tracking = 0.06, opacity = 1, glow = 0,
}) => {
  const [ready, setReady] = useState(false), [handle] = useState(() => delayRender('World text'));
  useEffect(() => { fontsReady.then(() => setReady(true)); }, []);
  const tex = useMemo(() => (ready ? draw(children, FONT[font], weight, tracking) : null), [ready, children, font, weight, tracking]);
  useEffect(() => { if (tex) requestAnimationFrame(() => continueRender(handle)); }, [tex, handle]);
  if (!tex || opacity <= 0) return null;
  const layers = depth > 0 ? Math.max(2, Math.ceil(depth / (size * 0.012))) : 1;
  return (
    <group position={pos} rotation={rot} scale={size}>
      {Array.from({ length: layers }, (_, i) => {
        const front = i === layers - 1;
        return (
          <mesh key={i} position={[0, 0, layers > 1 ? ((i / (layers - 1) - 0.5) * depth) / size : 0]} castShadow={depth > 0 && (i === 0 || front)} receiveShadow renderOrder={front ? 2 : 1}>
            <planeGeometry args={[tex.w, tex.h]} />
            <meshStandardMaterial map={tex.t} alphaTest={front && layers === 1 ? 0.02 : 0.5} transparent={opacity < 1 || layers === 1} opacity={opacity} depthWrite={layers > 1} side={THREE.DoubleSide}
              color={front ? color : new THREE.Color(color).multiplyScalar(0.42)} emissive={color} emissiveMap={tex.t} emissiveIntensity={front ? glow : 0} roughness={0.7} />
          </mesh>
        );
      })}
    </group>
  );
};
