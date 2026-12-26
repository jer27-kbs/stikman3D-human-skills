// What an episode says about its sound. Pure data and functions of time.
import type { V3 } from '../ease.ts';
import type { Score } from './score.ts';

/** Independent stems, each written to its own file. */
export const TRACKS = ['ambience', 'foley', 'object', 'texture', 'music'] as const;
export type Track = (typeof TRACKS)[number];
/** "kind" or "kind/material" from the library, e.g. "footstep/wet". */
export type Spec = string;
export type Space = 'open' | 'street' | 'room' | 'hall';
/** Sustained sound. db may change over time; give `pos` when it comes from somewhere, leave it out when it surrounds us. */
export type Bed = {
  sound: Spec; track?: Track; db: (t: number) => number; pos?: (t: number) => V3;
  /** 0 clear .. 1 fully behind something: darker and quieter. */
  occlusion?: (t: number) => number; fadeIn?: number; fadeOut?: number; why?: string;
};
/** One placed sound that the animation cannot reveal by itself, or a musical note (MIDI number). */
export type Shot = { sound: Spec; at: number; track?: Track; db?: number; pos?: V3 | ((t: number) => V3); note?: number; length?: number; fadeIn?: number; why: string };
export type AudioScene = {
  space: Space;
  /** The same camera as the picture: distance, side and direction are heard from there. */
  camera: (t: number) => { pos: V3; look: V3 };
  /** Material under a foot, as one sound or several layers with a level each. */
  surface: (p: V3, t: number) => Spec | [Spec, number][];
  /** Level offset of clothing per figure; -Infinity silences it. */
  cloth?: Record<string, number>;
  /** Stretches where gestures and steps make no sound: memories, dreams. Shots and beds still play. */
  hush?: { at: number; until: number }[];
  /** Sound of a figure's weight arriving on a seat. */
  seat?: Spec;
  beds: Bed[]; shots?: Shot[];
  /** A finished piece of music, instead of notes placed one by one. */
  score?: Score;
  /** Walls or large objects between a source and the camera: 0..1. */
  occlusion?: (source: V3, t: number) => number;
};
