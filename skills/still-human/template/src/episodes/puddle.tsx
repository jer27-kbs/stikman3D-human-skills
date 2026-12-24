import { useCurrentFrame } from 'remotion';
import { FPS } from '../engine/episode';
import type { Actor } from '../engine/rig.ts';
import { Bench, Puddle as Water, Splash } from '../engine/props';
import { ContactShadow, Floor, Rim, Spot, Stage } from '../engine/Stage';
import { blinkAt, Stickman } from '../engine/Stickman';
import { LANE, Versus } from '../engine/Versus';
import { BENCH_POS, camera, cross, doer, leave, overthinker, PUDDLE_X, wet } from './puddle.timing.ts';

const World: React.FC<{ t: number; actor: Actor; splashes: number[]; seed: number }> = ({ t, actor, splashes, seed }) => (
  <Stage {...LANE} cam={{ ...camera(), fov: 29.5 }} ambient={0.3} fog={[6, 13]}>
    <Spot from={[-1.5, 3.6, 1.3]} at={[0.2, 0, 0]} power={95} angle={0.52} beam={0.1} />
    <Spot from={[2.6, 2.6, 3.4]} at={[0, 0.9, 0]} color="#DCE6F5" power={16} angle={0.5} beam={0} shadow={false} />
    <Rim from={[2, 3, -4]} power={1.3} />
    <Floor color="#2A2D33" />
    <Bench pos={BENCH_POS} width={0.95} />
    <Water pos={[PUDDLE_X, 0, 0]} t={t} ripples={splashes.map((at) => ({ at, x: 0 }))} />
    {splashes.map((at) => <Splash key={at} pos={[PUDDLE_X, 0, 0]} at={at} t={t} />)}
    <ContactShadow pos={actor.pos} size={[0.7, 0.45]} />
    <Stickman actor={actor} blink={blinkAt(t, seed)} />
  </Stage>
);

export const Puddle: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Versus labels={['Overthinker', 'Doer']}
      top={<World t={t} actor={overthinker(t)} splashes={wet(leave)} seed={1} />}
      bottom={<World t={t} actor={doer(t)} splashes={wet(cross)} seed={2} />} />
  );
};
