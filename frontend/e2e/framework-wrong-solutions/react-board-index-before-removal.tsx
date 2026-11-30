// Wrong (task 1): a card moved down its own column onto a later card lands one place too late, as the index is read before the card is removed.
import React, { useState } from 'react';
import './App.css';

export type ColumnId = 'todo' | 'doing' | 'done';

export const COLUMNS: Array<{ id: ColumnId; title: string }> = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'In progress' },
  { id: 'done', title: 'Done' },
];

export interface Issue {
  key: string;
  title: string;
  column: ColumnId;
}

/** Given: the issues at the start, in board order: each column lists its issues in the order they appear here. */
export const ISSUES: Issue[] = [
  { key: 'FA-1', title: 'Set up the board', column: 'todo' },
  { key: 'FA-2', title: 'Add the login form', column: 'todo' },
  { key: 'FA-3', title: 'Write the API client', column: 'todo' },
  { key: 'FA-4', title: 'Fix the date picker', column: 'doing' },
  { key: 'FA-5', title: 'Ship the release notes', column: 'done' },
];

const titleOf = (id: ColumnId) => COLUMNS.find((column) => column.id === id)?.title ?? id;

/** Each column's keys in order: what the board shows, whatever order the array keeps between columns. */
const layout = (issues: Issue[]) =>
  COLUMNS.map((column) => issues.filter((issue) => issue.column === column.id).map((issue) => issue.key).join(',')).join('|');

/** The issues with `key` moved to `column`, before `beforeKey` or at the end; the same array when nothing moves. */
function place(issues: Issue[], key: string, column: ColumnId, beforeKey: string | null): Issue[] {
  const card = issues.find((issue) => issue.key === key);
  if (!card || beforeKey === key) return issues;
  const rest = issues.filter((issue) => issue.key !== key);
  const moved = { ...card, column };
  const keys = issues.filter((issue) => issue.column === column).map((issue) => issue.key);
  if (card.column === column && beforeKey !== null && keys.indexOf(beforeKey) === keys.indexOf(key) + 1) return issues;
  const index = beforeKey === null ? -1 : (card.column === column ? issues : rest).findIndex((issue) => issue.key === beforeKey);
  const next = index < 0 ? [...rest, moved] : [...rest.slice(0, index), moved, ...rest.slice(index)];
  return layout(next) === layout(issues) ? issues : next;
}

export default function App() {
  const [issues, setIssues] = useState<Issue[]>(ISSUES);
  const [message, setMessage] = useState('');

  const move = (key: string, column: ColumnId, beforeKey: string | null) => {
    const next = place(issues, key, column, beforeKey);
    if (next === issues) return;
    setIssues(next);
    setMessage(`${key} moved to ${titleOf(column)}`);
  };

  const onDrop = (event: React.DragEvent<HTMLElement>, column: ColumnId) => {
    event.preventDefault();
    const key = event.dataTransfer.getData('text/plain');
    const over = (event.target as Element).closest('.card');
    move(key, column, over ? over.getAttribute('data-key') : null);
  };

  return (
    <main className="board-page">
      <h1 className="board-title">Sprint board</h1>
      <div className="board">
        {COLUMNS.map((column, columnIndex) => {
          const cards = issues.filter((issue) => issue.column === column.id);
          const prev = COLUMNS[columnIndex - 1];
          const next = COLUMNS[columnIndex + 1];
          return (
            <section
              key={column.id}
              className="column"
              data-column={column.id}
              aria-labelledby={`title-${column.id}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => onDrop(event, column.id)}
            >
              <h2 id={`title-${column.id}`} className="column-title">
                {column.title} <span className="count">{cards.length}</span>
              </h2>
              <ul className="cards">
                {cards.map((issue) => (
                  <li
                    key={issue.key}
                    className="card"
                    data-key={issue.key}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', issue.key);
                      event.dataTransfer.effectAllowed = 'move';
                    }}
                  >
                    <span className="card-key">{issue.key}</span>
                    <span className="card-title">{issue.title}</span>
                    <span className="card-moves">
                      <button
                        type="button"
                        className="move-prev"
                        aria-label={prev ? `Move ${issue.key} to ${prev.title}` : `Move ${issue.key} back`}
                        disabled={!prev}
                        onClick={() => prev && move(issue.key, prev.id, null)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="move-next"
                        aria-label={next ? `Move ${issue.key} to ${next.title}` : `Move ${issue.key} on`}
                        disabled={!next}
                        onClick={() => next && move(issue.key, next.id, null)}
                      >
                        →
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <p className="announce" role="status">
        {message}
      </p>
    </main>
  );
}
