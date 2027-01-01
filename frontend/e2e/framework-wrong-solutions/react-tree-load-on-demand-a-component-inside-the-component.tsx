// Wrong: The component for a river is written inside RiverTree. Every render makes a new one, so each button is new and loses the focus.
import React, { useState } from 'react';
import { BranchNote } from './BranchNote';
import { loadSideRivers, type River } from './server';

/** What the page knows about the side rivers of one river: the list, or why there is no list. */
type Branch = readonly River[] | 'loading' | 'failed';

/** Everything that a level of the tree needs. It goes down through all levels unchanged. */
interface TreeState {
  /** One entry for each river that somebody has opened. The key is the id of the river. */
  branches: ReadonlyMap<string, Branch>;
  openIds: ReadonlySet<string>;
  toggle: (id: string) => void;
  load: (id: string) => void;
}

interface RiverListProps {
  rivers: readonly River[];
  tree: TreeState;
  className?: string;
}

/** One level of the tree. Below an open river stands the next level, with the same component. */
function RiverList({ rivers, tree, className }: RiverListProps) {
  // The styles take the bullets away. With role="list", Safari still reads this as a list.
  return (
    <ul className={className} role="list">
      {rivers.map((river) => {
        const isOpen = tree.openIds.has(river.id);
        return (
          <li key={river.id}>
            <button type="button" aria-expanded={isOpen} onClick={() => tree.toggle(river.id)}>
              {river.name}
            </button>
            {isOpen && <SideRivers river={river} tree={tree} />}
          </li>
        );
      })}
    </ul>
  );
}

/** What stands below an open river: its side rivers, or a note. */
function SideRivers({ river, tree }: { river: River; tree: TreeState }) {
  const branch = tree.branches.get(river.id) ?? 'loading';
  if (typeof branch !== 'string' && branch.length > 0) return <RiverList rivers={branch} tree={tree} />;
  const state = typeof branch === 'string' ? branch : 'empty';
  return <BranchNote state={state} name={river.name} onTryAgain={() => tree.load(river.id)} />;
}

export function RiverTree({ rivers }: { rivers: readonly River[] }) {
  const [branches, setBranches] = useState<ReadonlyMap<string, Branch>>(new Map());
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());

  async function load(id: string) {
    // A function for the setter: during the request, answers for other rivers can come.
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
    if (openIds.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
      const branch = branches.get(id);
      if (branch === undefined || branch === 'failed') load(id);
    }
    setOpenIds(next);
  }

  const Level = ({ rivers: list }: { rivers: readonly River[] }) => (
    <ul className={list === rivers ? 'tree' : undefined} role="list">
      {list.map((river) => {
        const branch = branches.get(river.id) ?? 'loading';
        return (
          <li key={river.id}>
            <button type="button" aria-expanded={openIds.has(river.id)} onClick={() => toggle(river.id)}>
              {river.name}
            </button>
            {openIds.has(river.id) &&
              (typeof branch !== 'string' && branch.length > 0 ? (
                <Level rivers={branch} />
              ) : (
                <BranchNote state={typeof branch === 'string' ? branch : 'empty'} name={river.name} onTryAgain={() => load(river.id)} />
              ))}
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <button type="button" className="close-all" onClick={() => setOpenIds(new Set())}>
        Close all
      </button>
      <Level rivers={rivers} />
    </>
  );
}
