import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Route, Routes } from '@angular/router';
import { adminMatchGuard } from './core/guards/admin.guard';
import { authMatchGuard } from './core/guards/auth.guard';

@Component({
  selector: 'app-private-page-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<p role="status">Loading…</p>',
  styles: 'p { margin: 24px; color: var(--uf-text-secondary); }',
})
export class PrivatePageLoadingComponent {}

/** The page's title and robots stay; what a signed-in reader sees is left to the browser. */
function asLoadingPage({ canMatch, canActivate, loadComponent, children, ...route }: Route): Route {
  return { ...route, ...(children ? { children: children.map(asLoadingPage) } : { component: PrivatePageLoadingComponent }) };
}

/**
 * The routes of a server render. Everyone gets the same prerendered HTML of a page behind a sign-in, so that HTML says
 * that the page loads. The guards would answer for a guest there and show members a sign-in form first.
 */
export function serverRoutes(routes: Routes): Routes {
  return routes.map((route) =>
    route.canMatch?.some((guard) => guard === authMatchGuard || guard === adminMatchGuard) ? asLoadingPage(route) : route);
}
