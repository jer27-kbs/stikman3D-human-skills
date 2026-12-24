---
name: still-human
description: Create cinematic 3D stickman shorts (9:16) end to end - idea, storyboard, character animation, script and retention beat sheet, hooks, captions, animatic, natural recorded sound design, restrained typography, checks and rendered MP4 - with a bundled Remotion + Three.js engine. Use whenever the user wants a stickman / stick figure / "bonhomme bâton" video, a "Still Human" episode, a silent emotional animated short, or an "Overthinker vs Doer" / "People Pleaser vs Boundary Setter" style comparison, including just ideas, storyboards, sound, on-screen text or fixes for such videos, even if they only say "fais-moi une vidéo stickman".
---
# Still Human: stickman film director

Deliver rendered films, not plans. Brand promise: **No words. Just feelings.** (no voice, very few written words). First duty: **a stranger understands it at first viewing.** Second: **the characters feel what happens to them, and we see it on their faces.** Third: **the hero falls and gets up again**, so that people hold their breath. 45 seconds at most unless the user asks for more. Speak the user's language; titles and any on-screen text default to English.

The engine in `template/` already solves the hard parts (IK skeleton with fixed limb lengths, walking without foot sliding, sitting, turning, lights, wet ground, rain, props, a spatial audio engine with a library of real recordings, typography, checks). Build episodes on it instead of writing a new renderer, and spend the effort on story and acting.

## Workflow

Story first: a beat costs a sentence to change on paper and an hour in 3D. Read a reference when its step comes, not all of them at once.

| Need | Read |
|---|---|
| is it understandable, idea as an object, first frame | `references/clarity.md` (always, first) |
| something to lose, bond, price, choice | `references/stakes.md` (always, second) |
| why we care: the reason for the wish, human gestures, places that live | `references/touching.md` (always, third) |
| the fall and the rise, one meaning per symbol, ageing, memories, fitting in 45 s | `references/suspense.md` (always, fourth) |
| premise, viewer's mind, visual language, beat sheet, story tests | `references/visual-storytelling.md` (always) |
| hooks, supporting hook, payoff, rewatch and share, anti-boring review, analytics | `references/retention.md` (always) |
| reactions, faces, tears, joy, poses, blinks | `references/character-acting.md` (always, before animating) |
| shots, cuts, eye trace, camera | `references/cinematic-editing.md` |
| whether and what to write on screen | `references/caption-psychology.md`, then `typography.md` for the look |
| what sound should tell | `references/emotional-sound.md`, then `audio.md` to build it |
| code, coordinates, props, check messages | `references/engine.md` |
| what these rules are based on | `references/sources.md` |

**0. Brief.** If the user supplied example videos, run the `video-rea` skill on them. If the message, the situation, the ending or the use of text is still open, run the `video-brief` skill and get a yes on the one-sentence story. Without these skills, do the same by hand: look at the examples, ask 3 or 4 short questions, propose one sentence.

**1. Concepts.** If the user gave an idea, use it, but test it with `stakes.md`. Otherwise propose three developed concepts that differ in tone and format, each with: the film in one simple sentence, the object that makes the idea visible, who loves whom and what is lost, why the hero wants it (the everyday situation that opens the film), **the fall and what makes them get up**, human insight, premise linked by "but / therefore", goal and stakes, three hooks with the chosen one, both payoffs, captions or none, who would share it with whom, and its main weakness. Recommend one and let the user choose.

**2. Script.** Write `<id>.story.ts`: the `clarity`, `heart` and `struggle` blocks first, then beat sheet, `reactions` (every event and what it does to each person), viewer's knowledge and assumptions, caption script, acting, colour and sound plan, written verdicts of the story tests. Read it back as a viewer who may leave at any beat, revise at least once, and only then animate. A short edit or a fix to an existing film does not need a new script.

**3. Set up once per project.** Reuse the user's existing project if there is one (a folder with `src/engine/rig.ts`). Otherwise:
```bash
cp -r <this skill's folder>/template ./still-human && cd still-human && npm install
```
It needs Node 22.18+ and ffmpeg. The install downloads about 3 minutes' worth of packages plus a headless browser on first render: run it in the background while you write the episode.

**4. Build the episode.** Read `references/engine.md`, and use the closest example as a model: `src/episodes/planks.*` (opening that gives the reason, a fall and a rise, a father who ages, memories, an edit list that keeps it under 45 s, faces, a relic that changes hands, furnished sets, score with a returning tune; start here), `yes.*` (one camera, objects and bubbles; script set aside: nothing at stake), `answer.*` (several shots and cuts; its script was set aside as unclear, use only its camera code), `pilot.*` (single shot) or `puddle.*` (versus). Besides the script, two files:
- `<id>.timing.ts`: duration, where every figure is at time `t`, contacts, the `audio` block, `text` if any, `cuts`, `view`, `focus`, `story`, `mustSee`, key moments. No React or three imports: the check and audio scripts run it directly.
- `<id>.tsx`: camera, light, set, and the figures.

