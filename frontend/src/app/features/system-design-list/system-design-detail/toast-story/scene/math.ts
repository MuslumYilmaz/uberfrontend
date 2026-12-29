export type Vec3 = readonly [x: number, y: number, z: number];
export type Point = readonly [x: number, y: number];
export type Span = readonly [from: number, to: number];
export type Ease = (progress: number) => number;
export type Keyframes = readonly (readonly [time: number, value: number])[];

export const clamp = (value: number, low = 0, high = 1): number => Math.min(high, Math.max(low, value));
export const mix = (from: number, to: number, share: number): number => from + (to - from) * share;
export const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/** How far `time` is between two moments, from 0 to 1. */
export const progress = (time: number, from: number, to: number): number => clamp((time - from) / (to - from));

export const linear: Ease = (p) => p;
export const smooth: Ease = (p) => p * p * (3 - 2 * p);

/** The value that a list of keyframes has at one moment. */
export function keyframe(time: number, frames: Keyframes, ease: Ease = smooth): number {
  if (time <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    const [from, start] = frames[i - 1];
    const [to, end] = frames[i];
    if (time <= to) return mix(start, end, ease((time - from) / (to - from || 1)));
  }
  return frames[frames.length - 1][1];
}

/** The same row of "random" numbers for the same seed, so hills, stars and crumbs look alike on every visit. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

export const subtract = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export function normalize(vector: Vec3): Vec3 {
  const length = Math.hypot(...vector) || 1;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}
