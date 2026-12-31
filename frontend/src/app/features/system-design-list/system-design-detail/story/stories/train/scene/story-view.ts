import { blinks } from '../../../engine/day';
import { clamp, mix, progress, smooth } from '../../../engine/math';
import type { Moment } from '../../../story.model';
import { rowsOf, toneOf } from './shop';
import type { Mood } from './station';
import {
  COPIES, FROM_SHED, PUFF, QUESTION_END, QUESTION_START, TRIPS, Trip, stateAt, waitAt,
} from './timeline';
import { AT_PLATFORM, AT_POINTS, AT_SIDING_END, HIDDEN, OUT_END } from './track';
import type { TrainView } from './train';
import { PageView, RailwayView, baysOf, fall, pageOf, parcelsOf, rise, slowDown, speedUp } from './view';

/** What the reader does with train 1 in scene 4. */
export type Choice = 'in' | 'away';
export interface Answer {
  readonly choice: Choice;
  /** Seconds since the reader chose. */
  readonly since: number;
}

/** In seconds: a train that was let in rolls to the platform, and then its parcels fly. */
const ROLL_IN = 1.7;
const landed = ({ since }: Answer): number => clamp((since - ROLL_IN) / 0.6);

/** Up at both ends of a span, with a short way there. */
const during = (time: number, from: number, to: number, fade = 0.05): number =>
  progress(time, from, from + fade) * (1 - progress(time, to - fade, to));

const within = (time: number, from: number, to: number): boolean => time > from && time < to;

/** The mood of the station while it does not look around by itself. */
export const glanceOf = ({ sway, seconds }: Moment): Mood =>
  ({ lookX: sway[0] * 1.3, lookY: sway[1] * -1.1, open: blinks(seconds) ? 0.1 : 1 });

function trainAt(trip: Trip, time: number, answer: Answer | null): TrainView | null {
  const { n, word, size, at, drop, go, back } = trip;
  if (drop && time < drop[0]) return null;
  const known = time >= at;
  const train = { n: known ? n : null, word: known ? word : '', tone: toneOf(n), parcels: parcelsOf(0), way: 'platform', lift: 0 } as const;
  if (time <= go[1]) {
    const share = progress(time, ...go);
    return {
      ...train, s: mix(AT_PLATFORM, OUT_END, speedUp(share)), lift: drop ? fall(progress(time, ...drop)) : 0, steam: share > 0 ? 1 : 0.25,
    };
  }
  if (!back || time < back.come[0]) return null;
  if (back.away) return lateTrain({ ...train, parcels: parcelsOf(size), s: AT_POINTS, steam: 0.7 }, back.come, back.away, back.lift, time, answer);
  const gone = progress(time, ...back.lift);
  const share = progress(time, ...back.come);
  return gone >= 1 ? null : {
    ...train, s: mix(HIDDEN, AT_PLATFORM, slowDown(share)), lift: rise(gone), steam: 0.8 * (1 - share),
    parcels: parcelsOf(size, back.unload ? progress(time, ...back.unload) : 0),
  };
}

/** Train 1 waits at the points until the reader has decided, or scrolls on. */
function lateTrain(
  train: TrainView, come: Trip['go'], away: Trip['go'], lift: Trip['go'], time: number, answer: Answer | null,
): TrainView | null {
  if (!answer && time < away[0]) return { ...train, way: 'away', s: mix(HIDDEN, AT_POINTS, slowDown(progress(time, ...come))) };
  if (answer?.choice === 'in') {
    const gone = progress(time, 5.52, 5.7);
    return gone >= 1 ? null : {
      ...train, s: mix(AT_POINTS, AT_PLATFORM, smooth(clamp(answer.since / ROLL_IN))), lift: rise(gone), parcels: parcelsOf(3, landed(answer)),
    };
  }
  const since = answer?.since ?? 0;
  const gone = Math.max(progress(time, ...lift), clamp((since - 1.7) / 0.5));
  const share = Math.max(progress(time, ...away), clamp(since / 1.3));
  return gone >= 1 ? null : { ...train, way: 'away', s: mix(AT_POINTS, AT_SIDING_END, smooth(share)), lift: rise(gone) };
}

/** What the station thinks of all this. */
function moodAt(time: number, glance: Mood, answer: Answer | null): Mood {
  const is = (from: number, to: number) => within(time, from, to);
  const look = (lookX: number, lookY: number, mouth: Mood['mouth'] = 'smile'): Mood => ({ lookX, lookY, mouth, open: glance.open });
  if (is(1.64, 1.8) || is(3.42, 3.56)) return { eyes: 'squeeze', mouth: 'round' };
  if (is(0.9, 1.64) || is(2.9, 3.42)) return look(0.4, 1, 'flat');
  if (is(1.8, 2.84)) return look(1, -0.6, 'open');
  if (is(3.5, 4.3)) return look(1, -0.4);
  if (is(QUESTION_START, 5.5)) {
    if (answer?.choice === 'in') return look(0.4, 1, 'round');
    return answer || time > QUESTION_END ? look(-1, 0.3, 'flat') : look(-1, 0.1, 'round');
  }
  if (is(5.9, 6.5) || is(8.3, 8.8) || is(10.7, 11.6)) return { eyes: 'joy', mouth: 'open' };
  if (is(6.8, 7.3)) return look(0.6, 0.9, 'round');
  if (is(8.1, 8.3)) return look(1, 0);
  if (is(9.3, 9.75)) return look(0.6, -0.8, 'flat');
  if (is(9.92, 10.5)) return look(1, 0.6, time > 10.2 ? 'round' : 'flat');
  return glance;
}

