// Wrong: the status line is in a box that is hidden until the first lap
import React, { useEffect, useState } from 'react';
import { clock } from './clock';

function formatTime(ms: number): string {
  const tenths = Math.floor(ms / 100);
  const seconds = Math.floor(tenths / 10);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}.${tenths % 10}`;
}

export function Stopwatch() {
  const [zeroAt, setZeroAt] = useState<number | null>(null);
  const [time, setTime] = useState(0);
  const [ends, setEnds] = useState<number[]>([]);

  useEffect(() => {
    if (zeroAt === null) return;
    const timer = setInterval(() => setTime(clock.now() - zeroAt), 50);
    return () => clearInterval(timer);
  }, [zeroAt]);

  const laps = ends.map((end, i) => end - (i ? ends[i - 1] : 0));
  const best = laps.length > 1 ? laps.indexOf(Math.min(...laps)) : -1;

  return (
    <section aria-label="Stopwatch">
      <p className="time" role="timer">{formatTime(time)}</p>
      <div className="buttons">
        <button type="button" onClick={() => {
          if (zeroAt === null) setZeroAt(clock.now() - time);
        }}>Start</button>
        <button type="button" onClick={() => {
          if (zeroAt === null) return;
          setTime(clock.now() - zeroAt);
          setZeroAt(null);
        }}>Pause</button>
        <button type="button" onClick={() => {
          if (zeroAt === null) return;
          const total = clock.now() - zeroAt;
          setEnds([...ends, total]);
        }}>Lap</button>
        <button type="button" onClick={() => {
          setZeroAt(null);
          setTime(0);
          setEnds([]);
        }}>Reset</button>
      </div>
      <div hidden={laps.length === 0}>
        <p className="status" role="status">
          {laps.length > 0 && `Lap ${laps.length}: ${formatTime(laps[laps.length - 1])}`}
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
            {laps.map((lap, i) => (
              <tr key={i}>
                <th scope="row">{i + 1} {i === best && <span className="fastest">fastest</span>}</th>
                <td>{formatTime(lap)}</td>
                <td>{formatTime(ends[i])}</td>
              </tr>
            )).reverse()}
          </tbody>
        </table>
      </div>
    </section>
  );
}
