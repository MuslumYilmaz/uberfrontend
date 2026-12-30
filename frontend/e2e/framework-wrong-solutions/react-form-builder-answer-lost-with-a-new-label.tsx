// Wrong: an answer of a choice goes away when its field gets another label
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KINDS, sheetToJson } from './sheet';
import type { FieldKind, SheetField } from './sheet';

interface Draft {
  id: number;
  label: string;
  kind: FieldKind;
  required: boolean;
  optionLines: string;
}

const plain = (text: string) => text.trim().toLowerCase();

function optionsOf(draft: Draft): string[] {
  const lines = draft.optionLines.split('\n').map((line) => line.trim());
  return lines.filter((line, at) => line !== '' && lines.findIndex((o) => plain(o) === plain(line)) === at);
}

function findProblems(drafts: Draft[]): string[] {
  if (drafts.length === 0) return ['The sheet has no fields.'];
  return drafts.flatMap((draft, at) => {
    const problems: string[] = [];
    const first = drafts.findIndex((o) => plain(o.label) === plain(draft.label));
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
  const focusNext = useRef<number | 'add' | null>(null);

  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === 'add') addButton.current?.focus();
    else if (target !== null) labelBoxes.current.get(target)?.focus();
  }, [drafts]);

  function add() {
    const id = nextId.current++;
    focusNext.current = id;
    setDrafts([...drafts, { id, label: '', kind: 'text', required: false, optionLines: '' }]);
  }

  function change(id: number, changes: Partial<Draft>) {
    setDrafts(drafts.map((d) => (d.id === id ? { ...d, ...changes } : d)));
  }

  function move(at: number, to: number) {
    if (to < 0 || to >= drafts.length) return;
    const next = [...drafts];
    [next[at], next[to]] = [next[to], next[at]];
    setDrafts(next);
  }

  function remove(at: number) {
    const next = drafts.filter((_, i) => i !== at);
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
                onChange={(e) => change(draft.id, { label: e.target.value })}
              />
            </label>
            <label>
              Kind
              <select value={draft.kind} onChange={(e) => change(draft.id, { kind: e.target.value as FieldKind })}>
                {KINDS.map(({ value, name }) => (
                  <option key={value} value={value}>{name}</option>
                ))}
              </select>
            </label>
            {draft.kind === 'choice' && (
              <label>
                Options, one per line
                <textarea value={draft.optionLines} onChange={(e) => change(draft.id, { optionLines: e.target.value })} />
              </label>
            )}
            <label>
              <input type="checkbox" checked={draft.required} onChange={(e) => change(draft.id, { required: e.target.checked })} />
              Must be filled in
            </label>
            <button type="button" onClick={() => move(at, at - 1)}>Move up</button>
            <button type="button" onClick={() => move(at, at + 1)}>Move down</button>
            <button type="button" onClick={() => remove(at)}>Delete</button>
          </fieldset>
        ))}
        <button type="button" ref={addButton} onClick={add}>Add a field</button>
      </section>
      <section className="preview" aria-labelledby="preview-title">
        <h2 id="preview-title">Preview</h2>
        {drafts.map((draft) => (
          <PreviewField key={draft.id} draft={draft} />
        ))}
      </section>
      <section className="result" aria-labelledby="result-title">
        <h2 id="result-title">Finished sheet</h2>
        {isReady ? <p>The sheet is ready.</p> : <ul>{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        {isReady && <pre>{sheetToJson(drafts.map(finish))}</pre>}
      </section>
    </div>
  );
}

function PreviewField({ draft }: { draft: Draft }) {
  const { label, kind, required } = draft;
  const options = useMemo(() => optionsOf(draft), [draft]);
  const [answer, setAnswer] = useState('');
  useEffect(() => {
    setAnswer('');
  }, [options]);

  if (kind === 'tick') {
    return (
      <label>
        <input type="checkbox" required={required} />
        {label}
      </label>
    );
  }
  return (
    <label>
      {label}
      {kind === 'choice' ? (
        <select required={required} value={answer} onChange={(e) => setAnswer(e.target.value)}>
          <option value="">Please choose</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input type={kind === 'number' ? 'number' : 'text'} required={required} />
      )}
    </label>
  );
}