function pageAt(time: number, answer: Answer | null): PageView {
  const state = stateAt(time);
  if (answer?.choice === 'in' && answer.since > ROLL_IN) {
    return { ...pageOf(state), status: 'success', rows: rowsOf('ca·EN'), tone: toneOf(1), share: landed(answer) };
  }
  if (time >= 8.2 && time < 8.9) return pageOf(state, progress(time, ...FROM_SHED), 'shed');
  const unload = TRIPS.find(({ word }) => word === state.shownKey)?.back?.unload;
  return pageOf(state, unload ? progress(time, ...unload) : 1);
}

function branchAt(time: number, answer: Answer | null): RailwayView['branch'] {
  if (time > QUESTION_START && time < 5.6 && (answer || time > 5.1)) return answer?.choice === 'in' ? 'platform' : 'away';
  return within(time, 5.62, 6.5) || within(time, 7.2, 7.8) || within(time, 9.26, 9.7) ? 'platform' : null;
}

/** The moments when the number of the station changes. */
const NEW_NUMBERS = TRIPS.map(({ at }) => at);

/** The story at one moment. `answer` is the reader's, in scene 4. */
export function storyView(moment: Moment, answer: Answer | null): RailwayView {
  const { time } = moment;
  const state = stateAt(time);
  // What the reader did to the page stays until train 2 brings the right results.
  const given = time >= QUESTION_START && time < 6.16 ? answer : null;
  const wait = waitAt(time);
  const fits = during(time, 8.2, 8.84, 0.06);
  const parts = during(time, 10.74, 11.6, 0.12);
  const turnedAway = given?.choice === 'away'
    ? during(given.since, 0.5, 3, 0.35) * (1 - progress(time, 5.4, 5.5))
    : given ? 0 : during(time, 5.32, 5.62);
  return {
    state,
    page: pageAt(time, given),
    trains: TRIPS.map((trip) => trainAt(trip, time, given)).filter((train) => train !== null),
    branch: branchAt(time, given),
    tower: {
      wait,
      mood: moodAt(time, glanceOf(moment), given),
      squash: during(time, 1.64, 1.82) + during(time, 3.42, 3.58),
    },
    board: {
      number: state.activeGeneration,
      flip: Math.max(0, ...NEW_NUMBERS.map((at) => (time < at + 0.12 ? progress(time, at, at + 0.12) : 0))),
    },
    red: during(time, 3.46, 3.76, 0.04),
    green: Math.max(
      during(time, 1.74, 2.5), during(time, 3.78, 4.26), during(time, 6.94, 7.16), during(time, 9.04, 9.24), during(time, 9.92, 10.12),
    ),
    bays: baysOf(
      state.cache.filter(({ key }) => time >= (COPIES.find((copy) => copy.key === key)?.span[1] ?? 0)),
      (key) => (key === 'cafe·EN' ? fits : 0),
    ),
    copies: COPIES.filter(({ span }) => time > span[0] && time < span[1]).map(({ n, bay, span }) => ({ n, bay, share: progress(time, ...span) })),
    puff: progress(time, ...PUFF),
    pointer: time < 7.6
      ? { locale: 'fr', share: smooth(progress(time, 6.68, 6.86)), opacity: during(time, 6.66, 7.2), press: during(time, 6.87, 6.96, 0.02) }
      : { locale: 'en', share: smooth(progress(time, 7.98, 8.15)), opacity: during(time, 7.96, 8.6), press: during(time, 8.16, 8.25, 0.02) },
    labels: {
      wait: wait !== null && time < 8 ? 1 : 0,
      server: during(time, 2.36, 2.86),
      abort: during(time, 3.48, 4.2),
      late: given ? 0 : during(time, 4.82, 5.24),
      away: turnedAway,
      copy: during(time, 6.36, 6.56, 0.03),
      misfit: during(time, 6.92, 7.3, 0.06),
      fit: fits,
      missing: during(time, 10.22, 10.56),
      box: parts, controller: parts, cache: parts, search: parts, list: parts,
    },
  };
}

/** The small scene in the guide: one search and its train, and no words that follow them. */
export function bandView(moment: Moment): RailwayView {
  const train = trainAt(TRIPS[1], moment.time, null);
  return { ...storyView(moment, null), trains: train ? [train] : [], pointer: null, labels: {} };
}
