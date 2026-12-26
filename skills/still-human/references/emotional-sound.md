# Emotional sound design

What sound should tell. How to build it: `audio.md`. No voiceover.

Plan it with the storyboard, in the `sound` of each beat and in `craft.silences`: what we hear, what disappears, and why. A strong line or gesture gets room before and after it.

Each sound has a reason that is **physical** (this touches that), **spatial** (where, how far, behind what) or **emotional** (how the character hears it). "More dynamic" is not a reason.

| Device | Use | In the engine |
|---|---|---|
| Ambience as state | the world draws back or returns when the feeling does | bed `db` and `occlusion` ramps |
| Off-screen sound | someone is coming, before we see them; the best source of anticipation | `shots` with a `pos` outside the frame, and `occlusion` |
| Sound bridge | the next scene is heard 0.3-1 s before its image, or the last one lingers | place the shot across a time in `cuts` |
| Subjective sound | the world as heard by an absorbed character: dull, distant, then suddenly clear | ramp `occlusion` on every bed, release it at the stimulus |
| Auditory memory | a sound linked to someone returns without them | same recording, lower and more distant |
| Weather that acts | the gust that pushes the body is the one we hear; its end is the relief | bed `db` computed from `wind(t).force` |
| Counterpoint | cheerful sound on a lonely image, or a tiny sound on a huge decision | choose, do not comment |
| Silence | before the turn, or after the last gesture | beds down 8-10 dB, not to zero: a room is never empty. Measured by the sound script |

- The recurring object deserves a recurring sound (the click of a lamp). By the end that sound alone carries the meaning.
- Sound shares the feeling: a caught breath at a shock, rain nearer when someone suffers and further away in the embrace, rising notes and birds for joy. Joy needs more notes than sadness.
- Music has a **tune of 3 to 5 notes tied to one person or promise**. It starts unfinished in the opening, disappears when things go wrong, comes back whole at the reunion and rests inside the final hold (`broken` and `melody` in `music.ts`). Under it, quiet broken chords, 8 dB lower. A film without any love story can stay without music.
- An off-screen sound must be explained soon by the picture. An unexplained one is a mistake, not a mystery.
- Mute test, then blind test: with eyes closed, can one tell where it is and that something changes?

## Sound against movement

Mark absolute cue times in direction.shots[].sync for steps, contact, impacts, changes in breath, environmental responses and any permitted score change. Use the real timing and audio tools to place them. Align the attack with the planted foot, latch or landing, then allow room reflections and loose material to trail. Pull the ambience back for a held decision and let it return with the release. Check the mix by ear at normal speed, then mute it to test the body's clarity. Use the audio report to investigate offsets.
