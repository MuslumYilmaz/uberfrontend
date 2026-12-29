import { firstValueFrom } from 'rxjs';
import { SEO_CONTENT_DATES } from '../../generated/seo-content-dates';
import { loadSeoContentDates } from './seo-content-date-loader';
import { seoContentDateModified } from './seo-content-date.util';

describe('loadSeoContentDates', () => {
  it('gives the same days as the list that the pages import themselves', async () => {
    const [page] = Object.keys(SEO_CONTENT_DATES);
    const contentDate = await firstValueFrom(loadSeoContentDates());

    expect(contentDate(page)).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(contentDate(page)).toBe(seoContentDateModified(page));
  });

  it('leaves the day out when the list does not arrive, instead of failing the page', async () => {
    const [page] = Object.keys(SEO_CONTENT_DATES);
    const contentDate = await firstValueFrom(loadSeoContentDates(() => Promise.reject(new Error('download lost'))));

    expect(contentDate(page)).toBeUndefined();
  });
});
