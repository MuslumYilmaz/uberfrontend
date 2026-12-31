import {
  ChangeDetectionStrategy, Component, DestroyRef, NgZone, afterNextRender, effect, inject, input, signal, viewChild,
} from '@angular/core';
import { blinks } from '../engine/day';
import { FrameLoop } from '../engine/frame-loop';
import { Point, keyframe, linear } from '../engine/math';
import { Sway } from '../engine/sway';
import type { Story } from '../story.model';
import { StoryFrameComponent } from './story-frame.component';

/** The share of the scene that must be on the screen before it plays. */
const IN_VIEW = 0.55;

/** The small scene in the guide. It plays once; after that it is only drawn again when a face blinks or looks around. */
@Component({
  selector: 'app-story-band-scene',
  imports: [StoryFrameComponent],
  template: '<app-story-frame class="stage" band aria-hidden="true" [story]="story()" />',
  styleUrl: './story-band-scene.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoryBandSceneComponent {
  readonly story = input.required<Story>();
  /** The full story lies over the page. */
  readonly paused = input(false);

  private readonly frame = viewChild.required(StoryFrameComponent);
  private readonly inView = signal(false);

  private readonly loop = new FrameLoop((seconds, elapsed) => this.draw(seconds, elapsed));
  private size = '';
  private centerX = 0;
  private sway: Sway | null = null;
  private calm: MediaQueryList | null = null;
  private startedAt: number | null = null;
  private drawn = '';

  constructor() {
    const destroyRef = inject(DestroyRef);
    const zone = inject(NgZone);

    // This runs outside the Angular zone, and so does everything that it starts.
    afterNextRender(() => {
      const { host } = this.frame();
      this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
      const sway = this.sway = new Sway(host, () => this.centerX);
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
    const { host, stage } = this.frame();
    const { clientWidth: width, clientHeight: height } = host;
    const size = `${width}x${height}`;
    if (!width || !height || size === this.size) return;
    this.size = size;
    this.centerX = stage.fit(width, height, null).centerX;
    this.drawn = '';
    this.loop.draw();
    host.classList.add('on');
  }

  private draw(seconds: number, elapsed: number): void {
    const { sway } = this;
    if (!this.size || !sway) return;
    const { bandPlay } = this.story();
    const still = this.calm?.matches === true;
    // The first picture is drawn before the loop runs. It does not start the clock.
    if (this.loop.running) this.startedAt ??= seconds;
    const time = still ? bandPlay[bandPlay.length - 1][1] : keyframe(seconds - (this.startedAt ?? seconds), bandPlay, linear);
    if (!still) sway.step(elapsed);
    const turned: Point = still ? [0, 0] : sway.value;
    const moment = [time, turned[0].toFixed(3), turned[1].toFixed(3), !still && blinks(seconds)].join();
    if (moment === this.drawn) return;
    this.drawn = moment;
    this.frame().stage.draw({ time, seconds, elapsed, sway: turned, still });
  }
}
