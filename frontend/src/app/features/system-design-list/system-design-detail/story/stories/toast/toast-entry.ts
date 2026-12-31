import type { StoryEntry } from '../../story.model';

const picture = (name: string): string => `assets/images/toast-story/${name}.webp`;

export const TOAST_ENTRY: StoryEntry = {
  heading: 'One toaster runs the whole system',
  copy: 'Ten short scenes show how the parts work together. Try the prompt first: this gives the answer away.',
  wall: '#704378',
  sections: [
    { key: 'R', title: 'Three slots, so three toasts', picture: picture('requirements'), from: 2.86, to: 4.12 },
    { key: 'A', title: 'Four parts, four owners', picture: picture('architecture'), from: 10.14, to: 11.3 },
    { key: 'D', title: 'One goes, the next goes in', picture: picture('data'), from: 5.46, to: 6.45 },
    { key: 'I', title: 'A page only sends a command', picture: picture('interface'), from: 0.66, to: 1.42 },
    { key: 'O', title: 'Timer and click arrive together', picture: picture('optimizations'), from: 6.56, to: 7.5 },
  ],
  load: () => import('./toast-story').then(({ TOAST_STORY }) => TOAST_STORY),
};
