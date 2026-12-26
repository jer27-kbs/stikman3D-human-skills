# Directing a new episode

Use `import type { DirectedStory } from '../../scripts/direction.ts'` in the episode story. Keep the standard Story fields. Add `direction` as a sibling of `craft`. Beats track changes of meaning, shots track camera cuts. A held shot may contain several beats. Use one row per continuous camera shot from zero through the film, with every cut corresponding to `timing.cuts`. All times are absolute seconds in the edited film. Rough ranges include the start and exclude the end.

## Storyboard prompt

"Before sets or animation, plot the intensity of each shot from 1 to 5. Describe the intended feeling and why it changes. Cover curiosity, attachment, uncertainty, escalation, danger, decision, climax, relief and emotional resolution as they fit. Combine, reorder or omit phases to suit the film. Contrast anticipation, fast effort, delayed reaction and stillness. Build craft.tones with the dominant colours, light direction, local contrast, single focus and the emotional change for each sequence. Identify the frame where the choice first becomes visible. Choose ranges for the opening, hardest physical action and climax that include preparation and response."

Example fragment inside a longer direction block. Supply the other shots, replace times, and use an empty thoughts array only for shots without a meaningful change of mind.

```ts
direction: {
  rough: {opening:[0,3], action:[10.8,13.5], climax:[26,31]},
  shots: [
    // ... preceding shots ...
    {
      from:11, to:13, phase:'fear', intensity:4,
      position:'stair rail, hand height', lens:'tight, shallow background',
      move:'locked', subject:'his thumb covering her hand',
      why:'tell which hand withdraws', transition:'cut on his backward stumble to her face',
      weight:'right heel loads, elbow trembles before the wrist snaps back',
      secondary:'her fingers stay suspended, dust lifts from his heel',
      sync:'breath catches 11.5, skin slips 12, sole scuffs 12.9',
      thoughts:[{
        who:'brother', state:'protective', notices:'a shadow crosses her wrist',
        understands:'it is coming closer', decides:'pull away', at:11.7,
        body:'eyes turn, shoulders lock, thumb loosens before elbow pulls',
        response:'her hand stays offered, her smile fades before she draws it in',
        release:{initiator:'brother',partner:'sister',separate:12,partnerMoves:12.6}
      }]
    },
    // ... remaining shots ...
  ]
}
```

## Animation prompt

"Use the shot card, previous exit pose and next entry pose. For each important change, time what the actor feels, notices, infers and decides, then the first readable bodily sign and the other person's response. Match each affected actor in reactions. Give a decision enough space to read at normal speed. Show load, stable contacts, acceleration, arc, asymmetry, overshoot and an environmental response appropriate to the force. Say where feet plant, what leads, what lags, and what finally settles. Track prop ownership, grip and costume state across cuts. Identify the exact frame where contact breaks and which hand moves first. Give sound cues a visible cause or an established source."

Use `release` for a deliberate one-sided hand separation. `partnerMoves` marks the other hand withdrawing, even if the face reacts earlier. For a genuinely mutual break describe its cause and timing in weight and reactions. The checker verifies declared order only. Match the actual grip in `contacts` and inspect both hands across the release.

## Execution

- `npm run direct <id>` checks the story and shot plan and writes the script page with curve, cards and rough ranges. The normal board uses the same cards. `npm run check` also compares actual cut times. Keep `npm run story <id>` for legacy scripts.
- Register the blocked episode before `npm run render <id> rough`. Use minimal proxy geometry with actual actors, camera, light and timings. Hide text layers for this pass. This produces three independent 378×672 excerpts at normal speed plus muted half-speed versions in `out/<id>-rough-*`. Add `sound` after `rough` for a fresh mix on the normal clips when recordings are ready. Inspect the full animatic with sound afterwards.
- To specify ranges manually use `npm run render <id> rough 0 3 10.8 13.5 26 31`. On older projects without the command, render those three ranges with the project's renderer at low resolution. Use the same worksheet and inspect each twice, at normal and half speed.
- Follow quality-control.md. Log any missing playback or sound check as untested. A clean script, stills or valid media files cannot establish acting quality.
