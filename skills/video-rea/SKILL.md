---
name: video-rea
description: Reverse engineer any video the user supplies (file path, several files, or a link they have the rights to) and explain how it works - story, hook, why it is easy to understand, shots, camera, on-screen text, sound, pace, retention devices - then turn it into a reusable recipe and an original idea. Use whenever the user shares a video and says "inspire-toi de", "analyse", "REA", "reverse engineer", "décortique", "fais comme cette vidéo", "how did they make this", "why does this work", or gives reference videos before asking for a new one, even if they do not ask for an analysis explicitly.
---
# Video REA: reverse engineering analysis

Goal: understand **why a video works**, not only what it contains, so that another film can use the principle without copying it. Answer in the user's language.

## 1. Measure
Work on a copy in a temporary folder; never modify the user's file.
```bash
PYTHONUTF8=1 python <this skill>/scripts/analyze.py "<video>" "<out folder>" --every 0.5
```
(on Windows, if modules are missing try `py -3.14`; it needs ffmpeg, Pillow and numpy, and uses Tesseract and faster-whisper when present)

It writes timed contact sheets and `report.json`: format, cuts, `possibleCuts`, text guess, speech, sudden sounds, loudness per second. Under 20 s use `--every 0.5`; around a minute `--every 1`; longer, take a first pass by default, then zoom on key moments with `--start`, `--end` and `--every 0.1` (hook, turn, ending, anything unclear).

- **Several videos**: analyse each, then compare. What they share is the lesson; what only one does is a style.
- **A link**: ask for the file, or download it only if the user confirms that they may use it and agrees to the download. Never bypass a login or a protection.
- **Speech in another language than the installed model**: say so and ask before `--download-model` (about 500 MB).

## 2. Look
Open **every** sheet. The numbers are only pointers: text recognition misreads drawn letters, cut detection misses cuts between similar pictures and takes flashes for cuts, and speech models invent words over music. What you see on the sheets wins. Movement between two pictures is a deduction: zoom before describing it as fact.

## 3. Explain
Fill in `references/template.md`. The heart of it is the **clarity analysis**: what a stranger understands at 1 s, at 3 s and at the end, and which picture taught them that. Each claim carries a time code. Separate:
- **Seen**: visible or measured.
- **Deduced**: a probable intention.
- **Unknown**: views, retention, tools used, how the music feels. Never invent them. Success is not proof that a device caused it.

## 4. Turn it into something useful
End with:
1. **The recipe**: 3 to 7 steps with durations, abstract enough to fit another subject.
2. **Take / leave**: principles to reuse; characters, scenes, jokes, sentences, logos, music that belong to the author and stay there.
3. **One original idea** on the same principle: different situation, different object, different ending. Test: would the author of the reference recognise their story? If so, change it.
4. **What to do next**: if a video is to be made, hand the recipe to `video-brief` for the missing decisions, then to the production skill (`still-human` for stick figures).

Keep the reply short: the one-sentence secret of the video, the beat table, the recipe, the idea. Save the full analysis as `rea-<name>.md` in the project when the user will build on it.
