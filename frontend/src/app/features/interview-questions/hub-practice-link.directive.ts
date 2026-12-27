import { Directive, computed, input } from '@angular/core';
import { isPremiumRoute } from '../../core/utils/premium-route.util';

/** A practice link in a hub's topic card says when its task needs Premium, as the cards and the full list do. */
@Directive({
  selector: 'a.iq-topic-card__link[routerLink]',
  host: { '[class.iq-topic-card__link--premium]': 'premium()' },
})
export class HubPracticeLinkDirective {
  readonly routerLink = input<string | readonly string[] | null | undefined>();
  readonly premium = computed(() => isPremiumRoute(this.routerLink()));
}
