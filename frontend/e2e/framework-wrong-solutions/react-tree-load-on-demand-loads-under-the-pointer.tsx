// Wrong: the side rivers of a river are loaded as soon as the pointer is on it
import React, { useState } from 'react';
import { BranchNote } from './BranchNote';
import { loadSideRivers, type River } from './server';

type Branch = readonly River[] | 'loading' | 'failed';

interface TreeState {
  branches: ReadonlyMap<string, Branch>;
  openIds: ReadonlySet<string>;
  toggle: (id: string) => void;
  load: (id: string) => void;
}

function RiverList({ rivers, tree, top }: { rivers: readonly River[]; tree: TreeState; top?: boolean }) {
  return (
    <ul className={top ? 'tree' : undefined} role="list">
      {rivers.map((river) => {
        const isOpen = tree.openIds.has(river.id);
        const branch = tree.branches.get(river.id) ?? 'loading';
        return (
          <li key={river.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => tree.toggle(river.id)}
              onMouseEnter={() => {
                if (!top && !tree.branches.has(river.id)) tree.load(river.id);
              }}
            >
              {river.name}
            </button>
            {isOpen &&
              (typeof branch !== 'string' && branch.length > 0 ? (
                <RiverList rivers={branch} tree={tree} />
              ) : (
                <BranchNote
                  state={typeof branch === 'string' ? branch : 'empty'}
                  name={river.name}
                  onTryAgain={() => tree.load(river.id)}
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
      <RiverList top rivers={rivers} tree={{ branches, openIds, toggle, load }} />
    </>
  );
}
