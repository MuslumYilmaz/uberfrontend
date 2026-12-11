/**
 * Pure route and access normalizers, shared by the SEO scripts and the Playwright specs. Keep this module free of
 * file reads, `import.meta` and heavy imports: the e2e specs import it through seo-sitemap-date-contract.mjs, and
 * Playwright's module transform cannot load those.
 */
export function normalizeAccess(value) {
  return String(value || 'free').trim() === 'premium' ? 'premium' : 'free';
}

export function normalizeRoutePath(value) {
  const raw = String(value || '').trim();
  if (!raw) return '/';
  let pathname = raw;
  if (/^https?:\/\//i.test(raw)) {
    try {
      pathname = new URL(raw).pathname || '/';
    } catch {
      pathname = raw;
    }
  }
  const withSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const stripped = withSlash.split('?')[0].split('#')[0];
  const clean = stripped.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}
