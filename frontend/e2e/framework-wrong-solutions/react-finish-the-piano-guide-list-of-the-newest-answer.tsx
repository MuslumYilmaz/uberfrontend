// Wrong: the page takes over the list in the answer to the newest change, while an older change still runs.
import React, { useEffect, useRef, useState } from 'react';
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
  const newest = useRef(0);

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
    if (savingIds.includes(id)) return;
    setSavingIds((ids) => [...ids, id]);
    setMessage('');
    setOutOfTuneIds((ids) => [...ids, id]);
    const number = (newest.current += 1);
    const answer = await saveReport(id);
    setSavingIds((ids) => ids.filter((other) => other !== id));
    if (answer.status === 'failed') {
      setOutOfTuneIds((ids) => ids.filter((other) => other !== id));
      setMessage(`Could not report ${placeOf(id)} as out of tune.`);
    } else if (number === newest.current) setOutOfTuneIds(answer.value);
  }

  async function reportTuned(id: PianoId): Promise<void> {
    if (savingIds.includes(id)) return;
    setSavingIds((ids) => [...ids, id]);
    setMessage('');
    setOutOfTuneIds((ids) => ids.filter((other) => other !== id));
    const number = (newest.current += 1);
    const answer = await deleteReport(id);
    setSavingIds((ids) => ids.filter((other) => other !== id));
    if (answer.status === 'failed') {
      setOutOfTuneIds((ids) => [...ids, id]);
      setMessage(`Could not report ${placeOf(id)} as tuned.`);
    } else if (number === newest.current) setOutOfTuneIds(answer.value);
  }

  function placeOf(id: PianoId): string | undefined {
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
