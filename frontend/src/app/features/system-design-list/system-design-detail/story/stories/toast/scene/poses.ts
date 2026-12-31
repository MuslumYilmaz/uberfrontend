import { Rgb } from '../../../engine/colors';
import { Vec3, clamp, mix, progress, smooth } from '../../../engine/math';
import { DECK_Y, slotX } from './sizes';
import { Phase } from './timeline';

/** One slice of bread at one moment. */
export interface Slice {
  readonly n: number;
  readonly tone: Rgb;
  readonly slot: number;
  readonly persistent: boolean;
  readonly phase: Phase;
  /** The middle of its lower edge. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Turned forwards and sideways, in radians. */
  readonly tilt?: number;
  readonly roll?: number;
  readonly scale?: number;
  /** 0 is bread, 1 is toast. */
  readonly toasted: number;
  /** In the air: drawn in front of the toaster, not inside a slot. */
  readonly free?: boolean;
  readonly inRack?: boolean;
  /** How far it has fallen into crumbs. */
  readonly crumbs?: number;
}

type Pose = Omit<Slice, 'n' | 'tone' | 'slot' | 'persistent' | 'phase'>;

/** A finished slice looks out of its slot; one that is being toasted sits deep in it. */
export const SLICE_UP = DECK_Y - 3;
const SLICE_DOWN = DECK_Y - 7.45;
/** Bread falls from above the picture. */
const SKY_Y = 50;

/** The place of a slice in the rack; 0 is the one that goes next. */
export const rackPlace = (rack: Vec3, place: number): Vec3 => [rack[0] - place * 0.5, 1, rack[2] + 1.3 - place * 1.55];

/** `share` above 0 and below 1, highest in the middle. */
const arc = (share: number): number => 4 * share * (1 - share);

export function poseOf({ name, share }: Phase, slot: number, rack: Vec3, waiting = 0): Pose {
  const x = slotX(slot);
  switch (name) {
    case 'fall': {
      const y = mix(SKY_Y, SLICE_UP, share * share);
      return { x, y, z: 0, roll: 0.3 * (1 - share), toasted: 0, free: y > DECK_Y };
    }
    case 'press':
      return { x, y: mix(SLICE_UP, SLICE_DOWN, smooth(clamp(share * 2.6))), z: 0, toasted: clamp((share - 0.3) / 0.7) };
    case 'jump':
      return {
        x, y: mix(SLICE_DOWN, SLICE_UP, share) + arc(share) * 15.5, z: 0,
        tilt: -2 * Math.PI * smooth(progress(share, 0.16, 0.86)), toasted: 1, free: share > 0.14 && share < 0.88,
      };
    case 'land': {
      const [left, bottom, depth] = rackPlace(rack, waiting);
      return {
        x: left, y: mix(SKY_Y, bottom, share * share), z: depth,
        roll: 0.25 * (1 - share), tilt: -0.1 * share, toasted: 0, free: true,
      };
    }
    case 'wait': {
      const [left, bottom, depth] = rackPlace(rack, waiting);
      return { x: left, y: bottom, z: depth, tilt: -0.1, toasted: 0, inRack: true };
    }
    case 'hop': {
      const [left, bottom, depth] = rackPlace(rack, 0);
      const moved = smooth(share);
      return {
        x: mix(left, x, moved), y: mix(bottom, SLICE_UP, moved) + arc(share) * 11, z: mix(depth, 0, moved),
        tilt: -0.1 * (1 - share), roll: -2 * Math.PI * smooth(progress(share, 0.1, 0.8)), toasted: 0, free: share < 0.93,
      };
    }
    case 'shift':
      return {
        x: mix(slotX(1), slotX(2), smooth(share)), y: SLICE_UP + arc(share) * 6, z: 0,
        roll: 0.2 * Math.sin(share * Math.PI), toasted: 1, free: share > 0.2 && share < 0.82,
      };
    case 'leave':
      return {
        x, y: SLICE_UP + 10 * Math.sin(share * Math.PI * 0.6), z: 0, roll: 1.1 * share, tilt: -2.2 * share,
        scale: 1 - smooth(progress(share, 0.3, 0.95)), toasted: 1, free: share > 0.16, crumbs: share,
      };
    case 'away':
      return { x, y: SLICE_UP, z: 0, scale: Math.max(0.01, 1 - share), toasted: 1 };
    // The parts of the toaster stand apart, with the deck lifted off.
    case 'part':
      return { x, y: SLICE_UP + 5 * share, z: 0, scale: progress(share, 0.25 + slot * 0.1, 0.7 + slot * 0.1) || 0.01, toasted: 1 };
    default:
      return { x, y: SLICE_UP, z: 0, toasted: 1 };
  }
}
