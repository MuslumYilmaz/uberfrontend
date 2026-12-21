// Wrong (task 3): guards Load more and the observer with two refs, so a report during a Load more request sends a second request.
import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import './App.css';

export interface Item {
  id: string;
  title: string;
}

export interface Page {
  items: Item[];
  /** The cursor of the page after this one, or null when this is the last page. */
  nextCursor: string | null;
}

export interface FeedApi {
  /** Resolves with the page that starts at cursor. The first page needs START_CURSOR; an unknown cursor rejects. */
  fetchItems(cursor: string): Promise<Page>;
}

/** The cursor of the first page. */
export const START_CURSOR = 'start';

export type Scenario = 'normal' | 'empty' | 'down' | 'flaky';

const PEOPLE = ['Ada', 'Ben', 'Chen', 'Dee', 'Eli', 'Fay', 'Gus', 'Hana', 'Ivo', 'Jun', 'Kai', 'Lea', 'Mo', 'Nia', 'Omar', 'Pia'];
const person = (n: number): Item => ({ id: `p${n}`, title: PEOPLE[n - 1] });
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => person(from + i));

/**
 * The pages, by cursor. A cursor is a name the server picks, so only nextCursor tells you the next one. The third page
 * repeats two people of the second, at its start and in its middle, as pages of a live list can.
 */
const PAGES: Record<string, Page & { ms: number }> = {
  [START_CURSOR]: { items: range(1, 5), nextCursor: 'mango', ms: 300 },
  mango: { items: range(6, 10), nextCursor: 'olive', ms: 250 },
  olive: { items: [person(10), person(11), person(8), ...range(12, 14)], nextCursor: 'pecan', ms: 350 },
  pecan: { items: range(15, 16), nextCursor: null, ms: 200 },
};

/** Given: what the panel shows. Nothing in your code needs to read or write it. */
interface Stats {
  requests: string[];
  inFlight: number;
  maxInFlight: number;
  scrollListeners: number;
  observed: number;
}

type Spy = { stats: Stats; version: number; listeners: Set<() => void>; observers: Set<FakeIntersectionObserver> };
const spyWindow = window as unknown as { __cursorListSpy?: Spy };
const spy: Spy = (spyWindow.__cursorListSpy ??= {
  stats: { requests: [], inFlight: 0, maxInFlight: 0, scrollListeners: 0, observed: 0 },
  version: 0,
  listeners: new Set(),
  observers: new Set(),
});
// A preview that keeps its window between edits runs this file again: each run starts from zero.
spy.stats = { requests: [], inFlight: 0, maxInFlight: 0, scrollListeners: 0, observed: 0 };
spy.observers.clear();

function changed() {
  spy.version += 1;
  spy.listeners.forEach((listener) => listener());
}

/**
 * Given: a fake server for one scenario. Each request takes the page's own time, from 200 to 350 ms. Down fails the
 * first request for the first page, and Flaky fails the first request for the second page; both work on a retry.
 */
export function createFeedApi(scenario: Scenario): FeedApi {
  const failOnce = new Set(scenario === 'down' ? [START_CURSOR] : scenario === 'flaky' ? ['mango'] : []);
  spy.stats = { ...spy.stats, requests: [], inFlight: 0, maxInFlight: 0 };
  return {
    fetchItems(cursor) {
      const stats = spy.stats;
      stats.requests.push(cursor);
      stats.inFlight += 1;
      stats.maxInFlight = Math.max(stats.maxInFlight, stats.inFlight);
      changed();
      const page = scenario === 'empty' && cursor === START_CURSOR ? { items: [], nextCursor: null, ms: 300 } : PAGES[cursor];
      return new Promise((resolve, reject) => {
        window.setTimeout(
          () => {
            stats.inFlight -= 1;
            changed();
            if (!page) reject(new Error(`Unknown cursor: ${cursor}`));
            else if (failOnce.delete(cursor)) reject(new Error('Request failed'));
            else resolve({ items: page.items.map((item) => ({ ...item })), nextCursor: page.nextCursor });
          },
          page ? page.ms : 100,
        );
      });
    },
  };
}

