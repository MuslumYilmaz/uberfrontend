// Wrong (tasks 3 and 4): a paused toast's time left is counted from when show was called, so a toast that waited in the queue loses that wait.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

export type ToastKind = 'info' | 'success' | 'error';

export interface ToastOptions {
  /** How the toast looks; `info` when left out. */
  kind?: ToastKind;
  /** How long the toast stays on screen once it appears, in milliseconds; DEFAULT_DURATION when left out. */
  duration?: number;
}

export interface ToastApi {
  show(message: string, options?: ToastOptions): void;
}

/** At most this many toasts are on screen at once. */
export const MAX_VISIBLE = 3;

/** How long a toast stays when `show` gets no duration, in milliseconds. */
export const DEFAULT_DURATION = 2000;

const ToastContext = createContext<ToastApi | null>(null);

/** What the demo's buttons call. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast needs a ToastProvider above it');
  return api;
}

interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
  duration: number;
  createdAt: number;
}

/** A shown toast's countdown: the timeout while it runs, null while it is paused, and the time it has left. */
interface Clock {
  timeout: number | null;
  remaining: number;
  startedAt: number;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const clocks = useRef(new Map<number, Clock>());

  const close = useCallback((id: number) => {
    const clock = clocks.current.get(id);
    if (clock && clock.timeout !== null) window.clearTimeout(clock.timeout);
    clocks.current.delete(id);
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  const run = useCallback(
    (id: number, clock: Clock) => {
      clock.startedAt = Date.now();
      clock.timeout = window.setTimeout(() => close(id), clock.remaining);
    },
    [close],
  );

  const show = useCallback((message: string, options: ToastOptions = {}) => {
    const toast: Toast = {
      id: nextId.current,
      message,
      kind: options.kind ?? 'info',
      duration: options.duration ?? DEFAULT_DURATION,
      createdAt: Date.now(),
    };
    nextId.current += 1;
    setToasts((list) => [...list, toast]);
  }, []);

  const visible = toasts.slice(0, MAX_VISIBLE);

  // A toast's time starts when it appears, so each newly visible toast gets its clock here, not in show().
  useEffect(() => {
    for (const toast of visible) {
      if (clocks.current.has(toast.id)) continue;
      const clock: Clock = { timeout: null, remaining: toast.duration, startedAt: 0 };
      clocks.current.set(toast.id, clock);
      run(toast.id, clock);
    }
  });

  const pause = (id: number) => {
    const clock = clocks.current.get(id);
    if (!clock || clock.timeout === null) return;
    window.clearTimeout(clock.timeout);
    clock.timeout = null;
    const toast = toasts.find((item) => item.id === id);
    clock.remaining = toast ? Math.max(0, toast.duration - (Date.now() - toast.createdAt)) : 0;
  };

  const resume = (id: number) => {
    const clock = clocks.current.get(id);
    if (!clock || clock.timeout !== null) return;
    run(id, clock);
  };

  useEffect(
    () => () => {
      for (const clock of clocks.current.values()) {
        if (clock.timeout !== null) window.clearTimeout(clock.timeout);
      }
      clocks.current.clear();
    },
    [],
  );

  const api = useMemo<ToastApi>(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <section className="toast-region" aria-label="Notifications" aria-live="polite">
        {visible.map((toast) => (
          <div
            key={toast.id}
            className="toast"
            data-kind={toast.kind}
            onMouseEnter={() => pause(toast.id)}
            onMouseLeave={() => resume(toast.id)}
          >
            <p className="toast-message">{toast.message}</p>
            <button type="button" className="toast-close" aria-label="Dismiss notification" onClick={() => close(toast.id)}>
              ×
            </button>
          </div>
        ))}
      </section>
    </ToastContext.Provider>
  );
}

/** Given: the screen that shows toasts. */
function Demo() {
  const toast = useToast();
  const sendFive = () => {
    for (let i = 1; i <= 5; i += 1) toast.show(`Message ${i}`, { duration: 1500 });
  };

  return (
    <main className="demo">
      <h1>Toasts</h1>
      <div className="demo-actions">
        <button type="button" className="show-saved" onClick={() => toast.show('Changes saved', { kind: 'success', duration: 1200 })}>
          Save
        </button>
        <button type="button" className="show-failed" onClick={() => toast.show('Upload failed', { kind: 'error', duration: 2400 })}>
          Fail an upload
        </button>
        <button type="button" className="show-info" onClick={() => toast.show('New comment')}>
          Get a comment
        </button>
        <button type="button" className="show-five" onClick={sendFive}>
          Send five
        </button>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  );
}
