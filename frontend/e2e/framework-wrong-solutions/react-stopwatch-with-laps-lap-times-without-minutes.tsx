// Wrong: a lap of one minute or more is written without its minutes
import React, { useEffect, useState } from 'react';
import { clock } from './clock';

function formatTime(ms: number): string {
  const tenths = Math.floor(ms / 100);
  const seconds = Math.floor(tenths / 10);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}.${tenths % 10}`;
}

function formatLap(ms: number): string {
  const tenths = Math.floor(ms / 100);
  return `0:${String(Math.floor(tenths / 10) % 60).padStart(2, '0')}.${tenths % 10}`;
}

export function Stopwatch() {
  const [zeroAt, setZeroAt] = useState<number | null>(null);
  const [time, setTime] = useState(0);
  const [lapEnds, setLapEnds] = useState<number[]>([]);

  useEffect(() => {
    if (zeroAt === null) return;
    const timer = setInterval(() => setTime(clock.now() - zeroAt), 50);
    return () => clearInterval(timer);
  }, [zeroAt]);

  function start() {
    if (zeroAt === null) setZeroAt(clock.now() - time);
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
    setZeroAt(null);
    setTime(0);
    setLapEnds([]);
  }

  const lapTimes = lapEnds.map((end, i) => (i === 0 ? end : end - lapEnds[i - 1]));
  const fastest = lapTimes.length > 1 ? lapTimes.indexOf(Math.min(...lapTimes)) : -1;
  const count = lapTimes.length;

  return (
    <section aria-label="Stopwatch">
      <p className="time" role="timer">{formatTime(time)}</p>
      <div className="buttons">
        <button type="button" onClick={start}>Start</button>
        <button type="button" onClick={pause}>Pause</button>
        <button type="button" onClick={endLap}>Lap</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
      <p className="status" role="status">
        {count > 0 && `Lap ${count}: ${formatLap(lapTimes[count - 1])}`}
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
            .map((lapTime, i) => (
              <tr key={i}>
                <th scope="row">
                  {i + 1} {i === fastest && <span className="fastest">fastest</span>}
                </th>
                <td>{formatLap(lapTime)}</td>
                <td>{formatTime(lapEnds[i])}</td>
              </tr>
            ))
            .reverse()}
        </tbody>
      </table>
    </section>
  );
}
