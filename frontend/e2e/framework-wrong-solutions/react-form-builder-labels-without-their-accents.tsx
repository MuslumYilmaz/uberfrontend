// Wrong: two labels count as equal when only an accent is different
import React, { useEffect, useRef, useState } from 'react';
import { KINDS, sheetToJson } from './sheet';
import type { FieldKind, SheetField } from './sheet';

type Draft = { id: number; label: string; kind: FieldKind; required: boolean; lines: string };
const plain = (t: string) => t.trim().toLowerCase();
const sameLabel = (a: string, b: string) => a.trim().localeCompare(b.trim(), undefined, { sensitivity: 'base' }) === 0;
const optionsOf = (d: Draft) =>
  d.lines
    .split('\n')
    .map((l) => l.trim())
    .filter((l, i, all) => l !== '' && all.findIndex((o) => plain(o) === plain(l)) === i);

export function FormBuilder() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const nextId = useRef(1);
  const addButton = useRef<HTMLButtonElement>(null);
  const boxes = useRef(new Map<number, HTMLInputElement>());
  const focusNext = useRef<number | 'add' | null>(null);

  useEffect(() => {
    const t = focusNext.current;
    focusNext.current = null;
    if (t === 'add') addButton.current?.focus();
    else if (t !== null) boxes.current.get(t)?.focus();
  }, [drafts]);

  const add = () => {
    const id = nextId.current++;
    focusNext.current = id;
    setDrafts([...drafts, { id, label: '', kind: 'text', required: false, lines: '' }]);
  };
  const change = (id: number, c: Partial<Draft>) => setDrafts(drafts.map((d) => (d.id === id ? { ...d, ...c } : d)));
  const move = (at: number, to: number) => {
    if (to < 0 || to >= drafts.length) return;
    const next = [...drafts];
    [next[at], next[to]] = [next[to], next[at]];
    setDrafts(next);
  };
  const remove = (at: number) => {
    const next = drafts.filter((_, i) => i !== at);
    const neighbor = next[at] ?? next[next.length - 1];
    focusNext.current = neighbor ? neighbor.id : 'add';
    setDrafts(next);
  };

  const problems = drafts.length === 0 ? ['The sheet has no fields.'] : drafts.flatMap((d, at) => {
    const out: string[] = [];
    if (d.label.trim() === '') out.push(`Field ${at + 1} needs a label.`);
    else if (drafts.findIndex((o) => sameLabel(o.label, d.label)) < at) out.push(`Field ${at + 1} needs a different label.`);
    if (d.kind === 'choice' && optionsOf(d).length < 2) out.push(`Field ${at + 1} needs two different options.`);
    return out;
  });
  const sheet: SheetField[] = drafts.map((d) => ({
    label: d.label.trim(),
    kind: d.kind,
    required: d.required,
    options: d.kind === 'choice' ? optionsOf(d) : undefined,
  }));

  return (
    <div className="builder">
      <section className="editor" aria-labelledby="editor-title">
        <h2 id="editor-title">Fields</h2>
        {drafts.map((d, at) => (
          <fieldset key={d.id}>
            <legend>Field {at + 1}</legend>
            <label>
              Label
              <input
                value={d.label}
                ref={(b) => {
                  if (b) boxes.current.set(d.id, b);
                  else boxes.current.delete(d.id);
                }}
                onChange={(e) => change(d.id, { label: e.target.value })}
              />
            </label>
            <label>
              Kind
              <select value={d.kind} onChange={(e) => change(d.id, { kind: e.target.value as FieldKind })}>
                {KINDS.map((k) => (
                  <option key={k.value} value={k.value}>{k.name}</option>
                ))}
              </select>
            </label>
            {d.kind === 'choice' && (
              <label>
                Options, one per line
                <textarea value={d.lines} onChange={(e) => change(d.id, { lines: e.target.value })} />
              </label>
            )}
            <label>
              <input type="checkbox" checked={d.required} onChange={(e) => change(d.id, { required: e.target.checked })} />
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
        {drafts.map((d) =>
          d.kind === 'tick' ? (
            <label key={d.id}>
              <input type="checkbox" required={d.required} />
              {d.label}
            </label>
          ) : (
            <label key={d.id}>
              {d.label}
              {d.kind === 'choice' ? (
                <select required={d.required}>
                  <option value="">Please choose</option>
                  {optionsOf(d).map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input type={d.kind} required={d.required} />
              )}
            </label>
          ),
        )}
      </section>
      <section className="result" aria-labelledby="result-title">
        <h2 id="result-title">Finished sheet</h2>
        {problems.length === 0 ? <p>The sheet is ready.</p> : <ul>{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        {problems.length === 0 && <pre>{sheetToJson(sheet)}</pre>}
      </section>
    </div>
  );
}
