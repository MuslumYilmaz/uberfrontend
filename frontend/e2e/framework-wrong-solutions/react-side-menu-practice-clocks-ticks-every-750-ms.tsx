// Wrong: the time is written every 750 ms, so a new second can come more than half a second late
import React, { useEffect, useRef, useState } from 'react';
import { clock } from './clock';
import { pages } from './pages';

const write = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function PracticeApp() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [breakIds, setBreakIds] = useState<readonly string[]>([]);
  const [saved, setSaved] = useState<Record<string, number>>({});
  const [since, setSince] = useState(0);
  const [now, setNow] = useState(0);
  const running = openId !== null && !breakIds.includes(openId);
  const timeAt = (at: number, id: string) => (saved[id] ?? 0) + (running && id === openId ? at - since : 0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(clock.now()), 750);
    return () => clearInterval(timer);
  }, [openId, running]);

  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(openId);
  useEffect(() => {
    if (shown.current === openId) return;
    shown.current = openId;
    heading.current?.focus();
  }, [openId]);

  function save() {
    const at = clock.now();
    if (openId !== null) setSaved({ ...saved, [openId]: timeAt(at, openId) });
    setSince(at);
    setNow(at);
  }
  function open(id: string | null) {
    if (id === openId) return;
    save();
    setOpenId(id);
  }
  function toggle(id: string) {
    save();
    setBreakIds(running ? [...breakIds, id] : breakIds.filter((other) => other !== id));
  }

  const page = pages.find((p) => p.id === openId);
  const entry = (id: string | null, name: string) => (
    <button type="button" aria-current={id === openId ? 'page' : undefined} onClick={() => open(id)}>{name}</button>
  );

  return (
    <div className="practice">
      <nav aria-label="Practice">
        <ul>
          <li>{entry(null, 'Overview')}</li>
          {pages.map((p) => (
            <li key={p.id}>{entry(p.id, p.name)}<span className="time">{write(timeAt(now, p.id))}</span></li>
          ))}
        </ul>
      </nav>
      <main key={openId ?? 'overview'}>
        <h1 ref={heading} tabIndex={-1}>{page ? page.name : 'Overview'}</h1>
        {page ? (
          <>
            <ul className="tasks">{page.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
            <button type="button" onClick={() => toggle(page.id)}>{running ? 'Break' : 'Go on'}</button>
          </>
        ) : (
          <>
            <table className="times">
              <tbody>
                {pages.map((p) => (
                  <tr key={p.id}><th scope="row">{p.name}</th><td>{write(timeAt(now, p.id))}</td></tr>
                ))}
              </tbody>
            </table>
            <p>All together: <span className="sum">{write(pages.reduce((a, p) => a + timeAt(now, p.id), 0))}</span></p>
          </>
        )}
      </main>
    </div>
  );
}
