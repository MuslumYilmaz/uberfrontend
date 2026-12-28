import { Observable, catchError, from, map, of } from 'rxjs';

/** The day a page last changed, or nothing for a page without a verified day. */
export type SeoContentDateLookup = (canonical: string) => string | undefined;

/**
 * For code that every visit downloads: the list of all pages and their days is large, so it is fetched only when a
 * page asks for its day. If the list does not arrive, only the day is left out of the page.
 */
export function loadSeoContentDates(
  load: () => Promise<{ seoContentDateModified: SeoContentDateLookup }> = () => import('./seo-content-date.util'),
): Observable<SeoContentDateLookup> {
  return from(load()).pipe(
    map((dates) => dates.seoContentDateModified),
    catchError(() => of(() => undefined)),
  );
}
