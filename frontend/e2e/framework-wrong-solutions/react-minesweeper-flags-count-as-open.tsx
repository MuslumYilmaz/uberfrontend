// Wrong (task 3): the game is won when open and flagged cells fill the board, so a flag on a safe cell counts as opening it.
import React, { useState } from 'react';
import './App.css';

/** The board: 6 rows and 6 columns, numbered from 0 at the top left. */
export const ROWS = 6;
export const COLS = 6;

/** Given: where the mines are, as [row, column], so every run and every check sees the same board. */
export const MINES: Array<[number, number]> = [
  [2, 4],
  [3, 0],
  [4, 2],
  [4, 5],
  [5, 1],
];

export const isMine = (row: number, col: number) => MINES.some(([r, c]) => r === row && c === col);

/** What a cell shows, as its data-state attribute reads. */
export type CellState = 'hidden' | 'flagged' | 'open' | 'mine';

/** Given: what a cell announces; count is the number of mines among its neighbours. */
export function cellLabel(row: number, col: number, state: CellState, count: number): string {
  const shows = state !== 'open' ? state : count === 0 ? 'no mines around' : `${count} ${count === 1 ? 'mine' : 'mines'} around`;
  return `Row ${row + 1}, column ${col + 1}: ${shows}`;
}

type Status = 'playing' | 'won' | 'lost';

const STATUS_TEXT: Record<Status, string> = { playing: 'Playing', won: 'You win', lost: 'You lose' };

/** The up to eight cells around a cell that are on the board. */
function neighbours(row: number, col: number): Array<[number, number]> {
  const around: Array<[number, number]> = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      const r = row + dr;
      const c = col + dc;
      if ((dr !== 0 || dc !== 0) && r >= 0 && r < ROWS && c >= 0 && c < COLS) around.push([r, c]);
    }
  }
  return around;
}

/** How many mines touch each cell, worked out once because the mines never move. */
const COUNTS = Array.from({ length: ROWS }, (_, row) =>
  Array.from({ length: COLS }, (_, col) => neighbours(row, col).filter(([r, c]) => isMine(r, c)).length),
);

const SAFE_CELLS = ROWS * COLS - MINES.length;

const hiddenBoard = (): CellState[][] => Array.from({ length: ROWS }, () => Array<CellState>(COLS).fill('hidden'));

export default function App() {
  const [cells, setCells] = useState<CellState[][]>(hiddenBoard);
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState<Status>('playing');

  const over = status !== 'playing';
  const flags = cells.flat().filter((state) => state === 'flagged').length;

  const open = (row: number, col: number) => {
    const next = cells.map((states) => [...states]);
    if (isMine(row, col)) {
      for (const [r, c] of MINES) if (next[r][c] === 'hidden') next[r][c] = 'mine';
      setCells(next);
      setStatus('lost');
      return;
    }
    next[row][col] = 'open';
    const queue: Array<[number, number]> = [[row, col]];
    for (let i = 0; i < queue.length; i += 1) {
      const [r, c] = queue[i];
      if (COUNTS[r][c] > 0) continue;
      for (const [nr, nc] of neighbours(r, c)) {
        if (next[nr][nc] !== 'hidden') continue;
        next[nr][nc] = 'open';
        queue.push([nr, nc]);
      }
    }
    setCells(next);
    if (next.flat().filter((state) => state === 'open').length + next.flat().filter((state) => state === 'flagged').length === ROWS * COLS) setStatus('won');
  };

  const press = (row: number, col: number) => {
    if (over) return;
    const state = cells[row][col];
    if (flagMode) {
      if (state === 'open') return;
      const next = cells.map((states) => [...states]);
      next[row][col] = state === 'flagged' ? 'hidden' : 'flagged';
      setCells(next);
      return;
    }
    if (state === 'hidden') open(row, col);
  };

  const restart = () => {
    setCells(hiddenBoard());
    setFlagMode(false);
    setStatus('playing');
  };

  return (
    <main className="game">
      <h1 className="game-title">Minesweeper</h1>
      <div className="bar">
        <p className="mines-left">Mines left: {MINES.length - flags}</p>
        <button type="button" className="flag-mode" aria-pressed={flagMode} onClick={() => setFlagMode(!flagMode)}>
          Flag mode
        </button>
        <button type="button" className="restart" onClick={restart}>
          New game
        </button>
      </div>
      <p className="status" role="status">
        {STATUS_TEXT[status]}
      </p>
      <div className="board" role="group" aria-label="Minefield">
        {cells.flat().map((state, index) => {
          const row = Math.floor(index / COLS);
          const col = index % COLS;
          const count = COUNTS[row][col];
          return (
            <button
              key={index}
              type="button"
              className="cell"
              data-state={state}
              aria-label={cellLabel(row, col, state, count)}
              disabled={over}
              onClick={() => press(row, col)}
            >
              {state === 'open' && count > 0 ? count : state === 'flagged' ? '⚑' : state === 'mine' ? '✹' : ''}
            </button>
          );
        })}
      </div>
    </main>
  );
}
