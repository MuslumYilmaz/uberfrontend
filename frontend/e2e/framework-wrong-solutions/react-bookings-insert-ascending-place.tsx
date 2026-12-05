// Wrong (task 3): the stored list is kept sorted and a new booking goes where an ascending sort would put it, so it lands wrong while the sort is descending.
import React, { useRef, useState } from 'react';
import './App.css';

export type Room = 'Single' | 'Double' | 'Suite';

export type Booking = {
  id: number;
  name: string;
  email: string;
  nights: number;
  room: Room;
};

/** The room types, in the order the form offers them. */
export const ROOMS: Room[] = ['Single', 'Double', 'Suite'];

/** The bookings the table starts with, in the order they were made. */
export const INITIAL_BOOKINGS: Booking[] = [
  { id: 1, name: 'Maria Lopez', email: 'maria@example.com', nights: 3, room: 'Double' },
  { id: 2, name: 'ahmed khan', email: 'ahmed@example.com', nights: 10, room: 'Single' },
  { id: 3, name: 'Chen Wei', email: 'chen@example.com', nights: 9, room: 'Suite' },
];

type Form = { name: string; email: string; nights: string; room: string };
type Errors = Partial<Record<keyof Form, string>>;
type SortKey = 'name' | 'nights';
type Sort = { key: SortKey; direction: 'ascending' | 'descending' } | null;

const EMPTY_FORM: Form = { name: '', email: '', nights: '', room: '' };

function validate(form: Form): Errors {
  const errors: Errors = {};
  const name = form.name.trim();
  if (name.length < 2 || name.length > 40) errors.name = 'Enter a name of 2 to 40 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Enter a valid email address.';
  const nights = form.nights.trim();
  if (!/^\d+$/.test(nights) || Number(nights) < 1 || Number(nights) > 30) {
    errors.nights = 'Nights must be a whole number from 1 to 30.';
  }
  if (form.room === '') errors.room = 'Choose a room.';
  return errors;
}

function compare(a: Booking, b: Booking, key: SortKey): number {
  if (key === 'nights') return a.nights - b.nights;
  return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
}

export default function App() {
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [sort, setSort] = useState<Sort>(null);
  const nextId = useRef(INITIAL_BOOKINGS.length + 1);

  // The rows are a sorted copy, so the stored order never changes and a new booking lands in its sorted place.
  const rows = bookings;

  const update = (field: keyof Form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const id = nextId.current;
    nextId.current += 1;
    const booking: Booking = {
      id,
      name: form.name.trim(),
      email: form.email.trim(),
      nights: Number(form.nights.trim()),
      room: form.room as Room,
    };
    setBookings((current) => {
      if (sort === null) return [...current, booking];
      const at = current.findIndex((other) => compare(booking, other, sort.key) < 0);
      return at === -1 ? [...current, booking] : [...current.slice(0, at), booking, ...current.slice(at)];
    });
    setForm(EMPTY_FORM);
  };

  const sortBy = (key: SortKey) => {
    const next: Sort =
      sort?.key === key && sort.direction === 'ascending' ? { key, direction: 'descending' } : { key, direction: 'ascending' };
    setSort(next);
    setBookings((current) => [...current].sort((a, b) => compare(a, b, key) * (next.direction === 'ascending' ? 1 : -1)));
  };

  const remove = (id: number) => setBookings((current) => current.filter((booking) => booking.id !== id));

  const ariaSort = (key: SortKey) => (sort?.key === key ? sort.direction : undefined);

  return (
    <main className="bookings-page">
      <h1 className="page-title">Bookings</h1>
      <form className="booking-form" noValidate onSubmit={submit}>
        <label className="field">
          <span className="field-label">Guest name</span>
          <input className="guest-name" value={form.name} onChange={update('name')} />
        </label>
        {errors.name && <p className="field-error name-error">{errors.name}</p>}
        <label className="field">
          <span className="field-label">Email</span>
          <input className="email" inputMode="email" value={form.email} onChange={update('email')} />
        </label>
        {errors.email && <p className="field-error email-error">{errors.email}</p>}
        <label className="field">
          <span className="field-label">Nights</span>
          <input className="nights" inputMode="numeric" value={form.nights} onChange={update('nights')} />
        </label>
        {errors.nights && <p className="field-error nights-error">{errors.nights}</p>}
        <label className="field">
          <span className="field-label">Room</span>
          <select className="room" value={form.room} onChange={update('room')}>
            <option value="">Choose a room</option>
            {ROOMS.map((room) => (
              <option key={room} value={room}>
                {room}
              </option>
            ))}
          </select>
        </label>
        {errors.room && <p className="field-error room-error">{errors.room}</p>}
        <button type="submit" className="add">
          Add booking
        </button>
      </form>
      <table className="bookings">
        <thead>
          <tr>
            <th className="col-name" aria-sort={ariaSort('name')}>
              <button type="button" className="sort-name" onClick={() => sortBy('name')}>
                Name
              </button>
            </th>
            <th className="col-email">Email</th>
            <th className="col-nights" aria-sort={ariaSort('nights')}>
              <button type="button" className="sort-nights" onClick={() => sortBy('nights')}>
                Nights
              </button>
            </th>
            <th className="col-room">Room</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((booking) => (
            <tr key={booking.id} className="booking-row">
              <td className="cell-name">{booking.name}</td>
              <td className="cell-email">{booking.email}</td>
              <td className="cell-nights">{booking.nights}</td>
              <td className="cell-room">{booking.room}</td>
              <td>
                <button
                  type="button"
                  className="remove"
                  aria-label={`Remove ${booking.name}`}
                  onClick={() => remove(booking.id)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {bookings.length === 0 && <p className="empty">No bookings yet.</p>}
    </main>
  );
}
