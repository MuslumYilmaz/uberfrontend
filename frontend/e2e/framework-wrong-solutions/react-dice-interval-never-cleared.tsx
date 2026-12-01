// Wrong (task 4): the interval behind the count is never cleared, so it keeps changing the face after the roll lands.
import React, { useEffect, useRef, useState } from 'react';
import './App.css';

/** How long each face stays up while the die counts, in milliseconds. */
export const TICK_MS = 250;

/** How many rolls the history keeps, newest first. */
export const HISTORY_SIZE = 3;

/** The rolls rollDie returns, in turn, so every run and every check sees the same ones. */
export const ROLLS = [3, 1, 6, 4, 2, 5];

let rollsMade = 0;

/** Given: the next roll of the die. Swap in Math.floor(Math.random() * 6) + 1 once the roller works. */
export function rollDie(): number {
  const roll = ROLLS[rollsMade % ROLLS.length];
  rollsMade += 1;
  return roll;
}

/** Given: one .pip per point of the face; App.css places them from the die's data-face. */
function Pips({ face }: { face: number }) {
  return (
    <>
      {Array.from({ length: face }, (_, index) => (
        <span key={index} className="pip" />
      ))}
    </>
  );
}

export default function App() {
  const [face, setFace] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const roll = () => {
    if (rolling) return;
    const target = rollDie();
    setFace(1);
    if (target === 1) {
      setHistory((past) => [1, ...past].slice(0, HISTORY_SIZE));
      return;
    }
    setRolling(true);
    let shown = 1;
    timer.current = window.setInterval(() => {
      shown += 1;
      setFace(shown);
      if (shown === target) {
        timer.current = null;
        setRolling(false);
        setHistory((past) => [target, ...past].slice(0, HISTORY_SIZE));
      }
    }, TICK_MS);
  };

  const result = rolling ? 'Rolling…' : history.length > 0 ? `You rolled ${history[0]}` : '';

  return (
    <main className="dice">
      <h1 className="dice-title">Dice roller</h1>
      <div className="die" role="img" aria-label={`Die showing ${face}`} data-face={face}>
        <Pips face={face} />
      </div>
      <button type="button" className="roll" onClick={roll} disabled={rolling}>
        Roll
      </button>
      <p className="result" aria-live="polite">
        {result}
      </p>
      <ol className="history" aria-label="Last rolls">
        {history.map((value, index) => (
          <li key={index}>{value}</li>
        ))}
      </ol>
    </main>
  );
}
