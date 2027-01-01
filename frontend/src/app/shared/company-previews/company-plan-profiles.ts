import { FRAMEWORK_FAMILY_BY_ID, FrameworkFamily, FrameworkVariant } from '../framework-families';

/**
 * Company facts the plan needs beyond the rounds: the framework its tasks follow, because the form does not
 * ask for one, and the other names people search for. No public page imports this file.
 */
export type CompanyPlanFramework = 'react' | 'angular' | 'vue' | 'javascript';

export type CompanyPlanProfile = {
  readonly framework: CompanyPlanFramework;
  /** Accounts disagree, so the framework is the best reading of them rather than a plain fact. */
  readonly mixed?: true;
  /** Why this framework, from the process table, the reports and the authored guide. */
  readonly evidence: string;
  /** Other names a company search should match. */
  readonly aliases?: readonly string[];
};

export const COMPANY_PLAN_PROFILES: Readonly<Record<string, CompanyPlanProfile>> = {
  agoda: {
    framework: 'react',
    evidence: "Agoda's interview page describes TypeScript with React and Redux, and one take-home was a React and TypeScript dashboard.",
  },
  airbnb: {
    framework: 'react',
    evidence: 'Accounts build UI in React or with the DOM, and React is the only framework they name.',
  },
  airwallex: {
    framework: 'react',
    evidence: 'Every frontend posting and every frontend account that names a framework names React; one billing posting also asks for Vue or Angular.',
  },
  amazon: {
    framework: 'javascript',
    mixed: true,
    aliases: ['AWS'],
    evidence: 'The official assessment is in JavaScript and the table names no framework. Reported UI widgets are tagged in React, Angular and Vue only because the catalog has all three.',
  },
  'american-express': {
    framework: 'react',
    aliases: ['Amex', 'AmEx', 'American Express Company'],
    evidence: 'React is the only frontend framework in the table and in the reported questions. Java can come up in the same interview.',
  },
  anduril: {
    framework: 'react',
    evidence: 'A React file explorer in two accounts, and onsites usually have one round in React.',
  },
  apple: {
    framework: 'react',
    mixed: true,
    evidence: 'Screens and loops name React, JavaScript and TypeScript, and one reported autocomplete allowed Vue or React.',
  },
  atlassian: {
    framework: 'react',
    mixed: true,
    evidence: 'Candidates built their small apps in React, and the Karat screen had a list without a framework.',
  },
  autodesk: {
    framework: 'react',
    evidence: 'Every build in the accounts that names a framework is in React, and no account has a question on Angular.',
  },
  binance: {
    framework: 'react',
    mixed: true,
    aliases: ['幣安', '币安'],
    evidence: 'Every round-by-round frontend account names React; a 2026 frontend posting asks for React and Vue, and two accounts were asked Vue questions.',
  },
  bloomberg: {
    framework: 'react',
    aliases: ['Bloomberg LP', 'Bloomberg L.P.'],
    evidence: 'The frontend builds that name a framework, from 2020 to 2025, name React; a 2026 recruiter said they prefer JavaScript in coding rounds.',
  },
  coinbase: {
    framework: 'react',
    aliases: ['Coinbase Global'],
    evidence: 'Every frontend account from 2024 to 2026 that names a framework names React; one 2026 CodeSignal starter used React with TypeScript.',
  },
  'booking-com': {
    framework: 'react',
    evidence: 'The assessment includes a React component and coding rounds use plain JavaScript or React.',
  },
  bytedance: {
    framework: 'react',
    aliases: ['TikTok'],
    evidence: 'Frontend rounds name a React component and React fundamentals.',
  },
  'capital-one': {
    framework: 'react',
    mixed: true,
    evidence: "The technical hour was a React project, an Angular form or the candidate's framework, and one posting names Angular.",
  },
  cisco: {
    framework: 'react',
    mixed: true,
    aliases: ['Cisco Systems', 'Meraki', 'ThousandEyes', 'Cisco Meraki'],
    evidence: 'Five of the six apps in the online tests were in React, and the sixth was in Angular or React. Two page builds, in 2023 and 2026, were in Angular.',
  },
  cloudflare: {
    framework: 'react',
    evidence: 'The open frontend posting says the team primarily uses TypeScript and React, one 2025 account debugged a React app and typed JSON in TypeScript, and a 2025 app round used a React and TypeScript repository.',
  },
  crowdstrike: {
    framework: 'javascript',
    mixed: true,
    evidence: 'One take-home allowed any language or framework, and no account names a framework round. October 2026 postings name Ember and React.',
  },
  datadog: {
    framework: 'react',
    evidence: 'One full round is React live coding.',
  },
  'de-shaw': {
    framework: 'react',
    mixed: true,
    aliases: ['DE Shaw', 'D E Shaw', 'D.E. Shaw'],
    evidence: 'Every build that names a framework is in React. Two candidates also had to compare React with Angular.',
  },
  deel: {
    framework: 'react',
    aliases: ['Deel Inc'],
    evidence: 'Every account that names a framework names React, and the take-home brief asks for React with TypeScript.',
  },
  disney: {
    framework: 'react',
    mixed: true,
    aliases: ['Walt Disney', 'Disney+', 'Disney Streaming', 'Hulu', 'ESPN'],
    evidence: 'Frontend accounts and the current frontend postings name React, while some teams post Angular or Vue roles and each team runs its own loop.',
  },
  doordash: {
    framework: 'react',
    aliases: ['Door Dash'],
    evidence: 'The official web screen opens a React sandbox by default, and the frontend accounts that name a framework use React; other frameworks are allowed on request.',
  },
  elevenlabs: {
    framework: 'react',
    evidence: 'Accounts mention React bug fixes, a React knowledge check and a React take-home. The senior account names no stack.',
  },
  epam: {
    framework: 'react',
    mixed: true,
    aliases: ['EPAM Systems', 'EPAM Anywhere', 'EPAM Campus'],
    evidence: 'Most tasks and questions on a framework are about React. Two candidates had Angular, and a third applied for an Angular job and got React questions.',
  },
  expedia: {
    framework: 'react',
    aliases: ['Expedia Group', 'Vrbo', 'Hotels.com'],
    evidence: 'Every frontend account that names a framework names React, from the React coding round to the four interviews of the final round.',
  },
  gitlab: {
    framework: 'vue',
    evidence: 'Merge request rounds name Vue, HTML and CSS.',
  },
  'goldman-sachs': {
    framework: 'react',
    aliases: ['Goldman', 'GS'],
    evidence: 'React is the only framework in the frontend and full-stack accounts of the table, and the London posting of December 2026 asks for it.',
  },
  google: {
    framework: 'javascript',
    evidence: 'Screens are JavaScript or algorithm coding, and the table names no framework.',
  },
  ibm: {
    framework: 'react',
    mixed: true,
    aliases: ['International Business Machines', 'IBM Consulting', 'IBM Software'],
    evidence: 'Seven of the nine framework interviews since 2022 were about React, one was about Angular, and in Milan it could be either.',
  },
  intuit: {
    framework: 'react',
    evidence: 'Technical rounds name React and React internals, and the reported framework tasks are React.',
  },
  jpmorgan: {
    framework: 'react',
    aliases: ['JP Morgan'],
    evidence: 'Technical conversations and live coding name React.',
  },
  meta: {
    framework: 'javascript',
    aliases: ['Facebook', 'Instagram'],
    evidence: 'Every public account describes plain JavaScript rather than framework tasks.',
  },
  microsoft: {
    framework: 'react',
    evidence: 'React components in 2024 to 2025 accounts, plain JavaScript only in 2020 to 2021.',
  },
  'morgan-stanley': {
    framework: 'angular',
    mixed: true,
    evidence: 'The accounts name Angular for some teams and React for others, so ask which one your team uses.',
  },
  netflix: {
    framework: 'javascript',
    mixed: true,
    evidence: 'The one detailed screen is plain JavaScript and the table names no framework. One 2024 report and the guide prompts use React.',
  },
  notion: {
    framework: 'react',
    evidence: "Notion's Front End guide says its frontend coding interviews are designed for React on CodeSignal, and its frontend postings ask for React and TypeScript.",
  },
  okta: {
    framework: 'react',
    aliases: ['Auth0', 'Okta Customer Identity Cloud'],
    evidence: 'React is the only frontend framework that the accounts name: the board, the toast, the list and the form builder were builds in React.',
  },
  openai: {
    framework: 'react',
    mixed: true,
    evidence: 'React is the only framework named, in a 2023 exercise and a 2024 streaming UI report. Other accounts name JavaScript without a framework.',
  },
  oracle: {
    framework: 'react',
    evidence: 'The newest frontend accounts ask about React hooks and rendering. Some also ask for a comparison with Angular.',
  },
  'palo-alto-networks': {
    framework: 'react',
    mixed: true,
    evidence: 'The builds of the senior jobs are in React. A web developer in Israel had questions on Angular in 2025.',
  },
  postman: {
    framework: 'react',
    evidence: 'Every account that names a framework names React, and so do the open jobs that we saw in a search.',
  },
  revolut: {
    framework: 'react',
    evidence: 'An hour of React and TypeScript live coding.',
  },
  rippling: {
    framework: 'react',
    evidence: "Rippling's engineering blog says React is behind almost all of its user interfaces (2024), and the frontend builds reported in 2024 and 2025 are React.",
  },
  salesforce: {
    framework: 'react',
    mixed: true,
    evidence: 'Candidates were asked about React, and they built small things in plain JavaScript, HTML and CSS.',
  },
  servicenow: {
    framework: 'javascript',
    mixed: true,
    evidence: 'Accounts test JavaScript fundamentals rather than a framework. One machine coding round allowed React, Angular or plain JavaScript.',
  },
  shopee: {
    framework: 'react',
    evidence: 'A React build in the Ho Chi Minh City loop and React internals in the mainland China loop.',
  },
  spotify: {
    framework: 'javascript',
    mixed: true,
    evidence: 'The final web rounds in the accounts are plain HTML, CSS and JavaScript; React came up only as a few questions in two 2020 screens.',
  },
  stripe: {
    framework: 'javascript',
    evidence: 'The table names no framework, and the reported tasks are JavaScript.',
  },
  tesla: {
    framework: 'react',
    mixed: true,
    evidence: 'Most rounds name React, and one final loop was Angular.',
  },
  uber: {
    framework: 'javascript',
    mixed: true,
    evidence: 'The specialization round was plain JavaScript in two accounts. The phone screen sometimes builds a React component.',
  },
  uipath: {
    framework: 'react',
    mixed: true,
    aliases: ['UI Path'],
    evidence: 'Since 2025, five candidates had a task in React and one applied for an Angular job. Two of the search boxes had to be plain JavaScript.',
  },
  verkada: {
    framework: 'react',
    evidence: 'Frontend accounts build in React, and six of the seven web postings name it; two accounts could use a framework of their choice.',
  },
  visa: {
    framework: 'react',
    mixed: true,
    aliases: ['Visa Inc'],
    evidence: 'Every interview account from 2023 on that names a framework names React; one 2024 take-home is in Angular and a 2022 candidate got Angular questions.',
  },
  walmart: {
    framework: 'react',
    mixed: true,
    evidence: 'Most rounds name React. 2026 assessments offer React or Angular, and one reports an Angular task.',
  },
  waymo: {
    framework: 'angular',
    evidence: 'The 2026 frontend account debugged Angular UI code, and a 2023 commenter names Angular and JavaScript.',
  },
  wix: {
    framework: 'react',
    evidence: 'Every account that names a framework names React, and so do the frontend adverts that we saw in a search.',
  },
  xai: {
    framework: 'react',
    aliases: ['x.ai'],
    evidence: 'Postings ask for a small React app in TypeScript.',
  },
  yahoo: {
    framework: 'react',
    mixed: true,
    evidence: 'Two builds are in React, and three accounts since 2023 have a task in plain JavaScript.',
  },
  zalando: {
    framework: 'react',
    evidence: 'The 2024 take-home was a React and Node app.',
  },
  zscaler: {
    framework: 'react',
    evidence: 'Every account that names a framework names React: hooks, effects, Redux, a timer, and code to change.',
  },
};

