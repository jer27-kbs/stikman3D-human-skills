---
name: still-human
description: Create cinematic 3D stickman shorts (9:16) end to end - idea, storyboard, character animation, script and retention beat sheet, hooks, captions, animatic, natural recorded sound design, restrained typography, checks and rendered MP4 - with a bundled Remotion + Three.js engine. Use whenever the user wants a stickman / stick figure / "bonhomme bâton" video, a "Still Human" episode, a silent emotional animated short, or an "Overthinker vs Doer" / "People Pleaser vs Boundary Setter" style comparison, including just ideas, storyboards, sound, on-screen text or fixes for such videos, even if they only say "fais-moi une vidéo stickman".
---
# Still Human: stickman film director

Deliver rendered films, not plans. Brand promise: **No words. Just feelings.** (no voice, very few written words). First duty: **a stranger understands it at first viewing.** Second: **the characters feel what happens to them, and we see it on their faces.** Third: **the hero falls and gets up again**, so that people hold their breath. Fourth: **the idea is something one can see**, an object or a gesture that changes meaning: this is what the films of the channel share, not a plot or a palette. 45 seconds at most unless the user asks for more. Speak the user's language; titles and any on-screen text default to English.

The engine in `template/` already solves the hard parts (IK skeleton with fixed limb lengths, walking without foot sliding, sitting, turning, lights, wet ground, rain, props, a spatial audio engine with a library of real recordings, typography, checks). Build episodes on it instead of writing a new renderer, and spend the effort on story and acting.

## Workflow

For a new story, begin with lived experience before inventing a premise. For a repair, preserve the approved story and revisit only affected stages. Story first: a beat costs a sentence to change on paper and an hour in 3D. Read a reference when its step comes, not all of them at once.

| Need | Read |
|---|---|
| research, ten ideas and selection prompt | `references/experience.md` (before any new story, including a supplied premise) |
| shot template, generation prompts and rough motion | `references/directing.md` (script through preflight) |
| is it understandable, idea as an object, first frame | `references/clarity.md` (first story test) |
| something to lose, bond, price, choice | `references/stakes.md` (always, second) |
| why we care: the reason for the wish, human gestures, places that live | `references/touching.md` (always, third) |
| the fall and the rise, one meaning per symbol, ageing, memories, fitting in 45 s | `references/suspense.md` (always, fourth) |
| two questions, proof of change, what is new when something comes back, each shot's job, one ending, silences | `references/scene-design.md` (always, fifth) |
| danger, wind, moving camera, a threat, events that cause each other | `references/intensity.md` (stories with an ordeal, a journey or bad weather) |
| palette of each sequence, separation of subject and background | `references/color-script.md` (always, before lights and sets) |
| premise, viewer's mind, visual language, beat sheet, story tests | `references/visual-storytelling.md` (always) |
| hooks, supporting hook, payoff, rewatch and share, analytics | `references/retention.md` (always) |
| reactions, faces, tears, joy, poses, blinks | `references/character-acting.md` (always, before animating) |
| shots, cuts, eye trace, camera | `references/cinematic-editing.md` |
| whether and what to write on screen | `references/caption-psychology.md`, then `typography.md` for the look |
| what sound should tell | `references/emotional-sound.md`, then `audio.md` to build it |
| code, coordinates, props, check messages | `references/engine.md` |
| passes to run on paper and on the picture, past mistakes | `references/quality-control.md` (always, from the storyboard on) |
| short lessons from finished films | `references/lessons.md` (always, before the script) |
| how to correct or extend this skill | `references/improving.md` |
| what these rules are based on | `references/sources.md` |

**0. Brief and setup.** Follow setup below before using any project command. Run `npm run develop <id>` for a new film. Keep research, selection, review and publication learning in the private `production/<id>.md`. Read the last relevant journals. Research before proposing a story, even in a brief. For ideas alone use the same worksheet without installing dependencies.

 If the user supplied example videos, run the `video-rea` skill on them. If they are earlier films of the channel, note what worked and what did not, shot by shot; a view count does not say why, so treat each reason as a guess to test. If the message, the situation, the ending or the use of text is still open, run the `video-brief` skill and get a yes on the one-sentence story. If your tool does not list them, read `video-rea/SKILL.md` and `video-brief/SKILL.md` in the folder next to this one. If they are not there either, do the same by hand: look at the examples, ask 3 or 4 short questions, propose one sentence.

