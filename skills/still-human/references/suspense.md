# Suspense: he tries, he falls, he gets up

Clarity makes people follow, stakes make them care, touching moments make them love someone. This file makes them **hold their breath**. Lesson paid for: in the third version of "The Planks" the son climbed without a single accident. The client: "on the way up he must meet a difficulty and get up again, like the professionals do". A hero for whom everything works is not admired, and nobody waits for the end.

## The line to follow (every new story, unless the user refuses it or its form does not need it: say why in `craft.without.struggle`)

| Part of the film | What happens | In "The Planks" (45 s) | Question left open |
|---|---|---|---|
| 0-14 % | **Wound and promise**: what is missing, who believed in them, the goal said once in words | photo, "Mom wanted you to reach your dream.", "I will, Mom!" | can such a small person do it? |
| 14-31 % | **First progress**, and its hidden price; time passes | roof planks become steps, the father turns grey | how much will it take? |
| 31-36 % | **Almost**: they are a hand away from the goal, music rises | fingers under the star, in the storm | will they touch it? |
| 36-42 % | **The fall**: worse than before they tried. Then stillness, near silence | the step breaks; he lies in the mud, the star far above | is it over? |
| 42-50 % | **The reason to get up**, and the help they do not see | "I promised Mom."; behind him the father gives his last board | will it hold this time? |
| 50-60 % | **Second effort, then victory**: same place, same gesture, different result | the same step holds, he jumps and takes the star | who will he share it with? |
| 60-74 % | **The turn**: they see the price; short memories | the old man in the rain; three sepia pictures | what will he do now? |
| 74-100 % | **They go back and give more than they received**; joy, at least 4 s | embrace, bigger house, portrait of the mother | closed |

The percentages come from this one film: use them as a starting point, not a law.

## Rules
1. **Believe in the victory first.** The fall hurts in proportion to how close they were. Show the hand and the goal in the same picture just before.
2. **The setback has a cause we can see** (wet wood, a storm, a rival, their own mistake), never bad luck out of nowhere.
3. **Hold the low point.** One second at least without music or gesture, the goal small and far in the same frame. Then one human sign: a hand that closes on a relic, eyes that go up.
4. **They get up for someone**, not because they are strong. The reason was planted in the first seconds (promise, scarf, name). A gesture that repeats the promise is best; otherwise two to four words, never an explanation of the decision.
5. **Getting up is work**: hands, one knee, a breath, up. Show all of it; it is the picture people admire.
6. **Repeat the shot, change the act.** The second try uses the same place and the same camera as the first, so that the difference is understood at once. If only the result differs, it is a second lap: give it a new risk, price, knowledge or intention, and let the danger last until the act is done (`scene-design.md`, 2 and 3).
7. **Someone else pays, and we know it before the hero does.** Best in the same picture: he stands up in front, his father repairs the step behind his back.
8. **One ordeal, told fully.** In 45 s two falls are two halves of nothing.
9. Every stage answers one question and opens the next, and the answer itself causes the next problem (`chain`, see `intensity.md`). If a beat opens none, cut it.

## One symbol, one meaning
The client of "The Planks" could not tell whether the star was the mother or the goal. A symbol with two possible meanings has none. Choose one, **say it once in plain words while someone points at it** ("Mom wanted you to reach your dream."), and let everything else in the film agree with it: what is said on arrival, where it hangs at the end. People keep their own object (her photo, her scarf). Write it in `clarity.sign {thing, means, said}`, or `'literal'` when nothing is a symbol; the check looks for `said` among the texts.

## Time passes for everyone
When a child grows up on screen, the parent ages by the same number of years: `age` on `Stickman` (grey, then white hair and beard), `stoop`, slower and shorter steps. Same colour, same relic, so that we recognise them. Three ages are enough. The contrast between the young parent and the old one is an emotion by itself: show them a few seconds apart.

## Memories
When the hero finally understands, two to four pictures the viewer **already saw**, 0.7 to 0.9 s each, warm and faded, in order of age. One gesture in each, one short line over all of them, the tune of the film, no other sound. They replace an explanation, they never carry new information. After them, go back to the face before any action.

## 45 seconds at most
Unless the user asks for more. A short film feels everything if each feeling has its own shot:

| Feeling | Minimum |
|---|---|
| a line to read | 0.9 s + 0.055 s per letter |
| shock, or a face that breaks | 0.8 s |
| the low point | 2 s with its line |
| getting up | 1.2 s |
| an embrace | 1.5 s once closed |
| final joy | 4 s |

To shorten: remove **journeys** first (someone who walks, carries, arrives: cut from the start of the gesture to its result), then a repeated idea, then texts that say what we see; only then speed up, 1.1 to 1.25 at most on people. Never take the time from the low point, the look back or the joy. `edit()` in `engine/edit.ts` does it without touching the animation.

## In the script
`struggle` in `<id>.story.ts`: `attempt`, `setback`, `low`, `reason`, `rise`, `win` (each: what we see, and when) and `price`. The check verifies the order, a fall between 25 and 65 % of the film, 1.5 s before getting up and 1.5 s before winning, and the 45 s limit (`limit` if the user asked for more). It cannot tell whether we were afraid for him: ask the person who watches "at which moment did you think it was over?". If they name none, the fall is too short or came too early.

Comparison and joke formats have a small ordeal too: a first try that fails in front of us.
