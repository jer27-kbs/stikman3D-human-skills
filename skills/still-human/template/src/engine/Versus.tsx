import { AbsoluteFill } from 'remotion';
import { C } from './brand';
import { SAFE } from './type/cues';
import { Label } from './type/Text';

/** Size of each world: give it to both Stages. Both fit between the platform interface zones. */
export const LANE = { width: 1080, height: 720 };
const TOP = SAFE.top - 40;

/** Two stacked worlds with one label each. */
export const Versus: React.FC<{ top: React.ReactNode; bottom: React.ReactNode; labels: [string, string] }> = ({ top, bottom, labels }) => (
  <AbsoluteFill style={{ backgroundColor: C.charcoal }}>
    {[top, bottom].map((view, i) => (
      <div key={i} style={{ position: 'absolute', top: TOP + i * LANE.height, left: 0, ...LANE, overflow: 'hidden' }}>
        {view}
        <div style={{ position: 'absolute', top: 44, width: '100%', textAlign: 'center' }}><Label>{labels[i]}</Label></div>
      </div>
    ))}
    <div style={{ position: 'absolute', top: TOP + LANE.height - 1, left: 90, right: 90, height: 2, background: 'linear-gradient(90deg, transparent, #77818D88, transparent)' }} />
  </AbsoluteFill>
);