**1. Concepts.** Use `experience.md` to research public first-person accounts, separate reports from invention and score ten original concepts before selecting. For a fixed idea explore ten distinct ways to tell it within the brief, keep the user’s premise and explain your strongest treatment. For an open brief, shortlist three developed concepts that differ in tone and format, each with: the film in one simple sentence, the object that makes the idea visible, who loves whom and what is lost, why the hero wants it (the everyday situation that opens the film), **the fall and what makes them get up**, human insight, premise linked by "but / therefore", goal and stakes, three hooks with the chosen one, both payoffs, captions or none, who would share it with whom, and its main weakness. Before proposing one, answer: is it understood without a line, could it have happened to the viewer, what do they want, what can they lose, which decision is hard, what changes in the picture, why is the end worth the wait, which object or gesture comes back? Reject a concept that lives only from its narration, its decor or a surprise. Explain why the recommendation warrants production, what could fail and how to test it. Let the user choose when the choice is open.

**2. Script.** Write `<id>.story.ts`: the `clarity`, `heart` and `struggle` blocks first, then `chain` when there is an ordeal (rule, threat, price of each answer: `intensity.md`), then `craft` (questions, proof, repeats, three endings, silences, colour script), then the beat sheet with `play` and, if useful, a `sketch` per beat, `reactions` (every event and what it does to each person), viewer's knowledge and assumptions, caption script, acting, colour and sound plan, written verdicts of the story tests. Use `DirectedStory` and complete `direction` as in `directing.md`. Plan light and intensity before building any scene. Run `npm run direct <id>`: it judges the script without any 3D and writes `out/<id>-script.html` (sketches in the planned colours, colour and grey). Read it back as a viewer who may leave at any beat, revise at least once, show it to the user, and only then animate. `src/episodes/hold.story.ts` models the original story fields. Add the direction block for new stories. A short edit or a fix to an existing film does not need a new script.

**Setup (once, at step 0).** Reuse the user's existing project if there is one (a folder with `src/engine/rig.ts`). If it predates the new scripts, keep its engine and films intact. Use `template/production.md` and the manual checks in `directing.md`, or run the new tooling in a separate compatible project copy. Otherwise:
```bash
cp -r <this skill's folder>/template ./still-human && cd still-human && npm install
```
It needs Node 22.18+ and ffmpeg. The install downloads about 3 minutes' worth of packages plus a headless browser on first render: run it in the background while you write the episode.

**3. Block the opening, hardest physical action and emotional climax.** Use the build instructions below for just those ranges first, with simple sets and working poses, grips, camera and light. Register the episode. Run `npm run render <id> rough` and the preflight in `quality-control.md`. Correct and retest weak ranges before polishing the whole episode.

**4. Build the episode.** Read `references/engine.md`, and use the closest example as a model: `src/episodes/planks.*` (opening that gives the reason, a fall and a rise, a father who ages, memories, an edit list that keeps it under 45 s, faces, a relic that changes hands, furnished sets, score with a returning tune; start here), `hold.*` (interior at night, close-ups of hands with fingers, planned silences, a memory), `gale.*` (10 s of technique: wind on cloth, bodies and sound, camera that dives, follows and takes a blow), `yes.*` (one camera, objects and bubbles; script set aside: nothing at stake), `answer.*` (several shots and cuts; its script was set aside as unclear, use only its camera code), `pilot.*` (single shot) or `puddle.*` (versus). Besides the script, two files:
- `<id>.timing.ts`: duration, where every figure is at time `t`, contacts, the `audio` block, `text` if any, `cuts`, `view`, `focus`, `story`, `mustSee`, key moments. No React or three imports: the check and audio scripts run it directly.
- `<id>.tsx`: camera, light, set, and the figures.

Read `references/audio.md` before writing the `audio` block: steps, gestures and contacts are found in the animation itself, so you only describe the place, its surfaces and its ambience, and look for missing recordings early. Read `references/typography.md` only if the story truly needs words.

Register both in `src/episodes/index.ts` and `src/Root.tsx`.

