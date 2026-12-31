// Wrong: the "Right." of the line goes away after markMs, as the mark of a wrong pair does.
import React, { useEffect, useRef, useState } from 'react';
import type { Pair } from './topics';

interface MatchGameProps {
  /** The words of this game. */
  pairs: readonly Pair[];
  /** Returns a new list with the same items in a mixed order. */
  shuffle: <Item>(items: readonly Item[]) => Item[];
  /** How long a wrong pair stays marked, in milliseconds. */
  markMs: number;
}

/** One button. Two of them can have the same text, so the code compares these objects. The id is the key of the button. */
interface Word {
  id: string;
  side: 'who' | 'what';
  text: string;
}

/** One word of each side that the player has put together. */
interface Try {
  who: Word;
  what: Word;
}

function mixWords({ pairs, shuffle }: Pick<MatchGameProps, 'pairs' | 'shuffle'>): readonly Word[] {
  const sides = ['who', 'what'] as const;
  return shuffle(sides.flatMap((side) => pairs.map((pair, at) => ({ id: `${side}-${at}`, side, text: pair[side] }))));
}

export function MatchGame({ pairs, shuffle, markMs }: MatchGameProps) {
  const [words, setWords] = useState(() => mixWords({ pairs, shuffle }));
  const [chosen, setChosen] = useState<Word | null>(null);
  const [tries, setTries] = useState<readonly Try[]>([]);
  const [marked, setMarked] = useState<Try | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const playAgain = useRef<HTMLButtonElement>(null);

  // The rest follows from the tries. Two pairs can have the same `what`, so the texts decide and not the ids.
  const isRight = ({ who, what }: Try) => pairs.some((pair) => pair.who === who.text && pair.what === what.text);
  const found = tries.filter(isRight);
  const wordsLeft = words.filter((word) => !found.some((pair) => pair[word.side] === word));

  useEffect(() => {
    if (!marked) return;
    const timer = setTimeout(() => setMarked(null), markMs);
    return () => clearTimeout(timer);
  }, [marked, markMs]);
  const [praise, setPraise] = useState(false);
  useEffect(() => {
    if (found.length === 0) return;
    setPraise(true);
    const timer = setTimeout(() => setPraise(false), markMs);
    return () => clearTimeout(timer);
  }, [found.length, markMs]);

  useEffect(() => {
    if (found.length === 0) return;
    const firstWord = board.current?.querySelector('button');
    (firstWord ?? playAgain.current)?.focus();
  }, [found.length]);

  function clickWord(word: Word) {
    setMarked(null);
    if (!chosen || chosen.side === word.side) {
      setChosen(chosen === word ? null : word);
      return;
    }
    const newTry = word.side === 'who' ? { who: word, what: chosen } : { who: chosen, what: word };
    setTries([...tries, newTry]);
    setChosen(null);
    if (!isRight(newTry)) setMarked(newTry);
  }

  function startAgain() {
    setWords(mixWords({ pairs, shuffle }));
    setChosen(null);
    setTries([]);
    setMarked(null);
  }

  let news = '';
  if (found.length === pairs.length) news = 'Game over. ';
  else if (tries.length > 0) news = isRight(tries[tries.length - 1]) ? (praise ? 'Right. ' : '') : 'Wrong. ';

  return (
    <section aria-label="Game">
      <div ref={board} className="board" role="group" aria-label="Words">
        {wordsLeft.map((word) => (
          <button
            key={word.id}
            type="button"
            className={marked?.[word.side] === word ? 'wrong' : undefined}
            aria-pressed={word === chosen}
            onClick={() => clickWord(word)}
          >
            {word.text}
          </button>
        ))}
      </div>
      <p className="status" role="status">
        {news}Tries: {tries.length}. Pairs found: {found.length} of {pairs.length}.
      </p>
      <button ref={playAgain} type="button" onClick={startAgain}>
        Play again
      </button>
      <h2>Found pairs</h2>
      <ol className="found">
        {found.map(({ who, what }) => (
          <li key={who.id}>
            {who.text}: {what.text}
          </li>
        ))}
      </ol>
    </section>
  );
}
