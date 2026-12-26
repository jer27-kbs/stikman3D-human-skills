# Intensity: wind, a camera that takes part, events with a cause

For stories with danger, effort or a journey. A quiet film in a room needs only the last part. Model to copy: `src/episodes/gale.*` (10 s, technique only, no beat sheet).

What it comes from: a 59 s adventure short with stick figures, supplied as a reference and measured (14 cuts, sound almost constantly loud, then 5 to 10 dB lower for the last ten seconds). Its intensity did not come from fast cutting (a shot lasts about 4 s) but from four things at once: **one force that acts on everything, a camera that goes through the danger, a threat always in the picture, and answers that each cost more.** Take the principle; its people, objects, places and sentences belong to its author.

## 1. One force, seen everywhere
Nobody sees wind, only what it does. When a single element moves, it looks like an effect. When cloth, bodies, dust, light and sound obey the same gust, it is weather.

| Layer | Code | Rule |
|---|---|---|
| the function | `wind: (t) => ({dir, force})` in the timing file, from `gust(t, at, hold)` and `breath(t)` | one direction for the whole film; put it in `Timing.wind` so that the check reads it |
| cloth | `WindScarf`, `Streamer` | hangs in calm air, streams in a gust; gives the direction in one picture. Bright colour, one per person |
| body | `brace(actor, wind, t)` after the pose, before the hands touch something | leans against the wind, lower hips, bowed head. Someone who stands straight in a storm cancels it |
| air | `WindLines` (10 to 15), `Debris` (40 to 60, plus 8 near the camera), `Mist` | thin and few: they must not cross a face at a decisive moment |
| place | `Grass wind={wind} t={t}`, a lamp or a sign that swings | at least one heavy thing that moves |
| light | the source shakes with the gust; sky colder and darker | keep the faces bright: a storm is not a black picture |
| sound | bed `wind/chimney`, `db: (t) => -20 + 19 * wind(t).force` | the same function, so that ear and eye agree. It is a recording of wind in a chimney: for open sea or a flag, look for a real one and ask before downloading |

**Gusts tell the story.** Calm, warning, blow, false rest, stronger blow. Put a blow on the decision, never at random. **The end of the wind is the reward**: cloth falls, air clears, the sound drops by 10 dB or more, the light warms. Do not say "we are safe".

The same method works with rain, a crowd, water, snow, an engine: one function of time, read by everything.

## 2. A camera that goes through it
The default stays calm (`cinematic-editing.md`). In danger the camera has a body. Each tool has one use:

| Moment | Tool (`engine/camera.ts`) | Dose |
|---|---|---|
| opening: how small they are, how big the danger is | `dive(t, 0, 1.9, far, near, outCubic)` | once per film, under 2 s, moving from the first frame |
| effort, flight, race | `chase(t, subject, offset)` | arrives a little late, looks a little ahead; near objects cross in front, far ones barely move |
| wind, fear | `handheld(view, t, wind(t).force)` | follows the force, zero when it is calm |
| balance lost | `roll` in the view, 0.05 to 0.15, 0.3 at most | with a cause; level again when they are safe |
| a blow we see | `jolt(view, t, [[at, strength]])` | 0.4 s, one to three per film |
| the drop | camera above, looking down past the person | the bottom must be visible: rocks, foam, small lights |
| relief | nothing moves | the first still shot after the storm is felt as a breath |

**Change of scale is the strongest effect**: tiny in an immense place, then the hand or the face that fills the frame. Alternate; do not stay at medium distance. A face for a decision, a hand for a bond, the whole place for a consequence.

Do not add movement to hide an empty picture or a pose that does not act. Watch the shot without its camera move: the action must already be clear.

## 3. Each event has a cause: the `chain` block
In a strong adventure nothing "also happens". Write `chain` in `<id>.story.ts` after `struggle`, before the beats:

- **`rule`**: one limit of this world, seen in the first 3 s, in seven words or fewer if it needs any. It must make the sacrifice inevitable: one lamp and two roads, a rope that carries only one. If they could simply both go, there is no story.
- **`threat`**: what comes nearer. It stays in the background of the shots of tenderness too, and each time it is bigger. Three stages at least, never out of sight for more than 10 s.
- **`turns`**: problem, where it comes from, answer. The best problem is the **price of the last answer** (`from: 'answer'`): she has the lamp now, so he walks blind. Luck is allowed once, at the start.
- **`object`**: what passes from hand to hand. It keeps one meaning (`clarity.sign`); what changes is who gives it, and what giving it costs. Second giving, roles reversed: the one who was protected protects.
- **`bookend`**: a small gesture of the opening, done again at the end with one thing different (the other person does it, no hurry, daylight).

Read the turns aloud with "therefore" and "but" between them. Where only "and then" fits, cut or find the cause. Too many turns are worse than too few: 45 s hold three to five.

**Lines answer each other.** In danger people do not explain, they reply: a question, a short refusal, an order, the same words given back with another meaning. Six words or fewer, one per turn, none during the fall or the grip. If a line would work in another film, it is a slogan: cut it.

## 4. Loud, then quiet
Plan `direction.shots[].intensity` as a line that rises by steps with short rests, falls at once after the climax, and stays low for the last fifth of the film. Without that calm the storm was only noise. The rest before the biggest blow is the most tense second: hold it.

## Before rendering everything
1. One still in the strongest gust: can you tell the direction of the wind with your thumb over the scarf?
2. Same still in the calm: is the difference obvious side by side?
3. Muted: is the threat understood? Sound only: do we hear when it ends?
4. Cover the camera moves: is the action clear in fixed framing?

`npm run check` measures: wind that jumps, turns or never changes; a camera that shakes all the time, tilts too far or ends crooked; a chain with a late rule, a forgotten threat, luck, free answers or an unchanged ending. It cannot tell whether we are afraid for them.
