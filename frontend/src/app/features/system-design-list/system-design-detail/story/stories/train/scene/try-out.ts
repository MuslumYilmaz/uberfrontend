import { Ease, clamp, mix } from '../../../engine/math';
import type { Moment } from '../../../story.model';
import { MIN_LENGTH, START, SearchAction, SearchLocale, SearchState, keyOf, reduce } from './rules';
import { rowsOf, toneOf } from './shop';
import type { Mood } from './station';
import { glanceOf } from './story-view';
import { AT_PLATFORM, AT_POINTS, AT_SIDING_END, HIDDEN, OUT_END } from './track';
import type { TrainView } from './train';
import { PageView, RailwayView, baysOf, fall, pageOf, parcelsOf, rise, slowDown, speedUp } from './view';

// All in seconds. The clock is slower than on a real page, so the reader can see it.
const QUIET = 0.9;
const DROP = 0.34;
const LEAVE = 0.45;
const ENTER = 1.5;
/** An engine that has not passed the signal yet can still be stopped. */
const PASSED = 1;
const COME = 1.3;
/** Between two trains that come out of the tunnel. The results of the first one can be read before the next one brings more. */
const GAP = 2.4;
const TO_PLATFORM = 1.25;
const TO_SIDING = 1.2;
const UNLOAD = 0.55;
const LIFT = 0.45;
/** The first train is the slow one. */
const serverTime = (n: number): number => (n === 1 ? 4.6 : 1.2);

const LONGEST_WORD = 8;

interface SentTrain {
  readonly n: number;
  readonly key: string;
  readonly size: number;
  readonly sentAt: number;
  stopped: boolean;
  /** The moments when it leaves the tunnel, passes the points, stands still again and is taken away. */
  outAt: number | null;
  decidedAt: number | null;
  endAt: number | null;
  liftAt: number | null;
  /** What the station said at the points. */
  kept: boolean;
}

/** The railway in the hands of the reader. The rule of the story decides, only the times come from a real clock. */
export class TryOut {
  state: SearchState = START;
  private trains: SentTrain[] = [];
  /** When the reader has stopped typing for long enough. */
  private quietAt: number | null = null;
  private lastOutAt = 0;
  private redAt = -Infinity;
  private numberAt = -Infinity;
  /** The results start to fly to the page. */
  private shownAt = -Infinity;
  private shownFrom: PageView['from'] = 'train';
  /** While they are on their way, the page shows what it had before. */
  private before: SearchState = START;

  clear(checks = true): void {
    if (this.state === START && checks) return;
    Object.assign(this, new TryOut());
    this.state = { ...START, checks };
  }

  /** `letter` goes to the end of the word; null takes the last one away. */
  type(letter: string | null, now: number): void {
    const { input } = this.state;
    const text = letter === null ? input.slice(0, -1) : (input + letter).slice(0, LONGEST_WORD);
    if (text === input) return;
    this.act({ type: 'type', text }, now);
    const { locale, acceptedKey } = this.state;
    this.quietAt = text.length >= MIN_LENGTH && keyOf(text, locale) !== acceptedKey ? now + QUIET : null;
  }

  speak(locale: SearchLocale, now: number): void {
    if (locale === this.state.locale) return;
    this.quietAt = null;
    this.act({ type: 'locale', locale }, now);
  }

  tick(now: number): void {
    if (this.quietAt !== null && now >= this.quietAt) {
      this.quietAt = null;
      this.act({ type: 'quiet' }, now);
    }
    for (const train of this.trains) if (train.liftAt === null) this.move(train, now);
    this.trains = this.trains.filter(({ liftAt }) => liftAt === null || now < liftAt + LIFT);
  }

  view(moment: Moment): RailwayView {
    const { seconds: now, still } = moment;
    const { state, quietAt } = this;
    const share = still ? Number(now >= this.shownAt) : clamp((now - this.shownAt) / UNLOAD);
    const landed = state.shownKey !== null && share >= 1;
    const deciding = this.trains.find(({ decidedAt, endAt }) => decidedAt !== null && now < endAt! + 0.2);
    const wait = quietAt === null ? null : clamp((quietAt - now) / QUIET);
    const glow = this.shownFrom === 'shed' ? clamp(1.6 - (now - this.shownAt)) : 0;
    return {
      state,
      page: this.page(now, share),
      trains: this.trains.map((train) => this.trainAt(train, now, still)).filter((train) => train !== null),
      branch: deciding ? (deciding.kept ? 'platform' : 'away') : null,
      tower: { wait, mood: this.mood(glanceOf(moment), landed, now, wait !== null, deciding?.kept), squash: 0 },
      board: { number: state.activeGeneration, flip: still ? 0 : clamp((now - this.numberAt) / 0.3) },
      red: clamp((this.redAt + 1.2 - now) / 0.4),
      green: now > this.redAt + 1.2 && this.trains.some(({ sentAt }) => now > sentAt + LEAVE && now < sentAt + ENTER) ? 1 : 0,
      // The copy lies in the shed when the page has its rows.
      bays: baysOf(state.cache.filter(({ key }) => key !== state.shownKey || landed || this.shownFrom === 'shed'), (key) => (key === state.shownKey ? glow : 0)),
      copies: [],
      puff: 0,
      pointer: null,
      labels: { away: deciding && !deciding.kept ? clamp((now - deciding.decidedAt!) * 4) * clamp((deciding.endAt! + 0.2 - now) * 4) : 0 },
    };
  }