/**
 * Given: this preview replaces IntersectionObserver with a stand-in, because a preview frame does not scroll the way a
 * page does. It is used exactly like the real one. Like the real one, it reports each element once soon after
 * observe(), as not intersecting here. After that it reports only when you press Reach the end (every observed
 * element intersects), Reach the end twice (the same report twice in a row) or Leave the end (none intersects).
 */
class FakeIntersectionObserver {
  readonly root = null;
  readonly rootMargin: string;
  readonly thresholds: ReadonlyArray<number>;
  private readonly callback: IntersectionObserverCallback;
  private readonly targets = new Set<Element>();

  constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit = {}) {
    this.callback = callback;
    this.rootMargin = options.rootMargin ?? '0px';
    this.thresholds = ([] as number[]).concat(options.threshold ?? 0);
    spy.observers.add(this);
  }

  observe(target: Element) {
    if (this.targets.has(target)) return;
    this.targets.add(target);
    countObserved();
    queueMicrotask(() => {
      if (this.targets.has(target)) this.callback([entry(target, false)], this as unknown as IntersectionObserver);
    });
  }

  unobserve(target: Element) {
    this.targets.delete(target);
    countObserved();
  }

  disconnect() {
    this.targets.clear();
    countObserved();
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  report(isIntersecting: boolean) {
    if (this.targets.size === 0) return;
    this.callback(
      [...this.targets].map((target) => entry(target, isIntersecting)),
      this as unknown as IntersectionObserver,
    );
  }

  get size() {
    return this.targets.size;
  }
}

function entry(target: Element, isIntersecting: boolean): IntersectionObserverEntry {
  const box = target.getBoundingClientRect();
  return {
    target,
    isIntersecting,
    intersectionRatio: isIntersecting ? 1 : 0,
    boundingClientRect: box,
    intersectionRect: isIntersecting ? box : new DOMRect(),
    rootBounds: null,
    time: performance.now(),
  };
}

function countObserved() {
  spy.stats.observed = [...spy.observers].reduce((sum, observer) => sum + observer.size, 0);
  changed();
}

function reportAll(isIntersecting: boolean) {
  spy.observers.forEach((observer) => observer.report(isIntersecting));
}

