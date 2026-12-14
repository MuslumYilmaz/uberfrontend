// Wrong (task 2): styles the cells that were alive on the first board, so a cell that comes alive later still looks dead.
import React, { useRef, useState } from 'react';
import './App.css';

export const ROWS = 6;
export const COLS = 8;

export type Board = boolean[][];

export function randomBoard(rows: number, cols: number, random: () => number = Math.random, density = 0.3): Board {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => random() < density));
}

export function nextGeneration(board: Board): Board {
  return board.map((cells, r) =>
    cells.map((alive, c) => {
      let neighbours = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          if ((dr !== 0 || dc !== 0) && board[r + dr]?.[c + dc]) neighbours += 1;
        }
      }
      return alive ? neighbours === 2 || neighbours === 3 : neighbours === 3;
    }),
  );
}

function toggleCell(board: Board, row: number, col: number): Board {
  return board.map((cells, r) => (r === row ? cells.map((alive, c) => (c === col ? !alive : alive)) : cells));
}

export default function App() {
  const [board, setBoard] = useState<Board>(() => randomBoard(ROWS, COLS));
  const [generation, setGeneration] = useState(0);
  // The look is taken from the first board and never updated.
  const firstBoard = useRef<Board>(board);

  function next() {
    setBoard((current) => nextGeneration(current));
    setGeneration((count) => count + 1);
  }

  function randomize() {
    setBoard(randomBoard(ROWS, COLS));
    setGeneration(0);
  }

  return (
    <main className="life">
      <header className="life-header">
        <h1>Game of Life</h1>
        <p className="generation">Generation {generation}</p>
      </header>
      <div className="controls">
        <button type="button" className="next" onClick={next}>
          Next
        </button>
        <button type="button" className="randomize" onClick={randomize}>
          Randomize
        </button>
      </div>
      <div className="board" role="group" aria-label="Board">
        {board.map((cells, r) => (
          <div className="row" key={r}>
            {cells.map((alive, c) => (
              <button
                type="button"
                key={c}
                className="cell"
                style={firstBoard.current[r]?.[c] ? { background: '#111827' } : undefined}
                data-alive={alive}
                aria-pressed={alive}
                aria-label={`Row ${r + 1}, column ${c + 1}`}
                onClick={() => setBoard((current) => toggleCell(current, r, c))}
              />
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}