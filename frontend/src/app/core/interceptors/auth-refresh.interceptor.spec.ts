import { HttpBackend, HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { Provider } from '@angular/core';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthSessionAuthorityService } from '../services/auth-session-authority.service';
import { AUTH_REFRESH_LOCK, AUTH_REFRESH_LOCK_NAME, AuthRefreshLockManager } from './auth-refresh-lock';
import { REFRESHED_AT_STORAGE_KEY, authRefreshInterceptor } from './auth-refresh.interceptor';
import { apiUrl } from '../utils/api-base';

describe('authRefreshInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authority: AuthSessionAuthorityService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthSessionAuthorityService,
        provideHttpClient(withInterceptors([authRefreshInterceptor])),
        provideHttpClientTesting(),
        // A browser without Web Locks: the refresh starts at once, without waiting for other tabs.
        { provide: AUTH_REFRESH_LOCK, useValue: null },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authority = TestBed.inject(AuthSessionAuthorityService);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('forces a sign out when refresh fails with an unrecoverable auth code', async () => {
    authority.noteSessionHintPresent();

    const requestPromise = firstValueFrom(
      http.get(apiUrl('/profile'), { withCredentials: true }),
    ).catch((error) => error);

    const protectedReq = httpMock.expectOne(apiUrl('/profile'));
    protectedReq.flush(
      { code: 'AUTH_INVALID', error: 'Invalid or expired token' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const refreshReq = httpMock.expectOne(apiUrl('/auth/refresh'));
    refreshReq.flush(
      { code: 'REFRESH_INVALID', error: 'Invalid or expired refresh session' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const error = await requestPromise;

    expect(error.status).toBe(401);
    expect(authority.state()).toBe('signed_out');
    expect(authority.hasSessionHint()).toBeFalse();
  });

  // Callers sign the user out on a 401, so a refresh that never got an answer about the session
  // must not reach them as one.
  for (const { name, status, settle } of [
    {
      name: 'is lost',
      status: 0,
      settle: (refresh: TestRequest) => refresh.error(new ProgressEvent('error')),
    },
    {
      name: 'answers 503',
      status: 503,
      settle: (refresh: TestRequest) => refresh.flush(null, { status: 503, statusText: 'Service Unavailable' }),
    },
    {
      name: 'is throttled',
      status: 429,
      settle: (refresh: TestRequest) => refresh.flush(
        { error: 'Too many requests' },
        { status: 429, statusText: 'Too Many Requests' },
      ),
    },
  ]) {
    it(`keeps the session when the refresh ${name}, and the next request recovers`, async () => {
      authority.noteSessionHintPresent();
      const signOut = spyOn(authority, 'forceSignOut').and.callThrough();

      const failed = firstValueFrom(http.get(apiUrl('/profile'))).catch((error) => error);
      httpMock.expectOne(apiUrl('/profile')).flush(
        { code: 'AUTH_INVALID', error: 'Invalid or expired token' },
        { status: 401, statusText: 'Unauthorized' },
      );
      settle(httpMock.expectOne(apiUrl('/auth/refresh')));

      expect((await failed).status).toBe(status);
      expect(signOut).not.toHaveBeenCalled();
      expect(authority.hasSessionHint()).toBeTrue();

      const recovered = firstValueFrom(http.get(apiUrl('/profile')));
      httpMock.expectOne(apiUrl('/profile')).flush(
        { code: 'AUTH_INVALID', error: 'Invalid or expired token' },
        { status: 401, statusText: 'Unauthorized' },
      );
      httpMock.expectOne(apiUrl('/auth/refresh')).flush({ ok: true });
      httpMock.expectOne(apiUrl('/profile')).flush({ page: 'profile' });

      expect(await recovered).toEqual(jasmine.objectContaining({ page: 'profile' }));
    });
  }

  it('reports the error of the retried request, not the expired token that led to it', async () => {
    authority.noteSessionHintPresent();

    const failed = firstValueFrom(http.post(apiUrl('/auth/change-password'), {})).catch((error) => error);
    httpMock.expectOne(apiUrl('/auth/change-password')).flush(
      { code: 'AUTH_INVALID', error: 'Invalid or expired token' },
      { status: 401, statusText: 'Unauthorized' },
    );
    httpMock.expectOne(apiUrl('/auth/refresh')).flush({ ok: true });
    httpMock.expectOne(apiUrl('/auth/change-password')).flush(
      { error: 'Invalid current password' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect((await failed).error).toEqual({ error: 'Invalid current password' });
    expect(authority.hasSessionHint()).toBeTrue();
  });

  it('deduplicates concurrent refresh attempts and retries waiting requests', async () => {
    authority.noteSessionHintPresent();

    const firstPromise = firstValueFrom(http.get(apiUrl('/dashboard'), { withCredentials: true }));
    const secondPromise = firstValueFrom(http.get(apiUrl('/profile'), { withCredentials: true }));

    const initialRequests = httpMock.match((request) =>
      request.method === 'GET' &&
      (request.url === apiUrl('/dashboard') || request.url === apiUrl('/profile'))
    );
    expect(initialRequests.length).toBe(2);

    for (const request of initialRequests) {
      request.flush(
        { code: 'AUTH_INVALID', error: 'Invalid or expired token' },
        { status: 401, statusText: 'Unauthorized' },
      );
    }

    const refreshRequests = httpMock.match(apiUrl('/auth/refresh'));
    expect(refreshRequests.length).toBe(1);
    refreshRequests[0].flush({ ok: true });

    const retried = httpMock.match((request) =>
      request.method === 'GET' &&
      (request.url === apiUrl('/dashboard') || request.url === apiUrl('/profile'))
    );
    expect(retried.length).toBe(2);
    retried.find((request) => request.request.url === apiUrl('/dashboard'))?.flush({ ok: true, page: 'dashboard' });
    retried.find((request) => request.request.url === apiUrl('/profile'))?.flush({ ok: true, page: 'profile' });

    const [first, second] = await Promise.all([firstPromise, secondPromise]);
    expect(first).toEqual(jasmine.objectContaining({ page: 'dashboard' }));
    expect(second).toEqual(jasmine.objectContaining({ page: 'profile' }));
  });
});

// Tabs of one browser share the refresh cookie. A refresh rotates it, so tabs that refresh at the
// same time present a secret the server has just replaced. These tests use the browser's real Web
// Locks, and the test itself plays another tab by holding the refresh lock.
describe('authRefreshInterceptor across the tabs of one browser', () => {
  const REFRESH_URL = apiUrl('/auth/refresh');
  const PROFILE_URL = apiUrl('/profile');
  const DASHBOARD_URL = apiUrl('/dashboard');
  const SESSION_EXPIRED = { code: 'AUTH_INVALID', error: 'Invalid or expired token' };
  const UNAUTHORIZED = { status: 401, statusText: 'Unauthorized' };

  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authority: AuthSessionAuthorityService;
  let backendCalls: (url: string) => number;
  let locksHeldByOtherTab: Array<() => void> = [];

  function setup(providers: Provider[] = []): void {
    TestBed.configureTestingModule({
      providers: [
        AuthSessionAuthorityService,
        provideHttpClient(withInterceptors([authRefreshInterceptor])),
        provideHttpClientTesting(),
        ...providers,
      ],
    });

    // A tab that loaded with a session, as the authority sees it at start-up.
    localStorage.setItem(AuthSessionAuthorityService.SESSION_HINT_KEY, '1');
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authority = TestBed.inject(AuthSessionAuthorityService);
    const handle = spyOn(TestBed.inject(HttpBackend), 'handle').and.callThrough();
    backendCalls = (url) => handle.calls.all().filter((call) => call.args[0].url === url).length;
  }

  /** Takes the refresh lock as the interceptor in another tab would; resolves with its release. */
  function holdLockAsOtherTab(): Promise<() => void> {
    return new Promise((held) => {
      void navigator.locks.request(AUTH_REFRESH_LOCK_NAME, () => new Promise<void>((release) => {
        locksHeldByOtherTab.push(release);
        held(release);
      }));
    });
  }

  function lockFreesWithin(ms: number): Promise<boolean> {
    return navigator.locks
      .request(AUTH_REFRESH_LOCK_NAME, { signal: AbortSignal.timeout(ms) }, () => true)
      .catch(() => false);
  }

  function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function waitForCalls(url: string, count: number): Promise<void> {
    const deadline = Date.now() + 2000;
    while (backendCalls(url) < count) {
      if (Date.now() > deadline) {
        throw new Error(`Expected ${count} request(s) to ${url}, saw ${backendCalls(url)}.`);
      }
      await sleep(5);
    }
  }

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    locksHeldByOtherTab.forEach((release) => release());
    locksHeldByOtherTab = [];
    httpMock.verify();
    localStorage.clear();
    document.cookie = 'csrf_token=; Max-Age=0; path=/';
  });

  it('waits while another tab refreshes, then only retries the request when that tab succeeded', async () => {
    setup();
    const releaseOtherTab = await holdLockAsOtherTab();

    const profile = firstValueFrom(http.get(PROFILE_URL, { withCredentials: true }));
    httpMock.expectOne(PROFILE_URL).flush(SESSION_EXPIRED, UNAUTHORIZED);

    await sleep(50);
    expect(backendCalls(REFRESH_URL)).toBe(0);

    // The other tab's refresh succeeded: its cookies are in the browser and it noted the time.
    localStorage.setItem(REFRESHED_AT_STORAGE_KEY, String(Date.now()));
    releaseOtherTab();

    await waitForCalls(PROFILE_URL, 2);
    httpMock.expectOne(PROFILE_URL).flush({ ok: true, page: 'profile' });

    expect(await profile).toEqual(jasmine.objectContaining({ page: 'profile' }));
    expect(backendCalls(REFRESH_URL)).toBe(0);
    expect(authority.state()).toBe('authenticated');
  });

  it('refreshes once after another tab lets go without refreshing, with the CSRF cookie of that moment', async () => {
    setup();
    // A refresh that finished before this tab needed one does not count.
    localStorage.setItem(REFRESHED_AT_STORAGE_KEY, String(Date.now() - 60_000));
    document.cookie = 'csrf_token=before-wait; path=/';
    const releaseOtherTab = await holdLockAsOtherTab();

    const dashboard = firstValueFrom(http.get(DASHBOARD_URL, { withCredentials: true }));
    const profile = firstValueFrom(http.get(PROFILE_URL, { withCredentials: true }));
    for (const request of httpMock.match((req) => req.url === DASHBOARD_URL || req.url === PROFILE_URL)) {
      request.flush(SESSION_EXPIRED, UNAUTHORIZED);
    }

    await sleep(50);
    expect(backendCalls(REFRESH_URL)).toBe(0);

    // Meanwhile the other tab signed out and in again, which set a new CSRF cookie.
    document.cookie = 'csrf_token=after-wait; path=/';
    releaseOtherTab();
    await waitForCalls(REFRESH_URL, 1);

    const refresh = httpMock.expectOne(REFRESH_URL);
    expect(refresh.request.headers.get('X-CSRF-Token')).toBe('after-wait');
    const flushedAt = Date.now();
    refresh.flush({ ok: true });
    // Tabs that waited behind this refresh read this time and retry instead of refreshing again.
    expect(Number(localStorage.getItem(REFRESHED_AT_STORAGE_KEY))).toBeGreaterThanOrEqual(flushedAt);

    httpMock.expectOne(DASHBOARD_URL).flush({ ok: true, page: 'dashboard' });
    httpMock.expectOne(PROFILE_URL).flush({ ok: true, page: 'profile' });
    expect(await dashboard).toEqual(jasmine.objectContaining({ page: 'dashboard' }));
    expect(await profile).toEqual(jasmine.objectContaining({ page: 'profile' }));
    expect(backendCalls(REFRESH_URL)).toBe(1);
  });

  it('refreshes without the lock after waiting 10 s for another tab', fakeAsync(() => {
    // The other tab never lets go, for example because its own refresh request hangs.
    const neverGranted: AuthRefreshLockManager = {
      request: (_name, { signal }) => new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      }),
    };
    setup([{ provide: AUTH_REFRESH_LOCK, useValue: neverGranted }]);

    let profile: unknown;
    http.get(PROFILE_URL, { withCredentials: true }).subscribe((body) => (profile = body));
    httpMock.expectOne(PROFILE_URL).flush(SESSION_EXPIRED, UNAUTHORIZED);

    tick(9_999);
    httpMock.expectNone(REFRESH_URL);

    tick(1);
    httpMock.expectOne(REFRESH_URL).flush({ ok: true });
    httpMock.expectOne(PROFILE_URL).flush({ ok: true, page: 'profile' });
    expect(profile).toEqual(jasmine.objectContaining({ page: 'profile' }));
  }));

  it('lets go of the lock when the refresh fails, so other tabs are not kept waiting', async () => {
    setup();
    const profile = firstValueFrom(http.get(PROFILE_URL, { withCredentials: true })).catch((error) => error);
    httpMock.expectOne(PROFILE_URL).flush(SESSION_EXPIRED, UNAUTHORIZED);

    await waitForCalls(REFRESH_URL, 1);
    httpMock.expectOne(REFRESH_URL).flush(
      { code: 'REFRESH_INVALID', error: 'Invalid or expired refresh session' },
      UNAUTHORIZED,
    );
    await profile;

    expect(authority.state()).toBe('signed_out');
    expect(await lockFreesWithin(1000)).toBeTrue();
  });
});
