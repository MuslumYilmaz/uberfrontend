// Wrong: late questions are accepted when their topic is the chosen one, also when a newer load is running
import React, { useEffect, useRef, useState } from 'react';
import { loadQuiz } from './server';
import type { Question, Topic } from './server';

export function Quiz({ topic }: { topic: Topic }) {
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<readonly Question[] | 'failed' | null>(null);
  const [shown, setShown] = useState(topic);
  const topicNow = useRef(topic);
  const latest = useRef(0);
  topicNow.current = topic;

  if (shown !== topic) {
    setShown(topic);
    setResult(null);
  }

  useEffect(() => {
    const id = ++latest.current;
    loadQuiz(topic).then(
      (list) => {
        // Wrong: any load of this topic counts, also an old one.
        if (topicNow.current === topic) setResult(list);
      },
      () => {
        if (id === latest.current) setResult('failed');
      },
    );
  }, [topic, tries]);

  if (shown === topic && result && result !== 'failed' && result.length > 0) return <Rounds first={result} />;

  return (
    <section aria-label="Quiz">
      <p className="line" role="status">
        {result === null ? 'Loading the questions.' : result === 'failed' ? 'The questions did not load.' : 'This topic has no questions yet.'}
      </p>
      {result === 'failed' && (
        <button
          type="button"
          onClick={() => {
            setResult(null);
            setTries(tries + 1);
          }}
        >
          Try again
        </button>
      )}
    </section>
  );
}

function Rounds({ first }: { first: readonly Question[] }) {
  const [list, setList] = useState(first);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [skipped, setSkipped] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const forward = useRef<HTMLButtonElement>(null);
  const target = useRef('');

  useEffect(() => {
    if (target.current === 'title') title.current?.focus();
    if (target.current === 'forward') forward.current?.focus();
    target.current = '';
  });

  const show = (place: number) => {
    target.current = 'title';
    setPick(null);
    setAt(place);
  };

  const question: Question | undefined = list[at];

  if (!question) {
    const wrong = list.filter((q) => answers[q.id] !== q.answer);
    return (
      <section aria-label="Quiz">
        <h2 ref={title} tabIndex={-1}>
          {list.length - wrong.length} of {list.length} right
        </h2>
        {wrong.length > 0 && (
          <>
            <ul className="wrong">
              {wrong.map((q) => (
                <li key={q.id}>
                  {q.text} <strong>Right answer: {q.answer}</strong>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setList(wrong);
                setAnswers({});
                setSkipped([]);
                show(0);
              }}
            >
              Practise the wrong ones
            </button>
          </>
        )}
      </section>
    );
  }

  const answer: string | undefined = answers[question.id];
  const done = answer !== undefined;
  const open = list.filter((q) => answers[q.id] === undefined);

  return (
    <section aria-label="Quiz">
      <p className="progress">
        Question {at + 1} of {list.length}. Skipped: {open.filter((q) => skipped.includes(q.id)).length}.
      </p>
      <fieldset disabled={done}>
        <legend>
          <h2 ref={title} tabIndex={-1}>{question.text}</h2>
        </legend>
        {question.options.map((option) => (
          <label key={option}>
            <input type="radio" name="answer" checked={(answer ?? pick) === option} onChange={() => setPick(option)} />
            {option}
          </label>
        ))}
      </fieldset>
      <p className="line" role="status">
        {done ? `${answer === question.answer ? 'Right' : 'Wrong'}. ${question.reason}` : ''}
      </p>
      <p className="buttons">
        <button type="button" disabled={at === 0} onClick={() => show(at - 1)}>Back</button>
        <button
          type="button"
          disabled={done || open.length === 1}
          onClick={() => {
            setList([...list.filter((q) => q !== question), question]);
            setSkipped([...skipped, question.id]);
            show(at);
          }}
        >
          Skip
        </button>
        <button
          type="button"
          disabled={done || pick === null}
          onClick={() => {
            if (pick === null) return;
            target.current = 'forward';
            setAnswers({ ...answers, [question.id]: pick });
          }}
        >
          Check
        </button>
        <button ref={forward} type="button" disabled={!done} onClick={() => show(at + 1)}>Next</button>
      </p>
    </section>
  );
}
