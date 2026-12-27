// Wrong: an old message stays when the next change starts. An icon stands beside it.
import React, { useEffect, useRef, useState } from 'react';
import { PianoCard } from './PianoCard';
import { deleteReport, fetchOutOfTuneIds, fetchPianos, saveReport } from './server';
import type { Piano, PianoId, View } from './types';
import { ViewSwitch } from './ViewSwitch';

const stageTexts = { loading: 'Loading the pianos', failed: 'Could not load the guide.', ready: '' };

export function PianoGuide() {
  const [stage, setStage] = useState<'loading' | 'failed' | 'ready'>('loading');
  const [pianos, setPianos] = useState<readonly Piano[]>([]);
  const [outOfTuneIds, setOutOfTuneIds] = useState<readonly PianoId[]>([]);
  const [view, setView] = useState<View>('all');
  const [message, setMessage] = useState('');
  const saving = useRef(new Set<PianoId>());

  useEffect(() => {
    loadGuide();
  }, []);

  async function loadGuide(): Promise<void> {
    setStage('loading');
    const [p, r] = await Promise.all([fetchPianos(), fetchOutOfTuneIds()]);
    if (p.status === 'failed' || r.status === 'failed') {
      setStage('failed');
      return;
    }
    setPianos(p.value);
    setOutOfTuneIds(r.value);
    setStage('ready');
  }

  function setMark(id: PianoId, on: boolean) {
    setOutOfTuneIds((ids) => (on ? [...ids, id] : ids.filter((other) => other !== id)));
  }

  async function report(id: PianoId, on: boolean): Promise<void> {
    if (saving.current.has(id)) return;
    saving.current.add(id);
    setMark(id, on);
    const answer = on ? await saveReport(id) : await deleteReport(id);
    saving.current.delete(id);
    if (answer.status === 'failed') {
      setMark(id, !on);
      const place = pianos.find((piano) => piano.id === id)?.place;
      setMessage(`Could not report ${place} as ${on ? 'out of tune' : 'tuned'}.`);
    }
  }

  const reportOutOfTune = (id: PianoId) => report(id, true);
  const reportTuned = (id: PianoId) => report(id, false);
  const shownPianos = pianosToShow(view, pianos, outOfTuneIds);
  const text = stageTexts[stage] || message;

  return (
    <section className="guide" aria-labelledby="guide-title">
      <header className="guide-header">
        <h1 id="guide-title">Town pianos</h1>
        {stage === 'ready' && <p className="count">Out of tune: {countOutOfTune(pianos, outOfTuneIds)}</p>}
      </header>
      <ViewSwitch view={view} onChoose={setView} />
      <p className="message" role="status">
        {text && <span className="message-icon" aria-hidden="true" />}
        {text}
      </p>
      {stage === 'failed' && (
        <button type="button" onClick={loadGuide}>
          Try again
        </button>
      )}
      {stage === 'ready' && shownPianos.length === 0 && <p className="empty">Every piano is in tune.</p>}
      {stage === 'ready' && (
        <ul className="cards">
          {shownPianos.map((piano) => (
            <li key={piano.id}>
              <PianoCard piano={piano} outOfTune={outOfTuneIds.includes(piano.id)} onOutOfTune={reportOutOfTune} onTuned={reportTuned} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function pianosToShow(view: View, pianos: readonly Piano[], ids: readonly PianoId[]): readonly Piano[] {
  return view === 'all' ? pianos : pianos.filter((piano) => ids.includes(piano.id));
}

function countOutOfTune(pianos: readonly Piano[], ids: readonly PianoId[]): number {
  return pianosToShow('out-of-tune', pianos, ids).length;
}
