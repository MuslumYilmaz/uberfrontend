// Wrong: the sum is rounded and not cut
import React, { useEffect, useRef, useState } from 'react';
import { clock } from './clock';
import { pages } from './pages';

export function PracticeApp() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [breakIds, setBreakIds] = useState<readonly string[]>([]);
  const [saved, setSaved] = useState<Readonly<Record<string, number>>>({});
  const [since, setSince] = useState(0);
  const [now, setNow] = useState(0);

  const running = openId !== null && !breakIds.includes(openId);
  const timeAt = (moment: number, id: string) =>
    (saved[id] ?? 0) + (running && id === openId ? moment - since : 0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(clock.now()), 250);
    return () => clearInterval(timer);
  }, [running]);

  const heading = useRef<HTMLHeadingElement>(null);
  const shownId = useRef(openId);
  useEffect(() => {
    if (shownId.current === openId) return;
    shownId.current = openId;
    heading.current?.focus();
  }, [openId]);

  function save() {
    const moment = clock.now();
    if (openId !== null) setSaved({ ...saved, [openId]: timeAt(moment, openId) });
    setSince(moment);
    setNow(moment);
  }

  function open(id: string | null) {
    if (id === openId) return;
    save();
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
  const totalSeconds = Math.round(pages.reduce((sum, { id }) => sum + timeAt(now, id), 0) / 1000);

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
              All together: <span className="sum">{formatTime(totalSeconds * 1000)}</span>
            </p>
          </>
        )}
      </main>
    </div>
  );
}

function formatTime(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
