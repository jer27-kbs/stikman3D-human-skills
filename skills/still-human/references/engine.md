# Engine reference

Units: metres, seconds, radians. World: +Y up, camera looks from +Z. An actor at `yaw` 0 faces +Z (the camera); `yaw` π/2 faces +X (screen right), -π/2 screen left. Actor-local: +Z forward, **+X is the figure's own left** (screen right when it faces the camera). Standing figure: about 1.8 m tall, hip 0.95, shoulder 1.43. Arm reach 0.57 from the shoulder, leg 0.89 from the hip.

## Files
| File | Contents |
|---|---|
| `engine/ease.ts` | `seg(t,a,b,ease)` 0→1, `track(t,[[time,value],...])`, `mix(poseA,poseB,k)`, `rnd(seed)`, easings |
| `engine/rig.ts` | `STAND`, `sit()`, `sitSlumped()`, `solve(pose)` (joint positions), `toWorld`, `toLocal`, `BODY` |
| `engine/walk.ts` | `walk`, `footfalls` (step times), `turn` (short way round), `stepTo` (climb or go down one step), `sitDown`, `SEAT_BACK` |
| `engine/face.ts` | `Face`, `MOODS`, `feel(t, [[0,'hope'],[2.1,'shock',0.15],[2.6,'cry',0.8]])`, `soften(face)` (a smile seen from above) |
| `engine/hands.ts`, `engine/Fingers.tsx` | hands with three fingers and a thumb for close shots: `handOf`, `turnHand`, `fingersTo`, `inPalm`, `OPEN`, `REST`, `FIST`, and `<Fingers h>` |
| `engine/acting.ts` | gestures layered on a pose: `shiver`, `sob`, `hugSelf`, `handToMouth`, `wipeTear`, `shieldHead`, `handsOnCheeks`, `cheer`, `openArms`, `hop`, `hold` (embrace), `kneel`, `touch` (hand on a world point), `sigh`, `nod`, `neck` (where a scarf sits), `alive` (last layer: breath, drift), `collapse` and `getUp` (hit the ground, get up 0.72 m further), `stoop` (old age) |
| `engine/wind.ts`, `engine/WindScene.tsx` | one wind for everything: `gust`, `breath`, `brace` (body), `streamer`, `carried`; `WindScarf`, `Streamer`, `WindLines`, `Debris`, `Mist`; `Grass` takes `wind` and `t`. See `intensity.md` |
| `engine/camera.ts` | `View` (with `roll`), `dive`, `chase`, `handheld`, `jolt`, `blend` |
| `engine/chain.ts` | the `chain` block and its review: rule, threat, turns, object, first and last gesture |
| `engine/edit.ts` | `edit(takes)`: which stretches of the animation are kept, their speed, and memories |
| `engine/world.tsx` | outdoor and indoor richness: `Board` (wood grain), `Ground` (wet or dry), `Mirror` (reflection in wet ground), `Glow` (halo), `StarField`, `Hills` (village lights), `Trees`, `Grass` (flowers), `Grade` (vignette, warmth) |
| `engine/Stickman.tsx` | `<Stickman actor color outline eyes blink face time age>` (`face` = expression and tears, without it two dots; `age` 0 to 1 = grey moustache, then white hair and beard), `blinkOn(t, [times])` for meaning, `blinkAt(t, seed)` for background |
| `engine/Stage.tsx` | `Stage`, `Spot` (light + visible beam), `Rim`, `Floor`, `WetGround`, `ContactShadow`, `Rain` (with shelters), `Sky` (gradient), `Sparks` (joy only) |
| `engine/props.tsx` | `Bench`, `StreetLamp`, `Umbrella`, `Skyline`, `Chair`, `Table`, `Door`, `WindowPane`, `Phone`, `Puddle`, `Splash`, `Box`, `TableLamp`, `Bulb`, `Carton` (box with a printed word), `Star`, `WallWithHole`, `Facade`, `Scarf`, `Photo` |
| `engine/Versus.tsx` | two stacked `<Stage {...LANE}>` with labels, clear of the platform interface |
| `engine/props.geometry.ts` | umbrella dimensions and `canopy`, door `knob`, usable from a timing file |
| `engine/story.ts` | the `Story` type and its structural review |
| `engine/craft.ts` | the `Craft` block and its review: questions, proof, repeats, endings, silences, tones, `play` |
| `engine/palette.ts` | colour arithmetic: `lightness`, `chroma`, `hue`, `gap`, `grey` |
| `scripts/` | `storyboard.ts` (`npm run story <id>`), `check.ts`, `look.ts` (`npm run look <id>`), `regress.ts` (`npm test`), `render.ts`, `audio.ts` |
| `engine/audio/` | sound: see `audio.md`; `music.ts` = `broken` (quiet broken chords) and `melody` (a tune as data) |
| `engine/type/` | text: see `typography.md` |
| `ModelSheet.tsx` | every pose and prop at once: `npx remotion still src/index.ts model-sheet out/model-sheet.png` |

