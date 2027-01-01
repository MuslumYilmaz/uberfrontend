// Wrong: All rivers stand in one list. The levels are only a margin, and a screen reader does not hear them.
import React, { Fragment, useState } from 'react';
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
  level?: number;
}

/** One level of the tree. Below an open river stands the next level, with the same component. */
function RiverRows({ rivers, tree, level = 0 }: RiverListProps) {
  return (
    <>
      {rivers.map((river) => {
        const isOpen = tree.openIds.has(river.id);
        return (
          <Fragment key={river.id}>
            <li style={{ marginLeft: level * 28 }}>
            <button type="button" aria-expanded={isOpen} onClick={() => tree.toggle(river.id)}>
              {river.name}
            </button>
            </li>
            {isOpen && <SideRivers river={river} tree={tree} level={level + 1} />}
          </Fragment>
        );
      })}
    </>
  );
}

/** What stands below an open river: its side rivers, or a note. */
function SideRivers({ river, tree, level }: { river: River; tree: TreeState; level: number }) {
  const branch = tree.branches.get(river.id) ?? 'loading';
  if (typeof branch !== 'string' && branch.length > 0) return <RiverRows rivers={branch} tree={tree} level={level} />;
  const state = typeof branch === 'string' ? branch : 'empty';
  return <li><BranchNote state={state} name={river.name} onTryAgain={() => tree.load(river.id)} /></li>;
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

  return (
    <>
      <button type="button" className="close-all" onClick={() => setOpenIds(new Set())}>
        Close all
      </button>
      <ul className="tree" role="list">
        <RiverRows rivers={rivers} tree={{ branches, openIds, toggle, load }} />
      </ul>
    </>
  );
}
