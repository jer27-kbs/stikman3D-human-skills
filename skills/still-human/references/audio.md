# Cinematic Audio Engine

Goal: the viewer believes a microphone was there. Recorded sound first, few sounds, each with a cause on screen. No voiceover.

## How it works
`node scripts/audio.ts <id>` (run for you by `npm run render`) does this:
1. **Reads the animation** (`engine/audio/events.ts`, 240 samples per second): each foot landing, weight arriving on a seat, hand contact, hard stop, gesture. You do not list steps by hand, and moving an actor moves its sound.
2. **Chooses recordings** from the library by `kind/material`: another take each time, with small pitch and level changes. Recorded beats generated; no-attribution beats attribution.
3. **Places them** (`engine/audio/mixer.ts`) from the picture's own camera: level by distance, left/right, duller with distance or behind something, then the echo of the place.
4. **Writes five stems** to `out/<id>-stems/`: `ambience`, `foley`, `object`, `texture`, `music`, and masters with FFmpeg toward -16 LUFS. Peaks are trimmed by 7 dB at most, so a sparse scene may end quieter: that is intended.
5. **Reports** `out/<id>-audio.json` (every sound, its cause, distance, pan, sync error) and `out/<id>-credits.txt`.

## The `audio` block of an episode
```ts
audio: {
  space: 'street',                    // open, street, room, hall
  camera,                             // the same function the .tsx gives to Stage
  surface: (p, t) => [['footstep/wet', 0], ['footstep/concrete', -5]],   // layers with levels; may depend on the position
  seat: 'creak/wood', cloth: { friend: -9 },     // dB per figure; -Infinity for silence
  occlusion: (source, t) => 0,        // 1 = fully behind a wall or door
  beds: [{ sound: 'rain/umbrella', track: 'object', pos: (t) => canopy(...), db: (t) => -3 + 6 * seg(t, 3.9, 4.9), why: '...' }],
  shots: [{ sound: 'piano', note: 69, at: 5.55, db: -6, why: '...' }],
}
```
- A bed without `pos` surrounds us; with `pos` it comes from that place. `db` over time is how the environment changes: always a ramp (0.5 s or more), never a cut.
- A contact that begins during the film sounds if it has `sound: 'knock/door'`.
- `shots` are only for what the animation cannot reveal, and each needs a `why`.
- 0 dB is a clear sound at 5 m. Usual levels: rain -1 to -4, city -5 to -13, cloth -7 to -13, notes -4 to -8, cello -12 to -16.

## Rules of taste
Meaning and devices (off-screen sound, bridges, silence): `emotional-sound.md`. Mixing rules:
- Every sound answers: what made it, and do we see it, expect it, or learn it very soon? No whooshes, risers, generic booms or beeps.
- Steps must rise 3-8 dB above the bed when they land, no more. Clothing is felt, not noticed.
- Space tells the emotion: rain drawing back under an umbrella says "sheltered" better than music.
- Music starts at the turn or later: a few recorded piano notes, perhaps a low cello. Silence before the turn is stronger.
- If the script reports a film left more than about 6 dB under -16 LUFS, one short sound dominates: lower that sound (often a click close to the camera, or a knock) instead of raising the rest.
- **A close-up makes small sounds huge.** Level follows the camera: a cloth at -10 dB heard from 0.8 m is louder than a door across the street. In close shots, take 6 to 12 dB off cloth, breath and hands.
- **Planned silences are measured.** For each entry of `craft.silences`, the script compares the mix with the three seconds before: at least 8 dB lower on the whole, and nothing inside closer than 3 dB to what came before. `LOOK silence at ...` names the sound to lower; the result is also in `out/<id>-audio.json` and in the `-qa.json`. Correct the cause, never the master, and leave a breath or the room: a silence is not a hole.
- Do not layer two busy recordings in the same band.

## A finished piece of music
When the user supplies one, `audio.score` plays it instead of notes (`engine/audio/score.ts`):
```ts
score: { file: 'music/theme.flac', title: 'as given', duck: 3, layers: [{ shift: 0, weight: () => 1, why: 'one take, from its beginning' }], db: (t) => track(t, [[0, -14], [12, -18], [30, -12]]) }
```
One take, never cut nor stretched: choose the passage with `shift` (second in the music = second in the film + shift) and follow the story with slow moves of `db`. Several `layers` only for looped music, with shifts that are whole loops apart. If they ask to change only the music, every other sound keeps its exact level. Their rights to publish it are theirs to check: say so.

## Library
It lives in this skill's `sounds/` folder (or `STILL_HUMAN_SOUNDS`), shared by all episodes. `library.json` keeps for each file: kind, material, takes, title, author, source URL, licence, licence URL, attribution, origin.
```bash
node scripts/sounds.ts list
node scripts/sounds.ts search door wood          # library first, then 51,000 Freesound clips (FSD50K); --by allows attribution licences
node scripts/sounds.ts add fsd:52290 --as knock --material door --type hit      # hit, bed or tone
node scripts/sounds.ts add freesound:<id> --as ...                              # needs FREESOUND_API_KEY
node scripts/sounds.ts import file.wav --as ... --source <url> --license "CC0 1.0" --author ...
node scripts/sounds.ts generate "old wooden door creaks open slowly" --as door  # needs ELEVENLABS_API_KEY
node scripts/sounds.ts credits
```
Look for sounds in that order. Add one at a time (the commands share one index file). Every download is kept for future episodes.

**Licences.** Accept CC0, CC BY and licences that clearly allow commercial use. Non-commercial and "sampling+" files are refused by the script; do not work around it. When `credits.txt` says REQUIRED, give the user those lines for the video description.

**Access.** Do not scrape websites. freesound.org closes its pages to bots: use its API with the user's own key, or FSD50K. BigSoundBank asks AI assistants not to fetch its audio: the user downloads, then you `import`. Never ask for a key in the chat; the user sets it as an environment variable.

**Generated sound is the last resort**: only when search has no suitable recording. It follows the official ElevenLabs skill (https://github.com/elevenlabs/skills/tree/main/sound-effects). Describe source, material, distance and room, not a mood. Tell the user which sounds are generated (`generatedSounds` in the report).

**Judging a recording you cannot hear.** Read its description, look at a spectrogram (`ffmpeg -i f.flac -lavfi showspectrumpic=s=1200x360 f.png`), and reject: hum lines, music or voices, a cut-off top end, gusts, clipping. Then ask the user to listen.

## Check before delivery
- `worst step sync` is 1 frame or less.
- In the `-audio.json`: pan and distance follow the picture; no unexplained cause; `music` starts where the story turns.
- Stems: at each step the foley is above the bed; nothing else jumps out.
- Loudness figures and spectrograms are not listening. Say so, and ask the user to listen with headphones and on a phone.
