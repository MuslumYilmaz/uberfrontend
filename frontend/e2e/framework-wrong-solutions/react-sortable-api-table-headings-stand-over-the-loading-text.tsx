// Wrong: the table with its headings is there before the rows are
import React, { useEffect, useState } from 'react';
import type { Pond } from './server';

interface PondTableProps {
  /** Where the list of ponds comes from, such as /api/ponds?month=march. */
  url: string;
}

type PondColumn = 'name' | 'countedBy' | 'depth' | 'frogs';

const columns: { key: PondColumn; heading: string }[] = [
  { key: 'name', heading: 'Pond' },
  { key: 'countedBy', heading: 'Counted by' },
  { key: 'depth', heading: 'Depth (cm)' },
  { key: 'frogs', heading: 'Frogs' },
];

/** What the last request has brought so far. */
type PondList = { status: 'loading' } | { status: 'failed' } | { status: 'loaded'; ponds: Pond[] };

/** The words are the values of aria-sort. */
interface PondOrder {
  column: PondColumn;
  direction: 'ascending' | 'descending';
}

export function PondTable({ url }: PondTableProps) {
  const [list, setList] = useState<PondList>({ status: 'loading' });
  const [attempt, setAttempt] = useState(1);
  const [order, setOrder] = useState<PondOrder | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setList({ status: 'loading' });
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`The server sent the status ${response.status}.`);
        const ponds: Pond[] = await response.json();
        if (!controller.signal.aborted) setList({ status: 'loaded', ponds });
      } catch {
        if (!controller.signal.aborted) setList({ status: 'failed' });
      }
    }

    load();
    return () => controller.abort();
  }, [url, attempt]);

  function sortBy(column: PondColumn) {
    const turnRound = order?.column === column && order.direction === 'ascending';
    setOrder({ column, direction: turnRound ? 'descending' : 'ascending' });
  }

  if (list.status === 'loading') {
    return (
      <>
        <table>
          <thead>
            <tr>
              {columns.map(({ key, heading }) => (
                <th key={key} scope="col">
                  <button type="button">{heading}</button>
                </th>
              ))}
            </tr>
          </thead>
        </table>
        <p>Loading ponds</p>
      </>
    );
  }

  if (list.status === 'failed') {
    return (
      <>
        <p>The ponds did not load.</p>
        <button type="button" onClick={() => setAttempt(attempt + 1)}>
          Try again
        </button>
      </>
    );
  }

  if (list.ponds.length === 0) return <p>No ponds to show.</p>;

  return (
    <table>
      <thead>
        <tr>
          {columns.map(({ key, heading }) => (
            <th key={key} scope="col" aria-sort={order?.column === key ? order.direction : undefined}>
              <button type="button" onClick={() => sortBy(key)}>
                {heading}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {inOrder(list.ponds, order).map((pond) => (
          <tr key={pond.id}>
            {columns.map(({ key }) => (
              <td key={key}>{pond[key] ?? '–'}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Returns the ponds as the table shows them. The given list stays as the server sent it. */
function inOrder(ponds: Pond[], order: PondOrder | null): Pond[] {
  if (!order) return ponds;
  const { column, direction } = order;
  const sign = direction === 'ascending' ? 1 : -1;

  return [...ponds].sort((pondA, pondB) => {
    const a = pondA[column];
    const b = pondB[column];
    // The sign must not reach the missing values, because they stay at the end in both directions.
    if (a === null || b === null) return Number(a === null) - Number(b === null);
    return sign * compareValues(a, b);
  });
}

/** With the sensitivity base, A, a and Á are the same letter. */
const alphabet = new Intl.Collator('en', { sensitivity: 'base' });

function compareValues(a: string | number, b: string | number): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return alphabet.compare(String(a), String(b));
}
