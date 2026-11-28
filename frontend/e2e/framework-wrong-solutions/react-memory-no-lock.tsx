// Wrong (task 3): a click while two cards wait to turn back turns a third card face up.
import React, { useEffect, useRef, useState } from 'react';
import './App.css';

/** The deck in the order it is dealt. Every game deals it the same way, so shuffling is left out. */
export const DECK = ['Fox', 'Owl', 'Cat', 'Fox', 'Bee', 'Owl', 'Elk', 'Cat', 'Yak', 'Bee', 'Elk', 'Yak'];

/** How long two cards that do not match stay face up before they turn back, in milliseconds. */
export const FLIP_BACK_MS = 600;

export type CardState = 'hidden' | 'flipped' | 'matched';

export default function App() {
  const [states, setStates] = useState<CardState[]>(() => DECK.map(() => 'hidden'));
  // The positions face up but not matched yet: at most two.
  const [open, setOpen] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const flipBack = useRef<number | null>(null);

  const cancelFlipBack = () => {
    if (flipBack.current !== null) window.clearTimeout(flipBack.current);
    flipBack.current = null;
  };

  useEffect(
    () => () => {
      if (flipBack.current !== null) window.clearTimeout(flipBack.current);
    },
    [],
  );

  const flip = (index: number) => {
    if (states[index] !== 'hidden') return;
    if (open.length === 2) {
      const next = states.slice();
      next[index] = 'flipped';
      setStates(next);
      return;
    }
    const next = states.slice();
    next[index] = 'flipped';
    if (open.length === 0) {
      setStates(next);
      setOpen([index]);
      return;
    }
    const first = open[0];
    setMoves((count) => count + 1);
    if (DECK[first] === DECK[index]) {
      next[first] = 'matched';
      next[index] = 'matched';
      setStates(next);
      setOpen([]);
      return;
    }
    setStates(next);
    setOpen([first, index]);
    flipBack.current = window.setTimeout(() => {
      flipBack.current = null;
      setStates((current) => current.map((state, position) => (position === first || position === index ? 'hidden' : state)));
      setOpen([]);
    }, FLIP_BACK_MS);
  };

  const restart = () => {
    cancelFlipBack();
    setStates(DECK.map(() => 'hidden'));
    setOpen([]);
    setMoves(0);
  };

  const won = states.every((state) => state === 'matched');

  return (
    <main className="memory">
      <h1 className="memory-title">Memory</h1>
      <p className="moves">Moves: {moves}</p>
      {won && (
        <p className="status" role="status">
          You won in {moves} moves!
        </p>
      )}
      <div className="board">
        {DECK.map((symbol, index) => (
          <button
            key={index}
            type="button"
            className="card"
            data-state={states[index]}
            aria-label={states[index] === 'hidden' ? 'Hidden card' : symbol}
            onClick={() => flip(index)}
          >
            <span className="card-face">{states[index] === 'hidden' ? '' : symbol}</span>
          </button>
        ))}
      </div>
      <button type="button" className="restart" onClick={restart}>
        Restart
      </button>
    </main>
  );
}
