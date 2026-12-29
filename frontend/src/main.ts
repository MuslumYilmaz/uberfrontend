import { bootstrapApplication } from '@angular/platform-browser';
import { NavigationError, Router } from '@angular/router';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { environment } from './environments/environment';

const CHUNK_RELOAD_SESSION_KEY = 'c';
const CANONICAL_HOST = 'frontendatlas.com';
const WWW_CANONICAL_HOST = 'www.frontendatlas.com';

function enforceCanonicalOrigin(): void {
  if (typeof window === 'undefined') return;
  if (!environment.production) return;

  const { protocol, hostname, pathname, search, hash } = window.location;
  const normalizedHost = String(hostname || '').toLowerCase();
  const forceHost = normalizedHost === WWW_CANONICAL_HOST;
  const forceHttps = protocol === 'http:' && (normalizedHost === CANONICAL_HOST || forceHost);
  if (!forceHost && !forceHttps) return;

  const target = `https://${CANONICAL_HOST}${pathname}${search}${hash}`;
  window.location.replace(target);
}

function isLostFile(reason: unknown): boolean {
  const msg = String((reason as any)?.message ?? reason ?? '').toLowerCase();
  return msg.includes('dynamically imported module')
    || msg.includes('chunkloaderror')
    || msg.includes('loading chunk')
    || msg.includes('module script failed');
}

function installChunkLoadRecovery(): void {
  if (typeof window === 'undefined' || !environment.production) return;

  const maybeRecover = (reason: unknown) => {
    if (!isLostFile(reason)) return;
    try {
      if (window.sessionStorage.getItem(CHUNK_RELOAD_SESSION_KEY)) return;
      window.sessionStorage.setItem(CHUNK_RELOAD_SESSION_KEY, '1');
    } catch {
      // ignore session storage failures
    }
    window.location.reload();
  };

  window.addEventListener('unhandledrejection', (event) => {
    maybeRecover((event as PromiseRejectionEvent).reason);
  });

  window.addEventListener('error', (event) => {
    const err = event as ErrorEvent;
    maybeRecover(err.error ?? err.message);
  }, true);
}

/**
 * A release replaces the files of the one before it, so a tab that stayed open cannot load the code of a page it has
 * not shown yet. The router stays where it is then, and a pressed link would do nothing. The server has the page.
 */
function openLostPagesFromServer(router: Router): void {
  if (!environment.production) return;

  router.events.subscribe((event) => {
    // The first navigation is the page this document came for: asking for it again might never end.
    if (!(event instanceof NavigationError) || event.id === 1 || !isLostFile(event.error)) return;
    // Without a connection the page on the screen is all the reader has.
    if (!window.navigator.onLine) return;

    // Back and Forward count as replacing too: the browser is on their entry already.
    if (router.getCurrentNavigation()?.extras.replaceUrl) window.location.replace(event.url);
    else window.location.assign(event.url);
  });
}

enforceCanonicalOrigin();
installChunkLoadRecovery();

bootstrapApplication(AppComponent, appConfig)
  .then((app) => openLostPagesFromServer(app.injector.get(Router)))
  .catch((err) => console.error(err));
