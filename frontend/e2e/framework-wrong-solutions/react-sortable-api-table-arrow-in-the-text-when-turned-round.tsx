// Wrong: the text of a button gets an arrow while the largest value stands first.
import React, { useEffect, useState } from 'react';
import type { Pond } from './server';

type Key = 'name' | 'countedBy' | 'depth' | 'frogs';
const columns: [Key, string][] = [['name', 'Pond'], ['countedBy', 'Counted by'], ['depth', 'Depth (cm)'], ['frogs', 'Frogs']];
const collator = new Intl.Collator('en', { sensitivity: 'base' });

export function PondTable({ url }: { url: string }) {
  const [ponds, setPonds] = useState<Pond[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [sort, setSort] = useState<{ key: Key; up: boolean } | null>(null);

  useEffect(() => {
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error('failed');
        return response.json();
      })
      .then((data: Pond[]) => setPonds(data))
      .catch(() => setFailed(true));
  }, [url, attempt]);

  if (failed) {
    return (
      <>
        <p>The ponds did not load.</p>
        <button type="button" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }}>Try again</button>
      </>
    );
  }
  if (!ponds) return <p>Loading ponds</p>;
  if (!ponds.length) return <p>No ponds to show.</p>;

  const rows = [...ponds];
  if (sort) {
    rows.sort((left, right) => {
      const a = left[sort.key];
      const b = right[sort.key];
      if (a === null || b === null) return Number(a === null) - Number(b === null);
      const result = typeof a === 'number' ? a - Number(b) : collator.compare(a, String(b));
      return sort.up ? result : -result;
    });
  }

  return (
    <table>
      <thead>
        <tr>
          {columns.map(([key, title]) => (
            <th key={key} scope="col" aria-sort={sort?.key === key ? (sort.up ? 'ascending' : 'descending') : undefined}>
              <button type="button" onClick={() => setSort({ key, up: !(sort?.key === key && sort.up) })}>
                {title}
                {sort?.key === key && !sort.up ? ' ▼' : ''}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((pond) => (
          <tr key={pond.id}>
            {columns.map(([key]) => <td key={key}>{pond[key] ?? '–'}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