  /** For readers who cannot see the trains: what the search did last. */
  news(now: number): string {
    const { state: { status, shownKey, acceptedKey, activeGeneration } } = this;
    if (status === 'loading') return `Train ${activeGeneration} is on its way.`;
    if (!shownKey) return '';
    if (now < this.shownAt) return 'A train is coming in.';
    if (shownKey !== acceptedKey) return 'A late train replaced the list with results for an older word.';
    return `${status === 'success' ? 'Results' : 'No results'} for ${shownKey.split('·')[0]}.`;
  }

  private act(action: SearchAction, now: number): void {
    const before = this.state;
    const state = this.state = reduce(before, action);
    if (state.activeGeneration > before.activeGeneration) this.send(now);
    if (state.shownKey !== before.shownKey) {
      this.shownAt = now;
      this.shownFrom = 'shed';
    }
    for (const train of this.trains) {
      if (train.stopped || !state.running.find(({ n }) => n === train.n)?.stopped) continue;
      train.stopped = true;
      this.redAt = now;
      if (now - train.sentAt < PASSED) train.liftAt = now;
    }
  }

  private send(now: number): void {
    const { n, key } = this.state.running[this.state.running.length - 1];
    this.numberAt = now;
    // The platform must be free.
    for (const train of this.trains) if (train.endAt !== null) train.liftAt ??= now;
    this.trains.push({
      n, key, size: rowsOf(key).length, sentAt: now, stopped: false, outAt: null, decidedAt: null, endAt: null, liftAt: null, kept: false,
    });
  }

  private move(train: SentTrain, now: number): void {
    // Train 1 lets a newer one out first, so the reader always sees it come late.
    const waits = train.n === 1 && this.trains.some(({ n, outAt, liftAt }) => n > 1 && outAt === null && liftAt === null);
    if (train.outAt === null && !waits && now >= train.sentAt + ENTER + serverTime(train.n)) {
      this.lastOutAt = train.outAt = Math.max(now, this.lastOutAt + GAP);
    }
    if (train.outAt !== null && train.decidedAt === null && now >= train.outAt + COME) this.decide(train, now);
    if (train.endAt !== null && now >= train.endAt + (train.kept ? UNLOAD + 0.5 : 0.3)) train.liftAt = now;
  }

  private decide(train: SentTrain, now: number): void {
    const before = this.state;
    this.act({ type: 'reply', n: train.n, size: train.size }, now);
    train.kept = this.state.cache !== before.cache;
    train.decidedAt = now;
    train.endAt = now + (train.kept ? TO_PLATFORM : TO_SIDING);
    if (!train.kept) return;
    this.before = before;
    this.shownAt = train.endAt;
    this.shownFrom = 'train';
  }

  private page(now: number, share: number): PageView {
    const { state, before } = this;
    if (now >= this.shownAt || !state.shownKey) return pageOf(state, share, this.shownFrom);
    return { ...pageOf(before), input: state.input, locale: state.locale };
  }

  private mood(glance: Mood, landed: boolean, now: number, waiting: boolean, kept: boolean | undefined): Mood {
    const { status, shownKey, acceptedKey } = this.state;
    if (landed && shownKey !== acceptedKey) return { ...glance, lookX: 0.4, lookY: 1, mouth: 'round' };
    if (kept === false) return { ...glance, lookX: -1, lookY: 0.2, mouth: 'flat' };
    if (landed && status === 'success' && now - this.shownAt < 1.6) return { eyes: 'joy', mouth: 'open' };
    return waiting ? { ...glance, lookX: 0.4, lookY: 1, mouth: 'flat' } : glance;
  }

  private trainAt(sent: SentTrain, now: number, still: boolean): TrainView | null {
    const { n, key, size, sentAt, outAt, decidedAt, endAt, liftAt, kept } = sent;
    // Readers who asked for less motion see where a train is, not how it gets there.
    const glide = (share: number, ease: Ease) => (still ? Math.floor(share) : ease(share));
    const train = {
      n, word: key, tone: toneOf(n), parcels: parcelsOf(size), way: 'platform', steam: 0.7, lift: liftAt === null ? 0 : glide(clamp((now - liftAt) / LIFT), rise),
    } as const;
    if (outAt === null) {
      if (now >= sentAt + ENTER) return null;
      const share = clamp(((liftAt ?? now) - sentAt - LEAVE) / (ENTER - LEAVE));
      const fallen = still ? 0 : fall(clamp((now - sentAt) / DROP));
      return { ...train, parcels: parcelsOf(0), s: mix(AT_PLATFORM, OUT_END, glide(share, speedUp)), lift: Math.max(train.lift, fallen) };
    }
    if (now < outAt) return null;
    if (decidedAt === null || endAt === null) return { ...train, s: mix(HIDDEN, AT_POINTS, glide(clamp((now - outAt) / COME), (share) => share)) };
    const share = glide(clamp((now - decidedAt) / (endAt - decidedAt)), slowDown);
    if (!kept) return { ...train, way: 'away', s: mix(AT_POINTS, AT_SIDING_END, share) };
    const flown = this.shownAt === endAt ? clamp((now - endAt) / UNLOAD) : 0;
    return { ...train, parcels: parcelsOf(size, flown), s: mix(AT_POINTS, AT_PLATFORM, share) };
  }
}
