// Wrong: the choice of the old topic stays in the state, so Check can be clicked without a visible choice
import React, { useEffect, useRef, useState } from 'react';
import { loadQuiz } from './server';
import type { Question, Topic } from './server';

export function Quiz({ topic }: { topic: Topic }) {
  const [shown, setShown] = useState(topic);
  const [loadNumber, setLoadNumber] = useState(0);
  const [status, setStatus] = useState<'loading' | 'failed' | 'done'>('loading');
  const [list, setList] = useState<readonly Question[]>([]);
  const [place, setPlace] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [skipped, setSkipped] = useState<readonly string[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const focusOn = useRef<'heading' | 'next' | null>(null);

  function startRound(questions: readonly Question[]) {
    setList(questions);
    setPlace(0);
    setAnswers({});
    setSkipped([]);
  }

  function startLoad() {
    setStatus('loading');
    startRound([]);
    setLoadNumber((n) => n + 1);
  }

  if (shown !== topic) {
    setShown(topic);
    startLoad();
  }

  useEffect(() => {
    let current = true;
    loadQuiz(shown).then(
      (loaded) => {
        if (!current) return;
        setList(loaded);
        setStatus('done');
      },
      () => { if (current) setStatus('failed'); },
    );
    return () => { current = false; };
  }, [shown, loadNumber]);

  useEffect(() => {
    if (focusOn.current === 'heading') heading.current?.focus();
    if (focusOn.current === 'next') nextButton.current?.focus();
    focusOn.current = null;
  });

  function go(to: number) {
    setPlace(to);
    setChosen(null);
    focusOn.current = 'heading';
  }

  const question: Question | undefined = list[place];
  const answer: string | undefined = question && answers[question.id];
  const isChecked = answer !== undefined;
  const open = list.filter((q) => answers[q.id] === undefined);
  const wrong = list.filter((q) => answers[q.id] !== q.answer);
  const ended = status === 'done' && list.length > 0 && !question;

  let line = '';
  if (status === 'loading') line = 'Loading the questions.';
  else if (status === 'failed') line = 'The questions did not load.';
  else if (list.length === 0) line = 'This topic has no questions yet.';
  else if (question && isChecked) line = `${answer === question.answer ? 'Right' : 'Wrong'}. ${question.reason}`;

  return (
    <section aria-label="Quiz">
      {question && (
        <p className="progress">
          Question {place + 1} of {list.length}. Skipped: {open.filter((q) => skipped.includes(q.id)).length}.
        </p>
      )}
      {question && (
        <fieldset disabled={isChecked}>
          <legend>
            <h2 ref={heading} tabIndex={-1}>{question.text}</h2>
          </legend>
          {question.options.map((option) => (
            <label key={option}>
              <input type="radio" name="answer" checked={option === (answer ?? chosen)} onChange={() => setChosen(option)} />
              {option}
            </label>
          ))}
        </fieldset>
      )}
      {ended && <h2 ref={heading} tabIndex={-1}>{list.length - wrong.length} of {list.length} right</h2>}
      <p className="line" role="status">{line}</p>
      {status === 'failed' && <button type="button" onClick={startLoad}>Try again</button>}
      {question && (
        <p className="buttons">
          <button type="button" disabled={place === 0} onClick={() => go(place - 1)}>Back</button>
          <button
            type="button"
            disabled={isChecked || open.length === 1}
            onClick={() => {
              setList([...list.filter((q) => q !== question), question]);
              setSkipped([...skipped, question.id]);
              go(place);
            }}
          >
            Skip
          </button>
          <button
            type="button"
            disabled={isChecked || chosen === null}
            onClick={() => {
              if (chosen === null) return;
              setAnswers({ ...answers, [question.id]: chosen });
              focusOn.current = 'next';
            }}
          >
            Check
          </button>
          <button ref={nextButton} type="button" disabled={!isChecked} onClick={() => go(place + 1)}>Next</button>
        </p>
      )}
      {ended && wrong.length > 0 && (
        <>
          <ul className="wrong">
            {wrong.map((q) => (
              <li key={q.id}>{q.text} <strong>Right answer: {q.answer}</strong></li>
            ))}
          </ul>
          <button type="button" onClick={() => { startRound(wrong); go(0); }}>Practise the wrong ones</button>
        </>
      )}
    </section>
  );
}
