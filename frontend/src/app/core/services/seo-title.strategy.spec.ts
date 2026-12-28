
import { Component, DestroyRef, OnInit, inject, DOCUMENT } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, ActivatedRouteSnapshot, TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TradeoffBattleListItem } from '../models/tradeoff-battle.model';
import { robotsForContentAccess } from '../utils/content-access-policy.util';
import { buildTradeoffSeoMeta, TRADEOFF_DETAIL_FALLBACK_SEO } from '../utils/tradeoff-seo.util';
import { SeoService } from './seo.service';
import { SeoTitleStrategy } from './seo-title.strategy';

function questionPath(kind: string, id: string): string {
  return kind === 'system-design' ? `/system-design/${id}` : `/questions/${kind}/${id}`;
}

@Component({ standalone: true, template: '' })
class ResolvedQuestionSeoTestComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    // Match the synchronous route-data publication used by question components.
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const detail = data['questionDetail'] ?? data['systemDesignDetail'];
      const question = detail?.question;
      if (!question) return;
      const canonical = this.seo.buildCanonicalUrl(questionPath(detail.kind, question.id));
      this.seo.updateTags({
        title: question.title,
        description: question.description,
        canonical,
        robots: robotsForContentAccess(question.access),
        ogType: 'article',
        jsonLd: { '@type': 'Article', '@id': canonical, headline: question.title },
      });
    });
  }
}

@Component({ standalone: true, template: '' })
class StaticSeoTestComponent {}

@Component({ selector: 'app-resolved-tradeoff-seo-test', standalone: true, template: '' })
class ResolvedTradeoffSeoTestComponent {}

