// Wrong: the menu has one list for the overview and another one for the practice pages
import React, { useEffect, useRef, useState } from 'react';
import { clock } from './clock';
import { pages } from './pages';

function asText(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function PracticeApp() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [breakIds, setBreakIds] = useState<string[]>([]);
  const [saved, setSaved] = useState<Record<string, number>>({});
  const [since, setSince] = useState(0);
  const [now, setNow] = useState(0);
  const running = openId !== null && !breakIds.includes(openId);
  const timeOf = (id: string) => (saved[id] ?? 0) + (running && id === openId ? now - since : 0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(clock.now()), 250);
    return () => clearInterval(timer);
  }, [running]);

  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(openId);
  useEffect(() => {
    if (shown.current === openId) return;
    shown.current = openId;
    heading.current?.focus();
  }, [openId]);

  function save() {
    const moment = clock.now();
    if (running) setSaved({ ...saved, [openId as string]: (saved[openId as string] ?? 0) + moment - since });
    setSince(moment);
    setNow(moment);
  }

  const page = pages.find((p) => p.id === openId);
  const entry = (id: string | null, name: string) => (
    <button
      type="button"
      aria-current={id === openId ? 'page' : undefined}
      onClick={() => {
        if (id === openId) return;
        save();
        setOpenId(id);
      }}
    >
      {name}
    </button>
  );

  return (
    <div className="practice">
      <nav aria-label="Practice">
        <ul>
          <li>{entry(null, 'Overview')}</li>
        </ul>
        <ul>
          {pages.map((p) => (
            <li key={p.id}>
              {entry(p.id, p.name)} <span className="time">{asText(timeOf(p.id))}</span>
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
            <button
              type="button"
              onClick={() => {
                save();
                setBreakIds(running ? [...breakIds, page.id] : breakIds.filter((id) => id !== page.id));
              }}
            >
              {running ? 'Break' : 'Go on'}
            </button>
          </>
        ) : (
          <>
            <table className="times">
              <tbody>
                {pages.map((p) => (
                  <tr key={p.id}>
                    <th scope="row">{p.name}</th>
                    <td>{asText(timeOf(p.id))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              All together: <span className="sum">{asText(pages.reduce((a, p) => a + timeOf(p.id), 0))}</span>
            </p>
          </>
        )}
      </main>
    </div>
  );
}
