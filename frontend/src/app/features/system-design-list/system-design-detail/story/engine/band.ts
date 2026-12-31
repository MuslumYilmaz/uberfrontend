import { Camera } from './camera';
import { clamp } from './math';
import { WALL_Z, WindowRect, wallScale } from './room';
import { CameraFrame, PictureFrame, cameraPlace } from './shots';

/** Between the window and the edges of the small scene, in pixels. */
const EDGE = 14;

export interface BandLayout extends PictureFrame {
  readonly window: WindowRect;
  /** Half the width that is left for the picture. */
  readonly half: number;
}

/** The small scene in the guide: how large its picture is, and its window. In a wide one the words stand on the wall to the left. */
export function layoutSmallScene(width: number, height: number, shot: CameraFrame): BandLayout {
  const wordsWidth = width > 620 ? clamp(width * 0.41, 300, 480) : 0;
  const half = (width - wordsWidth) / 2;
  const scale = Math.min(height / 41, half / 27);
  const [centerX, centerY] = [wordsWidth + half, height * 0.53];
  const wall = wallScale(scale);

  // The window is as large as the angle of the camera allows.
  const reach = Math.min(37, (half - EDGE) / wall);
  const window = { left: -reach, right: reach, bottom: 3, top: 13 + (centerY - EDGE) / wall };
  const camera = new Camera();
  camera.look(cameraPlace(shot, { scale, centerX, centerY }));
  const onScreen = (x: number, y: number) => camera.project([x, y, WALL_Z]);
  for (let n = 0; n < 80 && onScreen(window.right + 1, 20)[0] > width - EDGE; n++) window.right -= 0.4;
  for (let n = 0; n < 80 && window.left > -46 && onScreen(window.left - 1, 20)[0] > wordsWidth + EDGE; n++) window.left -= 0.4;
  for (let n = 0; n < 80 && onScreen(window.left, 20)[0] < wordsWidth + EDGE; n++) window.left += 0.4;
  const top = () => Math.min(onScreen(window.left, window.top + 1)[1], onScreen(window.right, window.top + 1)[1]);
  for (let n = 0; n < 80 && top() < EDGE; n++) window.top -= 0.3;
  return { scale, centerX, centerY, window, half };
}
