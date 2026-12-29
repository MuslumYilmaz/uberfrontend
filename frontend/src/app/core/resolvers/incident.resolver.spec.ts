import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, convertToParamMap } from '@angular/router';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { SEO_CONTENT_DATES } from '../../generated/seo-content-dates';
import { IncidentScenario } from '../models/incident.model';
import { IncidentService } from '../services/incident.service';
import { SeoMeta, SeoService } from '../services/seo.service';
import { INCIDENT_DETAIL_FALLBACK_SEO } from '../utils/incident-seo.util';
import { incidentSeoResolver } from './incident.resolver';

describe('incidentSeoResolver', () => {
  let incidents: jasmine.SpyObj<IncidentService>;

  const scenario = {
    meta: {
      id: 'search-typing-lag',
      title: 'Search box typing lag under product-card load',
      tech: 'react',
      difficulty: 'easy',
      summary: 'Typing gets laggy after the third character.',
      signals: ['Typing gets slower'],
      estimatedMinutes: 12,
      tags: ['react', 'performance'],
      updatedAt: '2026-03-19',
      access: 'free',
    },
  } as IncidentScenario;

  const resolve = (id = scenario.meta.id): Promise<SeoMeta> => firstValueFrom(TestBed.runInInjectionContext(() =>
    incidentSeoResolver(
      { paramMap: convertToParamMap({ id }) } as ActivatedRouteSnapshot,
      {} as RouterStateSnapshot,
    ),
  ) as Observable<SeoMeta>);

  beforeEach(() => {
    incidents = jasmine.createSpyObj<IncidentService>('IncidentService', ['loadIncidentScenario']);
    TestBed.configureTestingModule({
      providers: [
        { provide: IncidentService, useValue: incidents },
        { provide: SeoService, useValue: { buildCanonicalUrl: (value: string) => `https://frontendatlas.com${value}` } },
      ],
    });
  });

  it('returns the tags of the scenario, with the day of its page', async () => {
    // Any scenario with a published day: a scenario whose content waits for a commit has none.
    const [route, day] = Object.entries(SEO_CONTENT_DATES).find(([path]) => path.startsWith('/incidents/')) ?? ['', ''];
    const id = route.split('/').pop() ?? '';
    incidents.loadIncidentScenario.and.returnValue(of({ ...scenario, meta: { ...scenario.meta, id } }));

    const seo = await resolve(id);
    const graph = Array.isArray(seo.jsonLd) ? seo.jsonLd : [];

    expect(route).toBeTruthy();
    expect(seo.title).toBe('Search box typing lag under product-card load - React Debug Scenario');
    expect(seo.canonical).toBe(route);
    expect(graph.find((entry) => entry['@type'] === 'LearningResource')?.['dateModified']).toBe(`${day}T00:00:00.000Z`);
  });

  it('returns the shared tags when the scenario is missing or cannot load', async () => {
    const fallback = { ...INCIDENT_DETAIL_FALLBACK_SEO, canonical: '/incidents/search-typing-lag' };

    incidents.loadIncidentScenario.and.returnValue(of(null));
    expect(await resolve()).toEqual(fallback);
    incidents.loadIncidentScenario.and.returnValue(throwError(() => new Error('asset unavailable')));
    expect(await resolve()).toEqual(fallback);
  });
});
