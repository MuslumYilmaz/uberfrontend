import {
  ChangeDetectionStrategy, Component, ElementRef, booleanAttribute, computed, inject, input, output, viewChild, viewChildren,
} from '@angular/core';
import { LABELS, LabelId } from './scene/labels';
import { SceneLayout, WordSizes } from './scene/layout';
import { SceneElements, ToastScene } from './scene/scene';
import { STORY_TOASTS } from './scene/timeline';

/** A toast on the page in the window. */
export interface ToastCard {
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

export interface ToastCardEvent {
  readonly card: ToastCard;
  readonly type: 'dismiss' | 'review' | 'undo' | 'hold' | 'release';
}

/** The colours of the picture that the page on the glass and the words of the story use too. */
const STAGE_COLORS = {
  '--stage-ink': '#2e1b3c',
  '--stage-dark': '#2a1830',
  '--stage-quiet': '#6a5877',
  '--stage-line': '#dccfe6',
  '--stage-shade': '#32143c',
  '--stage-paper': '#fffdf8',
  '--stage-white': '#ffffff',
  '--stage-amber': '#f5b83d',
  '--stage-red': '#ff6f61',
  '--stage-green': '#43c088',
  '--stage-morning': '#ffd4bb',
  '--stage-morning-panel': '#fff8ee',
  '--stage-night-panel': '#17143a',
  '--stage-night-ink': '#f7f2ff',
  '--stage-first': '#7ff0b8',
  '--stage-late': '#ffb4a6',
};

const cardKey = (owner: ToastCard['owner'], n: number): string => `${owner}-${n}`;

/**
 * What every scene stands on: two canvases, the page on the window's glass between them, and the names that follow
 * things. The words of the story and the lever are projected on top.
 */
@Component({
  selector: 'app-toast-stage',
  templateUrl: './toast-stage.component.html',
  styleUrl: './toast-stage.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style]': 'colors', '[class.band]': 'band()' },
})
export class ToastStageComponent {
  /** The small scene in the guide: one toast, one name, no buttons. */
  readonly band = input(false, { transform: booleanAttribute });
  readonly cards = input<readonly ToastCard[]>([]);
  readonly cardEvent = output<ToastCardEvent>();

  readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly colors = STAGE_COLORS;
  protected readonly labels = computed(() => (this.band() ? LABELS.filter(({ id }) => id === 'command') : LABELS));
  protected readonly spots = computed(() => (this.band() ? [] : [0, 1, 2]));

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

  /** A scene for one size of the stage. */
  createScene(layout: SceneLayout): ToastScene {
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

  /** The widest name of a part, for `WordSizes`. */
  partNamesWidth(): WordSizes['partNames'] {
    const labels = this.labels();
    return Math.max(0, ...this.labelElements().map(({ nativeElement }, i) => (labels[i].kind === 'part' ? nativeElement.offsetWidth : 0)));
  }

  cardElement({ owner, n }: ToastCard): HTMLElement | undefined {
    return this.cardByKey().get(cardKey(owner, n));
  }

  protected keyOf({ owner, n }: ToastCard): string {
    return cardKey(owner, n);
  }
}

/** The cards of the story. Only the last one can be used: it waits for an answer. */
export const storyCards = (answer: string | null): ToastCard[] => STORY_TOASTS.map(({ n, text, tone, persistent = false }) => ({
  owner: 'story', n, tone, persistent, live: persistent,
  text: persistent && answer ? answer : text,
  answered: persistent && answer !== null,
}));