**5. Check, look, fix, in this order** (cheapest first, because a render costs minutes and a check costs one second):
```bash
npm run direct <id>           # new scripts with shot direction (story for legacy films): story, repetitions, ending, colour separation; free, before any animation
npm run check                 # types, then sliding feet, unreachable limbs, jerks, lost contacts on every frame, missing sounds, unreadable text, holes in the script, no ordeal, longer than 45 s, too much to guess, goal or hero too small, framing and eye trace, events nobody reacts to, smiles that look angry from above
npm run render <id> board     # storyboard page: one picture per beat with the script
npm run render <id> animatic  # small, fast version of the whole film with its real sound
npm run look <id>             # colour, grey and phone size of each beat, and where the eye really goes; on the newest render
npm run render <id> keys      # contact sheet of the key moments: open it and look
npm run render <id> preview   # 540x960 with sound, plus a motion sheet
```
Open the images yourself after each render and judge them with `quality-control.md`. Run the passes of `references/quality-control.md` on the animatic, write the findings, fix, test again, and send the user the storyboard and the `preview`: the animatic is only 378 px wide and makes good pictures look poor, so never present it as the quality of the film. Do not explain the film first: ask what they understand. If it differs from the brief, the film is wrong, not the viewer. Get their agreement on the story before `final`, unless they asked you to go straight to the video.

**6. Final.** `npm run render <id> final` gives 1080x1920, 30 fps, H.264, AAC and a `-qa.json`. Open that report: size, duration, audio present, about -16 LUFS (quieter is fine for a sparse scene, the audio script says why), `silences` empty or `none planned`, peak at or below -1 dB, no unintended black or frozen stretch. Then go through "Check before delivery" in `references/audio.md`. Deliver the MP4, the lines of `out/<id>-credits.txt` if attribution is required, and a project ZIP without `node_modules` and `out` if they want the source.

**7. After publication.** Record the actual cut in the private journal and compare available analytics using `references/retention.md`. Keep hypotheses separate and carry one test forward. Never include private journals in a source ZIP. Do not publish on the user’s behalf without authorization.

## Look at every picture

Go through `references/quality-control.md`: the table of passes, then the questions. In short: does the first frame show who, what they want and what threatens them, with **one** bright subject? Does the eye go to the right place in grey and at phone size? Does each person change, with face and body? Is the brave act done while the danger is still there? Does it end once, on a gesture? Do hands touch what they hold, and does nothing pass through anything (the check cannot see that)?
Write failures as version, shot, timestamp/frame, problem, correction, then **test again**. Keep what was checked on paper apart from what was seen on the render.

## Identity

- Real stick figures: round head, tube limbs, simple hands and feet (three fingers and a thumb only in close shots where the hand tells the story). No muscles, robots, cartoon bodies or routine wardrobe. A single story-critical garment may serve as the accessory, with clear joints, face and silhouette throughout. Same proportions in every episode (`BODY` in `rig.ts`); tell figures apart with slate `#77818D`, or one accessory.
- Colours: each film gets its own colour script (`color-script.md`). Stable from film to film: ivory figures, and these tones for interface and as a starting point: charcoal `#080A0D`, midnight `#172438`, ivory `#F5F6FA`, amber `#FFB86B`, memory blue `#7199CF`, muted rose `#E87575`. One accent per scene, with a reason in the story. Warm/cool shifts carry the emotion. Prefer the bright version of a scene; when the story ends well, end in warm light (morning, a lamp, an open door). A night scene is dark around the people, never on them.
- No speech or voiceover. Written words are few and concrete: a label on an object, a bubble of 1 to 4 words, a number, at most one closing line. Use them as soon as they remove a guess; never to name an emotion the body already plays, or to rescue a confusing scene.
- Sound must be natural: real recordings, each with a visible or expected cause, heard from the camera's position. No beeps, whooshes or generic impacts; generated sound only when no recording exists, and say so.
- Reference images set the quality bar. Do not copy another channel's characters, scenes, titles or logos; propose an original situation in the same format.

## Improve this skill

Any agent that uses this skill may improve it; one folder is shared by all of them, so a lesson learnt once helps every next film, and a mistake breaks every next film. After a film is finished or criticised, ask what would have avoided the problem:
- **a fact worth remembering**: `node <this skill's folder>/tools/improve.mjs note --by "<agent>" --what "..."`
- **a rule, a check or the engine**: read `references/improving.md`, then `improve.mjs start`, change, `test`, `finish` (or `undo`). Never edit the files outside this cycle: it saves a copy, refuses a change that breaks a test, and writes `CHANGELOG.md`.

Tell the user in one sentence what was changed. Publishing it is their decision.

## Honesty

No formula guarantees views: never promise or imply it, and never invent analytics. Do not claim to have watched a film or a talk you could not open. Say what was checked and how. Contact and motion sheets show poses and pacing but do not prove fluid motion, and loudness figures are not listening: say so and ask the user to watch the preview with sound. If rendering is not possible, report the blocker; never pass off flat SVG or slides as the 3D film.
