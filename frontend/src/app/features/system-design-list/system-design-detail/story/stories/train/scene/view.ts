import { clamp, mix, smooth } from '../../../engine/math';
import type { LabelId } from './labels';
import { CACHE_SIZE, CachedSearch, SearchLocale, SearchState } from './rules';
import { rowsOf, toneOf } from './shop';
import type { Bay, TowerView } from './station';
import type { Way } from './track';
import type { TrainView } from './train';

/** The page in the window. */
export interface PageView {
  readonly input: string;
  readonly locale: SearchLocale;
  readonly status: SearchState['status'];
  readonly rows: readonly string[];
  readonly tone: string;
  /** How far the rows have flown to their places, and where they come from. */
  readonly share: number;
  readonly from: 'train' | 'shed';
}

/** What the picture shows at one moment. The story and the reader's own trains both end in one of these. */
export interface RailwayView {
  readonly state: SearchState;
  readonly page: PageView;
  readonly trains: readonly TrainView[];
  /** Where the points lead. */
  readonly branch: Way | null;
  readonly tower: TowerView;
  /** The number that the station wants. `flip` goes from 0 to 1 while it changes. */
  readonly board: { readonly number: number; readonly flip: number };
  /** The lamps of the signal. */
  readonly red: number;
  readonly green: number;
  readonly bays: readonly (Bay | null)[];
  /** Results on their way into the shed. */
  readonly copies: readonly { readonly n: number; readonly bay: number; readonly share: number }[];
  /** Smoke without a train. */
  readonly puff: number;
  /** The hand that presses a language on the page. */
  readonly pointer: { readonly locale: SearchLocale; readonly share: number; readonly opacity: number; readonly press: number } | null;
  /** How clear each label is. The others are not there. */
  readonly labels: Partial<Readonly<Record<LabelId, number>>>;
}

/** Rows and parcels fly one after the other. */
export const flownOf = (share: number, i: number): number => clamp(share * 1.5 - i * 0.25);

/** The three parcels of a wagon that brings so many results. `share` is how far they have flown. */
export const parcelsOf = (size: number, share = 0): boolean[] => [0, 1, 2].map((i) => i < size && flownOf(share, i) <= 0);

/** A page waits for the parcels of a train, even when the station has already let it in. */
export function pageOf(state: SearchState, share = 1, from: PageView['from'] = 'train'): PageView {
  const { input, locale, shownKey, cache } = state;
  return {
    input, locale, share, from,
    status: shownKey && from === 'train' && share <= 0 ? 'loading' : state.status,
    rows: shownKey ? rowsOf(shownKey) : [],
    tone: toneOf(cache.find(({ key }) => key === shownKey)?.n ?? 1),
  };
}

/** The places of the shed, in the order of the trains that filled them. */
export function baysOf(cache: readonly CachedSearch[], glowOf: (key: string) => number): (Bay | null)[] {
  const entries = [...cache].sort((a, b) => a.n - b.n).map(({ key, n }): Bay => ({ label: key, n, glow: glowOf(key) }));
  return Array.from({ length: CACHE_SIZE }, (_, i) => entries[i] ?? null);
}

/** A train starts slowly, and it stops slowly. */
export const speedUp = (share: number): number => share * share * (1.6 - 0.6 * share);
export const slowDown = (share: number): number => 1 - (1 - share) ** 1.9;

/** How high a train is that falls onto the track and springs a little, and one that is taken away. */
export const fall = (share: number): number =>
  share < 0.6 ? mix(30, 0, (share / 0.6) ** 2) : 2.2 * Math.sin(((share - 0.6) / 0.4) * Math.PI);
export const rise = (share: number): number => 42 * smooth(share) ** 2;
