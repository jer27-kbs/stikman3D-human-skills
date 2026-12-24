// Every typographic element at once, screen-space and in the world, with the platform zones shown.
import { useCurrentFrame } from 'remotion';
import { C } from './engine/brand';
import { FPS } from './engine/episode';
import type { V3 } from './engine/ease';
import { STAND, STAND_HIP } from './engine/rig';
import { Phone } from './engine/props';
import { ContactShadow, Floor, Rim, Spot, Stage } from './engine/Stage';
import { Stickman } from './engine/Stickman';
import type { TextCue } from './engine/type/cues';
import { Label, SafeZones, TextLayer } from './engine/type/Text';
import { WorldText } from './engine/type/WorldText';

const cam = { pos: [0.5, 1.5, 6] as V3, look: [0, 1.0, 0] as V3, fov: 36 };
const cues: TextCue[] = [
  { kind: 'stamp', text: '23:41', at: 0, until: 4, event: 0, adds: 'how late it is' },
  { kind: 'counter', from: 0, to: 128, end: 2.5, unit: 'days', at: 0, until: 4, event: 0, adds: 'time passed', y: 200 },
  { kind: 'bubble', text: 'Are you home?', from: 'left', anchor: () => [0.3, 1.95, 0], typing: 1, at: 0, until: 4, event: 0, adds: 'the message' },
  { kind: 'caption', text: 'He still had the key.', at: 0, until: 4, event: 0, adds: 'a fact the image cannot show' },
];
export const TypeSheet: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <>
      <Stage cam={cam} ambient={0.5}>
        <Spot from={[-1.5, 4, 2]} at={[0, 0, 0]} power={95} angle={0.55} beam={0.08} /><Rim /><Floor color="#2A2D33" />
        <WorldText pos={[0.05, 0.62, -0.7]} size={0.62} depth={0.09}>STAY</WorldText>
        <WorldText pos={[0, 0.012, 0.9]} rot={[-Math.PI / 2, 0, 0]} size={0.2} depth={0} font="data" weight={500} tracking={0.02} color={C.amber}>PLATFORM 2</WorldText>
        <Stickman actor={{ pos: [-0.1, 0, 0], yaw: 0.25, pose: { ...STAND, headPitch: 0.35, handR: [-0.05, STAND_HIP + 0.2, 0.33] } }} />
        <Phone pos={[-0.07, STAND_HIP + 0.24, 0.33]} yaw={0.25} /><ContactShadow pos={[-0.1, 0, 0]} />
      </Stage>
      <TextLayer cues={cues} t={t} cam={cam} />
      <div style={{ position: 'absolute', top: 1290, width: '100%', textAlign: 'center' }}><Label>Overthinker</Label></div>
      <SafeZones />
    </>
  );
};
