// Wrong: the amount of the server is not shown while a value of another row waits
import React, { useRef, useState } from 'react';
import { saveSupply } from './server';
import { SupplyRow } from './SupplyRow';
import type { SaveState, Supply } from './types';

interface SupplyListProps {
  supplies: readonly Supply[];
}

interface Row {
  shown: Supply;
  state: SaveState;
}

export function SupplyList({ supplies }: SupplyListProps) {
  const [rows, setRows] = useState<Row[]>(() => supplies.map((shown) => ({ shown, state: 'saved' })));
  const waiting = useRef(new Map<string, Supply | null>());

  function put(id: string, change: Partial<Row>) {
    setRows((old) => old.map((row) => (row.shown.id === id ? { ...row, ...change } : row)));
  }

  async function run(first: Supply) {
    const { id } = first;
    let next: Supply | null = first;
    try {
      while (next) {
        const sent: Supply = next;
        waiting.current.set(id, null);
        const answer = await saveSupply(sent);
        next = waiting.current.get(id) ?? null;
        if (!next) {
          const somethingWaits = Array.from(waiting.current.values()).some((value) => value !== null);
          put(id, { shown: somethingWaits ? sent : answer, state: 'saved' });
        }
      }
    } catch {
      put(id, { state: 'failed' });
    }
    waiting.current.delete(id);
  }

  function change(supply: Supply) {
    put(supply.id, { shown: supply, state: 'saving' });
    if (waiting.current.has(supply.id)) waiting.current.set(supply.id, supply);
    else run(supply);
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
