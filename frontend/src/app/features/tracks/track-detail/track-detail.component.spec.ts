import { convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { TrackDetailComponent } from './track-detail.component';

describe('TrackDetailComponent', () => {
  let solved: Set<string>;
  let router: jasmine.SpyObj<any>;
  let seo: jasmine.SpyObj<any>;
  let component: TrackDetailComponent;

  beforeEach(() => {
    solved = new Set();
    const route = {
      paramMap: of(convertToParamMap({ slug: 'crash-7d' })),
      snapshot: { queryParamMap: convertToParamMap({}) },
    };
    router = jasmine.createSpyObj('Router', ['navigate', 'navigateByUrl']);
    const questions = jasmine.createSpyObj('QuestionService', ['getById', 'loadSystemDesign']);
    questions.getById.and.returnValue(of(null));
    questions.loadSystemDesign.and.returnValue(of([]));
    seo = jasmine.createSpyObj('SeoService', ['updateTags']);
    const location = jasmine.createSpyObj('Location', ['path', 'replaceState', 'getState']);
    const trackState = jasmine.createSpyObj('TrackDetailStateService', ['get', 'set']);
    const progress = { isSolved: (id: string) => solved.has(id) };

    component = new TrackDetailComponent(
      route as any,
      router as any,
      questions,
      seo as any,
      location,
      trackState,
      progress as any,
    );
  });

  afterEach(() => component.ngOnDestroy());

  it('keeps a locked track noindexable with a self-canonical URL', () => {
    component.ngOnInit();

    expect(seo['updateTags']).toHaveBeenCalledWith(jasmine.objectContaining({
      robots: 'noindex,follow',
      canonical: '/tracks/crash-7d',
    }));
  });

  describe('a track with a system design prompt, which nothing marks as done', () => {
    const items = [
      { id: 'js-debounce', title: 'Debounce Function', kind: 'coding', tech: 'javascript' },
      { id: 'realtime-search', title: 'Real-time Search', kind: 'system-design' },
      { id: 'js-closures', title: 'Closures', kind: 'trivia', tech: 'javascript' },
    ] as any[];

    it('resumes past the prompt', () => {
      solved.add('js-debounce');
      expect(component.sectionedResumeLabel(items)).toBe('Resume: Closures');
      component.resumeSectionedTrack(items);
      expect(router['navigate'].calls.mostRecent().args[0]).toEqual(['/', 'javascript', 'trivia', 'js-closures']);
    });

    it('is complete when everything else is', () => {
      solved.add('js-debounce');
      expect([component.solvedCount(items), component.scoredCount(items), component.completionPercent(items)]).toEqual([1, 2, 50]);
      solved.add('js-closures');
      expect(component.completionPercent(items)).toBe(100);
      expect(component.sectionedResumeLabel(items)).toBe('Review: Debounce Function');
    });
  });
});
