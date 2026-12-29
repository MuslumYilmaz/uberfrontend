import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal,
  viewChild, viewChildren,
} from '@angular/core';
import { FrameLoop } from './scene/frame-loop';
import { SceneLayout, isShort, isSlim, layoutStory } from './scene/layout';
import { clamp, keyframe, mix, progress, smooth } from './scene/math';
import { ToastQueue } from './scene/queue';
import { ToastScene } from './scene/scene';
import { Sway } from './scene/sway';
import {
  SCENE_STILLS, SCENE_TIMES, STORY_END, StoreView, TRY_OUT_START, sceneAt, stillAt, storeAt, storeKey,
} from './scene/timeline';
import { ToastCard, ToastCardEvent, ToastStageComponent, storyCards } from './toast-stage.component';
import { ANSWERED_TEXT, ANSWERS, PART_OWNERS, RACE_LINES, STORY_SCENES } from './toast-story.content';

/** The height of the picture is this much of the story's time. */
const SCROLL_SHARE = 0.78;
const SLIM_SCROLL_SHARE = 0.85;
/** The pace of a scene that plays by itself, in story time per second, and the wait before it starts. */
const TOUR_PACE = 0.32;
const TOUR_DELAY = 0.42;
/** Above this moment the question of scene 7 is open again. */
const QUESTION_START = 7.9;
/** From here on the reader can press the lever. */
const HANDS_ON = 12.12;

const GROW_MS = 520;
const SHRINK_MS = 340;

/** The store names this many waiting toasts, and counts the rest. */
const QUEUE_ROOM = 5;

interface StoreRow {
  readonly name: string;
  readonly toasts: StoreView['visible'];
  /** What follows the numbers, or stands in for them. */
  readonly note: string;
}

function storeRowsOf({ visible, queued, spoken }: StoreView): StoreRow[] {
  if (spoken) return [{ name: 'emittedIds', toasts: spoken, note: spoken.length ? '' : 'none' }];
  const more = queued.length - QUEUE_ROOM;
  return [
    { name: 'visible', toasts: visible, note: '' },
    { name: 'queued', toasts: queued.slice(0, QUEUE_ROOM), note: more > 0 ? `+${more}` : queued.length ? '' : 'empty' },
  ];
}

const sameCards = (a: readonly ToastCard[], b: readonly ToastCard[]): boolean =>
  a.length === b.length && a.every(({ n, text }, i) => n === b[i].n && text === b[i].text);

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
 * The story over the whole screen. The scroll bar is its clock, and its last scene is a toaster to play with.
 *
 * Its Close button is projected, because `faButton` needs `@angular/common`. With that in this chunk, the bundler splits
 * a file that every page of the site loads first.
 */
