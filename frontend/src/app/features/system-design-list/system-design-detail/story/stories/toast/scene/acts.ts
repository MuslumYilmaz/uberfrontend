import { hex } from '../../../engine/colors';
import { blinks } from '../../../engine/day';
import { Vec3, clamp, keyframe, mix, progress, smooth } from '../../../engine/math';
import { Slice, poseOf } from './poses';
import { SentToast, ToastQueue } from './queue';
import {
  DING_LENGTH, Phase, SLOT_CHANGE, STORY_TOASTS, StoryToast, TOAST_LIFE, WAITING_TOAST, dingAt, phaseAt, secondsLeft,
} from './timeline';
import { DialView, Mood, ToasterView } from './toaster';

/** The bell at one moment. */
export interface BellView {
  /** In radians. */
  readonly tilt: number;
  /** The arcs beside it, 0 to 1. */
  readonly ring: number;
  /** What the announcer says. */
  readonly speech?: string;
  readonly speechOpacity?: number;
}

export const QUIET_BELL: BellView = { tilt: 0, ring: 0 };

/** Seconds between the reader's answer and the moment the toast leaves the story. */
const ANSWER_SHOWN = 0.9;

export function phaseInStory(toast: StoryToast, time: number, sinceAnswer: number | null, still: boolean): Phase | null {
  if (!toast.persistent || sinceAnswer === null || time < toast.pop[1]) return phaseAt(toast, time);
  const share = (sinceAnswer - ANSWER_SHOWN) / 0.7;
  if (share < 0) return { name: 'up', share: 0 };
  return share < 1 && !still ? { name: 'leave', share } : null;
}

/** How far the card of a toast has gone, from 0 to 1. */
export function cardGone(toast: StoryToast, time: number, sinceAnswer: number | null): number {
  if (!toast.persistent) return progress(time, toast.out - 0.02, toast.out + 0.12);
  return sinceAnswer === null ? progress(time, 10.2, 10.3) : clamp((sinceAnswer - ANSWER_SHOWN) / 0.35);
}

export function storySlices(time: number, sinceAnswer: number | null, still: boolean, rack: Vec3): Slice[] {
  return STORY_TOASTS.flatMap((toast) => {
    const phase = phaseInStory(toast, time, sinceAnswer, still);
    if (!phase) return [];
    const slot = toast.persistent && time >= SLOT_CHANGE[1] ? 2 : toast.slot;
    return [sliceOf(toast, slot, phase, rack)];
  });
}

export function sentSlices(queue: ToastQueue, seconds: number, still: boolean, rack: Vec3): Slice[] {
  return queue.all.flatMap((toast) => {
    const phase = queue.phaseOf(toast, seconds, still);
    return phase ? [sliceOf(toast, toast.slot, phase, rack, toast.rackPlace)] : [];
  });
}

export const sliceOf = (toast: StoryToast | SentToast, slot: number, phase: Phase, rack: Vec3, rackPlace = 0): Slice => ({
  n: toast.n,
  tone: hex(toast.tone),
  slot,
  persistent: toast.persistent === true,
  phase,
  ...poseOf(phase, slot, rack, rackPlace),
});

export type ToasterBody = Pick<ToasterView, 'lever' | 'heat' | 'stretch' | 'hop'> & { readonly busy: 'press' | 'jump' | null };

/** What the slices do to the toaster: the lever goes down, the wires glow, it squats and hops. */
export function toasterBody(slices: readonly Slice[], seconds: number): ToasterBody {
  let [lever, stretch, hop] = [0, 1, 0];
  let busy: ToasterBody['busy'] = null;
  const heat = [0, 0, 0];
  const warm = (slot: number, strength: number) => { heat[slot] = Math.max(heat[slot], strength); };
  for (const { slot, persistent, phase: { name, share } } of slices) {
    if (name === 'press') {
      const pressed = smooth(clamp(share * 3));
      lever = Math.max(lever, pressed);
      stretch -= 0.05 * pressed;
      warm(slot, clamp(share * 2));
      busy = 'press';
    } else if (name === 'jump') {
      const spring = clamp(share * 2.2);
      lever = Math.max(lever, 1 - clamp(share * 9));
      stretch += 0.1 * Math.sin(spring * Math.PI * 2) * (1 - spring);
      hop = Math.max(hop, 1.5 * Math.sin(clamp(share * 3.2) * Math.PI));
      warm(slot, 1 - share);
      busy ??= 'jump';
    } else if (name === 'up' && persistent) {
      warm(slot, 0.72 + 0.1 * Math.sin(seconds * 2.1));
    }
  }
  return { lever, stretch, hop, busy, heat };
}

