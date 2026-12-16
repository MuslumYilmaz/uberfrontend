/**
 * Interview-prep sites that compete with FrontendAtlas. A question or account from one of them is shown in our words
 * under a neutral label ("Candidate", "Question bank") and never linked: the page keeps the date and the claim, not a
 * way to the site. The URL stays in the data so a source still counts once and can be re-read by us.
 */
const UNLINKED_HOSTS = [
  'frontendlead.com',
  'geeksforgeeks.org',
  'greatfrontend.com',
  'bigfrontend.dev',
  'prachub.com',
  'aced.io',
  'takeuforward.org',
  'frontendgeek.com',
  'explainthis.io',
  'nowcoder.com',
  'interviewx.cn',
  'enginebogie.com',
];
/** Sites where only one section is a prep product, as host and path prefix. */
const UNLINKED_PATHS: ReadonlyArray<readonly [string, string]> = [['naukri.com', '/code360/']];

function hostMatches(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

export function isUnlinkedSourceUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  const host = parsed.hostname.toLowerCase();
  if (UNLINKED_HOSTS.some((domain) => hostMatches(host, domain))) return true;
  return UNLINKED_PATHS.some(([domain, prefix]) => hostMatches(host, domain) && parsed.pathname.startsWith(prefix));
}

