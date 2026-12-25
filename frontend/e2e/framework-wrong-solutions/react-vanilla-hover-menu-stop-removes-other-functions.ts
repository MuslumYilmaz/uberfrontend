// Wrong: the returned function removes new functions and not the ones that were added, so the listeners of the entries stay.
import { DELAY } from './menu';

export function setUpMenu(nav: HTMLElement): () => void {
  const items = Array.from(nav.querySelectorAll<HTMLElement>('.item'));
  let open: HTMLElement | null = null;
  let byPointer = false;
  let timer = 0;

  const show = (item: HTMLElement | null, pointer: boolean) => {
    window.clearTimeout(timer);
    open = item;
    byPointer = pointer;
    items.forEach((each) => {
      each.querySelector('.entry')!.setAttribute('aria-expanded', String(each === item));
      each.querySelector<HTMLElement>('.panel')!.hidden = each !== item;
    });
  };
  const wait = (item: HTMLElement | null) => {
    window.clearTimeout(timer);
    if (item !== open) timer = window.setTimeout(() => show(item, true), DELAY);
  };
  const click = (item: HTMLElement) => show(open === item && !byPointer ? null : item, false);
  const leave = (item: HTMLElement, event: FocusEvent) => {
    if (open === item && event.relatedTarget && !item.contains(event.relatedTarget as Node)) show(null, false);
  };
  const escape = (event: KeyboardEvent) => {
    const entry = open?.querySelector<HTMLElement>('.entry');
    if (event.key !== 'Escape' || !entry) return;
    show(null, false);
    entry.focus();
  };

  items.forEach((item) => {
    item.addEventListener('mouseenter', () => wait(item));
    item.addEventListener('mouseleave', () => wait(null));
    item.querySelector('.entry')!.addEventListener('click', () => click(item));
    item.addEventListener('focusout', (event) => leave(item, event));
  });
  document.addEventListener('keydown', escape);

  return () => {
    window.clearTimeout(timer);
    items.forEach((item) => {
      item.removeEventListener('mouseenter', () => wait(item));
      item.removeEventListener('mouseleave', () => wait(null));
      item.querySelector('.entry')!.removeEventListener('click', () => click(item));
      item.removeEventListener('focusout', (event) => leave(item, event));
    });
    document.removeEventListener('keydown', escape);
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
