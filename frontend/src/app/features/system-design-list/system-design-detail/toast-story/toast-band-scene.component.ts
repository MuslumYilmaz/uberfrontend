import {
  ChangeDetectionStrategy, Component, DestroyRef, NgZone, afterNextRender, effect, inject, input, signal, viewChild,
} from '@angular/core';
import { FrameLoop } from './scene/frame-loop';
import { SceneLayout, layoutBand } from './scene/layout';
import { Keyframes, Point, keyframe, linear } from './scene/math';
import { ToastScene } from './scene/scene';
import { Sway } from './scene/sway';
import { ToastStageComponent, storyCards } from './toast-stage.component';

/** Seconds since the scene started, and the moment of the story that it shows: one command, one toast. */
const FIRST_TOAST: Keyframes = [[0, 1], [0.9, 1.5], [1.1, 1.86], [1.46, 2.06], [1.76, 2.2], [2.4, 2.62], [2.7, 2.72]];
const LAST_MOMENT = FIRST_TOAST[FIRST_TOAST.length - 1][1];
/** The share of the scene that must be on the screen before it plays. */
const IN_VIEW = 0.55;

/** The small scene in the guide. It plays once; after that it is only drawn again when the toaster blinks or looks around. */
@Component({
  selector: 'app-toast-band-scene',
  imports: [ToastStageComponent],
  template: '<app-toast-stage class="stage" band aria-hidden="true" [cards]="cards" />',
  styleUrl: './toast-band-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastBandSceneComponent {
  /** The full story lies over the page. */
  readonly paused = input(false);

  protected readonly cards = storyCards(null).slice(0, 1);
  private readonly stage = viewChild.required(ToastStageComponent);
  private readonly inView = signal(false);

  private readonly loop = new FrameLoop((seconds, elapsed) => this.frame(seconds, elapsed));
  private layout: SceneLayout | null = null;
  private scene: ToastScene | null = null;
  private sway: Sway | null = null;
  private calm: MediaQueryList | null = null;
  private startedAt: number | null = null;
  private drawn = '';

  constructor() {
    const destroyRef = inject(DestroyRef);
    const zone = inject(NgZone);

    // This runs outside the Angular zone, and so does everything that it starts.
    afterNextRender(() => {
      const { host } = this.stage();
      this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
      const sway = this.sway = new Sway(host, () => this.layout?.centerX ?? 0);
      this.fit();
      const resize = new ResizeObserver(() => this.fit());
      resize.observe(host);
      const view = new IntersectionObserver((entries) => this.inView.set(entries[entries.length - 1].isIntersecting), { threshold: IN_VIEW });
      view.observe(host);
      destroyRef.onDestroy(() => {
        this.loop.stop();
        sway.destroy();
        resize.disconnect();
        view.disconnect();
      });
    });

    effect(() => {
      const play = this.inView() && !this.paused();
      zone.runOutsideAngular(() => (play ? this.loop.start() : this.loop.stop()));
    });
  }

  private fit(): void {
    const stage = this.stage();
    const { clientWidth: width, clientHeight: height } = stage.host;
    if (!width || !height || (width === this.layout?.width && height === this.layout.height)) return;
    this.layout = layoutBand(width, height);
    this.scene = stage.createScene(this.layout);
    this.drawn = '';
    this.loop.draw();
    stage.host.classList.add('on');
  }

  private frame(seconds: number, elapsed: number): void {
    const { scene, sway } = this;
    if (!scene || !sway) return;
    const still = this.calm?.matches === true;
    // The first picture is drawn before the loop runs. It does not start the clock.
    if (this.loop.running) this.startedAt ??= seconds;
    const time = still ? LAST_MOMENT : keyframe(seconds - (this.startedAt ?? seconds), FIRST_TOAST, linear);
    if (!still) sway.step(elapsed);
    const turned: Point = still ? [0, 0] : sway.value;
    const blinks = !still && seconds % 4.3 < 0.14;
    const moment = [time, turned[0].toFixed(3), turned[1].toFixed(3), blinks].join();
    if (moment === this.drawn) return;
    this.drawn = moment;
    scene.draw({ time, seconds, sway: turned, still }, null);
  }
}
