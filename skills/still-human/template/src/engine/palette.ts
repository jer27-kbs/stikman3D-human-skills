// Colour as data: enough arithmetic to compare two colours the way an eye does (CIELAB). No React, no three.
export const rgb = (hex: string): [number, number, number] => { const m = /^#([0-9a-f]{6})$/i.exec(hex.trim()); if (!m) throw new Error(`"${hex}" is not a #RRGGBB colour`); const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** Lightness 0..100, then green-red and blue-yellow. */
export function lab([r, g, b]: [number, number, number]): [number, number, number] {
  const f = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, R = f(r), G = f(g), B = f(b);
  const q = (v: number) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116), x = q((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = q(0.2126 * R + 0.7152 * G + 0.0722 * B), z = q((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export const lightness = (hex: string) => lab(rgb(hex))[0];
/** Colour strength, 0 = grey. */
export const chroma = (hex: string) => { const [, a, b] = lab(rgb(hex)); return Math.hypot(a, b); };
/** How different two colours look. About 2: barely. 25: clearly. */
export const gap = (p: string, q: string) => { const a = lab(rgb(p)), b = lab(rgb(q)); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
/** Colour family in degrees (blue is around 280, amber around 75). */
export const hue = (hex: string) => { const [, a, b] = lab(rgb(hex)); return (Math.atan2(b, a) * 180 / Math.PI + 360) % 360; };
/** The same colour without its colour, as in a black and white picture. */
export const grey = (hex: string) => { const y = Math.max(0, Math.min(100, lightness(hex))), l = y > 8 ? ((y + 16) / 116) ** 3 : y / 903.3, v = Math.round(255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055)); return `#${v.toString(16).padStart(2, '0').repeat(3)}`; };
