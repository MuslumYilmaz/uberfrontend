// Wrong: the time in the overview is added to the page before it
// Fails: clocks-overview
import React, { useEffect, useRef, useState } from 'react';
import { clock } from './clock';
import { pages } from './pages';

/** The menu writes the running time again after this many milliseconds. */
const TICK_MS = 250;

export function PracticeApp() {
  // The id of the open page, or null for the overview.
  const [openId, setOpenId] = useState<string | null>(null);
  const [breakIds, setBreakIds] = useState<readonly string[]>([]);
  // The time of each page up to the moment `since`. A page that was never open has no number yet.
  const [saved, setSaved] = useState<Readonly<Record<string, number>>>({});
  const [since, setSince] = useState(0);
  // The last moment that we know. The times on the screen belong to it.
  const [now, setNow] = useState(0);
  const lastId = useRef<string | null>(null);

  const running = openId !== null && !breakIds.includes(openId);
  const timeAt = (moment: number, id: string) =>
    (saved[id] ?? 0) + (running && id === openId ? moment - since : 0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(clock.now()), TICK_MS);
    return () => clearInterval(timer);
  }, [running]);

  const heading = useRef<HTMLHeadingElement>(null);
  const shownId = useRef(openId);
  useEffect(() => {
    if (shownId.current === openId) return;
    shownId.current = openId;
    heading.current?.focus();
  }, [openId]);

  /** Saves the time of the open page. If its clock runs on, it counts from this moment. */
  function save() {
    const moment = clock.now();
    if (openId !== null) setSaved({ ...saved, [openId]: timeAt(moment, openId) });
    setSince(moment);
    setNow(moment);
  }

  function open(id: string | null) {
    if (id === openId) return;
    if (openId === null && lastId.current !== null && !breakIds.includes(lastId.current)) {
      setSaved({ ...saved, [lastId.current]: (saved[lastId.current] ?? 0) + clock.now() - since });
      setSince(clock.now());
      setNow(clock.now());
    } else {
      save();
    }
    lastId.current = id ?? openId;
    setOpenId(id);
  }

  function startOrEndBreak(id: string) {
    save();
    setBreakIds(running ? [...breakIds, id] : breakIds.filter((other) => other !== id));
  }

  const page = pages.find(({ id }) => id === openId);
  const entry = (id: string | null, name: string) => (
    <button type="button" aria-current={id === openId ? 'page' : undefined} onClick={() => open(id)}>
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
              {entry(id, name)} <span className="time">{formatTime(timeAt(now, id))}</span>
            </li>
          ))}
        </ul>
      </nav>
      {/* With this key, each page has a new heading. It takes the focus even if the old one still has it. */}
      <main key={openId ?? 'overview'}>
        <h1 ref={heading} tabIndex={-1}>
          {page ? page.name : 'Overview'}
        </h1>
        {page ? (
          <>
            <ul className="tasks">
              {page.tasks.map((task) => (
                <li key={task}>{task}</li>
              ))}
            </ul>
            <button type="button" onClick={() => startOrEndBreak(page.id)}>
              {running ? 'Break' : 'Go on'}
            </button>
          </>
        ) : (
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
                    <td>{formatTime(timeAt(now, id))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              All together: <span className="sum">{formatTime(pages.reduce((sum, { id }) => sum + timeAt(now, id), 0))}</span>
            </p>
          </>
        )}
      </main>
    </div>
  );
}

/** Returns minutes and seconds, such as 1:05 for 65,900 milliseconds. What is left over is cut off. */
function formatTime(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
