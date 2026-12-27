// Wrong: Pause does not stop the tick that is on its way after the first step, so the drones make one more step.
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

  const now = useRef(cells);
  const goal = useRef(places);
  const timer = useRef<number | undefined>();
  const held = useRef(false);
  const waiting = useRef(new Set<number>());
  useEffect(() => () => waiting.current.forEach((id) => window.clearTimeout(id)), []);

  function planTick(): number {
    const id = window.setTimeout(() => {
      waiting.current.delete(id);
      now.current = nextCells(now.current, goal.current);
      setCells(now.current);
      if (countInPlace(now.current, goal.current) < drones.length && !held.current) planTick();
    }, TICK_MS);
    waiting.current.add(id);
    return id;
  }

  function start() {
    setMode('flying');
    held.current = false;
    waiting.current.forEach((id) => window.clearTimeout(id));
    waiting.current.clear();
    if (countInPlace(now.current, goal.current) < drones.length) timer.current = planTick();
  }

  function flyToNextShape() {
    const next = (shapeIndex + 1) % shapes.length;
    setShapeIndex(next);
    goal.current = shapes[next].places;
    if (!isFlying) start();
  }

  function startOrPause() {
    if (!isFlying) return start();
    window.clearTimeout(timer.current);
    held.current = true;
    setMode('paused');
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
        <button type="button" disabled={isComplete} onClick={startOrPause}>
          {isFlying ? 'Pause' : mode === 'paused' && !isComplete ? 'Resume' : 'Start'}
        </button>
        <button type="button" onClick={flyToNextShape}>
          Next shape
        </button>
      </div>
    </section>
  );
}
