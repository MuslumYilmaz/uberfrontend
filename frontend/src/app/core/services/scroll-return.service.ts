import { ViewportScroller } from '@angular/common';
import { DOCUMENT, Injectable, NgZone, inject } from '@angular/core';
import { NavigationStart, Router, Scroll } from '@angular/router';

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
 * browser's own restoration back, which the router turns off.
 */
@Injectable({ providedIn: 'root' })
export class ScrollReturnService {
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);
  private readonly doc = inject(DOCUMENT);
  private readonly scroller = inject(ViewportScroller);
  private release: (() => void) | null = null;

  /** Starts listening. Returns the function that stops it. */
  start(): () => void {
    const events = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) this.letGo();
      // Only Back and Forward carry a position.
      else if (event instanceof Scroll && event.position) this.hold(event.position[1]);
    });
    const view = this.doc.defaultView;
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
