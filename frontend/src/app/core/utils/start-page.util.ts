import type { ActivatedRouteSnapshot } from '@angular/router';

/** The router asks for the code of a page and its layouts only after the resolvers. Asking now, next to the data, saves a wait. */
export function startPage(route: ActivatedRouteSnapshot): void {
  for (let part: ActivatedRouteSnapshot | null = route; part; part = part.parent) {
    // The router asks again when it needs them, and a lost download is handled there.
    Promise.resolve(part.routeConfig?.loadComponent?.()).catch(() => undefined);
  }
}
