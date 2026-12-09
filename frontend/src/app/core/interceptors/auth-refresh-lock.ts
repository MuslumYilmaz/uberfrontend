import { isPlatformBrowser } from '@angular/common';
import { InjectionToken, NgZone, PLATFORM_ID, inject } from '@angular/core';
import { Observable, defer } from 'rxjs';

/** The part of the Web Locks API (`navigator.locks`) that the session refresh uses. */
export interface AuthRefreshLockManager {
  request(name: string, options: { signal: AbortSignal }, callback: () => Promise<void>): Promise<unknown>;
}

/**
 * The tabs of one browser share one refresh cookie, so they take turns refreshing the session
 * under this lock. Null where Web Locks are unavailable (the server, insecure origins, older
 * browsers); the refresh then runs without the lock, and the server's grace window for the
 * previous refresh secret covers tabs that refresh at the same time.
 */
export const AUTH_REFRESH_LOCK = new InjectionToken<AuthRefreshLockManager | null>('AUTH_REFRESH_LOCK', {
  providedIn: 'root',
  factory: () => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return null;
    const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
    return locks && typeof locks.request === 'function' ? locks : null;
  },
});

export const AUTH_REFRESH_LOCK_NAME = 'fa:auth:refresh';

/**
 * Runs `work` once this tab holds the refresh lock and releases the lock when `work` completes
 * or fails. If the lock is not granted within `maxWaitMs`, or the lock API fails, `work` runs
 * without the lock. Unsubscribing does not cancel `work`: a refresh dropped halfway could leave
 * the browser without the cookies the server has already rotated.
 */
export function withAuthRefreshLock<T>(
  lock: AuthRefreshLockManager | null,
  zone: NgZone,
  maxWaitMs: number,
  work: () => Observable<T>,
): Observable<T> {
  if (!lock) return defer(work);

  return new Observable<T>((subscriber) => {
    let started = false;

    // The browser calls the lock callback outside Angular's zone. The work runs inside it again,
    // so change detection sees the responses.
    const start = (): Promise<void> => {
      started = true;
      return new Promise<void>((release) => {
        zone.run(() => {
          defer(work).subscribe({
            next: (value) => subscriber.next(value),
            error: (error: unknown) => {
              release();
              subscriber.error(error);
            },
            complete: () => {
              release();
              subscriber.complete();
            },
          });
        });
      });
    };

    const abort = new AbortController();
    const timer = zone.runOutsideAngular(() => setTimeout(() => abort.abort(), maxWaitMs));
    const runWithoutLock = () => {
      clearTimeout(timer);
      if (!started) void start();
    };

    let granted: Promise<unknown>;
    try {
      granted = lock.request(AUTH_REFRESH_LOCK_NAME, { signal: abort.signal }, () => {
        clearTimeout(timer);
        return start();
      });
    } catch {
      runWithoutLock();
      return;
    }
    // Rejects only when the lock was not granted: the wait timed out or the lock API failed.
    granted.catch(runWithoutLock);
  });
}
