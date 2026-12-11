import { approachTitles, checkNames } from './check-names.util';

describe('check-names.util', () => {
  it('reads it() and test() names from a Jest-style tests string, escaped quotes included', () => {
    const tests = [
      "describe('throttle', () => {",
      "  it('executes immediately and ignores rapid calls', () => {});",
      '  test("passes arguments correctly", () => {});',
      '  it(`calls fn with the this value of the call`, () => {});',
      "  it('keeps the interviewer\\'s wording', () => {});",
      "  const limit = 3; // it('is only a comment when not a call",
      '});',
    ].join('\n');
    expect(checkNames({ tests })).toEqual([
      'executes immediately and ignores rapid calls',
      'passes arguments correctly',
      'calls fn with the this value of the call',
      "keeps the interviewer's wording",
    ]);
  });

  it('prefers a framework task\'s step names and skips blank ones', () => {
    expect(checkNames({ tests: "it('ignored', () => {})", frameworkTests: [{ name: ' Renders three tabs ' }, { name: '' }, null] }))
      .toEqual(['Renders three tabs']);
  });

  it('returns nothing for a task without checks', () => {
    expect(checkNames(null)).toEqual([]);
    expect(checkNames({})).toEqual([]);
    expect(checkNames({ tests: '', frameworkTests: [] })).toEqual([]);
  });

  it('drops the "Approach N:" numbering from solution approach titles', () => {
    expect(approachTitles({
      solutionBlock: {
        approaches: [
          { title: 'Approach 1: Timestamp-based throttle (simple and effective)' },
          { title: 'approach 2 : Timer-based throttle (cooldown flag)' },
          { title: '' },
          { title: 'Recursive walk' },
          { title: 'Using `new Set()` directly (compact form)' },
        ],
      },
    })).toEqual([
      'Timestamp-based throttle (simple and effective)',
      'Timer-based throttle (cooldown flag)',
      'Recursive walk',
      'Using new Set() directly (compact form)',
    ]);
    expect(approachTitles(undefined)).toEqual([]);
    expect(approachTitles({ solutionBlock: {} })).toEqual([]);
  });
});