Add missing props to `props.tsx` in the same style (boxes, rods, few details). Add reusable moves to `walk.ts`.

## Animating
Define the camera as a function in the timing file and use it in both `Stage` and `audio`, so picture and sound share one point of view.

A figure is `{ pos, yaw, pose }`, computed from `t` alone. Never use `useFrame`, `Date`, `Math.random` or state: frames render out of order in several browser tabs.

```ts
export const friend = (t: number): Actor => {
  if (t < 2) return walk(t, { from: [-2, 0], to: [0, 0], t0: 0, t1: 2, stride: 0.52 });   // ~1.1-1.4 m/s
  const a = turn(t, { pos: [0, 0, 0], from: Math.PI / 2, to: 0, t0: 2, t1: 2.7 });
  if (t < 2.7) return a;
  a.pose = sitDown(seg(t, 2.7, 3.5), sit());        // bench centre at z = -SEAT_BACK behind the feet
  a.pose.headYaw = track(t, [[4, 0], [4.6, 0.8]]);  // then layer the acting on top
  return a;
};
```
- `walk`, `turn` and `sitDown` start and end in `STAND` with feet planted, so they chain without a jump.
- Pose fields: `hip`, `lean`, `curl` (slump), `side`, `twist`, `headPitch` (+ down), `headYaw` (+ own left), `headRoll`, `handL/R`, `footL/R`, `toeL/R`, `elbowOut`.
- **Hand on an object**: compute the object's grip in world space, set `pose.handR = toLocal(actor, grip)`, and draw the object at the same `grip`. Declare the pair in `contacts`; add `sound` if touching it is heard.
- **Hand near the face**: start from `solve(pose).head`, not a fixed height, or the hand ends up behind the head when the body bends.
- **Faces**: export `faces(t)` from the timing file, give it to the `Timing` (with `scale(t)` if a figure is drawn smaller) and pass `face={faces(t).son} time={t}` to the figure. Set the body first, gestures after, `blinkOn` on top.
- **Hands with fingers**: in the timing file, `hands(t)` returns `Hand`s; in the `.tsx`, `{hands(t).map((h, i) => <Fingers key={i} h={h} />)}` **outside** any scaled group, because a `Hand` is in world space.
  ```ts
  let his = handOf(brother(t), 1, SCALE);                       // follows the forearm, half closed
  his = turnHand(his, [0.6, -0.8, 0], [0, 0, 1], seg(t, 9, 9.6)); // fingers down to the right, palm to the camera
  his = { ...his, curl: fingersTo(t, 10, 10.6, OPEN, FIST), thumb: seg(t, 10.3, 10.7) };
  const grip = inPalm(his, BODY.rHand * SMALL);                 // where the other palm goes: her arm target, and a contact
  ```
  To show one hand holding another: the holding palm faces the camera, its fingers point down and to the side; the held hand arrives from the opposite side with its back to the camera. For another angle, build the same axes from the camera's right, up and towards vectors. Frame 0.44 to 0.52 m of height. Models: `HandsSheet.tsx` (`npx remotion still src/index.ts hands-sheet out/hands.png`) and the close-ups of `hold`.
- **Embrace**: figures about 0.42 m apart, 0.15 m offset in depth, heads turned to the camera, both upright, then `hold` each way. Bending makes the heads collide. Same for any exchange face to face: during the gesture nobody covers their mouth and both stay upright, so the object and the two faces are seen together.
- **Light**: `Sky` with `low` equal to the `Stage` background and fog, floor a little darker. Fog distances follow the camera distance (about +3 to +17 m), or close shots show a hard band at the horizon.
- **Umbrella over someone**: keep the grip at 1.3 m or higher, or the canopy swallows the holder's head. Give `Rain` a shelter at `canopy(grip, axis)`.

## A rich picture
The bar is `pilot`; the current model is `planks.tsx`. In this order, because each step hides the need for the next:
1. **Three depths**: grass, table or window frame near; people; hills, trees, lit windows or stars far. Fog and `Sky` share one colour at the horizon.
2. **One light with a cause** (lamp, window, star, sun) clearly warmer and stronger, with a `Glow` on its source; a cool rim from behind to cut the figures out; a soft front fill so that faces never go grey. Ambient 0.8 to 1.1: more looks flat, less hides the acting.
3. **Material**: `Board` instead of plain boxes for anything made of wood; joints, slightly different tints; ground that shines when it rains, with `Mirror` (keep point lights outside it).
4. **Traces of life**: three small things that say who lives there.
5. `Grade` with a vignette of 0.3 to 0.6, less in the morning. Outline 0.006.
Then look at one frame at full size: skin of the figures light and neutral (a strong orange or blue lamp tints ivory: whiten the light, not the figure), eyes visible, no lamp in front of the text.

