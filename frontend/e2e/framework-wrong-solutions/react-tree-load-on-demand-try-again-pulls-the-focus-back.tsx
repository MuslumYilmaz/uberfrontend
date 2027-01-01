// Wrong: the answer after Try again pulls the focus back to the river
import React, { useState } from 'react';
import { BranchNote } from './BranchNote';
import { loadSideRivers, type River } from './server';

type Branch = readonly River[] | 'loading' | 'failed';

interface TreeState {
  branches: ReadonlyMap<string, Branch>;
  openIds: ReadonlySet<string>;
  toggle: (id: string) => void;
  retry: (id: string) => void;
}

function RiverList({ rivers, tree, className }: { rivers: readonly River[]; tree: TreeState; className?: string }) {
  return (
    <ul className={className} role="list">
      {rivers.map((river) => {
        const isOpen = tree.openIds.has(river.id);
        const branch = tree.branches.get(river.id) ?? 'loading';
        return (
          <li key={river.id}>
            <button type="button" data-river={river.id} aria-expanded={isOpen} onClick={() => tree.toggle(river.id)}>
              {river.name}
            </button>
            {isOpen &&
              (typeof branch !== 'string' && branch.length > 0 ? (
                <RiverList rivers={branch} tree={tree} />
              ) : (
                <BranchNote
                  state={typeof branch === 'string' ? branch : 'empty'}
                  name={river.name}
                  onTryAgain={() => tree.retry(river.id)}
                />
              ))}
          </li>
        );
      })}
    </ul>
  );
}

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

  async function retry(id: string) {
    await load(id);
    document.querySelector<HTMLButtonElement>(`button[data-river="${id}"]`)?.focus();
  }

  function toggle(id: string) {
    const next = new Set(openIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
      const branch = branches.get(id);
      if (branch === undefined || branch === 'failed') load(id);
    }
    setOpenIds(next);
  }

  return (
    <>
      <button type="button" className="close-all" onClick={() => setOpenIds(new Set())}>
        Close all
      </button>
      <RiverList className="tree" rivers={rivers} tree={{ branches, openIds, toggle, retry }} />
    </>
  );
}
