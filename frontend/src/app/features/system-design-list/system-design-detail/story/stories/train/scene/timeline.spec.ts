import { CHOICES, QUESTION_SCENE, TRAIN_SCENES, TRY_OUT_SCENE } from '../train-words';
import { START } from './rules';
import { storyView } from './story-view';
import {
  COPIES, QUESTION_END, QUESTION_START, SCENE_STILLS, SCENE_TIMES, SCRIPT, SLIM_SHOTS, TRIPS, WIDE_SHOTS, stateAt,
} from './timeline';

describe('the time of the train story', () => {
  const moment = (time: number) => ({ time, seconds: 0, elapsed: 0, sway: [0, 0], still: true }) as const;
  const at = (scene: number) => stateAt(SCENE_STILLS[scene]);

  it('has a place for the camera at the start and in every scene', () => {
    expect(WIDE_SHOTS.length).toBe(TRAIN_SCENES.length + 1);
    expect(SLIM_SHOTS.length).toBe(TRAIN_SCENES.length + 1);
  });

  it('shows on the page what the words of the scene say', () => {
    expect(at(1)).toEqual(jasmine.objectContaining({ input: 'ca', activeGeneration: 0 }));
    expect(at(2)).toEqual(jasmine.objectContaining({ status: 'loading', activeGeneration: 1 }));
    expect(at(3)).toEqual(jasmine.objectContaining({ input: 'cafe', activeGeneration: 2, status: 'loading' }));
    expect(at(5)).toEqual(jasmine.objectContaining({ shownKey: 'cafe·EN', activeGeneration: 2 }));
    expect(at(6)).toEqual(jasmine.objectContaining({ shownKey: 'cafe·FR', activeGeneration: 3 }));
    expect(at(7)).toEqual(jasmine.objectContaining({ shownKey: 'cafe·EN', activeGeneration: 3 }));
    expect(at(8)).toEqual(jasmine.objectContaining({ input: 'cap', status: 'error' }));
    expect(at(10)).toEqual({ ...START, activeGeneration: 5, cache: at(9).cache });
  });

  it('sends a train for every search that the page starts, with the same number and at the same moment', () => {
    for (const { n, at: numbered, word, back } of TRIPS) {
      expect(stateAt(numbered)).toEqual(jasmine.objectContaining({ activeGeneration: n, acceptedKey: word }));
      expect(stateAt(numbered - 0.01).activeGeneration).toBe(n - 1);
      const reply = SCRIPT.find((action) => action.type === 'reply' && action.n === n)!;
      if (back) expect(reply.at).withContext(`train ${n}`).toBeGreaterThanOrEqual((back.away ?? back.come)[back.away ? 0 : 1] - 0.03);
    }
    expect(COPIES.map(({ key }) => key)).toEqual(stateAt(8).cache.map(({ key }) => key).sort());
  });

  it('asks about train 1 while the words of that scene are up', () => {
    const [from, to] = SCENE_TIMES[QUESTION_SCENE - 1];
    expect(from).toBeGreaterThanOrEqual(QUESTION_START);
    expect(QUESTION_END).toBeLessThan(to);
    expect(SCENE_TIMES.length).toBe(TRY_OUT_SCENE);
  });

  it('shows what each answer to the question leads to, and mends the page with train 2', () => {
    const page = (choice: 'in' | 'away', time: number) => storyView(moment(time), { choice, since: Infinity }).page;
    const { rows: wrong } = page('in', 4.9);
    expect(wrong).toEqual(['Candle', 'Camera', 'Carpet']);
    expect(CHOICES.find(({ choice }) => choice === 'in')!.text).toContain('candles and cameras');
    expect(page('away', 4.9)).toEqual(jasmine.objectContaining({ status: 'loading', rows: [] }));

    for (const { choice } of CHOICES) expect(page(choice, 6.5).rows[0]).toBe('Cafe table');
  });
});
