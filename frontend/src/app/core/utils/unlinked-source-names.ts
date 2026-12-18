import { isUnlinkedSourceUrl } from './unlinked-source-hosts';

// Kept apart from unlinked-source-hosts.ts, which the first page load needs: only pages that list sources load this.
/** The neutral names an account from a competing prep site carries wherever a page shows it. */
export const UNLINKED_SOURCE_PUBLISHER = 'Candidate';
export const UNLINKED_SOURCE_LABEL = 'Candidate account';

/** "PracHub: Waymo senior loop" becomes "Candidate: Waymo senior loop"; a label with no title after a colon becomes "Candidate account". */
function neutralLabel(label: string): string {
  const title = label.includes(':') ? label.slice(label.indexOf(':') + 1).trim() : '';
  return title ? `${UNLINKED_SOURCE_PUBLISHER}: ${title}` : UNLINKED_SOURCE_LABEL;
}

/**
 * A source with the prep site's name swapped for the neutral one when its URL is unlinked; any other source as given.
 * The question files keep the site's own label for our records, so every page reads sources through this.
 */
export function neutralizeUnlinkedSource<T extends { url: string; label?: string; publisher?: string }>(source: T): T {
  if (!isUnlinkedSourceUrl(source.url)) return source;
  return {
    ...source,
    ...(source.label !== undefined ? { label: neutralLabel(source.label) } : {}),
    ...(source.publisher !== undefined ? { publisher: UNLINKED_SOURCE_PUBLISHER } : {}),
  };
}
