// Wrong: after a saved DELETE, marks that are not in the list of the answer go off. The list is as old as the request.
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
    const [pianosAnswer, reportsAnswer] = await Promise.all([fetchPianos(), fetchOutOfTuneIds()]);
    if (pianosAnswer.status === 'failed' || reportsAnswer.status === 'failed') {
      setStage('failed');
      return;
    }
    setPianos(pianosAnswer.value);
    setOutOfTuneIds(reportsAnswer.value);
    setStage('ready');
  }

  async function reportOutOfTune(id: PianoId): Promise<void> {
    if (saving.current.has(id)) return;
    saving.current.add(id);
    setMessage('');
    setOutOfTuneIds((ids) => [...ids, id]);
    const answer = await saveReport(id);
    saving.current.delete(id);
    if (answer.status === 'failed') {
      setOutOfTuneIds((ids) => ids.filter((other) => other !== id));
      setMessage(`Could not report ${placeOf(id)} as out of tune.`);
    }
  }

  async function reportTuned(id: PianoId): Promise<void> {
    if (saving.current.has(id)) return;
    saving.current.add(id);
    setMessage('');
    setOutOfTuneIds((ids) => ids.filter((other) => other !== id));
    const answer = await deleteReport(id);
    saving.current.delete(id);
    if (answer.status === 'failed') {
      setOutOfTuneIds((ids) => [...ids, id]);
      setMessage(`Could not report ${placeOf(id)} as tuned.`);
      return;
    }
    const stillSaving = new Set(saving.current);
    setOutOfTuneIds((ids) => ids.filter((other) => stillSaving.has(other) || answer.value.includes(other)));
  }

  function placeOf(id: PianoId) {
    return pianos.find((piano) => piano.id === id)?.place;
  }

  const shownPianos = pianosToShow(view, pianos, outOfTuneIds);

  return (
    <section className="guide" aria-labelledby="guide-title">
      <header className="guide-header">
        <h1 id="guide-title">Town pianos</h1>
        {stage === 'ready' && <p className="count">Out of tune: {countOutOfTune(pianos, outOfTuneIds)}</p>}
      </header>
      <ViewSwitch view={view} onChoose={setView} />
      <p className="message" role="status">
        {stageTexts[stage] || message}
      </p>
      {stage === 'failed' && (
        <button type="button" onClick={loadGuide}>
          Try again
        </button>
      )}
      {stage === 'ready' && shownPianos.length === 0 && (
        <p className="empty">{view === 'out-of-tune' ? 'Every piano is in tune.' : 'There is no piano to show.'}</p>
      )}
      {stage === 'ready' && (
        <ul className="cards">
          {shownPianos.map((piano) => (
            <li key={piano.id}>
              <PianoCard
                piano={piano}
                outOfTune={outOfTuneIds.includes(piano.id)}
                onOutOfTune={reportOutOfTune}
                onTuned={reportTuned}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function pianosToShow(view: View, pianos: readonly Piano[], outOfTuneIds: readonly PianoId[]): readonly Piano[] {
  return view === 'all' ? pianos : pianos.filter((piano) => outOfTuneIds.includes(piano.id));
}

function countOutOfTune(pianos: readonly Piano[], outOfTuneIds: readonly PianoId[]): number {
  return pianosToShow('out-of-tune', pianos, outOfTuneIds).length;
}