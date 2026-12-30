import { HttpBackend, HttpClient, HttpErrorResponse, HttpHeaders, HttpInterceptorFn } from '@angular/common/http';
import { NgZone, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, finalize, map, shareReplay, switchMap, tap } from 'rxjs/operators';
import { apiUrl, getApiRoot } from '../utils/api-base';
import { AuthSessionAuthorityService } from '../services/auth-session-authority.service';
import { AUTH_REFRESH_LOCK, AuthRefreshLockManager, withAuthRefreshLock } from './auth-refresh-lock';

const API_ROOT = getApiRoot();
const REFRESH_URL = apiUrl('/auth/refresh');
const SESSION_ERRORS = new Set(['Missing token', 'Invalid or expired token']);
const SESSION_ERROR_CODES = new Set(['AUTH_MISSING', 'AUTH_INVALID']);
const UNRECOVERABLE_REFRESH_CODES = new Set(['REFRESH_MISSING', 'REFRESH_INVALID', 'AUTH_CSRF_INVALID']);
// When a refresh last succeeded in any tab of this browser, in epoch milliseconds.
export const REFRESHED_AT_STORAGE_KEY = 'fa:auth:refreshed-at';
// How long a tab waits for another tab's refresh before it refreshes without the lock. The server
// accepts the previous refresh secret for 30 s after a rotation (AUTH_REFRESH_REUSE_GRACE_MS), so
// a tab that stops waiting is still inside that window: keep this well below 30 s.
const REFRESH_LOCK_WAIT_MS = 10_000;

let refreshInFlight$: Observable<{ ok: boolean }> | null = null;

function isApiRequest(url: string): boolean {
  if (!API_ROOT) return false;
  return url.startsWith(API_ROOT);
}

function isRefreshRequest(url: string): boolean {
  return url === REFRESH_URL;
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie.split(';').map((part) => part.trim());
  const hit = parts.find((part) => part.startsWith(`${name}=`));
  if (!hit) return null;
  try {
    return decodeURIComponent(hit.slice(name.length + 1));
  } catch {
    return hit.slice(name.length + 1);
  }
}

function extractErrorCode(err: HttpErrorResponse): string {
  return String(err.error?.code || '').trim();
}

function extractErrorMessage(err: HttpErrorResponse): string {
  return String(err.error?.error || '').trim();
}

function shouldAttemptRefresh(
  req: { url: string },
  err: unknown,
  authAuthority: AuthSessionAuthorityService,
): err is HttpErrorResponse {
  if (!(err instanceof HttpErrorResponse)) return false;
  if (err.status !== 401) return false;
  if (!isApiRequest(req.url) || isRefreshRequest(req.url)) return false;
  if (!authAuthority.hasSessionHint()) return false;

  const code = extractErrorCode(err);
  if (SESSION_ERROR_CODES.has(code)) return true;

  return SESSION_ERRORS.has(extractErrorMessage(err));
}

function shouldForceSignOut(err: unknown): boolean {
  if (!(err instanceof HttpErrorResponse)) return false;
  if (err.status !== 401 && err.status !== 403) return false;

  const code = extractErrorCode(err);
  if (code && UNRECOVERABLE_REFRESH_CODES.has(code)) return true;

  const message = extractErrorMessage(err);
  return message === 'Missing refresh token' || message === 'Invalid or expired refresh session';
}

function getRefreshHeaders(): HttpHeaders {
  let headers = new HttpHeaders();
  const csrf = readCookie('csrf_token');
  if (csrf) {
    headers = headers.set('X-CSRF-Token', csrf);
  }
  return headers;
}

function refreshedSince(since: number): boolean {
  try {
    const refreshedAt = Number(localStorage.getItem(REFRESHED_AT_STORAGE_KEY));
    return Number.isFinite(refreshedAt) && refreshedAt >= since;
  } catch {
    return false;
  }
}

function noteRefreshed(): void {
  try {
    localStorage.setItem(REFRESHED_AT_STORAGE_KEY, String(Date.now()));
  } catch {
    // Without storage, tabs that waited refresh again one after another, which the server accepts.
  }
}

function postRefresh(rawHttp: HttpClient): Observable<unknown> {
  // Built only now, after any wait for the lock, so the CSRF header matches the current cookie.
  return rawHttp
    .post(REFRESH_URL, {}, {
      withCredentials: true,
      headers: getRefreshHeaders(),
    })
    .pipe(tap(() => noteRefreshed()));
}

function refreshSession(rawHttp: HttpClient, lock: AuthRefreshLockManager | null, zone: NgZone) {
  if (!refreshInFlight$) {
    const neededAt = Date.now();
    refreshInFlight$ = withAuthRefreshLock(lock, zone, REFRESH_LOCK_WAIT_MS, () =>
      // Another tab may have refreshed while this one waited. Its cookies are already in the
      // browser, so this tab only retries. Rotating again would leave a request still on its way
      // with the first secret two rotations behind, and the server revokes the session for that.
      refreshedSince(neededAt) ? of(null) : postRefresh(rawHttp),
    ).pipe(
      map(() => ({ ok: true })),
      finalize(() => {
        refreshInFlight$ = null;
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

  return refreshInFlight$;
}

export const authRefreshInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isApiRequest(req.url) || isRefreshRequest(req.url)) {
    return next(req);
  }

  const rawHttp = new HttpClient(inject(HttpBackend));
  const authAuthority = inject(AuthSessionAuthorityService);
  const refreshLock = inject(AUTH_REFRESH_LOCK);
  const zone = inject(NgZone);

  return next(req).pipe(
    catchError((err) => {
      if (!shouldAttemptRefresh(req, err, authAuthority)) {
        return throwError(() => err);
      }

      authAuthority.markRefreshing();
      return refreshSession(rawHttp, refreshLock, zone).pipe(
        switchMap(() => next(req).pipe(
          tap(() => authAuthority.finishRefresh()),
        )),
        catchError((refreshErr) => {
          if (shouldForceSignOut(refreshErr)) {
            authAuthority.forceSignOut('session_expired');
            return throwError(() => err);
          }
          // Callers read a 401 as "the session has ended". A refresh that was lost, throttled or
          // answered with a server error says nothing about the session, so pass on what happened.
          return throwError(() => refreshErr);
        })
      );
    })
  );
};
