# Changes to this skill

Newest first. Written by `tools/improve.mjs finish`.

## 2026-12-26, Claude Code
- Problem: The user showed an intense short (storm, falls, moving camera): the skill had no wind, no camera that lives the danger, and no logic for an action story
- Change: One wind that moves cloth, bodies, leaves, grass and sound together (engine/wind.ts, WindScene.tsx); a camera that dives, follows, trembles and takes a blow (engine/camera.ts, roll in Stage); the chain block: rule, threat, price of each answer (engine/chain.ts); guide intensity.md; gale as a 10 s model; fixes the note that said a checked story had no beat sheet. Existing films give identical pictures.
- Files: SKILL.md, references/cinematic-editing.md, references/emotional-sound.md, references/engine.md, references/intensity.md, references/suspense.md, template/README.md, template/scripts/check.ts, template/scripts/regress.ts, template/scripts/storyboard.ts, template/src/Root.tsx, template/src/engine/Stage.tsx, template/src/engine/WindScene.tsx, template/src/engine/camera.ts, template/src/engine/chain.ts, template/src/engine/craft.ts, template/src/engine/episode.ts, template/src/engine/story.ts, template/src/engine/type/cues.ts, template/src/engine/wind.ts, template/src/engine/world.tsx, template/src/episodes/gale.timing.ts, template/src/episodes/gale.tsx, template/src/episodes/index.ts
- Tests: 59 rules, 7 films, types checked. Copy before: history/2026-12-26T23-05-39-374Z

## 2026-12-26, Codex
- Problem: User requested research before story selection, clearer acting and weight at hand releases, motivated camera and colour, early motion review and a publication journal.
- Change: Research and score ten concepts, document directing and weight per shot, inspect three rough ranges before full animation, and track publication evidence in private journals. Adds nine regression tests without changing the 3D engine.
- Files: SKILL.md, references/character-acting.md, references/cinematic-editing.md, references/color-script.md, references/directing.md, references/emotional-sound.md, references/experience.md, references/quality-control.md, references/retention.md, references/visual-storytelling.md, template/.gitignore, template/README.md, template/package.json, template/production.md, template/scripts/check.ts, template/scripts/develop.ts, template/scripts/direction.ts, template/scripts/regress.ts, template/scripts/render.ts, template/scripts/storyboard.ts
- Tests: 38 rules, 6 films, types checked. Copy before: history/2026-12-26T22-39-49-962Z

## 2026-12-26, Claude Code
- Problem: Codex has so many skills that it does not list video-rea and video-brief, which this skill calls
- Change: SKILL.md says where to find them when the tool does not list them
- Files: SKILL.md
- Tests: 29 rules, 6 films, types checked. Copy before: history/2026-12-26T22-22-35-140Z

## 2026-12-26, Claude Code
- Problem: Codex listed the saved copy in history/ as a second still-human skill, with the old rules
- Change: saved copies keep SKILL.md under the name SKILL.saved.md, and the tests refuse any other
- Files: tools/improve.mjs
- Tests: 29 rules, 6 films, types checked. Copy before: history/2026-12-26T22-21-42-480Z

## 2026-12-26, Claude Code
- Problem: Hold On: ball hands could not hold, smiles seen from above looked angry, a cloth sound filled a planned silence; other agents could not use or improve the skill
- Change: Hands with fingers (engine/hands.ts, Fingers.tsx, HandsSheet), soften() and a check for smiles seen from above, planned silences measured on the mix, Hold On as animated example, tools/improve.mjs with improving.md and lessons.md so that every agent can improve the skill safely
- Files: SKILL.md, references/audio.md, references/character-acting.md, references/emotional-sound.md, references/engine.md, references/improving.md, references/lessons.md, references/quality-control.md, template/README.md, template/scripts/audio.ts, template/scripts/check.ts, template/scripts/regress.ts, template/scripts/render.ts, template/src/HandsSheet.tsx, template/src/Root.tsx, template/src/engine/Fingers.tsx, template/src/engine/audio/silence.ts, template/src/engine/face.ts, template/src/engine/hands.ts, template/src/engine/story.ts, template/src/episodes/hold.props.tsx, template/src/episodes/hold.timing.ts, template/src/episodes/hold.tsx, template/src/episodes/index.ts, template/src/episodes/planks.story.ts
- Tests: 29 rules, 6 films, types checked. Copy before: history/2026-12-26T22-10-11-765Z
