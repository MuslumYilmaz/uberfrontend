// Wrong: Closing a river and Close all take the failures away. But when a request fails after Close all, the next opening shows the failure and sends nothing.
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
  const closedByClick = useRef(new Set<string>());

  function forgetFailures(ids: Iterable<string>) {
    const closed = new Set(ids);
    setBranches((before) => new Map([...before].filter(([id, branch]) => branch !== 'failed' || !closed.has(id))));
  }

  async function load(id: string) {
    // A function for the setter: during the request, answers for other rivers can come.
    const keep = (branch: Branch) => setBranches((before) => new Map(before).set(id, branch));
    keep('loading');
    try {
      keep(await loadSideRivers(id));
    } catch {
      keep('failed');
      if (closedByClick.current.has(id)) forgetFailures([id]);
    }
  }

  function toggle(id: string) {
    const next = new Set(openIds);
    if (openIds.has(id)) {
      next.delete(id);
      closedByClick.current.add(id);
      forgetFailures([id]);
    } else {
      next.add(id);
      closedByClick.current.delete(id);
      const branch = branches.get(id);
      if (branch === undefined) load(id);
    }
    setOpenIds(next);
  }

  return (
    <>
      <button type="button" className="close-all" onClick={() => {
          setOpenIds(new Set());
          forgetFailures(openIds);
        }}>
        Close all
      </button>
      <RiverList className="tree" rivers={rivers} tree={{ branches, openIds, toggle, load }} />
    </>
  );
}
