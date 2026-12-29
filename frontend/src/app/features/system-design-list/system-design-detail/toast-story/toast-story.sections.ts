/** A section of the written answer, by its RADIO key. */
export type StorySectionKey = 'R' | 'A' | 'D' | 'I' | 'O';

export interface StorySection {
  /** The title of the scene that shows this section. */
  readonly title: string;
  readonly picture: string;
  /** The story plays this part by itself, in the time of `scene/timeline.ts`. */
  readonly from: number;
  readonly to: number;
}

const picture = (name: string): string => `assets/images/toast-story/${name}.webp`;

export const STORY_SECTIONS: Readonly<Record<StorySectionKey, StorySection>> = {
  R: { title: 'Three slots, so three toasts', picture: picture('requirements'), from: 2.86, to: 4.12 },
  A: { title: 'Four parts, four owners', picture: picture('architecture'), from: 10.14, to: 11.3 },
  D: { title: 'One goes, the next goes in', picture: picture('data'), from: 5.46, to: 6.45 },
  I: { title: 'A page only sends a command', picture: picture('interface'), from: 0.66, to: 1.42 },
  O: { title: 'Timer and click arrive together', picture: picture('optimizations'), from: 6.56, to: 7.5 },
};

export const hasStoryScene = (key: string): key is StorySectionKey => Object.hasOwn(STORY_SECTIONS, key);