Read `references/audio.md` before writing the `audio` block: steps, gestures and contacts are found in the animation itself, so you only describe the place, its surfaces and its ambience, and look for missing recordings early. Read `references/typography.md` only if the story truly needs words.

Register both in `src/episodes/index.ts` and `src/Root.tsx`.

**5. Check, look, fix, in this order** (cheapest first, because a render costs minutes and a check costs one second):
```bash
npm run check                 # types, then sliding feet, unreachable limbs, jerks, lost contacts on every frame, missing sounds, unreadable text, holes in the script, no ordeal, longer than 45 s, too much to guess, goal or hero too small, framing and eye trace, events nobody reacts to
npm run render <id> board     # storyboard page: one picture per beat with the script
npm run render <id> animatic  # small, fast version of the whole film with its real sound
npm run render <id> keys      # contact sheet of the key moments: open it and look
npm run render <id> preview   # 540x960 with sound, plus a motion sheet
```
Open the images yourself after each render and judge them with the list below. Run the anti-boring review of `references/retention.md` on the animatic, write the findings, fix, and send the user the storyboard and the `preview`: the animatic is only 378 px wide and makes good pictures look poor, so never present it as the quality of the film. Do not explain the film first: ask what they understand. If it differs from the brief, the film is wrong, not the viewer. Get their agreement on the story before `final`, unless they asked you to go straight to the video.

**6. Final.** `npm run render <id> final` gives 1080x1920, 30 fps, H.264, AAC and a `-qa.json`. Open that report: size, duration, audio present, about -16 LUFS (quieter is fine for a sparse scene, the audio script says why), peak at or below -1 dB, no unintended black or frozen stretch. Then go through "Check before delivery" in `references/audio.md`. Deliver the MP4, the lines of `out/<id>-credits.txt` if attribution is required, and a project ZIP without `node_modules` and `out` if they want the source.

## What to look for in the images

- **Does the first frame show who, what they want and what is in the way?** No logo, no empty stage.
- After 5 s, can we say **why** they want it, and not only what?
- Is it at least as rich as `pilot` (wet street, lit city, warm lamp)? Compare side by side. Bare floor, flat sky or one even light everywhere: go back to "A rich picture" in `engine.md`. Every new film must hold that level.
- Is there a moment when we think it is over? Is the goal in the picture, far away, at that moment?
- Can the main symbol be read in only one way? Has everyone aged by the same number of years?
- Do people touch, kneel, hesitate, look at each other, or do they only make faces?
- Is something precious visibly shrinking, and do we see it before the hero does?
- Is the hero seen from the side or the front, in full, when we meet them?
- With sound off and no text, is it clear what each figure wants, and what changes?
- After every event, does the face and the body of each person change, large enough to read on a phone?
- Is the happiest moment as strong as the saddest: close faces, big gestures, bright light, at least 4 s?
- At the turn, do we see the face of the person who understands?
- Are the figures ivory and readable at phone size? Too blue or too dark means the fill light is too weak or too saturated. The picture must stay bright and clear even at night or in rain: visible sky, no black areas.
- Can you see the eyes at the emotional moments? If not, move the camera to the side the figure faces.
- Do hands touch what they hold? Do heads, arms and props pass through each other? The check script does not test intersections, only you can see them.
- In a versus, is one half empty or still for more than about 2 seconds? Give that figure somewhere to be and something small to do.
- Is the main action clear of the top 10% and bottom 20%, where apps draw their interface?

## Identity

- Real stick figures: round head, tube limbs, simple hands and feet. No clothes, muscles, robots or cartoon bodies. Same proportions in every episode (`BODY` in `rig.ts`); tell figures apart with slate `#77818D`, or one accessory.
- Colours: charcoal `#080A0D`, midnight `#172438`, ivory `#F5F6FA`, amber `#FFB86B`, memory blue `#7199CF`, muted rose `#E87575`. One accent per scene, with a reason in the story. Warm/cool shifts carry the emotion. Prefer the bright version of a scene; when the story ends well, end in warm daylight.
- No speech or voiceover. Written words are few and concrete: a label on an object, a bubble of 1 to 4 words, a number, at most one closing line. Use them as soon as they remove a guess; never to name an emotion the body already plays, or to rescue a confusing scene.
- Sound must be natural: real recordings, each with a visible or expected cause, heard from the camera's position. No beeps, whooshes or generic impacts; generated sound only when no recording exists, and say so.
- Reference images set the quality bar. Do not copy another channel's characters, scenes, titles or logos; propose an original situation in the same format.

## Honesty

No formula guarantees views: never promise or imply it, and never invent analytics. Do not claim to have watched a film or a talk you could not open. Say what was checked and how. Contact and motion sheets show poses and pacing but do not prove fluid motion, and loudness figures are not listening: say so and ask the user to watch the preview with sound. If rendering is not possible, report the blocker; never pass off flat SVG or slides as the 3D film.
