export const PUBLIC_EDITORIAL_FACTS = {
  author: {
    name: 'FrontendAtlas Editorial',
    schemaType: 'Organization' as const,
  },
  /**
   * The person who writes and keeps the content. Every content page names them quietly in its byline; the places
   * where a reader decides to pay (the lock card, the pricing page, a company guide's head) add the title and a link
   * to a public record of the work. The link is the GitHub profile, never a social network.
   */
  maintainer: {
    name: 'Müslüm Yılmaz',
    title: 'senior frontend engineer',
    url: 'https://github.com/MuslumYilmaz',
    schemaType: 'Person' as const,
  },
  descriptor: 'Built and maintained as an independent frontend interview-prep project',
  workflow: [
    'Runnable examples',
    'Regression tests',
    'Official-source checks where relevant',
    'Correction reports',
    'Dated updates',
  ],
} as const;

/** The quiet byline in every content page's author slot: the site, then who keeps it. */
export const PUBLIC_EDITORIAL_BYLINE = `FrontendAtlas · maintained by ${PUBLIC_EDITORIAL_FACTS.maintainer.name}`;

export const PUBLIC_EDITORIAL_WORKFLOW_DESCRIPTION =
  'Content checks use runnable examples, regression tests, official-source checks where relevant, correction reports, and dated updates.';

export const COMPANY_PRACTICE_DISCLAIMER =
  'Editorial practice groupings, not verified official interview questions or endorsements.';

export function publicEditorialAuthorSchema(): { '@type': 'Organization'; name: string } {
  return {
    '@type': PUBLIC_EDITORIAL_FACTS.author.schemaType,
    name: PUBLIC_EDITORIAL_FACTS.author.name,
  };
}

/** The maintainer as the `editor` of a page's schema; the `author` stays the organization. */
export function publicEditorialEditorSchema(): { '@type': 'Person'; name: string; jobTitle: string; url: string } {
  const { maintainer } = PUBLIC_EDITORIAL_FACTS;
  return {
    '@type': maintainer.schemaType,
    name: maintainer.name,
    jobTitle: maintainer.title.charAt(0).toUpperCase() + maintainer.title.slice(1),
    url: maintainer.url,
  };
}
