// Wrong: each answer sets the stage, so the reports open a guide whose pianos have failed.
import React, { useEffect, useState } from 'react';
import { PianoCard } from './PianoCard';
import { deleteReport, fetchOutOfTuneIds, fetchPianos, saveReport } from './server';
import type { Piano, PianoId, View } from './types';
import { ViewSwitch } from './ViewSwitch';

/** What the message says while there is no guide to show. */
const stageTexts = { loading: 'Loading the pianos', failed: 'Could not load the guide.', ready: '' };

// The guide. All of its state is in this component. The files around it show what they get and pass clicks on.

export function PianoGuide() {
  const [stage, setStage] = useState<'loading' | 'failed' | 'ready'>('loading');
  const [pianos, setPianos] = useState<readonly Piano[]>([]);
  const [outOfTuneIds, setOutOfTuneIds] = useState<readonly PianoId[]>([]);
  const [view, setView] = useState<View>('all');
  const [message, setMessage] = useState('');
  // The pianos with a change that the server has not answered yet.
  const [savingIds, setSavingIds] = useState<readonly PianoId[]>([]);

  useEffect(() => {
    loadGuide();
  }, []);

  async function loadGuide(): Promise<void> {
    setStage('loading');
    await Promise.all([loadPianos(), loadReports()]);
  }

  async function loadPianos(): Promise<void> {
    const answer = await fetchPianos();
    if (answer.status === 'failed') setStage('failed');
    else setPianos(answer.value);
  }

  async function loadReports(): Promise<void> {
    const answer = await fetchOutOfTuneIds();
    if (answer.status === 'failed') {
      setStage('failed');
      return;
    }
    setOutOfTuneIds(answer.value);
    setStage('ready');
  }

  function reportOutOfTune(id: PianoId): Promise<void> {
    return report(id, true);
  }

  function reportTuned(id: PianoId): Promise<void> {
    return report(id, false);
  }

  /** Both reports take the same steps: change the mark, ask the server, and change it back when that has failed. */
  async function report(id: PianoId, outOfTune: boolean): Promise<void> {
    if (savingIds.includes(id)) return;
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

  /** Changes one mark. All others stay as they are when React runs the update. */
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
