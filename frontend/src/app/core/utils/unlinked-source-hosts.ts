/**
 * Interview-prep sites that compete with FrontendAtlas, and Glassdoor, whose reviews a guide may cite but never links.
 * A question or account from one of them is shown in our words under a neutral label ("Candidate", "Question bank")
 * and never linked: the page keeps the date and the claim, not a way to the site. The URL stays in the data so a
 * source still counts once and can be re-read by us.
 */
const UNLINKED_HOSTS = [
  'glassdoor.com',
  'glassdoor.co.in',
  'glassdoor.co.nz',
  'glassdoor.ca',
  'glassdoor.co.uk',
  'glassdoor.com.au',
  'glassdoor.com.br',
  'glassdoor.com.mx',
  'glassdoor.de',
  'glassdoor.es',
  'glassdoor.fr',
  'glassdoor.it',
  'glassdoor.nl',
  'glassdoor.sg',
  'glassdoor.ie',
  'theworker.co.il',
  'interview.tw',
  'interviewexperiences.in',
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
 * a candidate's take-home repo on GitHub, whose brief a guide may cite but never links (one entry per repo). LinkedIn's
 * /feed/ stands for a post whose own address would name its author.
 */
const UNLINKED_PATHS: ReadonlyArray<readonly [string, string]> = [
  ['linkedin.com', '/feed/'],
  ['naukri.com', '/code360/'],
  ['teamblind.com', '/post/can-anyone-share-there-interview-experience-of-frontend-software-engineer-1-role-for-rippling-ne6bxbft'],
  ['github.com', '/aboekhoff/verkada-takehome'],
  ['github.com', '/ACGCET/notion-frontend-challenge'],
  ['github.com', '/adamwth/verkada-frontend-challenge'],
  ['github.com', '/AminaHaque27/visa-ui-gen'],
  ['github.com', '/amituuush/proj'],
  ['github.com', '/andypyle/elevenlabs-frontend-assessment'],
  ['github.com', '/arnoldsandoval/interview-doordash'],
  ['github.com', '/Ashok-kumar140/helper'],
  ['github.com', '/ayushtuli1/zalando-Codility'],
  ['github.com', '/curiousYi/airwallex-frontend-interview'],
  ['github.com', '/devcrati/employee-management-frontend-assessment'],
  ['github.com', '/DrustZ/ai_interview_prep_2026'],
  ['github.com', '/dtonys/verkada-react'],
  ['github.com', '/Evan-Varan/Visa_DesignSystemEngineering_TakeHomeAssignment'],
  ['github.com', '/fguy/airbnb-front-end-assignment'],
  ['github.com', '/gauravAit/rippling-task'],
  ['github.com', '/Harrison-Lara/visa-interview'],
  ['github.com', '/Hombre2014/autocomplete'],
  ['github.com', '/JWest2323/library-app'],
  ['github.com', '/komal29/Booking.com'],
  ['github.com', '/kylengn/deel-frontend-test'],
  ['github.com', '/nigeymc/booking-tech-test'],
  ['github.com', '/p0301y/Front-end-interview'],
  ['github.com', '/PeterBroom/booking-dot-com-test'],
  ['github.com', '/RaphaelGuimaraes/deel-take-home'],
  ['github.com', '/reddysridhar53/ripplingUI'],
  ['github.com', '/shmiko/booking-assignment'],
  ['github.com', '/syntaxPriest/deel_frontend_test'],
  ['github.com', '/thatdevguy-clee/notion-take-home-test'],
  ['github.com', '/wakqasahmed/tech-test-booking-com'],
  ['github.com', '/xzigraz/storybook'],
  ['github.com', '/yangshun/front-end-interview-handbook'],
  ['github.com', '/zacbe/zalando-code-assessment-2023'],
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