## Shortening a film: the edit list
Keep two clocks. The animation is written in **film time** and never changes; `edit()` lists the takes that are kept (model: `CUT` in `planks.story.ts`):
```ts
const CUT = edit([{ from: 0, to: 2.75, speed: 1.2 }, { from: 4.6, to: 7.4 }, { from: 2, to: 2.8, again: true }]);
```
- `CUT.film(t)` gives the time to draw, `CUT.real(f)` the second on screen of an event, `CUT.kept(f)` whether it survived, `CUT.cuts` and `CUT.end` go into the `Timing`. Write beats, texts, sounds and reactions with `real(...)`: they follow every change of the edit.
- Takes last whole frames. Cut on an action: from the start of a gesture to its result, with another framing on the other side. `cut: false` changes the speed inside a shot.
- `again: true` = a memory: the same pictures under a warm filter (`Memory` in `planks.tsx`); draw the text above it, not inside. Give `hush: CUT.memories` to the `audio` block, or the gestures of the memory are heard as if they happened now.
- A sped-up stretch may exceed the jerk limit: lengthen that gesture in the animation, or lower the speed.

**A fall**: parabola from the edge (1.8 m take 0.6 s), arms beating, then `collapse(t, hit)` and `impacts: [hit]` in the `Timing` (the check accepts a sudden stop there). Let the camera drop with the body and keep the goal in the picture. Land so that the head turns toward the camera; after a fall the actor's `pos` stays at the feet, the head is 1.6 m in front.

## Reading `npm run check`
| Message | Usual fix |
|---|---|
| target out of reach | bring the hand or foot target closer, or move the body |
| slides while planted | the figure moves or turns with feet down: use `walk` or `turn` |
| jerks | two phases do not meet: compare the pose just before and after that time, or lengthen the move |
| contact lost | object and hand use different positions |
| `sound: no "..."` | the library has no such kind or material: search and add one |
| `story: heart: ...` | nothing to lose, or no change: see `stakes.md` |
| `Cannot assign to read only property` | a pose shares its arrays with `STAND`: write `p.hip = add(p.hip, ...)` |
| `head snaps` | the gaze jumps in one frame: ease `headYaw` or give the turn more time |
| `story: clarity: ...` | too much to guess, or goal shown too late: see `clarity.md` |
| `must see: ...` | hero, goal or object cut or too small: bring the camera closer or the figures together |
| `reaction: ...` | the event leaves no mark: wrong or late mood in `faces`, still body, face turned away or camera too far |
| `story: reactions: ...` | no list, no low point, no joy, more than 6 s without a reaction, or final joy under 4 s |
| `story: struggle: ...`, `the film lasts ...` | no ordeal, stages in the wrong order or too short, or over the limit: see `suspense.md` |
| `story: craft / questions / proof / repeat / ending / sound: ...`, `no "play"` | see `scene-design.md`; the message says which part |
| `smile: ...` | seen from above, level brows look angry: `soften(face)`, or lower the camera |
| `LOOK silence at ...` (sound script) | a planned silence is not silent: lower the sound it names, or dip the beds, see `audio.md` |
| `story: colour: ...` | subject or accent too close to the background: see `color-script.md` |
| `note ...: approved ...` | a film delivered before these rules (`approved: '<date>'` in the story): the new checks are not applied |
| `story: ...` | a hole in the beat sheet: see `visual-storytelling.md` |
| `framing: ...`, `eye trace: ...` | the point given by `focus` is off-screen or jumps at a cut: move the camera, or correct `focus` |
| `wind: ...`, `camera: ...`, `chain: ...` | see `intensity.md`; the message says what to change |
| `text: ...` | too short to read, before its event, or two texts at once |

A deliberate fast move (a flinch, a jump) may exceed the jerk limit: keep it if it looks right, and say so. The check does not see intersections or anything drawn only in the `.tsx`.

## Speed
On a laptop with integrated graphics, a storyboard or key sheet takes about a minute; an animatic about 2 to 4 s per second of film. Work with `check`, `board` and `animatic`; render `preview` once the poses are right and `final` once approved, in the background. For longer films keep `Rain count` under 1000 and at most two shadow-casting spots. `WetGround` draws its children twice.

`THREE.Clock` deprecation warnings during a render are harmless.
