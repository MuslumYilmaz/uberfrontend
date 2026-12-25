// Wrong: a finger that is gone counts as a pointer that has left, so a panel closes 300 ms after the tap.
import { DELAY } from './menu';

/** Makes the menu work. The function it returns removes every listener and timer again. */
export function setUpMenu(nav: HTMLElement): () => void {
  const items = Array.from(nav.querySelectorAll<HTMLElement>('.item'));
  const listeners = new AbortController();
  const { signal } = listeners;
  let open: HTMLElement | null = null; // the item whose panel is open
  let openedByPointer = false;
  let timer: number | undefined;

  /** Opens the panel of this item, or none, at once. What the pointer was waiting for no longer counts. */
  function show(item: HTMLElement | null, byPointer = false) {
    window.clearTimeout(timer);
    open = item;
    openedByPointer = byPointer;
    for (const each of items) {
      each.querySelector('.entry')!.setAttribute('aria-expanded', String(each === open));
      each.querySelector<HTMLElement>('.panel')!.hidden = each !== open;
    }
  }

  /** The pointer has come to this item, or to a place outside all of them. The menu follows if it stays there. */
  let closing: number | undefined;
  function pointerIsOn(item: HTMLElement | null) {
    window.clearTimeout(timer);
    window.clearTimeout(closing);
    if (item && item !== open) timer = window.setTimeout(() => show(item, true), DELAY);
    if (!item) closing = window.setTimeout(() => show(null), DELAY);
  }

  /** The first click after the pointer has opened the panel leaves it open. */
  function toggle(item: HTMLElement) {
    show(item === open && !openedByPointer ? null : item);
  }

  /** The focus moves from the entry or a link of this item to another element. */
  function focusMoves(item: HTMLElement, to: EventTarget | null) {
    if (item === open && to instanceof Node && !item.contains(to)) show(null);
  }

  function pressKey(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return;
    const entry = open.querySelector<HTMLElement>('.entry')!;
    show(null);
    entry.focus();
  }

  for (const item of items) {
    // The panel is inside its item, so a pointer on the panel is still on the item.
    item.addEventListener('pointerenter', () => pointerIsOn(item), { signal });
    item.addEventListener('pointerleave', () => pointerIsOn(null), { signal });
    item.querySelector('.entry')!.addEventListener('click', () => toggle(item), { signal });
    item.addEventListener('focusout', (event) => focusMoves(item, event.relatedTarget), { signal });
  }
  document.addEventListener('keydown', pressKey, { signal });

  return () => {
    window.clearTimeout(timer);
    listeners.abort();
  };
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
.menu {
  position: relative;
}

.panel {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 1;
}
`;
document.head.append(layoutStyles);
