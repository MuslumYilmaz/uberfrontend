import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { StorySection } from '../story.model';
import type { StoryOrigin } from './story.component';

/** Opens the story at the scene that shows what a section of the answer says. */
@Component({
  selector: 'app-story-link',
  templateUrl: './story-link.component.html',
  styleUrl: './story-link.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoryLinkComponent {
  readonly section = input.required<StorySection>();
  readonly watch = output<StoryOrigin>();
}
