// Wrong: only three requests can be on their way at the same time, so a fourth row waits for the others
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
  const pool = useRef({ running: 0, queue: [] as Array<() => void> });

  const put = (id: string, change: Partial<Row>) =>
    setRows((old) => old.map((row) => (row.shown.id === id ? { ...row, ...change } : row)));

  async function pooled(supply: Supply): Promise<Supply> {
    const slots = pool.current;
    if (slots.running >= 3) await new Promise<void>((resolve) => slots.queue.push(resolve));
    else slots.running += 1;
    try {
      return await saveSupply(supply);
    } finally {
      const start = slots.queue.shift();
      if (start) start();
      else slots.running -= 1;
    }
  }

  function change(supply: Supply) {
    put(supply.id, { shown: supply, state: 'saving' });
    if (waiting.current.has(supply.id)) waiting.current.set(supply.id, supply);
    else void send(supply);
  }

  async function send(first: Supply) {
    const { id } = first;
    let next: Supply | null = first;
    try {
      while (next) {
        waiting.current.set(id, null);
        const answer: Supply = await pooled(next);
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
