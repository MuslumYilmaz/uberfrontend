// Wrong: After Resume a timeout waits for the rest of the tick, and nobody clears it when the show is removed from the page.
// Fails: drone-show-unmount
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

  const timeout = useRef<number | undefined>();
  const interval = useRef<number | undefined>();
  const tickAt = useRef(0);
  const rest = useRef(TICK_MS);
  const goal = useRef(places);
  goal.current = places;

  function tick() {
    tickAt.current = performance.now();
    setCells((current) => nextCells(current, goal.current));
  }

  useEffect(() => {
    if (!isFlying) return;
    tickAt.current = performance.now() - (TICK_MS - rest.current);
    timeout.current = window.setTimeout(() => {
      tick();
      interval.current = window.setInterval(tick, TICK_MS);
    }, rest.current);
  }, [isFlying]);

  useEffect(() => {
    if (isFlying) return;
    window.clearTimeout(timeout.current);
    window.clearInterval(interval.current);
    rest.current = mode === 'paused' ? Math.max(1, TICK_MS - (performance.now() - tickAt.current)) : TICK_MS;
  }, [isFlying, mode]);
  useEffect(() => () => window.clearInterval(interval.current), []);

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
