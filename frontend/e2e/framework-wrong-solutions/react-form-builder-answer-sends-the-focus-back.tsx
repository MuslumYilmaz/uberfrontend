// Wrong: the note for the focus is only cleared by a change of a field, so a letter in the preview sends the focus back to the editor.
import React, { useEffect, useRef, useState } from 'react';
import { KINDS, sheetToJson } from './sheet';
import type { FieldKind, SheetField } from './sheet';

/** A field while someone works on it. finish() makes a SheetField from it. */
interface Draft {
  id: number;
  label: string;
  kind: FieldKind;
  required: boolean;
  /** The text of the options box, as it was typed. */
  optionLines: string;
}

/** Two texts are equal when this is the same for both. */
const plain = (text: string) => text.trim().toLowerCase();

function optionsOf(draft: Draft): string[] {
  const lines = draft.optionLines.split('\n').map((line) => line.trim());
  return lines.filter((line, at) => line !== '' && lines.findIndex((other) => plain(other) === plain(line)) === at);
}

function findProblems(drafts: Draft[]): string[] {
  if (drafts.length === 0) return ['The sheet has no fields.'];
  return drafts.flatMap((draft, at) => {
    const problems: string[] = [];
    const first = drafts.findIndex((other) => plain(other.label) === plain(draft.label));
    if (plain(draft.label) === '') problems.push(`Field ${at + 1} needs a label.`);
    else if (first < at) problems.push(`Field ${at + 1} needs a different label.`);
    if (draft.kind === 'choice' && optionsOf(draft).length < 2) problems.push(`Field ${at + 1} needs two different options.`);
    return problems;
  });
}

function finish(draft: Draft): SheetField {
  const { kind, required } = draft;
  const field: SheetField = { label: draft.label.trim(), kind, required };
  return kind === 'choice' ? { ...field, options: optionsOf(draft) } : field;
}

export function FormBuilder() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const nextId = useRef(1);
  const addButton = useRef<HTMLButtonElement>(null);
  const labelBoxes = useRef(new Map<number, HTMLInputElement>());
  // Where the focus goes after the next change of the list: to the label of a field, or to the button that adds one.
  const focusNext = useRef<number | 'add' | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  useEffect(() => {
    const target = focusNext.current;
    if (target === 'add') addButton.current?.focus();
    else if (target !== null) labelBoxes.current.get(target)?.focus();
  });

  function add() {
    const id = nextId.current;
    nextId.current += 1;
    focusNext.current = id;
    setDrafts([...drafts, { id, label: '', kind: 'text', required: false, optionLines: '' }]);
  }

  function change(id: number, changes: Partial<Draft>) {
    focusNext.current = null;
    setDrafts(drafts.map((draft) => (draft.id === id ? { ...draft, ...changes } : draft)));
  }

  function move(at: number, to: number) {
    if (to < 0 || to >= drafts.length) return;
    focusNext.current = null;
    const next = [...drafts];
    [next[at], next[to]] = [next[to], next[at]];
    setDrafts(next);
  }

  function remove(at: number) {
    const next = drafts.filter((_, index) => index !== at);
    const neighbor = next[at] ?? next[next.length - 1];
    focusNext.current = neighbor ? neighbor.id : 'add';
    setDrafts(next);
  }

  const problems = findProblems(drafts);
  const isReady = problems.length === 0;

  return (
    <div className="builder">
      <section className="editor" aria-labelledby="editor-title">
        <h2 id="editor-title">Fields</h2>
        {drafts.map((draft, at) => (
          <fieldset key={draft.id}>
            <legend>Field {at + 1}</legend>
            <label>
              Label
              <input
                type="text"
                value={draft.label}
                ref={(box) => {
                  if (box) labelBoxes.current.set(draft.id, box);
                  else labelBoxes.current.delete(draft.id);
                }}
                onChange={(event) => change(draft.id, { label: event.target.value })}
              />
            </label>
            <label>
              Kind
              <select
                value={draft.kind}
                onChange={(event) => change(draft.id, { kind: event.target.value as FieldKind })}
              >
                {KINDS.map(({ value, name }) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            {draft.kind === 'choice' && (
              <label>
                Options, one per line
                <textarea
                  value={draft.optionLines}
                  onChange={(event) => change(draft.id, { optionLines: event.target.value })}
                />
              </label>
            )}
            <label>
              <input
                type="checkbox"
                checked={draft.required}
                onChange={(event) => change(draft.id, { required: event.target.checked })}
              />
              Must be filled in
            </label>
            <button type="button" onClick={() => move(at, at - 1)}>
              Move up
            </button>
            <button type="button" onClick={() => move(at, at + 1)}>
              Move down
            </button>
            <button type="button" onClick={() => remove(at)}>
              Delete
            </button>
          </fieldset>
        ))}
        <button type="button" ref={addButton} onClick={add}>
          Add a field
        </button>
      </section>

      <section className="preview" aria-labelledby="preview-title">
        <h2 id="preview-title">Preview</h2>
        {drafts.map((draft) => (
          <PreviewField
            key={draft.id}
            draft={draft}
            answer={answers[draft.id] ?? ''}
            onAnswer={(answer) => setAnswers({ ...answers, [draft.id]: answer })}
          />
        ))}
      </section>

      <section className="result" aria-labelledby="result-title">
        <h2 id="result-title">Finished sheet</h2>
        {isReady ? (
          <p>The sheet is ready.</p>
        ) : (
          <ul>
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        )}
        {isReady && <pre>{sheetToJson(drafts.map(finish))}</pre>}
      </section>
    </div>
  );
}

/** The control that a singer will see. The browser keeps the answer in it. */
function PreviewField({ draft, answer, onAnswer }: { draft: Draft; answer: string; onAnswer(answer: string): void }) {
  const { label, kind, required } = draft;

  if (kind === 'tick') {
    return (
      <label>
        <input
          type="checkbox"
          required={required}
          checked={answer === 'yes'}
          onChange={(event) => onAnswer(event.target.checked ? 'yes' : '')}
        />
        {label}
      </label>
    );
  }
  return (
    <label>
      {label}
      {kind === 'choice' ? (
        <select required={required} value={answer} onChange={(event) => onAnswer(event.target.value)}>
          <option value="">Please choose</option>
          {optionsOf(draft).map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input
          type={kind === 'number' ? 'number' : 'text'}
          required={required}
          value={answer}
          onChange={(event) => onAnswer(event.target.value)}
        />
      )}
    </label>
  );
}
