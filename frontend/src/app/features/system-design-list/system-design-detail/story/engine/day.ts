/**
 * Every story is one day, from 0 to STORY_END. Its time is a place on the scroll bar, not seconds: every movement starts
 * and ends at such a place, so scrolling back plays it backwards.
 */
export const STORY_END = 12.6;
/** From here on the picture belongs to the reader… */
export const TRY_OUT_START = 11.95;
/** …and from here on the reader can use it. */
export const HANDS_ON = 12.12;

/** The words are light on a dark picture. */
export const isNight = (time: number): boolean => time > 6.56 && time < 11.86;

/** Whether a face has its eyes closed, by a running clock in seconds. */
export const blinks = (seconds: number): boolean => seconds % 4.3 < 0.14;
