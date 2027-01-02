// Wrong: Start keeps the first start time, so the time in a pause counts
// Fails: stopwatch-clock, stopwatch-pause, stopwatch-extra-clicks, stopwatch-laps
import React, { useEffect, useState } from 'react';
import { clock } from './clock';

/** The time is written again after this many milliseconds. Two times in a tenth, so that a tenth is rarely left out. */
const TICK_MS = 50;

export function Stopwatch() {
  // The moment on the clock at which this stopwatch was at zero, or null while it stands still.
  const [zeroAt, setZeroAt] = useState<number | null>(null);
  const [time, setTime] = useState(0);
  const first = React.useRef<number | null>(null);
  // The total time at the end of each lap, the first lap first.
  const [lapEnds, setLapEnds] = useState<readonly number[]>([]);

  useEffect(() => {
    if (zeroAt === null) return;
    const timer = setInterval(() => setTime(clock.now() - zeroAt), TICK_MS);
    return () => clearInterval(timer);
  }, [zeroAt]);

  function start() {
    if (zeroAt !== null) return;
    first.current ??= clock.now();
    setZeroAt(first.current);
  }

  function pause() {
    if (zeroAt === null) return;
    setTime(clock.now() - zeroAt);
    setZeroAt(null);
  }

  function endLap() {
    if (zeroAt === null) return;
    const total = clock.now() - zeroAt;
    setTime(total);
    setLapEnds((ends) => [...ends, total]);
  }

  function reset() {
    first.current = null;
    setZeroAt(null);
    setTime(0);
    setLapEnds([]);
  }

  const lapTimes = lapEnds.map((end, at) => (at === 0 ? end : end - lapEnds[at - 1]));
  const fastest = lapTimes.length > 1 ? lapTimes.indexOf(Math.min(...lapTimes)) : -1;
  const count = lapTimes.length;

  return (
    <section aria-label="Stopwatch">
      <p className="time" role="timer">
        {formatTime(time)}
      </p>
      <div className="buttons">
        <button type="button" onClick={start}>
          Start
        </button>
        <button type="button" onClick={pause}>
          Pause
        </button>
        <button type="button" onClick={endLap}>
          Lap
        </button>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
      <p className="status" role="status">
        {count > 0 && `Lap ${count}: ${formatTime(lapTimes[count - 1])}`}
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
          {lapTimes
            .map((lapTime, at) => (
              <tr key={at}>
                <th scope="row">
                  {at + 1} {at === fastest && <span className="fastest">fastest</span>}
                </th>
                <td>{formatTime(lapTime)}</td>
                <td>{formatTime(lapEnds[at])}</td>
              </tr>
            ))
            .reverse()}
        </tbody>
      </table>
    </section>
  );
}

/** Returns minutes, seconds and tenths, such as 1:05.3 for 65,390 milliseconds. What is left over is cut off. */
function formatTime(milliseconds: number): string {
  const tenths = Math.floor(milliseconds / 100);
  const seconds = Math.floor(tenths / 10);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}.${tenths % 10}`;
}