describe('SeoTitleStrategy resolved detail ownership', () => {
  let document: Document;
  let meta: Meta;
  let title: Title;
  let seo: SeoService;
  let originalTitle: string;
  let originalHostOverride: string | undefined;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'questions/:kind/:id',
            component: ResolvedQuestionSeoTestComponent,
            resolve: {
              questionDetail: (route: ActivatedRouteSnapshot) => {
                const id = route.paramMap.get('id') ?? '';
                return {
                  kind: route.paramMap.get('kind'),
                  question: id === 'missing' ? null : {
                    id,
                    title: `Question ${id}: complete title`,
                    description: `Specific explanation for question ${id}.`,
                    // A Premium JavaScript coding question is open to search; a React one is not yet.
                    technology: id.startsWith('react-') ? 'react' : 'javascript',
                    access: id.endsWith('premium') ? 'premium' : 'free',
                  },
                };
              },
            },
            data: { seo: { title: 'Generic question fallback', description: 'Fallback explanation.' } },
          },
          {
            path: 'system-design/:id',
            component: ResolvedQuestionSeoTestComponent,
            resolve: {
              systemDesignDetail: (route: ActivatedRouteSnapshot) => {
                const id = route.paramMap.get('id');
                return {
                  kind: 'system-design',
                  question: id === 'missing' ? null : {
                    id,
                    title: `Question ${id}: complete title`,
                    description: `Specific explanation for question ${id}.`,
                    access: id === 'premium' ? 'premium' : 'free',
                  },
                };
              },
            },
            data: { seo: { title: 'System design scenario', description: 'Generic system design description.' } },
          },
          {
            path: 'tradeoffs/:id',
            component: ResolvedTradeoffSeoTestComponent,
            resolve: {
              tradeoffBattleDetail: (route: ActivatedRouteSnapshot) => {
                const id = route.paramMap.get('id');
                if (id === 'missing') {
                  return {
                    battle: null,
                    seo: {
                      ...TRADEOFF_DETAIL_FALLBACK_SEO,
                      canonical: `/tradeoffs/${id}`,
                    },
                  };
                }
                const detail = tradeoffMeta(id || '');
                return {
                  battle: { meta: detail },
                  seo: buildTradeoffSeoMeta(detail, (value) => seo.buildCanonicalUrl(value), () => undefined),
                };
              },
            },
            data: { seo: { title: 'Generic tradeoff fallback', description: 'Fallback tradeoff explanation.' } },
          },
          {
            path: 'library',
            component: StaticSeoTestComponent,
            data: { seo: { title: 'Question library', description: 'Browse the question library.' } },
          },
          { path: 'named', component: StaticSeoTestComponent, title: 'Named route title' },
          { path: 'untitled', component: StaticSeoTestComponent },
        ]),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
      ],
    });
    document = TestBed.inject(DOCUMENT);
    meta = TestBed.inject(Meta);
    title = TestBed.inject(Title);
    seo = TestBed.inject(SeoService);
    originalTitle = title.getTitle();
    const win = document.defaultView as Window & { __FA_SEO_HOST__?: string };
    originalHostOverride = win.__FA_SEO_HOST__;
    win.__FA_SEO_HOST__ = 'frontendatlas.com';
  });

  afterEach(() => {
    const win = document.defaultView as Window & { __FA_SEO_HOST__?: string };
    if (originalHostOverride === undefined) delete win.__FA_SEO_HOST__;
    else win.__FA_SEO_HOST__ = originalHostOverride;
    title.setTitle(originalTitle);
  });

  function articleGraph(): Array<Record<string, unknown>> {
    return JSON.parse(document.head.querySelector('#seo-jsonld')?.textContent || '{}')['@graph'] || [];
  }

  function tradeoffMeta(id: string): TradeoffBattleListItem {
    return {
      id,
      title: `Tradeoff ${id}: specific decision`,
      tech: 'javascript',
      difficulty: 'easy',
      summary: `Specific explanation for tradeoff ${id}.`,
      tags: ['javascript', 'architecture'],
      access: id === 'premium' ? 'premium' : 'free',
      estimatedMinutes: 12,
      updatedAt: '2026-10-01',
    };
  }

  // Premium questions are noindex unless they are coding tasks of a technology open to search (JavaScript here).
  function expectQuestionHead(
    kind: string,
    id: string,
    robots = id.endsWith('premium') && kind !== 'coding' ? 'noindex,follow' : 'index,follow',
  ): void {
    const expectedTitle = `Question ${id}: complete title`;
    const description = `Specific explanation for question ${id}.`;
    const canonical = seo.buildCanonicalUrl(questionPath(kind, id));
    expect(title.getTitle()).toBe(expectedTitle);
    expect(meta.getTag('name="description"')?.content).toBe(description);
    expect(meta.getTag('property="og:title"')?.content).toBe(expectedTitle);
    expect(meta.getTag('property="og:description"')?.content).toBe(description);
    expect(meta.getTag('name="twitter:title"')?.content).toBe(expectedTitle);
    expect(meta.getTag('name="twitter:description"')?.content).toBe(description);
    expect(meta.getTag('name="robots"')?.content).toBe(robots);
    expect(meta.getTag('property="og:type"')?.content).toBe('article');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(canonical);
    expect(articleGraph().find((entry) => entry['@type'] === 'Article')).toEqual({
      '@type': 'Article', '@id': canonical, headline: expectedTitle,
    });
  }

  function expectTradeoffHead(id: string, robots = id === 'premium' ? 'noindex,follow' : 'index,follow'): void {
    const detail = tradeoffMeta(id);
    const expectedTitle = `${detail.title} - JavaScript Tradeoff Question`;
    const description =
      `Practice this javascript tradeoff interview question. ${detail.summary} Learn how to compare the options and defend a balanced answer clearly.`;
    const canonical = seo.buildCanonicalUrl(`/tradeoffs/${id}`);
    expect(title.getTitle()).toBe(expectedTitle);
    expect(meta.getTag('name="description"')?.content).toBe(description);
    expect(meta.getTag('property="og:title"')?.content).toBe(expectedTitle);
    expect(meta.getTag('property="og:description"')?.content).toBe(description);
    expect(meta.getTag('name="twitter:title"')?.content).toBe(expectedTitle);
    expect(meta.getTag('name="twitter:description"')?.content).toBe(description);
    expect(meta.getTag('property="og:type"')?.content).toBe('article');
    expect(meta.getTag('name="robots"')?.content).toBe(robots);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(canonical);
    expect(articleGraph().find((entry) => entry['@type'] === 'LearningResource')).toEqual(jasmine.objectContaining({
      '@type': 'LearningResource',
      '@id': canonical,
      name: detail.title,
      description,
      isAccessibleForFree: id !== 'premium',
    }));
  }

  it('publishes resolver-owned tradeoff metadata before the detail component lifecycle, including premium access', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/tradeoffs/free', ResolvedTradeoffSeoTestComponent);
    expectTradeoffHead('free');
    const second = await harness.navigateByUrl('/tradeoffs/premium', ResolvedTradeoffSeoTestComponent);
    expect(second).toBe(first);
    expectTradeoffHead('premium');
    await harness.navigateByUrl('/tradeoffs/free', ResolvedTradeoffSeoTestComponent);
    expectTradeoffHead('free');
    await harness.navigateByUrl('/library', StaticSeoTestComponent);
    expect(title.getTitle()).toBe('Question library');
    expect(meta.getTag('name="robots"')?.content).toBe('index,follow');
    expect(articleGraph().some((entry) => entry['@type'] === 'LearningResource')).toBeFalse();
  });

  it('updates tradeoff query robots without replacing resolver metadata, then noindexes missing data', async () => {
    const harness = await RouterTestingHarness.create();
    for (const id of ['free', 'premium']) {
      const first = await harness.navigateByUrl(`/tradeoffs/${id}`, ResolvedTradeoffSeoTestComponent);
      expectTradeoffHead(id);
      const queried = await harness.navigateByUrl(`/tradeoffs/${id}?source=sidebar#analysis`, ResolvedTradeoffSeoTestComponent);
      expect(queried).toBe(first);
      expectTradeoffHead(id, 'noindex,follow');
      await harness.navigateByUrl(`/tradeoffs/${id}#analysis`, ResolvedTradeoffSeoTestComponent);
      expectTradeoffHead(id);
    }
    await harness.navigateByUrl('/tradeoffs/missing', ResolvedTradeoffSeoTestComponent);
    expect(title.getTitle()).toBe(TRADEOFF_DETAIL_FALLBACK_SEO.title ?? '');
    expect(meta.getTag('name="description"')?.content).toBe(TRADEOFF_DETAIL_FALLBACK_SEO.description ?? '');
    expect(meta.getTag('name="robots"')?.content).toBe('noindex,follow');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'))
      .toBe(seo.buildCanonicalUrl('/tradeoffs/missing'));
    expect(articleGraph().some((entry) => entry['@type'] === 'LearningResource')).toBeFalse();
  });

  it('keeps a Premium coding question of a technology that is not open to search out of the index', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(questionPath('coding', 'react-premium'), ResolvedQuestionSeoTestComponent);
    expectQuestionHead('coding', 'react-premium', 'noindex,follow');
    await harness.navigateByUrl(questionPath('coding', 'premium'), ResolvedQuestionSeoTestComponent);
    expectQuestionHead('coding', 'premium', 'index,follow');
  });

  for (const kind of ['trivia', 'coding', 'debug', 'system-design']) {
    it(`preserves ${kind} metadata on initial and reused navigation, then hands ownership back to static routes`, async () => {
      const harness = await RouterTestingHarness.create();
      const first = await harness.navigateByUrl(questionPath(kind, 'free'), ResolvedQuestionSeoTestComponent);
      expectQuestionHead(kind, 'free');

      const second = await harness.navigateByUrl(questionPath(kind, 'premium'), ResolvedQuestionSeoTestComponent);
      expect(second).toBe(first);
      expectQuestionHead(kind, 'premium');

      await harness.navigateByUrl(questionPath(kind, 'free'), ResolvedQuestionSeoTestComponent);
      expectQuestionHead(kind, 'free');

      await harness.navigateByUrl('/library', StaticSeoTestComponent);
      expect(title.getTitle()).toBe('Question library');
      expect(meta.getTag('name="description"')?.content).toBe('Browse the question library.');
      expect(meta.getTag('name="robots"')?.content).toBe('index,follow');
      expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'))
        .toBe(seo.buildCanonicalUrl('/library'));
      expect(articleGraph().some((entry) => entry['@type'] === 'Article')).toBeFalse();
    });
  }

  it('preserves system design metadata through query and fragment changes, then falls back for a missing question', async () => {
    const harness = await RouterTestingHarness.create();
    for (const id of ['free', 'premium']) {
      const first = await harness.navigateByUrl(questionPath('system-design', id), ResolvedQuestionSeoTestComponent);
      expectQuestionHead('system-design', id);
      const queried = await harness.navigateByUrl(`${questionPath('system-design', id)}?source=sidebar#answer`, ResolvedQuestionSeoTestComponent);
      expect(queried).toBe(first);
      expectQuestionHead('system-design', id, 'noindex,follow');
      await harness.navigateByUrl(`${questionPath('system-design', id)}#sec-R`, ResolvedQuestionSeoTestComponent);
      expectQuestionHead('system-design', id);
    }
    await harness.navigateByUrl('/system-design/missing', ResolvedQuestionSeoTestComponent);
    expect(title.getTitle()).toBe('System design scenario');
    expect(meta.getTag('name="description"')?.content).toBe('Generic system design description.');
    expect(meta.getTag('name="robots"')?.content).toBe('index,follow');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'))
      .toBe(seo.buildCanonicalUrl('/system-design/missing'));
    expect(articleGraph().some((entry) => entry['@type'] === 'Article')).toBeFalse();
  });

  it('refreshes free question robots when queries are added or removed without replacing detail metadata', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/questions/trivia/free', ResolvedQuestionSeoTestComponent);
    expectQuestionHead('trivia', 'free');

    const withQuery = await harness.navigateByUrl('/questions/trivia/free?source=sidebar', ResolvedQuestionSeoTestComponent);
    expect(withQuery).toBe(first);
    expectQuestionHead('trivia', 'free', 'noindex,follow');

    const withoutQuery = await harness.navigateByUrl('/questions/trivia/free', ResolvedQuestionSeoTestComponent);
    expect(withoutQuery).toBe(first);
    expectQuestionHead('trivia', 'free');
  });

  it('preserves premium robots when queries are added or removed, while static query URLs remain noindex', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/questions/trivia/premium', ResolvedQuestionSeoTestComponent);
    expectQuestionHead('trivia', 'premium');

    const withQuery = await harness.navigateByUrl('/questions/trivia/premium?source=sidebar', ResolvedQuestionSeoTestComponent);
    expect(withQuery).toBe(first);
    expectQuestionHead('trivia', 'premium');

    const withoutQuery = await harness.navigateByUrl('/questions/trivia/premium', ResolvedQuestionSeoTestComponent);
    expect(withoutQuery).toBe(first);
    expectQuestionHead('trivia', 'premium');

    await harness.navigateByUrl('/library?source=sidebar', StaticSeoTestComponent);
    expect(title.getTitle()).toBe('Question library');
    expect(meta.getTag('name="description"')?.content).toBe('Browse the question library.');
    expect(meta.getTag('name="robots"')?.content).toBe('noindex,follow');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'))
      .toBe(seo.buildCanonicalUrl('/library'));
    expect(articleGraph().some((entry) => entry['@type'] === 'Article')).toBeFalse();
  });

  it('applies the static fallback when the resolver cannot find the question', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/questions/trivia/premium', ResolvedQuestionSeoTestComponent);
    const missing = await harness.navigateByUrl('/questions/trivia/missing', ResolvedQuestionSeoTestComponent);
    expect(missing).toBe(first);
    expect(title.getTitle()).toBe('Generic question fallback');
    expect(meta.getTag('name="description"')?.content).toBe('Fallback explanation.');
    expect(meta.getTag('name="robots"')?.content).toBe('index,follow');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'))
      .toBe(seo.buildCanonicalUrl('/questions/trivia/missing'));
    expect(articleGraph().some((entry) => entry['@type'] === 'Article')).toBeFalse();
  });

  it('retains title and default metadata handling when no resolved data exists', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/named', StaticSeoTestComponent);
    expect(title.getTitle()).toBe('Named route title');
    await harness.navigateByUrl('/untitled', StaticSeoTestComponent);
    expect(title.getTitle()).toBe('FrontendAtlas | High-signal frontend interview preparation platform.');
    expect(meta.getTag('name="description"')?.content).toContain('FrontendAtlas helps you prepare');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'))
      .toBe(seo.buildCanonicalUrl('/untitled'));
  });
});
