// Wrong: shows another element as the line when the wall is full
import React, { useState } from 'react';

type Lockers = (number | null)[];

const emptyWall = (size: number): Lockers => Array(size * size).fill(null);

function lowestFreeKey(lockers: Lockers) {
  let key = 0;
  while (lockers.includes(key)) key += 1;
  return key;
}

export function LockerWall() {
  const [size, setSize] = useState(4);
  const [lockers, setLockers] = useState(() => emptyWall(4));
  const inUse = lockers.filter((k) => k !== null).length;
  const full = inUse === lockers.length;

  function press(place: number) {
    setLockers((current) =>
      current.map((k, p) => (p !== place ? k : k === null ? lowestFreeKey(current) : null)),
    );
  }

  function guests() {
    setLockers((current) => {
      const next = [...current];
      for (let i = 0; i < 3 && next.includes(null); i += 1) next[next.indexOf(null)] = lowestFreeKey(next);
      return next;
    });
  }

  return (
    <section aria-label="Front desk">
      <div className="size">
        <label htmlFor="size">Lockers per row (2 to 8)</label>
        <input
          id="size"
          type="number"
          min={2}
          max={8}
          required
          defaultValue={4}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (!Number.isInteger(n) || n < 2 || n > 8 || n === size) return;
            setSize(n);
            setLockers(emptyWall(n));
          }}
        />
      </div>
      <div className="wall" role="group" aria-label="Lockers" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {lockers.map((k, p) => (
          <button
            key={p}
            type="button"
            className={k === null ? undefined : 'used'}
            aria-label={`Row ${Math.floor(p / size) + 1}, locker ${(p % size) + 1}, ${k === null ? 'free' : `key ${k}`}`}
            onClick={() => press(p)}
          >
            {k}
          </button>
        ))}
      </div>
      {!full && (
        <p className="status" role="status">
          {inUse} of {lockers.length} lockers in use. Next key: {lowestFreeKey(lockers)}
        </p>
      )}
      {full && (
        <p className="status" role="status">
          {inUse} of {lockers.length} lockers in use. Next key: none
        </p>
      )}
      <div className="actions">
        <button type="button" onClick={guests}>Keys for 3 guests</button>
        <button type="button" onClick={() => setLockers(emptyWall(size))}>Take all keys back</button>
      </div>
    </section>
  );
}
