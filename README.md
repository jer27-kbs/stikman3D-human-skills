# Still Human: stickman film skills for Claude Code

Three [Claude Code](https://claude.com/claude-code) skills that turn an idea into a finished vertical short: story, 3D stickman animation, on-screen text, recorded sound effects and rendered MP4.

[![The Planks](examples/the-planks.jpg)](examples/the-planks.mp4)

**[Watch "The Planks" (45 s, 1080x1920, sound on)](examples/the-planks.mp4)**: to help his son reach his dream, a father gives his whole house, plank by plank, and says nothing.

## The skills

| Skill | What it does |
|---|---|
| [`still-human`](skills/still-human/SKILL.md) | Writes, animates, adds sound to, checks and renders the film (Remotion + Three.js engine and sound library included) |
| [`video-brief`](skills/video-brief/SKILL.md) | Asks the few questions that matter before a video is made |
| [`video-rea`](skills/video-rea/SKILL.md) | Analyses a video you like and turns it into a reusable recipe and an original idea |

## Install

Copy the three folders of `skills/` into your Claude Code skills folder, then open a new session.

macOS / Linux / Git Bash:
```bash
git clone https://github.com/jer27-kbs/stikman3D-human-skills.git
mkdir -p ~/.claude/skills && cp -r stikman3D-human-skills/skills/* ~/.claude/skills/
```
Windows PowerShell:
```powershell
git clone https://github.com/jer27-kbs/stikman3D-human-skills.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse -Force stikman3D-human-skills\skills\* "$HOME\.claude\skills\"
```
Needs Node 22.18+ and ffmpeg. `video-rea` also needs Python with Pillow and numpy.

**Other agents** (Codex, opencode, Goose and others that read `SKILL.md` folders): copy or link the same three folders into the skills folder of your tool. With a link, all your agents share one copy. If your tool does not find a skill by itself, ask for it by name.

## Use

```
/still-human make a 45-second film about a grandfather who learns to read for his grandson
```
From a video you like: `/video-rea <file>`, then `/video-brief`, then `/still-human`.

## What it checks

- **The script, before any 3D** (`npm run story <id>`): what is at stake, the fall and the rise, repetitions, colours, one single ending.
- **Why each event happens** (`npm run direct <id>`, for new films): the shot plan, the rule of the story, a threat that keeps growing, what each answer costs.
- **Every frame** (`npm run check`): sliding feet, unreachable limbs, lost contacts, events nobody reacts to, unreadable text, smiles that look angry from above.
- **Wind and camera**: gusts that jump or never change, a camera that shakes too long or ends crooked. The 10-second scene `gale` shows both in use.
- **The picture** (`npm run look <id>`): colour, grey and phone size, and where the eye goes.
- **The sound**: each planned silence is measured, and the sound that fills it is named.

These checks find mistakes; they do not promise views.

## Let your agent improve it

The skill includes a small tool that saves a copy, tests the change, refuses it if something breaks, and writes it in a [journal](skills/still-human/CHANGELOG.md). See [`improving.md`](skills/still-human/references/improving.md).
```bash
node tools/improve.mjs note --by "<agent>" --what "<what was learnt on a film>"
```
Run it from the `still-human` skill folder.

## Examples

| Video | What it is |
|---|---|
| [The Planks](examples/the-planks.mp4) | Finished film, 45 s ([sound credits](examples/the-planks-credits.txt)) |
| [Pilot](examples/pilot.mp4) | First test shot, 8 s, 1080x1920 |
| [Yes](examples/yes-draft.mp4) | Small draft, 21 s |
| [The Answer](examples/the-answer-draft.mp4) | Small draft, 28 s, set aside because its first viewer did not understand it |
| [Puddle](examples/puddle-draft.mp4) | Small draft, 8 s |

Their source code is in [`skills/still-human/template/src/episodes`](skills/still-human/template/src/episodes), with one more film given as code only: `hold`, an interior at night with close-ups of hands.

## Reference analyses

What was learned from videos made by others, with what was taken and what was left to their authors: [four short videos (French)](docs/rea-four-references.fr.md), [the bike video](docs/rea-bike-reference.md). The videos themselves are not included, because they belong to their authors.

## Credits and licences

- Sounds: Freesound recordings, all CC0 except `rain-umbrella-84682.flac`: "outside-rain-medium-umbrella1.wav" by tomc1985, https://freesound.org/s/84682/, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), converted to FLAC. Every source is listed in [`library.json`](skills/still-human/sounds/library.json).
- Fonts: SIL Open Font License, installed through npm.
- Remotion is free for individuals and small teams; larger companies need [a licence](https://remotion.dev/license).
- The skills, code, documents and example films are under the [MIT licence](LICENSE). The sound recordings, fonts and npm packages keep their own licences, listed above.
