// Wrong (task 4): removes the stale warning on any event, a status included, instead of only on the next location.
import React, { useEffect, useState, useSyncExternalStore } from 'react';
import './App.css';

export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'picked_up' | 'arriving' | 'delivered';

/** The data of a location event: the courier on a 10 × 10 block grid, newest seq last. */
export interface LocationUpdate {
  seq: number;
  x: number;
  y: number;
  etaMinutes: number;
}

export type Scenario = 'steady' | 'out-of-order' | 'drop' | 'stall' | 'unavailable';

/** How long without a new location before it may be out of date. Shortened for the preview. */
export const STALE_MS = 1000;

/** The order this screen tracks. */
export const ORDER_ID = 'A-1042';

type Step =
  | { at: number; kind: 'open' }
  | { at: number; kind: 'status'; id: string; status: OrderStatus }
  | { at: number; kind: 'location'; id: string; update: LocationUpdate }
  | { at: number; kind: 'drop' }
  | { at: number; kind: 'fail' }
  | { at: number; kind: 'end' };

const status = (at: number, id: number, value: OrderStatus): Step => ({ at, kind: 'status', id: String(id), status: value });
const location = (at: number, id: number, seq: number, x: number, y: number, etaMinutes: number): Step => ({ at, kind: 'location', id: String(id), update: { seq, x, y, etaMinutes } });

/** What the server sends in each scenario, in milliseconds after the stream is opened. */
const SCRIPTS: Record<Exclude<Scenario, 'unavailable'>, Step[]> = {
  steady: [
    { at: 300, kind: 'open' },
    status(400, 1, 'placed'),
    status(600, 2, 'confirmed'),
    location(750, 3, 1, 2, 3, 12),
    status(900, 4, 'preparing'),
    location(1050, 5, 2, 3, 3, 10),
    status(1200, 6, 'picked_up'),
    location(1350, 7, 3, 5, 4, 7),
    location(1550, 8, 4, 6, 6, 4),
    status(1700, 9, 'arriving'),
    location(1850, 10, 5, 8, 7, 1),
    status(2000, 11, 'delivered'),
    { at: 2300, kind: 'end' },
  ],
  // Events can arrive late: preparing again after picked_up, and seq 2 after seq 4.
  'out-of-order': [
    { at: 300, kind: 'open' },
    status(400, 1, 'placed'),
    status(600, 2, 'confirmed'),
    location(750, 3, 1, 2, 3, 12),
    status(900, 4, 'preparing'),
    location(1050, 5, 3, 5, 4, 7),
    status(1200, 6, 'picked_up'),
    status(1350, 7, 'preparing'),
    location(1500, 8, 4, 6, 6, 4),
    location(1650, 9, 2, 3, 3, 10),
    status(1800, 10, 'arriving'),
    status(1950, 11, 'delivered'),
    { at: 2250, kind: 'end' },
  ],
  // The connection drops after picked_up; the stream reconnects by itself 400 ms later and sends the last two events again.
  drop: [
    { at: 300, kind: 'open' },
    status(400, 1, 'placed'),
    status(600, 2, 'confirmed'),
    location(750, 3, 1, 2, 3, 12),
    status(900, 4, 'preparing'),
    location(1050, 5, 2, 3, 3, 10),
    status(1200, 6, 'picked_up'),
    { at: 1300, kind: 'drop' },
    location(1850, 7, 3, 5, 4, 7),
    location(2050, 8, 4, 6, 6, 4),
    status(2200, 9, 'arriving'),
    location(2350, 10, 5, 8, 7, 1),
    status(2500, 11, 'delivered'),
    { at: 2800, kind: 'end' },
  ],
  // No location arrives for 2.35 seconds after the second one; a status comes in between.
  stall: [
    { at: 300, kind: 'open' },
    status(400, 1, 'placed'),
    status(600, 2, 'confirmed'),
    location(750, 3, 1, 2, 3, 12),
    status(900, 4, 'preparing'),
    location(1050, 5, 2, 3, 3, 10),
    status(2700, 6, 'picked_up'),
    location(3400, 7, 3, 5, 4, 7),
    status(3550, 8, 'arriving'),
    location(3700, 9, 5, 8, 7, 1),
    status(4500, 10, 'delivered'),
    { at: 4800, kind: 'end' },
  ],
};

const RECONNECT_MS = 400;

type Listener = (event: MessageEvent<string>) => void;

/** Given: the stream counts the panel shows. Nothing in your code needs to read or write them. */
type Streams = { open: Set<MockEventSource>; opened: number; scenario: Scenario; version: number; listeners: Set<() => void> };
const streams: Streams = { open: new Set(), opened: 0, scenario: 'steady', version: 0, listeners: new Set() };
function streamsChanged() {
  streams.version += 1;
  streams.listeners.forEach((listener) => listener());
}

