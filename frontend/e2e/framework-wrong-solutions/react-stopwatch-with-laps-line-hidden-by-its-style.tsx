// Wrong: a style hides the empty status line, so a screen reader may miss the first lap
import React, { useEffect, useState } from 'react';
import { clock } from './clock';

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
      <p className="time" role="timer">{format(time)}</p>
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
          setTime(total);
          setEnds([...ends, total]);
        }}>Lap</button>
        <button type="button" onClick={() => {
          setZeroAt(null);
          setTime(0);
          setEnds([]);
        }}>Reset</button>
      </div>
      <p className="status" role="status" style={laps.length === 0 ? { display: 'none' } : undefined}>
        {laps.length > 0 && `Lap ${laps.length}: ${format(laps[laps.length - 1])}`}
      </p>
      <table className="laps">
        <caption>Finished laps</caption>
        <thead>
          <tr><th scope="col">Number</th><th scope="col">Lap time</th><th scope="col">Total</th></tr>
        </thead>
        <tbody>
          {laps.map((lap, i) => (
            <tr key={i}>
              <th scope="row">{i + 1} {i === best && <span className="fastest">fastest</span>}</th>
              <td>{format(lap)}</td>
              <td>{format(ends[i])}</td>
            </tr>
          )).reverse()}
        </tbody>
      </table>
    </section>
  );
}

function format(ms: number): string {
  const t = Math.floor(ms / 100);
  return `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}.${t % 10}`;
}
