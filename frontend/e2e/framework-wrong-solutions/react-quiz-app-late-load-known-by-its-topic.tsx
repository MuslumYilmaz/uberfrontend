// Wrong: a late answer is thrown away only when it belongs to another topic, so an old load of the same topic still counts
import React, { useEffect, useRef, useState } from 'react';
import { loadQuiz } from './server';
import type { Question, Topic } from './server';

interface Load {
  questions: readonly Question[] | null;
  failed: boolean;
}

const EMPTY: Load = { questions: null, failed: false };

export function Quiz({ topic }: { topic: Topic }) {
  const [tries, setTries] = useState(1);
  const [load, setLoad] = useState<Load>(EMPTY);
  const [shown, setShown] = useState<Topic>(topic);
  const wanted = useRef<Topic>(topic);
  wanted.current = topic;

  if (shown !== topic) {
    setShown(topic);
    setLoad(EMPTY);
  }

  useEffect(() => {
    loadQuiz(topic).then(
      (questions) => {
        if (wanted.current === topic) setLoad({ questions, failed: false });
      },
      () => {
        if (wanted.current === topic) setLoad({ questions: null, failed: true });
      },
    );
  }, [topic, tries]);

  if (load.questions && load.questions.length > 0) return <Rounds questions={load.questions} />;

  let text = 'Loading the questions.';
  if (load.failed) text = 'The questions did not load.';
  else if (load.questions) text = 'This topic has no questions yet.';

  return (
    <section aria-label="Quiz">
      <p className="line" role="status">
        {text}
      </p>
      {load.failed && (
        <button
          type="button"
          onClick={() => {
            setLoad(EMPTY);
            setTries(tries + 1);
          }}
        >
          Try again
        </button>
      )}
    </section>
  );
}

function Rounds({ questions }: { questions: readonly Question[] }) {
  const [list, setList] = useState(questions);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [skipped, setSkipped] = useState<readonly string[]>([]);
  const [place, setPlace] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const focusOn = useRef<'heading' | 'next' | null>(null);

  useEffect(() => {
    if (focusOn.current === 'heading') heading.current?.focus();
    if (focusOn.current === 'next') nextButton.current?.focus();
    focusOn.current = null;
  });

  const question: Question | undefined = list[place];

  function show(newPlace: number) {
    setPlace(newPlace);
    setChosen(null);
    focusOn.current = 'heading';
  }

  if (!question) {
    const wrong = list.filter(({ id, answer }) => answers[id] !== answer);
    return (
      <section aria-label="Quiz">
        <h2 ref={heading} tabIndex={-1}>
          {list.length - wrong.length} of {list.length} right
        </h2>
        {wrong.length > 0 && (
          <>
            <ul className="wrong">
              {wrong.map(({ id, text, answer }) => (
                <li key={id}>
                  {text} <strong>Right answer: {answer}</strong>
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

  const checked: string | undefined = answers[question.id];
  const isChecked = checked !== undefined;
  const open = list.filter(({ id }) => answers[id] === undefined);

  return (
    <section aria-label="Quiz">
      <p className="progress">
        Question {place + 1} of {list.length}. Skipped: {open.filter(({ id }) => skipped.includes(id)).length}.
      </p>
      <fieldset disabled={isChecked}>
        <legend>
          <h2 ref={heading} tabIndex={-1}>
            {question.text}
          </h2>
        </legend>
        {question.options.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name="answer"
              checked={option === (checked ?? chosen)}
              onChange={() => setChosen(option)}
            />
            {option}
          </label>
        ))}
      </fieldset>
      <p className="line" role="status">
        {isChecked && `${checked === question.answer ? 'Right' : 'Wrong'}. ${question.reason}`}
      </p>
      <p className="buttons">
        <button type="button" disabled={place === 0} onClick={() => show(place - 1)}>
          Back
        </button>
        <button
          type="button"
          disabled={isChecked || open.length === 1}
          onClick={() => {
            setList([...list.filter((other) => other !== question), question]);
            setSkipped([...skipped, question.id]);
            show(place);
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
        <button ref={nextButton} type="button" disabled={!isChecked} onClick={() => show(place + 1)}>
          Next
        </button>
      </p>
    </section>
  );
}
