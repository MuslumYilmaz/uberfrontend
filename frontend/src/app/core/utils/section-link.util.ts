/**
 * Links to a section of the page being read. `<base href="/">` resolves a bare "#id" to the home page, so a link names
 * its page as well: it then works before the app answers clicks, in a new tab, and when its address is copied.
 */
export function nameThePage(link: Element, page: string): void {
  const href = link.getAttribute('href') ?? '';
  if (/^#./.test(href)) link.setAttribute('href', `${page}${href}`);
}

/** The id of the section of `page` that `link` leads to; empty for every other link. */
export function sectionOf(link: Element | null | undefined, page: string): string {
  const href = link?.getAttribute('href') ?? '';
  if (href.startsWith('#')) return href.slice(1);
  return href.startsWith(`${page}#`) ? href.slice(page.length + 1) : '';
}

/** A click that opens the link elsewhere, or that is no plain click: the browser's to handle. */
export function isModifiedClick(event: Event): boolean {
  const mouse = event as MouseEvent;
  return (mouse.button ?? 0) > 0 || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey;
}
