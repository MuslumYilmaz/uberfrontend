import openToSearch from '../content/premium-open-to-search.json';
import type { AccessLevel } from '../models/question.model';

/**
 * Premium coding pages open to search, by technology. The lock page shows the task's shape (summary, company strip,
 * Premium card) and keeps every paid part under `.premium-locked` + `data-nosnippet`, so the page can carry paywall
 * structured data. The flip is staged (K1, 2026-12-11): JavaScript first, the other technologies after the Search
 * Console read. Other kinds (debug, trivia, system design, incidents, tradeoffs) stay noindex.
 * The list lives in `core/content/premium-open-to-search.json`, which `scripts/registry-detail-access-policy.mjs`
 * reads for the sitemap and the link audits.
 */
export const INDEXABLE_PREMIUM_CODING_TECHNOLOGIES: readonly string[] = openToSearch.coding;

/** Where a page sits: its question kind and technology, as the route names them. */
export type ContentAccessScope = { kind?: string | null; technology?: string | null };

export function normalizeContentAccess(value?: AccessLevel | string | null): AccessLevel {
  return String(value || 'free').trim() === 'premium' ? 'premium' : 'free';
}

/** Whether a Premium page of this kind and technology is open to search. */
export function isPremiumContentIndexable(scope?: ContentAccessScope | null): boolean {
  if (String(scope?.kind || '').trim().toLowerCase() !== 'coding') return false;
  return INDEXABLE_PREMIUM_CODING_TECHNOLOGIES.includes(String(scope?.technology || '').trim().toLowerCase());
}

/**
 * The robots directive a page needs beyond the default: a Premium page is `noindex,follow` unless its kind and
 * technology are open to search, in which case it takes the default like a free page.
 */
export function robotsForContentAccess(value?: AccessLevel | string | null, scope?: ContentAccessScope | null): string | undefined {
  if (normalizeContentAccess(value) !== 'premium') return undefined;
  return isPremiumContentIndexable(scope) ? undefined : 'noindex,follow';
}

export function isContentAccessibleForFree(value?: AccessLevel | string | null): boolean {
  return normalizeContentAccess(value) !== 'premium';
}
