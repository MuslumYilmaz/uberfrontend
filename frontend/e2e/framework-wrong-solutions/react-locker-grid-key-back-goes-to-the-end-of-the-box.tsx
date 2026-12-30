// Wrong: the box is a queue: a key that came back waits behind all others
// Fails: locker-wall-lowest-key, locker-wall-key-comes-back, locker-wall-line, locker-wall-three-guests, locker-wall-other-input
import React, { useReducer } from 'react';


interface DeskState {
  size: number;
  /** The key of each locker, row by row, or null when the locker is free. */
  lockers: readonly (number | null)[];
  /** The keys that no locker has, the lowest one first. */
  box: readonly number[];
}

type DeskAction =
  | { type: 'press'; place: number }
  | { type: 'guests'; count: number }
  | { type: 'open'; size: number };

function openDesk(size: number): DeskState {
  const count = size * size;
  return { size, lockers: Array(count).fill(null), box: Array.from({ length: count }, (_, number) => number) };
}

function setLocker(lockers: DeskState['lockers'], place: number, held: number | null) {
  return lockers.map((old, other) => (other === place ? held : old));
}

function deskReducer(state: DeskState, action: DeskAction): DeskState {
  const { size, lockers, box } = state;
  switch (action.type) {
    case 'press': {
      const held = lockers[action.place];
      if (held === null) return { size, lockers: setLocker(lockers, action.place, box[0]), box: box.slice(1) };
      // Without the comparison, sort() compares the numbers as texts, and 10 comes before 9.
      return { size, lockers: setLocker(lockers, action.place, null), box: [...box, held] };
    }
    case 'guests': {
      const place = lockers.indexOf(null);
      if (action.count === 0 || place < 0) return state;
      return deskReducer(deskReducer(state, { type: 'press', place }), { type: 'guests', count: action.count - 1 });
    }
    case 'open':
      return openDesk(action.size);
  }
}

export function LockerWall() {
  const [{ size, lockers, box }, dispatch] = useReducer(deskReducer, 4, openDesk);

  function changeSize(text: string) {
    const newSize = Number(text);
    if (Number.isInteger(newSize) && newSize >= 2 && newSize <= 8 && newSize !== size) {
      dispatch({ type: 'open', size: newSize });
    }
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
          onChange={(event) => changeSize(event.target.value)}
        />
      </div>
      <div
        className="wall"
        role="group"
        aria-label="Lockers"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {lockers.map((held, place) => {
          const name = `Row ${Math.floor(place / size) + 1}, locker ${(place % size) + 1}`;
          return (
            <button
              key={place}
              type="button"
              className={held === null ? undefined : 'used'}
              aria-label={`${name}, ${held === null ? 'free' : `key ${held}`}`}
              onClick={() => dispatch({ type: 'press', place })}
            >
              {held}
            </button>
          );
        })}
      </div>
      <p className="status" role="status">
        {lockers.length - box.length} of {lockers.length} lockers in use. Next key: {box[0] ?? 'none'}
      </p>
      <div className="actions">
        <button type="button" onClick={() => dispatch({ type: 'guests', count: 3 })}>
          Keys for 3 guests
        </button>
        <button type="button" onClick={() => dispatch({ type: 'open', size })}>
          Take all keys back
        </button>
      </div>
    </section>
  );
}
