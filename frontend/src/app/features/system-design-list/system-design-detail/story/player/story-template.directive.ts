import { Directive, OnInit, TemplateRef, ViewContainerRef, inject, input } from '@angular/core';

/** Draws a template of the stage among the words of the player. `NgTemplateOutlet` would bring in `@angular/common`. */
@Directive({ selector: '[appStoryTemplate]' })
export class StoryTemplateDirective implements OnInit {
  readonly appStoryTemplate = input.required<TemplateRef<unknown>>();
  private readonly place = inject(ViewContainerRef);

  ngOnInit(): void {
    this.place.createEmbeddedView(this.appStoryTemplate());
  }
}
