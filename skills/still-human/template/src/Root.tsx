import { Composition } from 'remotion';
import { FPS } from './engine/episode';
import { HandsSheet } from './HandsSheet';
import { ModelSheet } from './ModelSheet';
import { TypeSheet } from './TypeSheet';
import { timings } from './episodes/index.ts';
import { Answer } from './episodes/answer';
import { Gale } from './episodes/gale';
import { Hold } from './episodes/hold';
import { Yes } from './episodes/yes';
import { Planks } from './episodes/planks';
import { Pilot } from './episodes/pilot';
import { Puddle } from './episodes/puddle';

const films: Record<string, React.FC> = { pilot: Pilot, puddle: Puddle, answer: Answer, yes: Yes, planks: Planks, hold: Hold, gale: Gale };

export const Root: React.FC = () => (
  <>
    {Object.values(timings).map((e) => (
      <Composition key={e.id} id={e.id} component={films[e.id]} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(e.duration * FPS)} />
    ))}
    <Composition id="model-sheet" component={ModelSheet} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="hands-sheet" component={HandsSheet} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="type-sheet" component={TypeSheet} width={1080} height={1920} fps={FPS} durationInFrames={4 * FPS} />
  </>
);
