/** The toaster stands on the shelf at 0, 0, 0. All sizes are in the units of the room. */
export const TOASTER_WIDTH = 28;
export const TOASTER_DEPTH = 11;
export const TOASTER_BOTTOM = 1.3;
export const TOASTER_HEIGHT = 11.4;
export const TOASTER_TOP = TOASTER_BOTTOM + TOASTER_HEIGHT;
/** The metal plate with the slots, a bit above the shell. */
export const DECK_Y = TOASTER_TOP + 0.34;
export const SLOT_WIDTH = 7.3;
export const SLOT_DEPTH = 2.1;

/** The middle of a slot; 0 is the left one. */
export const slotX = (slot: number): number => (slot - 1) * 7.95;

/** The wall with the window. */
export const WALL_Z = -12;
