// Wrong: What is below a closed river has no height, and aria-hidden hides it from screen readers. But the Tab key still goes to the buttons that nobody can see.
import React, { useState } from 'react';
import { BranchNote } from './BranchNote';
import { loadSideRivers, type River } from './server';

type Branch = readonly River[] | 'loading' | 'failed';

interface RiverItemProps {
  river: River;
  /** Goes up by one with every click on Close all. */
  closedAll: number;
}

/** One river with everything below it. It stays in the HTML when a river above it is closed, so it keeps its state. */
function RiverItem({ river, closedAll }: RiverItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [lastClosedAll, setLastClosedAll] = useState(closedAll);

  if (closedAll !== lastClosedAll) {
    setLastClosedAll(closedAll);
    setIsOpen(false);
  }

  async function load() {
    setBranch('loading');
    try {
      setBranch(await loadSideRivers(river.id));
    } catch {
      setBranch('failed');
    }
  }

  function toggle() {
    setIsOpen(!isOpen);
    if (!isOpen && (branch === null || branch === 'failed')) load();
  }

  return (
    <li>
      <button type="button" aria-expanded={isOpen} onClick={toggle}>
        {river.name}
      </button>
      {branch !== null && (
        <div aria-hidden={!isOpen} style={isOpen ? undefined : { height: 0, overflow: 'hidden' }}>
          {typeof branch !== 'string' && branch.length > 0 ? (
            <ul role="list">
              {branch.map((sideRiver) => (
                <RiverItem key={sideRiver.id} river={sideRiver} closedAll={closedAll} />
              ))}
            </ul>
          ) : (
            <BranchNote state={typeof branch === 'string' ? branch : 'empty'} name={river.name} onTryAgain={load} />
          )}
        </div>
      )}
    </li>
  );
}

export function RiverTree({ rivers }: { rivers: readonly River[] }) {
  const [closedAll, setClosedAll] = useState(0);

  return (
    <>
      <button type="button" className="close-all" onClick={() => setClosedAll(closedAll + 1)}>
        Close all
      </button>
      <ul className="tree" role="list">
        {rivers.map((river) => (
          <RiverItem key={river.id} river={river} closedAll={closedAll} />
        ))}
      </ul>
    </>
  );
}
