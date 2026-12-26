# Colour script

Colour tells the story twice: by what it feels like, and by where it sends the eye. Written on paper in `craft.tones`, checked on paper, then measured on the picture. A warm lamp in a cold night is not enough: in "Closer" the wall, the rug and the blanket were three blues (`#475580`, `#284173`, `#5E84BC`), so the object that carried the story sank into the set.

## One entry per sequence
`from, to, name, back, second?, figure, accent, focus, light, change` (and `hidden` when the subject must disappear on purpose, with the reason).

| Field | Meaning |
|---|---|
| `back`, `second` | what is really behind the subject, and the other large area |
| `figure` | the ivory as this light makes it, not `#F5F6FA` |
| `accent` | the thing that matters beside them: symbol, door, relic |
| `focus` | one thing. It must be the brightest, the most contrasted or the only moving one |
| `light` | where it comes from and why it is there |
| `change` | what is different from the previous sequence, and what that means |

Colours are those of the finished picture. After the first render, pick them again from the image and correct either the script or the lights.

## Rules
1. **Brightness first, colour second.** In grey, subject and background differ by 22 (lightness out of 100) or more; the accent by 30 in total. Many people watch in sunlight, and some do not see the hues.
2. **The object that carries the story does not share the family of the wall.** Repair in this order: darken or grey the background, light the object, change what is next to it (a wooden floor instead of a blue rug), add a detail in another material (golden stars), and only last change its colour.
3. **Few saturated things.** The strongest colour goes to the accent, the next to the subject's relic; walls and furniture are muted.
4. **Move with the story.** Each change of colour goes with a change of situation. The accent may start as a thin line and end as the light of the whole picture.
5. **First frame: one bright subject, one threat, one small goal.** Shelves, posters and windows stay in the dark until needed.
6. The darkest picture still shows faces and hands: dark around them, not on them.
7. **No house palette.** Start from the place and the light of this story. An example, for a night of fear and reunion: deep blue `#172B48` (alone), amber `#E5AE68` (someone is there), warm red `#CE4841` (attachment), gold `#FFDC87` (discovery). A story in a kitchen at noon needs other colours.

## Check
- `npm run story <id>`: separation, families, gaps, and the page shows every tone in colour and in grey, with the sketches of the beats.
- `npm run look <id>`: the same questions on the rendered film (see `quality-control.md`).

## Optional starting values for a cold exterior

Night #101827, middle distance #29364D, ivory #F4F6FF. Choose one motivated accent such as #FFD17A for warmth or love, #FF5353 for danger or #8467D7 for mystery. Plant it early and let it grow or disappear with the action. A cold sky can rim a face from behind. A gold lining opened toward a face can bounce warm light up into it. Keep the surroundings quiet enough to read a hand against snow. State the contrast strategy and emotional purpose in light and change.

Check the actual opening, decision, release, contact and payoff frames in grey and as colour thumbnails, including any missed by the per-beat sample. Recompose or relight until the subject, action and object read at a glance. Global contrast and view counts cannot establish why a film worked.
