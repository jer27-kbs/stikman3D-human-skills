# Cinematic Typography Engine

How text looks and is built. Whether to write, what and when is decided earlier, in the script: `caption-psychology.md`.

## Text cues
Put them in `text` of the timing file, so `npm run check` reads them, then draw them after the Stage: `<TextLayer cues={ep.text} t={t} cam={cam} />`.
```ts
text: [
  { kind: 'stamp', text: '23:41', at: 0.4, until: 3, event: 0, adds: 'how late it is' },
  { kind: 'bubble', text: 'Are you home?', from: 'left', typing: 1, at: 3.1, until: 6.5, event: 3.0, anchor: (t) => phoneOrHeadTop(t), adds: 'who is thinking of them' },
  { kind: 'counter', from: 0, to: 128, end: 6, unit: 'days', at: 3, until: 8, event: 3, adds: 'how long' },
]
```
- `event` is the visible moment the text answers. It appears with it or up to 0.8 s after, never before.
- `adds` says what the picture lacks. If it names a feeling ("she is sad"), delete the cue.
- `anchor` ties a bubble to a point of the 3D world: use the top of the head, the bubble sits above.

| Element | Typeface | Use |
|---|---|---|
| `Label`, `title` | Barlow Condensed 600 | sides of a comparison; rare titles |
| `bubble` | Inter | phone messages and short speech; `size: 96` only for the word the film turns on |
| `caption` | Manrope | the planned narrative line, 1 or 2 per film |
| `counter`, `stamp` | IBM Plex Mono | numbers, times, places |

## In the world
`<WorldText pos size depth rot font>` puts letters in the scene: lit, shadowed, foggy, hidden by whoever passes in front. `depth={0}` with `rot={[-Math.PI / 2, 0, 0]}` paints the ground. Prefer it when the word belongs to the place (a sign, a platform number); prefer screen text for a message or a number to read quickly. Give each word a reason to exist in that place.

## Rules
- Motion: 0.5 s fade with a 10-14 px rise, 0.4 s fade out. No bounce, typewriter, zoom, glow or word-by-word captions.
- One thing to read at a time, 60 characters at most, long enough to read (the check computes it).
- `SAFE` (160 top, 370 bottom, 70 left, 130 right) keeps text clear of TikTok, Reels and Shorts controls. `<SafeZones />` shows it while you work; remove it before the final.
- Text never covers a face, hands or the action, and needs a calm, dark area behind it: set `y` and look at the picture. The check cannot see this.
- Every element at once: `npx remotion still src/index.ts type-sheet out/type-sheet.png --frame=70`.
