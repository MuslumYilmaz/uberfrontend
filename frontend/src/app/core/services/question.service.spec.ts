import { SHOWCASE_STATS } from '../../generated/content-metadata';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HttpRequest, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { TransferState, makeStateKey } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Question } from '../models/question.model';
import { QuestionPersistenceService } from './question-persistence.service';
import { QuestionService } from './question.service';

class MemoryQuestionPersistenceService {
  private readonly store = new Map<string, string>();

  async get(keyRaw: string): Promise<string | null> {
    const key = String(keyRaw ?? '').trim();
    if (!key) return null;
    return this.store.get(key) ?? localStorage.getItem(key);
  }

  async set(keyRaw: string, valueRaw: string): Promise<void> {
    const key = String(keyRaw ?? '').trim();
    if (!key) return;
    const value = String(valueRaw ?? '');
    this.store.set(key, value);
    localStorage.setItem(key, value);
  }

  async remove(keyRaw: string): Promise<void> {
    const key = String(keyRaw ?? '').trim();
    if (!key) return;
    this.store.delete(key);
    localStorage.removeItem(key);
  }

  async clearByPrefix(prefixRaw: string): Promise<void> {
    const prefix = String(prefixRaw ?? '').trim();
    if (!prefix) return;
    Array.from(this.store.keys())
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => this.store.delete(key));
    Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => localStorage.removeItem(key));
  }
}

