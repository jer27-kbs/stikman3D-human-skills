// Screen-space typography. Everything is a function of t.
import { AbsoluteFill } from 'remotion';
import { C } from '../brand';
import type { V3 } from '../ease';
import { count, FRAME, presence, project, SAFE, type TextCue } from './cues';
import { FONT } from './fonts';

const shade = '0 1px 14px rgba(4,7,12,.75)';
const Line: React.FC<{ y: number; o: { opacity: number; y: number }; style: React.CSSProperties; children: React.ReactNode }> = ({ y, o, style, children }) => (
  <div style={{ position: 'absolute', left: SAFE.right, right: SAFE.right, top: y, textAlign: 'center', textWrap: 'balance', opacity: o.opacity, transform: `translateY(${o.y}px)`, color: C.ivory, textShadow: shade, ...style }}>{children}</div>
);
const clampY = (y: number, height: number) => Math.min(FRAME.h - SAFE.bottom - height, Math.max(SAFE.top, y));

/** Name of a side in a comparison. Persistent: it does not animate. */
export const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = C.ivory, size = 44 }) => (
  <span style={{ fontFamily: FONT.label, fontWeight: 600, fontSize: size, lineHeight: 1, letterSpacing: '0.2em', marginRight: '-0.2em', textTransform: 'uppercase', color }}>{children}</span>
);
export const Title: React.FC<{ t: number; at: number; until: number; y?: number; children: React.ReactNode }> = ({ t, at, until, y = 300, children }) => (
  <Line y={clampY(y, 120)} o={presence(t, at, until)} style={{ fontFamily: FONT.label, fontWeight: 600, fontSize: 104, lineHeight: 1.02, letterSpacing: '0.01em' }}>{children}</Line>
);
export const Caption: React.FC<{ t: number; at: number; until: number; y?: number; children: React.ReactNode }> = ({ t, at, until, y = 1370, children }) => (
  <Line y={clampY(y, 150)} o={presence(t, at, until, 10)} style={{ fontFamily: FONT.voice, fontWeight: 500, fontSize: 48, lineHeight: 1.36, letterSpacing: '-0.005em' }}>{children}</Line>
);
/** A time, a date, a place. */
export const Stamp: React.FC<{ t: number; at: number; until: number; corner?: 'left' | 'right'; children: React.ReactNode }> = ({ t, at, until, corner = 'left', children }) => (
  <div style={{ position: 'absolute', top: SAFE.top + 20, [corner]: SAFE[corner], opacity: presence(t, at, until).opacity * 0.86, fontFamily: FONT.data, fontWeight: 500, fontSize: 34, letterSpacing: '0.02em', color: C.ivory, textShadow: shade }}>{children}</div>
);
/** Fixed-width digits: the number changes, its position does not. */
export const Counter: React.FC<{ t: number; at: number; until: number; from: number; to: number; end: number; unit?: string; digits?: number; y?: number }> = ({ t, at, until, from, to, end, unit, digits = 0, y = 300 }) => (
  <Line y={clampY(y, 120)} o={presence(t, at, until)} style={{ fontFamily: FONT.data, fontWeight: 500, fontSize: 92, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>
    {count(t, { at, end, from, to }).toFixed(digits)}{unit && <span style={{ fontSize: 40, marginLeft: 14, color: C.slate, filter: 'brightness(1.35)' }}>{unit}</span>}
  </Line>
);
/** Phone message. With an anchor and camera it stays next to a point of the 3D world, inside the safe area. */
export const Bubble: React.FC<{ t: number; at: number; until: number; from: 'left' | 'right'; typing?: number; y?: number; size?: number; anchor?: V3; cam?: { pos: V3; look: V3; fov: number }; children: string }> = ({ t, at, until, from, typing = 0, y = 420, size = 42, anchor, cam, children }) => {
  const o = presence(t, at, until, 10), sent = t >= at + typing, mine = from === 'right', W = anchor ? Math.min(600, Math.ceil(children.length * size * 0.6 + 70)) : 600;
  // Anchored bubbles sit above their point (use the top of the head), growing upward, so they never cover the figure.
  const p = anchor && cam ? project(anchor, cam) : undefined, left = p ? Math.min(FRAME.w - SAFE.right - W, Math.max(SAFE.left, mine ? p.x - W + 60 : p.x - 60)) : SAFE.left;
  return (
    <div style={{ position: 'absolute', left, width: p ? W : FRAME.w - SAFE.left - SAFE.right, ...(p ? { bottom: FRAME.h - Math.max(SAFE.top + 170, p.y - 26) } : { top: clampY(y, 170) }), display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', opacity: o.opacity, transform: `translateY(${o.y}px)` }}>
      <div style={{ maxWidth: W, padding: '22px 32px 24px', borderRadius: 38, [mine ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 10, background: mine ? '#35588A' : '#29323F', color: C.ivory, fontFamily: FONT.message, fontWeight: size > 50 ? 500 : 400, fontSize: size, whiteSpace: children.includes('\n') ? 'pre' : anchor && children.length < 22 ? 'nowrap' : undefined, lineHeight: 1.32 }}>
        {sent ? children : <span style={{ display: 'flex', gap: 12, height: 55, alignItems: 'center' }}>{[0, 1, 2].map((i) => <i key={i} style={{ width: 14, height: 14, borderRadius: 7, background: C.ivory, opacity: 0.3 + 0.5 * Math.max(0, Math.sin((t - at) * 5 - i * 0.9)) }} />)}</span>}
      </div>
    </div>
  );
};

/** Draws the episode's text cues. Place it after the Stage. */
export const TextLayer: React.FC<{ cues?: TextCue[]; t: number; cam?: { pos: V3; look: V3; fov: number } }> = ({ cues = [], t, cam }) => (
  <AbsoluteFill>
    {cues.map((c, i) => {
      if (t < c.at || t > c.until) return null;
      const p = { t, at: c.at, until: c.until };
      if (c.kind === 'title') return <Title key={i} {...p} y={c.y}>{c.text}</Title>;
      if (c.kind === 'caption') return <Caption key={i} {...p} y={c.y}>{c.text}</Caption>;
      if (c.kind === 'stamp') return <Stamp key={i} {...p} corner={c.corner}>{c.text}</Stamp>;
      if (c.kind === 'counter') return <Counter key={i} {...p} from={c.from} to={c.to} end={c.end} unit={c.unit} digits={c.digits} y={c.y} />;
      return <Bubble key={i} {...p} from={c.from} typing={c.typing} y={c.y} size={c.size} anchor={c.anchor?.(t)} cam={cam}>{c.text}</Bubble>;
    })}
  </AbsoluteFill>
);
/** Working aid: shows what the platforms cover. Never leave it in a final. */
export const SafeZones: React.FC = () => (
  <AbsoluteFill style={{ boxSizing: 'border-box', borderStyle: 'solid', borderColor: 'rgba(232,117,117,.28)', borderWidth: `${SAFE.top}px ${SAFE.right}px ${SAFE.bottom}px ${SAFE.left}px` }} />
);
