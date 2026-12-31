// Wrong: Reset forgets the start time, so Pause brings a time back and Lap adds a row
// Fails: stopwatch-reset
import React, { useEffect, useRef, useState } from 'react';
import { clock } from './clock';

type Lap = { number: number; time: number; total: number };

export function Stopwatch() {
  const [time, setTime] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAt = useRef<number | null>(null);
  const sumBefore = useRef(0); // the pieces of the big time before the last Start
  const lapStartedAt = useRef(0);
  const lapBefore = useRef(0); // the pieces of this lap before the last Start

  useEffect(() => () => clearInterval(timer.current!), []);

  function start() {
    if (timer.current !== null) return;
    startedAt.current = clock.now();
    lapStartedAt.current = startedAt.current;
    timer.current = setInterval(() => setTime(sumBefore.current + clock.now() - startedAt.current!), 50);
  }

  function pause() {
    if (startedAt.current === null) return;
    const at = clock.now();
    clearInterval(timer.current!);
    sumBefore.current += at - startedAt.current;
    lapBefore.current += at - lapStartedAt.current;
    setTime(sumBefore.current);
    timer.current = null;
    startedAt.current = null;
  }

  function lap() {
    if (startedAt.current === null) return;
    const at = clock.now();
    const entry = {
      number: laps.length + 1,
      time: lapBefore.current + at - lapStartedAt.current,
      total: sumBefore.current + at - startedAt.current,
    };
    setLaps([entry, ...laps]);
    lapStartedAt.current = at;
    lapBefore.current = 0;
  }

  function reset() {
    clearInterval(timer.current!);
    timer.current = null;
    sumBefore.current = 0;
    lapBefore.current = 0;
    setTime(0);
    setLaps([]);
  }

  let fastest: Lap | null = null;
  if (laps.length > 1) {
    for (const one of laps) if (!fastest || one.time <= fastest.time) fastest = one;
  }

  return (
    <section aria-label="Stopwatch">
      <p className="time" role="timer">{format(time)}</p>
      <div className="buttons">
        <button type="button" onClick={start}>Start</button>
        <button type="button" onClick={pause}>Pause</button>
        <button type="button" onClick={lap}>Lap</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
      <p className="status" role="status">{laps[0] ? `Lap ${laps[0].number}: ${format(laps[0].time)}` : ''}</p>
      <table className="laps">
        <caption>Finished laps</caption>
        <thead><tr><th scope="col">Number</th><th scope="col">Lap time</th><th scope="col">Total</th></tr></thead>
        <tbody>
          {laps.map((one) => (
            <tr key={one.number}>
              <td>{one.number} {one === fastest && <span className="fastest">fastest</span>}</td>
              <td>{format(one.time)}</td>
              <td>{format(one.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function format(ms: number) {
  const tenths = Math.floor(ms / 100);
  return `${Math.floor(tenths / 600)}:${String(Math.floor(tenths / 10) % 60).padStart(2, '0')}.${tenths % 10}`;
}
