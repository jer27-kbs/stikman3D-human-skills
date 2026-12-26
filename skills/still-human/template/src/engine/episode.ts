import type { AudioScene } from './audio/scene.ts';
import type { V3 } from './ease.ts';
import type { Face } from './face.ts';
import type { Actor } from './rig.ts';
import type { Story } from './story.ts';
import type { TextCue } from './type/cues.ts';
import type { View } from './camera.ts';
import type { Wind } from './wind.ts';

/** sound: played when the contact begins (from > 0). */
export type Contact = { name: string; a: V3; b: V3; from: number; to: number; sound?: string };
/** Everything about an episode that is not picture. Pure data + functions of time, so Node can check it. */
export type Timing = {
  id: string; duration: number;
  /** Every figure at time t (seconds). */
  actors: (t: number) => Record<string, Actor>;
  /** What each face shows at time t (see face.ts), and the drawing scale of figures that are not full size. */
  faces?: (t: number) => Record<string, Face>;
  scale?: (t: number) => Record<string, number>;
  /** Pairs of world points that must coincide during [from, to], e.g. hand and handle. */
  contacts?: (t: number) => Contact[];
  /** Sound world. Steps, gestures, sitting and contacts are detected from the animation, not listed here. */
  audio: AudioScene;
  /** On-screen text, if the story truly needs any. Most episodes have none. */
  text?: TextCue[];
  /** The script (see references/visual-storytelling.md). */
  story?: Story;
  /** Times of the shot changes. Figures may be repositioned exactly there. */
  cuts?: number[];
  /** Times when a body hits something (a fall): sudden stops are normal for a quarter of a second around them. */
  impacts?: number[];
  /** Camera as a function of time, and the point the viewer should be looking at: checked for framing and eye trace. */
  view?: (t: number) => View;
  /** The wind of the film, when there is one (see wind.ts): the check compares it with the bodies. */
  wind?: Wind;
  focus?: (t: number) => V3;
  /** Things a stranger needs to see (the hero, the goal, the obstacle): in frame and big enough from `from` to `to`. size = height in metres. */
  mustSee?: { name: string; at: (t: number) => V3; size: number; from: number; to: number }[];
  /** Seconds to inspect on the keyframe sheet: opening, turn, climax, ending, contacts. */
  keyMoments: number[];
};
export const FPS = 30;
