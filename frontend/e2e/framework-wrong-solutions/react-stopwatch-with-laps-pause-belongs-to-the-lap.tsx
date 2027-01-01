// Wrong: the lap time is the time on the clock since the last click on Lap
// Fails: stopwatch-laps
import React, { useEffect, useRef, useState } from 'react';
import { clock } from './clock';

interface Lap {
  number: number;
  time: number;
  total: number;
}

export function Stopwatch() {
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const startedAt = useRef(0);
  const before = useRef(0);
  const lastLapEnd = useRef(0);

  useEffect(() => () => clearInterval(timer.current), []);

  const total = () => before.current + clock.now() - startedAt.current;

  const start = () => {
    if (running) return;
    startedAt.current = clock.now();
    timer.current = setInterval(() => setTime(total()), 100);
    setRunning(true);
  };

  const pause = () => {
    if (!running) return;
    clearInterval(timer.current);
    before.current = total();
    setTime(before.current);
    setRunning(false);
  };

  const lap = () => {
    if (!running) return;
    const end = total();
    const own = clock.now() - (laps.length ? lastLapEnd.current : startedAt.current);
    lastLapEnd.current = clock.now();
    setLaps((old) => [{ number: old.length + 1, time: own, total: end }, ...old]);
  };

  const reset = () => {
    clearInterval(timer.current);
    before.current = 0;
    lastLapEnd.current = 0;
    setRunning(false);
    setTime(0);
    setLaps([]);
  };

  let best: Lap | null = null;
  if (laps.length >= 2) {
    for (const one of laps) {
      if (best === null || one.time <= best.time) best = one;
    }
  }

  return (
    <section aria-label="Stopwatch">
      <p className="time" role="timer">
        {show(time)}
      </p>
      <div className="buttons">
        <button type="button" onClick={start} disabled={running}>
          Start
        </button>
        <button type="button" onClick={pause} disabled={!running}>
          Pause
        </button>
        <button type="button" onClick={lap} disabled={!running}>
          Lap
        </button>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
      <p className="status" role="status">
        {laps.length > 0 ? `Lap ${laps[0].number}: ${show(laps[0].time)}` : ''}
      </p>
      <table className="laps">
        <caption>Finished laps</caption>
        <thead>
          <tr>
            <th scope="col">Number</th>
            <th scope="col">Lap time</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {laps.map((one) => (
            <tr key={one.number}>
              <td>
                {one.number}{' '}
                {one === best ? <strong className="fastest">fastest</strong> : null}
              </td>
              <td>{show(one.time)}</td>
              <td>{show(one.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function show(ms: number) {
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  const tenths = Math.floor((ms % 1000) / 100);
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}.${tenths}`;
}
