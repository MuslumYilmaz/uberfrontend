// Wrong (task 3): the board subscribes only once the list is on screen, so changes made while it loaded are lost.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

export interface Task {
  id: string;
  title: string;
  author: string;
}

export type TaskEvent = { type: 'added'; task: Task } | { type: 'removed'; id: string };

export interface TaskApi {
  /** Resolves, after a short delay, with the tasks as they were when list was called. Rejects while the server is down. */
  list(): Promise<Task[]>;
  /**
   * Stores a task written by you and resolves with it as stored, under its server id; about 50 ms later the server
   * announces it to every listener, you included. Rejects for a title that contains "fail".
   */
  add(title: string): Promise<Task>;
  /** Calls the listener for every change made while it is subscribed; returns the function that stops listening. */
  subscribe(listener: (event: TaskEvent) => void): () => void;
}

export type Scenario = 'normal' | 'empty' | 'down' | 'busy';

const TEAM_TASKS: Task[] = [
  { id: 't1', title: 'Draft the launch post', author: 'Ana' },
  { id: 't2', title: 'Fix the login bug', author: 'Ben' },
  { id: 't3', title: 'Review the pricing page', author: 'Chen' },
];

/** What the rest of the team does in the Busy scenario, in milliseconds after the server starts. */
const BUSY_TIMELINE: Array<[number, TaskEvent]> = [
  [150, { type: 'added', task: { id: 't4', title: 'Plan the offsite', author: 'Dee' } }],
  [250, { type: 'removed', id: 't3' }],
  [800, { type: 'added', task: { id: 't5', title: 'Order new laptops', author: 'Eli' } }],
  [1100, { type: 'removed', id: 't2' }],
  // A reconnect replays the last addition.
  [1400, { type: 'added', task: { id: 't5', title: 'Order new laptops', author: 'Eli' } }],
];

/**
 * Given: a fake server. Its clock starts when it is created, a listener hears only the changes made while it is
 * subscribed, and the server stops its clock when its last listener unsubscribes. list takes 400 ms in the Busy
 * scenario and 300 ms otherwise; add takes 300 ms.
 */
export function createTaskApi(scenario: Scenario): TaskApi {
  let tasks = scenario === 'empty' ? [] : TEAM_TASKS.slice();
  let listCalls = 0;
  let saved = 0;
  const listeners = new Set<(event: TaskEvent) => void>();
  const timers = new Set<number>();
  const later = (ms: number, run: () => void) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      run();
    }, ms);
    timers.add(timer);
  };
  const announce = (event: TaskEvent) => {
    tasks = event.type === 'removed' ? tasks.filter((task) => task.id !== event.id) : tasks.some((task) => task.id === event.task.id) ? tasks : [...tasks, event.task];
    listeners.forEach((listener) => listener(event));
  };
  if (scenario === 'busy') BUSY_TIMELINE.forEach(([ms, event]) => later(ms, () => announce(event)));
  return {
    list() {
      listCalls += 1;
      const snapshot = tasks.slice();
      const fails = scenario === 'down' && listCalls === 1;
      return new Promise((resolve, reject) => later(scenario === 'busy' ? 400 : 300, () => (fails ? reject(new Error('Service unavailable')) : resolve(snapshot))));
    },
    add(title) {
      return new Promise((resolve, reject) =>
        later(300, () => {
          if (/fail/i.test(title)) {
            reject(new Error('Could not save'));
            return;
          }
          saved += 1;
          const task = { id: `srv-${saved}`, title, author: 'You' };
          resolve(task);
          later(50, () => announce({ type: 'added', task }));
        }),
      );
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size > 0) return;
        timers.forEach((timer) => window.clearTimeout(timer));
        timers.clear();
      };
    },
  };
}

type Row = Task & { pending?: true };
type LoadState = 'loading' | 'failed' | 'ready';

/** A change applied to a list: an addition unless the task is on it already, or a removal by id. */
function applyEvent(rows: Row[], event: TaskEvent): Row[] {
  if (event.type === 'removed') return rows.filter((row) => row.id !== event.id);
  return rows.some((row) => row.id === event.task.id) ? rows : [...rows, event.task];
}

export function TaskBoard({ api }: { api: TaskApi }) {
  const [state, setState] = useState<LoadState>('loading');
  const [rows, setRows] = useState<Row[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [title, setTitle] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const loaded = useRef(false);
  const early = useRef<TaskEvent[]>([]);
  const nextTemp = useRef(1);

  // Listen for the board's whole life; changes that come before the list are kept and applied on top of it.
  useEffect(() => {
    if (state !== 'ready') return undefined;
    return api.subscribe((event) => {
        if (!loaded.current) {
          early.current.push(event);
          return;
        }
        setRows((current) => applyEvent(current, event));
    });
  }, [api, state]);

  useEffect(() => {
    let current = true;
    api.list().then(
      (tasks) => {
        if (!current) return;
        const buffered = early.current;
        early.current = [];
        loaded.current = true;
        setRows((rowsNow) => [...buffered.reduce(applyEvent, tasks as Row[]), ...rowsNow.filter((row) => row.pending)]);
        setState('ready');
      },
      () => {
        if (current) setState('failed');
      },
    );
    return () => {
      current = false;
    };
  }, [api, attempt]);

  const retry = () => {
    setState('loading');
    setAttempt((count) => count + 1);
  };

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    const text = title.trim();
    if (!text) return;
    const tempId = `tmp-${nextTemp.current}`;
    nextTemp.current += 1;
    setTitle('');
    setAddError(null);
    setRows((current) => [...current, { id: tempId, title: text, author: 'You', pending: true }]);
    api.add(text).then(
      (task) => setRows((current) => current.map((row) => (row.id === tempId ? task : row))),
      () => {
        setRows((current) => current.filter((row) => row.id !== tempId));
        setAddError(`Could not add "${text}".`);
      },
    );
  };

  return (
    <section className="board">
      {state === 'loading' && <p className="loading">Loading tasks…</p>}
      {state === 'failed' && (
        <div className="load-failed" role="alert">
          <p className="error">Could not load the tasks.</p>
          <button type="button" className="retry" onClick={retry}>
            Retry
          </button>
        </div>
      )}
      {state === 'ready' && rows.length === 0 && <p className="empty">No tasks yet.</p>}
      <ul className="task-list">
        {rows.map((row) => (
          <li key={row.id} className="task" data-id={row.id} data-pending={row.pending ? 'true' : undefined}>
            <span className="task-title">{row.title}</span>
            <span className="task-author">{row.author}</span>
          </li>
        ))}
      </ul>
      {addError && (
        <p className="add-error" role="alert">
          {addError}
        </p>
      )}
      <form className="add-form" onSubmit={add}>
        <input className="new-title" aria-label="New task" placeholder="New task" value={title} onChange={(event) => setTitle(event.target.value)} />
        <button className="add" type="submit">
          Add
        </button>
      </form>
    </section>
  );
}

const SCENARIOS: Array<[Scenario, string]> = [
  ['normal', 'Normal'],
  ['empty', 'No tasks'],
  ['down', 'Down at first'],
  ['busy', 'Busy team'],
];

/** Given: the scenario switch. Each scenario gets a new server and a new board. */
export default function App() {
  const [scenario, setScenario] = useState<Scenario>('normal');
  const api = useMemo(() => createTaskApi(scenario), [scenario]);

  return (
    <main className="app">
      <header className="app-header">
        <h1>Team tasks</h1>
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
      <TaskBoard key={scenario} api={api} />
    </main>
  );
}
