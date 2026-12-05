// Wrong (task 4): each event is split only with the events it overlaps directly, so a chain of overlaps gets uneven widths.
import React, { useEffect, useState } from 'react';
import './App.css';

export type CalendarEvent = { id: string; title: string; date: string; start: string; end: string };

/** The day the calendar treats as today. It is fixed, so the page always opens on the same week; it is a Wednesday. */
export const TODAY = '2026-07-01';

/** The grid covers 08:00 to 20:00 at one pixel per minute, so a day's `.day-body` is 720 px tall. */
export const DAY_START_MINUTES = 8 * 60;
export const PX_PER_MINUTE = 1;

/** A day's `.day-body` is 140 px wide; App.css sets the same width. */
export const COLUMN_WIDTH = 140;

/** The events the fake server knows when a check gives it none. Each starts and ends on its own day, inside 08:00 to 20:00. */
const DEFAULT_EVENTS: CalendarEvent[] = [
  { id: 'e1', title: 'Design review', date: '2026-06-29', start: '09:15', end: '10:40' },
  { id: 'e2', title: 'Sprint planning', date: '2026-06-30', start: '10:00', end: '11:30' },
  { id: 'e3', title: 'Vendor call', date: '2026-06-30', start: '10:30', end: '12:00' },
  { id: 'e4', title: 'Workshop', date: '2026-07-01', start: '13:00', end: '15:00' },
  { id: 'e5', title: 'One-to-one', date: '2026-07-01', start: '13:30', end: '14:00' },
  { id: 'e6', title: 'Interview', date: '2026-07-01', start: '13:45', end: '14:30' },
  { id: 'e7', title: 'Triage', date: '2026-07-02', start: '09:00', end: '10:00' },
  { id: 'e8', title: 'Code review', date: '2026-07-02', start: '09:30', end: '11:00' },
  { id: 'e9', title: 'Pairing', date: '2026-07-02', start: '10:00', end: '11:30' },
  { id: 'e10', title: 'Demo', date: '2026-07-03', start: '14:00', end: '15:00' },
  { id: 'e11', title: 'Retro', date: '2026-07-03', start: '15:00', end: '16:00' },
  { id: 'e12', title: 'Gym', date: '2026-07-04', start: '10:05', end: '10:20' },
  { id: 'e13', title: 'Inbox zero', date: '2026-07-03', start: '08:30', end: '09:30' },
  { id: 'e14', title: 'Roadmap', date: '2026-07-03', start: '09:00', end: '10:00' },
  { id: 'e15', title: 'Coffee chat', date: '2026-07-03', start: '09:45', end: '10:15' },
  { id: 'e16', title: 'Swim', date: '2026-07-04', start: '11:00', end: '12:00' },
  { id: 'e17', title: 'Lunch', date: '2026-07-04', start: '12:00', end: '12:30' },
  { id: 'e18', title: 'Brunch', date: '2026-07-05', start: '09:00', end: '10:00' },
  { id: 'e19', title: 'Call home', date: '2026-07-05', start: '09:20', end: '10:20' },
  { id: 'e20', title: 'Board game', date: '2026-07-05', start: '13:00', end: '14:00' },
  { id: 'e21', title: 'Walk', date: '2026-07-05', start: '13:15', end: '13:45' },
  { id: 'e22', title: 'Reading', date: '2026-07-05', start: '13:30', end: '14:30' },
  { id: 'n1', title: 'Board prep', date: '2026-07-06', start: '08:00', end: '08:45' },
  { id: 'n2', title: 'Release party', date: '2026-07-08', start: '19:00', end: '20:00' },
  { id: 'p1', title: 'Quarterly review', date: '2026-06-26', start: '16:20', end: '17:05' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parts(date: string): [number, number, number] {
  const [year, month, day] = date.split('-').map(Number);
  return [year, month, day];
}

/** Dates are 'YYYY-MM-DD' strings. The helpers count in UTC, so no time zone can shift a day. */
export function addDays(date: string, days: number): string {
  const [year, month, day] = parts(date);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** The Monday of the week that holds `date`. */
export function startOfWeek(date: string): string {
  const [year, month, day] = parts(date);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return addDays(date, -((weekday + 6) % 7));
}

/** A day's header text, such as `Mon 29 Jun`. */
export function dayLabel(date: string): string {
  const [year, month, day] = parts(date);
  return `${WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]} ${day} ${MONTHS[month - 1]}`;
}

/** The week's title, such as `29 Jun – 5 Jul 2026`, or `6 – 12 Jul 2026` inside one month. */
export function weekLabel(weekStart: string): string {
  const [, startMonth, startDay] = parts(weekStart);
  const [endYear, endMonth, endDay] = parts(addDays(weekStart, 6));
  const from = startMonth === endMonth ? `${startDay}` : `${startDay} ${MONTHS[startMonth - 1]}`;
  return `${from} – ${endDay} ${MONTHS[endMonth - 1]} ${endYear}`;
}

/** Minutes since midnight of an 'HH:MM' time. */
export function minutesOf(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** How long the fake server takes to answer: the week after TODAY's week is slow on purpose. */
export function latencyFor(weekStart: string): number {
  return weekStart === addDays(startOfWeek(TODAY), 7) ? 1500 : 600;
}

/**
 * The fake server's events. Some checks give it other events of the same shape through localStorage before the page
 * loads, so the calendar must place events by the rules, never by these ids or times.
 */
function serverEvents(): CalendarEvent[] {
  try {
    const seeded = window.localStorage.getItem('calendar-server-events');
    if (seeded) return JSON.parse(seeded) as CalendarEvent[];
  } catch {
    // This frame may have no storage: the default events apply.
  }
  return DEFAULT_EVENTS;
}

/** The fake endpoint: the events of the 7 days from `weekStart`, a Monday, after `latencyFor(weekStart)` ms. */
export function fetchWeekEvents(weekStart: string): Promise<CalendarEvent[]> {
  const days = new Set(Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)));
  const events = serverEvents().filter((event) => days.has(event.date)).map((event) => ({ ...event }));
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(events), latencyFor(weekStart));
  });
}

