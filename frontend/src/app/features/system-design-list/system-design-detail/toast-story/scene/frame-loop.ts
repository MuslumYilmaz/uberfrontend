import { clamp } from './math';

/** Calls `frame` before every repaint while it runs. Start it outside the Angular zone. */
export class FrameLoop {
  private request = 0;
  private last = 0;

  /** `seconds` is a running clock, `elapsed` the time since the last call: never more than a slow frame takes. */
  constructor(private readonly frame: (seconds: number, elapsed: number) => void) {}

  get running(): boolean {
    return this.request !== 0;
  }

  start(): void {
    if (this.running) return;
    this.last = performance.now();
    this.request = requestAnimationFrame(this.step);
  }

  stop(): void {
    cancelAnimationFrame(this.request);
    this.request = 0;
  }

  /** Draws at once, for a new size or a jump. */
  draw(now = performance.now()): void {
    const elapsed = clamp((now - this.last) / 1000, 0, 0.05);
    this.last = now;
    this.frame(now / 1000, elapsed);
  }

  private readonly step = (now: number): void => {
    this.request = requestAnimationFrame(this.step);
    this.draw(now);
  };
}
