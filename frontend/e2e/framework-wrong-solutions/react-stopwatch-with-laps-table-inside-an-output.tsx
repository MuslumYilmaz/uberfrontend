// Wrong: the table stands in an output element, so a screen reader reads every new row out
import React, { useEffect, useState } from 'react';
import { clock } from './clock';

function write(ms: number): string {
  const t = Math.floor(ms / 100);
  return `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}.${t % 10}`;
}

export function Stopwatch() {
  const [zero, setZero] = useState<number | null>(null);
  const [time, setTime] = useState(0);
  const [ends, setEnds] = useState<number[]>([]);

  useEffect(() => {
    if (zero === null) return;
    const id = setInterval(() => setTime(clock.now() - zero), 50);
    return () => clearInterval(id);
  }, [zero]);

  const own = ends.map((end, i) => end - (ends[i - 1] ?? 0));
  const best = own.length > 1 ? own.indexOf(Math.min(...own)) : -1;

  return (
    <section aria-label="Stopwatch">
      <p className="time" role="timer">{write(time)}</p>
      <div className="buttons">
        <button type="button" onClick={() => zero === null && setZero(clock.now() - time)}>Start</button>
        <button type="button" onClick={() => { if (zero !== null) { setTime(clock.now() - zero); setZero(null); } }}>Pause</button>
        <button type="button" onClick={() => { if (zero !== null) setEnds([...ends, clock.now() - zero]); }}>Lap</button>
        <button type="button" onClick={() => { setZero(null); setTime(0); setEnds([]); }}>Reset</button>
      </div>
      <p className="status" role="status">{own.length > 0 && `Lap ${own.length}: ${write(own[own.length - 1])}`}</p>
      <output>
        <table className="laps">
          <caption>Finished laps</caption>
          <thead>
            <tr><th scope="col">Number</th><th scope="col">Lap time</th><th scope="col">Total</th></tr>
          </thead>
          <tbody>
            {own.map((l, i) => (
              <tr key={i}>
                <th scope="row">{i + 1} {i === best && <span className="fastest">fastest</span>}</th>
                <td>{write(l)}</td>
                <td>{write(ends[i])}</td>
              </tr>
            )).reverse()}
          </tbody>
        </table>
      </output>
    </section>
  );
}
