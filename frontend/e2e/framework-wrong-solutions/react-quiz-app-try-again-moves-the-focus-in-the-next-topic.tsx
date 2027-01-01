// Wrong: Try again leaves a note that the h2 should get the focus. When the topic changes before the questions arrive, the next topic takes the focus.
import React, { useEffect, useRef, useState } from 'react';
import { loadQuiz } from './server';
import type { Question, Topic } from './server';

interface QuizProps {
  topic: Topic;
}

interface Round {
  /** In the order in which the student meets them. */
  questions: readonly Question[];
  /** The checked answers, by the id of the question. */
  answers: Readonly<Record<string, string>>;
  /** The ids of all questions that were skipped, also of the ones with an answer by now. */
  skipped: readonly string[];
}

const startRound = (questions: readonly Question[]): Round => ({ questions, answers: {}, skipped: [] });

export function Quiz({ topic }: QuizProps) {
  // Another topic gets a new component, so its state is new too.
  return <QuizOfTopic topic={topic} />;
}

function QuizOfTopic({ topic }: QuizProps) {
  const [tries, setTries] = useState(1);
  const [questions, setQuestions] = useState<readonly Question[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Questions that arrive after this component has left the page change nothing.
  const focusWhenLoaded = useRef(false);
  useEffect(() => {
    let isCurrent = true;
    setQuestions(null);
    setFailed(false);
    loadQuiz(topic).then(
      (loaded) => isCurrent && setQuestions(loaded),
      () => isCurrent && setFailed(true),
    );
    return () => {
      isCurrent = false;
    };
  }, [topic, tries]);

  useEffect(() => {
    if (!questions || !focusWhenLoaded.current) return;
    focusWhenLoaded.current = false;
    document.querySelector<HTMLElement>('h2')?.focus();
  }, [questions]);

  function tryAgain() {
    setFailed(false);
    setTries(tries + 1);
    focusWhenLoaded.current = true;
  }

  if (questions && questions.length > 0) return <Rounds questions={questions} />;

  let text = 'Loading the questions.';
  if (failed) text = 'The questions did not load.';
  else if (questions) text = 'This topic has no questions yet.';

  return (
    <section aria-label="Quiz">
      <p className="line" role="status">
        {text}
      </p>
      {failed && (
        <button type="button" onClick={tryAgain}>
          Try again
        </button>
      )}
    </section>
  );
}

function Rounds({ questions }: { questions: readonly Question[] }) {
  const [round, setRound] = useState(startRound(questions));
  const [place, setPlace] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const focusOn = useRef<'heading' | 'next' | null>(null);

  // The click handlers only say where the focus has to go. Here, the new content is on the page.
  useEffect(() => {
    if (focusOn.current === 'heading') heading.current?.focus();
    if (focusOn.current === 'next') nextButton.current?.focus();
    focusOn.current = null;
  });

  const question: Question | undefined = round.questions[place];

  function showQuestion(newPlace: number) {
    setPlace(newPlace);
    setChosen(null);
    focusOn.current = 'heading';
  }

  // After the last question, there is none at this place.
  if (!question) {
    const wrong = round.questions.filter(({ id, answer }) => round.answers[id] !== answer);

    const practise = () => {
      setRound(startRound(wrong));
      showQuestion(0);
    };

    return (
      <section aria-label="Quiz">
        <h2 ref={heading} tabIndex={-1}>
          {round.questions.length - wrong.length} of {round.questions.length} right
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
            <button type="button" onClick={practise}>
              Practise the wrong ones
            </button>
          </>
        )}
      </section>
    );
  }

  const checked: string | undefined = round.answers[question.id];
  const isChecked = checked !== undefined;
  const open = round.questions.filter(({ id }) => round.answers[id] === undefined);
  const skippedAndOpen = open.filter(({ id }) => round.skipped.includes(id));

  const check = () => {
    if (chosen === null) return;
    setRound({ ...round, answers: { ...round.answers, [question.id]: chosen } });
    focusOn.current = 'next';
  };

  const skip = () => {
    setRound({
      ...round,
      questions: [...round.questions.filter((other) => other !== question), question],
      skipped: [...round.skipped, question.id],
    });
    showQuestion(place);
  };

  return (
    <section aria-label="Quiz">
      <p className="progress">
        Question {place + 1} of {round.questions.length}. Skipped: {skippedAndOpen.length}.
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
        <button type="button" disabled={place === 0} onClick={() => showQuestion(place - 1)}>
          Back
        </button>
        <button type="button" disabled={isChecked || open.length === 1} onClick={skip}>
          Skip
        </button>
        <button type="button" disabled={isChecked || chosen === null} onClick={check}>
          Check
        </button>
        <button ref={nextButton} type="button" disabled={!isChecked} onClick={() => showQuestion(place + 1)}>
          Next
        </button>
      </p>
    </section>
  );
}
