import {
  ChangeDetectionStrategy, Component, ElementRef, TemplateRef, computed, inject, input, signal, viewChild, viewChildren,
} from '@angular/core';
import { HANDS_ON, TRY_OUT_START } from '../../engine/day';
import { progress } from '../../engine/math';
import type { Moment, StageFit, StoryStage, WordSizes } from '../../story.model';
import { LABELS, LabelId } from './scene/labels';
import { SceneLayout, layoutBand, layoutStory } from './scene/layout';
import { ToastQueue } from './scene/queue';
import { SceneElements, ToastScene } from './scene/scene';
import { STORY_TOASTS, StoreView, storeAt, storeKey } from './scene/timeline';
import { ANSWERED, ANSWERS, TOAST_SCENES } from './toast-words';

/** A toast on the page in the window. */
interface ToastCard {
  /** The five toasts of the story, or one that the reader sent. */
  readonly owner: 'story' | 'reader';
  readonly n: number;
  readonly text: string;
  readonly tone: string;
  /** It has two buttons and no timer. */
  readonly persistent: boolean;
  readonly answered: boolean;
  /** The reader may use it. The other cards only belong to the picture. */
  readonly live: boolean;
}

type CardAction = 'dismiss' | 'review' | 'undo' | 'hold' | 'release';

/** Above this moment the question of scene 7 is open again. */
const QUESTION_START = 7.9;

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

const cardKey = (owner: ToastCard['owner'], n: number): string => `${owner}-${n}`;

const sameCards = (a: readonly ToastCard[], b: readonly ToastCard[]): boolean =>
  a.length === b.length && a.every(({ n, text }, i) => n === b[i].n && text === b[i].text);

/** The cards of the story. Only the last one can be used: it waits for an answer. */
const storyCards = (answer: string | null): ToastCard[] => STORY_TOASTS.map(({ n, text, tone, persistent = false }) => ({
  owner: 'story', n, tone, persistent, live: persistent,
  text: persistent && answer ? answer : text,
  answered: persistent && answer !== null,
}));

/**
 * A toaster in front of a window: two canvases, the page on the window's glass between them, and the names that follow
 * things. In the last scene the reader sends toasts of their own.
 */
