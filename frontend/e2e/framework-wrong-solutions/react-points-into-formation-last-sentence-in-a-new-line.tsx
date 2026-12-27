// Wrong: another element says that all drones are in place, so a screen reader may leave this sentence out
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
  const [cells, setCells] = useState<readonly Cell[]>(() => drones.map((drone) => drone.start));
  const [shapeIndex, setShapeIndex] = useState(0);
  const [mode, setMode] = useState<'ready' | 'flying' | 'paused'>('ready');
  const { places } = shapes[shapeIndex];
  const inPlace = countInPlace(cells, places);
  const isComplete = inPlace === drones.length;
  const isFlying = mode === 'flying' && !isComplete;

  useEffect(() => {
    if (!isFlying) return;
    const timer = setInterval(() => setCells((current) => nextCells(current, places)), TICK_MS);
    return () => clearInterval(timer);
  }, [isFlying, places]);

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
      {isComplete ? (
        <div className="status" role="status">
          All 8 drones are in place
        </div>
      ) : (
        <p className="status" role="status">
          {`${inPlace} of 8 drones in place`}
        </p>
      )}
      <div className="controls">
        <button type="button" disabled={isComplete} onClick={() => setMode(isFlying ? 'paused' : 'flying')}>
          {isFlying ? 'Pause' : mode === 'paused' && !isComplete ? 'Resume' : 'Start'}
        </button>
        <button
          type="button"
          onClick={() => {
            setShapeIndex((shapeIndex + 1) % shapes.length);
            setMode('flying');
          }}
        >
          Next shape
        </button>
      </div>
    </section>
  );
}
