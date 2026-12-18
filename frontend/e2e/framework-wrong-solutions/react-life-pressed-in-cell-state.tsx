// Wrong (task 2): each cell keeps its own pressed state, set when it mounts, so it goes stale when Next or Randomize changes the board.
import React, { useState } from 'react';
import './App.css';

/** The board size the app uses: 6 rows of 8 cells. */
export const ROWS = 6;
export const COLS = 8;

/** A board is a list of rows, each a list of cells: true for a live cell. */
export type Board = boolean[][];

/**
 * Given: a rows by cols board, filled row by row from the top left with one call to random() per cell. A cell is
 * alive when its draw is below `density`.
 */
export function randomBoard(rows: number, cols: number, random: () => number = Math.random, density = 0.3): Board {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => random() < density));
}

/**
 * Given: the next generation under Conway's rules. A live cell with two or three live neighbours stays alive, a dead
 * cell with exactly three comes alive, and every other cell is dead in the next generation. Cells past the edges
 * count as dead. It returns a new board and leaves the one it is given unchanged.
 */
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

/** A new board with one cell flipped. Only the row that changes is copied; the other rows are shared. */
function toggleCell(board: Board, row: number, col: number): Board {
  return board.map((cells, r) => (r === row ? cells.map((alive, c) => (c === col ? !alive : alive)) : cells));
}

function Cell({ alive, label, onToggle }: { alive: boolean; label: string; onToggle: () => void }) {
  // The cell's own copy of whether it is pressed, set once when it mounts.
  const [pressed, setPressed] = useState(alive);
  return (
    <button
      type="button"
      className="cell"
      data-alive={alive}
      aria-pressed={pressed}
      aria-label={label}
      style={alive ? { background: '#111827' } : undefined}
      onClick={() => {
        setPressed((value) => !value);
        onToggle();
      }}
    />
  );
}

export default function App() {
  // The initializer runs on the first render only, so later renders do not draw a new board.
  const [board, setBoard] = useState<Board>(() => randomBoard(ROWS, COLS));
  const [generation, setGeneration] = useState(0);

  function next() {
    setBoard((current) => nextGeneration(current));
    setGeneration((count) => count + 1);
  }

  function toggle(row: number, col: number) {
    setBoard((current) => toggleCell(current, row, col));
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
              <Cell key={c} alive={alive} label={`Row ${r + 1}, column ${c + 1}`} onToggle={() => toggle(r, c)} />
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}
