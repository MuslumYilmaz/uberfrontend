import type { StoryScene } from '../../story.model';
import type { Choice } from './scene/story-view';

/** The words of the ten scenes. Their times are in `scene/timeline.ts`. */
export const TRAIN_SCENES: readonly StoryScene[] = [
  {
    part: 'The clock',
    title: 'The page types at once, the train waits',
    text: 'Every letter shows up right away, and starts the clock again. The train leaves only when you stop typing.',
    code: 'debounceMs: 300',
  },
  {
    part: 'Train 1',
    title: 'Every search gets a number',
    text: 'The station gives train 1 its number and lets it go. The tunnel is the server: you cannot see how long it takes.',
    code: 'searchFn(key, { signal })',
  },
  {
    part: 'The signal',
    title: 'A new word, a new train',
    text: 'Nobody needs train 1 now, so its signal turns red. That can save work. But train 1 has already passed it.',
    code: 'controller.abort()',
  },
  {
    part: 'The late train',
    title: 'Train 1 comes back anyway',
    text: 'It brings results for “ca”. The box says “cafe”. What do you do with it?',
  },
  {
    part: 'The right train',
    title: 'Number 2 may stop here',
    text: 'Its number and its label are the ones the station wants. The page shows its parcels, and a copy goes into the shed.',
    code: 'if (n === activeGeneration && key === acceptedKey)',
  },
  {
    part: 'The label',
    title: 'Same word, different search',
    text: 'You switch to French. The label in the shed says EN, so it does not fit, and train 3 leaves. No English results stay on the page.',
    code: 'key: query + locale + filters + sort + scope',
  },
  {
    part: 'The shed',
    title: 'Back to English, and no train',
    text: 'These results are still in the shed, with the right label and still fresh. The page has them at once.',
    code: 'cache hit: 0 requests',
  },
  {
    part: 'Two bad days',
    title: 'Empty is not the same as missing',
    text: 'An empty train is an answer: nothing was found. A train that never comes is an error. Offer a retry, and keep the word in the box.',
    outcomes: [
      { code: 'train 4, empty', result: 'no-results', shown: [9.62, 9.68] },
      { code: 'train 5, missing', result: 'error', shown: [10.24, 10.3] },
    ],
  },
  {
    part: 'The parts',
    title: 'Five parts, five owners',
    text: 'This is the answer you give in the interview.',
    owners: [
      { part: 'Search box', job: 'Shows every letter at once.' },
      { part: 'Search controller', job: 'Runs the clock, gives numbers, checks them.' },
      { part: 'Cache', job: 'Keeps results under the full label.' },
      { part: 'Search function', job: 'Asks the server, and can be stopped.' },
      { part: 'Results list', job: 'Shows one clear state at a time.' },
    ],
  },
  {
    part: 'Your turn',
    title: 'Send some trains',
    text: 'Type “ca”, wait for the train, then add “fe”. Train\u00a01 is slow. Now switch the check off and do it again.',
  },
];

/** Scene 4 asks the reader, and scene 10 gives them the railway. */
export const QUESTION_SCENE = 4;
export const TRY_OUT_SCENE = 10;

/** What the reader can do with train 1, and what it leads to. */
export const CHOICES: readonly { readonly choice: Choice; readonly button: string; readonly text: string }[] = [
  { choice: 'in', button: 'Let it in', text: 'Now “cafe” shows candles and cameras. The user sees the answer to an older question.' },
  { choice: 'away', button: 'Send it away', text: 'Right. It has number 1 and the station wants 2, so it never reaches the page or the shed.' },
];
