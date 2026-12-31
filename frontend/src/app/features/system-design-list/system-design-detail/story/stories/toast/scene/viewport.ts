import { Brush } from '../../../engine/brush';
import { hex } from '../../../engine/colors';
import { Vec3, mix, progress, smooth } from '../../../engine/math';
import { Plane, oval, roundRect } from '../../../engine/shapes';
import { STORY_TOASTS } from './timeline';

const SIDE = hex('#8d86b8');
const PAPER = '#fffdf6';
const CARD = '#fffdf8';
const TEXT = '#cfc3da';
const BUTTONS = ['#ff6f61', '#ffc145', '#43c088'];

/** The viewport among the parts of the toaster: a small browser window with three toasts, above the deck. */
export function drawViewport(brush: Brush, apart: number): void {
  const { ctx, camera } = brush;
  const size = smooth(progress(apart, 0.3, 1));
  if (apart <= 0 || size < 0.03) return;
  const bottom = mix(4, 30.5, size);
  const at = (z: number): Plane => (x, y): Vec3 => [x * size, bottom + (y + 6.5) * size, z];
  const front = at(-4);
  brush.shape(roundRect(at(-5.2), -11, -6.5, 11, 6.5, 1), brush.tint(SIDE, 0, 0.3, 0.8));
  brush.shape(roundRect(front, -11, -6.5, 11, 6.5, 1), PAPER);

  const sky = ctx.createLinearGradient(0, camera.project(front(0, 4.2))[1], 0, camera.project(front(0, -5.8))[1]);
  sky.addColorStop(0, '#6fb7ec');
  sky.addColorStop(1, '#ffe3ae');
  brush.shape(roundRect(front, -10.3, -5.8, 10.3, 4.2, 0.6), sky);
  BUTTONS.forEach((color, i) => brush.shape(oval(front, -9.6 + i * 1.3, 5.35, 0.4, 0.4, 12), color));
  STORY_TOASTS.slice(0, 3).forEach((toast, i) => {
    const y = 2.7 - i * 2.9;
    brush.shape(roundRect(front, 0.4, y - 1.15, 9.4, y + 1.15, 0.6), CARD);
    brush.shape(roundRect(front, 1, y - 0.7, 2.4, y + 0.7, 0.4), toast.tone);
    brush.shape(roundRect(front, 3, y - 0.3, 7.4 - i * 0.5, y + 0.3, 0.28), TEXT);
  });
}
