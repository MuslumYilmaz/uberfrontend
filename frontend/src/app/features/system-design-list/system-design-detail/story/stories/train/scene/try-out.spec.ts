import { TryOut } from './try-out';

describe('TryOut', () => {
  const FRAME = 1 / 30;
  let tryOut: TryOut;
  let now: number;

  const view = () => tryOut.view({ time: 12.6, seconds: now, elapsed: FRAME, sway: [0, 0], still: false });
  const wait = (seconds: number, onFrame?: () => void) => {
    for (const end = now + seconds; now < end;) {
      now += FRAME;
      tryOut.tick(now);
      onFrame?.();
    }
  };
  const type = (word: string) => {
    for (const letter of word) {
      tryOut.type(letter, now);
      wait(0.2);
    }
  };
  const rows = () => view().page.rows[0];

  /** The reader does what the words of the scene say, and looks at the page until all the trains are back. */
  const race = () => {
    const seen = new Set<string | undefined>();
    type('ca');
    wait(2);
    type('fe');
    wait(14, () => seen.add(rows()));
    return [...seen];
  };

  beforeEach(() => {
    tryOut = new TryOut();
    now = 0;
  });

  it('sends one train for a word, after the last letter', () => {
    type('cafe');
    expect(tryOut.state.activeGeneration).toBe(0);
    wait(1);
    expect(tryOut.state).toEqual(jasmine.objectContaining({ activeGeneration: 1, acceptedKey: 'cafe·EN' }));
  });

  it('lets train 1 come back after train 2, and turns it away', () => {
    expect(race()).toEqual([undefined, 'Cafe table']);
    expect(tryOut.news(now)).toBe('Results for cafe.');
    expect(view().trains).toEqual([]);
  });

  it('shows the older results at the end when the check is off', () => {
    tryOut.clear(false);
    expect(race()).toEqual([undefined, 'Cafe table', 'Candle']);
    expect(tryOut.news(now)).toBe('A late train replaced the list with results for an older word.');
  });

  it('keeps the page as it was until the parcels of a train are there', () => {
    type('cafe');
    wait(11);
    expect(rows()).toBe('Cafe table');
    tryOut.speak('fr', now);
    expect(view().page).toEqual(jasmine.objectContaining({ status: 'loading', rows: [] }));
    wait(9);
    expect(rows()).toBe('Cafetière');

    tryOut.speak('en', now);
    expect(rows()).toBe('Cafe table');
    expect(tryOut.state.activeGeneration).toBe(2);
  });

  it('takes a word of eight letters at most, and none without a letter', () => {
    tryOut.type(null, now);
    expect(tryOut.state.input).toBe('');
    type('cafecafecafe');
    expect(tryOut.state.input).toBe('cafecafe');
  });

  it('starts again with train 1', () => {
    race();
    tryOut.clear(false);
    expect(tryOut.state).toEqual(jasmine.objectContaining({ activeGeneration: 0, input: '', checks: false }));
    expect(view().trains).toEqual([]);
    wait(3);
    expect(tryOut.state.activeGeneration).toBe(0);
  });
});
