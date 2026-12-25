// Wrong: The highest point of the drag decides about the position, not the point where the handle is let go.
import React, { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';

/** The heights of the sheet at half and at full, in per cent of the height of the window. */
const HALF = 50;
const FULL = 90;

/** A press that has moved by fewer pixels than this is a click. */
const SLACK = 5;

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A press on the handle, from the moment the pointer goes down until it is let go. */
interface Press {
  startY: number;
  startHeight: number;
  /** Where the pointer holds the sheet now. */
  height: number;
  /** The height of this press that is farthest from its start. */
  farthest: number;
  isDrag: boolean;
}

export function BottomSheet({ open, ...sheet }: BottomSheetProps) {
  // Every opening makes a new sheet, so its height starts at half.
  return open ? <OpenSheet {...sheet} /> : null;
}

function OpenSheet({ title, onClose, children }: Omit<BottomSheetProps, 'open'>) {
  const [height, setHeight] = useState(HALF);
  const press = useRef<Press | null>(null);
  const skipClick = useRef(false);
  const handle = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  // What had the focus before the sheet. An effect would read it too late: when one sheet takes the place of the other,
  // the old one has already given the focus back to its own button.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  useEffect(() => {
    handle.current?.focus();
    return () => opener?.focus();
  }, [opener]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  function follow(y: number) {
    const current = press.current;
    if (!current) return;
    const moved = current.startY - y;
    if (Math.abs(moved) >= SLACK) current.isDrag = true;
    if (!current.isDrag) return;
    const wanted = current.startHeight + (moved / window.innerHeight) * 100;
    current.height = Math.max(0, Math.min(wanted, FULL));
    if (Math.abs(current.height - current.startHeight) > Math.abs(current.farthest - current.startHeight)) current.farthest = current.height;
    setHeight(current.height);
  }

  function letGo() {
    const last = press.current;
    press.current = null;
    if (!last?.isDrag) return;
    // The click of a mouse comes right after this event, before the timer runs. After the drag of a finger there is none.
    skipClick.current = true;
    setTimeout(() => {
      skipClick.current = false;
    });
    const distanceTo = (position: number) => Math.abs(position - last.farthest);
    const nearest = [0, HALF, FULL].reduce((best, position) => (distanceTo(position) < distanceTo(best) ? position : best));
    if (nearest === 0) onClose();
    else setHeight(nearest);
  }

  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <section className="sheet" role="dialog" aria-labelledby={titleId} style={{ height: `${height}%` }}>
        <button
          ref={handle}
          type="button"
          className="handle"
          aria-label={height === FULL ? 'Show less' : 'Show more'}
          onPointerDown={(event) => {
            // From now on the handle gets every event of this pointer, wherever the pointer is.
            event.currentTarget.setPointerCapture(event.pointerId);
            press.current = { startY: event.clientY, startHeight: height, height, farthest: height, isDrag: false };
          }}
          onPointerMove={(event) => follow(event.clientY)}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onClick={() => {
            if (!skipClick.current) setHeight(height === FULL ? HALF : FULL);
          }}
        />
        <header className="sheet-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="sheet-content">{children}</div>
      </section>
    </>
  );
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
.backdrop {
  position: fixed;
  inset: 0;
}

.sheet {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  max-width: 640px;
  margin: 0 auto;
}

.handle {
  touch-action: none;
}

.sheet-content {
  flex: 1;
  overflow-y: auto;
}
`;
document.head.append(layoutStyles);
