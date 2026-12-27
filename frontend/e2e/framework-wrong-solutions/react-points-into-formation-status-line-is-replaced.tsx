// Wrong: React puts a new status line in the place of the old one at every change, so a screen reader may say nothing.
// Fails: drone-show-status
import React, { useEffect, useState } from 'react';
import { drones, shapes, TICK_MS, type Cell } from './show';

export function nextCells(cells: readonly Cell[], places: readonly Cell[]): Cell[] {
  return cells.map((cell, i) => ({
    column: cell.column + Math.sign(places[i].column - cell.column),
    row: cell.row + Math.sign(places[i].row - cell.row),
  }));
}

export function countInPlace(cells: readonly Cell[], places: readonly Cell[]): number {
  return cells.filter((cell, i) => cell.column === places[i].column && cell.row === places[i].row).length;
}

export function DroneShow() {
  const [cells, setCells] = useState<readonly Cell[]>(() => drones.map((d) => d.start));
  const [shape, setShape] = useState(0);
  const [mode, setMode] = useState<'ready' | 'flying' | 'paused'>('ready');
  const places = shapes[shape].places;
  const count = countInPlace(cells, places);
  const done = count === drones.length;
  const flying = mode === 'flying' && !done;
  const text = done ? 'All 8 drones are in place' : `${count} of 8 drones in place`;

  useEffect(() => {
    if (!flying) return;
    const timer = window.setInterval(() => setCells((current) => nextCells(current, places)), TICK_MS);
    return () => window.clearInterval(timer);
  }, [flying, places]);

  return (
    <section className="show">
      <div className="sky" role="img" aria-label="Eight drones over the lake">
        {drones.map(({ letter }, i) => (
          <span
            key={letter}
            className="drone"
            data-cell={`${cells[i].column},${cells[i].row}`}
            style={{ translate: `${(cells[i].column - 1) * 100}% ${(cells[i].row - 1) * 100}%` }}
          >
            {letter}
          </span>
        ))}
      </div>
      <p key={text} className="status" role="status">
        {text}
      </p>
      <div className="controls">
        <button type="button" disabled={done} onClick={() => setMode(flying ? 'paused' : 'flying')}>
          {flying ? 'Pause' : mode === 'paused' && !done ? 'Resume' : 'Start'}
        </button>
        <button
          type="button"
          onClick={() => {
            setShape((shape + 1) % shapes.length);
            setMode('flying');
          }}
        >
          Next shape
        </button>
      </div>
    </section>
  );
}
