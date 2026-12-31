import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, computed, inject, input, output,
  signal, viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { FaButtonComponent } from '../../../../../shared/ui/button/fa-button.component';
import type { Story, StoryEntry, StorySection } from '../story.model';
import { StoryBandSceneComponent } from './story-band-scene.component';
import { StoryDialogComponent } from './story-dialog.component';
import { StoryHistory, StoryStep } from './story-history';

/** What the reader pressed to open the story. */
export interface StoryOrigin {
  /** It gets the focus back at the end. */
  readonly button: HTMLElement;
  /** The story grows out of it, and shrinks back into it. */
  readonly picture: HTMLElement;
}

interface StoryVisit extends StoryOrigin {
  /** Null for the whole story. */
  readonly section: StorySection | null;
  readonly from: number;
  readonly to?: number;
}

/** In the time of the story: after the first of these moments it has begun, after the second it is over. */
const BEGUN = 0.6;
const OVER = 11.9;

/** The reader hears that the story is on its way when it takes this long, and for so long at least. In milliseconds. */
const NOTICE_AFTER = 250;
const NOTICE_FOR = 400;

/** The animated story of a guide: a small scene between the prompt and the answer, and the way into the full one. */
@Component({
  selector: 'app-story',
  imports: [FaButtonComponent, StoryBandSceneComponent, StoryDialogComponent],
  templateUrl: './story.component.html',
  styleUrl: './story.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--evening-wall]': 'entry().wall' },
})
export class StoryComponent {
  /** It stays the same for as long as the component lives. */
  readonly entry = input.required<StoryEntry>();
  readonly title = input.required<string>();
  /** The written answer is for members. The story is open to everybody. */
  readonly locked = input(false);

  readonly opened = output<{ readonly section: StorySection | null }>();
  readonly closed = output<{ readonly furthestScene: number }>();
  /** The reader wants to go on with the written answer, or to what opens it. The story is closed by then. */
  readonly readAnswer = output<void>();

  /** Null until it is loaded. */
  protected readonly story = signal<Story | null>(null);
  protected readonly notice = signal<'loading' | 'failed' | null>(null);
  /** The visit that is on the screen, or on its way there. */
  protected readonly visit = signal<StoryVisit | null>(null);
  /** The story lies over the page, or is about to. */
  readonly isOpen = computed(() => this.visit() !== null);
  private readonly leftAt = signal(0);
  protected readonly label = computed(() => {
    const leftAt = this.leftAt();
    return leftAt > OVER ? 'Watch it again' : leftAt > BEGUN ? 'Keep watching' : 'Watch it';
  });

  private readonly zone = inject(NgZone);
  private readonly band = viewChild.required<ElementRef<HTMLElement>>('band');
  private readonly opener = viewChild.required('opener', { read: ElementRef<HTMLElement> });
  private readonly dialog = viewChild<StoryDialogComponent>('dialog');
  private readonly history = new StoryHistory(inject(Router), (step) => this.onStep(step));
  private loading: Promise<boolean> | null = null;
  private lastVisit: StoryVisit | null = null;
  /** Set while the story closes: where the reader goes from there. */
  private closingTo: 'guide' | 'answer' | null = null;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.history.destroy();
    });
    // This runs outside the Angular zone.
    afterNextRender(() => {
      const load = () => { if (!this.destroyed) void this.load(); };
      // Safari has no requestIdleCallback.
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(load);
      else setTimeout(load, 200);
    });
  }

  /** With a section, only the scene that belongs to it plays. */
  open(origin: StoryOrigin, section: StorySection | null = null): void {
    if (this.visit()) return;
    const leftAt = this.leftAt();
    const { from, to } = section ?? { from: leftAt > BEGUN && leftAt < OVER ? leftAt : 0, to: undefined };
    this.visit.set({ ...origin, section, from, to });
    if (!this.story()) void this.waitForStory();
  }

  protected openFromBand(): void {
    this.open({ button: this.opener().nativeElement, picture: this.band().nativeElement });
  }

  protected onShown(visit: StoryVisit): void {
    this.zone.run(() => {
      this.lastVisit = visit;
      this.history.enter();
      this.opened.emit({ section: visit.section });
    });
  }

  protected close(to: 'guide' | 'answer' = 'guide'): void {
    if (this.closingTo) return;
    this.closingTo = to;
    if (!this.history.leave()) void this.hide(true);
  }

  private async waitForStory(): Promise<void> {
    this.notice.set(null);
    const slow = setTimeout(() => this.notice.set('loading'), NOTICE_AFTER);
    const read = new Promise((resolve) => setTimeout(resolve, NOTICE_AFTER + NOTICE_FOR));
    const loaded = await this.load();
    clearTimeout(slow);
    if (this.notice()) await read;
    this.notice.set(loaded ? null : 'failed');
  }

  /** The story and its player. False: they could not load, and the next call tries again. */
  private load(): Promise<boolean> {
    return this.loading ??= Promise.all([this.entry().load(), import('./story-dialog.component')]).then(
      ([story]) => {
        this.story.set(story);
        return true;
      },
      () => {
        this.loading = null;
        return false;
      },
    );
  }

  private onStep({ inStory, animated }: StoryStep): void {
    if (!inStory) void this.hide(animated);
    else if (this.lastVisit) this.visit.set({ ...this.lastVisit, from: this.leftAt(), to: undefined });
  }

  private async hide(animated: boolean): Promise<void> {
    const [visit, dialog] = [this.visit(), this.dialog()];
    if (!visit || !dialog) return;
    const toAnswer = this.closingTo === 'answer';
    this.closingTo ??= 'guide';
    if (toAnswer) await this.history.settled;
    await dialog.hide(animated && !toAnswer);
    if (this.destroyed) return;
    this.leftAt.set(dialog.time);
    this.visit.set(null);
    this.closingTo = null;
    this.closed.emit({ furthestScene: dialog.furthestScene });
    if (toAnswer) this.readAnswer.emit();
    else visit.button.focus({ preventScroll: true });
  }
}