@Component({
  selector: 'app-toast-stage',
  templateUrl: './toast-stage.component.html',
  styleUrls: ['../../player/stage.css', './toast-stage.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastStageComponent implements StoryStage {
  /** One toast, one name, no buttons. */
  readonly band = input(false);

  readonly state = viewChild.required<TemplateRef<unknown>>('state');
  readonly reply = computed(() => (this.answer() === null ? null : ANSWERED));

  private readonly controls = viewChild.required<TemplateRef<unknown>>('controls');
  protected readonly labels = computed(() => (this.band() ? LABELS.filter(({ id }) => id === 'command') : LABELS));
  protected readonly spots = computed(() => (this.band() ? [] : [0, 1, 2]));
  protected readonly tryOut = signal(false);
  protected readonly announced = signal<readonly { readonly text: string; readonly at: number }[]>([]);
  private readonly answer = signal<string | null>(null);
  private readonly store = signal<StoreView>(storeAt(0, false), { equal: (a, b) => storeKey(a) === storeKey(b) });
  protected readonly storeRows = computed(() => storeRowsOf(this.store()));
  private readonly sentCards = signal<readonly ToastCard[]>([], { equal: sameCards });
  protected readonly cards = computed(() =>
    (this.band() ? storyCards(null).slice(0, 1) : [...storyCards(this.answer()), ...this.sentCards()]));

  private readonly back = viewChild.required<ElementRef<HTMLCanvasElement>>('back');
  private readonly front = viewChild.required<ElementRef<HTMLCanvasElement>>('front');
  private readonly glass = viewChild.required<ElementRef<HTMLElement>>('glass');
  private readonly form = viewChild.required<ElementRef<HTMLElement>>('form');
  private readonly save = viewChild.required<ElementRef<HTMLElement>>('save');
  private readonly pointer = viewChild.required<ElementRef<SVGElement>>('pointer');
  private readonly spotElements = viewChildren<ElementRef<HTMLElement>>('spotElement');
  private readonly labelElements = viewChildren<ElementRef<HTMLElement>>('labelElement');
  private readonly cardElements = viewChildren<ElementRef<HTMLElement>>('cardElement');
  private readonly cardByKey = computed(() =>
    new Map(this.cardElements().map(({ nativeElement }) => [nativeElement.dataset['card'], nativeElement])));
  private readonly lever = viewChild.required<ElementRef<HTMLElement>>('lever');
  private readonly storeBox = viewChild.required<ElementRef<HTMLElement>>('storeBox');
  private readonly sendButton = viewChild.required<ElementRef<HTMLElement>>('sendButton');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly queue = new ToastQueue();
  private scene: ToastScene | null = null;
  /** The clock of the last picture, in seconds. */
  private seconds = 0;
  private answeredAt = 0;

  controlsOf(scene: number): TemplateRef<unknown> | null {
    return scene === TOAST_SCENES.length ? this.controls() : null;
  }

  fit(width: number, height: number, words: WordSizes | null): StageFit {
    const layout = words
      ? layoutStory(width, height, { ...words, store: this.storeBox().nativeElement.offsetHeight, partNames: this.partNamesWidth() })
      : layoutBand(width, height);
    this.scene = this.createScene(layout);
    return layout;
  }

  draw(moment: Moment): void {
    const { scene, queue } = this;
    if (!scene) return;
    if (this.band()) {
      scene.draw(moment, null);
      return;
    }
    const { time, seconds, elapsed } = moment;
    this.seconds = seconds;
    if (time < QUESTION_START) this.answer.set(null);
    if (time > TRY_OUT_START) queue.tick(seconds, elapsed);
    else queue.clear();
    scene.draw(moment, { queue, sinceAnswer: this.answer() === null ? null : seconds - this.answeredAt });
    this.showQueue(time, scene);
  }

  protected send(persistent = false): void {
    this.queue.send(this.seconds, persistent);
  }

  protected use(card: ToastCard, action: CardAction): void {
    if (card.owner === 'story') {
      if (action !== 'review' && action !== 'undo') return;
      this.answer.set(ANSWERS[action]);
      this.answeredAt = this.seconds;
      return;
    }
    if (action === 'hold' || action === 'release') {
      this.queue.hold(card.n, action === 'hold');
      return;
    }
    if (action === 'dismiss') this.queue.remove(card.n, this.seconds);
    else this.queue.answer(card.n, ANSWERS[action], this.seconds);
    // The button that had the focus goes away with its card.
    this.sendButton().nativeElement.focus({ preventScroll: true });
  }

  protected keyOf({ owner, n }: ToastCard): string {
    return cardKey(owner, n);
  }

  /** The numbers of the store, and in the last scene everything that belongs to the reader's own toasts. */
  private showQueue(time: number, scene: ToastScene): void {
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
    if (time < HANDS_ON) return;
    const { style } = this.lever().nativeElement;
    for (const [side, pixels] of Object.entries(scene.toasterBox())) style.setProperty(side, `${Math.round(pixels)}px`);
  }

  private createScene(layout: SceneLayout): ToastScene {
    const labels = this.labels();
    const elements: SceneElements = {
      back: this.back().nativeElement,
      front: this.front().nativeElement,
      glass: this.glass().nativeElement,
      form: this.form().nativeElement,
      save: this.save().nativeElement,
      pointer: this.pointer().nativeElement,
      spots: this.spotElements().map(({ nativeElement }) => nativeElement),
      labels: new Map<LabelId, HTMLElement>(this.labelElements().map(({ nativeElement }, i) => [labels[i].id, nativeElement])),
      storyCard: (n) => this.cardByKey().get(cardKey('story', n)),
      sentCard: (n) => this.cardByKey().get(cardKey('reader', n)),
    };
    return new ToastScene(elements, layout, Math.min(2, window.devicePixelRatio || 1), getComputedStyle(this.host).fontFamily);
  }

  private partNamesWidth(): number {
    const labels = this.labels();
    return Math.max(0, ...this.labelElements().map(({ nativeElement }, i) => (labels[i].kind === 'part' ? nativeElement.offsetWidth : 0)));
  }
}
