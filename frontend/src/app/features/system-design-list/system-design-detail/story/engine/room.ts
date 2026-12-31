import { Camera } from './camera';
import { CameraShot, DISTANCE, PictureFrame, cameraPlace } from './shots';

/** The wall with the window. The story happens in front of it, around 0. */
export const WALL_Z = -12;

/** In the units of the room. */
export interface WindowRect {
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
  readonly top: number;
}

/** A phone on its side is lower than this. */
const LOW = 440;
/** A phone in the hand is lower than this while the bars of its browser are there. */
const SHORT = 640;

/** The words stand under the picture, for phones and tablets. */
export const isSlim = (width: number, height: number): boolean => width / height < 1.12 || (width < 900 && height >= LOW);
/** There is little height, so words and cards are small. */
export const isShort = (width: number, height: number): boolean => height < (isSlim(width, height) ? SHORT : LOW);

/** Pixels for one unit on the wall. */
export const wallScale = (scale: number): number => (scale * DISTANCE) / (DISTANCE - WALL_Z);

/** The size of the window in pixels. */
export const sizeOnWall = (window: WindowRect, scale: number) => ({
  width: (window.right - window.left) * scale,
  height: (window.top - window.bottom) * scale,
  scale,
});

/** The way of the sun in the view, for a way of so many pixels on the screen. */
export const spanOf = (pixels: number, width: number, height: number): number => pixels / Math.max(width / 1600, height / 900);

/** The camera looks higher until the top of the window is in the picture. */
export function liftToWindow(shot: CameraShot, room: PictureFrame & { readonly window: WindowRect }): CameraShot {
  const camera = new Camera();
  let y = shot.y;
  for (let step = 0; step < 14; step++) {
    camera.look(cameraPlace({ ...shot, y }, room));
    const top = room.window.top + 0.8;
    const highest = Math.min(
      camera.project([room.window.left, top, WALL_Z])[1],
      camera.project([room.window.right, top, WALL_Z])[1],
    );
    if (highest > 8) break;
    y += 0.5;
  }
  return { ...shot, y };
}
