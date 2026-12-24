import { useCurrentFrame } from 'remotion';
import { C } from '../engine/brand';
import { seg } from '../engine/ease';
import { FPS } from '../engine/episode';
import { Box, Bulb, Door, Facade, type Pane, TableLamp, WallWithHole } from '../engine/props';
import { ContactShadow, Stage, Spot } from '../engine/Stage';
import { blinkOn, Stickman } from '../engine/Stickman';
import { TextLayer } from '../engine/type/Text';
import { answer, bulb, CUTS, DOOR_POS, DOOR_YAW, doorOpen, host, LAMP, lampOn, STAIRS, THEIRS, theirWindow, view, visitor } from './answer.timing.ts';

const HOST_BLINKS = [2.0, 8.55, 15.5, 20.75, 25.25], VISITOR_BLINKS = [18.9, 20.9, 26.05];

export const Answer: React.FC = () => {
  const t = useCurrentFrame() / FPS, on = lampOn(t), cam = view(t), H = host(t);
  const outside = (t >= CUTS[0] && t < CUTS[1]) || t >= CUTS[5], street = t >= CUTS[1] && t < CUTS[2], atDoor = t >= CUTS[3] && t < CUTS[5], guest = t >= CUTS[3];
  const panes: Pane[] = [
    { x: THEIRS[0], y: THEIRS[1], on: 0.95 * theirWindow(t) },
    // Asleep: the rest of the building.
    ...[-3.3, -2, 1.75, 3.05].flatMap((x) => [3.2, 1.7, 0.2, -1.3, -2.8].map((y) => ({ x, y, on: 0.025 }))), ...[3.2, 0.2, -1.3, -2.8].map((y) => ({ x: THEIRS[0], y, on: 0.025 })),
    // The stairwell, floor by floor.
    ...STAIRS.map((at, i) => ({ x: 0.45, y: 1.7 - i * 1.02, w: 0.34, h: i === 4 ? 0.9 : 0.5, on: 0.03 + 0.9 * seg(t, at, at + 0.07), color: '#FFD08C' })),
  ];
  return (
    <>
      <Stage bg="#0A101A" fog={[9, 24]} ambient={0.34} cam={cam}>
        {!outside && <Facade z={THEIRS[2]} panes={panes} />}
        {/* Night through the window: cool, on whatever faces the street. */}
        <directionalLight position={[-1.2, 3, -6]} color="#8FB4E8" intensity={outside ? 0.75 : 0.9} />
        {!street && <>
          <Spot from={outside ? [-1.5, 2.6, -4.6] : [atDoor ? -0.6 : 1.9, 2.6, 4.2]} at={outside ? [0, 1.2, -0.6] : [atDoor ? 1.8 : 0.4, 0.9, -0.4]} color="#CBD8EC" power={outside ? 16 + 12 * on : atDoor ? 34 : 28 + 8 * on} angle={0.5} beam={0} shadow={false} />
          {guest && atDoor && <><pointLight position={[3.0, 2.1, 0.1]} color={C.amber} intensity={4.5} distance={5} /><pointLight position={[1.75, 1.75, 0.85]} color="#FFEBD6" intensity={0.9} distance={2.4} /></>}
          <WallWithHole pos={[0, 0, -1.2]} x={[-2.4, 2.35]} hole={[-0.52, 0.62, 0.86, 2.02]} color="#465063" />
          <WallWithHole pos={DOOR_POS} yaw={DOOR_YAW} x={[-0.9, 3.4]} hole={[-0.48, 0.48, 0, 2.13]} color="#465063" frame={false} />
          <Door pos={DOOR_POS} yaw={DOOR_YAW} open={doorOpen(t)} color="#7C6652" />
          <Box pos={[0.6, -0.03, 1]} size={[6.4, 0.06, 4.6]} color="#4A3A2E" />
          {guest && <Box pos={[3.7, 1.35, -0.3]} size={[0.08, 2.8, 3]} color="#A98B68" />}
          {outside && <><Box pos={[0, 1.35, 1.7]} size={[4.8, 2.8, 0.08]} color="#4C5568" /><Box pos={[-0.95, 1.62, 1.64]} size={[0.42, 0.55, 0.03]} color="#2C3442" /></>}
          <Box pos={[LAMP[0] + 0.05, 0.7, LAMP[2]]} size={[0.46, 0.04, 0.4]} color="#5B4332" /><Box pos={[LAMP[0] + 0.05, 0.35, LAMP[2]]} size={[0.38, 0.66, 0.33]} color="#4A3629" />
          <TableLamp pos={LAMP} on={on} />
          <Stickman actor={H} blink={blinkOn(t, HOST_BLINKS)} /><ContactShadow pos={H.pos} size={[0.8, 0.6]} />
          {guest && <><Stickman actor={visitor(t)} color="#D5DAE2" blink={blinkOn(t, VISITOR_BLINKS)} /><ContactShadow pos={visitor(t).pos} size={[0.8, 0.6]} /><Bulb pos={bulb(t)} tilt={0.12} /></>}
        </>}
      </Stage>
      <TextLayer cues={answer.text} t={t} cam={cam} />
    </>
  );
};
