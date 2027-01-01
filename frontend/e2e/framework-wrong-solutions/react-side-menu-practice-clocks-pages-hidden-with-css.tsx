// Wrong: all pages stay in the HTML and are only hidden, so every clock runs
// Fails: clocks-menu, clocks-run, clocks-sleep, clocks-break, clocks-same-page, clocks-overview, clocks-timers
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { clock } from './clock';
import { pages, type PracticePage } from './pages';

/** A page gives its time to the app after this many milliseconds. */
const TICK_MS = 250;

export function PracticeApp() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [breakIds, setBreakIds] = useState<readonly string[]>([]);
  const [times, setTimes] = useState<Readonly<Record<string, number>>>({});

  // This function must stay the same. A new one would start the effect of the page again. The cleanup of the effect
  // changes the state, so React would render again, without an end.
  const addTime = useCallback((id: string, milliseconds: number) => {
    setTimes((old) => ({ ...old, [id]: (old[id] ?? 0) + milliseconds }));
  }, []);

  const heading = useRef<HTMLHeadingElement>(null);
  const shownId = useRef(openId);
  useEffect(() => {
    if (shownId.current === openId) return;
    shownId.current = openId;
    heading.current?.focus();
  }, [openId]);

  function startOrEndBreak(id: string) {
    setBreakIds(breakIds.includes(id) ? breakIds.filter((other) => other !== id) : [...breakIds, id]);
  }

  const page = pages.find(({ id }) => id === openId);
  const timeOf = (id: string) => times[id] ?? 0;
  const entry = (id: string | null, name: string) => (
    <button type="button" aria-current={id === openId ? 'page' : undefined} onClick={() => setOpenId(id)}>
      {name}
    </button>
  );

  return (
    <div className="practice">
      <nav aria-label="Practice">
        <ul>
          <li>{entry(null, 'Overview')}</li>
          {pages.map(({ id, name }) => (
            <li key={id}>
              {entry(id, name)} <span className="time">{formatTime(timeOf(id))}</span>
            </li>
          ))}
        </ul>
      </nav>
      {/* With this key, each page has a new heading. It takes the focus even if the old one still has it. */}
      <main key={openId ?? 'overview'}>
        <h1 ref={heading} tabIndex={-1}>
          {page ? page.name : 'Overview'}
        </h1>
        {pages.map((one) => (
          <div key={one.id} style={{ display: one.id === openId ? undefined : 'none' }}>
            <PageWithClock
              page={one}
              onBreak={breakIds.includes(one.id)}
              addTime={addTime}
              startOrEndBreak={startOrEndBreak}
            />
          </div>
        ))}
        {!page && (
          <>
            <table className="times">
              <thead>
                <tr>
                  <th scope="col">Page</th>
                  <th scope="col">Time</th>
                </tr>
              </thead>
              <tbody>
                {pages.map(({ id, name }) => (
                  <tr key={id}>
                    <th scope="row">{name}</th>
                    <td>{formatTime(timeOf(id))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              All together: <span className="sum">{formatTime(pages.reduce((sum, { id }) => sum + timeOf(id), 0))}</span>
            </p>
          </>
        )}
      </main>
    </div>
  );
}

interface PageWithClockProps {
  page: PracticePage;
  onBreak: boolean;
  addTime: (id: string, milliseconds: number) => void;
  startOrEndBreak: (id: string) => void;
}

/** One page. Its clock runs from the moment it is on the screen until it leaves, but not in a break. */
function PageWithClock({ page, onBreak, addTime, startOrEndBreak }: PageWithClockProps) {
  const { id, tasks } = page;

  useEffect(() => {
    if (onBreak) return;
    let last = clock.now();
    function addPiece() {
      const moment = clock.now();
      addTime(id, moment - last);
      last = moment;
    }
    const timer = setInterval(addPiece, TICK_MS);
    return () => {
      clearInterval(timer);
      addPiece();
    };
  }, [id, onBreak, addTime]);

  return (
    <>
      <ul className="tasks">
        {tasks.map((task) => (
          <li key={task}>{task}</li>
        ))}
      </ul>
      <button type="button" onClick={() => startOrEndBreak(id)}>
        {onBreak ? 'Go on' : 'Break'}
      </button>
    </>
  );
}

/** Returns minutes and seconds, such as 1:05 for 65,900 milliseconds. What is left over is cut off. */
function formatTime(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
