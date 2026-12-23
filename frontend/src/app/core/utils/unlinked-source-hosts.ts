/**
 * Interview-prep sites that compete with FrontendAtlas, and Glassdoor, whose reviews a guide may cite but never links.
 * A question or account from one of them is shown in our words under a neutral label ("Candidate", "Question bank")
 * and never linked: the page keeps the date and the claim, not a way to the site. The URL stays in the data so a
 * source still counts once and can be re-read by us.
 */
const UNLINKED_HOSTS = [
  'glassdoor.com',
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
  'frontendinterviewhandbook.com',
  'fastprep.io',
  'devtools.tech',
  'devtoolstech.substack.com',
  'learnersbucket.substack.com',
];
/**
 * Sections or single pages that stay unlinked on a site whose other pages keep their links, as host and path prefix:
 * a prep product inside a larger site, one forum thread an account was taken from without its thread being cited, or
 * a candidate's take-home repo on GitHub, whose brief a guide may cite but never links (one entry per repo).
 */
const UNLINKED_PATHS: ReadonlyArray<readonly [string, string]> = [
  ['naukri.com', '/code360/'],
  ['teamblind.com', '/post/can-anyone-share-there-interview-experience-of-frontend-software-engineer-1-role-for-rippling-ne6bxbft'],
  ['github.com', '/Ashok-kumar140/helper'],
  ['github.com', '/PeterBroom/booking-dot-com-test'],
  ['github.com', '/curiousYi/airwallex-frontend-interview'],
  ['github.com', '/komal29/Booking.com'],
  ['github.com', '/nigeymc/booking-tech-test'],
  ['github.com', '/p0301y/Front-end-interview'],
  ['github.com', '/wakqasahmed/tech-test-booking-com'],
];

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

