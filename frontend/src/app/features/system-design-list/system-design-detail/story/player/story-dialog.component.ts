import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal,
  viewChild, viewChildren,
} from '@angular/core';
import { HANDS_ON, STORY_END, isNight } from '../engine/day';
import { FrameLoop } from '../engine/frame-loop';
import { Keyframes, clamp, keyframe, mix, progress, smooth } from '../engine/math';
import { isShort, isSlim } from '../engine/room';
import { Sway } from '../engine/sway';
import type { Story } from '../story.model';
import { sceneAt, stillAt } from './story-clock';
import { StoryFrameComponent } from './story-frame.component';
import { StoryTemplateDirective } from './story-template.directive';

/** The height of the picture is this much of the story's time. */
const SCROLL_SHARE = 0.78;
const SLIM_SCROLL_SHARE = 0.85;
/** The pace of a scene that plays by itself, in story time per second, and the wait before it starts. */
const TOUR_PACE = 0.32;
const TOUR_DELAY = 0.42;

const GROW_MS = 520;
const SHRINK_MS = 340;

/** The page behind the story does not scroll, and does not grow into the place of its scroll bar either. */
function lockPage(): () => void {
  const { style } = document.body;
  const { overflow, paddingRight } = style;
  const scrollBar = window.innerWidth - document.documentElement.clientWidth;
  style.overflow = 'hidden';
  if (scrollBar > 0) style.paddingRight = `${scrollBar}px`;
  return () => Object.assign(style, { overflow, paddingRight });
}

/**
 * The story over the whole screen. The scroll bar is its clock, and in its last scene the reader takes over.
 *
 * Its Close button is projected, because `faButton` needs `@angular/common`. With that in this chunk, the bundler splits
 * a file that every page of the site loads first.
 */
