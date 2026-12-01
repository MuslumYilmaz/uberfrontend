// Wrong (task 4): the results add your vote to the starting tallies instead of showing the server's, so a changed vote counts twice.
import React, { useMemo, useState } from 'react';
import './App.css';

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface PollResults {
  options: PollOption[];
  /** The option your vote is on now. */
  mine: string;
}

export interface PollApi {
  /** Records your vote, or moves it if you voted before, and resolves with the new tallies after 300 ms. */
  vote(optionId: string): Promise<PollResults>;
}

export type Scenario = 'normal' | 'flaky' | 'busy';

export const QUESTION = 'Which framework do you reach for first?';

/** The poll before your vote, in the order to show it. */
export const OPTIONS: PollOption[] = [
  { id: 'react', label: 'React', votes: 5 },
  { id: 'vue', label: 'Vue', votes: 5 },
  { id: 'angular', label: 'Angular', votes: 2 },
  { id: 'svelte', label: 'Svelte', votes: 0 },
];

/**
 * Given: a fake poll server. In the First vote fails scenario, the first vote is rejected. In the Others voting
 * scenario, someone else votes for Angular while your first vote is on its way.
 */
export function createPollApi(scenario: Scenario): PollApi {
  let options = OPTIONS.map((option) => ({ ...option }));
  let mine: string | null = null;
  let attempts = 0;
  return {
    vote(optionId) {
      attempts += 1;
      const fails = scenario === 'flaky' && attempts === 1;
      const someoneElse = scenario === 'busy' && attempts === 1;
      return new Promise((resolve, reject) => {
        window.setTimeout(() => {
          if (fails) {
            reject(new Error('Vote failed'));
            return;
          }
          options = options.map((option) => ({
            ...option,
            votes:
              option.votes +
              (option.id === optionId ? 1 : 0) -
              (option.id === mine ? 1 : 0) +
              (someoneElse && option.id === 'angular' ? 1 : 0),
          }));
          mine = optionId;
          resolve({ options: options.map((option) => ({ ...option })), mine: optionId });
        }, 300);
      });
    },
  };
}

/** Whole percentages that add up to 100: floor every share, then hand the missing points to the largest remainders. */
export function percentages(options: PollOption[]): number[] {
  const total = options.reduce((sum, option) => sum + option.votes, 0);
  if (total === 0) return options.map(() => 0);
  const shares = options.map((option) => (option.votes * 100) / total);
  const result = shares.map((share) => Math.floor(share));
  let missing = 100 - result.reduce((sum, value) => sum + value, 0);
  const byRemainder = shares
    .map((share, index) => ({ index, remainder: share - Math.floor(share) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of byRemainder) {
    if (missing === 0) break;
    result[index] += 1;
    missing -= 1;
  }
  return result;
}

function Poll({ api }: { api: PollApi }) {
  const [choice, setChoice] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);
  const [results, setResults] = useState<PollResults | null>(null);
  const [showForm, setShowForm] = useState(true);
  const [failed, setFailed] = useState(false);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (choice === null || voting) return;
    setVoting(true);
    setFailed(false);
    api.vote(choice).then(
      (next) => {
        setVoting(false);
        setResults({
          mine: next.mine,
          options: (results ?? { options: OPTIONS }).options.map((option) => ({
            ...option,
            votes: option.votes + (option.id === next.mine ? 1 : 0),
          })),
        });
        setShowForm(false);
      },
      () => {
        setVoting(false);
        setFailed(true);
      },
    );
  };

  if (!showForm && results) {
    const percents = percentages(results.options);
    const total = results.options.reduce((sum, option) => sum + option.votes, 0);
    return (
      <section className="results" aria-label="Results">
        <h2 className="poll-question">{QUESTION}</h2>
        {results.options.map((option, index) => (
          <div key={option.id} className="result" data-mine={option.id === results.mine ? 'true' : undefined}>
            <span className="result-label">{option.label}</span>
            <span className="result-percent">{percents[index]}%</span>
            <span className="result-bar" style={{ width: `${percents[index]}%` }} aria-hidden="true" />
          </div>
        ))}
        <p className="result-total">{total} votes</p>
        <button type="button" className="change-vote" onClick={() => setShowForm(true)}>
          Change vote
        </button>
      </section>
    );
  }

  return (
    <form className="poll" onSubmit={submit}>
      <fieldset className="poll-fieldset">
        <legend className="poll-question">{QUESTION}</legend>
        {OPTIONS.map((option) => (
          <label key={option.id} className="option">
            <input
              type="radio"
              name="poll"
              value={option.id}
              checked={choice === option.id}
              onChange={() => setChoice(option.id)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      {failed && (
        <p className="error" role="alert">
          Could not record your vote. Try again.
        </p>
      )}
      <button type="submit" className="vote" disabled={choice === null || voting}>
        {voting ? 'Voting…' : 'Vote'}
      </button>
    </form>
  );
}

/** Given: the scenario switch. Each scenario gets a new server and a new poll. */
export default function App() {
  const [scenario, setScenario] = useState<Scenario>('normal');
  const api = useMemo(() => createPollApi(scenario), [scenario]);
  return (
    <main className="app">
      <label className="scenario-label">
        Server
        <select className="scenario" value={scenario} onChange={(event) => setScenario(event.target.value as Scenario)}>
          <option value="normal">Normal</option>
          <option value="flaky">First vote fails</option>
          <option value="busy">Others voting</option>
        </select>
      </label>
      <Poll key={scenario} api={api} />
    </main>
  );
}
