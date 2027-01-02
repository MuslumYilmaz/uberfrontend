// Wrong: the note after a failure is in a <ul>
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

function RiverList({ rivers, tree, className }: { rivers: readonly River[]; tree: TreeState; className?: string }) {
  return (
    <ul className={className} role="list">
      {rivers.map((river) => (
        <li key={river.id}>
          <button type="button" aria-expanded={tree.openIds.has(river.id)} onClick={() => tree.toggle(river.id)}>
            {river.name}
          </button>
          {tree.openIds.has(river.id) && <SideRivers river={river} tree={tree} />}
        </li>
      ))}
    </ul>
  );
}

function SideRivers({ river, tree }: { river: River; tree: TreeState }) {
  const branch = tree.branches.get(river.id) ?? 'loading';
  if (typeof branch !== 'string' && branch.length > 0) return <RiverList rivers={branch} tree={tree} />;
  const note = (
    <BranchNote
      state={typeof branch === 'string' ? branch : 'empty'}
      name={river.name}
      onTryAgain={() => tree.load(river.id)}
    />
  );
  return branch === 'failed' ? <ul role="list">{note}</ul> : note;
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
      <RiverList className="tree" rivers={rivers} tree={{ branches, openIds, toggle, load }} />
    </>
  );
}
