# Still Human

Cinematic 3D stickman shorts: Remotion + Three.js. Needs Node 22.18+ and ffmpeg.

```
npm install
npm run develop <id>            start a private research sheet, QC log and publication journal
npm run direct <id>             new scripts with Direction (scripts/direction.ts), including shot checks
npm run render <id> rough       opening, physical action and climax at 1× and silent ½× before finishing
npm run story hold              the script alone: checks, sketches, colour script
npm run check                   types and frame-by-frame physical checks
npm run render planks board     storyboard page: script and one picture per beat
npm run render planks animatic  small version of the whole film with sound
npm run look planks             colour, grey and phone size: where does the eye go? (needs a render)
npm test                        past mistakes that must stay caught
npm run render pilot keys       contact sheet of key moments
npm run render pilot preview    540x960 with sound
npm run render pilot final      1080x1920 + technical report
npm run studio                  live preview in the browser
```
Results go to `out/`. Episodes are in `src/episodes/` (`pilot`: single shot, `gale`: wind and moving camera, `puddle`: comparison, `planks`: story to start from (script, characters who age, steps, rain, several shots), `hold`: interior at night, close-ups of hands with fingers, measured silences, `yes`: one camera, objects and bubbles, script set aside, `answer`: several shots, script set aside).

All models are code. Sound is made of real recordings from a local library (`node scripts/sounds.ts list`), whose sources and licences are in its `library.json`; `out/<episode>-credits.txt` lists those used and any required attribution. The library is in the `still-human` skill folder, or wherever `STILL_HUMAN_SOUNDS` points. Fonts (Barlow Condensed, Inter, Manrope, IBM Plex Mono) are under the SIL Open Font License. Remotion is free for individuals and small teams; larger companies need a licence (https://remotion.dev/license).

For new stories use DirectedStory from ../../scripts/direction.ts in src/episodes/<id>.story.ts. The rough command reads direction.rough in seconds [start, end), or accepts six seconds as arguments for older films. Append sound to mix the normal-speed clips. Hide text in the rough composition for a wordless test. Keep private production/ out of deliveries.
