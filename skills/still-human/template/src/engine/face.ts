// What a face shows, as numbers, so that feelings can be blended, checked and drawn. No React or three import.
import { inOutSine, mix, seg } from './ease.ts';

export type Face = {
  /** -1 effort or anger, 0 calm, 1 worry or grief (inner ends of the brows go up). */ brow: number;
  /** 0..1, brows raised. */ lift: number;
  /** -1 mouth corners down .. 1 smile. */ smile: number;
  /** 0..1, open mouth. */ open: number;
  /** -0.5 half closed .. 1 wide eyes. */ wide: number;
  /** 0..1, eyes closed in happy arcs (above 0.5). */ joy: number;
  /** 0..1, tears on the cheeks. */ tears: number;
};
const f = (x: Partial<Face> = {}): Face => ({ brow: 0, lift: 0, smile: 0, open: 0, wide: 0, joy: 0, tears: 0, ...x });
export const MOODS = {
  calm: f({ smile: 0.15 }), hope: f({ lift: 0.6, smile: 0.5, wide: 0.45 }), tender: f({ brow: 0.35, smile: 0.6, wide: -0.1 }),
  happy: f({ lift: 0.4, smile: 1, wide: 0.1 }), joy: f({ lift: 0.7, smile: 1, open: 0.9, joy: 1 }), laugh: f({ lift: 0.8, smile: 1, open: 1, wide: 0.4 }),
  wonder: f({ lift: 1, open: 0.55, wide: 1 }), shock: f({ brow: 0.6, lift: 1, smile: -0.2, open: 0.6, wide: 1 }),
  effort: f({ brow: -0.8, smile: -0.35, wide: -0.35 }), cold: f({ brow: 0.7, smile: -0.6, open: 0.15, wide: -0.35 }),
  worry: f({ brow: 0.9, lift: 0.3, smile: -0.5, wide: 0.25 }), sad: f({ brow: 1, smile: -0.8, wide: -0.2, tears: 0.25 }),
  cry: f({ brow: 1, lift: 0.2, smile: -1, open: 0.35, wide: -0.25, tears: 1 }),
  /** Smiling so that nobody worries, tears still there. */ brave: f({ brow: 1, smile: 0.75, wide: -0.1, tears: 0.7 }),
  happyTears: f({ brow: 0.6, lift: 0.4, smile: 1, open: 0.55, joy: 1, tears: 0.9 }),
} satisfies Record<string, Face>;
export type Mood = keyof typeof MOODS;

/** feel(t, [[0, 'hope'], [2.1, 'shock', 0.15], [2.6, 'cry', 0.8]]): each feeling starts at its time and takes 0.35 s (or the third value) to arrive. */
export function feel(t: number, keys: [number, Mood, number?][]): Face {
  let now: Face = MOODS[keys[0][1]];
  for (const [at, mood, fade = 0.35] of keys.slice(1)) if (t > at) now = mix(now, MOODS[mood], seg(t, at, at + fade, inOutSine));
  return now;
}
/** Seen from above, level brows look angry, even over a smile: lift their inner ends. k 0..1. Use it on smiles when the camera looks down or the head bows. */
export const soften = (f: Face, k = 1): Face => (k > 0 ? { ...f, brow: Math.max(f.brow, mix(f.brow, 0.45, k)) } : f);
/** Would this smile look angry? above: angle in radians between the direction of the face and the camera, + when the camera is higher. */
export const looksAngry = (f: Face, above: number) => f.smile > 0.3 && f.brow < 0.3 && above > 0.35;
/** How different two faces look, 0..~2. */
export const faceGap = (a: Face, b: Face) => Math.hypot(a.brow - b.brow, 0.6 * (a.lift - b.lift), a.smile - b.smile, a.open - b.open, 0.7 * (a.wide - b.wide), a.joy - b.joy, a.tears - b.tears);