/**
 * Three-framework tasks missing from the shared map. That map also drives public company counts, the coding
 * list and SEO dates, so what only the plan needs stays here.
 */
export const COMPANY_PLAN_EXTRA_FAMILIES: readonly FrameworkFamily[] = [
  {
    key: 'chessboard-click-highlight',
    members: [
      { tech: 'react', id: 'react-chessboard-click-highlight', kind: 'coding' },
      { tech: 'angular', id: 'angular-chessboard-click-highlight', kind: 'coding' },
      { tech: 'vue', id: 'vue-chessboard-click-highlight', kind: 'coding' },
    ],
  },
];

/** Timed tasks that train the format of a live round, whatever the company. Picked per framework. */
export const COMPANY_PLAN_FORMAT_PRACTICE: Readonly<Record<CompanyPlanFramework, readonly string[]>> = {
  react: ['react-debounced-search', 'react-pagination-table'],
  angular: ['angular-debounced-search', 'angular-pagination-table'],
  vue: ['vue-debounced-search', 'vue-pagination-table'],
  javascript: ['js-throttle', 'js-promise-all'],
};

/**
 * General design cases a senior or staff plan adds to the design round the person faces next, after the company's
 * own cases and up to the level's cap. Offline-first comes first because chat and inbox rounds ask about it.
 */
