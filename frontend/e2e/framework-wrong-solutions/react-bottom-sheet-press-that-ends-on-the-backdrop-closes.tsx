// Wrong: A press that begins in the sheet and ends on the backdrop closes it.
import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

const HALF = 50;
const FULL = 90;

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  return open ? createPortal(<PortalSheet {...{ title, onClose, children }} />, document.body) : null;
}

/** The sheet stands inside the backdrop, so a press counts as outside only when it goes down and up on the backdrop itself. */
function PortalSheet({ title, onClose, children }: Omit<BottomSheetProps, 'open'>) {
  const [height, setHeight] = useState(HALF);
  const from = useRef<{ y: number; height: number; end: number } | null>(null);
  const moved = useRef(false);
  const handle = useRef<HTMLButtonElement>(null);
  const heading = useId();

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const root = document.getElementById('root');
    root?.setAttribute('aria-hidden', 'true');
    handle.current?.focus();
    return () => {
      root?.removeAttribute('aria-hidden');
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', listen);
    return () => document.removeEventListener('keydown', listen);
  }, [onClose]);

  function endDrag() {
    const drag = from.current;
    from.current = null;
    if (!drag || !moved.current) return;
    setTimeout(() => {
      moved.current = false;
    }, 0);
    if (drag.end * 2 < HALF) onClose();
    else setHeight(drag.end * 2 < HALF + FULL ? HALF : FULL);
  }

  return (
    <div
      className="backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="sheet" role="dialog" aria-modal="true" aria-labelledby={heading} style={{ height: `${height}%` }}>
        <button
          ref={handle}
          type="button"
          className="handle"
          aria-label={height === FULL ? 'Show less' : 'Show more'}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            from.current = { y: event.clientY, height, end: height };
            moved.current = false;
          }}
          onPointerMove={(event) => {
            const drag = from.current;
            if (!drag) return;
            const distance = drag.y - event.clientY;
            if (Math.abs(distance) > 4) moved.current = true;
            if (!moved.current) return;
            drag.end = Math.max(0, Math.min(drag.height + (distance / window.innerHeight) * 100, FULL));
            setHeight(drag.end);
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClick={() => {
            if (!moved.current) setHeight(height === FULL ? HALF : FULL);
          }}
        />
        <header className="sheet-header">
          <h2 id={heading}>{title}</h2>
          <button type="button" onClick={onClose}>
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
.backdrop {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.sheet {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 560px;
}

.handle {
  touch-action: none;
}

.sheet-content {
  flex: 1 1 0;
  overflow: auto;
}
`;
document.head.append(layoutStyles);