@Component({
  selector: 'app-toast-story-dialog',
  imports: [ToastStageComponent],
  templateUrl: './toast-story-dialog.component.html',
  styleUrl: './toast-story-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastStoryDialogComponent {
  readonly title = input.required<string>();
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

  protected readonly scenes = STORY_SCENES;
  protected readonly raceScene = 6;
  protected readonly raceLines = RACE_LINES;
  protected readonly answerScene = 7;
  protected readonly answeredText = ANSWERED_TEXT;
  protected readonly partsScene = 9;
  protected readonly partOwners = PART_OWNERS;

  protected readonly sceneNumber = signal(0);
  protected readonly tryOut = signal(false);
  protected readonly answer = signal<string | null>(null);
  private readonly store = signal<StoreView>(storeAt(0, false), { equal: (a, b) => storeKey(a) === storeKey(b) });
  protected readonly storeRows = computed(() => storeRowsOf(this.store()));
  protected readonly announced = signal<readonly { readonly text: string; readonly at: number }[]>([]);
  private readonly sentCards = signal<readonly ToastCard[]>([], { equal: sameCards });
  protected readonly cards = computed(() => [...storyCards(this.answer()), ...this.sentCards()]);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly line = viewChild.required<ElementRef<HTMLElement>>('line');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly stage = viewChild.required(ToastStageComponent);
  private readonly lever = viewChild.required<ElementRef<HTMLElement>>('lever');
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly captions = viewChildren<ElementRef<HTMLElement>>('caption');
  private readonly raceResults = viewChildren<ElementRef<HTMLElement>>('raceResult');
  private readonly storeBox = viewChild.required<ElementRef<HTMLElement>>('storeBox');
  private readonly sendButton = viewChild.required<ElementRef<HTMLElement>>('sendButton');

  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly loop = new FrameLoop((seconds, elapsed) => this.frame(seconds, elapsed));
  private readonly queue = new ToastQueue();
  private layout: SceneLayout | null = null;
  private scene: ToastScene | null = null;
  private sway: Sway | null = null;
  /** The pixels to scroll for one step of the story's time. */
  private pace = 1;
  /** The clock of the last frame, in seconds. */
  private seconds = 0;
  private answeredAt = 0;
  private tour: { readonly from: number; readonly to: number; readonly startsAt: number } | null = null;
  private hiding = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // This runs outside the Angular zone, and so does everything that it starts.
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      const { host } = this.stage();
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
      top: SCENE_STILLS[scene] * this.pace,
      behavior: this.calm.matches ? 'auto' : 'smooth',
    });
  }

  protected send(persistent = false): void {
    this.queue.send(this.seconds, persistent);
  }

  protected onCardEvent({ card, type }: ToastCardEvent): void {
    if (card.owner === 'story') {
      if (type !== 'review' && type !== 'undo') return;
      this.answer.set(ANSWERS[type]);
      this.answeredAt = this.seconds;
      return;
    }
    if (type === 'hold' || type === 'release') {
      this.queue.hold(card.n, type === 'hold');
      return;
    }
    if (type === 'dismiss') this.queue.remove(card.n, this.seconds);
    else this.queue.answer(card.n, ANSWERS[type], this.seconds);
    // The button that had the focus goes away with its card.
    this.sendButton().nativeElement.focus({ preventScroll: true });
  }

  /** Sizes everything for the screen. The story stays at its moment. */
  private fit(): void {
    const stage = this.stage();
    const { host } = stage;
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height || (width === this.layout?.width && height === this.layout.height)) return;
    host.classList.toggle('slim', isSlim(width, height));
    host.classList.toggle('short', isShort(width, height));
    this.layout = layoutStory(width, height, {
      hero: this.hero().nativeElement.offsetHeight,
      captions: this.captions().map(({ nativeElement }) => nativeElement.offsetHeight),
      store: this.storeBox().nativeElement.offsetHeight,
      partNames: stage.partNamesWidth(),
    });
    this.scene = stage.createScene(this.layout);
    this.pace = height * (this.layout.slim ? SLIM_SCROLL_SHARE : SCROLL_SHARE);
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

  private frame(seconds: number, elapsed: number): void {
    const { scene, sway, queue } = this;
    if (!scene || !sway) return;
    this.seconds = seconds;
    const still = this.calm.matches;
    this.followScroll(seconds, elapsed, still);
    const { time } = this;

    if (time < QUESTION_START) this.answer.set(null);
    if (time > TRY_OUT_START) queue.tick(seconds, elapsed);
    else queue.clear();
    if (!still) sway.step(elapsed);
    scene.draw(
      { time, seconds, sway: still ? [0, 0] : sway.value, still },
      { queue, sinceAnswer: this.answer() === null ? null : seconds - this.answeredAt },
    );
    this.showWords(time);
    this.showQueue(time);

    const number = sceneAt(time);
    this.sceneNumber.set(number);
    this.furthestScene = Math.max(this.furthestScene, number);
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
      this.time = stillAt(aim);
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
      const [from, to] = SCENE_TIMES[i];
      const opacity = progress(time, from, from + 0.13) * (1 - progress(time, to - 0.1, to));
      show(caption, opacity, 18 * (1 - smooth(progress(time, from, from + 0.16))));
    });
    const [first, second] = this.raceResults();
    first.nativeElement.style.opacity = String(0.2 + 0.8 * progress(time, 7.06, 7.12));
    second.nativeElement.style.opacity = String(0.2 + 0.8 * progress(time, 7.28, 7.34));

    const { host } = this.stage();
    host.classList.toggle('night', time > 6.56 && time < 11.86);
    const panel = this.layout?.panel;
    if (panel) {
      const share = keyframe(time, [[10.3, 0], [10.7, 1], [11.5, 1], [11.86, 0]]);
      host.style.setProperty('--panel-height', `${Math.round(mix(panel.height, panel.partsHeight, share))}px`);
    }
  }

  /** The numbers of the store, and in the last scene everything that belongs to the reader's own toasts. */
  private showQueue(time: number): void {
    const { queue } = this;
    const own = time > TRY_OUT_START;
    this.store.set(own ? queue.view() : storeAt(time, this.answer() !== null));
    this.storeBox().nativeElement.style.opacity = String(
      own ? progress(time, 12.1, 12.24) : progress(time, 1.84, 1.96) * (1 - progress(time, 10.1, 10.2)),
    );
    this.sentCards.set(queue.all.filter(({ upAt }) => upAt !== null).map(({ n, text, tone, persistent, answeredAt }) =>
      ({ owner: 'reader', n, text, tone, persistent, answered: answeredAt !== null, live: true })));
    if (queue.announced !== (this.announced()[0] ?? null)) this.announced.set(queue.announced ? [queue.announced] : []);

    this.tryOut.set(time >= HANDS_ON);
    if (time < HANDS_ON || !this.scene) return;
    const { style } = this.lever().nativeElement;
    for (const [side, pixels] of Object.entries(this.scene.toasterBox())) style.setProperty(side, `${Math.round(pixels)}px`);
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
