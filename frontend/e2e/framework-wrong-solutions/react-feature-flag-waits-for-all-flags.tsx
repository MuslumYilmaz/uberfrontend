import React, { useEffect, useSyncExternalStore } from 'react';
import { fetchFlag, type FlagName } from './api';

export interface FlagProps {
  name: FlagName;
  /** The new version of this part of the page, for when the flag is on. */
  children: React.ReactNode;
  /** Today's version, for when it is off. */
  fallback?: React.ReactNode;
  /** Holds the place until there is something to show. */
  placeholder?: React.ReactNode;
}

type FlagState = 'waiting' | 'on' | 'off';

// What the page knows about its flags. It lives outside React, so every place shares it, and places come and go
// without losing it.
const answers = new Map<FlagName, boolean>();
const overrides = new Map<FlagName, boolean>();
const running = new Set<FlagName>();
const failed = new Set<FlagName>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function changed() {
  listeners.forEach((listener) => listener());
}

const allFlags: FlagName[] = ['seat-picker', 'bike-spaces', 'split-payment'];
const settledOnce = () => allFlags.every((name) => answers.has(name) || failed.has(name));

/** Asks the service, unless the answer is here or on its way. A failure leaves no answer, so the next place asks again. */
async function load(name: FlagName) {
  if (answers.has(name) || running.has(name)) return;
  running.add(name);
  try {
    answers.set(name, await fetchFlag(name));
    failed.delete(name);
  } catch {
    failed.add(name);
  }
  running.delete(name);
  changed();
}

/** The override wins, then the server's answer. After a failed request the flag counts as off until an answer comes. */
function read(name: FlagName): FlagState {
  const on = overrides.get(name) ?? answers.get(name);
  if (!overrides.has(name) && !settledOnce()) return 'waiting';
  if (on !== undefined) return on ? 'on' : 'off';
  return failed.has(name) ? 'off' : 'waiting';
}

/** For places that need the value and not a component, such as an attribute or an event handler. */
export function useFlag(name: FlagName): FlagState {
  const state = useSyncExternalStore(subscribe, () => read(name));
  useEffect(() => {
    load(name);
  }, [name]);
  return state;
}

/** Shows one part of the page by the value of a flag. */
export function Flag({ name, children, fallback = null, placeholder = null }: FlagProps) {
  const state = useFlag(name);
  if (state === 'waiting') return <>{placeholder}</>;
  return <>{state === 'on' ? children : fallback}</>;
}

/** For development: true or false decides the flag on this page, and null gives it back to the server. */
export function setOverride(name: FlagName, value: boolean | null): void {
  if (value === null) overrides.delete(name);
  else overrides.set(name, value);
  changed();
}