(window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeIntersectionObserver;

/**
 * Given: counts every scroll, wheel or resize listener added from now on, on window, on document or on any element,
 * outside React's own root.
 */
type AddListener = (type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) => void;
const spyState = window as unknown as { __cursorListSpied?: true; __cursorListInside?: boolean };
function spied(add: AddListener, fixedTarget?: EventTarget): AddListener {
  return function (this: EventTarget, type, listener, options) {
    const target = fixedTarget ?? this;
    if (!spyState.__cursorListInside && (type === 'scroll' || type === 'wheel' || type === 'resize') && target !== document.getElementById('root')) {
      spy.stats.scrollListeners += 1;
      changed();
    }
    const outer = spyState.__cursorListInside;
    spyState.__cursorListInside = true;
    try {
      return add.call(target, type, listener, options);
    } finally {
      spyState.__cursorListInside = outer;
    }
  };
}
if (!spyState.__cursorListSpied) {
  spyState.__cursorListSpied = true;
  EventTarget.prototype.addEventListener = spied(EventTarget.prototype.addEventListener);
  // A preview may give window and document their own addEventListener; those are watched too.
  for (const target of [window, document] as EventTarget[]) {
    if (Object.prototype.hasOwnProperty.call(target, 'addEventListener')) target.addEventListener = spied(target.addEventListener, target);
  }
}

const subscribe = (listener: () => void) => {
  spy.listeners.add(listener);
  return () => {
    spy.listeners.delete(listener);
  };
};
const readVersion = () => spy.version;

type Status = 'loading' | 'ready' | 'failed';

/** Adds the people of a page who are not on the list yet, each where they first appeared. */
function appendNew(current: Item[], incoming: Item[]): Item[] {
  const seen = new Set(current.map((item) => item.id));
  const added = incoming.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
  return added.length > 0 ? [...current, ...added] : current;
}

export function CursorList({ api }: { api: FeedApi }) {
  const [items, setItems] = useState<Item[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(START_CURSOR);
  const [status, setStatus] = useState<Status>('loading');
  const busy = useRef(false);
  const buttonBusy = useRef(false);
  const mounted = useRef(true);
  const cursorRef = useRef<string | null>(START_CURSOR);
  const sentinel = useRef<HTMLDivElement>(null);

  const load = useCallback(
    (cursor: string, fromButton = false) => {
      const guard = fromButton ? buttonBusy : busy;
      if (guard.current) return;
      guard.current = true;
      setStatus('loading');
      api.fetchItems(cursor).then(
        (page) => {
          guard.current = false;
          if (!mounted.current) return;
          cursorRef.current = page.nextCursor;
          setItems((current) => appendNew(current, page.items));
          setNextCursor(page.nextCursor);
          setStatus('ready');
        },
        () => {
          guard.current = false;
          if (!mounted.current) return;
          setStatus('failed');
        },
      );
    },
    [api],
  );

  useEffect(() => {
    mounted.current = true;
    load(START_CURSOR);
    return () => {
      mounted.current = false;
    };
  }, [load]);

  const hasMore = nextCursor !== null;
  useEffect(() => {
    const target = sentinel.current;
    if (!hasMore || !target) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const cursor = cursorRef.current;
        if (cursor !== null && entries.some((entry) => entry.isIntersecting)) load(cursor);
      },
      { rootMargin: '200px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, load]);

  const loadNext = () => {
    if (nextCursor !== null) load(nextCursor, true);
  };

  return (
    <section className="cursor-list" aria-label="People">
      <ul className="items">
        {items.map((item) => (
          <li key={item.id} className="item">
            {item.title}
          </li>
        ))}
      </ul>
      {hasMore && <div ref={sentinel} className="sentinel" aria-hidden="true" />}
      {status === 'loading' && (
        <p className="loading" role="status">
          Loading…
        </p>
      )}
      {status === 'failed' && (
        <div className="load-failed" role="alert">
          <p className="error">Could not load people.</p>
          <button type="button" className="retry" onClick={loadNext}>
            Retry
          </button>
        </div>
      )}
      {status !== 'failed' && hasMore && items.length > 0 && (
        <button type="button" className="load-more" onClick={loadNext} disabled={status === 'loading'}>
          Load more
        </button>
      )}
      {status === 'ready' && !hasMore && items.length > 0 && <p className="end">You have reached the end.</p>}
      {status === 'ready' && !hasMore && items.length === 0 && <p className="empty">No people yet.</p>}
    </section>
  );
}

const SCENARIOS: Array<[Scenario, string]> = [
  ['normal', 'Normal'],
  ['empty', 'No people'],
  ['down', 'First page fails once'],
  ['flaky', 'Second page fails once'],
];

/**
 * Given: the scenario switch, the buttons that drive the observer stand-in, and a panel that shows the requests, the
 * most requests in flight at once, how many elements are observed, and how many scroll listeners were added. Each
 * scenario gets a new server and a new list; Hide the list unmounts CursorList.
 */
export default function App() {
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [shown, setShown] = useState(true);
  const api = useMemo(() => createFeedApi(scenario), [scenario]);
  useSyncExternalStore(subscribe, readVersion);
  const { requests, maxInFlight, observed, scrollListeners } = spy.stats;

  return (
    <main className="app">
      <header className="app-header">
        <h1>Team directory</h1>
        <label className="scenario-label">
          Server
          <select className="scenario" value={scenario} onChange={(event) => setScenario(event.target.value as Scenario)}>
            {SCENARIOS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </header>
      <section className="panel" aria-label="Test panel">
        <div className="panel-buttons">
          <button type="button" className="reach-end" onClick={() => reportAll(true)}>
            Reach the end
          </button>
          <button
            type="button"
            className="reach-end-twice"
            onClick={() => {
              reportAll(true);
              reportAll(true);
            }}
          >
            Reach the end twice
          </button>
          <button type="button" className="leave-end" onClick={() => reportAll(false)}>
            Leave the end
          </button>
          <button type="button" className="toggle-list" onClick={() => setShown((value) => !value)}>
            {shown ? 'Hide the list' : 'Show the list'}
          </button>
        </div>
        <p className="request-log">Requests: {requests.length ? requests.join(', ') : 'none'}</p>
        <p className="max-in-flight">Most requests at once: {maxInFlight}</p>
        <p className="observed-count">Observed: {observed}</p>
        <p className="listener-count">Scroll listeners added: {scrollListeners}</p>
      </section>
      {shown && <CursorList key={scenario} api={api} />}
    </main>
  );
}
