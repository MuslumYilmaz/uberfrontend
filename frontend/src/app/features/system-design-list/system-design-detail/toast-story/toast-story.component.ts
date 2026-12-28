import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, computed, inject, input, output, signal, viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { FaButtonComponent } from '../../../../shared/ui/button/fa-button.component';
import { StoryHistory, StoryStep } from './story-history';
import { ToastBandSceneComponent } from './toast-band-scene.component';
import { ToastStoryDialogComponent } from './toast-story-dialog.component';
import { STORY_SECTIONS, StorySectionKey } from './toast-story.sections';

/** What the reader pressed to open the story. */
export interface StoryOrigin {
  /** It gets the focus back at the end. */
  readonly button: HTMLElement;
  /** The story grows out of it, and shrinks back into it. */
  readonly picture: HTMLElement;
}

interface StoryVisit extends StoryOrigin {
  /** Null for the whole story. */
  readonly section: StorySectionKey | null;
  readonly from: number;
  readonly to?: number;
}

/** In the time of the story: after the first of these moments it has begun, after the second it is over. */
const BEGUN = 0.6;
const OVER = 11.9;

/** The story of the toaster in the guide: a small scene between the prompt and the answer, and the way into the full one. */
@Component({
  selector: 'app-toast-story',
  imports: [FaButtonComponent, ToastBandSceneComponent, ToastStoryDialogComponent],
  templateUrl: './toast-story.component.html',
  styleUrl: './toast-story.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The wall of the small scene, so the words on it can be read before the picture is there.
  host: { '[style.--evening-wall]': '"#704378"' },
})
export class ToastStoryComponent {
  readonly title = input.required<string>();

  readonly opened = output<{ readonly section: StorySectionKey | null }>();
  readonly closed = output<{ readonly furthestScene: number }>();
  /** The reader wants to go on with the written answer. The story is closed by then. */
  readonly readAnswer = output<void>();

  /** The visit that is on the screen, or on its way there. */
  protected readonly visit = signal<StoryVisit | null>(null);
  private readonly leftAt = signal(0);
  protected readonly label = computed(() => {
    const leftAt = this.leftAt();
    return leftAt > OVER ? 'Watch it again' : leftAt > BEGUN ? 'Keep watching' : 'Watch it';
  });

  private readonly zone = inject(NgZone);
  private readonly band = viewChild.required<ElementRef<HTMLElement>>('band');
  private readonly opener = viewChild.required('opener', { read: ElementRef<HTMLElement> });
  private readonly dialog = viewChild<ToastStoryDialogComponent>('dialog');
  private readonly history = new StoryHistory(inject(Router), (step) => this.onStep(step));
  private lastVisit: StoryVisit | null = null;
  /** Set while the story closes: where the reader goes from there. */
  private closingTo: 'guide' | 'answer' | null = null;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.history.destroy();
    });
  }

  /** With a section, only the scene that belongs to it plays. */
  open(origin: StoryOrigin, section: StorySectionKey | null = null): void {
    if (this.visit()) return;
    const leftAt = this.leftAt();
    const { from, to } = section
      ? STORY_SECTIONS[section]
      : { from: leftAt > BEGUN && leftAt < OVER ? leftAt : 0, to: undefined };
    this.visit.set({ ...origin, section, from, to });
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
