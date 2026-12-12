import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeAccess, normalizeRoutePath } from './normalize-route.mjs';

// The normalizers live in normalize-route.mjs so that the specs' import chain stays free of this module's file read.
export { normalizeAccess, normalizeRoutePath };

const here = path.dirname(fileURLToPath(import.meta.url));
// One list for the app and the scripts: the Premium coding technologies open to search (K1: JavaScript first).
// A plain JSON read keeps this module free of the TypeScript loader; the specs' import chain stops at normalize-route.mjs.
const openToSearch = JSON.parse(
  fs.readFileSync(path.resolve(here, '..', 'src', 'app', 'core', 'content', 'premium-open-to-search.json'), 'utf8'),
);
export const INDEXABLE_PREMIUM_CODING_TECHS = new Set(
  (openToSearch.coding || []).map((tech) => String(tech).trim().toLowerCase()),
);

const DETAIL_KINDS = new Set(['coding', 'debug', 'trivia']);
const DETAIL_COLLECTIONS = new Set(['system-design', 'incidents', 'tradeoffs']);

export function isScopedRegistryDetailRoute(route) {
  const clean = normalizeRoutePath(route);
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 3 && DETAIL_KINDS.has(parts[1])) {
    return Boolean(parts[0] && parts[2]);
  }

  if (parts.length === 2 && DETAIL_COLLECTIONS.has(parts[0])) {
    return Boolean(parts[1]);
  }

  return false;
}

/** A Premium detail route that search engines may index: a coding task of a technology in the staged list. */
export function isIndexablePremiumDetailRoute(route) {
  const parts = normalizeRoutePath(route).split('/').filter(Boolean);
  return parts.length === 3 && parts[1] === 'coding' && INDEXABLE_PREMIUM_CODING_TECHS.has(parts[0]);
}

/** Free detail routes and the Premium ones open to search enter the sitemap and the public directories. */
export function shouldIncludeRegistryDetailInSitemap(route, access) {
  if (!isScopedRegistryDetailRoute(route)) return true;
  if (normalizeAccess(access) !== 'premium') return true;
  return isIndexablePremiumDetailRoute(route);
}
