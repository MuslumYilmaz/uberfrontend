// Wrong: A click on Next shape writes a count into the line and does not think of the drones that are all in place already.
// Fails: drone-show-status
import React, { useEffect, useState } from 'react';
import { drones, shapes, TICK_MS, type Cell } from './show';

/** One step from `from` towards `to`. When there is nothing left to go, it stays where it is. */
function closer(from: number, to: number): number {
  return from + Math.sign(to - from);
}

/** Where the drones are one tick later. */
export function nextCells(cells: readonly Cell[], places: readonly Cell[]): Cell[] {
  return cells.map((cell, i) => ({
    column: closer(cell.column, places[i].column),
    row: closer(cell.row, places[i].row),
  }));
}

export function countInPlace(cells: readonly Cell[], places: readonly Cell[]): number {
  return cells.filter((cell, i) => cell.column === places[i].column && cell.row === places[i].row).length;
}

export function DroneShow() {
  const [cells, setCells] = useState<readonly Cell[]>(() => drones.map((drone) => drone.start));
  const [shapeIndex, setShapeIndex] = useState(0);
  // What the last click asked for. A flight also ends by itself, and that follows from the cells.
  const [mode, setMode] = useState<'ready' | 'flying' | 'paused'>('ready');

  const { places } = shapes[shapeIndex];
  const inPlace = countInPlace(cells, places);
  const isComplete = inPlace === drones.length;
  const isFlying = mode === 'flying' && !isComplete;
  const [line, setLine] = useState(`${inPlace} of ${drones.length} drones in place`);

  useEffect(() => {
    if (!isFlying) return;
    const timer = setInterval(() => {
      const next = nextCells(cells, places);
      const count = countInPlace(next, places);
      setCells(next);
      setLine(count === drones.length ? `All ${count} drones are in place` : `${count} of ${drones.length} drones in place`);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isFlying, places, cells]);

  function flyToNextShape() {
    const next = (shapeIndex + 1) % shapes.length;
    setShapeIndex(next);
    setLine(`${countInPlace(cells, shapes[next].places)} of ${drones.length} drones in place`);
    setMode('flying');
  }

  return (
    <section className="show">
      <div className="sky" role="img" aria-label="Eight drones over the lake">
        {drones.map(({ letter }, i) => {
          const { column, row } = cells[i];
          return (
            <span
              key={letter}
              className="drone"
              data-cell={`${column},${row}`}
              style={{ translate: `${(column - 1) * 100}% ${(row - 1) * 100}%` }}
            >
              {letter}
            </span>
          );
        })}
      </div>
      <p className="status" role="status">
        {line}
      </p>
      <div className="controls">
        <button type="button" disabled={isComplete} onClick={() => setMode(isFlying ? 'paused' : 'flying')}>
          {isFlying ? 'Pause' : mode === 'paused' && !isComplete ? 'Resume' : 'Start'}
        </button>
        <button type="button" onClick={flyToNextShape}>
          Next shape
        </button>
      </div>
    </section>
  );
}
