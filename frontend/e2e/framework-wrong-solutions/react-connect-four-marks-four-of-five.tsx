// Wrong (task 2): the board is scanned in windows of four, so only four discs of a line of five are marked.
import React, { useMemo, useState } from 'react';
import './App.css';

export const ROWS = 6;
export const COLS = 7;
export type Disc = 'red' | 'yellow';
export type Cell = Disc | 'empty';
export const NAMES: Record<Disc, string> = { red: 'Red', yellow: 'Yellow' };
export const emptyBoard = (): Cell[][] => Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill('empty'));

// Keeps only the moves and scans the whole board in windows of four, so a line of five is found as its first four discs.
function findLine(board: Cell[][]): number[][] | null {
  const steps = [[0, 1], [1, 0], [1, 1], [-1, 1]];
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const disc = board[r][c];
      if (disc === 'empty') continue;
      for (const [dr, dc] of steps) {
        const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]);
        if (cells.every(([rr, cc]) => rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && board[rr][cc] === disc)) return cells;
      }
    }
  }
  return null;
}

export default function App() {
  const [moves, setMoves] = useState<number[]>([]);
  const board = useMemo(() => {
    const next = emptyBoard();
    moves.forEach((col, n) => {
      const row = next.map((cells) => cells[col]).lastIndexOf('empty');
      next[row][col] = n % 2 === 0 ? 'red' : 'yellow';
    });
    return next;
  }, [moves]);
  const line = useMemo(() => findLine(board), [board]);
  const winner = line ? board[line[0][0]][line[0][1]] : null;
  const full = moves.length === ROWS * COLS;
  const turn: Disc = moves.length % 2 === 0 ? 'red' : 'yellow';
  const status = winner && winner !== 'empty' ? `${NAMES[winner]} wins` : full ? 'It is a draw' : `${NAMES[turn]} to move`;
  const over = line !== null || full;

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
            onClick={() => setMoves((past) => [...past, col])}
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
              data-win={line?.some(([r, c]) => r === row && c === col) ? 'true' : undefined}
            />
          )),
        )}
      </div>
      <button type="button" className="restart" onClick={() => setMoves([])}>
        Restart
      </button>
    </main>
  );
}
