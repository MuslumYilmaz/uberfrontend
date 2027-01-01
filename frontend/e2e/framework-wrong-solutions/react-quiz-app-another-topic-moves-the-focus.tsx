// Wrong: the focus goes to the new question when the topic changes in the middle of a round
import React, { useEffect, useRef, useState } from 'react';
import { loadQuiz } from './server';
import type { Question, Topic } from './server';

type Flag = React.MutableRefObject<boolean>;

export function Quiz({ topic }: { topic: Topic }) {
  const onQuestion = useRef(false);
  const focusNew = useRef(false);
  const lastTopic = useRef(topic);
  if (lastTopic.current !== topic) {
    // Wrong: a change of the topic during a question asks for a focus move.
    focusNew.current = onQuestion.current;
    onQuestion.current = false;
    lastTopic.current = topic;
  }
  return <Loader key={topic} topic={topic} onQuestion={onQuestion} focusNew={focusNew} />;
}

function Loader({ topic, onQuestion, focusNew }: { topic: Topic; onQuestion: Flag; focusNew: Flag }) {
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<readonly Question[] | 'failed' | null>(null);

  useEffect(() => {
    loadQuiz(topic).then(setResult, () => setResult('failed'));
  }, [topic, tries]);

  if (result && result !== 'failed' && result.length > 0) {
    return <Rounds first={result} onQuestion={onQuestion} focusNew={focusNew} />;
  }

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

function Rounds({ first, onQuestion, focusNew }: { first: readonly Question[]; onQuestion: Flag; focusNew: Flag }) {
  const [list, setList] = useState(first);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [skipped, setSkipped] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const forward = useRef<HTMLButtonElement>(null);
  const target = useRef('');
  const question: Question | undefined = list[at];

  useEffect(() => {
    onQuestion.current = question !== undefined;
    if (target.current === 'title' || focusNew.current) title.current?.focus();
    if (target.current === 'forward') forward.current?.focus();
    target.current = '';
    focusNew.current = false;
  });

  const show = (place: number) => {
    target.current = 'title';
    setPick(null);
    setAt(place);
  };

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