/** The face of the toaster. `glance` follows the pointer when nothing happens. */
export function moodAt(time: number, seconds: number, busy: ToasterBody['busy'], glance: Mood): Mood {
  const open = blinks(seconds) ? 0.1 : 1;
  const look = (lookX: number, lookY: number, more: Mood = {}): Mood => ({ lookX, lookY, open, ...more });
  if (busy === 'press') return { eyes: 'squeeze', mouth: 'flat' };
  if (busy === 'jump') return { eyes: 'joy', mouth: 'open' };
  // Along the cord, to the waiting slice, and to its own dial.
  if (time > 0.9 && time < 1.8) return look(-1, mix(0.9, -0.2, progress(time, 1.05, 1.5)));
  if (time > 2.84 && time < 4.3) return look(keyframe(time, [[3.7, 0], [3.8, -1]]), keyframe(time, [[3.7, 0.9], [3.8, 0.2]]));
  if (time > 4.36 && time < 5.5) return look(1, -0.5, { mouth: time > 5.2 ? 'round' : 'smile' });
  if (time >= 5.5 && time < 5.84) return look(-1, 1, { mouth: 'round' });
  // Two requests at the same moment: which one was first?
  if (time > 6.74 && time < 7.06) return look(Math.sin(time * 60) * 0.9, 0.5, { open: 1, mouth: 'round' });
  if (time >= 7.28 && time < 7.62) return look(-1, 0.4, { mouth: 'flat' });
  if (time > 8.5 && time < 9.1) return look(0, 0.7, { open: open * 0.62 });
  if (time > 9.1 && time < 10.2) return look(1, 0.1);
  if (time > 10.4 && time < 11.8) return { eyes: 'joy', mouth: 'open' };
  return { ...glance, open };
}

/** The dial shows the time of the toast that leaves next. */
export function dialAt(time: number): DialView {
  if (time > 7.98) return time > 8.36 && time < 10.4 ? { left: 1, text: '∞' } : { left: 1 };
  const toast = time < 5.6 ? STORY_TOASTS[0] : time < 7.3 ? STORY_TOASTS[1] : WAITING_TOAST;
  const left = secondsLeft(toast, time);
  const near = time > 4.3 && time < 5.6;
  return near
    ? { left: left / TOAST_LIFE, text: `${Math.ceil(left - 0.001)} s`, note: `toast ${toast.n}`, color: toast.tone }
    : { left: left / TOAST_LIFE };
}

export function dialOf(queue: ToastQueue): DialView {
  const visible = queue.all.filter((toast) => toast.state === 'visible');
  const next = visible.filter((toast) => !toast.persistent).sort((a, b) => b.spent - a.spent)[0];
  if (next) return { left: 1 - next.spent / TOAST_LIFE, color: next.tone };
  return visible.length ? { left: 1, text: '∞' } : { left: 1 };
}

export function bellAt(time: number): BellView {
  const last = STORY_TOASTS.length - 1;
  const end = dingAt(last) + DING_LENGTH;
  let index = -1;
  while (index < last && time >= dingAt(index + 1)) index++;
  if (index < 0 || time > end + 0.045) return QUIET_BELL;
  const share = clamp((time - dingAt(index)) / DING_LENGTH);
  return {
    tilt: Math.sin(share * Math.PI * 3) * 0.13 * (1 - share),
    ring: 1 - share,
    speech: STORY_TOASTS[index].text,
    speechOpacity: index === last ? 1 - progress(time, end - 0.035, end + 0.045) : 1,
  };
}

export function bellOf(queue: ToastQueue, seconds: number, still: boolean): BellView {
  if (!queue.announced) return QUIET_BELL;
  const { text, at } = queue.announced;
  const share = (seconds - at) / 0.5;
  if (share > 2.6) return QUIET_BELL;
  if (still) return { tilt: 0, ring: 0, speech: text, speechOpacity: 1 };
  const swing = Math.min(1, share);
  return {
    tilt: Math.sin(swing * Math.PI * 4) * 0.14 * (1 - swing),
    ring: Math.max(0, 1 - share),
    speech: text,
    speechOpacity: 1 - progress(share, 2.1, 2.6),
  };
}
