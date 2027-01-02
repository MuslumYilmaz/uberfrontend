// Wrong: a click on any other part of the page ends the choice and the mark
import React, { useEffect, useRef, useState } from 'react';
import type { Pair } from './topics';

interface MatchGameProps {
  pairs: readonly Pair[];
  shuffle: <Item>(items: readonly Item[]) => Item[];
  markMs: number;
}

interface Word {
  id: string;
  side: 'who' | 'what';
  text: string;
}

interface Try {
  who: Word;
  what: Word;
}

function mixWords(pairs: readonly Pair[], shuffle: MatchGameProps['shuffle']): Word[] {
  return shuffle<Word>([
    ...pairs.map((p, i): Word => ({ id: `who-${i}`, side: 'who', text: p.who })),
    ...pairs.map((p, i): Word => ({ id: `what-${i}`, side: 'what', text: p.what })),
  ]);
}

export function MatchGame({ pairs, shuffle, markMs }: MatchGameProps) {
  const [words, setWords] = useState(() => mixWords(pairs, shuffle));
  const [chosen, setChosen] = useState<Word | null>(null);
  const [tries, setTries] = useState<Try[]>([]);
  const [marked, setMarked] = useState<Try | null>(null);
  const section = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const playAgain = useRef<HTMLButtonElement>(null);

  const isRight = ({ who, what }: Try) => pairs.some((p) => p.who === who.text && p.what === what.text);
  const found = tries.filter(isRight);
  const left = words.filter((w) => !found.some((t) => t[w.side] === w));

  useEffect(() => {
    function clickOutside(event: MouseEvent) {
      if (section.current?.contains(event.target as Node)) return;
      setChosen(null);
      setMarked(null);
    }
    document.addEventListener('click', clickOutside);
    return () => document.removeEventListener('click', clickOutside);
  }, []);

  useEffect(() => {
    if (!marked) return;
    const timer = setTimeout(() => setMarked(null), markMs);
    return () => clearTimeout(timer);
  }, [marked, markMs]);

  useEffect(() => {
    if (found.length === 0) return;
    (board.current?.querySelector('button') ?? playAgain.current)?.focus();
  }, [found.length]);

  function clickWord(word: Word) {
    setMarked(null);
    if (!chosen || chosen.side === word.side) {
      setChosen(chosen === word ? null : word);
      return;
    }
    const next = word.side === 'who' ? { who: word, what: chosen } : { who: chosen, what: word };
    setTries([...tries, next]);
    setChosen(null);
    if (!isRight(next)) setMarked(next);
  }

  function startAgain() {
    setWords(mixWords(pairs, shuffle));
    setChosen(null);
    setTries([]);
    setMarked(null);
  }

  let news = '';
  if (found.length === pairs.length) news = 'Game over. ';
  else if (tries.length > 0) news = isRight(tries[tries.length - 1]) ? 'Right. ' : 'Wrong. ';

  return (
    <section ref={section} aria-label="Game">
      <div ref={board} className="board" role="group" aria-label="Words">
        {left.map((w) => (
          <button key={w.id} type="button" className={marked?.[w.side] === w ? 'wrong' : undefined} aria-pressed={w === chosen} onClick={() => clickWord(w)}>
            {w.text}
          </button>
        ))}
      </div>
      <p className="status" role="status">
        {news}Tries: {tries.length}. Pairs found: {found.length} of {pairs.length}.
      </p>
      <button ref={playAgain} type="button" onClick={startAgain}>Play again</button>
      <h2>Found pairs</h2>
      <ol className="found">
        {found.map(({ who, what }) => (
          <li key={who.id}>{who.text}: {what.text}</li>
        ))}
      </ol>
    </section>
  );
}
