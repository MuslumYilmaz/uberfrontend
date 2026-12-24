// Wrong: the panel closes while the pointer goes from one link to the next.
import { DELAY } from './menu';

export function setUpMenu(nav: HTMLElement): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  const items = Array.from(nav.querySelectorAll<HTMLElement>('.item'));
  const stops: Array<() => void> = [];
  let open: HTMLElement | null = null;
  let byPointer = false;

  const show = (item: HTMLElement | null, pointer = false) => {
    items.forEach((each) => {
      each.querySelector('.entry')!.setAttribute('aria-expanded', String(each === item));
      each.querySelector<HTMLElement>('.panel')!.hidden = each !== item;
    });
    open = item;
    byPointer = pointer;
  };

  for (const item of items) {
    const button = item.querySelector<HTMLElement>('.entry')!;
    const panel = item.querySelector<HTMLElement>('.panel')!;
    let opening: number | undefined;
    let closing: number | undefined;
    const comes = () => {
      window.clearTimeout(opening);
      window.clearTimeout(closing);
      if (item !== open) opening = window.setTimeout(() => show(item, true), DELAY);
    };
    const goes = () => {
      window.clearTimeout(opening);
      window.clearTimeout(closing);
      closing = window.setTimeout(() => item === open && show(null), DELAY);
    };
    button.addEventListener('mouseenter', comes, { signal });
    button.addEventListener('mouseout', goes, { signal });
    panel.addEventListener('mouseenter', comes, { signal });
    panel.addEventListener('mouseout', goes, { signal });
    button.addEventListener('click', () => {
      window.clearTimeout(opening);
      window.clearTimeout(closing);
      show(item === open && !byPointer ? null : item);
    }, { signal });
    item.addEventListener('focusout', (event) => {
      const next = event.relatedTarget as Node | null;
      if (item === open && next && !item.contains(next)) show(null);
    }, { signal });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || item !== open) return;
      window.clearTimeout(opening);
      window.clearTimeout(closing);
      show(null);
      button.focus();
    }, { signal });
    stops.push(() => {
      window.clearTimeout(opening);
      window.clearTimeout(closing);
    });
  }
  return () => {
    listeners.abort();
    stops.forEach((stop) => stop());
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
