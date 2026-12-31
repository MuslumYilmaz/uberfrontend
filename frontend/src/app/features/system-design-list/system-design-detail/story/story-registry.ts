import { TOAST_ENTRY } from './stories/toast/toast-entry';
import { TRAIN_ENTRY } from './stories/train/train-entry';
import type { StoryEntry } from './story.model';

/** The guides with an animated story, by the id of their question. */
export const STORIES: Readonly<Record<string, StoryEntry>> = {
  'notification-toast-system': TOAST_ENTRY,
  'realtime-search-debounce-cache': TRAIN_ENTRY,
};

export const storyOf = (questionId: string): StoryEntry | null =>
  Object.hasOwn(STORIES, questionId) ? STORIES[questionId] : null;
