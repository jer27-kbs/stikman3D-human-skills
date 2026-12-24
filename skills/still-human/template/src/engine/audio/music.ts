// A small score for piano, written as data. Broken chords under a slow melody; the same motif comes back when the same thought does.
import type { Shot } from './scene.ts';

/** chord = MIDI notes from low to high, played one after the other every `step` seconds, over `beats` notes, from `at`. */
export const broken = (at: number, chord: number[], o: { beats?: number; step?: number; db?: number; why?: string } = {}): Shot[] =>
  Array.from({ length: o.beats ?? 8 }, (_, i) => { const n = chord.length, up = i % (2 * n - 2); return { sound: 'piano', note: chord[up < n ? up : 2 * n - 2 - up], at: at + i * (o.step ?? 0.42), db: (o.db ?? -15) + (i % 4 === 0 ? 1.5 : 0) - (i % 2), why: o.why ?? 'music' }; });
/** notes: [seconds after `at`, MIDI note]. */
export const melody = (at: number, notes: [number, number][], db = -7, why = 'melody'): Shot[] => notes.map(([s, note]) => ({ sound: 'piano', note, at: at + s, db, why }));
