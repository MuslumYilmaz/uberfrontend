import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, TemplateRef, afterNextRender, computed, inject, input, signal, viewChild,
  viewChildren,
} from '@angular/core';
import { HANDS_ON, TRY_OUT_START } from '../../engine/day';
import { progress } from '../../engine/math';
import type { Moment, StageFit, StoryStage, WordSizes } from '../../story.model';
import { LABELS, LabelId } from './scene/labels';
import { SceneLayout, layoutBand, layoutStory } from './scene/layout';
import { SearchLocale, SearchState, START } from './scene/rules';
import { RailwayScene, SceneElements } from './scene/scene';
import { PAGE_WORDS } from './scene/shop';
import { Choice, bandView, storyView } from './scene/story-view';
import { QUESTION_START } from './scene/timeline';
import { TryOut } from './scene/try-out';
import { PageView, RailwayView, pageOf } from './scene/view';
import { CHOICES, QUESTION_SCENE, TRY_OUT_SCENE } from './train-words';

/** The question of scene 4 can be answered up to here, and it is open again above and below its scene. */
const QUESTION_CLOSED = 5.44;
const QUESTION_OVER = 6.4;

interface StateRow {
  readonly name: string;
  readonly value: string;
}

/** The state of the search, with the names of the written answer. */
function stateRowsOf({ input, activeGeneration, cache }: SearchState, status: PageView['status']): StateRow[] {
  return [
    { name: 'input', value: `'${input}'` },
    { name: 'activeGeneration', value: String(activeGeneration) },
    { name: 'status', value: status },
    { name: 'cache', value: cache.map(({ key }) => key.replace('·', '\u00a0')).join(', ') || 'empty' },
  ];
}

const sameRows = (a: readonly StateRow[], b: readonly StateRow[]): boolean => a.every(({ value }, i) => value === b[i].value);

/** Pages with the same key show the same words. Where the rows are is the scene's business. */
const wordsKey = ({ input: typed, locale, status, rows }: PageView): string => [typed, locale, status, ...rows].join('|');

/**
 * A toy railway in front of a window: two canvases, the page on the window's glass between them, and the names that
 * follow things. The reader decides about the late train, and in the last scene sends trains of their own.
 */
