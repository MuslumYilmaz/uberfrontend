// Wrong: The sheet opens at the height it had before.
import React, { useEffect, useReducer, useRef } from 'react';
import type { ReactNode } from 'react';

const HALF = 50;
const FULL = 90;

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

type RestingPlace = 'half' | 'full';

interface SheetState {
  place: RestingPlace;
  /** The height under the pointer, or null when nobody drags. */
  held: number | null;
}

type SheetAction = { type: 'open' } | { type: 'hold'; height: number } | { type: 'rest'; place: RestingPlace } | { type: 'toggle' };

function nextSheetState(state: SheetState, action: SheetAction): SheetState {
  switch (action.type) {
    case 'open':
      return { place: 'half', held: null };
    case 'hold':
      return { ...state, held: action.height };
    case 'rest':
      return { place: action.place, held: null };
    case 'toggle':
      return { place: state.place === 'half' ? 'full' : 'half', held: null };
  }
}

/** One component that stays on the page. Its state goes back to half when `open` turns true. */
export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const [state, dispatch] = useReducer(nextSheetState, { place: 'half', held: null });
  const handle = useRef<HTMLButtonElement | null>(null);
  const drag = useRef<{ from: number; height: number } | null>(null);
  const wasDrag = useRef(false);
  const latestClose = useRef(onClose);
  latestClose.current = onClose;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    handle.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') latestClose.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [open]);

  if (!open) return null;

  const resting = state.place === 'half' ? HALF : FULL;
  const height = state.held ?? resting;
  const limited = (y: number) => {
    const start = drag.current;
    if (!start) return height;
    return Math.min(FULL, Math.max(0, start.height + (100 * (start.from - y)) / window.innerHeight));
  };
  const name = `sheet-${title.replace(/\W+/g, '-').toLowerCase()}`;

  return (
    <div className="sheet-layer">
      <div className="backdrop" onClick={() => onClose()} />
      <section role="dialog" aria-labelledby={name} className="sheet" style={{ height: `${height}%` }}>
        <button
          ref={handle}
          type="button"
          className="handle"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { from: event.clientY, height };
            wasDrag.current = false;
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            if (Math.abs(event.clientY - drag.current.from) > 3) wasDrag.current = true;
            if (wasDrag.current) dispatch({ type: 'hold', height: limited(event.clientY) });
          }}
          onPointerUp={(event) => {
            const end = limited(event.clientY);
            drag.current = null;
            if (!wasDrag.current) return;
            setTimeout(() => (wasDrag.current = false));
            if (end < HALF / 2) onClose();
            else dispatch({ type: 'rest', place: end > (HALF + FULL) / 2 ? 'full' : 'half' });
          }}
          onPointerCancel={() => {
            // Taken away by the browser: back to where it was.
            drag.current = null;
            wasDrag.current = false;
            dispatch({ type: 'rest', place: state.place });
          }}
          onClick={() => {
            if (!wasDrag.current) dispatch({ type: 'toggle' });
          }}
        >
          <span className="hidden-text">{state.place === 'full' ? 'Show less' : 'Show more'}</span>
        </button>
        <header className="sheet-header">
          <h2 id={name}>{title}</h2>
          <button type="button" onClick={() => onClose()}>
            Close
          </button>
        </header>
        <div className="sheet-content">{children}</div>
      </section>
    </div>
  );
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
.sheet-layer {
  position: fixed;
  inset: 0;
}

.backdrop {
  position: absolute;
  inset: 0;
}

.sheet {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
}

.handle {
  touch-action: none;
}

.hidden-text {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.sheet-content {
  overflow-y: scroll;
}
`;
document.head.append(layoutStyles);
