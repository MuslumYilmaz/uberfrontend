// Wrong: find returns the id, and the id 0 of Market Arcade counts as no, so this one mark has no lock.
import React, { useEffect, useState } from 'react';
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
  const [savingIds, setSavingIds] = useState<readonly PianoId[]>([]);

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

  function reportOutOfTune(id: PianoId): Promise<void> {
    return report(id, true);
  }

  function reportTuned(id: PianoId): Promise<void> {
    return report(id, false);
  }

  async function report(id: PianoId, outOfTune: boolean): Promise<void> {
    if (savingIds.find((other) => other === id)) return;
    setSavingIds((ids) => [...ids, id]);
    setMessage('');
    setMark(id, outOfTune);
    const answer = outOfTune ? await saveReport(id) : await deleteReport(id);
    setSavingIds((ids) => ids.filter((other) => other !== id));
    if (answer.status === 'failed') {
      setMark(id, !outOfTune);
      const place = pianos.find((piano) => piano.id === id)?.place;
      setMessage(outOfTune ? `Could not report ${place} as out of tune.` : `Could not report ${place} as tuned.`);
    }
  }

  function setMark(id: PianoId, on: boolean) {
    setOutOfTuneIds((ids) => (on ? [...ids, id] : ids.filter((other) => other !== id)));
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
