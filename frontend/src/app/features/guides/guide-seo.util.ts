import { seoContentDateModified } from '../../core/utils/seo-content-date.util';
import { SeoMeta, SeoService } from '../../core/services/seo.service';
import { PUBLIC_EDITORIAL_FACTS, publicEditorialEditorSchema } from '../../core/content/public-editorial-facts';
import { GuideAuthor, GuideEntry, GuideSeo } from '../../shared/guides/guide.registry';

const DESCRIPTION_MAX_LEN = 158;
const EXPLICIT_DESCRIPTION_MAX_LEN = 160;
const TITLE_MAX_LEN = 74;
const INTERVIEW_INTENT_RX = /\b(interviews?|prep|preparation|roadmap|hiring|onsite|screen)\b/i;
const DEFAULT_GUIDE_PUBLISHED_AT = '2025-01-01T00:00:00.000Z';
const DEFAULT_GUIDE_AUTHOR: GuideAuthor = {
  type: PUBLIC_EDITORIAL_FACTS.author.schemaType,
  name: PUBLIC_EDITORIAL_FACTS.author.name,
};

function normalizeText(input: string): string {
  return String(input || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function clamp(input: string, maxLen: number): string {
  const text = normalizeText(input);
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

function normalizeIsoDate(input: string | undefined): string {
  const raw = String(input || '').trim();
  if (!raw) return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString();
}

function normalizeKeywords(input: string[] | undefined): string[] | undefined {
  if (!Array.isArray(input)) return undefined;
  const seen = new Set<string>();
  const out = input
    .map((item) => normalizeText(item))
    .filter((item) => {
      if (!item) return false;
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  return out.length ? out : undefined;
}

function buildKeywordList(primaryKeyword: string | undefined, keywords: string[] | undefined): string[] | undefined {
  const seed = [];
  const normalizedPrimary = normalizeText(primaryKeyword || '');
  if (normalizedPrimary) seed.push(normalizedPrimary);
  if (Array.isArray(keywords)) seed.push(...keywords);
  return normalizeKeywords(seed);
}

function buildFaqPageSchema(canonical: string, faqPage: GuideSeo['faqPage'] | undefined): Record<string, any> | null {
  const rawItems = faqPage?.items;
  if (!Array.isArray(rawItems)) return null;

  const mainEntity = rawItems
    .map((item) => ({
      q: normalizeText(item?.question || ''),
      a: normalizeText(item?.answer || ''),
    }))
    .filter((item) => item.q && item.a)
    .map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    }));

  if (!mainEntity.length) return null;

  return {
    '@type': 'FAQPage',
    '@id': `${canonical}#faq`,
    url: canonical,
    name: normalizeText(faqPage?.name || 'Guide FAQ'),
    mainEntity,
  };
}

function buildItemListSchema(canonical: string, itemList: GuideSeo['itemList'] | undefined): Record<string, any> | null {
  const rawItems = itemList?.items;
  if (!Array.isArray(rawItems)) return null;

  const itemListElement = rawItems
    .map((item, index) => ({
      position: index + 1,
      name: normalizeText(item?.name || ''),
      description: normalizeText(item?.description || ''),
      url: normalizeItemUrl(canonical, item?.url),
    }))
    .filter((item) => item.name)
    .map((item) => {
      const out: Record<string, any> = {
        '@type': 'ListItem',
        position: item.position,
        name: item.name,
      };
      if (item.description) out['description'] = item.description;
      if (item.url) out['url'] = item.url;
      return out;
    });

  if (!itemListElement.length) return null;

  return {
    '@type': 'ItemList',
    '@id': `${canonical}#questions`,
    url: canonical,
    name: normalizeText(itemList?.name || 'Guide item list'),
    itemListElement,
  };
}

function normalizeItemUrl(canonical: string, input: string | undefined): string | undefined {
  const raw = normalizeText(input || '');
  if (!raw) return undefined;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('#')) return `${canonical}${raw}`;
  if (raw.startsWith('/')) {
    try {
      const { origin } = new URL(canonical);
      return `${origin}${raw}`;
    } catch {
      return raw;
    }
  }
  return `${canonical}#${raw.replace(/[^a-z0-9_-]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()}`;
}

function buildAuthorSchema(): Record<string, any> {
  return {
    '@type': DEFAULT_GUIDE_AUTHOR.type,
    name: DEFAULT_GUIDE_AUTHOR.name,
  };
}

function fallbackGuideDescription(sectionTitle: string, title: string): string {
  return clamp(
    `${sectionTitle}: ${title}. Frontend interview preparation guide with a practical interview roadmap, trade-offs, and interview-ready explanations.`,
    DESCRIPTION_MAX_LEN
  );
}

function ensureInterviewIntent(
  description: string,
  sectionTitle: string,
  title: string
): string {
  const normalized = clamp(description, DESCRIPTION_MAX_LEN);
  if (normalized && INTERVIEW_INTENT_RX.test(normalized)) return normalized;
  return clamp(
    `${sectionTitle}: ${title}. Frontend interview preparation guide with interview roadmap context, practical examples, and common mistakes to avoid.`,
    DESCRIPTION_MAX_LEN
  );
}

export function buildGuideDetailSeo(
  seo: SeoService,
  sectionTitle: string,
  sectionPath: string,
  entry: GuideEntry
): SeoMeta {
  const canonical = seo.buildCanonicalUrl(`/guides/${sectionPath}/${entry.slug}`);
  const title = clamp(entry.seo?.title || entry.title, TITLE_MAX_LEN) || 'Frontend guide';
  const rawDescription = entry.seo?.description || entry.summary || '';
  const description = entry.seo?.description
    ? clamp(entry.seo.description, EXPLICIT_DESCRIPTION_MAX_LEN)
    : ensureInterviewIntent(
      clamp(rawDescription, DESCRIPTION_MAX_LEN)
        || fallbackGuideDescription(sectionTitle, title),
      sectionTitle,
      title
    );
  const keywords = buildKeywordList(entry.seo?.primaryKeyword, entry.seo?.keywords);
  const imageUrl = seo.buildCanonicalUrl('/assets/images/frontend-atlas-logo.png');
  const datePublished = normalizeIsoDate(entry.seo?.publishedAt) || DEFAULT_GUIDE_PUBLISHED_AT;
  const dateModified = seoContentDateModified(canonical);
  const author = buildAuthorSchema();

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'FrontendAtlas',
        item: seo.buildCanonicalUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Guides',
        item: seo.buildCanonicalUrl('/guides'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: sectionTitle,
        item: seo.buildCanonicalUrl(`/guides/${sectionPath}`),
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: title,
        item: canonical,
      },
    ],
  };

  const article = {
    '@type': 'TechArticle',
    '@id': canonical,
    headline: title,
    description,
    url: canonical,
    image: [imageUrl],
    keywords: keywords?.join(', '),
    datePublished,
    ...(dateModified ? { dateModified } : {}),
    mainEntityOfPage: canonical,
    inLanguage: 'en',
    isAccessibleForFree: true,
    author,
    editor: publicEditorialEditorSchema(),
    publisher: {
      '@type': 'Organization',
      name: 'FrontendAtlas',
      logo: {
        '@type': 'ImageObject',
        url: imageUrl,
      },
    },
  };
  const faqPage = buildFaqPageSchema(canonical, entry.seo?.faqPage);
  const itemList = buildItemListSchema(canonical, entry.seo?.itemList);
  const jsonLd: Record<string, any>[] = [breadcrumb, article];
  if (itemList) jsonLd.push(itemList);
  if (faqPage) jsonLd.push(faqPage);

  return {
    title,
    description,
    keywords,
    canonical,
    ogType: 'article',
    jsonLd,
  };
}
