// Wrong: every column has 34 px, which fits on a phone with 375 px and not on one with 320 px
import React, { useState } from 'react';

type Lockers = (number | null)[];

const empty = (n: number): Lockers => Array<number | null>(n * n).fill(null);

function lowest(lockers: Lockers): number {
  let key = 0;
  while (lockers.includes(key)) key += 1;
  return key;
}

export function LockerWall() {
  const [size, setSize] = useState(4);
  const [lockers, setLockers] = useState(() => empty(4));
  const used = lockers.filter((k) => k !== null).length;

  function press(place: number) {
    setLockers((old) => old.map((k, i) => (i !== place ? k : k === null ? lowest(old) : null)));
  }

  function guests() {
    setLockers((old) => {
      const next = [...old];
      for (let g = 0; g < 3 && next.includes(null); g++) next[next.indexOf(null)] = lowest(next);
      return next;
    });
  }

  function change(text: string) {
    const n = Number(text);
    if (!Number.isInteger(n) || n < 2 || n > 8 || n === size) return;
    setSize(n);
    setLockers(empty(n));
  }

  return (
    <section aria-label="Front desk">
      <div className="size">
        <label htmlFor="size">Lockers per row (2 to 8)</label>
        <input id="size" type="number" min={2} max={8} required defaultValue={4} onChange={(e) => change(e.target.value)} />
      </div>
      <div
        className="wall"
        role="group"
        aria-label="Lockers"
        style={{ gridTemplateColumns: `repeat(${size}, 34px)`, justifyContent: 'center' }}
      >
        {lockers.map((k, i) => (
          <button
            key={i}
            type="button"
            className={k === null ? undefined : 'used'}
            aria-label={`Row ${Math.floor(i / size) + 1}, locker ${(i % size) + 1}, ${k === null ? 'free' : `key ${k}`}`}
            onClick={() => press(i)}
          >
            {k}
          </button>
        ))}
      </div>
      <p className="status" role="status">
        {used} of {lockers.length} lockers in use. Next key: {used < lockers.length ? lowest(lockers) : 'none'}
      </p>
      <div className="actions">
        <button type="button" onClick={guests}>Keys for 3 guests</button>
        <button type="button" onClick={() => setLockers(empty(size))}>Take all keys back</button>
      </div>
    </section>
  );
}