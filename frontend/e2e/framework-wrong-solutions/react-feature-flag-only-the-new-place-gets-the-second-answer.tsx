import React, { useEffect, useState } from 'react';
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


const forced = new Map<FlagName, boolean>();
const forcedListeners = new Set<() => void>();

const promises = new Map<FlagName, Promise<boolean>>();
function sharedFlag(name: FlagName) {
  if (!promises.has(name)) {
    const promise = fetchFlag(name);
    promise.catch(() => promises.delete(name));
    promises.set(name, promise);
  }
  return promises.get(name)!;
}

export function Flag({ name, children, fallback = null, placeholder = null }: FlagProps) {
  const [server, setServer] = useState<boolean | 'failed' | null>(null);
  const [override, setOwnOverride] = useState<boolean | undefined>(() => forced.get(name));
  useEffect(() => {
    let gone = false;
    const update = () => setOwnOverride(forced.get(name));
    forcedListeners.add(update);
    sharedFlag(name)
      .then((on) => !gone && setServer(on))
      .catch(() => !gone && setServer('failed'));
    return () => {
      gone = true;
      forcedListeners.delete(update);
    };
  }, [name]);
  if (override !== undefined) return <>{override ? children : fallback}</>;
  if (server === null) return <>{placeholder}</>;
  return <>{server === true ? children : fallback}</>;
}

export function setOverride(name: FlagName, value: boolean | null): void {
  if (value === null) forced.delete(name);
  else forced.set(name, value);
  forcedListeners.forEach((listener) => listener());
}
