// Wrong: a pointer that crosses another entry on its way out leaves the old panel open for good.
import { DELAY } from './menu';

export function setUpMenu(nav: HTMLElement): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  const items = Array.from(nav.querySelectorAll<HTMLElement>('.item'));
  let open: HTMLElement | null = null;
  let byPointer = false;
  let opening = 0;
  let closing = 0;

  const show = (item: HTMLElement | null, pointer: boolean) => {
    open = item;
    byPointer = pointer;
    items.forEach((each) => {
      each.querySelector('.entry')!.setAttribute('aria-expanded', String(each === item));
      each.querySelector<HTMLElement>('.panel')!.hidden = each !== item;
    });
  };

  items.forEach((item) => {
    item.addEventListener(
      'mouseenter',
      () => {
        window.clearTimeout(closing);
        if (item !== open) opening = window.setTimeout(() => show(item, true), DELAY);
      },
      { signal }
    );
    item.addEventListener(
      'mouseleave',
      () => {
        window.clearTimeout(opening);
        if (item === open) closing = window.setTimeout(() => show(null, false), DELAY);
      },
      { signal }
    );
    item.querySelector('.entry')!.addEventListener(
      'click',
      () => {
        window.clearTimeout(opening);
        window.clearTimeout(closing);
        show(open === item && !byPointer ? null : item, false);
      },
      { signal }
    );
    item.addEventListener(
      'focusout',
      (event) => {
        const next = event.relatedTarget as Node | null;
        if (open === item && next && !item.contains(next)) show(null, false);
      },
      { signal }
    );
  });
  document.addEventListener(
    'keydown',
    (event) => {
      const entry = open?.querySelector<HTMLElement>('.entry');
      if (event.key !== 'Escape' || !entry) return;
      window.clearTimeout(opening);
      show(null, false);
      entry.focus();
    },
    { signal }
  );

  return () => {
    window.clearTimeout(opening);
    window.clearTimeout(closing);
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
