# Clarity: a stranger must understand

Read this before anything else. A subtle film nobody understands has failed; a clear one can still be subtle. Lesson paid for: "The Answer" passed every structural check and the first person who watched it understood nothing. Hero seen from behind, cause hidden in a far window, six points of view, six things to guess. Its author judged it clear because its author knew the story.

## What clear shorts do
Observed on four reference videos of 13 to 47 s supplied by the client:

1. **Everything in the first picture.** Who, what they want, what is in the way: together, in profile, without a cut. The goal stays on screen and we see the distance shrink.
2. **The idea is an object.** An abstract thing becomes something one can hold, throw, stack or climb. Insults become earth, and the earth becomes steps. If the idea has no object, there is no film yet.
3. **One rule, repeated, that grows.** The same action three times or more, larger each time. The viewer learns the rule at the first, predicts at the second, and is surprised when it turns.
4. **The turn uses the same object.** What crushed him lifts him. No new element is needed to understand the end.
5. **Words sit on things.** A label on an object, a bubble of one to four words, a number that rises, an age. Read in less than a second, next to what they name. One closing line at most.
6. **Bodies say the rest.** Full figures, side view, large gestures, one accent colour for the goal.
7. **Nothing competes with the subject.** That is a matter of light and contrast, not of emptiness: the best reference has fully furnished rooms with one pool of light on the people.
8. **A comparison changes one thing only**: same start, same place, one different decision, shown at the same time.

Longer stories (30 to 45 s) may change place, but the same sentence or object comes back in each scene and carries the meaning.

## Before writing beats: the `clarity` block
In `<id>.story.ts` (model: `planks.story.ts`):
- `say`: the film in one sentence of 20 words at most, without "because he realises that".
- `idea` -> `object`. If an object stands for something else, `sign` says what, with the words that explain it on screen ("One symbol, one meaning" in `suspense.md`).
- `want` and `against`: what we **see**, and from which second. Goal by 1 s, obstacle by 3 s.
- `why`: the situation that makes them want it, by 3 s (`touching.md`). A goal seen but not explained was the third complaint of the client.
- `leaps`: list honestly everything the viewer must deduce. "This light means someone is coming" is a leap. **Two at most.** To remove one: show it, put it in the same frame, or put one word on it.
- `mustSee` in the timing file: hero, goal, obstacle, object. The check verifies that they are in frame and large enough for a phone.

Prefer one camera on one axis. Change point of view only to show a face or an object that decides the story.

## The only real test: someone who does not know
You wrote it, so you cannot judge it. Show the storyboard or the animatic **without explaining**, and ask: "What happens? What is it about?"
- The answer matches `say`: go on.
- It does not: do not explain. Ask at which second they were lost, fix the script, show it again.

Record their words in `clarity.blind`. If nobody has watched, leave it empty and say "not tested on anyone yet". A fresh AI agent given only the silent pictures is a useful rehearsal when the user allows agents; it does not replace a person.

## Repairs, cheapest first
Put the goal in the first frame · turn the hero to profile · replace the symbol with a common object · put one word on the object · remove a place · remove a character · change the idea.

Clear is not enough: go on with `stakes.md`, `touching.md` and `suspense.md`.
