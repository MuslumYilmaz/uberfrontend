import { isPlatformBrowser } from '@angular/common';
import { Injector, PLATFORM_ID, afterNextRender, effect, inject, untracked } from '@angular/core';

/** The state of the current history entry, when the router made that entry: only such an entry is one it comes back to. */
function entryState(): Record<string, unknown> | null {
  const state = history.state as Record<string, unknown> | null;
  return typeof state?.['navigationId'] === 'number' ? state : null;
}

/**
 * Keeps a part of a page's state, such as its filters or an opened list, with the page's history entry: Back and
 * Forward bring it back, a new visit starts without it. Call it in an injection context.
 *
 * The saved value is handed over after the first render, because prerendered HTML is drawn without it and hydration
 * has to find the same page. It may come from an older version of the app: `restore` checks it before use.
 */
export function keepWithHistoryEntry<T extends object>(key: string, read: () => T, restore: (saved: Partial<T>) => void): void {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
  const injector = inject(Injector);

  afterNextRender(() => {
    const saved = entryState()?.[key];
    if (saved && typeof saved === 'object') restore(saved as Partial<T>);

    let written = JSON.stringify(untracked(read));
    effect(() => {
      const value = read();
      const next = JSON.stringify(value);
      const state = entryState();
      if (next === written || !state) return;
      written = next;
      // With the router's own fields: without them it does not know which scroll position to bring back.
      history.replaceState({ ...state, [key]: value }, '');
    }, { injector });
  });
}
