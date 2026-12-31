import type { StoryEntry } from '../../story.model';

const picture = (name: string): string => `assets/images/train-story/${name}.webp`;

export const TRAIN_ENTRY: StoryEntry = {
  heading: 'One search, one numbered train',
  copy: 'Ten short scenes show why an old answer must not reach the page. Try the prompt first: this gives the answer away.',
  wall: '#704378',
  sections: [
    { key: 'R', title: 'The page types at once, the train waits', picture: picture('requirements'), from: 0.66, to: 1.5 },
    { key: 'A', title: 'Five parts, five owners', picture: picture('architecture'), from: 10.5, to: 11.2 },
    { key: 'D', title: 'Same word, different search', picture: picture('data'), from: 6.6, to: 7.8 },
    { key: 'I', title: 'A new word, a new train', picture: picture('interface'), from: 2.86, to: 3.9 },
    { key: 'O', title: 'Train 1 comes back anyway', picture: picture('optimizations'), from: 4.3, to: 4.9 },
  ],
  load: () => import('./train-story').then(({ TRAIN_STORY }) => TRAIN_STORY),
};
