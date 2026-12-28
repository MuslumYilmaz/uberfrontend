export interface StoryScene {
  /** The part of the toaster that the scene is about. */
  readonly part: string;
  readonly title: string;
  readonly text: string;
  readonly code?: string;
}

/** The words of the ten scenes. Their times are in `scene/timeline.ts`. */
export const STORY_SCENES: readonly StoryScene[] = [
  {
    part: 'The cord',
    title: 'A page only sends a command',
    text: 'It does not draw the toast and it does not start a timer. It asks, then carries on with its own work.',
    code: `toast.success('Profile saved')`,
  },
  {
    part: 'The toaster',
    title: 'One store makes every toast',
    text: 'Pages, menus and background services all plug into it. Nobody brings a second toaster.',
  },
  {
    part: 'The slots',
    title: 'Three slots, so three toasts',
    text: 'Two more messages fill the free slots. The fourth slice waits in the rack. It is not lost.',
    code: 'maxVisible: 3',
  },
  {
    part: 'The dial',
    title: 'The clock starts when a toast pops up',
    text: 'Every toast gets five seconds of its own. Slice 4 is still in the rack, so it loses no time.',
  },
  {
    part: 'The free slot',
    title: 'One goes, the next goes in',
    text: 'Toast 1 ran out of time. The store moves slice 4 into the empty slot, and its clock starts now.',
  },
  {
    part: 'Two requests',
    title: 'Timer and click arrive together',
    text: 'Both ask the store to remove toast 2. The first one wins. The second finds nothing to do.',
  },
  {
    part: 'Keep warm',
    title: 'Some toasts wait for you',
    text: 'An edit conflict needs an answer, so it has no timer. It stays up until you press Review or Undo.',
    code: `lifetime: { kind: 'persistent' }`,
  },
  {
    part: 'The bell',
    title: 'One ding per toast',
    text: 'A screen reader says each message once, even when a toast moves or is drawn again.',
  },
  {
    part: 'The parts',
    title: 'Four parts, four owners',
    text: 'This is the answer you give in the interview.',
  },
  {
    part: 'Your turn',
    title: 'Press the lever',
    text: 'Send four toasts quickly and watch the fourth one wait. Close a card early to free its slot.',
  },
];

/** Scene 6: two requests for the same toast. */
export const RACE_LINES = [
  { code: `remove('2', 'timeout')`, result: 'removed' },
  { code: `remove('2', 'dismiss')`, result: 'no change' },
] as const;

/** Scene 7, and what its two buttons do. */
export const ANSWERED_TEXT = 'You acted, so the store could remove it. No timer was involved.';
export const ANSWERS = { review: 'Conflict resolved', undo: 'Edit undone' } as const;

/** Scene 9. */
export const PART_OWNERS = [
  { part: 'Toast store', job: 'Decides who is up and who waits.' },
  { part: 'Lifecycle coordinator', job: 'Starts each clock and cleans up once.' },
  { part: 'Toast viewport', job: 'Draws three toasts and owns no timers.' },
  { part: 'Announcer', job: 'Speaks each toast one time.' },
] as const;
