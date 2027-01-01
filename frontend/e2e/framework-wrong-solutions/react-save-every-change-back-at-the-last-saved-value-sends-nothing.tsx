// Wrong: the value that waits is the same as the last one that the row showed as saved, so it is not sent. But the request in between has just changed the server.
import React, { useReducer, useRef } from 'react';
import { saveSupply } from './server';
import { SupplyRow } from './SupplyRow';
import type { SaveState, Supply } from './types';

interface SupplyListProps {
  /** The rows when the page opens. They are saved, and this list never changes. */
  supplies: readonly Supply[];
}

/** One row of the page: the value that it shows, and what it says about its saving. */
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

const allSaved = (supplies: readonly Supply[]): readonly Row[] => supplies.map((shown) => ({ shown, state: 'saved' }));

export function SupplyList({ supplies }: SupplyListProps) {
  const [rows, dispatch] = useReducer(rowsReducer, supplies, allSaved);
  /** Has an entry for each row with a request on its way: the newest value that waits, or null when nothing waits. */
  const waiting = useRef(new Map<string, Supply | null>());
  const lastSaved = useRef(new Map(supplies.map((supply) => [supply.id, supply])));

  function change(supply: Supply) {
    dispatch({ type: 'changed', supply });
    if (waiting.current.has(supply.id)) waiting.current.set(supply.id, supply);
    else sendUntilSaved(supply);
  }

  /** Sends the requests of one row, one after the other, until nothing waits any more or a request fails. */
  async function sendUntilSaved(first: Supply) {
    const { id } = first;
    let next: Supply | null = first;
    try {
      while (next) {
        waiting.current.set(id, null);
        const answer = await saveSupply(next);
        next = waiting.current.get(id) ?? null;
        const old = lastSaved.current.get(id)!;
        if (next && next.amount === old.amount && next.ready === old.ready) {
          dispatch({ type: 'saved', answer: next });
          next = null;
        } else if (!next) {
          lastSaved.current.set(id, answer);
          dispatch({ type: 'saved', answer });
        }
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
          <SupplyRow key={shown.id} supply={shown} state={state} onChange={change} onTryAgain={() => change(shown)} />
        ))}
      </ul>
    </>
  );
}
