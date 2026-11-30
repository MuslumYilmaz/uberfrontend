// Wrong (task 1): today is matched by month and day, so the 10th of February is marked again in 2029.
import React, { useState } from 'react';
import './App.css';

/** Given: today, fixed so that every run and every check sees the same month. */
export const TODAY = new Date(2028, 1, 10);

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Day names in the order Date.getDay() numbers them, from Sunday. */
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** The header of the grid: weeks start on Monday. */
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Given: a date as the page writes it, such as Thursday, 17 February 2028. */
export function formatDate(date: Date): string {
  return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function App() {
  const [shown, setShown] = useState({ year: TODAY.getFullYear(), month: TODAY.getMonth() });
  const [chosen, setChosen] = useState<Date | null>(null);

  const { year, month } = shown;
  // Day 0 of the next month is the last day of this one.
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // getDay() counts from Sunday; the grid counts from Monday.
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const todaysMonth = year === TODAY.getFullYear() && month === TODAY.getMonth();

  const move = (step: number) => {
    const first = new Date(year, month + step, 1);
    setShown({ year: first.getFullYear(), month: first.getMonth() });
  };

  return (
    <main className="booking">
      <h1 className="booking-title">Choose your journey date</h1>
      <section className="calendar" aria-label="Journey date">
        <div className="calendar-head">
          <button type="button" className="prev" aria-label="Previous month" disabled={todaysMonth} onClick={() => move(-1)}>
            ‹
          </button>
          <h2 className="month-label" aria-live="polite">
            {MONTHS[month]} {year}
          </h2>
          <button type="button" className="next" aria-label="Next month" onClick={() => move(1)}>
            ›
          </button>
        </div>
        <div className="weekdays" aria-hidden="true">
          {WEEKDAYS.map((name) => (
            <span key={name} className="weekday">
              {name}
            </span>
          ))}
        </div>
        <div className="days">
          {Array.from({ length: blanks }, (_, index) => (
            <span key={`blank-${index}`} className="blank" />
          ))}
          {Array.from({ length: daysInMonth }, (_, index) => {
            const date = new Date(year, month, index + 1);
            return (
              <button
                key={index}
                type="button"
                className="day"
                aria-label={formatDate(date)}
                aria-current={date.getMonth() === TODAY.getMonth() && date.getDate() === TODAY.getDate() ? 'date' : undefined}
                aria-pressed={chosen !== null && sameDay(date, chosen)}
                disabled={date < TODAY}
                onClick={() => setChosen(date)}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </section>
      <p className="selected-date" aria-live="polite">
        {chosen ? `Journey date: ${formatDate(chosen)}` : 'No date chosen'}
      </p>
    </main>
  );
}
