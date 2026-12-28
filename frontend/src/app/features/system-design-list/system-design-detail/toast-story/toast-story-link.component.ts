import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { StoryOrigin } from './toast-story.component';
import { STORY_SECTIONS, StorySectionKey } from './toast-story.sections';

/** Opens the story at the scene that shows what a section of the answer says. */
@Component({
  selector: 'app-toast-story-link',
  templateUrl: './toast-story-link.component.html',
  styleUrl: './toast-story-link.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastStoryLinkComponent {
  readonly section = input.required<StorySectionKey>();
  readonly watch = output<StoryOrigin>();

  protected readonly scene = computed(() => STORY_SECTIONS[this.section()]);
}
