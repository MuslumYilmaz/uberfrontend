import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID, PendingTasks, TransferState, makeStateKey } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { TaskEvidence } from '../models/task-evidence.model';
import { ASSET_READER } from './asset-reader';
import { PracticeAssetResolverService } from './practice-asset-resolver.service';
import { TaskEvidenceService } from './task-evidence.service';

const ASSET_URL = '/assets/questions/task-evidence.json';

const RAW_INDEX = {
  schemaVersion: 1,
  tasks: {
    'javascript/js-throttle': {
      checks: { count: 5, first: 'throttles the first call' },
      approaches: ['Timestamp gate', 'Timer gate'],
      companies: [{ slug: 'google', reports: [], set: { total: 12 } }],
      reportCount: 0,
    },
    // No companies array: the normalizer drops it, so the task resolves to null.
    'javascript/js-broken': { reportCount: 1 },
  },
};

const THROTTLE: TaskEvidence = {
  checks: { count: 5, first: 'throttles the first call' },
  approaches: ['Timestamp gate', 'Timer gate'],
  companies: [{ slug: 'google', reports: [], set: { total: 12 } }],
  reportCount: 0,
};

const THROTTLE_KEY = makeStateKey<TaskEvidence | null>('task-evidence:javascript/js-throttle');
const BROKEN_KEY = makeStateKey<TaskEvidence | null>('task-evidence:javascript/js-broken');

function configure(
  platform: 'server' | 'browser',
  transferState: TransferState,
  readJson: () => Observable<unknown>,
): TaskEvidenceService {
  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: platform },
      { provide: TransferState, useValue: transferState },
      { provide: ASSET_READER, useValue: { readJson } },
      { provide: PracticeAssetResolverService, useValue: { getAssetUrl: (path: string) => `/assets/${path}` } },
      provideHttpClient(withInterceptorsFromDi()),
      provideHttpClientTesting(),
    ],
  });
  return TestBed.inject(TaskEvidenceService);
}

describe('TaskEvidenceService', () => {
  it('server: blocks stability until the file read lands, then transfers only the task record', () => {
    const read = new Subject<unknown>();
    const transferState = new TransferState();
    const service = configure('server', transferState, () => read.asObservable());
    const release = jasmine.createSpy('release');
    const add = spyOn(TestBed.inject(PendingTasks), 'add').and.returnValue(release);
    const results: Array<TaskEvidence | null> = [];

    const load$ = service.load('javascript', 'js-throttle');
    expect(add).withContext('a cold observable registers nothing').not.toHaveBeenCalled();

    load$.subscribe((evidence) => results.push(evidence));
    expect(add).toHaveBeenCalledTimes(1);
    expect(release).withContext('the task stays pending while the file is read').not.toHaveBeenCalled();
    expect(results).toEqual([]);

    read.next(RAW_INDEX);
    read.complete();
    expect(results).toEqual([THROTTLE]);
    expect(release).toHaveBeenCalledTimes(1);
    expect(transferState.hasKey(THROTTLE_KEY)).toBeTrue();
    expect(transferState.get(THROTTLE_KEY, null)).toEqual(THROTTLE);
    expect(transferState.hasKey(BROKEN_KEY)).withContext('other tasks are not transferred').toBeFalse();
  });

  it('server: a failed read resolves to null, releases the task and transfers the null so the browser does not refetch', () => {
    const transferState = new TransferState();
    const service = configure('server', transferState, () => throwError(() => new Error('disk')));
    const release = jasmine.createSpy('release');
    spyOn(TestBed.inject(PendingTasks), 'add').and.returnValue(release);
    const results: Array<TaskEvidence | null> = [];

    service.load('javascript', 'js-throttle').subscribe((evidence) => results.push(evidence));

    expect(results).toEqual([null]);
    expect(release).toHaveBeenCalledTimes(1);
    expect(transferState.hasKey(THROTTLE_KEY)).toBeTrue();
    expect(transferState.get(THROTTLE_KEY, undefined as unknown as TaskEvidence | null)).toBeNull();
  });

  it('browser: serves the transferred record synchronously, removes the key and makes no request', () => {
    const transferState = new TransferState();
    transferState.set(THROTTLE_KEY, THROTTLE);
    const reader = jasmine.createSpy('readJson').and.returnValue(of(RAW_INDEX));
    const service = configure('browser', transferState, reader);
    const add = spyOn(TestBed.inject(PendingTasks), 'add').and.callThrough();
    const httpMock = TestBed.inject(HttpTestingController);
    let result: TaskEvidence | null | undefined;

    service.load('javascript', 'js-throttle').subscribe((evidence) => (result = evidence));

    expect(result).toEqual(THROTTLE);
    expect(transferState.hasKey(THROTTLE_KEY)).toBeFalse();
    expect(reader).withContext('the file reader is server-only').not.toHaveBeenCalled();
    expect(add).not.toHaveBeenCalled();
    httpMock.expectNone(ASSET_URL);
    httpMock.verify();
  });

  it('browser: fetches the file once for every task of the session', () => {
    const service = configure('browser', new TransferState(), () => of(null));
    const httpMock = TestBed.inject(HttpTestingController);
    const results: Array<TaskEvidence | null> = [];

    service.load('javascript', 'js-throttle').subscribe((evidence) => results.push(evidence));
    service.load('javascript', 'js-broken').subscribe((evidence) => results.push(evidence));
    httpMock.expectOne(ASSET_URL).flush(RAW_INDEX);
    expect(results).toEqual([THROTTLE, null]);

    service.load('javascript', 'js-throttle').subscribe((evidence) => results.push(evidence));
    httpMock.expectNone(ASSET_URL);
    expect(results).toEqual([THROTTLE, null, THROTTLE]);
    httpMock.verify();
  });

  it('browser: does not cache a failed fetch, so the next task page tries again', () => {
    const service = configure('browser', new TransferState(), () => of(null));
    const httpMock = TestBed.inject(HttpTestingController);
    const results: Array<TaskEvidence | null> = [];

    service.load('javascript', 'js-throttle').subscribe((evidence) => results.push(evidence));
    httpMock.expectOne(ASSET_URL).flush('unavailable', { status: 503, statusText: 'Service Unavailable' });
    expect(results).toEqual([null]);

    service.load('javascript', 'js-throttle').subscribe((evidence) => results.push(evidence));
    httpMock.expectOne(ASSET_URL).flush(RAW_INDEX);
    expect(results).toEqual([null, THROTTLE]);
    httpMock.verify();
  });
});
