// Wrong: the length of an old pause is taken from every later lap
// Fails: stopwatch-laps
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
  const paused = useRef(0); // the length of all pauses in this lap
  const pausedAt = useRef<number | null>(null);

  useEffect(() => () => clearInterval(timer.current!), []);

  function start() {
    if (startedAt.current !== null) return;
    startedAt.current = clock.now();
    if (pausedAt.current === null) lapStartedAt.current = startedAt.current;
    else paused.current += startedAt.current - pausedAt.current;
    timer.current = setInterval(() => setTime(sumBefore.current + clock.now() - startedAt.current!), 50);
  }

  function pause() {
    if (startedAt.current === null) return;
    const at = clock.now();
    clearInterval(timer.current!);
    sumBefore.current += at - startedAt.current;
    pausedAt.current = at;
    setTime(sumBefore.current);
    startedAt.current = null;
  }

  function lap() {
    if (startedAt.current === null) return;
    const at = clock.now();
    const entry = {
      number: laps.length + 1,
      time: at - lapStartedAt.current - paused.current,
      total: sumBefore.current + at - startedAt.current,
    };
    setLaps([entry, ...laps]);
    lapStartedAt.current = at;
  }

  function reset() {
    clearInterval(timer.current!);
    startedAt.current = null;
    sumBefore.current = 0;
    paused.current = 0;
    pausedAt.current = null;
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
