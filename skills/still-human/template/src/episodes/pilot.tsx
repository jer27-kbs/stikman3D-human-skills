import { useCurrentFrame } from 'remotion';
import { C } from '../engine/brand';
import { seg, type V3 } from '../engine/ease';
import { FPS } from '../engine/episode';
import { Bench, canopy, Skyline, StreetLamp, Umbrella, UMBRELLA } from '../engine/props';
import { ContactShadow, Rain, Rim, Spot, Stage, WetGround } from '../engine/Stage';
import { blinkAt, Stickman } from '../engine/Stickman';
import { camera, sitter, SITTER, walker } from './pilot.timing.ts';

const LAMP: V3 = [-0.62, 0, -0.75];

export const Pilot: React.FC = () => {
  const t = useCurrentFrame() / FPS, A = sitter(t), B = walker(t), warm = seg(t, 4.6, 6.4);
  return (
    <Stage bg="#0C1420" fog={[7, 17]} ambient={0.5} cam={{ ...camera(t), fov: 36 }}>
      <Spot from={[LAMP[0], 2.5, LAMP[2] + 0.38]} at={[0.05, 0, 0.35]} power={34 + 16 * warm} angle={0.8} beam={0.13 + 0.05 * warm} />
      <Spot from={[-3, 3.2, 4.5]} at={[0, 0.8, 0]} color="#CBD8EC" power={48} angle={0.5} beam={0} shadow={false} />
      {/* The emotional turn: warmth gathers under the umbrella. */}
      <pointLight position={[-0.45, 1.5, 0.85]} color={C.amber} intensity={1.5 * warm} distance={2.6} />
      <Rim from={[2.5, 3.5, -4]} power={1.5} />
      <Skyline />
      <WetGround>
        <Bench pos={[-0.32, 0, 0]} width={1.15} />
        <StreetLamp pos={LAMP} height={2.62} glow={0.75 + 0.25 * warm} />
        <Stickman actor={A} color="#D5DAE2" blink={Math.max(1 - seg(t, 5, 5.5), blinkAt(t, 1))} />
        <Stickman actor={B} blink={blinkAt(t, 2)} />
        <Umbrella grip={B.grip} axis={B.axis} />
      </WetGround>
      <ContactShadow pos={[SITTER[0], 0, 0.42]} size={[0.6, 0.5]} />
      <ContactShadow pos={[SITTER[0], 0, 0]} size={[1.5, 0.8]} opacity={0.45} />
      <ContactShadow pos={B.pos} size={[0.8, 0.5]} />
      <Rain t={t} shelters={[{ pos: canopy(B.grip, B.axis), r: UMBRELLA.r }]} />
    </Stage>
  );
};