export type Box = { top: number; left: number; width: number; height: number };

/** One event, placed at `box` (in pixels) inside its day's `.day-body`. */
export function EventBox({ event, box }: { event: CalendarEvent; box: Box }) {
  return (
    <div className="event" data-id={event.id} style={{ top: box.top, left: box.left, width: box.width, height: box.height }}>
      <span className="event-title">{event.title}</span>
      <span className="event-time">
        {event.start}–{event.end}
      </span>
    </div>
  );
}

/**
 * Places one day's events. Events that overlap, directly or through others, form a group; each event takes the
 * leftmost lane that is free when it starts, and every event of a group is as wide as the column divided by its lanes.
 */
function layoutDay(events: CalendarEvent[]): Map<string, Box> {
  const sorted = [...events].sort(
    (a, b) => minutesOf(a.start) - minutesOf(b.start) || minutesOf(b.end) - minutesOf(a.end),
  );
  const boxes = new Map<string, Box>();
  let group: { event: CalendarEvent; lane: number }[] = [];
  let laneEnds: number[] = [];
  let groupEnd = 0;

  const place = () => {
    const width = COLUMN_WIDTH / laneEnds.length;
    for (const { event, lane } of group) {
      const start = minutesOf(event.start);
      const end = minutesOf(event.end);
      boxes.set(event.id, {
        top: (start - DAY_START_MINUTES) * PX_PER_MINUTE,
        height: (end - start) * PX_PER_MINUTE,
        left: lane * width,
        width,
      });
    }
    group = [];
    laneEnds = [];
  };

  const overlaps = (a: CalendarEvent, b: CalendarEvent) =>
    minutesOf(a.start) < minutesOf(b.end) && minutesOf(b.start) < minutesOf(a.end);
  sorted.forEach((event) => {
    const start = minutesOf(event.start);
    const end = minutesOf(event.end);
    const others = sorted.filter((other) => other !== event && overlaps(event, other));
    const width = COLUMN_WIDTH / (others.length + 1);
    const lane = others.filter((other) => sorted.indexOf(other) < sorted.indexOf(event)).length;
    boxes.set(event.id, { top: (start - DAY_START_MINUTES) * PX_PER_MINUTE, height: (end - start) * PX_PER_MINUTE, left: lane * width, width });
  });
  for (const event of [] as CalendarEvent[]) {
    const start = minutesOf(event.start);
    const end = minutesOf(event.end);
    if (group.length > 0 && start >= groupEnd) place();
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(end);
    } else {
      laneEnds[lane] = end;
    }
    groupEnd = group.length === 0 ? end : Math.max(groupEnd, end);
    group.push({ event, lane });
  }
  if (group.length > 0) place();
  return boxes;
}

export default function App() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(TODAY));
  // null while the shown week's events are on their way.
  const [events, setEvents] = useState<CalendarEvent[] | null>(null);

  useEffect(() => {
    let current = true;
    fetchWeekEvents(weekStart).then((loaded) => {
      // An answer for a week that is no longer shown is dropped.
      if (current) setEvents(loaded);
    });
    return () => {
      current = false;
    };
  }, [weekStart]);

  const goTo = (next: string) => {
    if (next === weekStart) return;
    setEvents(null);
    setWeekStart(next);
  };

  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  return (
    <main className="calendar">
      <header className="toolbar">
        <button type="button" className="previous" onClick={() => goTo(addDays(weekStart, -7))}>
          Previous week
        </button>
        <button type="button" className="today" onClick={() => goTo(startOfWeek(TODAY))}>
          Today
        </button>
        <button type="button" className="next" onClick={() => goTo(addDays(weekStart, 7))}>
          Next week
        </button>
        <h1 className="week-label">{weekLabel(weekStart)}</h1>
      </header>
      {events === null && (
        <p className="loading" role="status">
          Loading events…
        </p>
      )}
      <div className="week">
        {days.map((date) => {
          const dayEvents = (events ?? []).filter((event) => event.date === date);
          const boxes = layoutDay(dayEvents);
          return (
            <section key={date} className="day-column" data-date={date} aria-current={date === TODAY ? 'date' : undefined}>
              <h2 className="day-header">{dayLabel(date)}</h2>
              <div className="day-body">
                {dayEvents.map((event) => (
                  <EventBox key={event.id} event={event} box={boxes.get(event.id)!} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
