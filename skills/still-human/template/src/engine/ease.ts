// Pure helpers: no React/three import, so scripts/*.ts can run them directly under Node.
export type V3 = [number, number, number];
export type Ease = (x: number) => number;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const linear: Ease = (x) => x;
export const smooth: Ease = (x) => x * x * (3 - 2 * x);
export const inOutSine: Ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;
export const outCubic: Ease = (x) => 1 - (1 - x) ** 3;
export const inCubic: Ease = (x) => x ** 3;
/** Slight overshoot, for follow-through. */
export const outBack: Ease = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;

/** 0 before a, 1 after b, eased in between. */
export const seg = (t: number, a: number, b: number, e: Ease = inOutSine) => e(clamp((t - a) / (b - a)));

/** Keyframes for numbers, number arrays or whole poses: track(t, [[0, 1], [2, 5]]). Two equal keys make a hold. */
export function track<T extends number | number[] | object>(t: number, keys: [number, T][], e: Ease = inOutSine): T {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], e((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  }
  return keys[keys.length - 1][1];
}

/** Blend any matching structure of numbers (poses, vectors, scalars). */
export function mix<T>(a: T, b: T, k: number): T {
  if (typeof a === 'number') return lerp(a, b as number, k) as T;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, (b as unknown[])[i], k)) as T;
  const o: Record<string, unknown> = {};
  for (const key of Object.keys(a as object)) o[key] = mix((a as any)[key], (b as any)[key], k);
  return o as T;
}

/** Deterministic pseudo-random in [0, 1). */
export const rnd = (seed: number) => {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
