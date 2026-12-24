// The four typefaces (all SIL Open Font License), bundled locally so renders never depend on the network.
import { cancelRender, continueRender, delayRender } from 'remotion';
import barlow5 from '@fontsource/barlow-condensed/files/barlow-condensed-latin-500-normal.woff2';
import barlow6 from '@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2';
import inter4 from '@fontsource/inter/files/inter-latin-400-normal.woff2';
import inter5 from '@fontsource/inter/files/inter-latin-500-normal.woff2';
import manrope4 from '@fontsource/manrope/files/manrope-latin-400-normal.woff2';
import manrope5 from '@fontsource/manrope/files/manrope-latin-500-normal.woff2';
import mono4 from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2';
import mono5 from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2';

/** label: comparisons, titles. message: phone bubbles. voice: emotional captions. data: counters, times, places. */
export const FONT = { label: 'Barlow Condensed', message: 'Inter', voice: 'Manrope', data: 'IBM Plex Mono' } as const;

const faces: [string, number, string][] = [
  [FONT.label, 500, barlow5], [FONT.label, 600, barlow6], [FONT.message, 400, inter4], [FONT.message, 500, inter5],
  [FONT.voice, 400, manrope4], [FONT.voice, 500, manrope5], [FONT.data, 400, mono4], [FONT.data, 500, mono5],
];
/** Resolves once every face is usable, including by canvas (world-space text). */
export const fontsReady: Promise<void> = typeof document === 'undefined' ? Promise.resolve() : (() => {
  const handle = delayRender('Loading typefaces');
  return Promise.all(faces.map(async ([family, weight, url]) => { const f = new FontFace(family, `url(${url})`, { weight: String(weight) }); await f.load(); document.fonts.add(f); }))
    .then(() => continueRender(handle)).catch((e) => { cancelRender(e); });
})();
