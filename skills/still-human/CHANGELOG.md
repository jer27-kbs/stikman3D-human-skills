# Changes to this skill

Newest first. Written by `tools/improve.mjs finish`.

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
