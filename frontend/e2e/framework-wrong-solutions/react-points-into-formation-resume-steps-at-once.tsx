// Wrong: The rest of the tick is worked out at Resume, so the time of the pause counts, and the drones step with the click.
// Fails: drone-show-pause
import React, { useEffect, useRef, useState } from 'react';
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

  const lastTick = useRef(0);

  useEffect(() => {
    if (!isFlying) return;
    const rest = Math.max(0, TICK_MS - (performance.now() - lastTick.current));
    let timer = window.setTimeout(function tick() {
      lastTick.current = performance.now();
      timer = window.setTimeout(tick, TICK_MS);
      setCells((current) => nextCells(current, places));
    }, rest);
    return () => window.clearTimeout(timer);
  }, [isFlying, places]);

  function flyToNextShape() {
    setShapeIndex((shapeIndex + 1) % shapes.length);
    if (!isFlying) lastTick.current = performance.now();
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
        {isComplete ? `All ${drones.length} drones are in place` : `${inPlace} of ${drones.length} drones in place`}
      </p>
      <div className="controls">
        <button
          type="button"
          disabled={isComplete}
          onClick={() => {
            if (mode === 'ready') lastTick.current = performance.now();
            setMode(isFlying ? 'paused' : 'flying');
          }}
        >
          {isFlying ? 'Pause' : mode === 'paused' && !isComplete ? 'Resume' : 'Start'}
        </button>
        <button type="button" onClick={flyToNextShape}>
          Next shape
        </button>
      </div>
    </section>
  );
}
