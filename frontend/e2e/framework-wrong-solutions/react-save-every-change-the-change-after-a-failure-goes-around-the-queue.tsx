// Wrong: the first change after a failure goes out beside the queue, so the next change does not wait for it
import React, { useRef, useState } from 'react';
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

  function update(id: string, change: Partial<Row>) {
    setRows((current) => current.map((row) => (row.shown.id === id ? { ...row, ...change } : row)));
  }

  function queue(supply: Supply) {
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
        const answer: Supply = await saveSupply(next);
        next = waiting.current.get(id) ?? null;
        if (!next) update(id, { shown: answer, state: 'saved' });
      }
    } catch {
      update(id, { state: 'failed' });
    }
    waiting.current.delete(id);
  }

  function change(supply: Supply) {
    const row = rows.find((other) => other.shown.id === supply.id)!;
    if (row.state !== 'failed') {
      queue(supply);
      return;
    }
    update(supply.id, { shown: supply, state: 'saving' });
    saveSupply(supply).then(
      (answer) => update(supply.id, { shown: answer, state: 'saved' }),
      () => update(supply.id, { state: 'failed' }),
    );
  }

  const count = (state: SaveState) => rows.filter((row) => row.state === state).length;

  return (
    <>
      <p className="summary" role="status">
        Saving: {count('saving')}. Not saved: {count('failed')}.
      </p>
      <ul className="rows">
        {rows.map(({ shown, state }) => (
          <SupplyRow key={shown.id} supply={shown} state={state} onChange={change} onTryAgain={() => queue(shown)} />
        ))}
      </ul>
    </>
  );
}
