import {
  ChangeDetectionStrategy, Component, ElementRef, OnInit, ViewContainerRef, booleanAttribute, inject, input, viewChild,
} from '@angular/core';
import type { Story, StoryStage } from '../story.model';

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

/** The box that a picture fills. The stage of the story is made in it, with the projected words on top. */
@Component({
  selector: 'app-story-frame',
  template: '<ng-container #place /><div #words class="words"><ng-content /></div>',
  styleUrl: './story-frame.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style]': 'colors', '[class.band]': 'band()' },
})
export class StoryFrameComponent implements OnInit {
  readonly story = input.required<Story>();
  /** The small scene in the guide. */
  readonly band = input(false, { transform: booleanAttribute });

  readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  stage!: StoryStage;
  protected readonly colors = STAGE_COLORS;

  private readonly place = viewChild.required('place', { read: ViewContainerRef });
  private readonly words = viewChild.required<ElementRef<HTMLElement>>('words');

  ngOnInit(): void {
    const stage = this.place().createComponent(this.story().stage, { projectableNodes: [[this.words().nativeElement]] });
    stage.setInput('band', this.band());
    this.stage = stage.instance;
  }
}
