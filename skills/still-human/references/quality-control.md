# Quality control

## Preflight before finishing the animation

Render the opening, most difficult physical action and emotional climax with the rough command in directing.md. Play each at 1×, ½×, muted at normal speed and with every written or spoken cue absent. Repeat with sound once available. For each pass, write what was actually perceived in the journal.

1. Can a stranger see the conflict immediately and name each person's goal?
2. On which frame can we first see the decision? Which eye, pose or hand tells us? Can we read the emotion with the face covered?
3. Does weight move through the feet and hips? Are grips stable before release? Who lets go first? Does the partner react in the intended order? Does the environment respond to the force?
4. Does the focal point survive grey and phone size? Does the camera add vulnerability, speed or understanding while preserving geography?
5. Does the climax resolve the opening conflict? Which prior action earned the payoff? Can we feel the consequence before the next cut?

For each miss record shot, absolute time and frame, observation, specific correction and retest result. Example at 30 fps, shot 5, 12.00 s, frame 360, the waiting wrist recedes first. Pin it to the shared grip until separation, let the initiator pull, then hold the empty palm. Rerender that range and check the order at both speeds. Fix weak excerpts before full production. Revisit them after editing and before final render. Never infer a playback verdict from the timing checks.

Three rounds. **Rough motion** comes between paper and the complete animatic. **On paper** (`npm run story <id>`): what the script promises. **On the picture** (`npm run check`, `npm run look <id>`, and your eyes): what the film shows. A pass on paper proves nothing about the picture, and no pass proves that anyone will be moved.

Copy the full table into `production/<id>.md` after its three excerpt rows. For every failure write the exact shot, the problem, the correction, then **run the same test again** and write the result. Leave "not tested" where you did not look; never fill it from memory or for a film you could not open.

| Pass | Where | Question | Result | Shot, timestamp, problem | Correction | Retest |
|---|---|---|---|---|---|---|
| First frame | picture | at phone size, in one second: who, what threatens, what do they want? | | | | |
| First 3 seconds | picture, muted | which question do I ask myself? Is it the one of the ending? | | | | |
| Silent | picture, no sound, bubbles covered | can I tell the story? What is lost? | | | | |
| Phone | `look`, bottom row | each decisive gesture readable at 90 px wide? | | | | |
| Grey | `look`, middle row | does the eye go to the green circle? | | | | |
| Continuity | picture | hands, objects, clothes, light, age, side of the screen | | | | |
| Emotion | paper, then picture | is each person different after each beat, by what they do? | | | | |
| Repetition | paper, then picture | what is new the second time? | | | | |
| Proof | paper, then picture | is the danger still there when the hero acts? | | | | |
| Physics | `check`, then picture | feet, contacts, weight; do limbs or objects pass through each other? | | | | |
| Sound and picture | preview with sound | each sound on its cause; every line `silence at` says `ok`; strong lines have room | | | | |
| Setup and payoff | paper | every planted detail used, both questions answered? | | | | |
| Ending | picture | does it end once, on a gesture? Cover the last scene: was it already over? | | | | |

## `npm run look <id> [film.mp4]`
Takes the newest render, one picture per beat, and writes `out/<id>-look.jpg`: colour, grey, phone size. Green circle = the point given by `focus`; red = a place that attracts more. For each picture: `grey` (lightness step between the focal point and its surroundings, 12 or more), `colour` (16 or more), `rival` (how much stronger the strongest other place is, 2 at most).
It is a hint. Known false alarms: a bubble (it is meant to be read), a `focus` aimed between two people or in the middle of a large dark shape, a white window at the end. Look at the sheet, then decide. The limits come from comparing two finished films with their sheets, not from a standard. A 378 px animatic is enough for this test.

## Watching, once muted and once with sound
1. Where did I know what comes next more than 2 s ahead, without enjoying it?
2. Which shot could go without breaking a "therefore"?
3. Is anything told twice: picture and line, line and music?
4. Can the reveal be guessed too early (light, sound, thumbnail)?
5. Is a pause empty, or full of a thought? Cut the first, protect the second.
6. Do people touch, kneel, hesitate, look at each other, or only make faces? Can we see their eyes at the strong moments, and the face of the one who understands?
7. After each event, does the face **and** the body of each person change?
8. Is the happiest moment as strong as the saddest: close faces, big gestures, bright light?
9. Is it as rich as `pilot` (furnished, deep, one light with a reason)? No bare floor, flat sky or even light. Figures ivory, faces never black.
10. In a versus, is one half still for more than 2 s?
11. Is the action clear of the top 10 % and bottom 20 %, where apps draw their interface?

## Mistakes already made: keep them caught
`npm test` runs them in a few seconds; run it after changing a rule or the engine.

| | Before | After |
|---|---|---|
| **A** | he climbs the same stairs twice in the same way | the second time he looks at the danger, without his blanket, where he has already fallen |
| **B** | the shadow shrinks, then he takes her hand | he holds her hand under the largest shadow; the kitten is seen afterwards |
| **C** | blue blanket, blue wall, blue rug | almost black wall, wooden floor, brighter blanket, golden stars in the lamp |
| **D** | embrace, talk in bed, "And it was tiny." | she falls asleep, her fingers loosen, his stay closed |
| **F** | a smile seen from above looks angry; round hands that cannot hold; a cloth fills the silence | raised brows, fingers that close one after the other, a silence at least 8 dB lower |

When a finished film is criticised, add its mistake here and to `scripts/regress.ts`, with the correction, by the method of `improving.md`.
