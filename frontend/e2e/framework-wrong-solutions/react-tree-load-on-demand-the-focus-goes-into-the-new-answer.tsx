// Wrong: after Try again, the focus goes to the first side river
import React, { useState } from 'react';
import { BranchNote } from './BranchNote';
import { loadSideRivers, type River } from './server';

type Branch = readonly River[] | 'loading' | 'failed';

export function RiverTree({ rivers }: { rivers: readonly River[] }) {
  const [branches, setBranches] = useState<ReadonlyMap<string, Branch>>(new Map());
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());

  async function load(id: string): Promise<number> {
    const keep = (branch: Branch) => setBranches((before) => new Map(before).set(id, branch));
    keep('loading');
    try {
      const list = await loadSideRivers(id);
      keep(list);
      return list.length;
    } catch {
      keep('failed');
      return 0;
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

  async function tryAgain(id: string) {
    const count = await load(id);
    if (count === 0) return;
    setTimeout(() => {
      // The new list is on the page by now, and BranchNote has put the focus on the button of the river.
      document.activeElement?.closest('li')?.querySelector<HTMLButtonElement>(':scope > ul button')?.focus();
    }, 0);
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
              onTryAgain={() => tryAgain(river.id)}
            />
          ))}
      </li>
    );
  }

  return (
    <>
      <button type="button" className="close-all" onClick={() => setOpenIds(new Set())}>
        Close all
      </button>
      <ul className="tree" role="list">{rivers.map(renderRiver)}</ul>
    </>
  );
}
