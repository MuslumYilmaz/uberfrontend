import { TestBed } from '@angular/core/testing';
import { Event as RouterEvent, NavigationEnd, NavigationStart, Router, Scroll } from '@angular/router';
import { Subject } from 'rxjs';
import { ScrollReturnService } from './scroll-return.service';

describe('ScrollReturnService', () => {
  let events: Subject<RouterEvent>;
  let page: HTMLElement;
  let scrollTo: jasmine.Spy;
  let stop: () => void;

  const arrive = (position: [number, number] | null) => events.next(new Scroll(new NavigationEnd(3, '/coding', '/coding'), position, null));
  /** Lets the page grow, as it does when a list loads its rows, and waits until the browser reports it. */
  const grow = async () => {
    page.style.height = `${page.offsetHeight + 500}px`;
    await new Promise((resolve) => setTimeout(resolve, 60));
  };

  beforeEach(() => {
    events = new Subject<RouterEvent>();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events } }] });
    page = document.createElement('div');
    page.className = 'fa-app-root';
    page.style.height = '100px';
    document.body.appendChild(page);
    scrollTo = spyOn(window, 'scrollTo');
    stop = TestBed.inject(ScrollReturnService).start();
  });

  afterEach(() => {
    stop();
    page.remove();
  });

  it('returns to the place the reader left once the page is tall enough', async () => {
    arrive([0, 600]);
    await grow();

    expect(scrollTo).toHaveBeenCalledWith({ top: 600, behavior: 'instant' });
  });

  it('leaves the page to the reader as soon as they move it', async () => {
    for (const input of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      arrive([0, 600]);
      window.dispatchEvent(new Event(input));
      scrollTo.calls.reset();
      await grow();

      expect(scrollTo).withContext(input).not.toHaveBeenCalled();
    }
  });

  it('stops with the next navigation', async () => {
    arrive([0, 600]);
    events.next(new NavigationStart(4, '/pricing'));
    scrollTo.calls.reset();
    await grow();

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('gives the browser its own restoration back while another document is open', () => {
    const before = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
    expect(history.scrollRestoration).toBe('auto');
    // A first show is no return.
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false }));
    expect(history.scrollRestoration).toBe('auto');
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    expect(history.scrollRestoration).toBe('manual');
    history.scrollRestoration = before;
  });

  it('leaves new visits and returns to the top alone', async () => {
    arrive(null);
    await grow();
    arrive([0, 0]);
    await grow();

    expect(scrollTo).not.toHaveBeenCalled();
  });
});
