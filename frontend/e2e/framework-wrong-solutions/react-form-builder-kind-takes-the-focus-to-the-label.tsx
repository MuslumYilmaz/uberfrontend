// Wrong: another kind makes a new form for the field, and the focus goes to its label
import React, { useEffect, useRef, useState } from 'react';
import { KINDS, sheetToJson } from './sheet';
import type { FieldKind, SheetField } from './sheet';

interface Draft { id: number; label: string; kind: FieldKind; required: boolean; text: string }

const same = (s: string) => s.trim().toLowerCase();
const optionsOf = (d: Draft) =>
  d.text.split('\n').map((l) => l.trim()).filter((l, i, all) => l && all.findIndex((o) => same(o) === same(l)) === i);

export function FormBuilder() {
  const [list, setList] = useState<Draft[]>([]);
  const counter = useRef(0);
  const target = useRef<string | null>(null);

  useEffect(() => {
    if (target.current) document.getElementById(target.current)?.focus();
    target.current = null;
  }, [list]);

  const patch = (id: number, p: Partial<Draft>) => setList(list.map((d) => (d.id === id ? { ...d, ...p } : d)));
  const add = () => {
    const id = ++counter.current;
    setList([...list, { id, label: '', kind: 'text', required: false, text: '' }]);
  };
  const move = (at: number, to: number) => {
    if (to < 0 || to >= list.length) return;
    const next = list.slice();
    next[at] = list[to];
    next[to] = list[at];
    setList(next);
  };
  const remove = (at: number) => {
    const next = list.filter((_, i) => i !== at);
    const d = next[at] || next[next.length - 1];
    target.current = d ? `label-${d.id}` : 'add-field';
    setList(next);
  };

  const problems: string[] = list.length ? [] : ['The sheet has no fields.'];
  list.forEach((d, i) => {
    if (!d.label.trim()) problems.push(`Field ${i + 1} needs a label.`);
    else if (list.findIndex((o) => same(o.label) === same(d.label)) < i) problems.push(`Field ${i + 1} needs a different label.`);
    if (d.kind === 'choice' && optionsOf(d).length < 2) problems.push(`Field ${i + 1} needs two different options.`);
  });
  const sheet: SheetField[] = list.map((d) => ({
    label: d.label.trim(), kind: d.kind, required: d.required,
    options: d.kind === 'choice' ? optionsOf(d) : undefined,
  }));

  return (
    <div className="builder">
      <section className="editor" aria-labelledby="editor-title">
        <h2 id="editor-title">Fields</h2>
        {list.map((d, i) => (
          <fieldset key={`${d.id}-${d.kind}`}>
            <legend>{`Field ${i + 1}`}</legend>
            <label>Label<input autoFocus id={`label-${d.id}`} value={d.label} onChange={(e) => patch(d.id, { label: e.target.value })} /></label>
            <label>Kind
              <select value={d.kind} onChange={(e) => patch(d.id, { kind: e.target.value as FieldKind })}>
                {KINDS.map((k) => <option key={k.value} value={k.value}>{k.name}</option>)}
              </select>
            </label>
            {d.kind === 'choice' && (
              <label>Options, one per line<textarea value={d.text} onChange={(e) => patch(d.id, { text: e.target.value })} /></label>
            )}
            <label><input type="checkbox" checked={d.required} onChange={(e) => patch(d.id, { required: e.target.checked })} />Must be filled in</label>
            <button type="button" onClick={() => move(i, i - 1)}>Move up</button>
            <button type="button" onClick={() => move(i, i + 1)}>Move down</button>
            <button type="button" onClick={() => remove(i)}>Delete</button>
          </fieldset>
        ))}
        <button type="button" id="add-field" onClick={add}>Add a field</button>
      </section>
      <section className="preview" aria-labelledby="preview-title">
        <h2 id="preview-title">Preview</h2>
        {list.map((d) => (
          <label key={d.id}>
            {d.kind !== 'tick' && d.label}
            {d.kind === 'choice' ? (
              <select required={d.required}>
                <option value="">Please choose</option>
                {optionsOf(d).map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input type={d.kind === 'tick' ? 'checkbox' : d.kind} required={d.required} />
            )}
            {d.kind === 'tick' && d.label}
          </label>
        ))}
      </section>
      <section className="result" aria-labelledby="result-title">
        <h2 id="result-title">Finished sheet</h2>
        {problems.length ? problems.map((p) => <p key={p}>{p}</p>) : <p>The sheet is ready.</p>}
        {!problems.length && <pre>{sheetToJson(sheet)}</pre>}
      </section>
    </div>
  );
}