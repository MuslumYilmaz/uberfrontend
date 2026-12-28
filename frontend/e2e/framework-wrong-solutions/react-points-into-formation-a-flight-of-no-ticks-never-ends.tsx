// Wrong: The ticks of a flight are counted down, and the end is noticed only when the count goes from 1 to 0.
// Fails: drone-show-stop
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

/** The number of ticks until the last drone arrives. */
function longestWay(cells: readonly Cell[], places: readonly Cell[]): number {
  return Math.max(
    ...cells.map((cell, i) => Math.max(Math.abs(places[i].column - cell.column), Math.abs(places[i].row - cell.row))),
  );
}

export function DroneShow() {
  const [cells, setCells] = useState<readonly Cell[]>(() => drones.map((drone) => drone.start));
  const [shapeIndex, setShapeIndex] = useState(0);
  // What the last click asked for. A flight also ends by itself, and that follows from the cells.
  const [mode, setMode] = useState<'ready' | 'flying' | 'paused'>('ready');

  const { places } = shapes[shapeIndex];
  const inPlace = countInPlace(cells, places);
  const isComplete = inPlace === drones.length;
  const isFlying = mode === 'flying';
  const ticksLeft = useRef(0);

  useEffect(() => {
    if (!isFlying) return;
    ticksLeft.current = longestWay(cells, places);
    const timer = setInterval(() => {
      setCells((current) => nextCells(current, places));
      ticksLeft.current -= 1;
      if (ticksLeft.current === 0) setMode('ready');
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isFlying, places]);

  function flyToNextShape() {
    setShapeIndex((shapeIndex + 1) % shapes.length);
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
