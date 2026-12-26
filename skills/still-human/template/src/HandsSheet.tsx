// The hands at once: open, at rest, closed, pointing; then one hand holding another, open and closed.
import { C } from './engine/brand';
import { add, mul, norm } from './engine/rig';
import type { V3 } from './engine/ease';
import { Fingers } from './engine/Fingers';
import { FIST, inPalm, OPEN, REST, type Hand } from './engine/hands';
import { Floor, Rim, Spot, Stage } from './engine/Stage';

const R = 0.056, hand = (x: number, y: number, curl: V3, thumb: number, dir: V3 = [0.15, 1, 0], n: V3 = [0, 0, 1], side: 1 | -1 = 1): Hand => ({ at: [x, y, 0], r: R, dir: norm(dir), n, side, curl, thumb });
const Whole: React.FC<{ h: Hand; from: V3; color?: string }> = ({ h, from, color = C.ivory }) => <>
  <mesh position={h.at} castShadow><sphereGeometry args={[h.r, 24, 18]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh><Fingers h={h} color={color} />
  {[0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4].map((k) => <mesh key={k} position={add(h.at, mul(from, k * 0.12))}><sphereGeometry args={[0.046, 20, 16]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>)}
</>;
const pair = (x: number, curl: V3, thumb: number) => { const his = hand(x, 1.0, curl, thumb, [0.6, -0.8, 0.05]), hers: Hand = { ...hand(0, 0, [0.3, 0.32, 0.36], 0.25, [-0.93, -0.32, 0.04], [0, 0, -1]), r: R * 0.8 }; return <><Whole h={his} from={[-1, -0.1, 0]} /><Whole h={{ ...hers, at: inPalm(his, hers.r) }} from={[1, 0.25, 0]} color={C.slate} /></>; };
export const HandsSheet: React.FC = () => (
  <Stage cam={{ pos: [0, 1.3, 3.0], look: [0, 1.2, 0], fov: 28 }} ambient={0.8} fog={[6, 14]}>
    <Spot from={[-1.5, 3.4, 3]} at={[0, 1.2, 0]} power={70} angle={0.6} beam={0} color="#FFE3C2" /><Rim power={1.4} /><Floor color="#2A2D33" />
    <Whole h={hand(-0.9, 1.52, OPEN, 0)} from={[0, -1, 0]} /><Whole h={hand(-0.3, 1.52, REST, 0.4)} from={[0, -1, 0]} /><Whole h={hand(0.3, 1.52, FIST, 0.9)} from={[0, -1, 0]} /><Whole h={hand(0.9, 1.52, [0, 1, 1], 0.9)} from={[0, -1, 0]} />
    {pair(-0.5, OPEN, 0.1)}{pair(0.5, FIST, 0.92)}
  </Stage>
);
