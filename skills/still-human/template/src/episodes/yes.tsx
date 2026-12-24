import { useCurrentFrame } from 'remotion';
import { C } from '../engine/brand';
import { FPS } from '../engine/episode';
import { Box, Carton, Door, WallWithHole } from '../engine/props';
import { ContactShadow, Floor, Rim, Spot, Stage } from '../engine/Stage';
import { blinkAt, blinkOn, Stickman } from '../engine/Stickman';
import { TextLayer } from '../engine/type/Text';
import { WorldText } from '../engine/type/WorldText';
import { asker, BOX, boxPos, boxTurn, door, DOOR, hero, last, print, TINY, tiny, view, yes } from './yes.timing.ts';

export const Yes: React.FC = () => {
  const t = useCurrentFrame() / FPS, cam = view(t), H = hero(t), open = Math.min(1, -door(t) / 1.2);
  const others = [asker(t, 0), asker(t, 1), asker(t, 2), last(t)];
  return (
    <>
      <Stage bg="#0F1826" fog={[14, 30]} ambient={0.75} cam={cam}>
        <Spot from={[-1.5, 5.5, 5]} at={[0.8, 0.6, 0]} color="#E6ECF7" power={175} angle={0.95} beam={0} />
        <Spot from={[4, 4.5, 5]} at={[2, 0.9, 0]} color="#E9EEF8" power={62} angle={0.5} beam={0} shadow={false} />
        <Rim from={[-2, 4, -3]} power={0.9} />
        <Floor color="#39404C" />
        <WallWithHole pos={DOOR} x={[-9, 6]} h={7} hole={[-0.48, 0.48, 0, 2.13]} color="#3B475B" frame={false} />
        <Door pos={DOOR} open={door(t)} color="#C98A4B" />
        <WorldText pos={[DOOR[0], 2.64, -1.22]} size={0.3} depth={0.05} color={C.amber} glow={1.1} tracking={0.12}>HOME</WorldText>
        <pointLight position={[DOOR[0], 2.35, -0.75]} color={C.amber} intensity={2.6} distance={3.2} />
        <Box pos={[DOOR[0], 1.4, -3.4]} size={[4, 3, 0.05]} color="#E0A766" /><Box pos={[DOOR[0], -0.02, -2.4]} size={[4, 0.06, 2.1]} color="#8A6238" />
        <pointLight position={[DOOR[0] + 0.2, 1.9, -2.2]} color="#FFC98A" intensity={6 + 12 * open} distance={6} />
        <Stickman actor={H} blink={blinkOn(t, [1.15, 3.4, 5.9, 7.75, 9.75, 10.55, 12.4])} /><ContactShadow pos={H.pos} size={[0.7, 0.5]} />
        {others.map((a, i) => <group key={i}><Stickman actor={a} color="#8F9BAE" blink={blinkAt(t, i + 3)} /><ContactShadow pos={a.pos} size={[0.7, 0.5]} /></group>)}
        {[0, 1, 2].map((i) => <group key={i}><Carton pos={boxPos(t, i)} rot={boxTurn(t, i)} size={[0.44, BOX, 0.44]} label="YES" print={print(t, i)} /></group>)}
        <Carton pos={tiny(t)} size={[TINY, TINY * 0.76, TINY]} />
      </Stage>
      <TextLayer cues={yes.text} t={t} cam={cam} />
    </>
  );
};
