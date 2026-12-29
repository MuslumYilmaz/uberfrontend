import { ActivatedRouteSnapshot, RouterStateSnapshot, convertToParamMap } from '@angular/router';
import {
  behavioralGuideDetailResolver,
  GuideDetailResolved,
  playbookGuideDetailResolver,
  systemGuideDetailResolver,
} from './guide-detail.resolver';

describe('guide detail resolvers', () => {
  const cases = [
    { name: 'playbook', resolver: playbookGuideDetailResolver, slug: 'intro' },
    { name: 'system design', resolver: systemGuideDetailResolver, slug: 'radio-framework' },
    { name: 'behavioral', resolver: behavioralGuideDetailResolver, slug: 'stories' },
  ];

  for (const { name, resolver, slug } of cases) {
    it(`asks for the ${name} page at once instead of after the guide, then finds the guide`, async () => {
      // The early request is lost: the router asks again, so the guide must still be found.
      const loadComponent = jasmine.createSpy('loadComponent').and.returnValue(Promise.reject(new Error('download lost')));
      const route = {
        paramMap: convertToParamMap({ slug }), data: {}, routeConfig: { loadComponent },
      } as unknown as ActivatedRouteSnapshot;

      const guide = resolver(route, {} as RouterStateSnapshot) as Promise<GuideDetailResolved | null>;
      expect(loadComponent).toHaveBeenCalledTimes(1);

      const resolved = await guide;
      expect(resolved?.slug).toBe(slug);
      expect(resolved?.component).toBeTruthy();
    });
  }
});
