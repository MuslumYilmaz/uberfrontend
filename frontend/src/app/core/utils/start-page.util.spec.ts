import type { ActivatedRouteSnapshot } from '@angular/router';
import { startPage } from './start-page.util';

describe('startPage', () => {
  it('asks for the code of the page and of the layouts around it, once each', () => {
    const asked: string[] = [];
    const part = (name: string, parent: unknown) => ({
      parent,
      routeConfig: { loadComponent: () => { asked.push(name); return Promise.resolve(class {}); } },
    });
    const root = { parent: null, routeConfig: null };

    startPage(part('page', part('layout', { parent: root, routeConfig: { path: 'no code of its own' } })) as unknown as ActivatedRouteSnapshot);

    expect(asked).toEqual(['page', 'layout']);
  });

  it('leaves a lost download to the router, which asks again', async () => {
    const unhandled = jasmine.createSpy('unhandledrejection');
    window.addEventListener('unhandledrejection', unhandled);
    startPage({
      parent: null,
      routeConfig: { loadComponent: () => Promise.reject(new Error('download lost')) },
    } as unknown as ActivatedRouteSnapshot);
    await new Promise((resolve) => setTimeout(resolve));
    window.removeEventListener('unhandledrejection', unhandled);

    expect(unhandled).not.toHaveBeenCalled();
  });
});
