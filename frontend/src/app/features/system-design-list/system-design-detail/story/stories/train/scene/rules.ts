/**
 * The rule that the written answer explains, as one pure function. The story plays a list of timed actions through it,
 * and in the last scene the same function gets the reader's own ones.
 */

/** Shorter words do not start a search. */
export const MIN_LENGTH = 2;
/** The shed has this many places. The one that was not used for the longest time goes first. */
export const CACHE_SIZE = 3;

export type SearchLocale = 'en' | 'fr';

export interface CachedSearch {
  readonly key: string;
  /** The train that brought the results, and how many there are. */
  readonly n: number;
  readonly size: number;
}

export interface SearchState {
  readonly input: string;
  readonly locale: SearchLocale;
  /** The key of the search that the page wants now. */
  readonly acceptedKey: string | null;
  readonly activeGeneration: number;
  readonly status: 'idle' | 'loading' | 'success' | 'no-results' | 'error';
  /** The key of the results on the page. */
  readonly shownKey: string | null;
  /** The last one was used last. */
  readonly cache: readonly CachedSearch[];
  /** Trains on their way. */
  readonly running: readonly { readonly n: number; readonly key: string; readonly stopped: boolean }[];
  /** Without the check every train that comes back may publish. The reader can switch it off. */
  readonly checks: boolean;
}

export type SearchAction =
  | { readonly type: 'type'; readonly text: string }
  /** The reader stopped typing for long enough. */
  | { readonly type: 'quiet' }
  | { readonly type: 'locale'; readonly locale: SearchLocale }
  | { readonly type: 'reply'; readonly n: number; readonly size: number; readonly failed?: boolean };

export const START: SearchState = {
  input: '', locale: 'en', acceptedKey: null, activeGeneration: 0, status: 'idle', shownKey: null, cache: [], running: [], checks: true,
};

export const keyOf = (input: string, locale: SearchLocale): string => `${input}·${locale.toUpperCase()}`;

const stopAll = ({ running }: SearchState): SearchState['running'] => running.map((train) => ({ ...train, stopped: true }));

function accept(state: SearchState): SearchState {
  const key = keyOf(state.input, state.locale);
  if (state.input.length < MIN_LENGTH || key === state.acceptedKey) return state;
  const running = stopAll(state);
  const cached = state.cache.find((entry) => entry.key === key);
  if (cached) {
    return {
      ...state, running, acceptedKey: key, shownKey: key, status: cached.size ? 'success' : 'no-results',
      cache: [...state.cache.filter((entry) => entry !== cached), cached],
    };
  }
  const n = state.activeGeneration + 1;
  return {
    ...state, acceptedKey: key, activeGeneration: n, status: 'loading', shownKey: null,
    running: [...running, { n, key, stopped: false }],
  };
}

export function reduce(state: SearchState, action: SearchAction): SearchState {
  switch (action.type) {
    case 'type': {
      const next = { ...state, input: action.text };
      if (action.text.length >= MIN_LENGTH) return next;
      // An empty box never keeps the results of an older search.
      return { ...next, acceptedKey: null, shownKey: null, status: 'idle', running: stopAll(state) };
    }
    case 'quiet':
      return accept(state);
    case 'locale':
      // A choice on the page is clear at once, so it does not wait for the clock.
      return accept({ ...state, locale: action.locale });
    case 'reply': {
      const train = state.running.find(({ n }) => n === action.n);
      if (!train) return state;
      const next = { ...state, running: state.running.filter((other) => other !== train) };
      const wanted = train.n === state.activeGeneration && train.key === state.acceptedKey;
      if (state.checks && !wanted) return next;
      if (action.failed) return { ...next, status: 'error', shownKey: null };
      const { key, n } = train;
      return {
        ...next, shownKey: key, status: action.size ? 'success' : 'no-results',
        cache: [...state.cache.filter((entry) => entry.key !== key), { key, n, size: action.size }].slice(-CACHE_SIZE),
      };
    }
  }
}

export type TimedAction = SearchAction & { readonly at: number };

/** The state at every moment of a list of timed actions. Going back in time needs no work of its own. */
export function replay(script: readonly TimedAction[]): (time: number) => SearchState {
  let last = START;
  const states = script.map((action) => ({ at: action.at, state: (last = reduce(last, action)) })).reverse();
  return (time) => states.find(({ at }) => time >= at)?.state ?? START;
}
