import type { Story } from '../story.model';

/** The scene at one moment, from 1; 0 is the start. */
export function sceneAt(time: number, { sceneTimes }: Pick<Story, 'sceneTimes'>): number {
  return time < sceneTimes[0][0] ? 0 : sceneTimes.findIndex(([, to]) => time < to) + 1;
}

/** The still picture for a place on the scroll bar, for readers who asked for less motion. */
export function stillAt(time: number, { sceneTimes, sceneStills }: Pick<Story, 'sceneTimes' | 'sceneStills'>): number {
  const next = sceneTimes.findIndex(([from]) => time < from - 0.02);
  return sceneStills[next < 0 ? sceneStills.length - 1 : next];
}
