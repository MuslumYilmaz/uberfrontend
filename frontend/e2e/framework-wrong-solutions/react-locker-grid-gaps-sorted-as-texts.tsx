// Wrong: the keys that came back are sorted as texts, so 10 goes out before 2
// Fails: locker-wall-three-guests
import React, { useState } from 'react';

const OPENING_SIZE = 4;

/** One place for each locker, row by row: the number of its key, or null when the locker is free. */
type Lockers = readonly (number | null)[];

const emptyWall = (size: number): Lockers => Array(size * size).fill(null);

/** Returns the lowest number that no locker has. Ask only while a locker is free. */
function lowestFreeKey(lockers: Lockers): number {
  const highest = lockers.reduce<number>((top, held) => Math.max(top, held ?? -1), -1);
  const gaps = [...Array(highest + 1).keys()].filter((key) => !lockers.includes(key)).sort();
  return gaps[0] ?? highest + 1;
}

export function LockerWall() {
  const [size, setSize] = useState(OPENING_SIZE);
  const [lockers, setLockers] = useState(() => emptyWall(OPENING_SIZE));

  const inUse = lockers.filter((held) => held !== null).length;
  const nextKey = inUse < lockers.length ? lowestFreeKey(lockers) : 'none';

  function pressLocker(pressed: number) {
    setLockers((current) =>
      current.map((held, place) => {
        if (place !== pressed) return held;
        return held === null ? lowestFreeKey(current) : null;
      }),
    );
  }

  function giveKeys(guests: number) {
    setLockers((current) => {
      const next = [...current];
      for (let guest = 0; guest < guests && next.includes(null); guest += 1) {
        next[next.indexOf(null)] = lowestFreeKey(next);
      }
      return next;
    });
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
