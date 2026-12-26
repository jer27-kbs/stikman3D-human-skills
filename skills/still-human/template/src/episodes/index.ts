// Register every episode's timing here, and its component in ../Root.tsx.
import type { Timing } from '../engine/episode.ts';
import { answer } from './answer.timing.ts';
import { yes } from './yes.timing.ts';
import { planks } from './planks.timing.ts';
import { hold } from './hold.timing.ts';
import { gale } from './gale.timing.ts';
import { pilot } from './pilot.timing.ts';
import { puddle } from './puddle.timing.ts';
export const timings: Record<string, Timing> = { pilot, puddle, answer, yes, planks, hold, gale };