@Component({
  selector: 'app-story-dialog',
  imports: [StoryFrameComponent, StoryTemplateDirective],
  templateUrl: './story-dialog.component.html',
  styleUrl: './story-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoryDialogComponent {
  readonly story = input.required<Story>();
  readonly title = input.required<string>();
  /** What its last button says. */
  readonly nextStep = input.required<string>();
  /** The moment it opens at. */
  readonly from = input.required<number>();
  /** It plays by itself up to this moment, until the reader takes over. */
  readonly to = input<number>();
  /** It grows out of this picture, and shrinks back into it. */
  readonly picture = input.required<HTMLElement>();

  readonly shown = output<void>();
  /** The reader wants to close it. It stays until `hide` is called. */
  readonly leave = output<void>();
  readonly readAnswer = output<void>();

  /** Where the story is, and the last scene that the reader saw. */
  time = 0;
  furthestScene = 0;

  protected readonly scenes = computed(() => this.story().scenes);
  protected readonly sceneNumber = signal(0);
  protected readonly tryOut = signal(false);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly line = viewChild.required<ElementRef<HTMLElement>>('line');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly frame = viewChild.required(StoryFrameComponent);
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly captions = viewChildren<ElementRef<HTMLElement>>('caption');
  private readonly results = viewChildren<ElementRef<HTMLElement>>('result');
  private readonly resultTimes = computed(() => this.scenes().flatMap(({ outcomes = [] }) => outcomes.map(({ shown }) => shown)));

  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly loop = new FrameLoop((seconds, elapsed) => this.draw(seconds, elapsed));
  private width = 0;
  private height = 0;
  /** The height of the words over the story, when they stand under the picture. */
  private panel: Keyframes | undefined;
  private sway: Sway | null = null;
  /** The pixels to scroll for one step of the story's time. */
  private pace = 1;
  private tour: { readonly from: number; readonly to: number; readonly startsAt: number } | null = null;
  private hiding = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // This runs outside the Angular zone, and so does everything that it starts.
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      const { host } = this.frame();
      const sway = this.sway = new Sway(host, () => host.clientWidth / 2);
      const resize = new ResizeObserver(() => this.fit());
      const releasePage = lockPage();
      destroyRef.onDestroy(() => {
        this.loop.stop();
        sway.destroy();
        resize.disconnect();
        releasePage();
      });
      for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        dialog.addEventListener(type, () => (this.tour = null), { passive: true });
      }

      dialog.showModal();
      dialog.focus({ preventScroll: true });
      this.time = this.from();
      this.fit();
      resize.observe(host);
      this.startTour();
      this.loop.start();
      if (!this.calm.matches) this.grow('normal').finished.then((animation) => animation.cancel(), () => undefined);
      this.shown.emit();
    });
  }

  /** Takes the story off the screen. */
  async hide(animated: boolean): Promise<void> {
    this.hiding = true;
    this.loop.stop();
    const dialog = this.dialog().nativeElement;
    if (animated && dialog.open && !this.calm.matches) await this.grow('reverse').finished.catch(() => undefined);
    dialog.close();
  }

  /** Escape, and Back on Android. */
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.leave.emit();
  }

  /** The browser may close the dialog without asking, for a second Escape in a row. */
  protected onClose(): void {
    if (!this.hiding) this.leave.emit();
  }

  protected scrollToScene(scene: number): void {
    this.dialog().nativeElement.scrollTo({
      top: this.story().sceneStills[scene] * this.pace,
      behavior: this.calm.matches ? 'auto' : 'smooth',
    });
  }

  protected textOf(scene: number): string {
    const reply = this.frame().stage.reply();
    return reply?.scene === scene ? reply.text : this.scenes()[scene - 1].text;
  }

  /** Sizes everything for the screen. The story stays at its moment. */
  private fit(): void {
    const { host, stage } = this.frame();
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height || (width === this.width && height === this.height)) return;
    const slim = isSlim(width, height);
    host.classList.toggle('slim', slim);
    host.classList.toggle('short', isShort(width, height));
    this.width = width;
    this.height = height;
    this.panel = stage.fit(width, height, {
      hero: this.hero().nativeElement.offsetHeight,
      captions: this.captions().map(({ nativeElement }) => nativeElement.offsetHeight),
    }).panel;
    this.pace = height * (slim ? SLIM_SCROLL_SHARE : SCROLL_SHARE);
    this.track().nativeElement.style.height = `${STORY_END * this.pace + height}px`;
    this.dialog().nativeElement.scrollTop = this.time * this.pace;
    this.loop.draw();
  }

  private startTour(): void {
    const [from, to] = [this.from(), this.to()];
    if (to === undefined) return;
    if (this.calm.matches) this.dialog().nativeElement.scrollTop = to * this.pace;
    else this.tour = { from, to, startsAt: performance.now() / 1000 + TOUR_DELAY };
  }

  private draw(seconds: number, elapsed: number): void {
    const { sway } = this;
    if (!this.width || !sway) return;
    const still = this.calm.matches;
    this.followScroll(seconds, elapsed, still);
    const { time } = this;

    if (!still) sway.step(elapsed);
    this.frame().stage.draw({ time, seconds, elapsed, sway: still ? [0, 0] : sway.value, still });
    this.showWords(time);

    const number = sceneAt(time, this.story());
    this.sceneNumber.set(number);
    this.furthestScene = Math.max(this.furthestScene, number);
    this.tryOut.set(time >= HANDS_ON);
    this.line().nativeElement.style.transform = `scaleX(${(time / STORY_END).toFixed(4)})`;
    // A button may go away while it has the focus. Without it the keys would no longer scroll the story.
    if (document.activeElement === document.body) this.dialog().nativeElement.focus({ preventScroll: true });
  }

  private followScroll(seconds: number, elapsed: number, still: boolean): void {
    const dialog = this.dialog().nativeElement;
    if (this.tour) {
      const { from, to, startsAt } = this.tour;
      const share = clamp((seconds - startsAt) * TOUR_PACE / (to - from));
      dialog.scrollTop = mix(from, to, share) * this.pace;
      if (share >= 1) this.tour = null;
    }
    const aim = clamp(dialog.scrollTop / this.pace, 0, STORY_END);
    if (still) {
      this.time = stillAt(aim, this.story());
      return;
    }
    // The picture follows the scroll bar softly, so the steps of a mouse wheel do not show.
    this.time += (aim - this.time) * (1 - Math.exp(-elapsed * 9));
    if (Math.abs(aim - this.time) < 0.0006) this.time = aim;
  }

  private showWords(time: number): void {
    const show = ({ nativeElement: { style } }: ElementRef<HTMLElement>, opacity: number, y = 0): void => {
      style.opacity = opacity.toFixed(2);
      style.transform = y ? `translateY(${y.toFixed(1)}px)` : '';
      // All words lie on top of each other. Only those that can be seen can be selected.
      style.pointerEvents = opacity > 0 ? 'auto' : 'none';
    };
    show(this.hero(), 1 - progress(time, 0.3, 0.56), -26 * smooth(progress(time, 0.3, 0.6)));
    this.captions().forEach((caption, i) => {
      const [from, to] = this.story().sceneTimes[i];
      const opacity = progress(time, from, from + 0.13) * (1 - progress(time, to - 0.1, to));
      show(caption, opacity, 18 * (1 - smooth(progress(time, from, from + 0.16))));
    });
    this.results().forEach(({ nativeElement }, i) => {
      nativeElement.style.opacity = String(0.2 + 0.8 * progress(time, ...this.resultTimes()[i]));
    });

    const { host } = this.frame();
    host.classList.toggle('night', isNight(time));
    if (this.panel) host.style.setProperty('--panel-height', `${Math.round(keyframe(time, this.panel))}px`);
  }

  private grow(direction: 'normal' | 'reverse'): Animation {
    const { top, right, bottom, left } = this.picture().getBoundingClientRect();
    const edges = [top, window.innerWidth - right, window.innerHeight - bottom, left].map((edge) => `${Math.max(0, edge)}px`);
    return this.dialog().nativeElement.animate([
      { clipPath: `inset(${edges.join(' ')} round 14px)`, opacity: 0 },
      { opacity: 1, offset: 0.35 },
      { clipPath: 'inset(0 round 0)', opacity: 1 },
    ], {
      duration: direction === 'normal' ? GROW_MS : SHRINK_MS,
      easing: 'cubic-bezier(.22, .7, .2, 1)',
      direction,
      fill: 'both',
    });
  }
}
