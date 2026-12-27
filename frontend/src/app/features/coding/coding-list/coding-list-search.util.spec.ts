import { SearchableTask, buildSearchIndex, searchRank } from './coding-list-search.util';

describe('coding list search', () => {
  const task = (overrides: Partial<SearchableTask>): SearchableTask => ({ title: '', tags: [], description: '', ...overrides });
  const rank = (overrides: Partial<SearchableTask>, search: string) => searchRank(buildSearchIndex(task(overrides)), search);

  it('matches the words of a title in any order and with any punctuation', () => {
    expect(rank({ title: 'Implement Promise.all' }, 'promise all')).toBe(0);
    expect(rank({ title: 'Implement Promise.all' }, 'Promise.all')).toBe(0);
    expect(rank({ title: 'Tic-Tac-Toe (Component State + Winner Detection)' }, 'tic tac toe')).toBe(0);
    expect(rank({ title: 'Center a Div When Its Size Is Unknown' }, 'div center')).toBe(0);
    expect(rank({ title: 'What breaks if you don\u2019t declare emits?' }, "don't declare")).toBe(0);
  });

  it('puts the text as typed in a tag or the description before words found in different places', () => {
    const typed = { title: 'Sleep', description: 'Shows how the event loop runs timers.' };
    const spread = { title: 'Connect Four', tags: ['events'], description: 'Walk the board in a loop.' };
    expect(rank(typed, 'event loop')).toBe(1);
    expect(rank({ title: 'Once', tags: ['closure'] }, 'closure')).toBe(1);
    expect(rank(spread, 'event loop')).toBe(2);
    expect(rank({ title: 'Flatten One Level', tags: ['arrays'] }, 'flatten array')).toBe(2);
    expect(rank({ title: 'Debounce Function', also: 'javascript js' }, 'js debounce')).toBe(2);
  });

  it('asks for every word, and a word only matches from its start', () => {
    expect(rank({ title: 'Flatten One Level', tags: ['arrays'] }, 'flatten tree')).toBe(-1);
    expect(rank({ title: 'Flatten One Level', tags: ['arrays'] }, 'flatten ray')).toBe(-1);
    expect(rank({ title: 'No Such Luck', description: 'A question.' }, '__no_such_question__')).toBe(-1);
  });

  it('takes a single letter as a word of its own, unless it is the start of one still being typed', () => {
    const linear = { title: 'Two Sum', description: 'Solve it in O(n) time.' };
    const names = { title: 'Order the Names', description: 'Highest first.' };
    expect(rank(linear, 'O(n)')).toBe(1);
    expect(rank(linear, 'n sum')).toBe(2);
    expect(rank(names, 'O(n)')).toBe(-1);
    expect(rank(names, 'o names')).toBe(-1);
    expect(rank({ title: 'Connect Four' }, 'C++')).toBe(-1);
    expect(rank({ title: 'Connect Four' }, 'four c')).toBe(0);
  });

  it('keeps matching signs as typed, and an empty search matches every task', () => {
    expect(rank({ title: 'Equality', description: 'Compare with === here.' }, '===')).toBe(1);
    expect(rank({ title: 'Equality', description: 'Compare values.' }, '===')).toBe(-1);
    expect(rank({ title: 'Equality' }, '  ')).toBe(0);
  });
});
