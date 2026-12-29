import { Point, clamp } from './math';

/** The camera follows the mouse a little, and slowly. Fingers and pens scroll, so they do not move it. */
export class Sway {
  private aim: Point = [0, 0];
  private current: Point = [0, 0];

  /** `centerX` is the middle of the picture inside `stage`, in pixels. */
  constructor(private readonly stage: HTMLElement, private readonly centerX: () => number) {
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
  }

  /** From -1 to 1, to the right and down. */
  get value(): Point {
    return this.current;
  }

  step(seconds: number): void {
    const share = Math.min(1, seconds * 5);
    const [[x, y], [toX, toY]] = [this.current, this.aim];
    this.current = [x + (toX - x) * share, y + (toY - y) * share];
  }

  destroy(): void {
    window.removeEventListener('pointermove', this.onPointerMove);
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return;
    const { left, top, height } = this.stage.getBoundingClientRect();
    this.aim = [
      clamp(((event.clientX - left - this.centerX()) / window.innerWidth) * 2, -1, 1),
      clamp(((event.clientY - top - height / 2) / window.innerHeight) * 2, -1, 1),
    ];
  };
}
