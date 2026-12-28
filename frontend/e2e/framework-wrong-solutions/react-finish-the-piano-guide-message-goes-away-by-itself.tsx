// Wrong: a timer takes the message away after four seconds. It has to stay until the next change starts.
import React, { useEffect, useState } from 'react';
import { PianoCard } from './PianoCard';
import { deleteReport, fetchOutOfTuneIds, fetchPianos, saveReport } from './server';
import type { Piano, PianoId, View } from './types';
import { ViewSwitch } from './ViewSwitch';

export function PianoGuide() {
  const [stage, setStage] = useState<'loading' | 'failed' | 'ready'>('loading');
  const [pianos, setPianos] = useState<readonly Piano[]>([]);
  const [marks, setMarks] = useState<readonly PianoId[]>([]);
  const [busy, setBusy] = useState<readonly PianoId[]>([]);
  const [view, setView] = useState<View>('all');
  const [message, setMessage] = useState('');

  async function loadGuide() {
    setStage('loading');
    const [p, r] = await Promise.all([fetchPianos(), fetchOutOfTuneIds()]);
    if (p.status === 'failed' || r.status === 'failed') return setStage('failed');
    setPianos(p.value);
    setMarks(r.value);
    setStage('ready');
  }

  useEffect(() => {
    loadGuide();
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const put = (id: PianoId, on: boolean) =>
    setMarks((old) => (on ? [...old, id] : old.filter((x) => x !== id)));

  async function change(id: PianoId, on: boolean) {
    if (busy.includes(id)) return;
    setBusy((old) => [...old, id]);
    setMessage('');
    put(id, on);
    const answer = await (on ? saveReport(id) : deleteReport(id));
    setBusy((old) => old.filter((x) => x !== id));
    if (answer.status === 'failed') {
      put(id, !on);
      const place = pianos.find((x) => x.id === id)!.place;
      setMessage(`Could not report ${place} as ${on ? 'out of tune' : 'tuned'}.`);
    }
  }

  const marked = pianos.filter((x) => marks.includes(x.id));
  const shown = view === 'all' ? pianos : marked;

  return (
    <section className="guide" aria-labelledby="guide-title">
      <header className="guide-header">
        <h1 id="guide-title">Town pianos</h1>
        {stage === 'ready' && <p className="count">Out of tune: {marked.length}</p>}
      </header>
      <ViewSwitch view={view} onChoose={setView} />
      <p className="message" role="status">
        {stage === 'loading' ? 'Loading the pianos' : stage === 'failed' ? 'Could not load the guide.' : message}
      </p>
      {stage === 'failed' && <button type="button" onClick={loadGuide}>Try again</button>}
      {stage === 'ready' && shown.length === 0 && <p className="empty">Every piano is in tune.</p>}
      {stage === 'ready' && (
        <ul className="cards">
          {shown.map((piano) => (
            <li key={piano.id}>
              <PianoCard piano={piano} outOfTune={marks.includes(piano.id)} onOutOfTune={(id) => change(id, true)} onTuned={(id) => change(id, false)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
