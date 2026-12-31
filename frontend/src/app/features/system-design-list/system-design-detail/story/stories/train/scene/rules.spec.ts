import { CACHE_SIZE, SearchAction, SearchState, START, keyOf, reduce } from './rules';

describe('the rule of the search', () => {
  const after = (actions: readonly SearchAction[], from: SearchState = START) => actions.reduce(reduce, from);
  const search = (text: string): SearchAction[] => [{ type: 'type', text }, { type: 'quiet' }];
  const reply = (n: number, size = 3): SearchAction => ({ type: 'reply', n, size });

  /** Train 2 is back with the results for “cafe”. Train 1 is still out. */
  const twoSearches = [...search('ca'), ...search('cafe'), reply(2)];

  it('never lets a late answer reach the page or the cache', () => {
    const before = after(twoSearches);
    const { running, ...state } = after([reply(1)], before);
    expect(state).toEqual(jasmine.objectContaining({ status: 'success', shownKey: 'cafe·EN', cache: before.cache }));
    expect(running).toEqual([]);
  });

  it('shows the older results when nobody checks the number', () => {
    const state = after([...twoSearches, reply(1)], { ...START, checks: false });
    expect(state.shownKey).toBe('ca·EN');
    expect(state.acceptedKey).toBe('cafe·EN');
  });

  it('keeps results under the word and the language, and needs no request to show them again', () => {
    const french = after([{ type: 'locale', locale: 'fr' }], after(twoSearches));
    expect(french).toEqual(jasmine.objectContaining({ status: 'loading', shownKey: null, activeGeneration: 3 }));

    const english = after([reply(3), { type: 'locale', locale: 'en' }], french);
    expect(english).toEqual(jasmine.objectContaining({ status: 'success', shownKey: 'cafe·EN', activeGeneration: 3 }));
  });

  it('stops the search when the word gets too short, and takes the old results away', () => {
    const state = after([...search('ca'), { type: 'type', text: 'c' }, reply(1)]);
    expect(state).toEqual(jasmine.objectContaining({ status: 'idle', shownKey: null, cache: [] }));
    expect(after(search('ca'), state).activeGeneration).toBe(2);
  });

  it('tells an empty answer from one that never came, and keeps only the empty one', () => {
    const empty = after([...search('cafex'), reply(1, 0)]);
    expect(empty.status).toBe('no-results');
    expect(empty.cache.length).toBe(1);

    const failed = after([...search('cafex'), { type: 'reply', n: 1, size: 0, failed: true }]);
    expect(failed).toEqual(jasmine.objectContaining({ status: 'error', input: 'cafex', cache: [] }));
  });

  it('drops the results that were not used for the longest time', () => {
    const words = ['ca', 'caf', 'cafe'];
    const full = after(words.flatMap((word, i) => [...search(word), reply(i + 1)]));
    const state = after([...search('ca'), ...search('cap'), reply(4)], full);
    expect(state.cache.length).toBe(CACHE_SIZE);
    expect(state.cache.map(({ key }) => key)).toEqual(['cafe', 'ca', 'cap'].map((word) => keyOf(word, 'en')));
  });
});