/**
 * Given: a stand-in for the browser's EventSource, with the same surface. It sends named events, status and location,
 * each with a lastEventId. When the connection drops, or the server ends the response, it fires error with readyState
 * CONNECTING, reconnects by itself 400 ms later, fires open, and sends the last two events again, as a server resuming
 * from Last-Event-ID with some overlap would. When the server refuses the stream, it fires error with readyState CLOSED
 * and does not reconnect. Its timers stop only when it is closed.
 */
export class MockEventSource {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;
  readyState: number = MockEventSource.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onmessage: Listener | null = null;
  private readonly listeners = new Map<string, Set<Listener>>();
  private readonly timers = new Set<number>();
  private readonly sent: Array<{ type: string; id: string; data: string }> = [];

  constructor(steps: Step[]) {
    streams.open.add(this);
    streams.opened += 1;
    streamsChanged();
    for (const step of steps) this.later(step.at, () => this.run(step));
  }

  addEventListener(type: string, listener: Listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(listener);
  }

  removeEventListener(type: string, listener: Listener) {
    this.listeners.get(type)?.delete(listener);
  }

  close() {
    if (this.readyState === MockEventSource.CLOSED) return;
    this.readyState = MockEventSource.CLOSED;
    this.timers.forEach((timer) => window.clearTimeout(timer));
    this.timers.clear();
    streams.open.delete(this);
    streamsChanged();
  }

  /** Gives an event this stream as its target, as the browser's EventSource does. */
  private own<E extends Event>(event: E): E {
    Object.defineProperties(event, { target: { value: this }, currentTarget: { value: this } });
    return event;
  }

  private later(ms: number, run: () => void) {
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, ms);
    this.timers.add(timer);
  }

  private run(step: Step) {
    if (this.readyState === MockEventSource.CLOSED) return;
    if (step.kind === 'open') this.open();
    else if (step.kind === 'status') this.send('status', step.id, { status: step.status });
    else if (step.kind === 'location') this.send('location', step.id, step.update);
    else if (step.kind === 'fail') {
      this.close();
      this.onerror?.(this.own(new Event('error')));
      this.dispatch('error', new MessageEvent('error'));
    } else this.drop(step.kind === 'end');
  }

  private open() {
    this.readyState = MockEventSource.OPEN;
    this.onopen?.(this.own(new Event('open')));
    this.dispatch('open', new MessageEvent('open'));
  }

  private drop(ended: boolean) {
    this.readyState = MockEventSource.CONNECTING;
    this.onerror?.(this.own(new Event('error')));
    this.dispatch('error', new MessageEvent('error'));
    this.later(RECONNECT_MS, () => {
      this.open();
      this.sent.slice(-2).forEach((event, index) => this.later(20 * (index + 1), () => this.dispatch(event.type, new MessageEvent(event.type, { data: event.data, lastEventId: event.id }))));
      // A server that has nothing more to send ends the response again; a real EventSource would keep reconnecting.
      if (ended) this.later(300, () => this.drop(true));
    });
  }

  private send(type: string, id: string, data: unknown) {
    const event = { type, id, data: JSON.stringify(data) };
    this.sent.push(event);
    this.dispatch(type, new MessageEvent(type, { data: event.data, lastEventId: id }));
  }

  private dispatch(type: string, event: MessageEvent<string>) {
    if (this.readyState === MockEventSource.CLOSED && type !== 'error') return;
    this.own(event);
    if (type === 'message') this.onmessage?.(event);
    this.listeners.get(type)?.forEach((listener) => listener(event));
  }
}

/**
 * Given: opens the event stream of an order, as new EventSource(`/api/orders/${orderId}/events`) would. In Unavailable,
 * the server refuses the first stream; any later one works like Steady.
 */
export function openOrderStream(orderId: string): MockEventSource {
  if (orderId !== ORDER_ID) throw new Error(`Unknown order ${orderId}`);
  const scenario = streams.scenario;
  if (scenario === 'unavailable') {
    const refused = streams.opened === 0;
    return new MockEventSource(refused ? [{ at: 300, kind: 'fail' }] : SCRIPTS.steady);
  }
  return new MockEventSource(SCRIPTS[scenario]);
}

function switchScenario(scenario: Scenario) {
  streams.scenario = scenario;
  streams.opened = 0;
  streamsChanged();
}

const subscribe = (listener: () => void) => {
  streams.listeners.add(listener);
  return () => {
    streams.listeners.delete(listener);
  };
};
const readVersion = () => streams.version;

type Connection = 'connecting' | 'live' | 'reconnecting' | 'delivered' | 'unavailable';

const ORDER: OrderStatus[] = ['placed', 'confirmed', 'preparing', 'picked_up', 'arriving', 'delivered'];

const LABELS: Record<OrderStatus, string> = {
  placed: 'Order placed',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  picked_up: 'Picked up',
  arriving: 'Arriving',
  delivered: 'Delivered',
};

const CONNECTION_TEXT: Record<Exclude<Connection, 'unavailable'>, string> = {
  connecting: 'Connecting…',
  live: 'Live',
  reconnecting: 'Reconnecting…',
  delivered: 'Delivered',
};