@Component({
  selector: 'app-train-stage',
  templateUrl: './train-stage.component.html',
  styleUrls: ['../../player/stage.css', './train-stage.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrainStageComponent implements StoryStage {
  /** One search, no names, no buttons. */
  readonly band = input(false);

  readonly state = viewChild.required<TemplateRef<unknown>>('state');
  readonly reply = computed(() => {
    const text = CHOICES.find(({ choice }) => choice === this.choice())?.text;
    return text ? { scene: QUESTION_SCENE, text } : null;
  });

  protected readonly choices = CHOICES;
  protected readonly letters = ['c', 'a', 'f', 'e'];
  protected readonly locales = ['en', 'fr'] as const;
  protected readonly places = [0, 1, 2];
  protected readonly labels = computed(() => (this.band() ? [] : LABELS));

  protected readonly choice = signal<Choice | null>(null);
  protected readonly asking = signal(false);
  protected readonly page = signal<PageView>(pageOf(START), { equal: (a, b) => wordsKey(a) === wordsKey(b) });
  protected readonly words = computed(() => PAGE_WORDS[this.page().locale]);
  protected readonly stateRows = signal<readonly StateRow[]>(stateRowsOf(START, 'idle'), { equal: sameRows });
  /** What the reader set in the last scene. */
  protected readonly locale = signal<SearchLocale>('en');
  protected readonly checks = signal(true);
  protected readonly news = signal('');

  private readonly questionControls = viewChild.required<TemplateRef<unknown>>('question');
  private readonly tryOutControls = viewChild.required<TemplateRef<unknown>>('tryOutControls');
  private readonly back = viewChild.required<ElementRef<HTMLCanvasElement>>('back');
  private readonly front = viewChild.required<ElementRef<HTMLCanvasElement>>('front');
  private readonly glass = viewChild.required<ElementRef<HTMLElement>>('glass');
  private readonly field = viewChild.required<ElementRef<HTMLElement>>('field');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly english = viewChild.required<ElementRef<HTMLElement>>('english');
  private readonly french = viewChild.required<ElementRef<HTMLElement>>('french');
  private readonly rowElements = viewChildren<ElementRef<HTMLElement>>('row');
  private readonly pointer = viewChild.required<ElementRef<SVGElement>>('pointer');
  private readonly labelElements = viewChildren<ElementRef<HTMLElement>>('labelElement');
  private readonly stateBox = viewChild.required<ElementRef<HTMLElement>>('stateBox');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly tryOut = new TryOut();
  private scene: RailwayScene | null = null;
  private short = false;
  /** The moment of the last picture, and its clock in seconds. */
  private time = 0;
  private seconds = 0;
  private chosenAt = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // This runs outside the Angular zone.
    afterNextRender(() => {
      if (this.band()) return;
      document.addEventListener('keydown', this.onKey);
      destroyRef.onDestroy(() => document.removeEventListener('keydown', this.onKey));
    });
  }

  controlsOf(scene: number): TemplateRef<unknown> | null {
    return scene === QUESTION_SCENE ? this.questionControls() : scene === TRY_OUT_SCENE ? this.tryOutControls() : null;
  }

  fit(width: number, height: number, words: WordSizes | null): StageFit {
    const layout = words
      ? layoutStory(width, height, { ...words, state: this.stateBox().nativeElement.offsetHeight })
      : layoutBand(width, height);
    this.short = layout.short;
    this.scene = this.createScene(layout);
    return layout;
  }

  draw(moment: Moment): void {
    if (!this.scene) return;
    const view = this.viewAt(moment);
    this.scene.draw(moment, view, this.band());
    this.page.set(view.page);
    if (!this.band()) this.showState(view);
  }

  protected decide(choice: Choice): void {
    this.choice.set(choice);
    this.chosenAt = this.seconds;
  }

  protected type(letter: string | null): void {
    this.tryOut.type(letter, this.seconds);
  }

  protected speak(locale: SearchLocale): void {
    this.tryOut.speak(locale, this.seconds);
  }

  /** The rule changes, so the reader starts again with train 1. */
  protected switchChecks(): void {
    this.tryOut.clear(!this.checks());
  }

  private viewAt(moment: Moment): RailwayView {
    if (this.band()) return bandView(moment);
    const { time, seconds, still } = moment;
    this.time = time;
    this.seconds = seconds;
    if (time > TRY_OUT_START) {
      this.tryOut.tick(seconds);
      return this.tryOut.view(moment);
    }
    this.tryOut.clear();
    if (time < QUESTION_START || time > QUESTION_OVER) this.choice.set(null);
    const choice = this.choice();
    return storyView(moment, choice && { choice, since: still ? Infinity : seconds - this.chosenAt });
  }

  private showState({ state, page }: RailwayView): void {
    const { time, tryOut } = this;
    const own = time > TRY_OUT_START;
    this.asking.set(time >= QUESTION_START && time < QUESTION_CLOSED);
    this.stateRows.set(stateRowsOf(state, page.status));
    this.locale.set(tryOut.state.locale);
    this.checks.set(tryOut.state.checks);
    this.news.set(own ? tryOut.news(this.seconds) : this.reply()?.text ?? '');
    // On a low screen the keys of the last scene need its place.
    const opacity = own ? (this.short ? 0 : progress(time, 12.1, 12.24)) : progress(time, 0.84, 0.96) * (1 - progress(time, 10.58, 10.68));
    this.stateBox().nativeElement.style.opacity = String(opacity);
  }

  private readonly onKey = ({ key, ctrlKey, metaKey, altKey }: KeyboardEvent): void => {
    if (this.time < HANDS_ON || ctrlKey || metaKey || altKey) return;
    if (key === 'Backspace') this.type(null);
    else if (/^[a-z]$/i.test(key)) this.type(key.toLowerCase());
  };

  private createScene(layout: SceneLayout): RailwayScene {
    const labels = this.labels();
    const elements: SceneElements = {
      back: this.back().nativeElement,
      front: this.front().nativeElement,
      glass: this.glass().nativeElement,
      field: this.field().nativeElement,
      list: this.list().nativeElement,
      locales: { en: this.english().nativeElement, fr: this.french().nativeElement },
      rows: this.rowElements().map(({ nativeElement }) => nativeElement),
      pointer: this.pointer().nativeElement,
      labels: new Map<LabelId, HTMLElement>(this.labelElements().map(({ nativeElement }, i) => [labels[i].id, nativeElement])),
    };
    return new RailwayScene(elements, layout, Math.min(2, window.devicePixelRatio || 1), getComputedStyle(this.host).fontFamily);
  }
}
