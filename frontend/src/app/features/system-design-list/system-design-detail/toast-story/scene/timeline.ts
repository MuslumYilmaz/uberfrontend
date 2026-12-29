import { Span, keyframe, linear, mix, progress } from './math';

/**
 * The story runs from 0 to STORY_END. Its time is a place on the scroll bar, not seconds: every movement below starts
 * and ends at such a place, so scrolling back plays it backwards.
 */
export const STORY_END = 12.6;
/** From here on the toaster belongs to the reader. */
export const TRY_OUT_START = 11.95;

/** How long a toast stays up, in seconds. */
export const TOAST_LIFE = 5;
export const MAX_VISIBLE = 3;

export interface StoryToast {
  readonly n: number;
  readonly text: string;
  readonly tone: string;
  /** Its slot in the toaster, from the left. */
  readonly slot: number;
  /** Its place on the page, from the top. */
  readonly place: number;
  /** The command that asks for it, on its way along the cord. */
  readonly command: Span;
  readonly sender: string;
  /** From above into a slot that is free… */
  readonly drop?: Span;
  /** …or into the rack, and from there into the slot when one comes free. */
  readonly rack?: Span;
  readonly hop?: Span;
  readonly pop: Span;
  /** The moment it starts to leave. */
  readonly out: number;
  /** It waits for an answer, so it has no timer. */
  readonly persistent?: boolean;
}

export const STORY_TOASTS: readonly StoryToast[] = [
  { n: 1, text: 'Profile saved', tone: '#17917f', slot: 0, place: 0, command: [1.02, 1.5], sender: 'toast.success()', drop: [1.86, 2.06], pop: [2.2, 2.62], out: 5.56 },
  { n: 2, text: 'Invite sent', tone: '#8a3fa6', slot: 1, place: 1, command: [2.94, 3.1], sender: 'team page', drop: [3.08, 3.2], pop: [3.28, 3.56], out: 7.08 },
  { n: 3, text: 'Upload finished', tone: '#2f6fd0', slot: 2, place: 2, command: [3.14, 3.3], sender: 'upload service', drop: [3.26, 3.38], pop: [3.46, 3.74], out: 7.66 },
  { n: 4, text: 'Link copied', tone: '#d23b5b', slot: 0, place: 0, command: [3.58, 3.76], sender: 'share menu', rack: [3.74, 3.94], hop: [5.84, 6.08], pop: [6.16, 6.42], out: 7.86 },
  { n: 5, text: 'Edit conflict', tone: '#d98a12', slot: 1, place: 0, command: [7.9, 8.04], sender: 'sync service', drop: [8.02, 8.14], pop: [8.22, 8.5], out: Infinity, persistent: true },
];
/** The one that has to wait in the rack. */
export const WAITING_TOAST = STORY_TOASTS[3];

/** The moment a toast shows on the page. Its timer starts here. */
export const upAt = (toast: StoryToast): number => mix(toast.pop[0], toast.pop[1], 0.5);

/** One clock for every timer: the seconds that have passed at a moment of the story. */
const SECONDS: readonly Span[] = [
  [2.41, 0], [3.42, 1.6], [3.6, 2], [4.4, 2.1], [5.5, 5], [5.9, 5.2], [6.29, 5.4], [7.06, 6.6], [7.6, 7], [7.84, 10.4],
];
export function secondsLeft(toast: StoryToast, time: number): number {
  const up = upAt(toast);
  if (toast.persistent || time < up) return TOAST_LIFE;
  const passed = keyframe(time, SECONDS, linear) - keyframe(up, SECONDS, linear);
  return Math.max(0, TOAST_LIFE - passed);
}

/** Toast 5 moves to another slot: it is drawn again, and still said once. */
export const SLOT_CHANGE: Span = [9.86, 10.04];
/** The bell rings once for each toast. */
export const dingAt = (index: number): number => 9.24 + index * 0.115;
export const DING_LENGTH = 0.115;

/** When the words of each scene are on the screen. */
export const SCENE_TIMES: readonly Span[] = [
  [0.72, 1.72], [1.8, 2.84], [2.9, 4.3], [4.36, 5.5], [5.56, 6.56], [6.6, 7.76], [7.98, 9.06], [9.14, 10.16], [10.7, 11.5], [12.1, 99],
];
/** The best still picture of the start and of each scene. */
export const SCENE_STILLS: readonly number[] = [0, 1.36, 2.72, 4.12, 5, 6.45, 7.5, 8.8, 10.05, 11.3, STORY_END];

/** The scene at one moment, from 1; 0 is the start. */
export function sceneAt(time: number): number {
  return time < SCENE_TIMES[0][0] ? 0 : SCENE_TIMES.findIndex(([, to]) => time < to) + 1;
}

/** The still picture for a place on the scroll bar, for readers who asked for less motion. */
export function stillAt(time: number): number {
  const next = SCENE_TIMES.findIndex(([from]) => time < from - 0.02);
  return SCENE_STILLS[next < 0 ? SCENE_STILLS.length - 1 : next];
}

/** Where the camera stands between two moments. Angles in degrees. */
export interface CameraShot {
  readonly from: number;
  readonly to: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly zoom: number;
  readonly x: number;
  readonly y: number;
}

/** These two shots keep their height: one is close to the dial, the other shows the parts on their own. */
export const DIAL_SHOT = 4;
export const PARTS_SHOT = 9;