export function DeliveryTracker({ orderId }: { orderId: string }) {
  const [connection, setConnection] = useState<Connection>('connecting');
  const [steps, setSteps] = useState<OrderStatus[]>([]);
  const [courier, setCourier] = useState<LocationUpdate | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [stale, setStale] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const source = openOrderStream(orderId);
    // One stream's memory: the event ids already applied, the furthest status and the newest location.
    const seen = new Set<string>();
    let furthest = -1;
    let newestSeq = -1;
    let staleTimer: number | undefined;
    let finished = false;

    const watchForStale = () => {
      window.clearTimeout(staleTimer);
      staleTimer = window.setTimeout(() => setStale(true), STALE_MS);
    };

    source.onopen = () => {
      if (!finished) setConnection('live');
    };
    source.onerror = () => {
      if (finished) return;
      if (source.readyState === MockEventSource.CLOSED) {
        window.clearTimeout(staleTimer);
        setConnection('unavailable');
      } else {
        setConnection('reconnecting');
      }
    };
    source.addEventListener('status', (event) => {
      if (seen.has(event.lastEventId)) return;
      seen.add(event.lastEventId);
      setStale(false);
      const next = (JSON.parse(event.data) as { status: OrderStatus }).status;
      const rank = ORDER.indexOf(next);
      if (rank <= furthest) return;
      furthest = rank;
      setSteps((list) => [...list, next]);
      if (next === 'delivered') {
        finished = true;
        source.close();
        window.clearTimeout(staleTimer);
        setStale(false);
        setConnection('delivered');
      }
    });
    source.addEventListener('location', (event) => {
      if (seen.has(event.lastEventId)) return;
      seen.add(event.lastEventId);
      const update = JSON.parse(event.data) as LocationUpdate;
      if (update.seq <= newestSeq) return;
      newestSeq = update.seq;
      setCourier(update);
      setLastUpdate(Date.now());
      setStale(false);
      watchForStale();
    });

    return () => {
      finished = true;
      window.clearTimeout(staleTimer);
      source.close();
    };
  }, [orderId, attempt]);

  const retry = () => {
    setConnection('connecting');
    setAttempt((count) => count + 1);
  };

  return (
    <section className="tracker" aria-label={`Delivery of order ${orderId}`}>
      {connection === 'unavailable' ? (
        <div className="unavailable-box" role="alert">
          <p className="unavailable">Tracking unavailable.</p>
          <button type="button" className="retry" onClick={retry}>
            Retry
          </button>
        </div>
      ) : (
        <p className={`connection connection-${connection}`} role="status">
          {CONNECTION_TEXT[connection]}
        </p>
      )}
      <ol className="timeline">
        {steps.map((step, index) => {
          const current = index === steps.length - 1;
          return (
            <li key={step} className={current ? 'step current' : 'step'} aria-current={current ? 'step' : undefined}>
              {LABELS[step]}
            </li>
          );
        })}
      </ol>
      {courier && (
        <div className="where">
          <p className="courier">
            Courier at {courier.x}, {courier.y}
          </p>
          <p className="eta">ETA {courier.etaMinutes} min</p>
          <div className="grid" role="img" aria-label={`Courier at block ${courier.x}, ${courier.y} of a 10 by 10 grid`}>
            <span className="marker" data-x={courier.x} data-y={courier.y} style={{ left: `${courier.x * 10}%`, top: `${courier.y * 10}%` }} />
          </div>
        </div>
      )}
      {stale && lastUpdate !== null && (
        <p className="stale" role="status">
          Location may be out of date. Last update at {new Date(lastUpdate).toLocaleTimeString()}.
        </p>
      )}
    </section>
  );
}

const SCENARIOS: Array<[Scenario, string]> = [
  ['steady', 'Steady'],
  ['out-of-order', 'Out of order'],
  ['drop', 'Drop and resume'],
  ['stall', 'Stall'],
  ['unavailable', 'Unavailable'],
];

/** Given: the scenario switch and the stream counts. Each scenario mounts a new tracker. */
export default function App() {
  const [scenario, setScenario] = useState<Scenario>('steady');
  useSyncExternalStore(subscribe, readVersion);

  return (
    <main className="app">
      <header className="app-header">
        <h1>Order {ORDER_ID}</h1>
        <label className="scenario-label">
          Server
          <select
            className="scenario"
            value={scenario}
            onChange={(event) => {
              const next = event.target.value as Scenario;
              switchScenario(next);
              setScenario(next);
            }}
          >
            {SCENARIOS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </header>
      <section className="panel" aria-label="Streams">
        <p className="open-streams">Open streams: {streams.open.size}</p>
        <p className="streams-opened">Streams opened in this scenario: {streams.opened}</p>
      </section>
      <DeliveryTracker key={scenario} orderId={ORDER_ID} />
    </main>
  );
}
