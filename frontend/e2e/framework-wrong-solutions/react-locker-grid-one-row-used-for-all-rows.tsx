// Wrong: the rows are one and the same array, so a click fills a column
// Fails: locker-wall-lowest-key, locker-wall-key-comes-back, locker-wall-line, locker-wall-three-guests, locker-wall-take-all-back, locker-wall-new-size, locker-wall-other-input
import React, { useState } from 'react';

const OPENING_SIZE = 4;

/** One place for each locker, row by row: the number of its key, or null when the locker is free. */
type Lockers = readonly (number | null)[];
type Rows = (number | null)[][];

const emptyWall = (size: number): Rows => Array(size).fill(Array(size).fill(null));

/** Returns the lowest number that no locker has. Ask only while a locker is free. */
function lowestFreeKey(lockers: Lockers): number {
  const taken = new Set(lockers);
  let lowest = 0;
  while (taken.has(lowest)) lowest += 1;
  return lowest;
}

export function LockerWall() {
  const [size, setSize] = useState(OPENING_SIZE);
  const [rows, setLockers] = useState(() => emptyWall(OPENING_SIZE));
  const lockers: Lockers = rows.flat();

  const inUse = lockers.filter((held) => held !== null).length;
  const nextKey = inUse < lockers.length ? lowestFreeKey(lockers) : 'none';

  function pressLocker(pressed: number) {
    const next = [...rows];
    const row = Math.floor(pressed / size);
    next[row][pressed % size] = lockers[pressed] === null ? lowestFreeKey(lockers) : null;
    setLockers(next);
  }

  function giveKeys(guests: number) {
    const next = rows.map((row) => [...row]);
    for (let guest = 0; guest < guests && next.flat().includes(null); guest += 1) {
      const place = next.flat().indexOf(null);
      next[Math.floor(place / size)][place % size] = lowestFreeKey(next.flat());
    }
    setLockers(next);
  }

  function changeSize(text: string) {
    const newSize = Number(text);
    if (!Number.isInteger(newSize) || newSize < 2 || newSize > 8 || newSize === size) return;
    setSize(newSize);
    setLockers(emptyWall(newSize));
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
          defaultValue={OPENING_SIZE}
          onChange={(event) => changeSize(event.target.value)}
        />
      </div>
      <div
        className="wall"
        role="group"
        aria-label="Lockers"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {lockers.map((held, place) => (
          <button
            key={place}
            type="button"
            className={held === null ? undefined : 'used'}
            aria-label={`${placeName(place, size)}, ${held === null ? 'free' : `key ${held}`}`}
            onClick={() => pressLocker(place)}
          >
            {held}
          </button>
        ))}
      </div>
      <p className="status" role="status">
        {inUse} of {lockers.length} lockers in use. Next key: {nextKey}
      </p>
      <div className="actions">
        <button type="button" onClick={() => giveKeys(3)}>
          Keys for 3 guests
        </button>
        <button type="button" onClick={() => setLockers(emptyWall(size))}>
          Take all keys back
        </button>
      </div>
    </section>
  );
}

/** Returns the name of a place, such as Row 2, locker 3 for place 6 in rows of 4. */
function placeName(place: number, size: number): string {
  return `Row ${Math.floor(place / size) + 1}, locker ${(place % size) + 1}`;
}
