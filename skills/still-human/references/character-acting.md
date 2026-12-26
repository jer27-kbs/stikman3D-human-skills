# Character acting

Animate the thought; the movement follows. Then **show what it does to them.** Lesson paid for: the first version of "The Planks" had a good story, but the father stood in the rain and lost his house without a sign on his face, and the happy ending was over in seconds. The client's verdict: it "unfolds without much emotion".

## Every event marks someone
Rain starts, a plank is lost, a star is won, someone comes home: within about half a second, **the face and the body of everyone who knows about it change.** A figure that goes on as if nothing happened is a prop.

1. List the events in `reactions` of `<id>.story.ts`: when, who, what happened, the mood, what the body does. The check looks for each one on the face, in the body and in the frame.
2. One reaction is often a chain: first drops → looks up, surprised → covers his head, shivers → thinks of his son and smiles → cries. Half a second to a second each.
3. **Come close for every strong feeling** (tears, joy, shock): head at least 110 px high, better 250. Then go wide again for the action.
4. Turn the head toward the camera by 0.5 to 0.9 rad when the body is in profile. No hand, star or post in front of the eyes and mouth.
5. Someone hiding their pain must be seen hiding it: wipes the tears, forces a smile, waves.
6. **Joy gets as much time and care as sadness**: at least 4 s at the end, faces close, jumps, arms up, an embrace, morning light. It is what the viewer waited for.

| Event | Face (`MOODS`) | Body (`acting.ts`) |
|---|---|---|
| Bad weather, cold | `shock`, then `cold` | looks up, `shieldHead`, `shiver`, `hugSelf` |
| Worry for someone | `worry` | stops, `handToMouth`, looks at them, then at what is lost |
| Loss, grief | `sad`, `cry` | `sob`, head low but face visible, holds on to the thing |
| Hiding it | `brave` | `wipeTear`, straightens up, waves |
| Terrible discovery | `shock`, then `cry` | freezes, what he holds sinks, hand on the heart |
| Success | `wonder`, `joy`, `laugh` | lifts the thing, `hop`, `cheer`, turns to share it |
| Reunion | `happyTears` | `openArms`, runs, drops what he carried, `hold` |
| Comforting someone | `tender` | `kneel`, `touch` the shoulder, look together at the same thing |
| Yes to something that will cost | `worry`, then `brave` | looks at the price, `sigh`, `nod` |
| A gift too big | `wonder`, `happyTears` | `handsOnCheeks`, looks up and down, then `cheer` |

**Smiles seen from above look angry.** With the camera higher than the face, or the head bowed, level brows slide down over the eyes and a happy face becomes a threat. Lift them with `soften(face)` from `face.ts`, eased in over 0.3 s, or lower the camera. `npm run check` names the person and the moment.

Expressions are simple lines (brows, eyes, mouth, blue tears), never a realistic face. Films made with the two neutral dots keep them; new stories use `face`.

## The chain
**Stimulus → perception → thought → decision → action → reaction.** Leave each step its own moment:

| Step | On a stick body | Typical time |
|---|---|---|
| Perception | eyes find the stimulus, then the head follows when needed | 0.1-0.3 s after the stimulus |
| Thought | stillness, one blink, maybe the gaze drops | 0.4-1.2 s |
| Decision | small breath in: `curl` opens, weight shifts | 0.2-0.4 s |
| Action | head, then shoulders, then hand, then feet | overlapping by 0.1-0.2 s |
| Reaction | the body settles into a new shape | hold 0.8-2 s |

Skipping "thought" is what makes animation look robotic. Not every step needs all six, only the beats that matter.

## Body
| Feeling | Body |
|---|---|
| Hope, waiting | lean toward the thing, chin up, still |
| Hesitation | reach 20%, hold, retreat, look down, then commit in one move |
| Disappointment | the head goes last and slowly; shoulders drop before it (`curl`), hands stop being useful |
| Fatigue, grief | `sitSlumped`, weight in the hands, slow breath |
| Being seen | head rises, spine opens after, eyes arrive last |
| Joy | chest up, quicker timing, small overshoot (`outBack`) |
| Anxiety | hand to chin, glances away, weight between the feet |
| Confidence | no preparation; the action is done without looking |
| Connection | distance closes, heads turn, one gesture is returned |

Size: large and clear at the peaks, small between them. Never shrink a feeling until a phone cannot show it. Comedy: contrast of speed and a longer hold.

## Eyes and blinks
- The gaze tells the viewer where to look next: aim it at the next focal point before cutting to it.
- **Blink for a reason**: a change of thought, a large head turn, a big shift of gaze. Use `blinkOn(t, [times])`. A blink in the middle of a held look tells the viewer the thought has ended; do not put one there by accident.
- `blinkAt` (regular blinks) is only for background figures or long neutral holds.

## Hands
The round hand is enough for wide and medium shots. **When a hand tells the story, come close and give it fingers** (`<Fingers>`, see "Hands with fingers" in `engine.md`): letting go, holding tighter, a finger that hesitates, a palm that opens. A gesture nobody can read is a gesture that does not exist.
- One hand per close-up, or two that touch. Keep the other hands out of the frame.
- Fingers never move in one block: `fingersTo` closes them one after the other over 0.4 to 0.8 s. Slow is trust or sleep, fast is fear.
- Dark, plain background behind ivory hands (dark wood, night blue). On cream or white they vanish.
- The same grip, open then closed, is a complete story: show both, from the same angle.

## Silhouette
Key poses in profile or three-quarter, hands clear of the trunk, one line of action. If two poses in a row have the same outline, one is not needed.

## Alive but not busy
`alive(actor, t, seed)` as the last layer: breath and small drift, never visible as a movement. No bobbing and no gestures to fill time; human gestures with a thought behind them are in `touching.md`.

**Acting plan** in the storyboard: for each figure, what they want in this beat, what they notice, and the one pose that says it.

## A decision must have an author

Time the transition in thoughts and reactions. Fear can travel from eyes to head, tightening shoulders, caught breath, weight on the back foot, an uncertain grip and retreat. Determination can start with a failed reach, then a locked gaze, brows narrowing, fingers firming, hips driving past a planted foot. Give the observer a beat to understand. Show a held reaction even when the camera stays put.

For a broken promise, stage the grip, the first withdrawal and the abandoned palm in one readable axis. In a 30 fps example, eyes move at 11.3 s, shoulders lock at 11.5, a wrist trembles at 11.7, one hand pulls out at 12, the other remains offered at 12.2 and its owner's smile fades at 12.6. Let the body stumble after the choice. Test the initiating wrist against a fixed point in the set.

## Draw the weight in the poses

- Mark anticipation, key silhouettes, contact, compression, recovery and settle. Lower the pelvis before a jump. Load the support foot before lifting the other. Plant it in world space. Let hips turn before shoulders and offset the leading hand from the trailing one.
- Trace arcs through hands and head. Space poses farther apart as a fall accelerates under gravity, then absorb impact through ankles, knees and spine. Preserve horizontal momentum until a force changes it. Brake over time, let the trunk overshoot and recover. Avoid translating a rigid pose. Keep 30 fps and correct the spacing.
- A carried person pulls arms toward their reach limit. Lower the carrier's shoulders, compress the spine, widen the stance and add a corrective step and breath. Hang the passenger's mass below the grip. Test contacts every frame and counterbalance both bodies without stretching bones.
- Follow through with a delayed wrist, swaying hem, displaced snow or dust that settles after the body. Recheck joint alignment, proportions, accessory anchors, age scale, wind and direction on both sides of every cut.
