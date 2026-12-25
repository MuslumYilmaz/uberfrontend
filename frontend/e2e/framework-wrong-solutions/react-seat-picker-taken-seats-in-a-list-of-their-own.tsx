// Wrong: the taken seats are a second list that is empty again after a reload
import React, { useState, type FormEvent } from 'react';
import { bookingsKey, hall, maxSeats } from './hall';

interface Booking {
  name: string;
  seats: string[];
}

/** The rows with their seats. The id of a seat is its row and its number, such as `B3`. */
const rows = hall.map(({ letter, seats }) => ({
  letter,
  seats: Array.from({ length: seats }, (_, index) => ({ id: `${letter}${index + 1}`, number: index + 1 })),
}));

const hallOrder = rows.flatMap((row) => row.seats.map((seat) => seat.id));

function readBookings(): Booking[] {
  try {
    const stored = JSON.parse(localStorage.getItem(bookingsKey) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export function SeatPicker() {
  const [bookings, setBookings] = useState<Booking[]>(readBookings);
  const [name, setName] = useState('');
  const [number, setNumber] = useState(1);
  // The ids in the order of the clicks.
  const [chosen, setChosen] = useState<string[]>([]);
  const [hasTried, setHasTried] = useState(false);

  const [takenSeats, setTakenSeats] = useState<string[]>([]);
  const taken = new Set(takenSeats);
  let missing = '';
  if (!name.trim()) missing = 'Enter a name';
  else if (chosen.length < number) missing = `Seats still missing: ${number - chosen.length}`;

  function chooseOrGiveBack(id: string) {
    if (chosen.includes(id)) setChosen(chosen.filter((other) => other !== id));
    else if (chosen.length < number) setChosen([...chosen, id]);
  }

  function changeNumber(next: number) {
    setNumber(next);
    setChosen(chosen.slice(0, next));
  }

  function book(event: FormEvent) {
    event.preventDefault();
    if (missing) {
      setHasTried(true);
      return;
    }
    const seats = hallOrder.filter((id) => chosen.includes(id));
    const next = [...bookings, { name: name.trim(), seats }];
    localStorage.setItem(bookingsKey, JSON.stringify(next));
    setBookings(next);
    setTakenSeats([...takenSeats, ...seats]);
    setName('');
    setNumber(1);
    setChosen([]);
    setHasTried(false);
  }

  return (
    <section aria-label="Booking">
      <form onSubmit={book}>
        <div className="fields">
          <label>
            Name
            <input name="guest" autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            Number of seats
            <select name="number" value={number} onChange={(event) => changeNumber(Number(event.target.value))}>
              {Array.from({ length: maxSeats }, (_, index) => (
                <option key={index + 1}>{index + 1}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="plan">
          {rows.map((row) => (
            <div key={row.letter} className="row">
              <span className="row-letter">{row.letter}</span>
              {row.seats.map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  className="seat"
                  aria-label={`Row ${row.letter}, seat ${seat.number}`}
                  aria-pressed={chosen.includes(seat.id)}
                  disabled={taken.has(seat.id)}
                  onClick={() => chooseOrGiveBack(seat.id)}
                >
                  {seat.number}
                </button>
              ))}
            </div>
          ))}
        </div>
        <p className="count" role="status">
          {`${chosen.length} of ${number} seats chosen`}
        </p>
        <button type="submit">Book</button>
        <p className="message" role="alert">
          {hasTried && missing}
        </p>
      </form>
      <h2>Bookings</h2>
      <ul className="bookings">
        {bookings.map((booking, index) => (
          <li key={index}>{`${booking.name}: ${booking.seats.join(', ')}`}</li>
        ))}
      </ul>
    </section>
  );
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
.plan {
  display: grid;
  gap: 4px;
}

.row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
}

.row-letter {
  width: 14px;
}

.seat {
  width: clamp(24px, 7.5vw, 36px);
  aspect-ratio: 1;
}

.bookings li {
  overflow-wrap: anywhere;
}
`;
document.head.append(layoutStyles);
