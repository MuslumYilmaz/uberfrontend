import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MasteryProgressService } from '../../../core/services/mastery-progress.service';
import { QuestionService } from '../../../core/services/question.service';
import { SeoService } from '../../../core/services/seo.service';
import { UserProgressService } from '../../../core/services/user-progress.service';
import { MASTERY_PATHS } from '../../../shared/mastery/mastery.registry';
import { MasteryPathPageComponent } from './mastery-path-page.component';

describe('MasteryPathPageComponent', () => {
  const path = MASTERY_PATHS[0];
  const first = path.items[0];
  let completed: ReturnType<typeof signal<Set<string>>>;

  async function createPage(trivia: unknown[]): Promise<ComponentFixture<MasteryPathPageComponent>> {
    completed = signal(new Set<string>());
    const data = { masteryPath: { slug: path.frameworkSlug, path } };
    await TestBed.configureTestingModule({
      imports: [MasteryPathPageComponent],
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: ActivatedRoute, useValue: { data: of(data), snapshot: { data, paramMap: convertToParamMap({}) } } },
        { provide: SeoService, useValue: { updateTags: () => undefined } },
        { provide: UserProgressService, useValue: { solvedIds: () => [] } },
        { provide: MasteryProgressService, useValue: { completedSet: completed, load: () => undefined, toggle: () => undefined, resetActive: () => undefined } },
        { provide: QuestionService, useValue: { loadQuestionSummaries: (_: string, kind: string) => of(kind === 'trivia' ? trivia : []) } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(MasteryPathPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  const resume = (fixture: ComponentFixture<MasteryPathPageComponent>) =>
    fixture.nativeElement.querySelector('.hero__resume') as HTMLAnchorElement;

  it('resumes with the question of the next open item, not with a search for the item\'s phrase', async () => {
    const fixture = await createPage([
      { id: 'js-value-vs-reference', title: 'Primitives and references', tags: ['types'], shortDescription: '' },
      { id: 'js-hoisting', title: 'Hoisting', tags: ['scope'], shortDescription: '' },
    ]);

    expect(resume(fixture).textContent).toContain(first.title);
    expect(resume(fixture).getAttribute('href')).toBe('/javascript/trivia/js-value-vs-reference');
    expect(fixture.componentInstance.resumeLink()?.state).toEqual(jasmine.objectContaining({
      returnLabel: 'Back to mastery track',
      sessionSource: 'mastery',
      session: jasmine.objectContaining({ index: 0 }),
    }));

    completed.set(new Set(path.items.filter((item) => item.moduleId === first.moduleId).map((item) => item.id)));
    fixture.detectChanges();
    expect(resume(fixture).textContent).toContain('Hoisting');
    expect(resume(fixture).getAttribute('href')).toBe('/javascript/trivia/js-hoisting');
  });

  it('leads to a list that has tasks while the question is not known', async () => {
    const fixture = await createPage([]);

    expect(resume(fixture).getAttribute('href')).toBe('/coding?tech=javascript&kind=trivia');
  });
});
