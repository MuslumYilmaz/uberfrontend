// Wrong: Close all forgets the answers without side rivers, so they are loaded again
import React, { useState } from 'react';
import { BranchNote } from './BranchNote';
import { loadSideRivers, type River } from './server';

type Branch = readonly River[] | 'loading' | 'failed';

export function RiverTree({ rivers }: { rivers: readonly River[] }) {
  const [branches, setBranches] = useState<ReadonlyMap<string, Branch>>(new Map());
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());

  async function load(id: string) {
    const keep = (branch: Branch) => setBranches((before) => new Map(before).set(id, branch));
    keep('loading');
    try {
      keep(await loadSideRivers(id));
    } catch {
      keep('failed');
    }
  }

  function toggle(id: string) {
    const next = new Set(openIds);
    if (!next.delete(id)) {
      next.add(id);
      const branch = branches.get(id);
      if (branch === undefined || branch === 'failed') load(id);
    }
    setOpenIds(next);
  }

  function closeAll() {
    setOpenIds(new Set());
    setBranches((before) => new Map(Array.from(before).filter(([, branch]) => branch.length > 0)));
  }

  function renderRiver(river: River): React.ReactElement {
    const isOpen = openIds.has(river.id);
    const branch = branches.get(river.id) ?? 'loading';
    return (
      <li key={river.id}>
        <button type="button" aria-expanded={isOpen} onClick={() => toggle(river.id)}>
          {river.name}
        </button>
        {isOpen &&
          (typeof branch !== 'string' && branch.length > 0 ? (
            <ul role="list">{branch.map(renderRiver)}</ul>
          ) : (
            <BranchNote
              state={typeof branch === 'string' ? branch : 'empty'}
              name={river.name}
              onTryAgain={() => load(river.id)}
            />
          ))}
      </li>
    );
  }

  return (
    <>
      <button type="button" className="close-all" onClick={closeAll}>
        Close all
      </button>
      <ul className="tree" role="list">{rivers.map(renderRiver)}</ul>
    </>
  );
}
