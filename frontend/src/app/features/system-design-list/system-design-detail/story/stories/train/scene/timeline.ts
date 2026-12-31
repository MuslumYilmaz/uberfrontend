import { STORY_END } from '../../../engine/day';
import { Span, progress } from '../../../engine/math';
import { CameraShot, shot } from '../../../engine/shots';
import { TimedAction, replay } from './rules';

/** Scene 4 asks the reader from here on… */
export const QUESTION_START = 4.36;
/** …and here train 1 goes on without an answer. */
export const QUESTION_END = 5.2;

/** What happens to the search, in the order of the story. */
export const SCRIPT: readonly TimedAction[] = [
  { at: 0.94, type: 'type', text: 'c' },
  { at: 1.16, type: 'type', text: 'ca' },
  { at: 1.7, type: 'quiet' },
  { at: 2.96, type: 'type', text: 'caf' },
  { at: 3.1, type: 'type', text: 'cafe' },
  { at: 3.46, type: 'quiet' },
  { at: 5.24, type: 'reply', n: 1, size: 3 },
  { at: 6.16, type: 'reply', n: 2, size: 3 },
  { at: 6.9, type: 'locale', locale: 'fr' },
  { at: 7.58, type: 'reply', n: 3, size: 3 },
  { at: 8.2, type: 'locale', locale: 'en' },
  { at: 8.92, type: 'type', text: 'cafex' },
  { at: 9.02, type: 'quiet' },
  { at: 9.62, type: 'reply', n: 4, size: 0 },
  { at: 9.78, type: 'type', text: 'cap' },
  { at: 9.88, type: 'quiet' },
  { at: 10.24, type: 'reply', n: 5, size: 0, failed: true },
  { at: 11.94, type: 'type', text: '' },
];
export const stateAt = replay(SCRIPT);

/** The clock starts again with every letter. A letter that comes too early cuts the first of these short. */
const WAITS: readonly (readonly [from: number, until: number, cut?: number])[] =
  [[0.94, 1.7, 1.16], [1.16, 1.7], [2.96, 3.46, 3.1], [3.1, 3.46], [8.92, 9.02], [9.78, 9.88]];

/** The share of the quiet time that is still left; null while the clock stands still. */
export function waitAt(time: number): number | null {
  const wait = WAITS.find(([from, until, cut = until]) => time >= from && time < cut);
  return wait ? 1 - progress(time, wait[0], wait[1]) * (wait[2] ? 0.8 : 1) : null;
}

/** The way of one train of the story. */
export interface Trip {
  readonly n: number;
  /** The key of its search, and how many results it brings. */
  readonly word: string;
  readonly size: number;
  /** The moment it gets its number. */
  readonly at: number;
  /** It is set on the track. Train 1 stands there from the start. */
  readonly drop?: Span;
  /** From the platform into the tunnel. */
  readonly go: Span;
  /** Out of the tunnel again. The last train never comes. */
  readonly back?: {
    readonly come: Span;
    /** The way on of a train that waits at the points, to the end of the siding. The others roll up to the platform. */
    readonly away?: Span;
    /** Its parcels fly to the page. */
    readonly unload?: Span;
    /** It is taken off the track. */
    readonly lift: Span;
  };
}

export const TRIPS: readonly Trip[] = [
  {
    n: 1, word: 'ca·EN', size: 3, at: 1.7, go: [1.76, 2.56],
    back: { come: [4.4, 4.8], away: [QUESTION_END, 5.62], lift: [5.66, 5.8] },
  },
  {
    n: 2, word: 'cafe·EN', size: 3, at: 3.46, drop: [3.24, 3.42], go: [3.72, 4.3],
    back: { come: [5.6, 6.14], unload: [6.16, 6.38], lift: [6.62, 6.78] },
  },
  {
    n: 3, word: 'cafe·FR', size: 3, at: 6.9, drop: [6.8, 6.9], go: [6.94, 7.18],
    back: { come: [7.24, 7.58], unload: [7.58, 7.72], lift: [7.86, 7.98] },
  },
  {
    n: 4, word: 'cafex·EN', size: 0, at: 9.02, drop: [8.9, 9], go: [9.04, 9.26],
    back: { come: [9.3, 9.62], lift: [9.72, 9.8] },
  },
  { n: 5, word: 'cap·EN', size: 0, at: 9.88, drop: [9.8, 9.88], go: [9.92, 10.14] },
];

/** A copy of the results on its way into the shed. `bay` is its place there. */
export const COPIES: readonly { readonly key: string; readonly n: number; readonly bay: number; readonly span: Span }[] =
  [{ key: 'cafe·EN', n: 2, bay: 0, span: [6.36, 6.5] }, { key: 'cafe·FR', n: 3, bay: 1, span: [7.7, 7.82] }];
/** From the shed straight to the page. */
export const FROM_SHED: Span = [8.24, 8.46];
/** Smoke, but no train. */
export const PUFF: Span = [10.16, 10.6];

export const SCENE_TIMES: readonly Span[] = [
  [0.72, 1.72], [1.8, 2.84], [2.9, 4.3], [4.38, 5.5], [5.56, 6.56], [6.66, 7.86], [7.98, 8.84], [8.94, 10.56], [10.76, 11.56], [12.1, 99],
];
export const SCENE_STILLS: readonly number[] = [0, 1.4, 2.2, 3.7, 4.9, 6.5, 7.8, 8.6, 10.4, 11.2, STORY_END];

/** The words stand beside the picture. */
export const WIDE_SHOTS: readonly CameraShot[] = [
  shot(0, 0.4, -16, 17, 0.99, -0.7, 13),
  shot(0.95, 1.62, -9, 14, 1.16, -4, 15),
  shot(1.98, 2.74, -17, 21, 1.02, -1, 12),
  shot(3.05, 4.2, -13, 23, 1.02, 0, 12),
  shot(4.5, 5.42, -20, 25, 1.12, -5, 11),
  shot(5.74, 6.42, -9, 20, 1.04, -2, 13),
  shot(6.8, 7.8, -14, 18, 1.04, 0, 13),
  shot(8.1, 8.8, -4, 14, 1.18, -1.4, 14),
  shot(9.04, 10.46, -15, 21, 1, 1, 12),
  shot(10.84, 11.5, -6, 16, 0.98, 0, 14),
  shot(12.1, 13, -13, 20, 1, 0, 12.5),
];

/** The words stand under the picture. The layout finds the height of the camera. */
export const SLIM_SHOTS: readonly CameraShot[] = [
  shot(0, 0.4, -14, 18, 0.8, 0.2, 0),
  shot(0.95, 1.62, -8, 16, 0.84, -2, 0),
  shot(1.98, 2.74, -16, 22, 0.8, 3, 0),
  shot(3.05, 4.2, -12, 24, 0.78, 2, 0),
  shot(4.5, 5.42, -14, 26, 0.82, -5, 0),
  shot(5.74, 6.42, -8, 21, 0.82, -4.5, 0),
  shot(6.8, 7.8, -12, 20, 0.8, 0, 0),
  shot(8.1, 8.8, -4, 16, 0.81, -2.5, 0),
  shot(9.04, 10.46, -12, 22, 0.78, 1, 0),
  shot(10.84, 11.5, -5, 18, 0.76, 2, 0),
  shot(12.1, 13, -11, 21, 0.78, 0.4, 0),
];
