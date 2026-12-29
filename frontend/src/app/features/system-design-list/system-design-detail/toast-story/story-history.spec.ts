import { Event as RouterEvent, NavigationSkipped, Router, Scroll } from '@angular/router';
import { Subject } from 'rxjs';
import { StoryHistory, StoryStep } from './story-history';

describe('StoryHistory', () => {
  let events: Subject<RouterEvent>;
  let steps: StoryStep[];
  let story: StoryHistory;
  let scrollTo: jasmine.Spy;
  let addressBefore: string;
  let stateBefore: unknown;

  /** Back or Forward, as the browser reports it. */
  const step = (state: unknown, address = location.href) => {
    history.replaceState(state, '', address);
    window.dispatchEvent(new PopStateEvent('popstate', { state }));
  };
  /** The router's answer to a step that leads to the address it is at. */
  const routerScrolls = async () => {
    events.next(new Scroll(new NavigationSkipped(2, location.pathname, ''), null, null));
    window.scrollTo(0, 0);
    await story.settled;
  };

  beforeEach(() => {
    addressBefore = location.href;
    stateBefore = history.state;
    events = new Subject<RouterEvent>();
    steps = [];
    scrollTo = spyOn(window, 'scrollTo');
    spyOnProperty(window, 'scrollY').and.returnValue(640);
    history.replaceState({ navigationId: 7 }, '');
    story = new StoryHistory({ events } as unknown as Router, (next) => steps.push(next));
  });

  afterEach(() => {
    story.destroy();
    history.replaceState(stateBefore, '', addressBefore);
  });

  it('adds one entry at the address of the guide, and keeps what the entry of the guide carries', () => {
    const entries = history.length;
    story.enter();
    story.enter();
    expect(history.length).toBe(Math.min(entries + 1, 50));
    expect(location.href).toBe(addressBefore);
    expect(history.state).toEqual(jasmine.objectContaining({ navigationId: 7 }));
  });

  it('closes on Back and opens again on Forward, and the guide stays at its place', async () => {
    story.enter();
    const inStory = history.state;

    step({ navigationId: 7 });
    expect(steps).toEqual([{ inStory: false, animated: true }]);
    await routerScrolls();
    expect(scrollTo.calls.mostRecent().args[0]).toEqual({ top: 640, behavior: 'instant' });

    step(inStory);
    expect(steps[1]).toEqual({ inStory: true, animated: true });
    await routerScrolls();
    expect(scrollTo.calls.mostRecent().args[0]).toEqual({ top: 640, behavior: 'instant' });
  });

  it('leaves the page to the router when the step leads to another address', async () => {
    story.enter();
    step({ navigationId: 6 }, '#before');
    expect(steps).toEqual([{ inStory: false, animated: false }]);
    await story.settled;
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does not wait for a router that gives no answer, and leaves the page alone then', async () => {
    story.enter();
    step({ navigationId: 7 });
    await story.settled;
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does not touch the window when the story was never open, because the server has none', () => {
    const removed = spyOn(window, 'removeEventListener');
    story.destroy();
    expect(removed).not.toHaveBeenCalled();
  });

  it('goes back only from its own entry', () => {
    const back = spyOn(history, 'back');
    expect(story.leave()).toBeFalse();
    story.enter();
    expect(story.leave()).toBeTrue();
    expect(back).toHaveBeenCalledTimes(1);
  });
});