const shot = (from: number, to: number, yaw: number, pitch: number, zoom: number, x: number, y: number): CameraShot =>
  ({ from, to, yaw, pitch, zoom, x, y });

/** The words stand beside the picture. */
export const WIDE_SHOTS: readonly CameraShot[] = [
  shot(0, 0.4, 24, 12, 1, 0, 13),
  shot(0.95, 1.6, -19, 14, 1.06, -4, 13.5),
  shot(1.95, 2.74, 25, 11, 1.08, 0, 16),
  shot(3.05, 4.2, -9, 32, 0.98, -3, 10),
  shot(4.5, 5.42, 12, 8, 1.45, -5.2, 11),
  shot(5.74, 6.42, -13, 19, 1, -3, 13),
  shot(6.74, 7.7, -17, 13, 1.06, -1, 14.5),
  shot(8.12, 9.02, 18, 10, 1.16, 1, 15),
  shot(9.24, 10.1, 25, 13, 1.12, 5, 13),
  shot(10.8, 11.46, 20, 13, 0.98, 1.5, 15.6),
  shot(12.1, 13, 20, 13, 1, 0, 13.5),
];

/** The words stand under the picture. */
export const SLIM_SHOTS: readonly CameraShot[] = [
  shot(0, 0.4, 22, 12, 0.98, 0, 13.5),
  shot(0.95, 1.6, -23, 15, 0.84, -4.5, 13),
  shot(1.95, 2.74, 20, 11, 0.98, 0, 16),
  shot(3.05, 4.2, -5, 31, 0.74, -6.4, 10.5),
  shot(4.5, 5.42, 10, 8, 1.3, 3.6, 10),
  shot(5.74, 6.42, -10, 19, 0.74, -6.4, 13),
  shot(6.74, 7.7, -18, 14, 0.86, -2.5, 14),
  shot(8.12, 9.02, 15, 10, 0.98, 0, 16),
  shot(9.24, 10.1, 24, 13, 0.82, 5, 13.5),
  shot(10.8, 11.46, 22, 14, 0.74, 1, 17.5),
  shot(12.1, 13, 14, 15, 0.7, -4.4, 13),
];

export type PhaseName =
  | 'fall' | 'press' | 'jump' | 'up' | 'land' | 'wait' | 'hop' | 'shift' | 'leave' | 'away' | 'part';

/** What a slice is doing, and how far it is. */
export interface Phase {
  readonly name: PhaseName;
  readonly share: number;
}

/** What a toast of the story does at one moment; null when its slice is not in the room. */
export function phaseAt(toast: StoryToast, time: number): Phase | null {
  const during = (name: PhaseName, [from, to]: Span): Phase => ({ name, share: progress(time, from, to) });
  const up: Phase = { name: 'up', share: 0 };
  let inSlot: number;
  if (toast.rack && toast.hop) {
    if (time < toast.rack[0]) return null;
    if (time < toast.rack[1]) return during('land', toast.rack);
    if (time < toast.hop[0]) return { name: 'wait', share: 0 };
    if (time < toast.hop[1]) return during('hop', toast.hop);
    inSlot = toast.hop[1];
  } else {
    const drop = toast.drop!;
    if (time < drop[0]) return null;
    if (time < drop[1]) return during('fall', drop);
    inSlot = drop[1];
  }
  if (time < toast.pop[0]) return during('press', [inSlot, toast.pop[0]]);
  if (time < toast.pop[1]) return during('jump', toast.pop);
  if (toast.persistent) {
    if (time > 10.5) return null;
    if (time > 10.3) return during('away', [10.3, 10.48]);
    return time > SLOT_CHANGE[0] && time < SLOT_CHANGE[1] ? during('shift', SLOT_CHANGE) : up;
  }
  if (time < toast.out) return up;
  const leaving = during('leave', [toast.out, toast.out + 0.3]);
  return leaving.share < 1 ? leaving : null;
}

/** What the store holds: the numbers that the reader sees beside the picture. */
export interface StoreView {
  /** One entry for each slot; null is a free one. */
  readonly visible: readonly (ToastTag | null)[];
  readonly queued: readonly ToastTag[];
  /** The toasts the announcer has spoken; null while the story shows the two lists above. */
  readonly spoken: readonly ToastTag[] | null;
}
export interface ToastTag {
  readonly n: number;
  readonly tone: string;
}

export function storeAt(time: number, answered: boolean): StoreView {
  const moved = time >= SLOT_CHANGE[0];
  const visible = Array.from({ length: MAX_VISIBLE }, (_, slot) => STORY_TOASTS.find((toast) =>
    (toast.persistent && moved ? 2 : toast.slot) === slot
    && time >= upAt(toast) && time < toast.out && !(toast.persistent && answered)) ?? null);
  const { rack, hop } = WAITING_TOAST;
  return {
    visible,
    queued: time >= rack![1] - 0.04 && time < hop![0] ? [WAITING_TOAST] : [],
    spoken: time > 9.1 && time < 10.4 ? STORY_TOASTS.filter((_, index) => time >= dingAt(index)) : null,
  };
}

/** Two views with the same key show the same numbers. */
export const storeKey = ({ visible, queued, spoken }: StoreView): string =>
  [visible, queued, spoken ?? [null]].map((toasts) => toasts.map((toast) => toast?.n ?? '-').join()).join('|');