export const COMPANY_PLAN_DESIGN_PRACTICE: readonly string[] = [
  'offline-email-client',
  'component-design-system-architecture',
  'news-feed-timeline',
  'dashboard-widgets-draggable-resizable',
];

/** Where a plan starts when the company is unlisted, and what fills a preview short of open tasks. */
export const COMPANY_PLAN_STARTERS: readonly string[] = [
  'js-debounce',
  'js-throttle',
  'js-promise-all',
  'js-valid-parentheses',
  'js-retry-with-delay',
  'js-curry-function',
  'js-memoize-function',
  'js-promise-any',
  'js-stream-to-text',
  'js-sleep',
];

/** The guide a round of this kind links to when its process row names none. */
export const COMPANY_PLAN_GUIDES = {
  people: { label: 'Behavioral interview guide', path: '/guides/behavioral' },
  design: { label: 'Frontend system design blueprint', path: '/guides/system-design-blueprint' },
} as const;

const EXTRA_FAMILY_BY_ID = new Map(COMPANY_PLAN_EXTRA_FAMILIES.flatMap((family) => family.members.map((member) => [member.id, family] as const)));

function familyOf(id: string): FrameworkFamily | undefined {
  return FRAMEWORK_FAMILY_BY_ID.get(id) ?? EXTRA_FAMILY_BY_ID.get(id);
}

/** Tasks with one key are the same exercise in different frameworks, so a plan takes one of them. */
export function companyPlanFamilyKey(id: string): string | null {
  return familyOf(id)?.key ?? null;
}

/**
 * The same task in a company's framework, or null when the task has no counterparts. A company with no
 * framework of its own still needs one for UI builds, so it gets React, the largest set of tasks.
 */
export function companyPlanFamilyMember(id: string, framework: CompanyPlanFramework): FrameworkVariant | null {
  const tech = framework === 'javascript' ? 'react' : framework;
  return familyOf(id)?.members.find((member) => member.tech === tech) ?? null;
}
