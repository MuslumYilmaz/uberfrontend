// Wrong: after a failure, a change back to the last answer of the server is not sent
import React, { useRef, useState } from 'react';
import { saveSupply } from './server';
import { SupplyRow } from './SupplyRow';
import type { SaveState, Supply } from './types';

interface Row {
  readonly shown: Supply;
  readonly state: SaveState;
}

export function SupplyList({ supplies }: { supplies: readonly Supply[] }) {
  const [rows, setRows] = useState<readonly Row[]>(() => supplies.map((shown): Row => ({ shown, state: 'saved' })));
  const waiting = useRef(new Map<string, Supply | null>());
  const answered = useRef(new Map<string, Supply>());

  const put = (id: string, change: Partial<Row>) =>
    setRows((old) => old.map((row) => (row.shown.id === id ? { ...row, ...change } : row)));

  function change(supply: Supply) {
    if (waiting.current.has(supply.id)) {
      put(supply.id, { shown: supply, state: 'saving' });
      waiting.current.set(supply.id, supply);
      return;
    }
    const last = answered.current.get(supply.id);
    if (last && last.amount === supply.amount && last.ready === supply.ready) {
      put(supply.id, { shown: supply, state: 'saved' });
      return;
    }
    put(supply.id, { shown: supply, state: 'saving' });
    void send(supply);
  }

  async function send(first: Supply) {
    const { id } = first;
    let next: Supply | null = first;
    try {
      while (next) {
        waiting.current.set(id, null);
        const answer: Supply = await saveSupply(next);
        answered.current.set(id, answer);
        next = waiting.current.get(id) ?? null;
        if (!next) put(id, { shown: answer, state: 'saved' });
      }
    } catch {
      put(id, { state: 'failed' });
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
