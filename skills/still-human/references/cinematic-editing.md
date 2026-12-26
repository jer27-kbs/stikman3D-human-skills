# Cinematic editing

## Priorities
When a cut cannot satisfy everything, protect in this order: **emotion, story, rhythm, eye trace, screen direction, exact space** (after Walter Murch). A cut that is right for the feeling and slightly wrong in space is a good cut.

## When to cut
Cut when the viewer needs something this shot cannot give: a face, what it looks at, a new fact, another scale. Otherwise stay. One shot is a valid film.
- Cut on a look, a movement or a sound, not at random.
- Keep a reaction shot only if the thought changes in it. Then do not leave before the change is complete.
- Fast cutting is not storytelling. Change *information*, not angle, to renew attention.
- No wipes, zoom punches, shakes or flash frames. A straight cut, or a sound that crosses it.

## Pace by function
| Beat | Length |
|---|---|
| opening situation | understood within 1 s, developed by 3 s |
| new information | as long as it takes to notice it, plus half a second |
| waiting, doubt | one breath longer than comfortable; the viewer must share it |
| turn | near silence just before, then no delay |
| final reaction | 1.5-3 s; the feeling happens in the hold |

## Eye trace and space
- After a cut the eye stays where it was for a moment. Put the new focal point near the old one. The check measures the jump for each cut (`focus`) and warns above 0.38 of the frame height.
- Keep screen direction: who looks right keeps looking right, unless the camera visibly crosses.
- Returning to an earlier framing with one thing changed is the strongest cut available: use it for the payoff.

## Camera
- Start with a three-quarter view, `fov` 30-42, height 1.3-1.6 m, 4-6 m away. 9:16 is narrow: about 1.7 m wide at 4.7 m with `fov` 36.
- Each movement has a reason: follow a body, reveal, come closer to a thought, let go. Otherwise do not move, or push in so slowly that it is not noticed.
- **Stillness makes movement count.** Before a strong gesture, the camera and the others stop; after it, one breath. If everything moves, nothing is important.
- The gesture that decides the story gets its own close-up (fingers, a foot, a key), at both tries, in the same framing.
- Every light has a visible source; neutral fill (`#CBD8EC`) so ivory stays ivory; cool rim behind.

## In code
Return position, target and `fov` from one `view(t)` function that switches at the times listed in `cuts`; the Stage, the sound and the check all use it. A figure may be repositioned at a cut (time skipped): the check ignores jumps exactly there and nowhere else.
