import { Routes } from '@angular/router';
import { PrivatePageLoadingComponent, serverRoutes } from './app.private-pages.server';
import { routes } from './app.routes';

describe('serverRoutes', () => {
  const find = (list: Routes, path: string) => list.find((route) => route.path === path);

  it('renders each page behind a sign-in as a loading page with its own title, never through the guards', () => {
    const server = serverRoutes(routes);
    const profile = find(server, 'profile');
    const adminUsers = find(find(server, 'admin')?.children ?? [], 'users');

    for (const [page, title] of [[profile, 'Profile'], [adminUsers, 'Admin • Users']] as const) {
      expect(page?.component).toBe(PrivatePageLoadingComponent);
      expect(page?.data?.['seo']).toEqual(jasmine.objectContaining({ title, robots: 'noindex,nofollow' }));
      expect([page?.canMatch, page?.canActivate, page?.loadComponent]).toEqual([undefined, undefined, undefined]);
    }
    expect(find(server, 'admin')?.canMatch).toBeUndefined();
  });

  it('leaves the routes of the browser and every public page as they are', () => {
    const changed = serverRoutes(routes).filter((route, index) => route !== routes[index]).map((route) => route.path);
    expect(changed).toEqual(['admin', 'profile']);
    expect(find(routes, 'profile')?.canMatch?.length).toBe(1);
  });
});
