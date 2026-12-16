import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PUBLIC_EDITORIAL_FACTS } from '../../../core/content/public-editorial-facts';

/**
 * The byline every content page carries in its author slot: the site, the person who keeps it, linked to a public
 * record of the work, and the page's update date when it has one. One component, so coding, trivia, system design
 * and the guides say it in the same words. It styles only its own link; the slot around it keeps its size and color.
 */
@Component({
  selector: 'app-editorial-byline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `FrontendAtlas · maintained by <a class="editorial-byline__name" [href]="maintainer.url" target="_blank" rel="author noopener" data-testid="editorial-byline-name">{{ maintainer.name }}</a>@if (updated(); as date) {<span data-testid="editorial-byline-updated"> · Updated {{ date }}</span>}`,
  styles: [`
    :host { display: inline; }
    .editorial-byline__name {
      color: inherit;
      white-space: nowrap;
      text-decoration: underline;
      text-underline-offset: 2px;
      text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
    }
    .editorial-byline__name:hover,
    .editorial-byline__name:focus-visible { text-decoration-color: currentColor; }
  `],
})
export class EditorialBylineComponent {
  /** The page's update label, already formatted; left out when the page has none. */
  readonly updated = input<string | null | undefined>(null);
  readonly maintainer = PUBLIC_EDITORIAL_FACTS.maintainer;
}
