import { clamp } from '../../../engine/math';
import { MAX_VISIBLE, Phase, StoreView, TOAST_LIFE } from './timeline';

// All in seconds.
const FALL = 0.36;
const HOP = 0.4;
const PRESS = 0.22;
const JUMP = 0.58;
const LAND = 0.36;
const LEAVE = 0.55;
/** A slice rests in the rack for a moment, even when a slot is free. */
const REST = 0.4;
/** How long the answer to a toast that waited stays up. */
const ANSWER = 0.7;
/** The toast counts as up when its slice is nearly at the top of its jump. */
const RISE = PRESS + JUMP * 0.4;

const MESSAGES: readonly (readonly [text: string, tone: string])[] = [
  ['Profile saved', '#17917f'], ['Invite sent', '#8a3fa6'], ['Upload finished', '#2f6fd0'], ['Link copied', '#d23b5b'],
  ['Comment added', '#17917f'], ['Photo removed', '#d23b5b'], ['Theme changed', '#8a3fa6'], ['Copy exported', '#2f6fd0'],
];
const CONFLICT = ['Edit conflict', '#d98a12'] as const;

export interface SentToast {
  readonly n: number;
  readonly tone: string;
  /** It waits for an answer, so it has no timer. */
  readonly persistent: boolean;
  text: string;
  state: 'queued' | 'entering' | 'visible' | 'leaving';
  /** Its slot, and its place on the page. -1 while it waits. */
  slot: number;
  /** When it went into its slot, or when it started to leave. */
  since: number;
  /** When it came into the rack; null when it went straight into a slot. */
  landedAt: number | null;
  /** When it came up on the page. */
  upAt: number | null;
  /** Its place in the rack. It slides forward when the first one leaves. */
  rackPlace: number;
  /** The seconds of its time that are over. */
  spent: number;
  /** The pointer or the focus is on its card, so its timer stands still. */
  held: boolean;
  answeredAt: number | null;
}

/** How long a slice needs to get into its slot. */
const arrivalOf = (toast: SentToast): number => (toast.landedAt === null ? FALL : HOP);

/**
 * The toaster in the hands of the reader: the same rules as in the story, on a real clock. Three toasts at most, the
 * rest waits in line, each has its own time, and only the first request to remove one counts.
 */
export class ToastQueue {
  private toasts: SentToast[] = [];
  private sent = 0;
  /** The last toast that came up, for the bell and the screen reader. */
  announced: { readonly text: string; readonly at: number } | null = null;

  get all(): readonly SentToast[] {
    return this.toasts;
  }

  send(now: number, persistent = false): void {
    const [text, tone] = persistent ? CONFLICT : MESSAGES[this.sent % MESSAGES.length];
    const toast: SentToast = {
      n: ++this.sent, text, tone, persistent, state: 'queued', slot: -1, since: now,
      landedAt: null, upAt: null, rackPlace: 0, spent: 0, held: false, answeredAt: null,
    };
    this.toasts.push(toast);
    this.fillSlots(now);
    if (toast.state === 'queued') {
      toast.rackPlace = this.queued.length - 1;
      toast.landedAt = now;
    }
  }

  /** The timer and a click may both ask. The second one finds nothing to do. */
  remove(n: number, now: number): boolean {
    const toast = this.toasts.find((candidate) => candidate.n === n);
    if (toast?.state !== 'visible') return false;
    toast.state = 'leaving';
    toast.since = now;
    return true;
  }

  /** The reader answered a toast that waited. It shows the result for a moment and leaves. */
  answer(n: number, text: string, now: number): void {
    const toast = this.toasts.find((candidate) => candidate.n === n);
    if (toast?.state !== 'visible' || toast.answeredAt !== null) return;
    toast.text = text;
    toast.answeredAt = now;
  }

  hold(n: number, held: boolean): void {
    const toast = this.toasts.find((candidate) => candidate.n === n);
    if (toast) toast.held = held;
  }

  /** `seconds` have passed since the last call. */
  tick(now: number, seconds: number): void {
    for (const toast of this.toasts) {
      if (toast.state === 'visible') {
        if (toast.answeredAt !== null) {
          if (now - toast.answeredAt >= ANSWER) this.remove(toast.n, now);
        } else if (!toast.persistent && !toast.held) {
          toast.spent += seconds;
          if (toast.spent >= TOAST_LIFE) this.remove(toast.n, now);
        }
      } else if (toast.state === 'entering' && now - toast.since > arrivalOf(toast) + RISE) {
        toast.state = 'visible';
        toast.upAt = now;
        this.announced = { text: toast.text, at: now };
      }
    }
    this.toasts = this.toasts.filter((toast) => toast.state !== 'leaving' || now - toast.since <= LEAVE);
    this.fillSlots(now);
    this.queued.forEach((toast, place) => {
      toast.rackPlace += (place - toast.rackPlace) * Math.min(1, seconds * 9);
    });
  }

  clear(): void {
    if (!this.sent) return;
    this.toasts = [];
    this.sent = 0;
    this.announced = null;
  }

  /** What the slice of a toast is doing. Without motion a slice is where it belongs at once. */
  phaseOf(toast: SentToast, now: number, still: boolean): Phase | null {
    const passed = now - toast.since;
    switch (toast.state) {
      case 'queued': {
        const landing = (now - (toast.landedAt ?? now)) / LAND;
        return still || landing >= 1 ? { name: 'wait', share: 0 } : { name: 'land', share: Math.max(0, landing) };
      }
      case 'leaving':
        return still ? null : { name: 'leave', share: clamp(passed / LEAVE) };
      default: {
        if (still) return { name: toast.state === 'visible' ? 'up' : 'press', share: 0 };
        const arrival = arrivalOf(toast);
        if (passed < arrival) return { name: toast.landedAt === null ? 'fall' : 'hop', share: passed / arrival };
        if (passed < arrival + PRESS) return { name: 'press', share: (passed - arrival) / PRESS };
        if (passed < arrival + PRESS + JUMP) return { name: 'jump', share: (passed - arrival - PRESS) / JUMP };
        return { name: 'up', share: 0 };
      }
    }
  }

  view(): StoreView {
    const visible = this.toasts.filter((toast) => toast.state === 'visible');
    return {
      visible: Array.from({ length: MAX_VISIBLE }, (_, slot) => visible.find((toast) => toast.slot === slot) ?? null),
      queued: this.queued,
      spoken: null,
    };
  }

  private get queued(): SentToast[] {
    return this.toasts.filter((toast) => toast.state === 'queued');
  }

  private fillSlots(now: number): void {
    for (let slot = 0; slot < MAX_VISIBLE; slot++) {
      if (this.toasts.some((toast) => toast.slot === slot)) continue;
      const next = this.toasts.find((toast) => toast.state === 'queued' && (toast.landedAt === null || now - toast.landedAt > REST));
      if (!next) return;
      next.state = 'entering';
      next.slot = slot;
      next.since = now;
    }
  }
}
