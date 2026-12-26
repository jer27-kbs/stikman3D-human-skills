# Visual storytelling

## Six links for the pitch and the script

Start from the research in experience.md. Translate the feeling into a situation one could photograph. Show who wants what, the obstacle in the opening composition, the consequence of doing nothing, the decision with a cost, the physical action that makes that decision visible and its emotional consequence. Trace the links through clarity, heart, struggle, direction and payoff. If one link needs a narrator, redraw it. When help is returned, plant how the recipient will become able to help, keep the original loss visible and let the final gesture answer the first.

Read `clarity.md`, `stakes.md` and `scene-design.md` first. It ends with a beat sheet that must hold up before anything is animated.

## 1. From insight to premise
1. **Insight**: one true thing about people, in a sentence. "We take silence for rejection."
2. **Premise**: someone wants something small and concrete, something is in the way, they decide, it costs or gives. If you cannot name the want and the obstacle, there is no film yet.
3. **Stakes**: what does this person lose if it fails? A ritual, a friend, their pride, the first hello. Small and human beats large and abstract. Sadness is only one option: humour, tenderness, relief, surprise and hope work as well.
4. **Cause and effect**: link beats with "but" or "therefore", never "and then". An event happens, *but* an obstacle appears, *therefore* the character decides. If two beats can swap places, one of them is not doing its job.

Every main beat changes at least one of: the situation, what the viewer understands, what the character feels.

## 2. Formats
- **Story** (15-50 s): one place or two, one desire, one change.
- **Versus** (10-30 s): two stacked worlds, same obstacle, two temperaments. Labels name temperaments, not good and bad. The feeling comes from the difference in time: one is done while the other still hesitates. Give both a goal and an ending, kind to both.

Avoid preaching, borrowed quotes and calls to action. A clear point is welcome; a plain closing line may state it. Do not reuse another film's plot; if a premise resembles a known one, change the situation, not the decor.

## 3. What the viewer has in mind
For each beat, write what the viewer **knows**, **assumes**, **wants to find out** and **feels**. The film is the distance between "knows" and "assumes".
None of these devices may cost clarity: the viewer may wonder *what will happen*, never *what is happening*.
- **Information gap**: show the effect before the cause, only when both are easy to recognise.
- **Dramatic irony**: let the viewer learn something the character has just turned away from.
- **Setup and payoff**: plant the detail early, in plain sight. If the story cannot be understood without it, it is not a plant but a key fact: show it large, alone, at the centre.
- **Repetition with variation**: the same gesture or framing comes back with one thing changed. The change is the meaning.
- **Emotional anchor**: one object carries the story (a lamp, a cup). Its state tells where we are.
- **Subtext**: the body says the opposite of what the character does.

## 4. Visual language
| Tool | Says |
|---|---|
| Distance | wide = alone or small; medium = relation; close = thought. Come closer only when the feeling does |
| Empty space | in front of the gaze = expectation; behind the back = vulnerability; around = isolation |
| Height | camera above = fragile; below = imposing; eye level = with them |
| Light | what is lit is what matters. Tie each light change to a turn in the story |
| Colour | warm = human presence, cool = absence. One accent, with a reason. One entry per sequence: `color-script.md` |
| Shape and line | curves and openings welcome; verticals, frames and doors separate |
| Depth | an obstacle between us and them (glass, door, rain) is felt before it is understood |

One focal point per shot: the brightest, most contrasted or only moving thing. Give it to `focus` in the timing file so the check can follow it.

## 5. The beat sheet
Write `<id>.story.ts` (type `DirectedStory`, use `hold.story.ts` for the base and `directing.md` for the additional fields). It holds the insight, premise, goal, stakes, three hooks, the promise, both payoffs, who would send it to whom, and one entry per beat:

`from, to, shot, action, caption?, sound, knows, assumes, question, emotion, purpose, link, because, weakness, play {wants, from, to, eye, cut}, sketch?`

`emotion` is the viewer's, `play` is the person on screen (`scene-design.md`, 4). `sketch` places flat shapes (`figure`, `sit`, `hand`, `disc`, `box`, `shade`, `cloth`, `cat`: x, y, height, colour) so that composition and colours can be judged before any 3D.

`purpose` is one of: inform, context, curiosity, attachment, stakes, challenge, plant, payoff, breathe. `weakness` is an honest guess at why someone would leave here; revise until the worst one is acceptable. `npm run story <id>` reads the sheet and reports structural holes (`npm run check` does it again with the animation). It cannot tell whether the story is good.

## 6. Story tests, before drawing
| Test | Question | If it fails |
|---|---|---|
| Stranger | What does someone say who has never heard of it? | see `clarity.md` |
| Silent | Sound off **and every line covered**, is the story clear? What is lost? | fix the action, then label the object |
| Caption | Does each caption say what the image cannot? | cut it |
| Silhouette | Black shapes only: is the intention readable? | stronger key pose, turn the body to profile |
| Causality | Does each beat follow by "but" or "therefore"? | cut or connect |
| Hook-payoff | Does the ending answer the question of the first image? | change one of the two |
| Emotion | Was the last feeling prepared, or only declared? | add the plant, not the violins |
| Mobile | At 360 px wide, is the key action visible? | closer, simpler, more contrast |
| Share | Who sends it to whom, and saying what? | find the more specific truth |
| Originality | Would it still be this film with another brand on it? | make the situation stranger or more precise |

Reject weak scripts here: a beat costs a sentence now and an hour later. Write the verdicts down, including the failures.
