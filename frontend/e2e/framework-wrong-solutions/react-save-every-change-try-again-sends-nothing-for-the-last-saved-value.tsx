// Wrong: Try again only says Saved, and sends nothing, when the row shows the value that the server saved last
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
  const confirmed = useRef(new Map(supplies.map((supply) => [supply.id, supply] as [string, Supply])));

  const put = (id: string, change: Partial<Row>) =>
    setRows((old) => old.map((row) => (row.shown.id === id ? { ...row, ...change } : row)));

  function change(supply: Supply) {
    put(supply.id, { shown: supply, state: 'saving' });
    if (waiting.current.has(supply.id)) waiting.current.set(supply.id, supply);
    else void send(supply);
  }

  function tryAgain(shown: Supply) {
    const saved = confirmed.current.get(shown.id)!;
    if (saved.amount === shown.amount && saved.ready === shown.ready) put(shown.id, { state: 'saved' });
    else change(shown);
  }

  async function send(first: Supply) {
    const { id } = first;
    let next: Supply | null = first;
    try {
      while (next) {
        waiting.current.set(id, null);
        const answer: Supply = await saveSupply(next);
        confirmed.current.set(id, answer);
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
          <SupplyRow key={shown.id} supply={shown} state={state} onChange={change} onTryAgain={() => tryAgain(shown)} />
        ))}
      </ul>
    </>
  );
}
