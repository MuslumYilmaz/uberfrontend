// Wrong (task 2): the board is scanned as one flat list, so a line runs on from the end of one row to the start of the next.
import React, { useState } from 'react';
import './App.css';

/** The board: 6 rows, numbered 0 at the top, and 7 columns, numbered 0 at the left. */
export const ROWS = 6;
export const COLS = 7;

export type Disc = 'red' | 'yellow';

/** What a cell holds, as its data-disc attribute reads. */
export type Cell = Disc | 'empty';

export const NAMES: Record<Disc, string> = { red: 'Red', yellow: 'Yellow' };

/** Given: a board with every cell empty, read as board[row][col]. */
export const emptyBoard = (): Cell[][] => Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill('empty'));

type Line = Array<[number, number]>;

/** Across, down and the two diagonals, as a step in rows and columns. */
const DIRECTIONS: Array<[number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

/** The cells of a line of four or more through the given cell, all of its colour, or null. */
function lineThrough(board: Cell[][], row: number, col: number): Line | null {
  const cells = board.flat();
  const disc = board[row][col];
  const at = row * COLS + col;
  for (const step of [1, COLS, COLS + 1, COLS - 1]) {
    const line = [at];
    for (const sign of [1, -1]) {
      let index = at + step * sign;
      while (index >= 0 && index < cells.length && cells[index] === disc) {
        line.push(index);
        index += step * sign;
      }
    }
    if (line.length >= 4) return line.map((index): [number, number] => [Math.floor(index / COLS), index % COLS]);
  }
  return null;
}

export default function App() {
  const [board, setBoard] = useState<Cell[][]>(emptyBoard);
  const [turn, setTurn] = useState<Disc>('red');
  const [win, setWin] = useState<{ disc: Disc; line: Line } | null>(null);

  const full = board[0].every((cell) => cell !== 'empty');
  const over = win !== null || full;

  const drop = (col: number) => {
    if (over) return;
    const row = board.map((cells) => cells[col]).lastIndexOf('empty');
    if (row < 0) return;
    const next = board.map((cells) => [...cells]);
    next[row][col] = turn;
    setBoard(next);
    const line = lineThrough(next, row, col);
    if (line) {
      setWin({ disc: turn, line });
      return;
    }
    setTurn(turn === 'red' ? 'yellow' : 'red');
  };

  const restart = () => {
    setBoard(emptyBoard());
    setTurn('red');
    setWin(null);
  };

  const inLine = (row: number, col: number) => win?.line.some(([r, c]) => r === row && c === col) ?? false;
  const status = win ? `${NAMES[win.disc]} wins` : full ? 'It is a draw' : `${NAMES[turn]} to move`;

  return (
    <main className="game">
      <h1 className="game-title">Connect Four</h1>
      <p className="status" role="status">
        {status}
      </p>
      <div className="drops">
        {Array.from({ length: COLS }, (_, col) => (
          <button
            key={col}
            type="button"
            className="drop"
            aria-label={`Drop in column ${col + 1}`}
            disabled={over || board[0][col] !== 'empty'}
            onClick={() => drop(col)}
          >
            ↓
          </button>
        ))}
      </div>
      <div className="board" role="group" aria-label="Board">
        {board.map((cells, row) =>
          cells.map((cell, col) => (
            <div
              key={`${row}-${col}`}
              className="cell"
              role="img"
              aria-label={`Row ${row + 1}, column ${col + 1}: ${cell}`}
              data-disc={cell}
              data-win={inLine(row, col) ? 'true' : undefined}
            />
          )),
        )}
      </div>
      <button type="button" className="restart" onClick={restart}>
        Restart
      </button>
    </main>
  );
}
