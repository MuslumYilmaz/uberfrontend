import { ViewportScroller } from '@angular/common';
import { DOCUMENT, Injectable, NgZone, inject } from '@angular/core';
import { NavigationEnd, NavigationError, NavigationStart, Router, Scroll } from '@angular/router';

/** How long a page may take to reach the height it had when the reader left it. */
const SETTLE_MS = 4000;
/** What a reader does to move the page. After any of these the position is theirs. */
const READER_INPUT = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/**
 * Back and Forward return to the place the reader left. The router scrolls there once, right after the navigation, when
 * a list that loads its rows or a guide that loads its article is still too short, and the browser stops at its end.
 * This holds the position while the page grows, until the reader moves it, leaves, or the time is up.
 *
 * A page that is left for another document (a reload, a payment, a row pressed before the app answers) gets the
 * browser's own restoration back, which the router turns off. The router remembers a position under the number of a
 * navigation, and counts from 1 again in each document, so an entry from before a reload has the number of another
 * page: it opens at its top, or at its section.
 */
@Injectable({ providedIn: 'root' })
export class ScrollReturnService {
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);
  private readonly doc = inject(DOCUMENT);
  private readonly scroller = inject(ViewportScroller);
  private release: (() => void) | null = null;
  /** Marks the history entries that this document makes. */
  private readonly visit = Math.random();
  /** Whether Back or Forward opens such an entry. */
  private known = false;

  /** Starts listening. Returns the function that stops it. */
  start(): () => void {
    const view = this.doc.defaultView;
    const events = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.letGo();
        this.known = event.restoredState?.['visit'] === this.visit;
      } else if (event instanceof NavigationEnd) {
        view?.history.replaceState({ ...view.history.state, visit: this.visit }, '');
      } else if (event instanceof NavigationError && !this.router.navigated) {
        // When the first navigation fails, the router writes "/" into the address. A lost connection does that, and in
        // Firefox a link followed before the page's code is there: a reload or Back would then open the home page.
        view?.history.replaceState(view.history.state, '', event.url);
      } else if (event instanceof Scroll && event.position) {
        // Only Back and Forward carry a position.
        if (this.known) this.hold(event.position[1]);
        // The router scrolls right after this event.
        else queueMicrotask(() => this.toTop(event.anchor));
      }
    });
    const onLeave = () => this.scroller.setHistoryScrollRestoration('auto');
    // The browser may bring the page back as it was, with the app still running.
    const onReturn = (event: PageTransitionEvent) => {
      if (event.persisted) this.scroller.setHistoryScrollRestoration('manual');
    };
    view?.addEventListener('pagehide', onLeave);
    view?.addEventListener('pageshow', onReturn);
    return () => {
      events.unsubscribe();
      view?.removeEventListener('pagehide', onLeave);
      view?.removeEventListener('pageshow', onReturn);
      this.letGo();
    };
  }

  private letGo(): void {
    this.release?.();
    this.release = null;
  }

  private toTop(section: string | null): void {
    if (section) this.scroller.scrollToAnchor(section);
    else this.scroller.scrollToPosition([0, 0], { behavior: 'instant' });
  }

  private hold(top: number): void {
    this.letGo();
    const view = this.doc.defaultView;
    // The shell grows with the page; html and body keep the height of the window.
    const page = this.doc.querySelector('.fa-app-root');
    if (!view || !page || top <= 0 || typeof ResizeObserver === 'undefined') return;

    this.zone.runOutsideAngular(() => {
      const observer = new ResizeObserver(() => {
        if (Math.abs(view.scrollY - top) > 1) view.scrollTo({ top, behavior: 'instant' });
      });
      const letGo = () => this.letGo();
      const timer = view.setTimeout(letGo, SETTLE_MS);
      READER_INPUT.forEach((type) => view.addEventListener(type, letGo, { capture: true, passive: true }));
      this.release = () => {
        observer.disconnect();
        view.clearTimeout(timer);
        READER_INPUT.forEach((type) => view.removeEventListener(type, letGo, { capture: true }));
      };
      observer.observe(page);
    });
  }
}
