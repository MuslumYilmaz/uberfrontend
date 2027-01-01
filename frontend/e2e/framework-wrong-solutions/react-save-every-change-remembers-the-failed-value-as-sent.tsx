// Wrong: after a failure, a change back to the value of the failed request is not sent
import React, { useReducer, useRef } from 'react';
import { saveSupply } from './server';
import { SupplyRow } from './SupplyRow';
import type { SaveState, Supply } from './types';

interface Row {
  readonly shown: Supply;
  readonly state: SaveState;
}

type RowEvent =
  | { type: 'changed'; supply: Supply }
  | { type: 'saved'; answer: Supply }
  | { type: 'failed'; id: string };

function rowsReducer(rows: readonly Row[], event: RowEvent): readonly Row[] {
  const update = (id: string, change: Partial<Row>) =>
    rows.map((row) => (row.shown.id === id ? { ...row, ...change } : row));

  switch (event.type) {
    case 'changed':
      return update(event.supply.id, { shown: event.supply, state: 'saving' });
    case 'saved':
      return update(event.answer.id, { shown: event.answer, state: 'saved' });
    case 'failed':
      return update(event.id, { state: 'failed' });
  }
}

const same = (a: Supply, b: Supply | undefined) => !!b && a.amount === b.amount && a.ready === b.ready;

export function SupplyList({ supplies }: { supplies: readonly Supply[] }) {
  const [rows, dispatch] = useReducer(rowsReducer, supplies, (all: readonly Supply[]): readonly Row[] =>
    all.map((shown) => ({ shown, state: 'saved' })),
  );
  const waiting = useRef(new Map<string, Supply | null>());
  const lastSent = useRef(new Map<string, Supply>());

  function change(supply: Supply) {
    dispatch({ type: 'changed', supply });
    if (waiting.current.has(supply.id)) waiting.current.set(supply.id, supply);
    else void send(supply);
  }

  function tryAgain(supply: Supply) {
    lastSent.current.delete(supply.id);
    change(supply);
  }

  async function send(first: Supply) {
    const { id } = first;
    if (same(first, lastSent.current.get(id))) {
      dispatch({ type: 'saved', answer: first });
      return;
    }
    let next: Supply = first;
    try {
      for (;;) {
        waiting.current.set(id, null);
        lastSent.current.set(id, next);
        const answer = await saveSupply(next);
        const newer = waiting.current.get(id);
        if (!newer || same(newer, next)) {
          lastSent.current.delete(id);
          dispatch({ type: 'saved', answer });
          break;
        }
        next = newer;
      }
    } catch {
      dispatch({ type: 'failed', id });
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
