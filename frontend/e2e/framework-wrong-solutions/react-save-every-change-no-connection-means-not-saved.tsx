// Wrong: a row says Not saved as soon as the connection is gone, although its request is still on its way
import React, { useEffect, useRef, useState } from 'react';
import { saveSupply } from './server';
import { SupplyRow } from './SupplyRow';
import type { SaveState, Supply } from './types';

interface Row {
  readonly shown: Supply;
  readonly state: SaveState;
}

export function SupplyList({ supplies }: { supplies: readonly Supply[] }) {
  const [rows, setRows] = useState<readonly Row[]>(() =>
    supplies.map((shown): Row => ({ shown, state: 'saved' })),
  );
  const waiting = useRef(new Map<string, Supply | null>());

  useEffect(() => {
    const offline = () =>
      setRows((current) => current.map((row): Row => (row.state === 'saving' ? { ...row, state: 'failed' } : row)));
    window.addEventListener('offline', offline);
    return () => window.removeEventListener('offline', offline);
  }, []);

  function update(id: string, change: Partial<Row>) {
    setRows((current) => current.map((row) => (row.shown.id === id ? { ...row, ...change } : row)));
  }

  function change(supply: Supply) {
    update(supply.id, { shown: supply, state: 'saving' });
    if (waiting.current.has(supply.id)) waiting.current.set(supply.id, supply);
    else void sendUntilSaved(supply);
  }

  async function sendUntilSaved(first: Supply) {
    const { id } = first;
    let next: Supply | null = first;
    try {
      while (next) {
        waiting.current.set(id, null);
        update(id, { state: 'saving' });
        const answer: Supply = await saveSupply(next);
        next = waiting.current.get(id) ?? null;
        if (!next) update(id, { shown: answer, state: 'saved' });
      }
    } catch {
      update(id, { state: 'failed' });
    }
    waiting.current.delete(id);
  }

  const count = (state: SaveState) => rows.filter((row) => row.state === state).length;

  return (
    <>
      <p className="summary" role="status">
        Saving: {count('saving')}. Not saved: {count('failed')}.
      </p>
      <ul className="rows">
        {rows.map(({ shown, state }) => (
          <SupplyRow key={shown.id} supply={shown} state={state} onChange={change} onTryAgain={() => change(shown)} />
        ))}
      </ul>
    </>
  );
}
