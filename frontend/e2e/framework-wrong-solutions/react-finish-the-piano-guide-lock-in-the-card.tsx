// Wrong: each card has a lock of its own, and the lock is lost when the card leaves the view.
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
    setMessage('');
    setOutOfTuneIds((ids) => [...ids, id]);
    const answer = await saveReport(id);
    if (answer.status === 'failed') {
      setOutOfTuneIds((ids) => ids.filter((other) => other !== id));
      setMessage(`Could not report ${placeOf(id)} as out of tune.`);
    }
  }

  async function reportTuned(id: PianoId): Promise<void> {
    setMessage('');
    setOutOfTuneIds((ids) => ids.filter((other) => other !== id));
    const answer = await deleteReport(id);
    if (answer.status === 'failed') {
      setOutOfTuneIds((ids) => [...ids, id]);
      setMessage(`Could not report ${placeOf(id)} as tuned.`);
    }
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
              <CardWithLock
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

interface CardWithLockProps {
  piano: Piano;
  outOfTune: boolean;
  onOutOfTune: (id: PianoId) => Promise<void>;
  onTuned: (id: PianoId) => Promise<void>;
}

function CardWithLock({ onOutOfTune, onTuned, ...card }: CardWithLockProps) {
  const [locked, setLocked] = useState(false);

  async function change(send: (id: PianoId) => Promise<void>, id: PianoId): Promise<void> {
    if (locked) return;
    setLocked(true);
    await send(id);
    setLocked(false);
  }

  return <PianoCard {...card} onOutOfTune={(id) => change(onOutOfTune, id)} onTuned={(id) => change(onTuned, id)} />;
}

function pianosToShow(view: View, pianos: readonly Piano[], outOfTuneIds: readonly PianoId[]): readonly Piano[] {
  return view === 'all' ? pianos : pianos.filter((piano) => outOfTuneIds.includes(piano.id));
}

function countOutOfTune(pianos: readonly Piano[], outOfTuneIds: readonly PianoId[]): number {
  return pianosToShow('out-of-tune', pianos, outOfTuneIds).length;
}