describe('QuestionService', () => {
  let service: QuestionService;
  let persistence: QuestionPersistenceService;
  let httpMock: HttpTestingController;
  let transferState: TransferState;

  const cacheKey = 'qcache:javascript:coding';
  const overrideKey = 'qoverride:javascript:coding';
  const systemKey = 'qcache:system-design';
  const dvKey = 'qcache:dv';
  const codingTransferStateKey = makeStateKey<Question[]>('questions:javascript:coding');
  const systemDesignTransferStateKey = makeStateKey<any[]>('system-design:index');
  const dataVersionTransferStateKey = makeStateKey<string>('practice:data-version');

  const makeCodingQuestion = (id: string): Partial<Question> => ({
    id,
    title: id,
    type: 'coding',
    technology: 'javascript',
    access: 'free',
    difficulty: 'easy',
    importance: 1,
  });

  const readCache = async (key: string): Promise<string | null> => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const value = await persistence.get(key);
      if (value) return value;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    return null;
  };

  const flushDataVersion = (version = 'bank-v1') => {
    const req = httpMock.expectOne((r) => r.url.includes('data-version.json'));
    req.flush({ dataVersion: version });
  };

  const waitForRequest = async (
    matcher: (request: HttpRequest<unknown>) => boolean,
    label: string,
  ) => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const matches = httpMock.match(matcher);
      if (matches.length > 0) return matches[0];
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    throw new Error(`Expected request not observed: ${label}`);
  };

  const clearQuestionStorage = async () => {
    await persistence.clearByPrefix('qcache:');
    await persistence.clearByPrefix('qoverride:');

    Object.keys(localStorage)
      .filter((key) =>
        key.startsWith('qcache:')
        || key.startsWith('qoverride:')
      )
      .forEach((key) => localStorage.removeItem(key));
  };

  const clearTransferState = () => {
    transferState.remove(codingTransferStateKey);
    transferState.remove(systemDesignTransferStateKey);
    transferState.remove(dataVersionTransferStateKey);
  };

  beforeEach(async () => {

    TestBed.configureTestingModule({
    imports: [],
    providers: [
        QuestionService,
        {
            provide: QuestionPersistenceService,
            useClass: MemoryQuestionPersistenceService,
        },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
});

    service = TestBed.inject(QuestionService);
    persistence = TestBed.inject(QuestionPersistenceService);
    httpMock = TestBed.inject(HttpTestingController);
    transferState = TestBed.inject(TransferState);

    clearTransferState();
    await clearQuestionStorage();
  });

  afterEach(async () => {
    try {
      httpMock.verify();
    } finally {
      clearTransferState();
      await clearQuestionStorage();
    }
  });

  it('normalizes old showcase payloads from both HTTP and transferred SSR state', async () => {
    const key = makeStateKey<any>('showcase:stats');
    transferState.set(key, { totalQuestions: 514, companyCounts: {} });
    const transferred = await firstValueFrom(service.loadShowcaseStats());
    expect(transferred.premiumPracticeCount).toBe(SHOWCASE_STATS.premiumPracticeCount);
    expect(transferState.hasKey(key)).toBeFalse();

    const pending = firstValueFrom(service.loadShowcaseStats({ transferState: false }));
    httpMock.expectOne((req) => req.url.includes('questions/showcase-stats.json'))
      .flush({ totalQuestions: 514, companyCounts: {}, premiumPracticeCount: 171 });
    const current = await pending;
    expect(current.totalQuestions).toBe(514);
    expect(current.premiumPracticeCount).toBe(171);
  });

  it('uses override before cache and network', async () => {
    await persistence.set(overrideKey, JSON.stringify([makeCodingQuestion('override-first')]));
    await persistence.set(cacheKey, JSON.stringify([makeCodingQuestion('cache-second')]));
    await persistence.set(dvKey, 'bank-v1');

    const resultPromise = firstValueFrom(service.loadQuestions('javascript', 'coding'));
    flushDataVersion('bank-v1');

    httpMock.expectNone((req) => req.url.includes('questions/javascript/coding.json'));
    const list = await resultPromise;
    expect(list[0]?.id).toBe('override-first');
  });

  it('returns cached questions from IndexedDB and skips question fetch', async () => {
    await persistence.set(cacheKey, JSON.stringify([makeCodingQuestion('cache-hit')]));
    await persistence.set(dvKey, 'bank-v1');

    const resultPromise = firstValueFrom(service.loadQuestions('javascript', 'coding'));
    flushDataVersion('bank-v1');

    httpMock.expectNone((req) => req.url.includes('questions/javascript/coding.json'));
    const list = await resultPromise;
    expect(list[0]?.id).toBe('cache-hit');
  });

  it('falls back to localStorage cache when IndexedDB has no entry', async () => {
    localStorage.setItem(cacheKey, JSON.stringify([makeCodingQuestion('ls-fallback')]));
    localStorage.setItem(dvKey, 'bank-v1');

    const resultPromise = firstValueFrom(service.loadQuestions('javascript', 'coding'));
    flushDataVersion('bank-v1');

    httpMock.expectNone((req) => req.url.includes('questions/javascript/coding.json'));
    const list = await resultPromise;
    expect(list[0]?.id).toBe('ls-fallback');
  });

  it('can bypass TransferState payload when transferState option is disabled', async () => {
    transferState.set(codingTransferStateKey, [makeCodingQuestion('transfer-hit') as Question]);

    const resultPromise = firstValueFrom(
      service.loadQuestions('javascript', 'coding', { transferState: false }),
    );
    flushDataVersion('bank-v1');

    const req = await waitForRequest(
      (r) => r.url.includes('questions/javascript/coding.json'),
      'coding fetch after transfer state bypass',
    );
    req.flush([makeCodingQuestion('network-hit')]);

    const list = await resultPromise;
    expect(list[0]?.id).toBe('network-hit');
  });

  it('does not cache an empty question list produced by a failed asset fetch', async () => {
    const resultPromise = firstValueFrom(service.loadQuestions('javascript', 'coding'));
    flushDataVersion('bank-v1');

    const req = await waitForRequest(
      (r) => r.url.includes('questions/javascript/coding.json'),
      'failed coding fetch',
    );
    req.flush('server error', { status: 500, statusText: 'Server Error' });

    const list = await resultPromise;
    expect(list).toEqual([]);
    expect(await persistence.get(cacheKey)).toBeNull();
  });

  it('caches a successful empty question list response', async () => {
    const resultPromise = firstValueFrom(service.loadQuestions('javascript', 'coding'));
    flushDataVersion('bank-v1');

    const req = await waitForRequest(
      (r) => r.url.includes('questions/javascript/coding.json'),
      'successful empty coding fetch',
    );
    req.flush([]);

    const list = await resultPromise;
    expect(list).toEqual([]);
    expect(await persistence.get(cacheKey)).toBe('[]');
  });

  it('invalidates qcache keys on version change but keeps overrides', async () => {
    await persistence.set(cacheKey, JSON.stringify([makeCodingQuestion('stale-cache')]));
    await persistence.set(overrideKey, JSON.stringify([makeCodingQuestion('override-kept')]));
    await persistence.set(dvKey, 'bank-v1');

    const resultPromise = firstValueFrom(service.loadQuestions('javascript', 'coding'));
    flushDataVersion('bank-v2');

    httpMock.expectNone((req) => req.url.includes('questions/javascript/coding.json'));
    const list = await resultPromise;

    expect(list[0]?.id).toBe('override-kept');
    expect(await persistence.get(cacheKey)).toBeNull();
    expect(localStorage.getItem(cacheKey)).toBeNull();
    expect(await persistence.get(overrideKey)).toContain('override-kept');
  });

  it('caches system-design list and reuses cache on later reads', async () => {
    const sysList = [{ id: 'sys-1', title: 'System', access: 'free' }];

    const first = firstValueFrom(service.loadSystemDesign());
    flushDataVersion('bank-v1');
    const req = await waitForRequest(
      (r) => r.url.includes('questions/system-design/index.json'),
      'system design index fetch',
    );
    req.flush(sysList);
    expect(await first).toEqual([
      jasmine.objectContaining({ id: 'sys-1', title: 'System', access: 'free' }),
    ]);

    const second = await firstValueFrom(service.loadSystemDesign());
    httpMock.expectNone((r) => r.url.includes('questions/system-design/index.json'));
    expect(second).toEqual([
      jasmine.objectContaining({ id: 'sys-1', title: 'System', access: 'free' }),
    ]);
    expect(await persistence.get(systemKey)).toContain('"sys-1"');
  });

  it('can bypass TransferState payload for system-design index when transferState is disabled', async () => {
    transferState.set(systemDesignTransferStateKey, [{ id: 'sys-transfer' }]);

    const resultPromise = firstValueFrom(
      service.loadSystemDesign({ transferState: false }),
    );
    flushDataVersion('bank-v1');

    const req = await waitForRequest(
      (r) => r.url.includes('questions/system-design/index.json'),
      'system design fetch after transfer state bypass',
    );
    req.flush([{ id: 'sys-network', title: 'Network item', access: 'free' }]);

    const list = await resultPromise;
    expect(list[0]?.id).toBe('sys-network');
  });

  it('fails a split system-design answer atomically when one section cannot load', async () => {
    const resultPromise = firstValueFrom(
      service.loadSystemDesignQuestion('offline-email-client', { transferState: false }),
    );
    const metaRequest = await waitForRequest(
      (r) => r.url.includes('offline-email-client/meta.json'),
      'offline email meta fetch',
    );
    metaRequest.flush({
      id: 'offline-email-client',
      title: 'Offline email',
      sections: [
        { key: 'R', title: 'Requirements', file: 'requirements.json' },
        { key: 'A', title: 'Architecture', file: 'architecture.json' },
      ],
    });

    const requirementsRequest = await waitForRequest(
      (r) => r.url.includes('offline-email-client/requirements.json'),
      'offline email requirements fetch',
    );
    const architectureRequest = await waitForRequest(
      (r) => r.url.includes('offline-email-client/architecture.json'),
      'offline email architecture fetch',
    );
    requirementsRequest.flush({
      key: 'R',
      title: 'Requirements',
      blocks: [{ type: 'text', text: 'Loaded section' }],
    });
    architectureRequest.flush('unavailable', {
      status: 503,
      statusText: 'Service Unavailable',
    });

    const result = await resultPromise;
    expect(result).toEqual(jasmine.objectContaining({
      id: 'offline-email-client',
      contentLoadState: 'error',
      radio: [],
    }));
  });

  it('marks a split system-design answer ready only after every section loads', async () => {
    const resultPromise = firstValueFrom(
      service.loadSystemDesignQuestion('offline-email-client', { transferState: false }),
    );
    const metaRequest = await waitForRequest(
      (r) => r.url.includes('offline-email-client/meta.json'),
      'offline email meta retry',
    );
    metaRequest.flush({
      id: 'offline-email-client',
      title: 'Offline email',
      sections: [
        { key: 'R', title: 'Requirements', file: 'requirements.json' },
        { key: 'A', title: 'Architecture', file: 'architecture.json' },
      ],
    });

    const requirementsRequest = await waitForRequest(
      (r) => r.url.includes('offline-email-client/requirements.json'),
      'offline email requirements retry',
    );
    const architectureRequest = await waitForRequest(
      (r) => r.url.includes('offline-email-client/architecture.json'),
      'offline email architecture retry',
    );
    requirementsRequest.flush({
      key: 'R',
      title: 'Requirements',
      blocks: [{ type: 'text', text: 'Requirements loaded' }],
    });
    architectureRequest.flush({
      key: 'A',
      title: 'Architecture',
      blocks: [{ type: 'text', text: 'Architecture loaded' }],
    });

    const result = await resultPromise;
    expect(result?.contentLoadState).toBe('ready');
    expect(result?.radio?.map((section: any) => section.key)).toEqual(['R', 'A']);
  });

  it('maps detail-grade questions into list-safe summaries', async () => {
    const resultPromise = firstValueFrom(
      service.loadQuestionSummaries('javascript', 'trivia', { transferState: false }),
    );
    flushDataVersion('bank-v1');

    const req = await waitForRequest(
      (r) => r.url.includes('questions/javascript/trivia.list.json'),
      'trivia summaries fetch',
    );
    req.flush([
      {
        ...makeCodingQuestion('summary-hit'),
        type: 'trivia',
        tags: ['async'],
        description: { summary: 'Short description for list views.' },
        questionFormat: 'output',
        outputChallenge: {
          language: 'javascript',
          runtime: 'browser',
          responseType: 'single-choice',
          prompt: 'What is logged?',
          code: "console.log('A')",
          options: [
            { id: 'a', lines: ['A'] },
            { id: 'b', lines: ['B'] },
            { id: 'c', lines: ['C'] },
          ],
          correctOptionId: 'a',
          explanation: 'The synchronous log runs immediately.',
        },
        solution: 'heavy payload that should not be returned by summaries',
      },
    ]);

    const list = await resultPromise;
    expect(list[0]?.id).toBe('summary-hit');
    expect(list[0]?.shortDescription).toContain('Short description');
    expect(list[0]?.questionFormat).toBe('output');
    expect((list[0] as any).outputChallenge).toBeUndefined();
    expect((list[0] as any).solution).toBeUndefined();
  });

  it('uses nonblank summary then legacy text for list descriptions without exposing solutions', async () => {
    const cases: Array<{ description: Question['description']; expected?: string }> = [
      { description: '  String prompt.  ', expected: 'String prompt.' },
      { description: { summary: '  Summary prompt.  ' }, expected: 'Summary prompt.' },
      { description: { text: '  Legacy debug\n prompt.  ' }, expected: 'Legacy debug prompt.' },
      { description: { summary: 'Summary wins.', text: 'Legacy text.' }, expected: 'Summary wins.' },
      { description: { summary: ' \n ', text: 'Legacy fallback.' }, expected: 'Legacy fallback.' },
      { description: { summary: '', text: '' } },
      { description: { summary: ' \n ', text: ' \t ' } },
      { description: ' \n ' },
      { description: undefined },
    ];
    const resultPromise = firstValueFrom(service.loadQuestionSummaries('javascript', 'debug'));
    flushDataVersion('bank-v1');
    const req = await waitForRequest(
      (r) => r.url.includes('questions/javascript/debug.list.json'),
      'debug summaries fetch',
    );
    req.flush(cases.map((testCase, index) => ({
      ...makeCodingQuestion(`debug-description-${index}`),
      access: 'premium',
      description: testCase.description,
      solution: 'Private solution must never become a list description.',
      solutionBlock: { explanation: 'Private structured solution.' },
    })));

    const list = await resultPromise;
    cases.forEach((testCase, index) => {
      expect(list[index].description).withContext(`description ${index}`).toBe(testCase.expected);
      expect(list[index].shortDescription).withContext(`shortDescription ${index}`).toBe(testCase.expected);
      expect(list[index].access).toBe('premium');
      expect((list[index] as any).solution).toBeUndefined();
      expect((list[index] as any).solutionBlock).toBeUndefined();
    });
  });

  describe('the question a page opens', () => {
    const listKey = 'qcache:javascript:coding.list.json';
    const questions = ['first', 'opened', 'last'].map((id, index) => ({
      ...makeCodingQuestion(id),
      importance: 5 - index,
      solution: `solution of ${id}`,
      tests: `tests of ${id}`,
    }));
    const listItems = questions.map(({ solution, tests, ...item }) => item);
    const isPart = (part: string) => (r: HttpRequest<unknown>) => r.url.includes(`questions/javascript/${part}?`);
    const answer = async (part: string, body: unknown) => (await waitForRequest(isPart(part), part)).flush(body as any);
    const refuse = async (part: string) => (await waitForRequest(isPart(part), part)).error(new ProgressEvent('error'));
    const read = (id: string) =>
      firstValueFrom(service.loadQuestions('javascript', 'coding', { transferState: false, detailOf: id }));
    const open = (id: string) => {
      const result = read(id);
      flushDataVersion('bank-v1');
      return result;
    };
    const solutionsOf = (list: Question[]) => list.map((q) => (q as any).solution);

    // Every request a test does not name fails it in afterEach, so none of these reads the whole bank unnoticed.
    it('arrives with its solution and tests, and the others as lists show them', async () => {
      const result = open('opened');
      await answer('coding.list.json', listItems);
      await answer('coding/opened.json', questions[1]);

      const list = await result;
      expect(list.map((q) => q.id)).toEqual(['first', 'opened', 'last']);
      expect(solutionsOf(list)).toEqual([undefined, 'solution of opened', undefined]);
      expect((list[1] as any).tests).toBe('tests of opened');
    });

    it('is kept with the list, so opening it again asks for nothing', async () => {
      const first = open('opened');
      await answer('coding.list.json', listItems);
      await answer('coding/opened.json', questions[1]);
      await first;
      expect(await persistence.get(listKey)).not.toContain('solution of');

      expect(solutionsOf(await read('opened'))).toEqual([undefined, 'solution of opened', undefined]);
    });

    it('is missing from a loaded list when the address is wrong, without a download of the bank', async () => {
      const result = open('no-such-question');
      await answer('coding.list.json', listItems);
      await refuse('coding/no-such-question.json');

      expect((await result).map((q) => q.id)).toEqual(['first', 'opened', 'last']);
    });

    it('comes out of the bank when its own file or the list does not arrive', async () => {
      const withoutFile = open('opened');
      await answer('coding.list.json', listItems);
      await refuse('coding/opened.json');
      await answer('coding.json', questions);
      expect(solutionsOf(await withoutFile)).toEqual([undefined, 'solution of opened', undefined]);

      await persistence.clearByPrefix('qcache:');
      const withoutList = read('opened');
      await refuse('coding.list.json');
      await answer('coding/opened.json', questions[1]);
      await answer('coding.json', questions);
      expect(solutionsOf(await withoutList)).toEqual([undefined, 'solution of opened', undefined]);
    });

    it('opens without the others when only its own file arrives', async () => {
      const result = open('opened');
      await refuse('coding.list.json');
      await answer('coding/opened.json', questions[1]);
      await refuse('coding.json');

      expect(solutionsOf(await result)).toEqual(['solution of opened']);
    });

    it('leaves an empty list, a failed load, when the reader is offline and has only the list', async () => {
      await persistence.set(dvKey, 'bank-v1');
      await persistence.set(listKey, JSON.stringify(listItems));
      const result = open('opened');
      await refuse('coding/opened.json');
      await refuse('coding.json');

      expect(await result).toEqual([]);
      expect(await persistence.get('qcache:javascript:coding/opened.json')).toBeNull();
    });

    it('comes from a local override of its bank, and so does the list', async () => {
      service.setLocalOverride('javascript', 'coding', [{ ...questions[1], solution: 'solution of the override' }]);

      expect(solutionsOf(await open('opened'))).toEqual(['solution of the override']);
      expect((await firstValueFrom(service.loadQuestionSummaries('javascript', 'coding'))).map((q) => q.id)).toEqual(['opened']);
    });
  });

  it('dual-writes overrides to IndexedDB and localStorage', async () => {
    service.setLocalOverride('javascript', 'coding', [makeCodingQuestion('dual-write')]);

    expect(localStorage.getItem(overrideKey)).toContain('dual-write');
    const persisted = await readCache(overrideKey);
    expect(persisted).toContain('dual-write');
  });
});
