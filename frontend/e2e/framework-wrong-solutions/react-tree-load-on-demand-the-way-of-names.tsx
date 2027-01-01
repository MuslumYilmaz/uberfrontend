// Wrong: The sign of a river is the way of names from the top. Two neighbors with the same name are then one river.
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
  toggle: (river: River, way: string) => void;
  load: (river: River, way: string) => void;
}

interface RiverListProps {
  rivers: readonly River[];
  tree: TreeState;
  className?: string;
  above?: string;
}

/** One level of the tree. Below an open river stands the next level, with the same component. */
function RiverList({ rivers, tree, className, above = '' }: RiverListProps) {
  // The styles take the bullets away. With role="list", Safari still reads this as a list.
  return (
    <ul className={className} role="list">
      {rivers.map((river) => {
        const way = `${above}/${river.name}`;
        const isOpen = tree.openIds.has(way);
        return (
          <li key={river.id}>
            <button type="button" aria-expanded={isOpen} onClick={() => tree.toggle(river, way)}>
              {river.name}
            </button>
            {isOpen && <SideRivers river={river} tree={tree} way={way} />}
          </li>
        );
      })}
    </ul>
  );
}

/** What stands below an open river: its side rivers, or a note. */
function SideRivers({ river, tree, way }: { river: River; tree: TreeState; way: string }) {
  const branch = tree.branches.get(way) ?? 'loading';
  if (typeof branch !== 'string' && branch.length > 0) return <RiverList rivers={branch} tree={tree} above={way} />;
  const state = typeof branch === 'string' ? branch : 'empty';
  return <BranchNote state={state} name={river.name} onTryAgain={() => tree.load(river, way)} />;
}

export function RiverTree({ rivers }: { rivers: readonly River[] }) {
  const [branches, setBranches] = useState<ReadonlyMap<string, Branch>>(new Map());
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());

  async function load({ id }: River, way: string) {
    // A function for the setter: during the request, answers for other rivers can come.
    const keep = (branch: Branch) => setBranches((before) => new Map(before).set(way, branch));
    keep('loading');
    try {
      keep(await loadSideRivers(id));
    } catch {
      keep('failed');
    }
  }

  function toggle(river: River, way: string) {
    const next = new Set(openIds);
    if (openIds.has(way)) {
      next.delete(way);
    } else {
      next.add(way);
      const branch = branches.get(way);
      if (branch === undefined || branch === 'failed') load(river, way);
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
