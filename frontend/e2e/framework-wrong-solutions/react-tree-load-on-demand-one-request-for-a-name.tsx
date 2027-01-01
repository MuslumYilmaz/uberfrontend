// Wrong: The list of running requests has names, so the second Mill Brook does not load while the first one does.
import React, { useRef, useState } from 'react';
import { BranchNote } from './BranchNote';
import { loadSideRivers, type River } from './server';

/** What the page knows about the side rivers of one river: the list, or why there is no list. */
type Branch = readonly River[] | 'loading' | 'failed';

/** Everything that a level of the tree needs. It goes down through all levels unchanged. */
interface TreeState {
  /** One entry for each river that somebody has opened. The key is the id of the river. */
  branches: ReadonlyMap<string, Branch>;
  openIds: ReadonlySet<string>;
  toggle: (river: River) => void;
  load: (river: River) => void;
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
            <button type="button" aria-expanded={isOpen} onClick={() => tree.toggle(river)}>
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
  return <BranchNote state={state} name={river.name} onTryAgain={() => tree.load(river)} />;
}

export function RiverTree({ rivers }: { rivers: readonly River[] }) {
  const [branches, setBranches] = useState<ReadonlyMap<string, Branch>>(new Map());
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const running = useRef(new Set<string>());

  async function load({ id, name }: River) {
    // A function for the setter: during the request, answers for other rivers can come.
    const keep = (branch: Branch) => setBranches((before) => new Map(before).set(id, branch));
    if (running.current.has(name)) return;
    running.current.add(name);
    keep('loading');
    try {
      keep(await loadSideRivers(id));
      running.current.delete(name);
    } catch {
      keep('failed');
      running.current.delete(name);
    }
  }

  function toggle({ id, name }: River) {
    const next = new Set(openIds);
    if (openIds.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
      const branch = branches.get(id);
      if (branch === undefined || branch === 'failed') load({ id, name });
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
