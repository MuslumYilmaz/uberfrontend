import { ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Event as RouterEvent, NavigationEnd, NavigationError, NavigationStart, Router, Scroll } from '@angular/router';
import { Subject } from 'rxjs';
import { ScrollReturnService } from './scroll-return.service';

describe('ScrollReturnService', () => {
  let events: Subject<RouterEvent>;
  let router: { events: Subject<RouterEvent>; navigated: boolean };
  let page: HTMLElement;
  let scrollTo: jasmine.Spy;
  let stop: () => void;
  let stateBefore: unknown;

  /** Opens a page in this document, and returns the state of its history entry. */
  const visit = () => {
    history.replaceState({ navigationId: 3, filters: 'react' }, '');
    events.next(new NavigationEnd(3, '/coding', '/coding'));
    return history.state;
  };
  /** Back or Forward to an entry, as the router reports it: with the position it has under the entry's number. */
  const arrive = (position: [number, number] | null, { state = visit(), anchor = null as string | null } = {}) => {
    const end = new NavigationEnd(5, '/coding', '/coding');
    events.next(new NavigationStart(5, '/coding', 'popstate', state));
    events.next(end);
    events.next(new Scroll(end, position, anchor));
  };
  /** Lets the page grow, as it does when a list loads its rows, and waits until the browser reports it. */
  const grow = async () => {
    page.style.height = `${page.offsetHeight + 500}px`;
    await new Promise((resolve) => setTimeout(resolve, 60));
  };

  beforeEach(() => {
    stateBefore = history.state;
    events = new Subject<RouterEvent>();
    router = { events, navigated: false };
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: router }] });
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
    history.replaceState(stateBefore, '');
  });

  it('returns to the place the reader left once the page is tall enough', async () => {
    arrive([0, 600]);
    await grow();

    expect(scrollTo).toHaveBeenCalledWith({ top: 600, behavior: 'instant' });
  });

  it('opens a page from before a reload at its top or section: the router gives its number to another page now', async () => {
    const scroller = TestBed.inject(ViewportScroller);
    const toAnchor = spyOn(scroller, 'scrollToAnchor');
    for (const state of [{ navigationId: 3 }, { ...visit(), visit: 0.5 }, null]) {
      scrollTo.calls.reset();
      arrive([0, 600], { state });
      // The router's own scroll follows this event in the same task.
      window.scrollTo({ top: 600 });
      await grow();
      expect(scrollTo.calls.mostRecent().args[0] as unknown).toEqual({ top: 0, left: 0, behavior: 'instant' });
    }
    expect(toAnchor).not.toHaveBeenCalled();

    arrive([0, 600], { state: { navigationId: 3 }, anchor: 'rounds' });
    await grow();
    expect(toAnchor).toHaveBeenCalledOnceWith('rounds');
  });

  it('keeps what else a history entry carries', () => {
    expect(visit()).toEqual(jasmine.objectContaining({ navigationId: 3, filters: 'react' }));
  });

  it('puts the address back when the first navigation fails, and only then', () => {
    const replace = spyOn(history, 'replaceState');
    events.next(new NavigationError(1, '/coding?tech=react', new Error('lost connection')));
    expect(replace).toHaveBeenCalledOnceWith(history.state, '', '/coding?tech=react');

    // Later the router returns to the address of the page that is still open, which is right.
    replace.calls.reset();
    router.navigated = true;
    events.next(new NavigationError(2, '/pricing', new Error('lost connection')));
    expect(replace).not.toHaveBeenCalled();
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
