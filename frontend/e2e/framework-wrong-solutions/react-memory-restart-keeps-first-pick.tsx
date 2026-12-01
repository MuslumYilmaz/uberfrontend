// Wrong (task 4): Restart keeps the card picked first, so the new game's first click counts as the second card of a turn.
import React, { useEffect, useRef, useState } from 'react';
import './App.css';

/** The deck in the order it is dealt. Every game deals it the same way, so shuffling is left out. */
export const DECK = ['Fox', 'Owl', 'Cat', 'Fox', 'Bee', 'Owl', 'Elk', 'Cat', 'Yak', 'Bee', 'Elk', 'Yak'];

/** How long two cards that do not match stay face up before they turn back, in milliseconds. */
export const FLIP_BACK_MS = 600;

export type CardState = 'hidden' | 'flipped' | 'matched';

export default function App() {
  const [states, setStates] = useState<CardState[]>(() => DECK.map(() => 'hidden'));
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const firstRef = useRef<number | null>(null);
  const timer = useRef<number | null>(null);

  const cancelTimer = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => cancelTimer, []);

  const flip = (index: number) => {
    if (locked || states[index] !== 'hidden') return;
    const next = states.slice();
    next[index] = 'flipped';
    const first = firstRef.current;
    if (first === null) {
      firstRef.current = index;
      setStates(next);
      return;
    }
    firstRef.current = null;
    setMoves((count) => count + 1);
    if (DECK[first] === DECK[index]) {
      next[first] = 'matched';
      next[index] = 'matched';
      setStates(next);
      return;
    }
    next[first] = 'flipped';
    setStates(next);
    setLocked(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setStates((current) => current.map((state, position) => (position === first || position === index ? 'hidden' : state)));
      setLocked(false);
    }, FLIP_BACK_MS);
  };

  const restart = () => {
    cancelTimer();
    setLocked(false);
    setStates(DECK.map(() => 'hidden'));
    setMoves(0);
    // BUG: firstRef is not cleared, so a card that was waiting for its partner still counts as the first pick.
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