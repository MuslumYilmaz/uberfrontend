// Wrong: A press on the title drags the sheet.
import React, { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

const HALF = 50;
const FULL = 90;

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheet(props: BottomSheetProps) {
  return props.open ? <SheetPanel {...props} /> : null;
}

/** The pointer is listened to on the window, and the click of a drag is caught there before the handle gets it. */
function SheetPanel({ title, onClose, children }: BottomSheetProps) {
  const [share, setShare] = useState(HALF);
  const handleRef = useRef<HTMLButtonElement>(null);
  const stopDrag = useRef<(() => void) | null>(null);

  useEffect(() => {
    const before = document.activeElement;
    handleRef.current?.focus();
    return () => {
      stopDrag.current?.();
      if (before instanceof HTMLElement) before.focus();
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  function startDrag(startY: number) {
    const startShare = share;
    let current = share;
    let hasMoved = false;

    function stop() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    }

    function onMove(event: PointerEvent) {
      const moved = startY - event.clientY;
      hasMoved = hasMoved || Math.abs(moved) > 4;
      if (!hasMoved) return;
      current = Math.max(0, Math.min(FULL, startShare + (moved * 100) / window.innerHeight));
      setShare(current);
    }

    function onEnd() {
      stop();
      if (!hasMoved) return;
      const swallow = (event: MouseEvent) => event.stopPropagation();
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, true));
      if (current < HALF / 2) onClose();
      else setShare(current < (HALF + FULL) / 2 ? HALF : FULL);
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    stopDrag.current = stop;
  }

  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-label={title} style={{ height: `${share}vh` }}>
        <button
          type="button"
          className="handle"
          ref={handleRef}
          aria-label={share === FULL ? 'Show less' : 'Show more'}
          onPointerDown={(event) => startDrag(event.clientY)}
          onClick={() => setShare(share === FULL ? HALF : FULL)}
        />
        <div className="sheet-header" onPointerDown={(event) => startDrag(event.clientY)}>
          <h2>{title}</h2>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="sheet-content">{children}</div>
      </div>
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
