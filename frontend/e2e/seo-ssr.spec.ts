import { test, expect, Page, APIRequestContext } from '@playwright/test';
import { loadSitemapDateMap, schemaDateMatchesSitemap } from '../scripts/seo-sitemap-date-contract.mjs';
import { parse, serialize, DefaultTreeAdapterMap } from 'parse5';
import { PRIORITY_LINK_SURFACES, priorityLinksFor, type PriorityLinkSurface } from './priority-links';
import { PREP_MENU_ROUTES } from './prep-menu';
import { readFileSync } from 'node:fs';
import { readableVisitorText } from '../scripts/seo-premium-lock-contract.mjs';
import { resolve as resolvePath } from 'node:path';

// Guides whose process lists reported questions take the redesigned layout: no source link above the end of the page,
// the questions in one list with the first open, and no ItemList naming the locked ones.
const QUESTION_LIST_GUIDES: ReadonlySet<string> = new Set(
  Object.keys(JSON.parse(readFileSync(resolvePath(__dirname, '../../cdn/questions/company-question-lists.json'), 'utf8')).companies),
);
// Guides whose process names no source (sourceDisplay: 'year'): rows and rounds show the years their accounts give, and
// no reporter, site or source link reaches the page.
// The year line of each guide's open first row.
const YEAR_ONLY_FIRST_ROW_LINES: Readonly<Record<string, string>> = {
  verkada: 'Reported once, in 2026',
  notion: 'Reported once, in 2023',
  airwallex: 'Reported once, in 2025',
  bloomberg: 'Reported by 3 candidates, in 2020 and 2021',
  rippling: 'Reported once, in 2026',
  doordash: 'Reported once, in 2025',
  coinbase: 'Reported once, in 2025',
  visa: 'Reported by 2 candidates, in 2024 and 2026',
  deel: 'Reported by 12 candidates, in 2022, 2023, 2024 and 2025',
  'goldman-sachs': 'Reported by 15 candidates, in 2020, 2021, 2022, 2024 and 2025',
  expedia: 'Reported once, in 2026',
  'american-express': 'Reported once, in 2025',
  ibm: 'Reported by 4 candidates, in 2024, 2025 and 2026',
  cisco: 'Reported once, in 2024',
  epam: 'Reported by 3 candidates, in 2023, 2025 and 2026',
  okta: 'Reported by 2 candidates, in 2025',
  uipath: 'Reported by 5 candidates, in 2025 and 2026',
  'de-shaw': 'Reported by 2 candidates, in 2024 and 2026',
  zscaler: 'Reported by 2 candidates, in 2023 and 2025',
  wix: 'Reported by 4 candidates, in 2020 and 2024',
  yahoo: 'Reported once, in 2025',
  postman: 'Reported by 7 candidates, in 2021, 2022 and 2025',
  'palo-alto-networks': 'Reported once, in 2024',
  autodesk: 'Reported once, in 2025',
  'morgan-stanley': 'Reported once, in 2025',
  atlassian: 'Reported by 5 candidates, in 2023, 2024 and 2025',
  oracle: 'Reported once, in 2024',
  salesforce: 'Reported by 3 candidates, in 2023 and 2025',
};
const YEAR_ONLY_GUIDES: ReadonlySet<string> = new Set(Object.keys(YEAR_ONLY_FIRST_ROW_LINES));
const SOURCE_SITE_NAMES =
  /FrontendLead|frontendlead\.com|jointaro|\bTaro\b|teamblind|PracHub|prachub|aced\.io|fastprep|Front End Interview Handbook|frontendinterviewhandbook|devtools\.tech|learnersbucket/;

const WEB_HOST = process.env.PLAYWRIGHT_HOST || '127.0.0.1';
const WEB_PORT = process.env.PLAYWRIGHT_PORT || '4200';
const BASE_URL = (process.env.PLAYWRIGHT_BASE_URL || `http://${WEB_HOST}:${WEB_PORT}`).replace(/\/$/, '');
const CANONICAL_BASE = (process.env.PLAYWRIGHT_CANONICAL_BASE || 'https://frontendatlas.com').replace(/\/$/, '');
const SSR_ENABLED = (() => {
  if (process.env.PLAYWRIGHT_SSR === '1') return true;
  try {
    const { hostname } = new URL(BASE_URL);
    return hostname !== 'localhost' && hostname !== '127.0.0.1';
  } catch {
    return false;
  }
})();

const TRIVIA_SCHEMA_HEADLINE_SUFFIX = 'Frontend interview practice question';

const TECH_HUB_CONTEXTUAL_LINKS = ['javascript', 'react', 'angular', 'vue', 'html', 'css', 'html-css']
  .map((tech) => ({ target: `/${tech}/interview-questions`, name: /\S/ }));

const CONTEXTUAL_LINK_CASES = [
  {
    path: '/',
    content: '[data-testid="showcase-focus-section"]',
    links: [{ target: '/interview-questions', name: /\S/ }, ...TECH_HUB_CONTEXTUAL_LINKS],
  },
  {
    path: '/coding',
    content: '[data-testid="coding-tech-question-hubs"]',
    links: TECH_HUB_CONTEXTUAL_LINKS,
  },
  {
    path: '/guides/interview-blueprint/resume',
    content: 'fa-guide-shell .content',
    links: [
      { target: '/tools/cv', name: 'CV Linter' },
      { target: '/guides/behavioral', name: 'behavioral interview preparation guide' },
    ],
  },
  {
    path: '/guides/interview-blueprint/intro',
    content: 'fa-guide-shell .content',
    links: [
      { target: '/tools/cv', name: 'check your frontend resume' },
      { target: '/guides/behavioral', name: 'behavioral interview blueprint' },
      { target: '/interview-questions', name: /\S/ },
      { target: '/javascript/interview-questions', name: /\S/ },
      { target: '/html-css/interview-questions', name: /\S/ },
    ],
  },
  {
    path: '/guides/interview-blueprint/ui-interviews',
    content: 'fa-guide-shell .content',
    links: [
      { target: '/css/interview-questions', name: /\S/ },
      { target: '/html-css/interview-questions', name: /\S/ },
      { target: '/machine-coding', name: /\S/ },
    ],
  },
  {
    path: '/guides/interview-blueprint/quiz',
    content: 'fa-guide-shell .content',
    links: [
      { target: '/html/interview-questions', name: /\S/ },
      { target: '/css/interview-questions', name: /\S/ },
      { target: '/javascript/interview-questions', name: /\S/ },
    ],
  },
  {
    path: '/guides/interview-blueprint',
    content: '.wrap.fa-body',
    links: [
      { target: '/tools/cv', name: 'Review it with the CV Linter' },
      { target: '/guides/behavioral', name: 'Behavioral interview blueprint' },
    ],
  },
  {
    path: '/guides/system-design-blueprint/foundations',
    content: 'fa-guide-shell .content',
    links: [{
      target: '/tradeoffs/sse-vs-websocket-live-dashboard',
      name: 'SSE vs WebSocket for a live dashboard',
    }],
  },
  {
    path: '/guides/system-design-blueprint/state-data',
    content: 'fa-guide-shell .content',
    links: [{
      target: '/tradeoffs/sse-vs-websocket-live-dashboard',
      name: 'SSE vs WebSocket dashboard scenario',
    }],
  },
  {
    path: '/guides/system-design-blueprint',
    content: '[data-testid="system-blueprint-hub"]',
    links: [{
      target: '/tradeoffs/sse-vs-websocket-live-dashboard',
      name: 'SSE vs WebSocket for a live operations dashboard',
    }],
  },
] as const;

const STALE_CLOSURES_PATH = '/react/trivia/react-stale-state-closures';
const STALE_CLOSURES_TITLE = 'React Stale Closures: 6 PRs, Which Fix Is Right?';
const STALE_CLOSURES_H1 = 'React Stale Closure Case Files: Diagnose Six Pull Requests';
const STALE_CLOSURES_DESCRIPTION =
  'Review six React pull requests: four stale closures, one intentional snapshot, and one async race. Predict the failure and reveal the minimal safe diff.';
const STALE_CLOSURES_TRUST_NOTE =
  'These are representative FrontendAtlas code-review scenarios, not real pull requests or leaked interview material.';
const STALE_CLOSURES_DIRECT_ANSWER_HEADING = 'React stale closures: direct answer';
const STALE_CLOSURES_CASE_FILES = [
  { id: 'pr-interval-counter', title: 'Interval counter: update from previous state' },
  { id: 'pr-chat-theme', title: 'Chat connection: read the latest theme without reconnecting' },
  { id: 'pr-escape-listener', title: 'Escape listener: re-synchronize with isDirty' },
  { id: 'pr-debounced-autosave', title: 'Debounced autosave: pass the invocation snapshot' },
  { id: 'pr-export-snapshot', title: 'Export audit: preserve the initiating snapshot' },
  { id: 'pr-search-ordering', title: 'Async search: diagnose a race, not a closure' },
] as const;
const STALE_CLOSURES_SECTION_HEADINGS = [
  'Callback contract',
  'React stale closure case files',
  'Diagnosis table',
  'Production code-review checklist',
  '30-second interview answer',
] as const;
const STALE_CLOSURES_OFFICIAL_SOURCES = [
  'https://react.dev/learn/state-as-a-snapshot',
  'https://react.dev/reference/eslint-plugin-react-hooks/lints/exhaustive-deps',
  'https://react.dev/reference/react/useEffectEvent',
  'https://react.dev/reference/react/useRef',
] as const;

const ASYNC_RACE_PATH = '/javascript/trivia/js-async-race-conditions';
const ASYNC_RACE_TITLE = 'JavaScript Async Race Conditions: Fix Stale UI';
const ASYNC_RACE_H1 = 'Async Race Conditions and Stale UI Updates';
const ASYNC_RACE_DESCRIPTION =
  'Fix the stale UI bug where older async work overwrites newer results; compare AbortController, request-id guards, and takeLatest ownership.';

const EVENT_LOOP_PATH = '/javascript/trivia/js-event-loop';
const EVENT_LOOP_TITLE = 'JavaScript Event Loop Visualizer: Predict Output Order';
const EVENT_LOOP_H1 = 'JavaScript Event Loop Visualizer: Learn by Predicting';
const EVENT_LOOP_DESCRIPTION =
  'Predict the output, then step through JavaScript’s call stack, microtasks, timers, and render opportunity in a 75-second browser event-loop challenge.';

const CSS_STICKY_LAB_PATH = '/css/trivia/css-position-sticky-not-working';
const CSS_STICKY_LAB_TITLE = 'CSS Sticky Not Working? 5 Causes and Fixes';
const CSS_STICKY_LAB_H1 = 'CSS position: sticky not working? Diagnose the root cause';
const CSS_STICKY_LAB_DESCRIPTION =
  'Diagnose CSS position: sticky failures with five broken layouts. Inspect overflow, insets, container height, flex/grid stretch, then test the fix.';

const ANGULAR_CD_VISUALIZER_PATH = '/angular/trivia/angular-change-detection-strategies';
const ANGULAR_CD_VISUALIZER_TITLE = 'Angular Change Detection Visualizer: Eager vs OnPush';
const ANGULAR_CD_VISUALIZER_H1 = 'Angular Change Detection Strategies: Visualize Eager vs OnPush';
const ANGULAR_CD_VISUALIZER_DESCRIPTION =
  'Eager, formerly Default, checks on every pass. OnPush, the Angular 22 default, checks after a new input, event, async pipe, signal, or markForCheck().';
const ANGULAR_CD_SIBLING_PATH = '/angular/trivia/angular-onpush-change-detection-debugging-real-bug';
const RXJS_OVERLAP_PATH = '/angular/trivia/rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use';
const RXJS_OVERLAP_TITLE = 'switchMap vs exhaustMap vs mergeMap vs concatMap: Pick by UI Case';
const RXJS_OVERLAP_H1 = 'switchMap vs mergeMap vs exhaustMap vs concatMap: When Would You Use Each in Angular?';
const RXJS_OVERLAP_DESCRIPTION =
  'Save button, search box, upload queue, polling: a decision table for switchMap, exhaustMap, mergeMap and concatMap, plus the bug each wrong pick causes in Angular.';
const RXJS_OVERLAP_SCENARIO_IDS = [
  'typeahead-search',
  'save-double-click',
  'parallel-loads',
  'wizard-saves',
  'stale-overwrite',
  'dropped-click',
  'cancel-not-server',
] as const;
const RXJS_OVERLAP_SEED_SENTENCES = [
  'switchMap cancels A at 100 ms and the UI gets B at 400 ms.',
  'mergeMap keeps every request and the UI gets A at 300 ms, then B at 400 ms.',
  'concatMap starts B only after the previous request completes, so the UI gets A at 300 ms, then B at 600 ms.',
  'exhaustMap ignores B and the UI gets A at 300 ms.',
] as const;
const ANGULAR_CD_SCENARIO_IDS = [
  'push-mutation',
  'timer-in-service',
  'manual-subscribe',
  'signal-in-onpush',
  'zoneless-timer',
] as const;

const ANGULAR_HTTP_CANCELLATION_LAB_PATH =
  '/angular/trivia/angular-http-what-actually-cancels-request';
const ANGULAR_HTTP_CANCELLATION_LAB_TITLE =
  'Does Angular HttpClient Unsubscribe Cancel Requests?';
const ANGULAR_HTTP_CANCELLATION_LAB_H1 =
  'Angular HttpClient Cancellation: Debug, Test, and Prevent Stale UI';
const ANGULAR_HTTP_CANCELLATION_LAB_DESCRIPTION =
  'Test when unsubscribe cancels Angular HTTP requests, why server work may continue, and how six runnable tests expose stale UI bugs.';
const ANGULAR_HTTP_CANCELLATION_LAB_SCENARIOS = [
  'Manual unsubscribe',
  'switchMap',
  'mergeMap',
  'takeUntilDestroyed',
  'AsyncPipe',
  'shareReplay',
] as const;
const ANGULAR_HTTP_CANCELLATION_LAB_RESOURCES = [
  '/angular/trivia/rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use',
  '/angular/trivia/angular-prevent-memory-leaks-unsubscribe-patterns',
  '/angular/trivia/rxjs-sharereplay-angular-how-it-breaks-your-app',
  '/javascript/coding/js-take-latest',
] as const;
const ANGULAR_HTTP_CANCELLATION_LAB_SOURCES = [
  'https://angular.dev/guide/http/making-requests',
  'https://angular.dev/guide/http/testing',
  'https://angular.dev/api/common/http/testing/TestRequest',
  'https://angular.dev/api/common/http/HttpRequest',
] as const;

const CASES = [
  {
    path: '/coding',
    titleIncludes: 'Frontend Coding Challenges for Interview Practice',
    h1: 'Frontend Coding Challenges',
    detail: false,
    indexable: true,
    listTestIdPrefix: 'question-card-',
    bodyTextIncludes: [
      'JavaScript coding challenges',
      'React UI challenges',
      'Angular challenges',
      'Vue challenges',
      'HTML/CSS implementation exercises',
    ],
  },
  {
    // The Angular autocomplete starter went free with its React and Vue family on 2026-11-05; the tabs switcher
    // keeps the Premium locked-preview coverage.
    path: '/angular/coding/angular-tabs-switcher',
    titleIncludes: 'Angular Tabs Switcher',
    h1: 'Angular Tabs / Multi-View Switcher',
    detail: true,
    premiumPreviewText: 'accessible Angular tab switcher',
  },
  {
    path: '/react/coding/react-autocomplete-search-starter',
    titleIncludes: 'React Autocomplete Interview Question: Debounce \\+ Tests',
    h1: 'Build a React Autocomplete Search Bar',
    detail: true,
    indexable: true,
    bodyTextIncludes: [
      'Frontend machine coding interview question',
      'Controlled query input',
      'Prevent stale slow responses',
      'React debounced search state practice',
    ],
  },
  {
    path: '/react/coding/react-counter',
    titleIncludes: 'React Counter Component with useState',
    h1: 'Build a React Counter Component with useState',
    detail: true,
    indexable: true,
    bodyTextIncludes: [
      'Build a React counter component with the useState hook',
      'React useState',
      'How do you build a counter component in React with useState?',
    ],
  },
  {
    path: '/javascript/trivia/js-compare-two-objects',
    titleIncludes: 'Compare Two Objects in JavaScript: Shallow vs Deep',
    h1: 'How would you compare two objects in JavaScript?',
    detail: true,
    indexable: true,
    bodyTextIncludes: [
      'How to compare two objects in JavaScript',
      'Shallow object comparison in JavaScript',
      'Can you compare JavaScript objects with JSON.stringify?',
      'JavaScript deep-equality challenge',
    ],
  },
  {
    path: '/css/interview-questions',
    titleIncludes: 'CSS Interview Questions: 65 Q&A, Flexbox and Grid',
    h1: 'CSS Interview Questions and Answers',
    indexable: true,
    bodyTextIncludes: [
      'Review 65 CSS interview questions and answers covering cascade, specificity, Flexbox, Grid, responsive CSS, and methodical visual debugging.',
      'What CSS interview rounds test',
    ],
  },
  {
    path: '/html-css/interview-questions',
    titleIncludes: 'HTML and CSS Interview Questions and Answers: 65 Q&A',
    h1: 'HTML and CSS Interview Questions and Answers',
    indexable: true,
    bodyTextIncludes: [
      'Practice HTML and CSS together for frontend UI rounds',
      'HTML structure and CSS layout in UI interview rounds',
      'dedicated CSS interview questions hub',
    ],
  },
  {
    path: '/javascript/trivia/js-event-loop',
    titleIncludes: 'JavaScript Event Loop',
    h1: 'JavaScript Event Loop Visualizer: Learn by Predicting',
    detail: true,
    indexable: true,
    expectNoMonaco: true,
    bodyTextIncludes: [
      'Interview quick answer',
      'Predict the browser event loop',
      'Interview focus',
      'Full interview answer',
    ],
  },
  {
    path: CSS_STICKY_LAB_PATH,
    titleIncludes: 'CSS Sticky Not Working\\? 5 Causes and Fixes',
    h1: 'CSS position: sticky not working? Diagnose the root cause',
    detail: true,
    indexable: true,
    expectNoMonaco: true,
    bodyTextIncludes: [
      'Interactive CSS debugging lab',
      'Missing inset',
      'Unexpected scroll container',
      'No travel room',
      'Flex or grid stretch',
      'Hidden behind another layer',
    ],
    hydratedBodyTextIncludes: [
      'Interactive CSS debugging lab',
      'Missing inset',
      'Wrong scroll owner',
      'No travel room',
      'Grid stretch',
      'Sticks but is covered',
    ],
  },
  {
    path: ANGULAR_CD_VISUALIZER_PATH,
    titleIncludes: 'Angular Change Detection Visualizer: Eager vs OnPush',
    h1: ANGULAR_CD_VISUALIZER_H1,
    detail: true,
    indexable: true,
    expectNoMonaco: true,
    bodyTextIncludes: [
      'Direct answer',
      'Interactive Angular change detection lab',
      'Trace which components Angular checks after each trigger',
      'Array push with an OnPush list',
      'Zoneless timer',
      'Interview focus',
      'Trigger rules, zoneless migration, and DevTools proof',
    ],
    hydratedBodyTextIncludes: [
      'Direct answer',
      'Interactive Angular change detection lab',
      'Signal inside OnPush',
      'Zoneless timer',
      'Interview focus',
      'Trigger rules, zoneless migration, and DevTools proof',
    ],
  },
  {
    path: RXJS_OVERLAP_PATH,
    titleIncludes: 'switchMap vs exhaustMap vs mergeMap vs concatMap: Pick by UI Case',
    h1: RXJS_OVERLAP_H1,
    detail: true,
    indexable: true,
    expectNoMonaco: true,
    bodyTextIncludes: [
      'Direct answer',
      'Interactive RxJS overlap playground',
      'Run the same trigger stream through',
      'Bug: stale response wins',
      'Interview focus',
      'Operator policies, timelines, and senior pitfalls',
    ],
  },
  {
    path: '/react/trivia/react-render-nothing-return-value',
    titleIncludes: 'React Return null vs undefined: React 18\\+ Explained',
    h1: 'Can React Components Return undefined? React 18 vs null',
    detail: true,
    indexable: true,
    bodyTextIncludes: [
      'Quick answer',
      'React 18\\+ permits undefined component returns',
      'React 17 and earlier',
      'return null',
    ],
  },
  {
    path: STALE_CLOSURES_PATH,
    titleIncludes: STALE_CLOSURES_TITLE,
    h1: STALE_CLOSURES_H1,
    detail: true,
    indexable: true,
    singleHydratedH1: true,
    bodyTextIncludes: [
      'Direct answer',
      'Interview focus',
      'Interview answer drill',
      'Callback contract',
      'React stale closure case files',
      'Diagnosis table',
      'Production code-review checklist',
      '30-second interview answer',
    ],
  },
  {
    path: ANGULAR_HTTP_CANCELLATION_LAB_PATH,
    titleIncludes: ANGULAR_HTTP_CANCELLATION_LAB_TITLE,
    h1: ANGULAR_HTTP_CANCELLATION_LAB_H1,
    detail: true,
    indexable: true,
    singleHydratedH1: true,
    bodyTextIncludes: [
      '15-second answer',
      'Interview focus',
      'Interview answer drill',
      'Cancellation behavior model',
      'Browser DevTools',
      'HttpTestingController',
    ],
  },
  {
    path: '/guides/system-design-blueprint/radio-framework',
    titleIncludes: 'radio framework: 45-minute frontend system design template',
    h1: 'RADIO Framework: Frontend System Design Interview Template',
    detail: true,
    indexable: true,
    singleHydratedH1: true,
  },
  {
    path: '/system-design/offline-email-client',
    titleIncludes: 'Gmail Frontend System Design: Offline Email Client',
    h1: 'Gmail-Style Offline Email Client Frontend System Design',
    detail: true,
    indexable: true,
    singleHydratedH1: true,
    bodyTextIncludes: [
      'incremental mailbox sync',
      'Worked example: the send succeeds and the response disappears',
      'Design review checkpoint',
    ],
  },
];

const GSC_OPPORTUNITY_PATHS = new Set([
  '/javascript/trivia/js-compare-two-objects',
  '/react/coding/react-counter',
  '/css/interview-questions',
  '/html-css/interview-questions',
]);
const GSC_OPPORTUNITY_CASES = CASES.filter((entry) => GSC_OPPORTUNITY_PATHS.has(entry.path));

const DETAIL_CTA_OWNERSHIP_CASES = [
  {
    path: '/css/coding/css-selectors-text-basics',
    prepTestId: 'coding-prep-entry',
    h1: 'Selectors & Text: Hero Title + Lead + Emphasis (Interview Warm-up)',
    techHub: '/css/interview-questions',
    keepsCombinedHub: false,
  },
  {
    path: '/css/trivia/css-box-model',
    prepTestId: 'trivia-prep-entry',
    h1: 'What does box-sizing: border-box do? The CSS box model, explained',
    techHub: '/css/interview-questions',
    keepsCombinedHub: false,
  },
  {
    path: '/html/coding/html-basic-structure',
    prepTestId: 'coding-prep-entry',
    h1: 'Warm-Up: Basic Structure',
    techHub: '/html/interview-questions',
    keepsCombinedHub: true,
  },
  {
    path: '/html/trivia/html-dom',
    prepTestId: 'trivia-prep-entry',
    h1: 'What is the DOM?',
    techHub: '/html/interview-questions',
    keepsCombinedHub: true,
  },
] as const;

const RAW_HTML_CASES: Array<{
  path: string;
  access: 'free' | 'premium';
  /** Premium pages are noindex,follow unless their technology is open to search (JavaScript coding since 2026-12-11). */
  robots?: string;
  titleText: string;
  includeText: string[];
  excludeText?: string[];
}> = [
  {
    path: '/angular/coding/angular-counter-starter',
    access: 'free',
    titleText: 'Counter (Standalone Component)',
    includeText: ['Implement a standalone counter', 'Guard the decrement at zero'],
  },
  {
    path: '/css/coding/css-selectors-text-basics',
    access: 'free',
    titleText: 'Selectors & Text',
    includeText: ['Style a small hero header', 'selector targeting'],
  },
  {
    path: '/angular/coding/angular-contact-form-starter',
    access: 'premium',
    titleText: 'Contact Form (Standalone Component + HTTP)',
    // The coding lock page v2: the task card and its CTA, not the shared locked preview.
    includeText: ['Premium', 'What Premium opens on this task', 'Unlock with Premium'],
    excludeText: ['This exercise combines a standalone component', 'reactive forms, and HttpClient'],
  },
  {
    path: '/angular/coding/angular-image-slider-starter',
    access: 'premium',
    titleText: 'Image Slider (Standalone Component)',
    includeText: ['Premium', 'What Premium opens on this task', 'Unlock with Premium'],
    excludeText: ['Model the slider as a small view model', 'readonly `slides`'],
  },
  {
    // A JavaScript Premium coding page is open to search: the lock page shows the task's shape (summary, company
    // strip, Premium card) and the solution never reaches the HTML.
    path: '/javascript/coding/js-throttle',
    access: 'premium',
    robots: 'index,follow',
    titleText: 'Throttle Function',
    includeText: ['Premium', 'What Premium opens on this task', 'Reported in interviews at Google', 'Unlock with Premium'],
    excludeText: ['if (now - lastTime >= interval)', 'export default function throttle(fn, interval)'],
  },
  {
    path: '/system-design/infinite-scroll-list',
    access: 'free',
    titleText: 'Infinite Scroll System Design: Frontend Interview Answer',
    includeText: ['cursor pagination', 'virtualization'],
  },
  {
    path: '/system-design/ai-agent-run-inspector',
    access: 'free',
    titleText: 'AI Agent Run Inspector Frontend System Design',
    includeText: ['nested agent turns', 'Worked example: follow one run through the reducer', 'Interview answer checkpoint'],
  },
  {
    path: '/system-design/offline-email-client',
    access: 'free',
    titleText: 'Gmail-Style Offline Email Client Frontend System Design',
    includeText: [
      'incremental mailbox sync',
      'Worked example: the send succeeds and the response disappears',
      'Design review checkpoint',
    ],
  },
  {
    path: '/system-design/endless-short-video-feed',
    access: 'premium',
    titleText: 'Endless Short-Video Feed',
    includeText: ['Premium', 'View pricing'],
    excludeText: ['Use RADIO', 'Time-to-first-frame <= 1.0s', 'Queue the next 1-3 videos'],
  },
  {
    path: '/incidents/search-typing-lag',
    access: 'free',
    titleText: 'Search box typing lag under product-card load',
    includeText: ['Begin simulator', 'Typing gets laggy'],
  },
  {
    path: '/incidents/websocket-memory-leak',
    access: 'premium',
    titleText: 'Realtime feed leaks sockets and listeners',
    includeText: ['Premium', 'View pricing'],
    excludeText: ['Effect excerpt', 'Correct. The main problem', 'useEffect(() =>'],
  },
  {
    path: '/tradeoffs/object-vs-map-keyed-collections',
    access: 'free',
    titleText: 'Object vs Map for keyed JavaScript collections',
    includeText: [
      'Reveal analysis',
      'A dashboard keeps adding',
      'Decision matrix',
      'Side-by-side comparison',
      'Interviewer pushback you should be ready for',
      'One clean answer framework',
    ],
  },
  {
    path: '/tradeoffs/context-vs-zustand-vs-redux',
    access: 'free',
    titleText: 'Context vs Zustand vs Redux for a growing React dashboard',
    includeText: [
      'A strong answer here would lean Redux Toolkit',
      'Decision matrix',
      'Side-by-side comparison',
      'Answers that sound weak',
    ],
  },
  {
    path: '/tradeoffs/localstorage-vs-sessionstorage-browser-persistence',
    access: 'premium',
    titleText: 'localStorage vs sessionStorage for browser persistence',
    includeText: ['Premium', 'View pricing'],
    excludeText: ['A strong answer here would separate durable preferences', 'Decision matrix', 'I would use localStorage because it persists more'],
  },
];

const HOME_TITLE = 'Frontend Interview Prep: Questions, Coding & System Design';

const GOOGLE_PREVIEW_PATH = '/companies/google/preview';
const GOOGLE_PREVIEW_TITLE = 'Google Frontend Interview Questions: 65 Reported + Prep Guide';
const GOOGLE_PREVIEW_DESCRIPTION =
  'Google frontend interview: the screens, the loop and the Googleyness round explained, with 65 reported questions and the behavioural questions asked.';
const GOOGLE_PREVIEW_H1 = 'Google Frontend Interview Questions';
// The free practice list; the reported-question list replaced the prompt cards and their ItemList.
const GOOGLE_PREVIEW_RESOURCES = [
  '/javascript/coding/js-get-by-path-1',
  '/javascript/coding/js-build-tree-from-flat-list',
  '/html/trivia/html-dom-tree-structure',
  '/javascript/trivia/js-event-delegation',
  '/javascript/trivia/js-compare-two-objects',
] as const;
const GOOGLE_PREVIEW_INBOUND_PAGES = [
  { path: '/companies', anchor: 'Google frontend interview questions' },
  { path: '/interview-questions', anchor: 'Google company preparation guide' },
  { path: '/guides/framework-prep', anchor: 'framework-neutral Google frontend prep' },
  { path: '/tracks', anchor: 'Google-focused frontend practice' },
] as const;

const NETFLIX_PREVIEW_PATH = '/companies/netflix/preview';
const NETFLIX_PREVIEW_TITLE = 'Netflix Frontend and UI Engineer Interview Questions: 24 Reported';
const NETFLIX_PREVIEW_DESCRIPTION =
  'Netflix frontend and UI interview: recruiter and manager calls, a live screen or a take-home, the onsite, and 24 questions candidates reported.';
const NETFLIX_PREVIEW_H1 = 'Netflix Frontend Interview Questions';
// The free practice list; the reported-question list replaced the prompt cards and their ItemList.
const NETFLIX_PREVIEW_RESOURCES = [
  '/javascript/coding/js-debounce',
  '/javascript/trivia/debounce-vs-throttle-search-input',
  '/javascript/coding/js-take-latest',
  '/javascript/trivia/js-closures',
  '/guides/behavioral/stories',
] as const;
const NETFLIX_PREVIEW_INBOUND_PAGES = [
  { path: '/', anchor: 'View Netflix preview' },
  { path: '/companies', anchor: 'Netflix frontend interview questions' },
  { path: '/companies/google/preview', anchor: 'Netflix frontend interview questions' },
  // /system-design stopped linking to the Netflix preview in the V2.1 calibration (17c349f1).
] as const;

// Catalog-driven company previews with an editorial notes entry (COMPANY_EDITORIAL_NOTES): the notes
// wrap the unchanged counts, process table, question list and official pages.
const EDITORIAL_NOTE_CASES = [
  {
    label: 'Walmart',
    path: '/companies/walmart/preview',
    title: 'Walmart Frontend Interview: 2026 Assessment and Karat Screen',
    h1: 'Walmart Frontend Interview Questions and Process',
    headings: [
      'Three loop shapes, by role and region',
      'Walmart Frontend Engineering Assessment and Karat interview: how each one runs',
      'Rehearse the reported rounds in order',
      'Common questions about Walmart frontend interviews',
    ],
    // Raw-HTML markers in document order.
    markers: [
      'data-testid="company-editorial-intro"',
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/javascript/coding/js-valid-parentheses',
  },
  {
    label: 'ByteDance and TikTok',
    path: '/companies/bytedance/preview',
    title: 'ByteDance and TikTok Frontend Interview Process and Prep',
    h1: 'ByteDance and TikTok Frontend Interview Questions',
    headings: [
      'Two technical rounds and a hiring manager round, by region',
      'Build and run a component first, then the design round',
      'Common questions about ByteDance and TikTok frontend interviews',
    ],
    markers: [
      'data-testid="company-editorial-intro"',
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/react/coding/react-vanilla-dropdown-port',
  },
  {
    label: 'Microsoft',
    path: '/companies/microsoft/preview',
    title: 'Microsoft Frontend Interview Process and Practice Guide',
    h1: 'Microsoft Frontend Interview Questions and Process',
    headings: [
      'From a single interview to six rounds',
      'Start with the calendar, then the concept rounds',
      'Common questions about Microsoft frontend interviews',
    ],
    markers: [
      'data-testid="company-editorial-intro"',
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/javascript/trivia/js-promises-async-await',
  },
  {
    label: 'Tesla',
    path: '/companies/tesla/preview',
    title: 'Tesla Frontend Interview Process and Practice Questions',
    h1: 'Tesla Frontend Interview Questions and Process',
    headings: [
      'Assessment, screen, then a three or four round onsite',
      'Start with the search bar, then the onsite rounds',
      'Common questions about Tesla frontend interviews',
    ],
    markers: [
      'data-testid="company-editorial-intro"',
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/react/coding/react-autocomplete-search-starter',
  },
  {
    label: 'Booking.com',
    path: '/companies/booking-com/preview',
    title: 'Booking.com Frontend Interview Process and Fit Interview',
    h1: 'Booking.com Frontend Interview Questions and Process',
    headings: [
      'HackerRank test, recruiter call, coding rounds, fit interview',
      'The Booking.com fit interview: who runs it and where it falls',
      'Rehearse the autocomplete round first',
      'Common questions about Booking.com frontend interviews',
    ],
    markers: [
      'data-testid="company-editorial-intro"',
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/react/coding/react-autocomplete-search-starter',
  },
  {
    label: 'Zalando',
    path: '/companies/zalando/preview',
    title: 'Zalando Frontend Interview Process and Practice',
    h1: 'Zalando Frontend Interview Questions and Process',
    headings: [
      'A take-home, a hiring manager call and a final day',
      'Rehearse the take-home, then the fundamentals hour',
      'Common questions about Zalando frontend interviews',
    ],
    markers: [
      'data-testid="company-editorial-intro"',
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/react/coding/react-autocomplete-search-starter',
  },
  {
    label: 'Stripe',
    path: '/companies/stripe/preview',
    title: 'Stripe Frontend Engineer Interview: Process and Questions',
    h1: 'Stripe Frontend Engineer Interview Questions and Process',
    headings: [
      'The Stripe interview process: a coding screen, then four or five onsite rounds',
      'Start with the bug squash',
      'Common questions about Stripe frontend interviews',
    ],
    markers: [
      'data-testid="company-editorial-intro"',
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/javascript/debug/js-debug-off-by-one',
  },
  {
    label: 'Uber',
    path: '/companies/uber/preview',
    title: 'Uber Frontend Interview Process and Practice Questions',
    h1: 'Uber Frontend Interview Questions and Process',
    headings: [
      'The official loop and what candidates met',
      'Rehearse the screen, then the specialization round',
      'Common questions about Uber frontend interviews',
    ],
    markers: [
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/react/coding/react-fetch-list-states',
  },
  {
    label: 'Apple',
    path: '/companies/apple/preview',
    title: 'Apple Frontend Interview Process and Practice Questions',
    h1: 'Apple Frontend Interview Questions and Process',
    headings: [
      'A screen, then a team loop of four to seven rounds in most accounts',
      'Rehearse the screen, then the coding loop',
      'Common questions about Apple frontend interviews',
    ],
    markers: [
      'data-testid="company-editorial-intro"',
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/javascript/coding/js-build-tree-from-flat-list',
  },
  {
    label: 'Airbnb',
    path: '/companies/airbnb/preview',
    title: 'Airbnb Frontend Interview Questions and Process',
    h1: 'Airbnb Frontend Interview Questions and Process',
    headings: [
      'What changes from one loop to the next',
      'The Airbnb UI coding round: what candidates built and how it went',
      'Common questions about Airbnb frontend interviews',
    ],
    markers: [
      'data-testid="company-reports-describe"',
      'data-testid="company-interview-process"',
      'data-testid="company-prep-steps"',
      'data-testid="company-editorial-faqs"',
      'class="cta-stack"',
    ],
    practicePath: '/react/coding/react-autocomplete-search-starter',
  },
] as const;

const AUTHORED_GUIDE_CASES = [
  {
    label: 'Waymo',
    path: '/companies/waymo/preview',
    title: 'Waymo Frontend Interview Questions: 9 Reported + Prep Guide',
    description:
      'Prepare for a Waymo frontend interview with 9 reported questions from 2023 to 2026: the tree filter screen, Angular debugging and a four-round onsite.',
    h1: 'Waymo Frontend Interview Questions',
    kicker: 'Public Waymo prep guide',
    headings: [
      'Prepare for product judgment, not Waymo trivia',
      'What these Waymo accounts show, and what they leave to the recruiter',
      'questions candidates reported',
      'Scope the tree filter before writing the first line',
      'A 7-day Waymo frontend interview preparation plan',
      'Common Waymo frontend interview preparation questions',
      'Build the underlying skills with free practice',
      'Sources (',
    ],
    trustFragment: 'not leaked, confirmed or official Waymo questions',
    resources: [
      '/javascript/coding/js-filter-tree-render-indented',
      '/javascript/coding/js-take-latest',
      '/angular/trivia/angular-http-what-actually-cancels-request',
      '/angular/trivia/angular-onpush-change-detection-debugging-real-bug',
    ],
    reportUrl:
      'https://prachub.com/interview-experiences/waymo-senior-frontend-engineer-interview-experience-rejected-30-minutes-after-pushing-on-the-process',
  },
  {
    label: 'ElevenLabs',
    path: '/companies/elevenlabs/preview',
    title: 'ElevenLabs Frontend Interview Questions and Coding Assessment Guide',
    description:
      'ElevenLabs frontend interview: the coding assessment (a timed test, sometimes on CoderPad, or a take-home), the live technical round and 14 reported questions.',
    h1: 'ElevenLabs Frontend Interview Questions',
    kicker: 'Public ElevenLabs prep guide',
    headings: [
      'Study in the order the loop runs: the assessment, the live round, then product',
      'What the accounts settle, what they leave open, and what to ask',
      'ElevenLabs coding assessment and live technical round: how each one runs',
      'questions candidates reported',
      'Rehearse the timed assessment on one clock',
      'A 7-day ElevenLabs frontend interview preparation plan',
      'Common ElevenLabs frontend interview preparation questions',
      'Free tasks for skills near the ElevenLabs rounds',
      'Sources (',
    ],
    trustFragment: 'not leaked, confirmed or official ElevenLabs questions',
    resources: [
      '/javascript/coding/js-stream-to-text',
      '/javascript/coding/js-poll-until',
      '/javascript/debug/js-debug-async-race',
      '/javascript/debug/js-debug-stale-closure-autosave',
      '/react/coding/react-autocomplete-search-starter',
      '/javascript/trivia/ai-streaming-data-handling',
      '/system-design/ai-chat-textarea-design',
    ],
    reportUrl: 'https://www.aced.io/guides/elevenlabs-software-engineer-interview/questions',
  },
  {
    label: 'Datadog',
    path: '/companies/datadog/preview',
    title: 'Datadog Frontend Interview Questions: 25 Reported + Prep Guide',
    description:
      'Datadog frontend interview: the CoderPad algorithm screen, React live coding, the take-home, frontend system design on Excalidraw and 25 reported questions.',
    h1: 'Datadog Frontend Interview Questions',
    kicker: 'Public Datadog prep guide',
    headings: [
      'Datadog asks about its own product: monitors and alerts in three kinds of round',
      'What Datadog frontend loops reward: tables of moving data, and algorithms done cleanly',
      'Who wrote these Datadog accounts, and what they leave out',
      'questions candidates reported',
      'Scope the sortable real-time table before writing the first line',
      'A 7-day Datadog frontend interview preparation plan',
      'Common Datadog frontend interview preparation questions',
      'Free practice for the Datadog rounds',
      'Sources (',
    ],
    trustFragment: 'most of them anonymous reviews re-posted on Taro',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/react/trivia/react-keys-in-lists',
      '/react/trivia/react-derived-state-anti-pattern',
      '/guides/interview-blueprint/dsa-for-fe',
      '/guides/system-design-blueprint/performance',
      '/guides/behavioral/stories',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/datadog/experiences/senior-frontend-developer-valbonne-october-1-2024-accepted-offer-positive-47d59048/',
  },
  {
    label: 'Intuit',
    path: '/companies/intuit/preview',
    title: 'Intuit Frontend Interview Questions and Craft Demo Guide',
    description:
      'Intuit frontend interview: the Craft Demo explained (the brief, the length, what the panel grades), the AI round, and 46 reported questions from public reports.',
    h1: 'Intuit Frontend Interview Questions',
    kicker: 'Public Intuit prep guide',
    headings: [
      'What Intuit panels push on',
      'Where these accounts come from, and what to settle with the recruiter',
      'Intuit Craft Demo for frontend candidates: how the build and the panel run',
      'questions candidates reported',
      'Scope the craft demo app before the panel joins',
      'A 7-day Intuit frontend interview preparation plan',
      'Common Intuit frontend interview preparation questions',
      'Build the underlying skills with free practice',
      'Sources (',
    ],
    trustFragment: 'None is an official or leaked Intuit question',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/guides/interview-blueprint/dsa-for-fe',
      '/javascript/trivia/js-xss-dom-sinks',
      '/react/trivia/react-usememo-vs-usecallback',
    ],
    reportUrl:
      'https://leetcode.com/discuss/post/7320927/',
  },
  {
    label: 'ServiceNow',
    path: '/companies/servicenow/preview',
    title: 'ServiceNow Frontend Interview Questions: 39 Reported + Prep Guide',
    description:
      'ServiceNow frontend interview: the screening call, JavaScript and algorithm rounds, a design or machine-coding round, the hiring manager and 39 reported questions.',
    h1: 'ServiceNow Frontend Interview Questions',
    kicker: 'Public ServiceNow prep guide',
    headings: [
      'What the ServiceNow rounds test: the language itself, then problems against a clock',
      'questions candidates reported',
      'Four decisions before your map polyfill runs',
      'A 7-day ServiceNow frontend interview preparation plan',
      'Common ServiceNow frontend interview preparation questions',
      'Free drills for a JavaScript-first loop',
      'Sources (',
    ],
    trustFragment: 'Candidates posted these accounts on LeetCode Discuss',
    resources: [
      '/javascript/coding/js-array-foreach',
      '/javascript/trivia/js-this-keyword',
    ],
    reportUrl:
      'https://medium.com/@karunakumari000532/my-servicenow-software-engineer-ui-interview-experience-2025-23f315b960dc',
  },
  {
    label: 'Amazon',
    path: '/companies/amazon/preview',
    title: 'Amazon Front End Developer Interview Questions: 84 Reported + Guide',
    description:
      'Amazon front end engineer interview: the assessment, phone screen and loop explained, 84 reported questions and the Leadership Principles questions asked.',
    h1: 'Amazon Front End Developer Interview Questions',
    kicker: 'Public Amazon prep guide',
    headings: [
      'What Amazon front end loops reward: a working widget early, and a story for every principle',
      'What Amazon\'s page fixes, what candidates add, and what stays unknown',
      'Amazon Leadership Principles questions for front end engineers: what was asked',
      'questions candidates reported',
      'Scope a coding-round component before writing the first line',
      'A 7-day Amazon frontend interview preparation plan',
      'Common Amazon frontend interview preparation questions',
      'Free practice for the skills Amazon\'s rounds draw on',
      'Sources (',
    ],
    trustFragment: 'own posts on LeetCode Discuss, Blind, Medium and a forum between 2019 and 2026',
    resources: [
      '/react/coding/react-autocomplete-search-starter',
      '/system-design/infinite-scroll-list',
      '/javascript/coding/js-build-tree-from-flat-list',
      '/react/coding/react-todo-list',
      '/javascript/coding/js-sleep',
      '/guides/behavioral/stories',
    ],
    reportUrl: 'https://leetcode.com/discuss/post/546992/',
  },
  {
    label: 'Meta',
    path: '/companies/meta/preview',
    title: 'Meta Frontend Interview Questions: 72 Reported + Prep Guide',
    description:
      'Meta front end engineer interview: the recruiter call, the JavaScript screen, the loop\'s coding, design and behavioural rounds, and 72 reported questions.',
    h1: 'Meta Frontend Interview Questions',
    kicker: 'Public Meta prep guide',
    headings: [
      'What Meta front end rounds reward: plain JavaScript and DOM code, written from memory against the clock',
      'questions candidates reported',
      'Settle what map promises before you write it',
      'A 7-day Meta frontend interview preparation plan',
      'Common Meta frontend interview preparation questions',
      'Sources (',
    ],
    trustFragment: 'posted by a Meta candidate',
    resources: [
      '/javascript/coding/js-array-foreach',
      '/javascript/coding/js-debounce',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/meta/experiences/front-end-developer-intern-london-england-december-1-2021-no-offer-positive-4f6ff45b/',
  },
  {
    label: 'Revolut',
    path: '/companies/revolut/preview',
    title: 'Revolut Frontend Interview Questions and Bar Raiser Guide',
    description:
      'Revolut frontend interview: the HackerRank test, an hour of TypeScript and React live coding, design, team fit, the Bar Raiser and 22 reported questions.',
    h1: 'Revolut Frontend Interview Questions',
    kicker: 'Public Revolut prep guide',
    headings: [
      'What Revolut frontend loops test: request state in TypeScript, then algorithms against a clock',
      'Short anonymous reviews: what they show about Revolut, and what to confirm',
      'Revolut Bar Raiser interview for frontend engineers: what it is and how to prepare',
      'questions candidates reported',
      'Scope the one-hour fetch-and-render task before the first line',
      'A 7-day Revolut frontend interview preparation plan',
      'Common Revolut frontend interview preparation questions',
      'Free practice for the Revolut rounds',
      'Sources (',
    ],
    trustFragment: 'anonymous interview review re-posted on Taro',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/javascript/coding/js-valid-parentheses',
      '/guides/interview-blueprint/dsa-for-fe',
      '/system-design/resilient-checkout-payment-flow',
      '/guides/behavioral/stories',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/revolut/experiences/frontend-developer-warsaw-masovia-april-1-2025-no-offer-neutral-71032bb4/',
  },
  {
    label: 'Spotify',
    path: '/companies/spotify/preview',
    title: 'Spotify Frontend Interview Questions: 27 Reported + Prep Guide',
    description:
      'Spotify web engineer interview: the recruiter call, the JavaScript and CSS screen, a framework-free web hour in the final and 27 reported questions.',
    h1: 'Spotify Frontend Interview Questions',
    kicker: 'Public Spotify prep guide',
    headings: [
      'What Spotify web loops test: JavaScript, the DOM and CSS by hand, without a framework',
      'questions candidates reported',
      'Scope the fetch-and-render form before writing any code',
      'A 7-day Spotify frontend interview preparation plan',
      'Common Spotify frontend interview preparation questions',
      'Free practice for the Spotify web rounds',
      'Sources (',
    ],
    trustFragment: 'something a Spotify candidate wrote about their own loop',
    resources: [
      '/javascript/coding/js-take-latest',
      '/javascript/coding/js-fetch-json-timeout',
    ],
    reportUrl:
      'https://www.teamblind.com/post/weak-system-design-interview-for-spotify-chances-of-no-hire-00wjs6rg',
  },
  {
    label: 'xAI',
    path: '/companies/xai/preview',
    title: 'xAI (now SpaceXSI) Frontend Interview Questions and Process Guide',
    description:
      'Prepare for an xAI (SpaceXSI) frontend interview with 8 reported questions and the rounds from public postings and reports: chat UI, TS app, CSS screenshot.',
    h1: 'xAI (now SpaceXSI) Frontend Interview Questions',
    kicker: 'Public xAI prep guide',
    headings: [
      'Prepare for product judgment, not xAI trivia',
      'What closed postings and a few accounts can show, and what to ask your interviewers',
      'questions candidates reported',
      'Scope the chat interface before the first line of the pairing session',
      'A 7-day xAI frontend interview preparation plan',
      'Common xAI frontend interview preparation questions',
      'Build the underlying skills with free practice',
      'Sources (',
    ],
    trustFragment: 'not leaked, confirmed or official xAI questions',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/css/coding/css-grid-card-gallery',
      '/css/coding/css-flexbox-navbar',
      '/javascript/trivia/ai-streaming-data-handling',
      '/javascript/trivia/chat-conversation-state-management',
      '/system-design/ai-chat-textarea-design',
      '/guides/behavioral/stories',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/xai/experiences/frontend-engineer-london-england-august-13-2025-no-offer-positive-45b410e6/',
  },
  {
    label: 'JPMorgan Chase',
    path: '/companies/jpmorgan/preview',
    title: 'JPMorgan Chase Frontend Interview Questions and React Round Guide',
    description:
      'JPMorgan Chase frontend interview: the React and JavaScript conversation, live coding, the Bengaluru security round and the super day, with 31 reported questions.',
    h1: 'JPMorgan Chase Frontend Interview Questions',
    kicker: 'Public JPMorgan Chase prep guide',
    headings: [
      'Learn the recurring questions, then rehearse your team\'s shape',
      'What these accounts can tell you, and what to ask the recruiter',
      'JPMorgan Chase React interview for frontend engineers: the rounds each team runs',
      'questions candidates reported',
      'Scope the 2026 live-coding task before the first line',
      'A 7-day JPMorgan Chase frontend interview preparation plan',
      'Common JPMorgan Chase frontend interview preparation questions',
      'Free practice for the JPMorgan Chase rounds',
      'Sources (',
    ],
    trustFragment: 'none is a leaked, confirmed or official JPMorgan Chase',
    resources: [
      '/javascript/trivia/js-memoization',
      '/react/trivia/react-keys-in-lists',
      '/guides/interview-blueprint/dsa-for-fe',
      '/guides/behavioral/stories',
    ],
    reportUrl:
      'https://www.frontendgeek.com/interview-experience/frontend-interview-experience-at-jp-morgan-refused-offer---9f684f90-12ee-45ec-ac82-e40d2010260e',
  },
  {
    label: 'Agoda',
    path: '/companies/agoda/preview',
    title: 'Agoda Frontend Interview Questions and Platform Interview Guide',
    description:
      'Agoda frontend interview: the Platform interview (60 min on HackerRank, three reported shapes), coding hour, architecture round and 39 reported questions.',
    h1: 'Agoda Frontend Interview Questions',
    kicker: 'Public Agoda prep guide',
    headings: [
      'Practise talking: in the newest loop only the coding hour asked for code',
      'What these Agoda accounts cover, and what only the recruiter can tell you',
      'Agoda Platform interview for frontend engineers: one hour, three shapes',
      'Agoda Architecture interview for frontend engineers: an hour of design without a diagram',
      'questions candidates reported',
      'Scope the hotel search page before the first sentence',
      'A 7-day Agoda frontend interview preparation plan',
      'Common Agoda frontend interview preparation questions',
      'Build the underlying skills with free practice',
      'Sources (',
    ],
    trustFragment: 'Agoda has confirmed none of them, nothing is leaked',
    resources: [
      '/guides/interview-blueprint/dsa-for-fe',
      '/guides/system-design-blueprint',
      '/react/coding/react-fetch-list-states',
      '/guides/behavioral/stories',
    ],
    reportUrl:
      'https://leetcode.com/discuss/post/8459009/',
  },
  {
    label: 'Shopee',
    path: '/companies/shopee/preview',
    title: 'Shopee Frontend Interview Questions: 137 Reported + Prep Guide',
    description:
      'Shopee frontend interview rounds in Vietnam, Singapore, China and Taiwan, from a two-hour frontend round to a written test, with 137 reported questions.',
    h1: 'Shopee Frontend Interview Questions',
    kicker: 'Public Shopee prep guide',
    headings: [
      'What Shopee frontend rounds reward: JavaScript written from memory, and the web platform explained exactly',
      'questions candidates reported',
      'Scope the Promise implementation before the first line',
      'A 7-day Shopee frontend interview preparation plan',
      'Common Shopee frontend interview preparation questions',
      'Free practice for each part of a Shopee round',
      'Sources (',
    ],
    trustFragment: 'a Viblo interview in which a preparation course quotes a hire',
    resources: [
      '/javascript/coding/js-create-deferred-promise',
      '/guides/interview-blueprint/javascript-interviews',
    ],
    reportUrl:
      'https://viblo.asia/p/luyen-tap-that-bai-va-thanh-cong-hanh-trinh-cua-anh-dat-hoc-vien-engineer-pro-vao-shopee-EbNVQnP04vR',
  },
  {
    label: 'Anduril',
    path: '/companies/anduril/preview',
    title: 'Anduril Frontend Interview Questions: 13 Reported + Prep Guide',
    description:
      'Prepare for an Anduril frontend interview with 13 reported questions from public reports: the file explorer screen, two coding rounds, design, behavioral.',
    h1: 'Anduril Frontend Interview Questions',
    kicker: 'Public Anduril prep guide',
    headings: [
      'What Anduril frontend loops reward: working UI inside the hour, in React or plain JavaScript',
      'What public accounts show about the Anduril loop, and where they stop',
      'questions candidates reported',
      'Scope the file explorer before the first line',
      'A 7-day Anduril frontend interview preparation plan',
      'Common Anduril frontend interview preparation questions',
      'Build the underlying skills with free practice',
      'Sources (',
    ],
    trustFragment: 'read the list as what came up',
    resources: [
      '/javascript/coding/js-filter-tree-render-indented',
      '/javascript/trivia/js-classes',
      '/javascript/trivia/js-event-delegation',
      '/javascript/trivia/debounce-vs-throttle-search-input',
      '/system-design/infinite-scroll-list',
      '/guides/behavioral/stories',
    ],
    reportUrl:
      'https://www.teamblind.com/post/front-end-interviews-at-anduril-3hihnhlv',
  },
  {
    label: 'GitLab',
    path: '/companies/gitlab/preview',
    title: 'GitLab Frontend Interview Questions: 26 Reported + Prep Guide',
    description:
      'GitLab frontend interview: the merge request you review at home and improve in a 90-minute call, the written assessment and 26 reported questions.',
    h1: 'GitLab Frontend Interview Questions',
    kicker: 'Public GitLab prep guide',
    headings: [
      'What the GitLab frontend loop rewards: a written merge request review you can defend and improve live',
      'What GitLab publishes and what the accounts add',
      'The GitLab merge request review: the take-home half and the 90-minute call',
      'questions candidates reported',
      'Plan the merge request review before the call',
      'A 7-day GitLab frontend interview preparation plan',
      'Common GitLab frontend interview preparation questions',
      'Build the underlying skills with free practice',
      'Sources (',
    ],
    trustFragment: 'Taro re-posts with rewritten text and placeholder dates',
    resources: [
      '/javascript/debug/js-debug-mutating-input',
      '/javascript/debug/js-debug-off-by-one',
      '/vue/coding/vue-todo-list',
      '/vue/trivia/vue-conditional-list-rendering',
      '/guides/behavioral/stories',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/gitlab/experiences/front-end-engineer-united-states-february-1-2024-no-offer-neutral-031df9b0/',
  },
  {
    label: 'Capital One',
    path: '/companies/capital-one/preview',
    title: 'Capital One Frontend Interview Questions and Power Day Guide',
    description:
      'Capital One frontend interview: Power Day explained (frontend design, React or Angular technical, case and behavioral hours), CodeSignal and 23 reported questions.',
    h1: 'Capital One Frontend Interview Questions',
    kicker: 'Public Capital One prep guide',
    headings: [
      'What Capital One frontend loops reward: designing a card application out loud and reading code critically',
      'What the accounts cover, and the gap after 2024',
      'Capital One Power Day for frontend engineers: the four interviews, hour by hour',
      'questions candidates reported',
      'Scope the card application design before you draw',
      'A 7-day Capital One frontend interview preparation plan',
      'Common Capital One frontend interview preparation questions',
      'Build the underlying skills with free practice',
      'Sources (',
    ],
    trustFragment: 'not leaked, confirmed or official Capital One questions',
    resources: [
      '/javascript/debug/js-debug-nullish-defaults',
      '/react/trivia/react-state-management-redux',
      '/angular/trivia/angular-routing',
      '/react/coding/react-fetch-list-states',
      '/guides/behavioral/stories',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/capital-one/experiences/senior-frontend-engineer-washington-dc-july-1-2024-no-offer-neutral-3e4968d4/',
  },
  {
    label: 'CrowdStrike',
    path: '/companies/crowdstrike/preview',
    title: 'CrowdStrike Frontend Interview Questions and Take-Home Review Guide',
    description:
      'CrowdStrike frontend interview: the take-home file table and its review round, spoken web fundamentals, the AI rule and 38 reported questions.',
    h1: 'CrowdStrike Frontend Interview Questions',
    kicker: 'Public CrowdStrike prep guide',
    headings: [
      'What CrowdStrike frontend loops reward: a take-home you can defend and precise web fundamentals',
      'The CrowdStrike frontend take-home and the review round after it',
      'questions candidates reported',
      'Plan the take-home table before you write code',
      'A 7-day CrowdStrike frontend interview preparation plan',
      'Common CrowdStrike frontend interview preparation questions',
      'Free practice for the CrowdStrike round formats',
      'Sources (',
    ],
    trustFragment: 'These questions come from CrowdStrike candidates',
    resources: [
      '/html/coding/html-tables-accessibility',
      '/react/coding/react-fetch-list-states',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/crowdstrike/experiences/engineering-manager-frontend-united-states-september-3-2025-accepted-offer-neutral-6cbb594c/',
  },
  {
    label: 'Disney',
    path: '/companies/disney/preview',
    title: 'Disney Frontend Interview Questions: 23 Reported + Prep Guide',
    description:
      'Disney frontend interview: a live React round or a take-home and the code review after it, STAR behavioural rounds, AI limits and 23 reported questions.',
    h1: 'Disney Frontend Interview Questions',
    kicker: 'Public Disney prep guide',
    headings: [
      'Prepare to defend code you wrote and to review code you did not',
      'What the Disney accounts cover, and what to settle with your recruiter',
      'questions candidates reported',
      'Plan the scoreboard banner before the first step',
      'A 7-day Disney frontend interview preparation plan',
      'Common Disney frontend interview preparation questions',
      'Free tasks for a live React build, a code review and a design round',
      'Sources (',
    ],
    trustFragment: 'not leaked material, and Disney has neither confirmed nor published any of them',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/javascript/coding/js-poll-until',
      '/react/coding/react-autocomplete-search-starter',
      '/javascript/debug/js-debug-async-race',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/disney/experiences/software-engineer-ii-frontend-bergen-op-zoom-may-1-2025-no-offer-positive-1707e185/',
  },
  {
    label: 'Cloudflare',
    path: '/companies/cloudflare/preview',
    title: 'Cloudflare Frontend Interview Questions: 18 Reported + Prep Guide',
    description:
      'Cloudflare frontend interview: the Orange Cloud Interview, the JavaScript screen, an hour of React and TypeScript coding, and 18 reported questions.',
    h1: 'Cloudflare Frontend Interview Questions',
    kicker: 'Public Cloudflare prep guide',
    headings: [
      'What the Cloudflare loops reward: speed in React and TypeScript, and the web explained in order',
      'Frontend accounts are few; most rows come from other Cloudflare teams',
      'questions candidates reported',
      'Rehearse the link question as a two-minute answer with a deeper layer ready',
      'A 7-day Cloudflare frontend interview preparation plan',
      'Common Cloudflare frontend interview preparation questions',
      'Free practice for the Cloudflare rounds',
      'Sources (',
    ],
    trustFragment: 'None is confirmed by Cloudflare, and every answer guide is ours',
    resources: [
      '/html/trivia/html-parsing-rendering',
      '/react/coding/react-autocomplete-search-starter',
      '/javascript/coding/js-get-by-path-1',
      '/javascript/debug/js-debug-async-race',
    ],
    reportUrl:
      'https://leetcode.com/discuss/post/7396827/',
  },
  {
    label: 'Binance',
    path: '/companies/binance/preview',
    title: 'Binance Frontend Interview Questions: 42 Reported + Prep Guide',
    description:
      'Binance frontend interview: remote rounds of quick JavaScript and React questions, short utilities, an order book over a socket and 42 reported questions.',
    h1: 'Binance Frontend Interview Questions',
    kicker: 'Public Binance prep guide',
    headings: [
      'Prepare for a stream of questions, not one long problem',
      'Where the Binance evidence stops, and what only your recruiter can tell you',
      'questions candidates reported',
      'Rehearse rounds one and two as a run of quick questions',
      'A 7-day Binance frontend interview preparation plan',
      'Common Binance frontend interview preparation questions',
      'Free practice for the Binance rounds',
      'Sources (',
    ],
    trustFragment: 'nothing here has been confirmed by Binance',
    resources: [
      '/javascript/coding/js-debounce',
      '/javascript/coding/js-create-deferred-promise',
      '/react/trivia/react-fiber-scheduling',
      '/react/trivia/react-render-vs-commit-phase',
    ],
    reportUrl:
      'https://interview.tw/c/CmbI',
  },
  {
    label: 'Verkada',
    path: '/companies/verkada/preview',
    title: 'Verkada Frontend Interview Questions: 13 Reported + Prep Guide',
    description:
      'Verkada frontend interview: a video player built from still frames, a UI from a design file, a grid to select from and 13 reported questions.',
    h1: 'Verkada Frontend Interview Questions',
    kicker: 'Public Verkada prep guide',
    headings: [
      'Make the frame player dull, then style a screen from a design',
      'Short posts, one round each: how far the Verkada evidence goes',
      'questions candidates reported',
      'A 7-day Verkada frontend interview preparation plan',
      'Common Verkada frontend interview preparation questions',
      'Free practice for the Verkada rounds',
      'How we collected these questions',
    ],
    trustFragment: 'Verkada has confirmed nothing',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/react/trivia/react-stale-state-closures',
      '/javascript/debug/js-debug-stale-closure-autosave',
      '/react/coding/react-virtualized-list-recycling',
    ],
    // A source the guide's process cites: a guide that names no source must not link it.
    reportUrl:
      'https://frontendlead.com/discuss/t/verkada-senior-fe-phone/2916',
  },
  {
    label: 'Bloomberg',
    path: '/companies/bloomberg/preview',
    title: 'Bloomberg Frontend Interview Questions: 23 Reported + Prep Guide',
    description:
      'Bloomberg frontend interview: React builds on a short clock, JavaScript tasks in the phone screen, rounds each team sets and 23 reported questions.',
    h1: 'Bloomberg Frontend Interview Questions',
    kicker: 'Public Bloomberg prep guide',
    headings: [
      'Get a React build working fast, then make the JavaScript screen tasks routine',
      'Many teams, mostly senior accounts: how far the Bloomberg evidence goes',
      'questions candidates reported',
      'A 7-day Bloomberg frontend interview preparation plan',
      'Common Bloomberg frontend interview preparation questions',
      'Free practice for the Bloomberg rounds',
      'How we collected these questions',
    ],
    trustFragment: 'Bloomberg has confirmed none of them',
    resources: [
      '/react/coding/react-autocomplete-search-starter',
      '/javascript/coding/js-implement-bind',
      '/javascript/trivia/js-angular-vs-react-vs-vue',
      '/html/trivia/web-accessibility-make-page-accessible',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://frontendlead.com/discuss/t/bloomberg-front-end-phone-screen/3471',
  },
  {
    label: 'Rippling',
    path: '/companies/rippling/preview',
    title: 'Rippling Frontend Interview Questions: 31 Reported + Prep Guide',
    description:
      'Rippling frontend interview: a React list that grows into infinite scroll, a form built from a data schema, image-site design and 31 reported questions.',
    h1: 'Rippling Frontend Interview Questions',
    kicker: 'Public Rippling prep guide',
    headings: [
      'Rehearse both technical screens, then a React form that comes from data',
      'Few recent frontend loops, many full-stack ones: how far the Rippling evidence goes',
      'questions candidates reported',
      'A 7-day Rippling frontend interview preparation plan',
      'Common Rippling frontend interview preparation questions',
      'Free practice for the Rippling rounds',
      'How we collected these questions',
    ],
    trustFragment: 'None of it is leaked or confirmed by Rippling',
    resources: [
      '/javascript/trivia/js-lazy-loading-intersection-observer',
      '/javascript/trivia/js-memoization',
      '/javascript/debug/js-debug-async-race',
      '/javascript/coding/js-build-tree-from-flat-list',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://leetcode.com/discuss/post/5375106/rippling-swe-ii-phone-screen-vo-by-anony-mp78/',
  },
  {
    label: 'DoorDash',
    path: '/companies/doordash/preview',
    title: 'DoorDash Frontend Interview Questions: 14 Reported + Prep Guide',
    description:
      'DoorDash frontend interview: a 45-minute slider screen, the onsite that extends it, the AI-assisted working session and 14 reported questions.',
    h1: 'DoorDash Frontend Interview Questions',
    kicker: 'Public DoorDash prep guide',
    headings: [
      'Make the fetch-and-render screen routine, then rehearse growing your own code',
      'Mostly second-hand, one full-stack account: how far the DoorDash evidence goes',
      'questions candidates reported',
      'A 7-day DoorDash frontend interview preparation plan',
      'Common DoorDash frontend interview preparation questions',
      'Free practice for the DoorDash rounds',
      'How we collected these questions',
    ],
    trustFragment: 'DoorDash has confirmed none of it',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/javascript/trivia/sse-vs-websocket-real-time',
      '/system-design/ai-chat-textarea-design',
      '/javascript/debug/js-debug-missing-return-map-filter',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://frontendlead.com/discuss/t/doordash-frontend-phone-screen/3029',
  },
  {
    label: 'Coinbase',
    path: '/companies/coinbase/preview',
    title: 'Coinbase Frontend Interview Questions: 20 Reported + Prep Guide',
    description:
      'Coinbase frontend interview: the four-level CodeSignal React test, the cognitive and culture tests, the virtual onsite and 20 reported questions.',
    h1: 'Coinbase Frontend Interview Questions',
    kicker: 'Coinbase frontend prep guide',
    headings: [
      'Finish all four levels first, then the live-data screens, then the onsite',
      'Many short accounts, one round each: how far the Coinbase evidence goes',
      'questions candidates reported',
      'A 7-day Coinbase frontend interview preparation plan',
      'Common Coinbase frontend interview preparation questions',
      'Free practice for the Coinbase rounds',
      'How we collected these questions',
    ],
    trustFragment: 'Coinbase has confirmed none of it',
    resources: [
      '/react/coding/react-autocomplete-search-starter',
      '/react/coding/react-todo-list',
      '/react/coding/react-virtualized-list-recycling',
      '/react/trivia/react-usememo-vs-usecallback',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://frontendlead.com/discuss/t/coinbase-front-end-interview/2250',
  },
  {
    label: 'Visa',
    path: '/companies/visa/preview',
    title: 'Visa Frontend Interview Questions: 14 Reported + Prep Guide',
    description:
      'Visa frontend interview: a React assessment built in steps or a take-home, coding and design rounds, and 14 reported questions.',
    h1: 'Visa Frontend Interview Questions',
    kicker: 'Visa frontend prep guide',
    headings: [
      'First the app in steps, then small React builds, then one admin screen',
      'What the accounts leave open, and what only your recruiter can say',
      'questions candidates reported',
      'A 7-day Visa frontend interview preparation plan',
      'Common Visa frontend interview preparation questions',
      'Free practice for the Visa rounds',
      'How we collected these questions',
    ],
    trustFragment: 'Visa has confirmed none of them',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/react/coding/react-todo-list',
      '/javascript/coding/js-debounce',
      '/javascript/trivia/http-caching-basics',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://frontendlead.com/discuss/t/visa-staff-software-engineer-ui/3291',
  },
  {
    label: 'Deel',
    path: '/companies/deel/preview',
    title: 'Deel Frontend Interview Questions: 16 Reported + Prep Guide',
    description:
      'Deel frontend interview: the React and TypeScript autocomplete take-home, the technical interview after it, and 16 reported questions from 2022 to 2026.',
    h1: 'Deel Frontend Interview Questions',
    kicker: 'Deel frontend prep guide',
    headings: [
      'What to do with one evening, three evenings or a week',
      'Who stands behind these questions, and what nobody has reported',
      'questions candidates reported',
      'A 7-day Deel frontend interview preparation plan',
      'Common Deel frontend interview preparation questions',
      'Free practice around the autocomplete and the hour after it',
      'How this guide was made',
    ],
    trustFragment: 'Deel has confirmed nothing on this page',
    resources: [
      '/react/coding/react-autocomplete-search-starter',
      '/react/trivia/react-diffing-algorithm',
      '/javascript/trivia/js-event-loop',
      '/javascript/trivia/http-caching-basics',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://frontendlead.com/discuss/t/interview-deel-for-frontend-role/2522',
  },
  {
    label: 'Goldman Sachs',
    path: '/companies/goldman-sachs/preview',
    title: 'Goldman Sachs Frontend Interview Questions (29 Reported)',
    description:
      'Goldman Sachs frontend interview: the CoderPad screen, the Superday, where JavaScript and React come up, and 29 reported questions from 2018 to 2026.',
    h1: 'Goldman Sachs Frontend Interview Questions',
    kicker: 'Goldman Sachs frontend prep guide',
    headings: [
      'First the coding screen, then JavaScript by hand, then your own project',
      'Where these questions come from',
      'questions candidates reported',
      'A 7-day Goldman Sachs frontend interview preparation plan',
      'Common Goldman Sachs frontend interview preparation questions',
      'Free practice for the coding screen and the interviews after it',
      'How this guide was made',
    ],
    trustFragment: 'People who interviewed at Goldman Sachs reported these questions',
    resources: [
      '/javascript/coding/js-highest-average-per-name',
      '/javascript/coding/js-create-counter',
      '/react/trivia/react-hooks-youve-used',
      '/react/trivia/react-entry-point-createroot',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/7160822/',
  },
  {
    label: 'Expedia',
    path: '/companies/expedia/preview',
    title: 'Expedia Frontend Interview Questions: 40 Reported + Prep Guide',
    description:
      'Expedia frontend interview: a React app with REST and GraphQL, a TypeScript component, algorithm rounds in India, and 40 reported questions.',
    h1: 'Expedia Frontend Interview Questions',
    kicker: 'Expedia frontend prep guide',
    headings: [
      'First React against the clock, then answers without notes, then the design of a page',
      'Where these questions come from',
      'questions candidates reported',
      'A 7-day Expedia frontend interview preparation plan',
      'Common Expedia frontend interview preparation questions',
      'Free practice for the topics behind the questions',
      'How this guide was made',
    ],
    trustFragment: 'Candidates wrote about these questions after interviews at Expedia',
    resources: [
      '/react/coding/react-rest-and-graphql-list',
      '/react/coding/react-dashboard-with-filters',
      '/javascript/trivia/http-status-codes',
      '/react/trivia/react-stale-state-closures',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://www.teamblind.com/post/outside-prospective-how-did-it-go-qxualmqh',
  },
  {
    label: 'American Express',
    path: '/companies/american-express/preview',
    title: 'American Express Frontend Interview Questions: 30 Reported',
    description:
      'Amex frontend interview: small React builds, React and Java in the same interview, web app scenarios, and 30 reported questions.',
    h1: 'American Express Frontend Interview Questions',
    kicker: 'American Express frontend prep guide',
    headings: [
      'What to practise first',
      'How much we could read, and from whom',
      'questions candidates reported',
      'A 7-day American Express frontend interview preparation plan',
      'Common American Express frontend interview preparation questions',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'These questions come from people who had an interview at American Express',
    resources: [
      '/javascript/trivia/js-event-loop-nested-microtask-output',
      '/react/trivia/react-strictmode-double-invoke-effects',
      '/javascript/trivia/http-status-codes',
      '/react/coding/react-sortable-api-table',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://leetcode.com/discuss/post/6373050/amex-engineer-ii-by-anonymous_user-z0qs/',
  },
  {
    label: 'IBM',
    path: '/companies/ibm/preview',
    title: 'IBM Frontend Interview Questions: 24 Reported + Prep Guide',
    description:
      'IBM frontend interview: a HackerRank test with a page to style and a coding task, then JavaScript and React or Angular. 24 reported questions.',
    h1: 'IBM Frontend Interview Questions',
    kicker: 'IBM frontend prep guide',
    headings: [
      'What to practise for IBM, in this order',
      'Where these questions come from',
      'questions candidates reported',
      'A 7-day IBM frontend interview preparation plan',
      'Common questions about the IBM frontend interview',
      'Free practice for the test and the interviews',
      'How this guide was made',
    ],
    trustFragment: 'These questions come from people who took tests and interviews at IBM',
    resources: [
      '/css/coding/css-style-given-page',
      '/css/coding/css-flexbox-navbar',
      '/javascript/trivia/js-event-loop',
      '/react/coding/react-fetch-list-states',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://leetcode.com/discuss/post/4103014/ibm-oa-front-end-by-anonymous_user-iagq/',
  },
  {
    label: 'Cisco',
    path: '/companies/cisco/preview',
    title: 'Cisco Frontend Interview Questions: 36 Reported + Prep Guide',
    description:
      'Cisco frontend interview: 36 reported questions, the online test with a React app, the Angular round, pairing at Meraki, answer guides and a 7-day plan.',
    h1: 'Cisco Frontend Interview Questions',
    kicker: 'Cisco frontend prep guide',
    headings: [
      'What candidates say after a no, and after offers for other jobs',
      'How far you can trust these accounts',
      'questions candidates reported',
      'A 7-day Cisco frontend interview preparation plan',
      'Common Cisco frontend interview preparation questions',
      'Free practice for a Cisco frontend interview',
      'How this guide was made',
    ],
    trustFragment: 'Candidates reported these questions after interviews at Cisco, Meraki or ThousandEyes',
    resources: [
      '/react/coding/react-finish-the-piano-guide',
      '/react/coding/react-sortable-api-table',
      '/react/coding/react-dice-roller',
      '/javascript/trivia/js-what-happens-when-you-type-a-url',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://leetcode.com/discuss/post/7787135/frontendangular-developer-interview-ques-fdi4/',
  },
  {
    label: 'EPAM',
    path: '/companies/epam/preview',
    title: 'EPAM Frontend Interview Questions: 37 Reported + Prep Guide',
    description:
      'EPAM frontend interview: write map or a debounce by hand, small React and Angular tasks, a slow page, and 37 reported questions.',
    h1: 'EPAM Frontend Interview Questions',
    kicker: 'EPAM frontend prep guide',
    headings: [
      'What to practise first',
      'How much we could read, and from whom',
      'questions candidates reported',
      'A 7-day EPAM frontend interview preparation plan',
      'Common EPAM frontend interview preparation questions',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'These questions come from people who had an interview at EPAM',
    resources: [
      '/javascript/trivia/js-for-in-vs-for-of',
      '/javascript/trivia/js-currying',
      '/react/trivia/react-component-lifecycle',
      '/html/trivia/html-parsing-rendering',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/8593653/',
  },
  {
    label: 'Okta',
    path: '/companies/okta/preview',
    title: 'Okta Frontend Interview Questions: 20 Reported + Prep Guide',
    description:
      'Okta frontend interview: a React board of cells, code with promises to read, design questions on sign-in, and 20 reported questions.',
    h1: 'Okta Frontend Interview Questions',
    kicker: 'Okta frontend prep guide',
    headings: [
      'What to practise first',
      'How much we could read, and about which jobs',
      'questions candidates reported',
      'A 7-day Okta frontend interview preparation plan',
      'Common Okta frontend interview preparation questions',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'These questions come from people who had an interview at Okta',
    resources: [
      '/javascript/trivia/js-v8-engine',
      '/javascript/trivia/js-what-happens-when-you-type-a-url',
      '/javascript/trivia/js-jwt-vs-session-cookies',
      '/javascript/trivia/js-cookie-options',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/8556825/',
  },
  {
    label: 'UiPath',
    path: '/companies/uipath/preview',
    title: 'UiPath Frontend Interview Questions: 28 Reported + Guide',
    description:
      'UiPath frontend interview: a search box with suggestions, hard algorithm tasks, plain JavaScript in Romania, and 28 reported questions.',
    h1: 'UiPath Frontend Interview Questions',
    kicker: 'UiPath frontend prep guide',
    headings: [
      'What to practise first',
      'How much of each account we read',
      'questions candidates reported',
      'A 7-day UiPath frontend interview preparation plan',
      'UiPath frontend interview FAQ',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'These questions come from people who had an interview at UiPath',
    resources: [
      '/javascript/trivia/js-closures',
      '/javascript/trivia/js-request-animation-frame',
      '/javascript/coding/js-debounce',
      '/javascript/coding/js-linked-list-toolkit',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/7576808/',
  },
  {
    label: 'D. E. Shaw',
    path: '/companies/de-shaw/preview',
    title: 'D. E. Shaw Frontend Interview Questions: 23 Reported + Guide',
    description:
      'D. E. Shaw frontend interview: the online test with a small React build, the interviews after it, and 23 reported questions with examples.',
    h1: 'D. E. Shaw Frontend Interview Questions',
    kicker: 'D. E. Shaw frontend prep guide',
    headings: [
      'What to practise for your kind of job',
      'What we read, and how much of it',
      'questions candidates reported',
      'A 7-day D. E. Shaw frontend interview preparation plan',
      'D. E. Shaw frontend interview FAQ',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'These questions come from people who had an interview at D',
    resources: [
      '/javascript/coding/js-debounce',
      '/javascript/coding/js-take-latest',
      '/react/trivia/react-keys-in-lists',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/8595314/',
  },
  {
    label: 'Zscaler',
    path: '/companies/zscaler/preview',
    title: 'Zscaler Frontend Interview Questions: 26 Reported + Guide',
    description:
      'Zscaler frontend interview guide: a Promise by hand, 15 minutes on prototypes, a hook to finish, and 26 reported questions.',
    h1: 'Zscaler Frontend Interview Questions',
    kicker: 'Zscaler frontend prep guide',
    headings: [
      'Only three days left',
      'How much we could read, and where people interviewed',
      'questions candidates reported',
      'A 7-day Zscaler frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Zscaler reported these questions',
    resources: [
      '/javascript/trivia/js-this-keyword',
      '/javascript/trivia/js-event-delegation',
      '/javascript/trivia/js-typescript-interface-vs-type',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://medium.com/p/df8bd862aaf3',
  },
  {
    label: 'Wix',
    path: '/companies/wix/preview',
    title: 'Wix Frontend Interview Questions: 36 Reported + Prep Guide',
    description:
      'Wix frontend interview guide: the online spreadsheet, small tools by hand, a take-home with AI, and 36 reported questions.',
    h1: 'Wix Frontend Interview Questions',
    kicker: 'Wix frontend prep guide',
    headings: [
      'Only three days left',
      'How much we could read, and what to ask your recruiter',
      'questions candidates reported',
      'A 7-day Wix frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Wix reported these questions',
    resources: [
      '/javascript/trivia/js-iteration-vs-recursion',
      '/javascript/coding/js-ways-to-climb-stairs',
      '/javascript/trivia/http-rest-api',
      '/javascript/trivia/js-mock-vs-stub-vs-spy',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl:
      'https://www.theworker.co.il/company/interviews/Wix/Wix/%D7%9E%D7%A4%D7%AA%D7%97%20WEB#report-62148',
  },
  {
    label: 'Yahoo',
    path: '/companies/yahoo/preview',
    title: 'Yahoo Frontend Interview Questions: 31 Reported + Prep Guide',
    description:
      'Yahoo frontend interview guide: a broken page to repair, live values in plain JavaScript, short CSS questions, and 31 reported questions.',
    h1: 'Yahoo Frontend Interview Questions',
    kicker: 'Yahoo frontend prep guide',
    headings: [
      'Only three days left',
      'Where these candidates interviewed',
      'questions candidates reported',
      'A 7-day Yahoo frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Yahoo reported these questions',
    resources: [
      '/javascript/trivia/js-performance-profiling-workflow',
      '/javascript/trivia/sse-vs-websocket-real-time',
      '/javascript/trivia/js-this-keyword',
      '/javascript/coding/js-quicksort-ranks-and-k-smallest',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://vocus.cc/article/68e4e6adfd8978000143621c',
  },
  {
    label: 'Postman',
    path: '/companies/postman/preview',
    title: 'Postman Frontend Interview Questions: 24 Reported + Guide',
    description:
      'Postman frontend interview guide: the file explorer in the machine coding round, a design interview, and 24 reported questions.',
    h1: 'Postman Frontend Interview Questions',
    kicker: 'Postman frontend prep guide',
    headings: [
      'Only three days left',
      'How much we could read, and what is missing',
      'questions candidates reported',
      'A 7-day Postman frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Postman reported these questions',
    resources: [
      '/system-design/web-file-browser',
      '/javascript/trivia/js-typescript-interface-vs-type',
      '/react/trivia/react-testing-loading-component',
      '/javascript/trivia/web-take-over-legacy-app',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/8283595/',
  },
  {
    label: 'Palo Alto Networks',
    path: '/companies/palo-alto-networks/preview',
    title: 'Palo Alto Networks Frontend Interview Questions: 20 Reported',
    description:
      "Palo Alto Networks frontend interview guide: one candidate's senior UI day in 2024, web jobs in Israel, 20 reported questions, and a 7-day plan.",
    h1: 'Palo Alto Networks Frontend Interview Questions',
    kicker: 'Palo Alto Networks frontend prep guide',
    headings: [
      'Only three days left',
      'How much we could read, and what to ask your recruiter',
      'questions candidates reported',
      'A 7-day Palo Alto Networks frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Palo Alto Networks reported these questions',
    resources: [
      '/javascript/coding/js-build-tree-from-flat-list',
      '/react/coding/react-virtualized-list-recycling',
      '/react/coding/react-autocomplete-search-starter',
      '/react/coding/react-dashboard-with-filters',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/5984935/',
  },
  {
    label: 'Autodesk',
    path: '/companies/autodesk/preview',
    title: 'Autodesk Frontend Interview Questions: 27 Reported + Guide',
    description:
      'Autodesk frontend interview guide: the first call on JavaScript, a React app that saves to an API, and 27 reported questions with answers.',
    h1: 'Autodesk Frontend Interview Questions',
    kicker: 'Autodesk frontend prep guide',
    headings: [
      'Only three days left',
      'How much we could read, and what is missing',
      'questions candidates reported',
      'A 7-day Autodesk frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Autodesk reported these questions',
    resources: [
      '/javascript/coding/js-take-latest',
      '/javascript/coding/js-build-tree-from-flat-list',
      '/javascript/coding/js-valid-parentheses',
      '/javascript/coding/js-grid-steps-groups-and-spread',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/7345275/',
  },
  {
    label: 'Morgan Stanley',
    path: '/companies/morgan-stanley/preview',
    title: 'Morgan Stanley Frontend Interview Questions: 34 Reported',
    description:
      'Morgan Stanley frontend interview guide: Angular or React, small live builds, JavaScript output, full-stack jobs, and 34 reported questions.',
    h1: 'Morgan Stanley Frontend Interview Questions',
    kicker: 'Morgan Stanley frontend prep guide',
    headings: [
      'Only three days left',
      'What we could read, and what nobody reports',
      'questions candidates reported',
      'A 7-day Morgan Stanley frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Morgan Stanley reported these questions',
    resources: [
      '/javascript/trivia/js-promise-combinators-all-allsettled-race-any',
      '/javascript/trivia/js-call-apply-bind',
      '/javascript/trivia/js-number-literals-and-precision',
      '/javascript/coding/js-best-time-to-buy-and-sell-stock',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/6610549/',
  },
  {
    label: 'Atlassian',
    path: '/companies/atlassian/preview',
    title: 'Atlassian Frontend Interview Questions: 26 Reported',
    description:
      'Atlassian frontend interview guide: what changed in 2026, the JavaScript and browser coding rounds, the board design, and 26 reported questions.',
    h1: 'Atlassian Frontend Interview Questions',
    kicker: 'Atlassian frontend prep guide',
    headings: [
      'Only three days left',
      'What we could read, and what nobody reports',
      'questions candidates reported',
      'A 7-day Atlassian frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Atlassian reported these questions',
    resources: [
      '/javascript/coding/js-feature-flag-client',
      '/react/coding/react-vanilla-line-game',
      '/javascript/coding/js-batch-by-size-or-time',
      '/react/coding/react-vanilla-bar-chart',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/8652509/',
  },
  {
    label: 'Oracle',
    path: '/companies/oracle/preview',
    title: 'Oracle Frontend Interview Questions: 32 Reported + Guide',
    description:
      'Oracle frontend interview guide: short questions on JavaScript and React, a small live build, and 32 reported questions with answers and a 7-day plan.',
    h1: 'Oracle Frontend Interview Questions',
    kicker: 'Oracle frontend prep guide',
    headings: [
      'Only three days left',
      'Who these people are, and what is missing',
      'questions candidates reported',
      'A 7-day Oracle frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Oracle reported these questions',
    resources: [
      '/javascript/coding/js-valid-parentheses',
      '/javascript/trivia/js-array-polyfill-read-and-explain',
      '/javascript/trivia/js-prototypal-inheritance',
      '/javascript/trivia/js-event-delegation',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/6963253/',
  },
  {
    label: 'Salesforce',
    path: '/companies/salesforce/preview',
    title: 'Salesforce Frontend Interview Questions: 36 Reported + Guide',
    description:
      'Salesforce frontend interview guide: two design rounds, code review, the HackerRank test, 36 reported questions with answers, and a 7-day plan.',
    h1: 'Salesforce Frontend Interview Questions',
    kicker: 'Salesforce frontend prep guide',
    headings: [
      'Only three days left',
      'How much we could read',
      'questions candidates reported',
      'A 7-day Salesforce frontend interview preparation plan',
      'Questions about the process and the job',
      'What you can practise for free',
      'How this guide was made',
    ],
    trustFragment: 'People who had an interview at Salesforce reported these questions',
    resources: [
      '/react/coding/react-vanilla-bar-chart',
      '/javascript/trivia/sse-vs-websocket-real-time',
      '/javascript/trivia/web-core-web-vitals',
    ],
    // A source the process cites; the guide names no source, so it must not link one.
    reportUrl: 'https://leetcode.com/discuss/post/7369785/',
  },
  {
    label: 'Notion',
    path: '/companies/notion/preview',
    title: 'Notion Frontend Interview Questions: 13 Reported + Prep Guide',
    description:
      'Notion frontend interview: a React screen on CodeSignal, an AI-enabled coding round, the intern take-home and 13 reported questions.',
    h1: 'Notion Frontend Interview Questions',
    kicker: 'Public Notion prep guide',
    headings: [
      'Build product pieces in React, then rehearse with an AI assistant',
      "Notion's guides against Software Engineer accounts: what each can tell you",
      'questions candidates reported',
      'A 7-day Notion frontend interview preparation plan',
      'Common Notion frontend interview preparation questions',
      'Free practice for the Notion rounds',
      'How we collected these questions',
    ],
    trustFragment: 'Notion has not confirmed any candidate',
    resources: [
      '/react/trivia/react-rerender-decision-and-render',
      '/react/trivia/react-hooks-youve-used',
      '/react/coding/react-todo-list',
      '/html/coding/html-semantic-layout',
    ],
    reportUrl:
      'https://frontendlead.com/discuss/t/notion-swe2-phone-screen/3477',
  },
  {
    label: 'Airwallex',
    path: '/companies/airwallex/preview',
    title: 'Airwallex Frontend Interview Questions: 15 Reported + Prep Guide',
    description:
      'Airwallex frontend interview: live React tasks, a take-home with a review panel, AI in its 2026 interviews and 15 reported questions.',
    h1: 'Airwallex Frontend Interview Questions',
    kicker: 'Public Airwallex prep guide',
    headings: [
      'Expect live React with follow-ups, and a take-home you defend in detail',
      "Frontend accounts from three cities, and Airwallex's own posts: what each covers",
      'questions candidates reported',
      'A 7-day Airwallex frontend interview preparation plan',
      'Common Airwallex frontend interview preparation questions',
      'Free practice for the Airwallex rounds',
      'How we collected these questions',
    ],
    trustFragment: 'Airwallex has confirmed none of the candidate accounts',
    resources: [
      '/react/coding/react-fetch-list-states',
      '/javascript/coding/js-build-tree-from-flat-list',
      '/react/trivia/react-usememo-vs-usecallback',
      '/react/trivia/react-code-splitting-module-federation',
    ],
    reportUrl:
      'https://www.jointaro.com/interviews/companies/airwallex/experiences/frontend-engineer-singapore-february-27-2025-no-offer-neutral-55fafb14/',
  },
] as const;

const INFINITE_SCROLL_PATH = '/system-design/infinite-scroll-list';
const INFINITE_SCROLL_TITLE = 'Infinite Scroll System Design: Frontend Interview Guide';
const INFINITE_SCROLL_H1 = 'Infinite Scroll System Design: Frontend Interview Answer';
const INFINITE_SCROLL_SEO_DESCRIPTION =
  'Practice infinite scroll system design with cursor pagination, virtualization, stale-response guards, scroll restoration, and Load More recovery.';
const INFINITE_SCROLL_CATALOG_DESCRIPTION =
  'Design an infinite-scroll list with cursor pagination, request recovery, bounded DOM rendering, stable scroll anchors, and accessible alternatives.';
const INFINITE_SCROLL_SECTION_TITLES = [
  'Infinite Scroll System Design: Requirements and a 60-Second Answer',
  'Architecture and data flow',
  'Pagination, state, and data correctness',
  'Interface contracts for components and pagination',
  'Optimizations for virtualization, accessibility, recovery, and verification',
] as const;
const INFINITE_SCROLL_INTERNAL_RESOURCES = [
  '/system-design',
  '/javascript/coding/js-take-latest',
  '/javascript/coding/js-abortable-helpers',
  '/guides/system-design-blueprint/performance',
  '/guides/system-design-blueprint/evaluation',
] as const;
const INFINITE_SCROLL_OFFICIAL_SOURCES = [
  'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API',
  'https://www.w3.org/WAI/ARIA/apg/patterns/feed/',
  'https://developers.google.com/search/docs/crawling-indexing/javascript/lazy-loading',
  'https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration',
  'https://tanstack.com/virtual/latest/docs/api/virtualizer',
] as const;

const AI_AGENT_RUN_INSPECTOR_PATH = '/system-design/ai-agent-run-inspector';
const AI_AGENT_RUN_INSPECTOR_TITLE = 'AI Agent Run Inspector Frontend System Design';
const AI_AGENT_RUN_INSPECTOR_SEO_DESCRIPTION =
  'Design an AI agent trace viewer with nested spans, streamed tool calls, human approvals, reconnects, virtualization, redaction, and accessible navigation.';
const OFFLINE_EMAIL_CLIENT_PATH = '/system-design/offline-email-client';
const OFFLINE_EMAIL_CLIENT_H1 = 'Gmail-Style Offline Email Client Frontend System Design';
const OFFLINE_EMAIL_CLIENT_SEO_TITLE = 'Gmail Frontend System Design: Offline Email Client';
const OFFLINE_EMAIL_CLIENT_SEO_DESCRIPTION =
  'Design an offline email client with incremental mailbox sync, IndexedDB caching, durable drafts, idempotent sends, safe HTML, and accessible navigation.';
const OFFLINE_EMAIL_CLIENT_CATALOG_DESCRIPTION =
  'Design an offline-first web email client with normalized mailbox state, incremental sync, durable drafts, idempotent sending, safe message rendering, and accessible navigation.';
const PREMIUM_SYSTEM_DESIGN_SEO_CASES = [
  {
    path: '/system-design/netflix-scale-expansion',
    title: 'Netflix Continue Watching Frontend System Design',
    description: 'Design a Continue Watching frontend with progress reconciliation, optimistic removal, focus navigation, responsive media loading, and safe rollout.',
    paidText: 'Worked example: stale progress and optimistic removal',
  },
  {
    path: '/system-design/ui-component-state-from-mock',
    title: 'UI Component and State Design From a Mock',
    description: 'Turn a support-inbox mock into component boundaries, URL and server state, local drafts, optimistic updates, responsive behavior, and accessible focus.',
    paidText: 'Desktop mock',
  },
] as const;

function expectedCanonical(path: string): string {
  if (path === '/') return `${CANONICAL_BASE}/`;
  return `${CANONICAL_BASE}${path}`;
}

function fullUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path === '/') return `${BASE_URL}/`;
  return `${BASE_URL}${path}`;
}

function isSkeletonH1(text: string): boolean {
  if (!text) return true;
  return /loading|skeleton|preparing|please wait/i.test(text);
}

function decodeBasicHtmlEntities(value: string): string {
  return value
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

async function openCollapsedDetails(page: Page): Promise<void> {
  // RADIO sections render collapsed; open them so hydrated content checks see the text.
  const closedSummaries = page.locator('details:not([open]) > summary');
  for (let attempt = 0; attempt < 40 && (await closedSummaries.count()) > 0; attempt += 1) {
    await closedSummaries.first().click();
  }
  await expect(closedSummaries).toHaveCount(0);
}

function normalizeText(value: string): string {
  return decodeBasicHtmlEntities(String(value || ''))
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function isTagNameBoundary(value: string): boolean {
  return value === '' || value === '>' || value === '/' || value.trim() === '';
}

function findElementStart(lowerHtml: string, tagName: string, fromIndex: number): number {
  const needle = `<${tagName}`;
  let cursor = fromIndex;
  while (cursor < lowerHtml.length) {
    const start = lowerHtml.indexOf(needle, cursor);
    if (start === -1) return -1;
    const next = lowerHtml.charAt(start + needle.length);
    if (isTagNameBoundary(next)) return start;
    cursor = start + needle.length;
  }
  return -1;
}

function findElementEnd(html: string, lowerHtml: string, tagName: string, fromIndex: number): number {
  const needle = `</${tagName}`;
  let cursor = fromIndex;
  while (cursor < lowerHtml.length) {
    const start = lowerHtml.indexOf(needle, cursor);
    if (start === -1) return -1;
    const next = lowerHtml.charAt(start + needle.length);
    if (!isTagNameBoundary(next)) {
      cursor = start + needle.length;
      continue;
    }
    const close = html.indexOf('>', start);
    return close === -1 ? -1 : close + 1;
  }
  return -1;
}

function stripElementBlocks(html: string, tagName: 'script' | 'style'): string {
  const lowerHtml = html.toLowerCase();
  let cursor = 0;
  let stripped = '';

  while (cursor < html.length) {
    const start = findElementStart(lowerHtml, tagName, cursor);
    if (start === -1) {
      stripped += html.slice(cursor);
      break;
    }

    const openEnd = html.indexOf('>', start);
    if (openEnd === -1) {
      stripped += html.slice(cursor);
      break;
    }

    const end = findElementEnd(html, lowerHtml, tagName, openEnd + 1);
    if (end === -1) {
      stripped += html.slice(cursor);
      break;
    }

    stripped += `${html.slice(cursor, start)} `;
    cursor = end;
  }

  return stripped;
}

function stripScriptAndStyleBlocks(html: string): string {
  return stripElementBlocks(stripElementBlocks(html, 'script'), 'style');
}

function rawVisibleText(html: string): string {
  // Checks HTML presence, including collapsed/hidden content; browser tests
  // separately assert visibility before and after the relevant interaction.
  return normalizeText(
    stripScriptAndStyleBlocks(html).replace(/<[^>]+>/g, ' '),
  );
}

function rawVisibleTextPreserveCase(html: string): string {
  return decodeBasicHtmlEntities(
    stripScriptAndStyleBlocks(html).replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function extractRawTitle(html: string): string {
  return decodeBasicHtmlEntities(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || '');
}

function extractRawH1(html: string): string {
  const raw = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '';
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractRawJsonLdTypes(html: string): string[] {
  const types: string[] = [];
  for (const node of extractRawJsonLdNodes(html)) {
    const type = node?.['@type'];
    if (Array.isArray(type)) types.push(...type.map((item) => String(item)));
    else if (type) types.push(String(type));
  }
  return types;
}

function extractRawJsonLdNodes(html: string): Array<Record<string, any>> {
  const nodes: Array<Record<string, any>> = [];
  for (const match of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const payload = JSON.parse(match[1]);
      const roots = Array.isArray(payload) ? payload : [payload];
      for (const root of roots) {
        const graph = Array.isArray(root?.['@graph']) ? root['@graph'] : [root];
        for (const node of graph) {
          if (node && typeof node === 'object') nodes.push(node);
        }
      }
    } catch (error) {
      throw new Error(`Unable to parse raw JSON-LD: ${String(error)}`);
    }
  }
  return nodes;
}

function extractRawMeta(html: string, name: string): string {
  const tag = html.match(new RegExp(`<meta\\s+[^>]*name=["']${name}["'][^>]*>`, 'i'))?.[0] || '';
  // Match the opening quote: an apostrophe inside a double-quoted value is text, not the end of the attribute.
  const value = tag.match(/\scontent=(?:"([^"]*)"|'([^']*)')/i);
  return decodeBasicHtmlEntities(value?.[1] ?? value?.[2] ?? '');
}

function extractRawPropertyMeta(html: string, property: string): string {
  const tag = html.match(new RegExp(`<meta\\s+[^>]*property=["']${property}["'][^>]*>`, 'i'))?.[0] || '';
  // Match the opening quote: an apostrophe inside a double-quoted value is text, not the end of the attribute.
  const value = tag.match(/\scontent=(?:"([^"]*)"|'([^']*)')/i);
  return decodeBasicHtmlEntities(value?.[1] ?? value?.[2] ?? '');
}

function extractRawCanonical(html: string): string {
  const tag = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i)?.[0] || '';
  return tag.match(/\shref=["']([^"']*)["']/i)?.[1] || '';
}

function rawBodyMarkup(html: string): string {
  return stripScriptAndStyleBlocks(html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || html);
}

function rawTestIdMarkup(html: string, testId: string): string {
  const matches: DefaultTreeAdapterMap['element'][] = [];
  const visit = (node: DefaultTreeAdapterMap['node']) => {
    if ('attrs' in node && node.attrs.some((attr) => attr.name === 'data-testid' && attr.value === testId)) {
      matches.push(node);
    }
    if ('childNodes' in node) node.childNodes.forEach(visit);
  };
  visit(parse(html));
  expect(matches, `one raw ${testId} element`).toHaveLength(1);
  return serialize(matches[0]);
}

function hasLockedShellMarkup(html: string): boolean {
  return /\bclass=(["'])[^"']*\blocked-shell\b[^"']*\1/i.test(rawBodyMarkup(html));
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function expectTextOrder(text: string, labels: readonly string[], context: string): void {
  const normalizedText = normalizeText(text);
  const positions = labels.map((label) => ({
    label,
    index: normalizedText.indexOf(normalizeText(label)),
  }));

  positions.forEach(({ label, index }) => {
    expect(index, `${context} includes ${label}`).toBeGreaterThanOrEqual(0);
  });
  for (let index = 1; index < positions.length; index += 1) {
    expect(
      positions[index].index,
      `${positions[index].label} follows ${positions[index - 1].label} in ${context}`,
    ).toBeGreaterThan(positions[index - 1].index);
  }
}

function expectCleanRawLink(html: string, target: string, source: string): void {
  const escapedTarget = escapeRegExp(target);
  expect(html, `${source} links directly to ${target}`).toMatch(
    new RegExp(`<a\\b[^>]*href=["']${escapedTarget}["'][^>]*>`, 'i'),
  );
  expect(html, `${source} does not append query parameters to ${target}`).not.toMatch(
    new RegExp(`href=["']${escapedTarget}\\?`, 'i'),
  );
}

function expectNoRawLink(html: string, target: string, source: string): void {
  const escapedTarget = escapeRegExp(target);
  expect(html, `${source} omits reference-only link ${target}`).not.toMatch(
    new RegExp(`<a\\b[^>]*href=["']${escapedTarget}(?:[?#][^"']*)?["'][^>]*>`, 'i'),
  );
}

function extractRawLinkTexts(html: string, target: string): string[] {
  const escapedTarget = escapeRegExp(target);
  const pattern = new RegExp(`<a\\b[^>]*href=["']${escapedTarget}["'][^>]*>([\\s\\S]*?)<\\/a>`, 'gi');
  return Array.from(html.matchAll(pattern), (match) => rawVisibleText(match[1] || ''));
}

function extractRawLinkText(html: string, target: string): string {
  const escapedTarget = escapeRegExp(target);
  const anchorHtml = html.match(
    new RegExp(`<a\\b[^>]*href=["']${escapedTarget}["'][^>]*>([\\s\\S]*?)<\\/a>`, 'i'),
  )?.[1] || '';
  return rawVisibleText(anchorHtml);
}

let sitemapDateMap: Promise<Map<string, string>> | undefined;

async function expectSitemapModificationDate(
  request: APIRequestContext,
  route: string,
  schema: Record<string, unknown> | undefined,
): Promise<void> {
  sitemapDateMap ??= loadSitemapDateMap(BASE_URL, async (url) => {
    const response = await request.get(url);
    expect(response.status(), `sitemap status for ${url}`).toBe(200);
    return response.text();
  }, CANONICAL_BASE);
  const dates = await sitemapDateMap;
  expect(dates.has(route), `${route} is listed in the tested deployment's sitemap`).toBe(true);
  expect(
    schemaDateMatchesSitemap(schema, route, dates),
    `${route}: dateModified=${String(schema?.['dateModified'])}, sitemap lastmod=${dates.get(route) || '(omitted)'}`,
  ).toBe(true);
}

async function readRawHtml(request: any, path: string): Promise<string> {
  const response = await request.get(fullUrl(path));
  expect(response.status(), `status for ${path}`).toBe(200);
  return response.text();
}

function collectClientRuntimeIssues(page: Page): string[] {
  const issues: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      issues.push(msg.text());
    }
  });
  page.on('pageerror', (error) => {
    issues.push(error.message);
  });
  return issues;
}

function expectNoHydrationOrChunkIssues(issues: string[], path: string): void {
  // A production hydration mismatch surfaces as a plain TypeError from
  // hasSkipHydrationAttrOnRElement, not as an NG05xx message, so match it too.
  const relevant = issues.filter((message) =>
    /NG05|hydration|hydrate|hasAttribute|cannot read properties of null|chunkloaderror|dynamically imported module|loading chunk|module script failed/i.test(message),
  );
  expect(relevant, `hydration/chunk runtime issues on ${path}`).toEqual([]);
}

async function assertSsrBasics(
  page: Page,
  entry: {
    path: string;
    h1: string;
    detail?: boolean;
    expectNoMonaco?: boolean;
    premiumPreviewText?: string;
    listTestIdPrefix?: string;
    indexable?: boolean;
    singleHydratedH1?: boolean;
    bodyTextIncludes?: string[];
  },
) {
  const title = await page.title();
  expect(title).not.toBe(HOME_TITLE);

  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(canonical).toBe(expectedCanonical(entry.path));

  if (entry.indexable) {
    const robots = ((await page.locator('meta[name="robots"]').getAttribute('content')) || '').toLowerCase();
    expect(robots).not.toContain('noindex');
  }

  const h1Locator = page.locator('h1');
  const h1Count = await h1Locator.count();
  if (h1Count > 0) {
    const h1 = (await h1Locator.first().textContent())?.trim() || '';
    if (entry.detail) {
      expect(isSkeletonH1(h1)).toBe(false);
    }
    expect(h1).toContain(entry.h1);
  }

  await expect(page.locator('[data-testid="offline-banner"]')).toHaveCount(0);
  await expect(page.getByText(/Question not found/i)).toHaveCount(0);

  if (entry.detail) {
    await expect(page.getByText(/Loading question/i)).toHaveCount(0);
  }

  if (entry.listTestIdPrefix) {
    await expect(page.getByText(/Loading questions/i)).toHaveCount(0);
    const count = await page.locator(`[data-testid^="${entry.listTestIdPrefix}"]`).count();
    expect(count).toBeGreaterThan(0);
  }

  if (entry.premiumPreviewText) {
    await expect(page.getByTestId('premium-preview-summary')).toContainText(
      new RegExp(entry.premiumPreviewText, 'i'),
    );
  }

  if (entry.expectNoMonaco) {
    await expect(page.locator('script[src*="monaco"]')).toHaveCount(0);
    await expect(page.locator('script:has-text("monaco")')).toHaveCount(0);
  }

  for (const expectedText of entry.bodyTextIncludes || []) {
    await expect(page.getByText(new RegExp(expectedText, 'i')).first()).toHaveCount(1);
  }
}

async function assertHydratedBasics(
  page: Page,
  entry: {
    path: string;
    titleIncludes: string;
    h1: string;
    detail?: boolean;
    premiumPreviewText?: string;
    listTestIdPrefix?: string;
    indexable?: boolean;
    singleHydratedH1?: boolean;
    bodyTextIncludes?: string[];
    hydratedBodyTextIncludes?: string[];
  },
) {
  await expect(page).toHaveTitle(new RegExp(entry.titleIncludes, 'i'));

  await expect
    .poll(() => page.locator('link[rel="canonical"]').getAttribute('href'))
    .toBe(expectedCanonical(entry.path));

  if (entry.indexable) {
    await expect
      .poll(async () => ((await page.locator('meta[name="robots"]').getAttribute('content')) || '').toLowerCase())
      .not.toContain('noindex');
  }

  const h1 = (await page.locator('h1').first().textContent())?.trim() || '';
  expect(h1).toContain(entry.h1);

  if (entry.singleHydratedH1) {
    await expect
      .poll(() => page.locator('h1:visible').count())
      .toBe(1);
    await expect(page.locator('.guide-ssr-shell')).toHaveCount(0);
  }

  await expect(page.locator('[data-testid="offline-banner"]')).toHaveCount(0);
  await expect(page.getByText(/Question not found/i)).toHaveCount(0);
  if (entry.detail) {
    await expect(page.getByText(/Loading question/i)).toHaveCount(0);
  }

  if (entry.listTestIdPrefix) {
    await expect(page.getByText(/Loading questions/i)).toHaveCount(0);
    const count = await page.locator(`[data-testid^="${entry.listTestIdPrefix}"]`).count();
    expect(count).toBeGreaterThan(0);
  }

  if (entry.premiumPreviewText) {
    await expect(page.getByTestId('premium-preview-summary')).toContainText(
      new RegExp(entry.premiumPreviewText, 'i'),
    );
  }

  for (const expectedText of entry.hydratedBodyTextIncludes || entry.bodyTextIncludes || []) {
    await expect(page.getByText(new RegExp(expectedText, 'i')).first()).toHaveCount(1);
  }
}

test.describe('seo-ssr', () => {
  test.skip(
    !SSR_ENABLED,
    'SSR tests require prerender/SSR output (set PLAYWRIGHT_SSR=1 to force).',
  );

  test('framework coding pages prerender nothing of the live preview runtime', async ({ request }) => {
    // The preview frame, its host document and the runtimes written into it exist only in the browser.
    for (const path of ['/react/coding/react-counter', '/vue/coding/vue-counter', '/angular/coding/angular-counter-starter']) {
      const html = await readRawHtml(request, path);
      for (const marker of ['FA_PREVIEW_RENDER', 'FA_PREVIEW_LIFECYCLE', '__FA_PREVIEW_HOST', 'data-fa-vendor', 'blob:']) {
        expect(html.includes(marker), `${path} has ${marker}`).toBe(false);
      }
    }
  });

  test('public main schema modification dates match the served sitemap', async ({ request }) => {
    const cases = [
      { path: '/react/coding/react-counter', type: 'TechArticle' },
      { path: EVENT_LOOP_PATH, type: 'Article' },
      { path: AI_AGENT_RUN_INSPECTOR_PATH, type: 'Article' },
      { path: '/guides/interview-blueprint/intro', type: 'TechArticle' },
      { path: '/incidents/stale-search-race', type: 'LearningResource' },
      { path: '/tradeoffs/context-vs-zustand-vs-redux', type: 'LearningResource' },
      { path: '/react/interview-questions', type: 'CollectionPage' },
      { path: GOOGLE_PREVIEW_PATH, type: 'CollectionPage' },
    ];

    for (const entry of cases) {
      await test.step(entry.path, async () => {
        const html = await readRawHtml(request, entry.path);
        const schemas = extractRawJsonLdNodes(html).filter((node) =>
          node['@type'] === entry.type && node['url'] === expectedCanonical(entry.path),
        );
        expect(schemas, `${entry.path} has one canonical main schema`).toHaveLength(1);
        await expectSitemapModificationDate(request, entry.path, schemas[0]);
      });
    }
  });

  for (const surface of Object.keys(PRIORITY_LINK_SURFACES) as PriorityLinkSurface[]) {
    const { path, testId } = PRIORITY_LINK_SURFACES[surface];
    test(`priority page links are crawlable without JavaScript: ${path}`, async ({ browser }) => {
      const rawContext = await browser.newContext({ javaScriptEnabled: false });
      try {
        const rawPage = await rawContext.newPage();
        const response = await rawPage.goto(fullUrl(path), { waitUntil: 'domcontentloaded' });
        expect(response?.status()).toBe(200);

        const block = rawPage.getByTestId(testId);
        const links = priorityLinksFor(surface);
        await expect(block.locator('a')).toHaveCount(links.length);
        // Link audits only credit anchors that sit in page content, not in a navigation landmark.
        await expect(block.locator(
          'xpath=ancestor-or-self::*[self::nav or self::aside or self::header or self::footer]',
        )).toHaveCount(0);
        for (const { route, label } of links) {
          const link = block.locator(`a[href="${route}"]`);
          await expect(link).toHaveCount(1);
          await expect(link).toHaveAccessibleName(label);
          await expect(link).toBeVisible();
          await expect(link).not.toHaveAttribute('rel', /nofollow|sponsored|ugc/i);
        }
      } finally {
        await rawContext.close();
      }
    });
  }

  for (const entry of CONTEXTUAL_LINK_CASES) {
    test(`contextual links remain crawlable and navigable: ${entry.path}`, async ({ browser, page }) => {
      // Five viewports x every contextual link, each navigated and checked; the
      // /coding case exceeds the 60s default on GitHub runners.
      test.slow();
      const rawContext = await browser.newContext({ javaScriptEnabled: false });
      try {
        const rawPage = await rawContext.newPage();
        const response = await rawPage.goto(fullUrl(entry.path), { waitUntil: 'domcontentloaded' });
        expect(response?.status()).toBe(200);
        expect(response?.headers()['x-robots-tag'] || '').not.toMatch(/noindex|nofollow|none/i);
        await expect(rawPage.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical(entry.path));
        await expect(rawPage.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex|nofollow|none/i);
        if (entry.path === '/' || entry.path === '/coding') {
          const headerHub = entry.path === '/'
            ? rawPage.locator('[data-testid="marketing-header-primary-link"][href="/interview-questions"]')
            : rawPage.getByTestId('header-interview-hub');
          await expect(headerHub).toHaveCount(1);
          await expect(headerHub).toHaveAttribute('href', '/interview-questions');
          await expect(headerHub).toHaveAccessibleName('Interview Questions');
          await expect(headerHub).toBeVisible();
          await expect(headerHub).not.toHaveAttribute('rel', /nofollow|sponsored|ugc/i);
          // The prep menu ships every link in initial HTML and only toggles visibility.
          const prepMenu = rawPage
            .locator(entry.path === '/' ? 'app-marketing-header' : 'app-header')
            .locator('nav[aria-label="Interview prep"]');
          await expect(prepMenu).toHaveCount(1);
          await expect(prepMenu).toHaveAttribute('hidden', '');
          await expect(prepMenu).toBeHidden();
          for (const route of PREP_MENU_ROUTES) {
            const menuLink = prepMenu.locator(`a[href="${route}"]`);
            await expect(menuLink, `${entry.path} prep menu links ${route}`).toHaveCount(1);
            await expect(menuLink).not.toHaveAttribute('rel', /nofollow|sponsored|ugc/i);
          }
        }
        for (const { target, name } of entry.links) {
          const link = rawPage.locator(entry.content).locator(
            `a[href="${target}"], a[href^="${target}?"], a[href^="${target}#"]`,
          );
          await expect(link).toHaveCount(1);
          await expect(link).toHaveAttribute('href', target);
          await expect(link).toHaveAccessibleName(name);
          await expect(link).toBeVisible();
          await expect(link).not.toHaveAttribute('rel', /nofollow|sponsored|ugc/i);
        }
      } finally {
        await rawContext.close();
      }

      await page.addInitScript(() => {
        (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
      });
      // Exercise anonymous frontend navigation without production API requests or CV submissions.
      await page.route('https://api.frontendatlas.com/**', (route) => route.fulfill({
        status: route.request().url().includes('/auth/me') ? 401 : 200,
        contentType: 'application/json', body: '{}',
      }));
      const issues = collectClientRuntimeIssues(page);
      const documentRequests: string[] = [];
      page.on('request', (request) => {
        if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
          documentRequests.push(request.url());
        }
      });
      await page.goto(fullUrl(entry.path), { waitUntil: 'load' });
      if (entry.content === 'fa-guide-shell .content') {
        // Browser view initialization sets the active ToC entry after Angular has
        // attached the article's routerLink handlers to the prerendered content.
        await expect(page.locator('fa-guide-shell .toc a.active')).toHaveCount(1);
      }
      if (entry.path === '/coding') {
        // Before the list hydrates, these links are plain anchors, so a click would load the next page from the server.
        await page.waitForFunction(() => document.querySelector('app-coding-list')?.hasAttribute('ngh') === false);
      }

      for (const width of [360, 390, 834, 1366, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const { target, name } of entry.links) {
          const link = page.locator(entry.content).locator(`a[href="${target}"]`);
          await expect(link).toHaveCount(1);
          await expect(link).toHaveAttribute('href', target);
          await expect(link).toHaveAccessibleName(name);
          await link.scrollIntoViewIfNeeded();
          await expect(link).toBeVisible();
          const layout = await link.evaluate((element) => ({
            viewport: document.documentElement.clientWidth,
            documentWidth: document.documentElement.scrollWidth,
            // Inline anchors may wrap; each fragment must remain within the viewport.
            fragments: Array.from(element.getClientRects(), (rect) => ({ left: rect.left, right: rect.right })),
          }));
          expect(layout.documentWidth, `${entry.path} document at ${width}px`).toBeLessThanOrEqual(layout.viewport + 1);
          for (const fragment of layout.fragments) {
            expect(fragment.left, `${name} left edge at ${width}px`).toBeGreaterThanOrEqual(-1);
            expect(fragment.right, `${name} right edge at ${width}px`).toBeLessThanOrEqual(layout.viewport + 1);
          }

          const initialDocuments = documentRequests.length;
          expect(await link.evaluate((element) => (element as HTMLAnchorElement).tabIndex)).toBeGreaterThanOrEqual(0);
          await link.focus();
          await expect(link).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(page).toHaveURL(fullUrl(target));
          await expect(page.locator('h1').first()).toBeVisible();
          await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical(target));
          await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/i);
          expect(documentRequests, 'Angular navigation does not reload the document').toHaveLength(initialDocuments);
          await page.goBack();
          await expect(page).toHaveURL(fullUrl(entry.path));
          await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical(entry.path));
          expect(documentRequests, 'back navigation does not reload the document').toHaveLength(initialDocuments);
        }
      }
      expectNoHydrationOrChunkIssues(issues, entry.path);
    });
  }

  test('coding technology hub links follow the filter through reload and back, and stay out of formats view', async ({ page }) => {
    await page.addInitScript(() => {
      (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
    });
    await page.route('https://api.frontendatlas.com/**', (route) => route.fulfill({
      status: route.request().url().includes('/auth/me') ? 401 : 200,
      contentType: 'application/json', body: '{}',
    }));
    const issues = collectClientRuntimeIssues(page);
    const documentRequests: string[] = [];
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documentRequests.push(request.url());
    });
    const section = page.getByTestId('coding-tech-question-hubs');
    const hubLinks = section.getByRole('link');
    await page.goto(fullUrl('/coding'), { waitUntil: 'load' });
    await expect(section).toBeVisible();
    await expect(hubLinks).toHaveCount(7);
    // Static filters precede client bootstrap; resolved auth is rendered only in the browser.
    await expect(page.getByTestId('header-profile-button')).toBeVisible();
    await page.waitForLoadState('networkidle');

    // Use the visible top technology control, which remains available at every viewport. On a slow runner the list is
    // ready later than the header, and a click before that is lost, so click again until the filter answers.
    const javascriptFilter = page.getByRole('navigation', { name: 'Tech and category filters', exact: true })
      .getByRole('button', { name: 'JS JavaScript', exact: true });
    const isFiltered = (url: URL) => url.pathname === '/coding' && url.searchParams.get('tech') === 'javascript';
    await expect(async () => {
      if (!isFiltered(new URL(page.url()))) await javascriptFilter.click();
      await expect(page).toHaveURL(isFiltered, { timeout: 3_000 });
    }).toPass({ timeout: 30_000 });
    await expect(hubLinks).toHaveCount(1);
    await expect(hubLinks).toHaveAttribute('href', '/javascript/interview-questions');
    const filteredUrl = page.url();

    await page.reload({ waitUntil: 'load' });
    await expect(page).toHaveURL(filteredUrl);
    await expect(hubLinks).toHaveCount(1);
    await expect(hubLinks).toHaveAttribute('href', '/javascript/interview-questions');
    const initialDocuments = documentRequests.length;
    await hubLinks.focus();
    await expect(hubLinks).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(fullUrl('/javascript/interview-questions'));
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical('/javascript/interview-questions'));
    expect(documentRequests, 'filtered hub link uses Angular navigation').toHaveLength(initialDocuments);

    await page.goBack();
    await expect(page).toHaveURL(filteredUrl);
    await expect(hubLinks).toHaveCount(1);
    await expect(hubLinks).toHaveAttribute('href', '/javascript/interview-questions');
    expect(documentRequests, 'back restores the filtered list without a document reload').toHaveLength(initialDocuments);

    await page.goto(fullUrl('/coding?view=formats&category=ui'), { waitUntil: 'load' });
    await expect(page.getByRole('heading', { name: 'Practice Types', exact: true })).toBeVisible();
    await expect(section).toHaveCount(0);
    await expect(page.getByTestId('coding-priority-links')).toHaveCount(0);
    expectNoHydrationOrChunkIssues(issues, '/coding');
  });

  test('metadata repairs preserve literal HTML terms in SSR and client navigation', async ({ browser, page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const anchorPath = '/html/trivia/html-a-tag';
    const hrefPath = '/html/trivia/html-href-attribute';
    const anchorTitle = 'HTML <a> tag: navigation semantics, accessibility, and common pitfalls';
    const anchorDescription =
      'Learn when to use <a> for real navigation, how href/rel affect accessibility and SEO, and which common pitfalls break browser behavior.';
    const hrefTitle = 'HTML href Attribute: Definition, Uses & Examples';
    const hrefDescription =
      'Use href to set where a link or linked resource points: an absolute or relative URL, a #fragment, an email address, or a file.';

    const assertHead = async (target: Page, route: string, title: string, description: string) => {
      await expect(target).toHaveTitle(title);
      for (const [selector, content] of [
        ['meta[name="description"]', description],
        ['meta[property="og:title"]', title],
        ['meta[property="og:description"]', description],
        ['meta[name="twitter:title"]', title],
        ['meta[name="twitter:description"]', description],
      ]) {
        await expect(target.locator(selector)).toHaveCount(1);
        await expect(target.locator(selector)).toHaveAttribute('content', content);
      }
      await expect(target.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical(route));
      await expect(target.locator('meta[name="robots"]')).toHaveAttribute('content', 'index,follow');
    };

    const rawContext = await browser.newContext({ javaScriptEnabled: false });
    try {
      const rawPage = await rawContext.newPage();
      for (const [route, title, description] of [
        [anchorPath, anchorTitle, anchorDescription],
        [hrefPath, hrefTitle, hrefDescription],
      ]) {
        const response = await rawPage.goto(fullUrl(route), { waitUntil: 'domcontentloaded' });
        expect(response?.status()).toBe(200);
        await assertHead(rawPage, route, title, description);
      }
    } finally {
      await rawContext.close();
    }

    await page.addInitScript(() => {
      (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
    });
    // Keep this frontend-only check independent of production API availability.
    await page.route('https://api.frontendatlas.com/**', (route) => route.fulfill({
      status: 200, contentType: 'application/json', body: '{}',
    }));
    const documentRequests: string[] = [];
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
        documentRequests.push(request.url());
      }
    });
    await page.goto(anchorPath, { waitUntil: 'domcontentloaded' });
    await assertHead(page, anchorPath, anchorTitle, anchorDescription);
    await expect(page.locator('h1').first()).toHaveText('What is the use of the <a> tag?');
    const initialDocuments = documentRequests.length;
    await page.locator(`a.side-item[href="${hrefPath}"]:visible`).click();
    await expect(page).toHaveURL(fullUrl(hrefPath));
    await assertHead(page, hrefPath, hrefTitle, hrefDescription);
    expect(documentRequests).toHaveLength(initialDocuments);
    await page.goBack();
    await assertHead(page, anchorPath, anchorTitle, anchorDescription);
    expect(documentRequests).toHaveLength(initialDocuments);
  });

  test('GSC opportunity pages keep their SSR and hydrated ownership contracts', async ({ browser, page }) => {
    expect(GSC_OPPORTUNITY_CASES).toHaveLength(GSC_OPPORTUNITY_PATHS.size);

    const ssrContext = await browser.newContext({ javaScriptEnabled: false });
    const ssrPage = await ssrContext.newPage();
    for (const entry of GSC_OPPORTUNITY_CASES) {
      await ssrPage.goto(fullUrl(entry.path), { waitUntil: 'domcontentloaded' });
      await expect(ssrPage).toHaveTitle(new RegExp(entry.titleIncludes, 'i'));
      await assertSsrBasics(ssrPage, entry);
    }
    await ssrContext.close();

    await page.addInitScript(() => {
      (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
    });
    for (const entry of GSC_OPPORTUNITY_CASES) {
      await page.goto(entry.path, { waitUntil: 'domcontentloaded' });
      await expect
        .poll(async () => (await page.locator('h1').first().textContent())?.trim() || '', {
          timeout: 15000,
        })
        .toContain(entry.h1);
      await assertHydratedBasics(page, entry);
    }
  });

  test('CSS-only detail prep links keep CSS hub ownership in SSR and after hydration', async ({ page, request }) => {
    for (const entry of DETAIL_CTA_OWNERSHIP_CASES) {
      const rawHtml = await readRawHtml(request, entry.path);
      const rawPrepBridge = rawTestIdMarkup(rawHtml, entry.prepTestId);
      const rawRobots = normalizeText(extractRawMeta(rawHtml, 'robots')).replace(/\s+/g, '');

      expect(extractRawCanonical(rawHtml), `raw canonical for ${entry.path}`).toBe(expectedCanonical(entry.path));
      expect(rawRobots, `raw robots for ${entry.path}`).toBe('index,follow');
      expect(normalizeText(extractRawH1(rawHtml)), `raw H1 contract for ${entry.path}`).toContain(
        normalizeText(entry.h1),
      );
      expect(rawBodyMarkup(rawHtml).match(/<h1\b/gi) || [], `raw H1 count for ${entry.path}`).toHaveLength(1);
      expectCleanRawLink(rawPrepBridge, entry.techHub, entry.path);
      if (entry.keepsCombinedHub) {
        expectCleanRawLink(rawPrepBridge, '/html-css/interview-questions', entry.path);
      } else {
        expectNoRawLink(rawPrepBridge, '/html-css/interview-questions', entry.path);
      }
    }

    await page.addInitScript(() => {
      (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
    });
    const runtimeIssues = collectClientRuntimeIssues(page);

    for (const entry of DETAIL_CTA_OWNERSHIP_CASES) {
      await page.goto(entry.path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical(entry.path));
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index,follow');
      await expect(page.locator('h1').first()).toContainText(entry.h1);

      const prepBridge = page.getByTestId(entry.prepTestId);
      await expect(prepBridge).toHaveCount(1);
      await expect(prepBridge.locator(`a[href="${entry.techHub}"]`)).toHaveCount(1);
      if (entry.keepsCombinedHub) {
        await expect(prepBridge.locator('a[href="/html-css/interview-questions"]')).toHaveCount(1);
      } else {
        await expect(prepBridge.locator('a[href="/html-css/interview-questions"]')).toHaveCount(0);
      }
    }

    expectNoHydrationOrChunkIssues(runtimeIssues, 'HTML/CSS detail prep links');
  });

  test('SSR HTML renders correct shell + meta (JS disabled)', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    for (const entry of CASES) {
      await page.goto(fullUrl(entry.path), { waitUntil: 'domcontentloaded' });
      await assertSsrBasics(page, entry);
    }

    await context.close();
  });

  test('JavaScript event-loop SSR shell remains meaningful with JavaScript disabled', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    const entry = CASES.find((candidate) => candidate.path === EVENT_LOOP_PATH);

    expect(entry).toBeTruthy();
    await page.goto(fullUrl(EVENT_LOOP_PATH), { waitUntil: 'domcontentloaded' });
    await assertSsrBasics(page, entry!);

    await context.close();
  });

  test('raw coding hub gives a first visit two starts in plain words and leaves progress to the browser', async ({ request }) => {
    const html = await readRawHtml(request, '/coding');
    const text = rawVisibleTextPreserveCase(html);

    expect(text).toContain('New to coding interviews?');
    expect(text).toContain('Interview coming up?');
    expect(text).toContain('Start with Debounce');
    expect(text).not.toContain('Essential 60 #1');
    expect(text).not.toContain('high-signal');
    // Drafts and solved tasks live with the visitor: the server renders no Continue card and no progress view.
    expect(html).not.toContain('data-testid="coding-continue-card"');
    expect(html).not.toContain('data-testid="filter-progress"');
  });

  test('raw coding hub schema keeps the total count only on ItemList', async ({ request }) => {
    const html = await readRawHtml(request, '/coding');
    const nodes = extractRawJsonLdNodes(html);
    const collectionPages = nodes.filter((node) => node['@type'] === 'CollectionPage');
    const itemLists = nodes.filter((node) => node['@type'] === 'ItemList');

    expect(extractRawCanonical(html)).toBe(expectedCanonical('/coding'));
    expect(normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '')).toBe('index,follow');
    expect(collectionPages).toHaveLength(1);
    expect(collectionPages[0]).not.toHaveProperty('numberOfItems');
    expect(collectionPages[0].description).toBe(
      'Choose a challenge, write the solution in the browser, run tests, and review follow-up questions for JavaScript, React, Angular, Vue, HTML, or CSS.',
    );
    expect(itemLists).toHaveLength(1);

    const matchCount = rawVisibleText(html).match(/\b(\d+)\s+match(?:es)?\b/);
    expect(matchCount, 'the rendered catalog exposes its total result count').not.toBeNull();
    const total = Number(matchCount![1]);
    expect(total).toBeGreaterThan(0);
    expect(itemLists[0].numberOfItems).toBe(total);
    expect(itemLists[0].itemListElement).toHaveLength(Math.min(total, 50));
    itemLists[0].itemListElement.forEach((item: Record<string, any>, index: number) => {
      expect(item['@type']).toBe('ListItem');
      expect(item.position).toBe(index + 1);
      expect(item.name).toBeTruthy();
      const url = new URL(item.url);
      expect(url.origin).toBe(CANONICAL_BASE);
      expect(url.search).toBe('');
      expect(url.hash).toBe('');
    });
  });

  test('raw machine coding hub defines the round before its lists and serves the closed groups too', async ({ request }) => {
    const html = await readRawHtml(request, '/machine-coding');
    const definition = rawTestIdMarkup(html, 'machine-definition');
    const rounds = rawTestIdMarkup(html, 'machine-rounds');
    const questions = rawTestIdMarkup(html, 'machine-featured-questions');

    expect(extractRawCanonical(html)).toBe(expectedCanonical('/machine-coding'));
    expect(rawVisibleTextPreserveCase(definition)).toContain('A machine coding round is a timed interview where you build something that runs');
    expect(definition, 'the definition is open').not.toMatch(/<details\b/i);
    expectTextOrder(html, [
      'data-testid="machine-definition"',
      'data-testid="machine-rounds"',
      'data-testid="machine-featured-questions"',
      'data-testid="machine-rubric-section"',
    ], '/machine-coding');

    // The first and the last company, and the last card: the lists are whole without a click or JavaScript.
    expect(rounds.match(/data-testid="machine-round"/g)).toHaveLength(18);
    expectTextOrder(rawVisibleTextPreserveCase(rounds), ['Flipkart', '12 more companies', 'Eightfold', 'Companies with a full guide here'], 'the company list');
    expect(questions.match(/data-testid="machine-question-\d+"/g)).toHaveLength(20);
    expectCleanRawLink(questions, '/react/coding/react-transfer-list', '/machine-coding');

    // Clicked before hydration, a bare "#id" would open the home page because of <base href="/">.
    const jumps = Array.from(rawTestIdMarkup(html, 'machine-toc').matchAll(/href="([^"]*)"/g), (match) => match[1]);
    expect(jumps.length).toBeGreaterThan(0);
    for (const jump of jumps) {
      const [path, id] = jump.split('#');
      expect(path).toBe('/machine-coding');
      expect(html, `${jump} has a target`).toContain(`id="${id}"`);
    }
  });

  test('raw prerendered HTML carries premium index intent without paid-content exposure', async ({ request }) => {
    for (const entry of RAW_HTML_CASES) {
      const html = await readRawHtml(request, entry.path);
      const text = rawVisibleText(html);
      const searchableHtml = normalizeText(html.replace(/<[^>]+>/g, ' '));
      const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');

      expect(extractRawCanonical(html), `canonical for ${entry.path}`).toBe(expectedCanonical(entry.path));
      expect(text, `title/H1 text for ${entry.path}`).toContain(normalizeText(entry.titleText));

      if (entry.access === 'premium') {
        expect(robots, `robots for ${entry.path}`).toBe(entry.robots ?? 'noindex,follow');
        expect(hasLockedShellMarkup(html), `locked shell for ${entry.path}`).toBe(true);
        if (/\/coding\//.test(entry.path)) {
          // The coding lock page carries paywall markup: the article is not free and names its locked parts.
          const article = extractRawJsonLdNodes(html).find((node) => node['@type'] === 'TechArticle');
          expect(article?.isAccessibleForFree, `paywalled article for ${entry.path}`).toBe(false);
          expect(article?.hasPart, `paywall parts for ${entry.path}`).toEqual([
            { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.premium-locked' },
          ]);
        }
      } else {
        expect(robots, `robots for ${entry.path}`).not.toContain('noindex');
        expect(hasLockedShellMarkup(html), `no locked shell for ${entry.path}`).toBe(false);
      }

      for (const expectedText of entry.includeText || []) {
        expect(text, `raw HTML includes ${expectedText} on ${entry.path}`).toContain(normalizeText(expectedText));
      }

      for (const forbiddenText of entry.excludeText || []) {
        expect(searchableHtml, `raw HTML excludes paid text ${forbiddenText} on ${entry.path}`).not.toContain(
          normalizeText(forbiddenText),
        );
      }
    }
  });

  test('a free coding task names its first company in the strip and keeps the other companies and their report links for Premium', async ({ request }) => {
    // The task-page gating rule: a visitor reads one company; the strip is the page's one place for the reports, as
    // on the lock page, so no reports block repeats them half locked.
    const html = await readRawHtml(request, '/javascript/coding/js-debounce');
    expect(normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '')).not.toContain('noindex');
    expect(html).toContain('data-testid="company-strip"');
    expect(html).not.toContain('data-testid="question-sources"');
    // normalizeText lowercases, so every expectation below is lowercase too.
    const readable = normalizeText(readableVisitorText(html));
    expect(readable).toMatch(/reported in interviews at google and \w+ more companies/);
    for (const name of ['netflix', 'waymo', 'zalando', 'booking']) {
      expect(readable, `${name} readable on the free task page`).not.toContain(name);
    }
    for (const locked of ['https://www.jointaro.com/', 'https://prachub.com/', 'https://enginebogie.com/', 'https://leetcode.com/discuss/interview-experience/5501338/']) {
      expect(html, `report link ${locked} on the free task page`).not.toContain(`href="${locked}`);
    }
    expect(html).not.toContain('href="/companies/netflix/preview"');
    // The open company's guide keeps its link from the task in the server-rendered strip.
    expect(html).toContain('href="/companies/google/preview"');
    expect(readable).toContain('google frontend interview questions');
  });

  test('rewritten premium system designs expose exact SEO and schema without leaking the answer', async ({ request }) => {
    for (const entry of PREMIUM_SYSTEM_DESIGN_SEO_CASES) {
      const html = await readRawHtml(request, entry.path);
      const schemaNodes = extractRawJsonLdNodes(html);
      const schemaTypes = extractRawJsonLdTypes(html);
      const searchableHtml = normalizeText(html.replace(/<[^>]+>/g, ' '));

      expect(extractRawTitle(html)).toBe(entry.title);
      expect(extractRawH1(html)).toBe(entry.title);
      expect((rawBodyMarkup(html).match(/<h1\b/gi) || []).length).toBe(1);
      expect(extractRawMeta(html, 'description')).toBe(entry.description);
      expect(extractRawCanonical(html)).toBe(expectedCanonical(entry.path));
      expect(normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '')).toBe('noindex,follow');
      expect(hasLockedShellMarkup(html)).toBe(true);
      expect(searchableHtml).not.toContain(normalizeText(entry.paidText));
      expect(schemaTypes).toEqual(expect.arrayContaining(['BreadcrumbList', 'Article', 'LearningResource']));

      const article = schemaNodes.find((node) => node['@type'] === 'Article');
      expect(article).toMatchObject({
        '@id': expectedCanonical(entry.path),
        headline: entry.title,
        description: entry.description,
        url: expectedCanonical(entry.path),
        mainEntityOfPage: expectedCanonical(entry.path),
        isAccessibleForFree: false,
      });
      const learningResource = schemaNodes.find((node) => node['@type'] === 'LearningResource');
      expect(learningResource).toMatchObject({
        '@id': `${expectedCanonical(entry.path)}#learning-resource`,
        name: entry.title,
        url: expectedCanonical(entry.path),
        isAccessibleForFree: false,
      });
    }
  });

  test('raw premium progress-bar shell withholds the solution and stays out of the index', async ({ request }) => {
    const html = await readRawHtml(request, '/react/coding/react-progress-bar-thresholds');

    // The premium question panel is withheld from the initial HTML by design
    // (coding-mobile-reading.prod.spec.ts covers that contract), so only the
    // solution-leak, locked-shell and robots contracts remain here.
    expect(html).not.toContain('Functional state updates to avoid stale reads.');
    expect(hasLockedShellMarkup(html)).toBe(true);
    expect(normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '')).toBe('noindex,follow');
  });

  test('raw JavaScript async race title experiment changes only the search title contract', async ({ request }) => {
    const html = await readRawHtml(request, ASYNC_RACE_PATH);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');

    expect(extractRawTitle(html)).toBe(ASYNC_RACE_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(ASYNC_RACE_DESCRIPTION);
    expect(extractRawH1(html)).toBe(ASYNC_RACE_H1);
    expect(rawBodyMarkup(html).match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(ASYNC_RACE_PATH));
    expect(robots).toBe('index,follow');
  });

  test('raw JavaScript event-loop pilot exposes exact SEO, a meaningful lab shell, and supported schema', async ({ request }) => {
    const html = await readRawHtml(request, EVENT_LOOP_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const text = rawVisibleText(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(EVENT_LOOP_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(EVENT_LOOP_DESCRIPTION);
    expect(extractRawH1(html)).toBe(EVENT_LOOP_H1);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(EVENT_LOOP_PATH));
    expect(robots).toBe('index,follow');
    expect(hasLockedShellMarkup(html)).toBe(false);

    expectTextOrder(text, [
      'Interview quick answer',
      'Predict the browser event loop before you see the trace',
      'Interview focus',
      'Interview answer drill',
      'Full interview answer',
    ], 'raw JavaScript event-loop HTML');
    for (const expectedText of [
      'about 75 seconds',
      'Commit to an output order',
      'Current task',
      'render opportunity',
    ]) {
      expect(text, `event-loop raw HTML includes ${expectedText}`).toContain(
        normalizeText(expectedText),
      );
    }

    expect(schemaTypes).toContain('BreadcrumbList');
    expect(schemaTypes).toContain('Article');
    for (const forbiddenType of ['TechArticle', 'Question', 'Quiz', 'FAQPage', 'QAPage']) {
      expect(schemaTypes, `event-loop schema excludes ${forbiddenType}`).not.toContain(forbiddenType);
    }
    expect(JSON.stringify(schemaNodes)).not.toContain('"citation"');
    expect(JSON.stringify(schemaNodes)).not.toContain('"hasPart"');

    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(EVENT_LOOP_PATH),
      headline: `${EVENT_LOOP_H1} - ${TRIVIA_SCHEMA_HEADLINE_SUFFIX}`,
      description: EVENT_LOOP_DESCRIPTION,
      url: expectedCanonical(EVENT_LOOP_PATH),
      mainEntityOfPage: expectedCanonical(EVENT_LOOP_PATH),
      isAccessibleForFree: true,
    });
  });

  test('raw CSS sticky lab exposes exact SEO, useful no-JS diagnosis, the full answer, and supported schema', async ({ request }) => {
    const html = await readRawHtml(request, CSS_STICKY_LAB_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const text = rawVisibleText(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(CSS_STICKY_LAB_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(CSS_STICKY_LAB_DESCRIPTION);
    expect(extractRawH1(html)).toBe(CSS_STICKY_LAB_H1);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(CSS_STICKY_LAB_PATH));
    expect(robots).toBe('index,follow');
    expect(hasLockedShellMarkup(html)).toBe(false);
    expect(bodyMarkup).toContain('data-testid="css-sticky-debugging-lab-placeholder"');
    expect(bodyMarkup).not.toContain('<app-monaco-editor');

    expectTextOrder(text, [
      'Quick diagnosis',
      'Diagnose why position: sticky is not working',
      'Interview focus',
      'Interview answer drill',
      'CSS sticky failure modes, proof, and fixes',
    ], 'raw CSS sticky lab HTML');
    for (const expectedText of [
      'Missing inset',
      'Unexpected scroll container',
      'No travel room',
      'Flex or grid stretch',
      'Hidden behind another layer',
      'Inspect the ancestor chain in this order',
      'Broken and fixed example',
      'Sticky is not fixed',
      'When z-index is relevant',
      'Turn the diagnosis into assertions',
      'Summary',
    ]) {
      expect(text, `CSS sticky raw HTML includes ${expectedText}`).toContain(
        normalizeText(expectedText),
      );
    }

    expect(schemaTypes).toContain('BreadcrumbList');
    expect(schemaTypes).toContain('Article');
    for (const forbiddenType of [
      'TechArticle',
      'Question',
      'Quiz',
      'FAQPage',
      'QAPage',
      'HowTo',
      'SoftwareApplication',
    ]) {
      expect(schemaTypes, `CSS sticky schema excludes ${forbiddenType}`).not.toContain(
        forbiddenType,
      );
    }
    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(CSS_STICKY_LAB_PATH),
      headline: `${CSS_STICKY_LAB_H1} - ${TRIVIA_SCHEMA_HEADLINE_SUFFIX}`,
      description: CSS_STICKY_LAB_DESCRIPTION,
      url: expectedCanonical(CSS_STICKY_LAB_PATH),
      mainEntityOfPage: expectedCanonical(CSS_STICKY_LAB_PATH),
      isAccessibleForFree: true,
      datePublished: '2026-08-12T00:00:00.000Z',
    });
    await expectSitemapModificationDate(request, CSS_STICKY_LAB_PATH, article);
  });

  test('raw Angular change detection visualizer page exposes exact SEO, a crawlable lab shell, the full answer, and supported schema', async ({ request }) => {
    const html = await readRawHtml(request, ANGULAR_CD_VISUALIZER_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const text = rawVisibleText(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(ANGULAR_CD_VISUALIZER_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(ANGULAR_CD_VISUALIZER_DESCRIPTION);
    expect(extractRawH1(html)).toBe(ANGULAR_CD_VISUALIZER_H1);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(ANGULAR_CD_VISUALIZER_PATH));
    expect(robots).toBe('index,follow');
    expect(hasLockedShellMarkup(html)).toBe(false);
    expect(bodyMarkup).toContain('data-testid="angular-change-detection-visualizer-placeholder"');
    expect(bodyMarkup).not.toContain('<app-monaco-editor');
    for (const id of ANGULAR_CD_SCENARIO_IDS) {
      expect(bodyMarkup, `placeholder anchor ${id}`).toContain(`id="cd-scenario-${id}"`);
    }

    expectTextOrder(text, [
      'Direct answer',
      'Trace which components Angular checks after each trigger',
      'Interview focus',
      'Interview answer drill',
      'Trigger rules, zoneless migration, and DevTools proof',
    ], 'raw Angular change detection visualizer HTML');
    for (const expectedText of [
      'Array push with an OnPush list',
      'Service timer with an OnPush footer',
      'subscribe() without a mark',
      'Signal inside OnPush',
      'Zoneless timer',
      'Read the visualizer trace from the root',
      'Eager vs OnPush: the production decision',
      'Angular 22 made OnPush the default',
      'Why OnPush still updates after events and async work',
      'Compact trigger matrix',
      'Zoneless change detection: what changes',
      'Prove it with Angular DevTools',
      'Profiling-first debug checklist',
      'Run the production bugs next',
      'Summary',
    ]) {
      expect(text, `Angular change detection raw HTML includes ${expectedText}`).toContain(
        normalizeText(expectedText),
      );
    }

    expect(schemaTypes).toContain('BreadcrumbList');
    expect(schemaTypes).toContain('Article');
    for (const forbiddenType of [
      'TechArticle',
      'Question',
      'Quiz',
      'FAQPage',
      'QAPage',
      'HowTo',
      'SoftwareApplication',
    ]) {
      expect(schemaTypes, `Angular change detection schema excludes ${forbiddenType}`).not.toContain(
        forbiddenType,
      );
    }
    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(ANGULAR_CD_VISUALIZER_PATH),
      headline: `${ANGULAR_CD_VISUALIZER_H1} - ${TRIVIA_SCHEMA_HEADLINE_SUFFIX}`,
      description: ANGULAR_CD_VISUALIZER_DESCRIPTION,
      url: expectedCanonical(ANGULAR_CD_VISUALIZER_PATH),
      mainEntityOfPage: expectedCanonical(ANGULAR_CD_VISUALIZER_PATH),
      isAccessibleForFree: true,
    });
    await expectSitemapModificationDate(request, ANGULAR_CD_VISUALIZER_PATH, article);
  });

  test('raw RxJS overlap playground page keeps its frozen SEO, exposes the crawlable lab shell, and supported schema', async ({ request }) => {
    const html = await readRawHtml(request, RXJS_OVERLAP_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const text = rawVisibleText(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(RXJS_OVERLAP_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(RXJS_OVERLAP_DESCRIPTION);
    expect(extractRawH1(html)).toBe(RXJS_OVERLAP_H1);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(RXJS_OVERLAP_PATH));
    expect(robots).toBe('index,follow');
    expect(hasLockedShellMarkup(html)).toBe(false);
    expect(bodyMarkup).toContain('data-testid="rxjs-overlap-playground-placeholder"');
    expect(bodyMarkup).not.toContain('<app-monaco-editor');
    for (const id of RXJS_OVERLAP_SCENARIO_IDS) {
      expect(bodyMarkup, `placeholder anchor ${id}`).toContain(`id="overlap-scenario-${id}"`);
    }
    expect(extractRawLinkTexts(html, ANGULAR_HTTP_CANCELLATION_LAB_PATH)).toContain(
      normalizeText('Test what actually cancels an HttpClient request'),
    );

    expectTextOrder(text, [
      'Direct answer',
      'Run the same trigger stream through switchMap, mergeMap, concatMap, and exhaustMap',
      'Interview focus',
      'Interview answer drill',
      'Operator policies, timelines, and senior pitfalls',
    ], 'raw RxJS overlap playground HTML');
    for (const expectedText of [
      ...RXJS_OVERLAP_SEED_SENTENCES,
      'Typeahead search',
      'Save button double click',
      'Dashboard parallel loads',
      'Wizard step saves',
      'Bug: stale response wins',
      'Bug: second filter ignored',
      'Bug: switchMap, paid twice',
      'Core idea',
      'Run the stream yourself',
      'Senior pitfall #1: race conditions with mergeMap',
      'Summary',
    ]) {
      expect(text, `RxJS overlap raw HTML includes ${expectedText}`).toContain(normalizeText(expectedText));
    }

    expect(schemaTypes).toContain('BreadcrumbList');
    expect(schemaTypes).toContain('Article');
    for (const forbiddenType of ['TechArticle', 'Question', 'Quiz', 'FAQPage', 'QAPage', 'HowTo', 'SoftwareApplication']) {
      expect(schemaTypes, `RxJS overlap schema excludes ${forbiddenType}`).not.toContain(forbiddenType);
    }
    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(RXJS_OVERLAP_PATH),
      headline: `${RXJS_OVERLAP_H1} - ${TRIVIA_SCHEMA_HEADLINE_SUFFIX}`,
      description: RXJS_OVERLAP_DESCRIPTION,
      url: expectedCanonical(RXJS_OVERLAP_PATH),
      mainEntityOfPage: expectedCanonical(RXJS_OVERLAP_PATH),
      isAccessibleForFree: true,
    });
    await expectSitemapModificationDate(request, RXJS_OVERLAP_PATH, article);
  });

  test('raw OnPush debugging page links each bug story to a visualizer scenario', async ({ request }) => {
    const html = await readRawHtml(request, ANGULAR_CD_SIBLING_PATH);
    const text = rawVisibleText(html);

    expect(text).toContain(normalizeText('Run these bugs in the visualizer'));
    for (const id of ANGULAR_CD_SCENARIO_IDS) {
      const href = `${ANGULAR_CD_VISUALIZER_PATH}#cd-scenario-${id}`;
      expect(html, `sibling link to ${href}`).toMatch(
        new RegExp(`<a\\b[^>]*href=["']${escapeRegExp(href)}["'][^>]*>`, 'i'),
      );
    }
    expect(extractRawLinkTexts(html, ANGULAR_CD_VISUALIZER_PATH)).toContain(normalizeText('Angular change detection visualizer'));
  });

  test('raw Angular HttpClient cancellation lab exposes the complete public debugging answer and schema', async ({ request }) => {
    const html = await readRawHtml(request, ANGULAR_HTTP_CANCELLATION_LAB_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const answerMarkup = rawTestIdMarkup(html, 'trivia-full-answer');
    const text = rawVisibleText(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(ANGULAR_HTTP_CANCELLATION_LAB_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(ANGULAR_HTTP_CANCELLATION_LAB_DESCRIPTION);
    expect(extractRawH1(html)).toBe(ANGULAR_HTTP_CANCELLATION_LAB_H1);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(ANGULAR_HTTP_CANCELLATION_LAB_PATH));
    expect(robots).toBe('index,follow');
    expect(hasLockedShellMarkup(html)).toBe(false);

    expect(extractRawPropertyMeta(html, 'og:title')).toBe(ANGULAR_HTTP_CANCELLATION_LAB_TITLE);
    expect(extractRawPropertyMeta(html, 'og:description')).toBe(
      ANGULAR_HTTP_CANCELLATION_LAB_DESCRIPTION,
    );
    expect(extractRawMeta(html, 'twitter:title')).toBe(ANGULAR_HTTP_CANCELLATION_LAB_TITLE);
    expect(extractRawMeta(html, 'twitter:description')).toBe(
      ANGULAR_HTTP_CANCELLATION_LAB_DESCRIPTION,
    );

    for (const expectedText of [
      '15-second answer',
      'Cancellation behavior model',
      'RxJS subscription',
      'Browser transport',
      'UI commit',
      'Server work',
      ...ANGULAR_HTTP_CANCELLATION_LAB_SCENARIOS,
      'Browser DevTools',
      'finalize',
      'HttpTestingController',
      'TestRequest.cancelled',
      'http-cancellation.spec.ts',
      'Interview focus',
      'Interview answer drill',
    ]) {
      expect(text, `Angular cancellation raw HTML includes ${expectedText}`).toContain(
        normalizeText(expectedText),
      );
    }

    expectTextOrder(text, [
      '15-second answer',
      'Interview focus',
      'Interview answer drill',
      'Cancellation behavior model',
      'Cancellation patterns, proof, and production rules',
    ], 'raw Angular cancellation HTML');

    expect(text).not.toContain(normalizeText('Source check'));
    expect(bodyMarkup).not.toMatch(/\bclass=["'][^"']*\bsource-check\b[^"']*["']/i);
    expect(bodyMarkup).not.toContain('data-testid="trivia-prep-entry"');
    expect(bodyMarkup).not.toMatch(
      /href=["']\/javascript\/trivia\/js-async-race-conditions(?:[?#][^"']*)?["']/i,
    );

    for (const route of ANGULAR_HTTP_CANCELLATION_LAB_RESOURCES) {
      expectCleanRawLink(html, route, ANGULAR_HTTP_CANCELLATION_LAB_PATH);
      expect(
        (answerMarkup.match(new RegExp(`<a\\b[^>]*href=["']${escapeRegExp(route)}["']`, 'gi')) || [])
          .length,
        `${route} appears once in the visible raw answer`,
      ).toBe(1);
    }
    for (const source of ANGULAR_HTTP_CANCELLATION_LAB_SOURCES) {
      expectNoRawLink(bodyMarkup, source, ANGULAR_HTTP_CANCELLATION_LAB_PATH);
    }

    expect(schemaTypes).toContain('BreadcrumbList');
    expect(schemaTypes).toContain('Article');
    expect(schemaTypes).not.toContain('TechArticle');
    expect(schemaTypes).not.toContain('FAQPage');
    expect(schemaTypes).not.toContain('QAPage');
    expect(schemaTypes).not.toContain('Question');

    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(ANGULAR_HTTP_CANCELLATION_LAB_PATH),
      headline: `${ANGULAR_HTTP_CANCELLATION_LAB_H1} - ${TRIVIA_SCHEMA_HEADLINE_SUFFIX}`,
      description: ANGULAR_HTTP_CANCELLATION_LAB_DESCRIPTION,
      url: expectedCanonical(ANGULAR_HTTP_CANCELLATION_LAB_PATH),
      mainEntityOfPage: expectedCanonical(ANGULAR_HTTP_CANCELLATION_LAB_PATH),
      datePublished: '2026-01-25T00:00:00.000Z',
      isAccessibleForFree: true,
    });
    await expectSitemapModificationDate(request, ANGULAR_HTTP_CANCELLATION_LAB_PATH, article);
    expect(article).not.toHaveProperty('citation');
    expect(article).not.toHaveProperty('hasPart');
  });

  test('hydrated Angular HttpClient cancellation lab preserves metadata, interaction, and responsive containment', async ({ page }) => {
    await page.addInitScript(() => {
      (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
    });
    const runtimeIssues = collectClientRuntimeIssues(page);

    const response = await page.goto(ANGULAR_HTTP_CANCELLATION_LAB_PATH, {
      waitUntil: 'networkidle',
    });
    expect(response?.status()).toBe(200);
    await assertHydratedBasics(page, {
      path: ANGULAR_HTTP_CANCELLATION_LAB_PATH,
      titleIncludes: ANGULAR_HTTP_CANCELLATION_LAB_TITLE,
      h1: ANGULAR_HTTP_CANCELLATION_LAB_H1,
      detail: true,
      indexable: true,
      singleHydratedH1: true,
      bodyTextIncludes: [
        '15-second answer',
        'Interview focus',
        'Interview answer drill',
        'Cancellation behavior model',
        'Browser DevTools',
        'HttpTestingController',
      ],
    });

    const hydratedText = await page.getByTestId('trivia-detail-main').innerText();
    expectTextOrder(hydratedText, [
      '15-second answer',
      'Interview focus',
      'Interview answer drill',
      'Cancellation behavior model',
    ], 'hydrated Angular cancellation page');
    expect(normalizeText(hydratedText)).not.toContain(normalizeText('Source check'));

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      ANGULAR_HTTP_CANCELLATION_LAB_DESCRIPTION,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      ANGULAR_HTTP_CANCELLATION_LAB_TITLE,
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      ANGULAR_HTTP_CANCELLATION_LAB_DESCRIPTION,
    );
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
      'content',
      ANGULAR_HTTP_CANCELLATION_LAB_TITLE,
    );
    await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute(
      'content',
      ANGULAR_HTTP_CANCELLATION_LAB_DESCRIPTION,
    );

    const lab = page.getByTestId('angular-http-cancellation-lab');
    await expect(lab).toBeVisible();
    await expect(
      lab.locator('[role="group"][aria-labelledby="scenario-model-title"]'),
    ).toHaveCount(1);
    const liveResult = lab.locator('[aria-live="polite"]');
    await expect(liveResult).toHaveCount(1);
    await expect(lab.getByTestId('angular-http-cancellation-copy-suite')).toBeEnabled();

    for (const scenario of ANGULAR_HTTP_CANCELLATION_LAB_SCENARIOS) {
      await expect(lab.getByRole('button', { name: new RegExp(scenario, 'i') }).first()).toBeVisible();
    }

    const manualUnsubscribe = lab.getByRole('button', { name: /Manual unsubscribe/i }).first();
    const mergeMap = lab.getByRole('button', { name: /mergeMap/i }).first();
    await expect(manualUnsubscribe).toHaveAttribute('aria-pressed', 'true');
    await mergeMap.click();
    await expect(mergeMap).toHaveAttribute('aria-pressed', 'true');
    await expect(manualUnsubscribe).toHaveAttribute('aria-pressed', 'false');
    await lab.getByRole('button', { name: /Run model/i }).click();
    await expect(liveResult).not.toHaveText(/^\s*$/);

    for (const route of ANGULAR_HTTP_CANCELLATION_LAB_RESOURCES) {
      await expect(page.getByTestId('trivia-full-answer').locator(`a[href="${route}"]`)).toHaveCount(1);
    }
    await expect(
      page.locator('a[href^="/javascript/trivia/js-async-race-conditions"]'),
    ).toHaveCount(0);
    await expect(page.locator('.source-check')).toHaveCount(0);
    for (const source of ANGULAR_HTTP_CANCELLATION_LAB_SOURCES) {
      await expect(page.locator(`a[href="${source}"]`)).toHaveCount(0);
    }
    await expect(page.getByTestId('trivia-prep-entry')).toHaveCount(0);

    for (const viewport of [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 834, height: 1112 },
      { width: 1366, height: 900 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      const layout = await page.evaluate(() => {
        const labRoot = document.querySelector('[data-testid="angular-http-cancellation-lab"]');
        const detailRoot = document.querySelector('[data-testid="trivia-detail-main"]');
        const tables = Array.from(
          detailRoot?.querySelectorAll('[data-testid="trivia-full-answer"] table') || [],
        );
        const hasScrollProtection = (element: Element): boolean => {
          let parent = element.parentElement;
          while (parent && parent !== detailRoot) {
            const overflowX = getComputedStyle(parent).overflowX;
            if (overflowX === 'auto' || overflowX === 'scroll') return true;
            parent = parent.parentElement;
          }
          return (element as HTMLElement).scrollWidth <= (element as HTMLElement).clientWidth + 1;
        };
        return {
          documentOverflow:
            document.documentElement.scrollWidth - document.documentElement.clientWidth,
          labOverflow: labRoot
            ? (labRoot as HTMLElement).scrollWidth - (labRoot as HTMLElement).clientWidth
            : Number.POSITIVE_INFINITY,
          tableCount: tables.length,
          tablesProtected: tables.every((table) => hasScrollProtection(table)),
        };
      });

      expect(layout.documentOverflow, `document overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.labOverflow, `lab overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.tableCount, `decision/debug tables at ${viewport.width}px`).toBeGreaterThanOrEqual(2);
      expect(layout.tablesProtected, `table overflow protection at ${viewport.width}px`).toBe(true);
    }

    await page.waitForTimeout(300);
    expectNoHydrationOrChunkIssues(runtimeIssues, ANGULAR_HTTP_CANCELLATION_LAB_PATH);
  });

  test('raw React stale closure case files expose six review exercises and supported schema', async ({ request }) => {
    const html = await readRawHtml(request, STALE_CLOSURES_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const text = rawVisibleText(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(STALE_CLOSURES_TITLE);
    expect(extractRawH1(html)).toBe(STALE_CLOSURES_H1);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawMeta(html, 'description')).toBe(STALE_CLOSURES_DESCRIPTION);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(STALE_CLOSURES_PATH));
    expect(robots).toBe('index,follow');
    expect(hasLockedShellMarkup(html)).toBe(false);

    expect(extractRawPropertyMeta(html, 'og:title')).toBe(STALE_CLOSURES_TITLE);
    expect(extractRawPropertyMeta(html, 'og:description')).toBe(STALE_CLOSURES_DESCRIPTION);
    expect(extractRawMeta(html, 'twitter:title')).toBe(STALE_CLOSURES_TITLE);
    expect(extractRawMeta(html, 'twitter:description')).toBe(STALE_CLOSURES_DESCRIPTION);
    expect(text).toContain(normalizeText(STALE_CLOSURES_TRUST_NOTE));
    expect(text).toContain(normalizeText(STALE_CLOSURES_DIRECT_ANSWER_HEADING));
    expect(text).toContain(normalizeText('Callback contract'));
    expect(text).not.toContain(normalizeText('Source check'));

    const semanticHeadings = Array.from(
      bodyMarkup.matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi),
      (match) => rawVisibleText(match[2]),
    );
    const orderedContent = [
      STALE_CLOSURES_DIRECT_ANSWER_HEADING,
      'Interview focus',
      ...STALE_CLOSURES_SECTION_HEADINGS,
    ].map((label) => ({ label, index: semanticHeadings.indexOf(normalizeText(label)) }));

    orderedContent.forEach(({ label, index }) => {
      expect(index, `raw HTML includes semantic heading ${label}`).toBeGreaterThanOrEqual(0);
    });
    for (let index = 1; index < orderedContent.length; index += 1) {
      expect(
        orderedContent[index].index,
        `${orderedContent[index].label} follows ${orderedContent[index - 1].label}`,
      ).toBeGreaterThan(orderedContent[index - 1].index);
    }
    for (const heading of STALE_CLOSURES_SECTION_HEADINGS) {
      expect(semanticHeadings, `${heading} is a semantic H2/H3`).toContain(normalizeText(heading));
    }
    expectTextOrder(text, [
      STALE_CLOSURES_DIRECT_ANSWER_HEADING,
      'Interview focus',
      'Interview answer drill',
      'Callback contract',
    ], 'raw React stale closure HTML');

    for (const caseFile of STALE_CLOSURES_CASE_FILES) {
      expect(text, `${caseFile.title} is visible in raw HTML`).toContain(normalizeText(caseFile.title));
      expect(bodyMarkup, `${caseFile.id} is a visible fragment target`).toMatch(
        new RegExp(`\\bid=["']${escapeRegExp(caseFile.id)}["']`, 'i'),
      );
    }
    expect(
      (text.match(/choose the value-ownership contract/g) || []).length,
      'all six PR files expose a callback ownership contract',
    ).toBe(STALE_CLOSURES_CASE_FILES.length);
    expect(
      (bodyMarkup.match(/aria-label=["']minimal code change["']/gi) || []).length,
      'all six PR files expose a minimal diff',
    ).toBe(STALE_CLOSURES_CASE_FILES.length);
    expect(
      (text.match(/proof assertion/g) || []).length,
      'all six PR files expose a proof test',
    ).toBe(STALE_CLOSURES_CASE_FILES.length);

    const commonMisdiagnosisLabel = normalizeText('Common misdiagnosis');
    expect(
      (text.match(new RegExp(escapeRegExp(commonMisdiagnosisLabel), 'g')) || []).length,
      'raw HTML exposes exactly one common misdiagnosis per case file',
    ).toBe(STALE_CLOSURES_CASE_FILES.length);

    const caseStarts = STALE_CLOSURES_CASE_FILES.map((caseFile) => ({
      caseFile,
      index: bodyMarkup.search(new RegExp(`\\bid=["']${escapeRegExp(caseFile.id)}["']`, 'i')),
    }));
    caseStarts.forEach(({ caseFile, index }) => {
      expect(index, `raw HTML starts the ${caseFile.id} case fragment`).toBeGreaterThanOrEqual(0);
    });
    const caseSegments = caseStarts.map(({ caseFile, index }, caseIndex) => {
      const nextIndex = caseStarts[caseIndex + 1]?.index ?? bodyMarkup.length;
      const markup = bodyMarkup.slice(index, nextIndex);
      const visibleText = rawVisibleText(markup);
      expect(
        (visibleText.match(new RegExp(escapeRegExp(commonMisdiagnosisLabel), 'g')) || []).length,
        `${caseFile.id} exposes one visible Common misdiagnosis`,
      ).toBe(1);
      return { id: caseFile.id, markup };
    });

    const autosaveMarkup = caseSegments.find(({ id }) => id === 'pr-debounced-autosave')?.markup || '';
    const compactAutosaveText = rawVisibleTextPreserveCase(autosaveMarkup).replace(/\s+/g, '');
    expect(compactAutosaveText, 'autosave patch cancels retained debounce work on cleanup').toContain(
      'saveLater.cancel()',
    );
    let autosaveProofCursor = -1;
    const autosaveProofSteps = [
      'unmount();',
      'advanceTimersByTime(300);',
      "expect(onSave).not.toHaveBeenCalledWith('draftC');",
    ].map((step) => {
      const index = compactAutosaveText.indexOf(step, autosaveProofCursor + 1);
      autosaveProofCursor = index;
      return { step, index };
    });
    autosaveProofSteps.forEach(({ step, index }) => {
      expect(index, `autosave proof includes ${step}`).toBeGreaterThanOrEqual(0);
    });
    for (let index = 1; index < autosaveProofSteps.length; index += 1) {
      expect(
        autosaveProofSteps[index].index,
        `${autosaveProofSteps[index].step} follows ${autosaveProofSteps[index - 1].step}`,
      ).toBeGreaterThan(autosaveProofSteps[index - 1].index);
    }

    expectCleanRawLink(html, ASYNC_RACE_PATH, STALE_CLOSURES_PATH);
    expect(
      (bodyMarkup.match(
        /<a\b[^>]*href=["']\/javascript\/trivia\/js-async-race-conditions(?:[?#][^"']*)?["']/gi,
      ) || []).length,
      'React stale closure page preserves exactly one clean async-race bridge',
    ).toBe(1);
    for (const source of STALE_CLOSURES_OFFICIAL_SOURCES) {
      expectNoRawLink(bodyMarkup, source, STALE_CLOSURES_PATH);
    }

    expect(schemaTypes).toContain('BreadcrumbList');
    expect(schemaTypes).toContain('Article');
    expect(schemaTypes).not.toContain('TechArticle');
    expect(schemaTypes).not.toContain('FAQPage');
    expect(schemaTypes).not.toContain('QAPage');
    expect(schemaTypes).not.toContain('Question');
    expect(schemaTypes).not.toContain('Quiz');

    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(STALE_CLOSURES_PATH),
      headline: `${STALE_CLOSURES_H1} - ${TRIVIA_SCHEMA_HEADLINE_SUFFIX}`,
      description: STALE_CLOSURES_DESCRIPTION,
      url: expectedCanonical(STALE_CLOSURES_PATH),
      mainEntityOfPage: expectedCanonical(STALE_CLOSURES_PATH),
      datePublished: '2026-01-25T00:00:00.000Z',
      isAccessibleForFree: true,
    });
    await expectSitemapModificationDate(request, STALE_CLOSURES_PATH, article);
    expect(article).not.toHaveProperty('citation');
    expect(article).not.toHaveProperty('hasPart');
  });

  test('hydrated React stale closure case files preserve review contracts and responsive containment', async ({ page }) => {
    await page.addInitScript(() => {
      (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
    });
    const runtimeIssues = collectClientRuntimeIssues(page);

    const response = await page.goto(STALE_CLOSURES_PATH, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);
    await assertHydratedBasics(page, {
      path: STALE_CLOSURES_PATH,
      titleIncludes: STALE_CLOSURES_TITLE,
      h1: STALE_CLOSURES_H1,
      detail: true,
      indexable: true,
      singleHydratedH1: true,
      bodyTextIncludes: [
        STALE_CLOSURES_DIRECT_ANSWER_HEADING,
        'Interview focus',
        'Interview answer drill',
        'Callback contract',
        'React stale closure case files',
        'Diagnosis table',
        'Production code-review checklist',
        '30-second interview answer',
      ],
    });

    const hydratedText = await page.getByTestId('trivia-detail-main').innerText();
    expectTextOrder(hydratedText, [
      STALE_CLOSURES_DIRECT_ANSWER_HEADING,
      'Interview focus',
      'Interview answer drill',
      'Callback contract',
    ], 'hydrated React stale closure page');
    expect(normalizeText(hydratedText)).not.toContain(normalizeText('Source check'));

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      STALE_CLOSURES_DESCRIPTION,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', STALE_CLOSURES_TITLE);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      STALE_CLOSURES_DESCRIPTION,
    );
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', STALE_CLOSURES_TITLE);
    await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute(
      'content',
      STALE_CLOSURES_DESCRIPTION,
    );
    await expect(page.getByText(STALE_CLOSURES_TRUST_NOTE, { exact: true })).toBeVisible();

    const semanticHeadings = (await page.getByRole('heading').allTextContents()).map(normalizeText);
    const orderedLabels = [
      STALE_CLOSURES_DIRECT_ANSWER_HEADING,
      'Interview focus',
      ...STALE_CLOSURES_SECTION_HEADINGS,
    ];
    const positions = orderedLabels.map((label) => semanticHeadings.indexOf(normalizeText(label)));
    positions.forEach((position, index) => {
      expect(position, `hydrated page includes ${orderedLabels[index]}`).toBeGreaterThanOrEqual(0);
    });
    for (let index = 1; index < positions.length; index += 1) {
      expect(positions[index], `${orderedLabels[index]} follows ${orderedLabels[index - 1]}`).toBeGreaterThan(
        positions[index - 1],
      );
    }

    for (const heading of STALE_CLOSURES_SECTION_HEADINGS) {
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }
    for (const caseFile of STALE_CLOSURES_CASE_FILES) {
      await expect(page.locator(`#${caseFile.id}`)).toHaveCount(1);
      await expect(page.getByText(caseFile.title, { exact: false }).first()).toBeVisible();
    }
    await expect(
      page.getByRole('heading', {
        name: 'Choose the value-ownership contract',
        exact: true,
        includeHidden: true,
      }),
    ).toHaveCount(STALE_CLOSURES_CASE_FILES.length);
    await expect(page.locator('[aria-label="Minimal code change"]')).toHaveCount(
      STALE_CLOSURES_CASE_FILES.length,
    );
    await expect(page.getByText('Proof assertion', { exact: true })).toHaveCount(
      STALE_CLOSURES_CASE_FILES.length,
    );
    for (const source of STALE_CLOSURES_OFFICIAL_SOURCES) {
      await expect(page.locator(`a[href="${source}"]`)).toHaveCount(0);
    }
    await expect(page.locator(`a[href="${ASYNC_RACE_PATH}"]`)).toHaveCount(1);
    await expect(page.locator(`a[href^="${ASYNC_RACE_PATH}"]`)).toHaveCount(1);

    for (const viewport of [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 834, height: 1112 },
      { width: 1366, height: 900 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      const layout = await page.evaluate(() => {
        const main = document.querySelector('[data-testid="trivia-detail-main"]');
        const caseFiles = Array.from(
          main?.querySelectorAll('[data-testid^="case-file-pr-"]') || [],
        );
        const tables = Array.from(main?.querySelectorAll('table') || []);
        const codeBlocks = Array.from(main?.querySelectorAll('pre') || []);
        const hasHorizontalContainment = (element: Element): boolean => {
          if ((element as HTMLElement).scrollWidth <= (element as HTMLElement).clientWidth + 1) {
            return true;
          }
          let current: Element | null = element;
          while (current && current !== main) {
            const overflowX = getComputedStyle(current).overflowX;
            if (overflowX === 'auto' || overflowX === 'scroll') return true;
            current = current.parentElement;
          }
          return false;
        };
        return {
          documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          mainOverflow: main ? main.scrollWidth - main.clientWidth : 0,
          caseFileCount: caseFiles.length,
          tableCount: tables.length,
          codeBlockCount: codeBlocks.length,
          tablesContained: tables.every((table) => hasHorizontalContainment(table)),
          codeBlocksContained: codeBlocks.every((code) => hasHorizontalContainment(code)),
        };
      });

      expect(layout.documentOverflow, `document overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.mainOverflow, `main content overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.caseFileCount, `six case files at ${viewport.width}px`).toBe(
        STALE_CLOSURES_CASE_FILES.length,
      );
      expect(layout.tableCount, `diagnosis table at ${viewport.width}px`).toBeGreaterThanOrEqual(1);
      expect(layout.codeBlockCount, `case-file code at ${viewport.width}px`).toBeGreaterThanOrEqual(6);
      expect(layout.tablesContained, `table containment at ${viewport.width}px`).toBe(true);
      expect(layout.codeBlocksContained, `code containment at ${viewport.width}px`).toBe(true);
    }

    await page.waitForTimeout(300);
    expectNoHydrationOrChunkIssues(runtimeIssues, STALE_CLOSURES_PATH);
  });

  test('raw infinite scroll guide preserves its proven snippet while exposing the complete public design answer', async ({ request }) => {
    const html = await readRawHtml(request, INFINITE_SCROLL_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const text = rawVisibleText(html);
    const caseText = rawVisibleTextPreserveCase(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(INFINITE_SCROLL_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(INFINITE_SCROLL_SEO_DESCRIPTION);
    expect(extractRawH1(html)).toBe(INFINITE_SCROLL_H1);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(INFINITE_SCROLL_PATH));
    expect(robots).toBe('index,follow');

    for (const heading of INFINITE_SCROLL_SECTION_TITLES) {
      expect(text, `infinite scroll guide includes ${heading}`).toContain(normalizeText(heading));
      expect(bodyMarkup, `${heading} renders as a semantic H2`).toMatch(
        new RegExp(`<h2\\b[^>]*>\\s*${escapeRegExp(heading)}\\s*<\\/h2>`, 'i'),
      );
    }

    [
      'one-way, changing feed',
      'unknown total',
      'cursor pagination',
      'variable-height rows',
      'scroll restoration',
      'stable ordering',
      'ID deduplication',
      'duplicate sentinel',
      'AbortController',
      'request generation',
      'stale response',
      'anchor item and intra-item offset',
      'measurement cache',
      'overscan',
      'bounded data cache',
      'aria-busy',
      'status announcements',
      'visible Load More',
      'item permalinks',
      'sequential links',
      'DOM node count',
      'long tasks',
      'duplicates, gaps',
    ].forEach((expectedText) => {
      expect(text, `infinite scroll guide includes ${expectedText}`).toContain(normalizeText(expectedText));
    });

    for (const resourcePath of INFINITE_SCROLL_INTERNAL_RESOURCES) {
      expectCleanRawLink(html, resourcePath, INFINITE_SCROLL_PATH);
    }
    for (const sourceUrl of INFINITE_SCROLL_OFFICIAL_SOURCES) {
      expectCleanRawLink(html, sourceUrl, INFINITE_SCROLL_PATH);
    }

    expect(caseText).not.toContain('**');
    expect(hasLockedShellMarkup(html)).toBe(false);
    expect(bodyMarkup).not.toMatch(/<app-locked-preview\b/i);
    expect(caseText).not.toContain('View pricing');

    ['BreadcrumbList', 'Article', 'LearningResource'].forEach((type) => {
      expect(schemaTypes, `JSON-LD includes ${type}`).toContain(type);
    });
    expect(schemaTypes).not.toContain('FAQPage');

    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(INFINITE_SCROLL_PATH),
      headline: INFINITE_SCROLL_H1,
      description: INFINITE_SCROLL_SEO_DESCRIPTION,
      url: expectedCanonical(INFINITE_SCROLL_PATH),
      mainEntityOfPage: expectedCanonical(INFINITE_SCROLL_PATH),
      datePublished: '2025-11-22T00:00:00.000Z',
      isAccessibleForFree: true,
    });
    await expectSitemapModificationDate(request, INFINITE_SCROLL_PATH, article);

    const learningResource = schemaNodes.find((node) => node['@type'] === 'LearningResource');
    expect(learningResource).toMatchObject({
      '@id': `${expectedCanonical(INFINITE_SCROLL_PATH)}#learning-resource`,
      name: INFINITE_SCROLL_H1,
      description: INFINITE_SCROLL_CATALOG_DESCRIPTION,
      url: expectedCanonical(INFINITE_SCROLL_PATH),
      isAccessibleForFree: true,
    });
  });

  test('raw AI agent run inspector is indexable and exposes the complete free design answer', async ({ request }) => {
    const html = await readRawHtml(request, AI_AGENT_RUN_INSPECTOR_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const text = rawVisibleText(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(AI_AGENT_RUN_INSPECTOR_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(AI_AGENT_RUN_INSPECTOR_SEO_DESCRIPTION);
    expect(extractRawH1(html)).toBe(AI_AGENT_RUN_INSPECTOR_TITLE);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(AI_AGENT_RUN_INSPECTOR_PATH));
    expect(robots).toBe('index,follow');
    expect(hasLockedShellMarkup(html)).toBe(false);

    [
      'nested agent turns',
      'A compact mental model',
      'Six concepts to keep separate',
      'Worked example: follow one run through the reducer',
      'Event-by-event reconciliation',
      'denied v4 from another tab',
      'Idempotent merge algorithm',
      'approval.requested',
      'Human-in-the-loop approval UI races',
      'Accessible virtualized treegrid',
      'Mobile and overflow resilience',
      'Interview answer checkpoint',
    ].forEach((expectedText) => {
      expect(text, `agent run inspector includes ${expectedText}`).toContain(normalizeText(expectedText));
    });

    [
      'AI agent trace viewer',
      'AI agent observability UI',
      'agent execution trace',
      'tool call inspector',
      'human-in-the-loop approval UI',
      'real-time trace streaming',
      'OpenTelemetry GenAI agent spans',
      'virtualized treegrid',
    ].forEach((phrase) => {
      const normalizedPhrase = normalizeText(phrase);
      // Architecture diagrams inside <pre> legitimately repeat component names,
      // so the keyword-stuffing guard only counts prose.
      const proseText = rawVisibleText(html.replace(/<pre\b[\s\S]*?<\/pre>/gi, ''));
      const occurrenceCount = proseText.split(normalizedPhrase).length - 1;
      expect(occurrenceCount, `${phrase} appears once without keyword stuffing`).toBe(1);
    });

    ['BreadcrumbList', 'Article', 'LearningResource'].forEach((type) => {
      expect(schemaTypes, `JSON-LD includes ${type}`).toContain(type);
    });
    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(AI_AGENT_RUN_INSPECTOR_PATH),
      headline: AI_AGENT_RUN_INSPECTOR_TITLE,
      description: AI_AGENT_RUN_INSPECTOR_SEO_DESCRIPTION,
      url: expectedCanonical(AI_AGENT_RUN_INSPECTOR_PATH),
      mainEntityOfPage: expectedCanonical(AI_AGENT_RUN_INSPECTOR_PATH),
      datePublished: '2026-07-28T00:00:00.000Z',
      isAccessibleForFree: true,
    });
    await expectSitemapModificationDate(request, AI_AGENT_RUN_INSPECTOR_PATH, article);
  });

  test('raw offline email client exposes exact indexable SEO and the complete free answer', async ({ request }) => {
    const html = await readRawHtml(request, OFFLINE_EMAIL_CLIENT_PATH);
    const bodyMarkup = rawBodyMarkup(html);
    const text = rawVisibleText(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(OFFLINE_EMAIL_CLIENT_SEO_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(OFFLINE_EMAIL_CLIENT_SEO_DESCRIPTION);
    expect(extractRawH1(html)).toBe(OFFLINE_EMAIL_CLIENT_H1);
    expect(bodyMarkup.match(/<h1\b/gi) || []).toHaveLength(1);
    expect(bodyMarkup).toMatch(
      /<pre\b[^>]*class=["'][^"']*\bsd-code\b[^"']*["'][^>]*>\s*<code\b[^>]*>[\s\S]*?type MailboxSnapshot/i,
    );
    expect(bodyMarkup).not.toMatch(/<app-monaco-editor\b/i);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(OFFLINE_EMAIL_CLIENT_PATH));
    expect(robots).toBe('index,follow');
    expect(hasLockedShellMarkup(html)).toBe(false);
    expect(bodyMarkup).not.toMatch(/<app-locked-preview\b/i);

    [
      'Gmail frontend system design',
      'not a confirmed or leaked Google interview question',
      'Worked example: the send succeeds and the response disappears',
      'One reply across cache, outbox, and mailbox sync',
      'clientCommandId',
      'expired cursor',
      'remote image',
      'Design review checkpoint',
    ].forEach((expectedText) => {
      expect(text, `offline email client includes ${expectedText}`).toContain(normalizeText(expectedText));
    });

    ['BreadcrumbList', 'Article', 'LearningResource'].forEach((type) => {
      expect(schemaTypes, `JSON-LD includes ${type}`).toContain(type);
    });
    const article = schemaNodes.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      '@id': expectedCanonical(OFFLINE_EMAIL_CLIENT_PATH),
      headline: OFFLINE_EMAIL_CLIENT_H1,
      description: OFFLINE_EMAIL_CLIENT_SEO_DESCRIPTION,
      url: expectedCanonical(OFFLINE_EMAIL_CLIENT_PATH),
      mainEntityOfPage: expectedCanonical(OFFLINE_EMAIL_CLIENT_PATH),
      datePublished: '2026-07-29T00:00:00.000Z',
      isAccessibleForFree: true,
    });
    await expectSitemapModificationDate(request, OFFLINE_EMAIL_CLIENT_PATH, article);
    const learningResource = schemaNodes.find((node) => node['@type'] === 'LearningResource');
    expect(learningResource).toMatchObject({
      '@id': `${expectedCanonical(OFFLINE_EMAIL_CLIENT_PATH)}#learning-resource`,
      name: OFFLINE_EMAIL_CLIENT_H1,
      description: OFFLINE_EMAIL_CLIENT_CATALOG_DESCRIPTION,
      url: expectedCanonical(OFFLINE_EMAIL_CLIENT_PATH),
      isAccessibleForFree: true,
      educationalLevel: 'senior',
    });
  });

  test('hydrated AI agent run inspector keeps its indexable metadata and full free content', async ({ page }) => {
    await page.addInitScript(() => {
      (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
    });
    const runtimeIssues = collectClientRuntimeIssues(page);

    const response = await page.goto(AI_AGENT_RUN_INSPECTOR_PATH, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(AI_AGENT_RUN_INSPECTOR_TITLE);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      expectedCanonical(AI_AGENT_RUN_INSPECTOR_PATH),
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      AI_AGENT_RUN_INSPECTOR_SEO_DESCRIPTION,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index,follow');
    await expect(page.locator('h1')).toHaveText(AI_AGENT_RUN_INSPECTOR_TITLE);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.locked-card')).toHaveCount(0);
    await openCollapsedDetails(page);
    await expect(page.getByText('Idempotent merge algorithm', { exact: true })).toBeVisible();
    await expect(page.getByText('Worked example: follow one run through the reducer', { exact: true })).toBeVisible();
    await expect(page.getByText('Event-by-event reconciliation', { exact: true })).toBeVisible();
    await expect(page.getByText('Accessible virtualized treegrid', { exact: true })).toBeVisible();
    await expect(page.getByText('Interview answer checkpoint', { exact: true })).toBeVisible();

    await page.waitForTimeout(300);
    expectNoHydrationOrChunkIssues(runtimeIssues, AI_AGENT_RUN_INSPECTOR_PATH);
  });

  test('infinite scroll guide keeps decision tables usable without page overflow at target widths', async ({ page }) => {
    const runtimeIssues = collectClientRuntimeIssues(page);
    const viewports = [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 834, height: 1112 },
      { width: 1366, height: 900 },
      { width: 1440, height: 900 },
    ];

    await page.setViewportSize(viewports[0]);
    const response = await page.goto(INFINITE_SCROLL_PATH, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(INFINITE_SCROLL_H1);
    const expectedTableCount = await page.locator('.sd-table-scroll').count();
    expect(expectedTableCount).toBeGreaterThanOrEqual(4);

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      const layout = await page.evaluate(() => {
        const main = document.querySelector<HTMLElement>('.sdl-center');
        const tableScrollers = Array.from(document.querySelectorAll<HTMLElement>('.sd-table-scroll'));
        return {
          documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          mainOverflow: main ? main.scrollWidth - main.clientWidth : Number.POSITIVE_INFINITY,
          h1Count: document.querySelectorAll('h1').length,
          tables: tableScrollers.map((scroller) => ({
            clientWidth: scroller.clientWidth,
            scrollWidth: scroller.scrollWidth,
            overflowX: getComputedStyle(scroller).overflowX,
          })),
        };
      });

      expect(layout.documentOverflow, `document overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.mainOverflow, `main content overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.h1Count, `single H1 at ${viewport.width}px`).toBe(1);
      expect(layout.tables, `decision tables at ${viewport.width}px`).toHaveLength(expectedTableCount);
      layout.tables.forEach((table, index) => {
        expect(table.clientWidth, `table ${index + 1} has a usable viewport at ${viewport.width}px`).toBeGreaterThan(0);
        expect(table.scrollWidth, `table ${index + 1} contains its content at ${viewport.width}px`).toBeGreaterThanOrEqual(
          table.clientWidth,
        );
        expect(['auto', 'scroll'], `table ${index + 1} scroll behavior at ${viewport.width}px`).toContain(
          table.overflowX,
        );
      });

      if (viewport.width <= 390) {
        expect(
          layout.tables.some((table) => table.scrollWidth > table.clientWidth),
          `at least one decision table scrolls horizontally at ${viewport.width}px`,
        ).toBe(true);
      }
    }

    await page.waitForTimeout(300);
    expectNoHydrationOrChunkIssues(runtimeIssues, INFINITE_SCROLL_PATH);
  });

  test('raw OpenAI company preview is indexable, crawlable, and free of premium leakage', async ({ request }) => {
    const html = await readRawHtml(request, '/companies/openai/preview');
    const text = rawVisibleText(html);
    const caseText = rawVisibleTextPreserveCase(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe('OpenAI Frontend Interview: 15 Reported Questions + Prep Guide');
    expect(extractRawMeta(html, 'description')).toBe(
      'OpenAI frontend interview: the recruiter call, a two-part screen with a ChatGPT-in-a-text-area design, the agentic option and 15 reported questions.',
    );
    expect(extractRawH1(html)).toBe('OpenAI Frontend Interview Questions');
    expect(extractRawCanonical(html)).toBe(expectedCanonical('/companies/openai/preview'));
    expect(robots).toBe('index,follow');
    expect(schemaTypes).toContain('CollectionPage');
    expect(schemaTypes).toContain('BreadcrumbList');
    // The reported-question list replaced the prompt cards: the questions after the first stay in the page, locked.
    expect(schemaTypes).not.toContain('ItemList');
    expect(html).toMatch(/<span\b(?=[^>]*\bcq-row__question\b)(?=[^>]*\bpremium-locked\b)(?=[^>]*\bdata-nosnippet\b)[^>]*>/);

    [
      'Public OpenAI prep guide',
      'questions candidates reported',
      'Scope ChatGPT in a text area before you draw components',
      'A 7-day OpenAI frontend interview preparation plan',
      'Free practice for the open question',
      'unlock the full openai practice set',
      'Sources (',
    ].forEach((expectedText) => {
      expect(text, `OpenAI preview includes ${expectedText}`).toContain(normalizeText(expectedText));
    });

    expect(caseText).toContain('OpenAI has confirmed none of them.');
    expect(caseText).toContain('OpenAI');
    expect(caseText).not.toContain('Openai');
    expect(caseText).not.toContain('Chat UI with Streaming Response');
    expect(caseText).not.toContain('AI UX Resilience and Control Patterns');

    const companiesHtml = await readRawHtml(request, '/companies');
    expect(companiesHtml).toMatch(/<a\b[^>]*href=["']\/companies\/openai\/preview["'][^>]*>/i);
    expect(companiesHtml).not.toMatch(/href=["']\/companies\/openai\/preview\?/i);
  });

  test('raw Google company preview exposes the complete public guide, schema, and crawlable links', async ({ request }) => {
    test.setTimeout(120_000);

    const html = await readRawHtml(request, GOOGLE_PREVIEW_PATH);
    const text = rawVisibleText(html);
    const caseText = rawVisibleTextPreserveCase(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(GOOGLE_PREVIEW_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(GOOGLE_PREVIEW_DESCRIPTION);
    expect(extractRawPropertyMeta(html, 'og:title')).toBe(GOOGLE_PREVIEW_TITLE);
    expect(extractRawPropertyMeta(html, 'og:description')).toBe(GOOGLE_PREVIEW_DESCRIPTION);
    expect(extractRawMeta(html, 'twitter:title')).toBe(GOOGLE_PREVIEW_TITLE);
    expect(extractRawMeta(html, 'twitter:description')).toBe(GOOGLE_PREVIEW_DESCRIPTION);
    expect(extractRawH1(html)).toBe(GOOGLE_PREVIEW_H1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(GOOGLE_PREVIEW_PATH));
    expect(robots).toBe('index,follow');

    [
      'Public Google prep guide',
      '65 reported questions',
      'What to study first for a Google frontend interview',
      'questions candidates reported',
      'Google Googleyness interview for front-end engineers: what it is and what was asked',
      'Walk through the open question: a depth-first walk over HTML nodes',
      'A 7-day Google frontend interview preparation plan',
      'Common Google frontend interview preparation questions',
      'Free public practice',
      // The press report behind the 2026 pilot is listed with the sources; its link opens with a free account.
      'Business Insider report, May 2026',
    ].forEach((expectedText) => {
      expect(text, `Google preview includes ${expectedText}`).toContain(normalizeText(expectedText));
    });

    expect(caseText).toContain('We reworded each one, and Google has confirmed none.');
    expect(caseText).not.toContain('47 known questions');
    expect(caseText).not.toContain('Curry Function');
    expect(caseText).not.toContain('Image Slider (Dots + Previous/Next)');
    // The reported-question list replaced the prompt cards: the questions after the first stay in the page, locked.
    expect(html).toMatch(/<span\b(?=[^>]*\bcq-row__question\b)(?=[^>]*\bpremium-locked\b)(?=[^>]*\bdata-nosnippet\b)[^>]*>/);

    for (const resourcePath of GOOGLE_PREVIEW_RESOURCES) {
      expectCleanRawLink(html, resourcePath, GOOGLE_PREVIEW_PATH);
    }

    ['Organization', 'WebSite', 'CollectionPage', 'BreadcrumbList'].forEach((type) => {
      expect(schemaTypes, `JSON-LD includes ${type}`).toContain(type);
    });
    expect(schemaTypes).not.toContain('ItemList');

    const collectionPage = schemaNodes.find((node) => node['@type'] === 'CollectionPage');
    expect(collectionPage).toMatchObject({
      '@id': `${expectedCanonical(GOOGLE_PREVIEW_PATH)}#collection`,
      url: expectedCanonical(GOOGLE_PREVIEW_PATH),
      name: GOOGLE_PREVIEW_TITLE,
      headline: GOOGLE_PREVIEW_H1,
      description: GOOGLE_PREVIEW_DESCRIPTION,
      inLanguage: 'en',
      isAccessibleForFree: false,
      hasPart: [{ '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.premium-locked' }],
    });
    expect(collectionPage?.mainEntity).toBeUndefined();
    await expectSitemapModificationDate(request, GOOGLE_PREVIEW_PATH, collectionPage);

    const breadcrumb = schemaNodes.find((node) => node['@type'] === 'BreadcrumbList');
    expect(breadcrumb).toBeTruthy();
    expect((breadcrumb?.['itemListElement'] || []).map((item: any) => item.name)).toEqual([
      'FrontendAtlas',
      'Company Frontend Interview Questions',
      GOOGLE_PREVIEW_H1,
    ]);

    for (const resourcePath of GOOGLE_PREVIEW_RESOURCES) {
      const resourceHtml = await readRawHtml(request, resourcePath);
      const resourceRobots = normalizeText(extractRawMeta(resourceHtml, 'robots')).replace(/\s+/g, '');
      expect(extractRawCanonical(resourceHtml), `self-canonical for ${resourcePath}`).toBe(
        expectedCanonical(resourcePath),
      );
      expect(resourceRobots, `indexable robots for ${resourcePath}`).not.toContain('noindex');
      expect(hasLockedShellMarkup(resourceHtml), `unlocked raw page for ${resourcePath}`).toBe(false);
    }

    for (const inbound of GOOGLE_PREVIEW_INBOUND_PAGES) {
      const sourceHtml = await readRawHtml(request, inbound.path);
      expectCleanRawLink(sourceHtml, GOOGLE_PREVIEW_PATH, inbound.path);
      const anchorTexts = extractRawLinkTexts(sourceHtml, GOOGLE_PREVIEW_PATH);
      expect(
        anchorTexts.some((anchorText) => anchorText.includes(normalizeText(inbound.anchor))),
        `anchor text on ${inbound.path}: ${anchorTexts.join(' | ')}`,
      ).toBe(true);
    }
  });

  test('raw Netflix company preview exposes the complete public guide, schema, and crawlable links', async ({ request }) => {
    test.setTimeout(120_000);

    const html = await readRawHtml(request, NETFLIX_PREVIEW_PATH);
    const text = rawVisibleText(html);
    const caseText = rawVisibleTextPreserveCase(html);
    const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
    const schemaNodes = extractRawJsonLdNodes(html);
    const schemaTypes = extractRawJsonLdTypes(html);

    expect(extractRawTitle(html)).toBe(NETFLIX_PREVIEW_TITLE);
    expect(extractRawMeta(html, 'description')).toBe(NETFLIX_PREVIEW_DESCRIPTION);
    expect(extractRawPropertyMeta(html, 'og:title')).toBe(NETFLIX_PREVIEW_TITLE);
    expect(extractRawPropertyMeta(html, 'og:description')).toBe(NETFLIX_PREVIEW_DESCRIPTION);
    expect(extractRawMeta(html, 'twitter:title')).toBe(NETFLIX_PREVIEW_TITLE);
    expect(extractRawMeta(html, 'twitter:description')).toBe(NETFLIX_PREVIEW_DESCRIPTION);
    expect(extractRawH1(html)).toBe(NETFLIX_PREVIEW_H1);
    expect(extractRawCanonical(html)).toBe(expectedCanonical(NETFLIX_PREVIEW_PATH));
    expect(robots).toBe('index,follow');

    [
      'Public Netflix prep guide',
      'questions candidates reported',
      // The culture decoder and its drill render on the server, with the questions a visitor cannot pick yet.
      'Netflix culture interview for frontend engineers: what the memo asks for and what was asked',
      'Practise one question',
      'Tell me about a tough decision you had to make quickly when circumstances changed.',
      'Three Netflix engineering groups to practise against',
      'Walk through filtering API results as the user types',
      'A 7-day Netflix frontend interview preparation plan',
      'Common Netflix frontend interview preparation questions',
      'Build the underlying skills with free practice',
      'Sources (',
    ].forEach((expectedText) => {
      expect(text, `Netflix preview includes ${expectedText}`).toContain(normalizeText(expectedText));
    });

    expect(caseText).toContain('Netflix has confirmed none of them.');
    expect(caseText).not.toContain('47 known questions');
    expect(caseText).not.toContain('Curry Function');
    expect(caseText).not.toContain('Toast Notification System');
    expect(caseText).not.toContain('Try free challenge');
    // The reported-question list replaced the prompt cards: the questions after the first stay in the page, locked.
    expect(html).toMatch(/<span\b(?=[^>]*\bcq-row__question\b)(?=[^>]*\bpremium-locked\b)(?=[^>]*\bdata-nosnippet\b)[^>]*>/);

    for (const resourcePath of NETFLIX_PREVIEW_RESOURCES) {
      expectCleanRawLink(html, resourcePath, NETFLIX_PREVIEW_PATH);
    }

    ['Organization', 'WebSite', 'CollectionPage', 'BreadcrumbList'].forEach((type) => {
      expect(schemaTypes, `JSON-LD includes ${type}`).toContain(type);
    });
    expect(schemaTypes).not.toContain('ItemList');
    ['FAQPage', 'QAPage', 'JobPosting', 'PracticeProblem'].forEach((type) => {
      expect(schemaTypes, `JSON-LD excludes unsupported ${type}`).not.toContain(type);
    });

    const collectionPage = schemaNodes.find((node) => node['@type'] === 'CollectionPage');
    expect(collectionPage).toMatchObject({
      '@id': `${expectedCanonical(NETFLIX_PREVIEW_PATH)}#collection`,
      url: expectedCanonical(NETFLIX_PREVIEW_PATH),
      name: NETFLIX_PREVIEW_TITLE,
      headline: NETFLIX_PREVIEW_H1,
      description: NETFLIX_PREVIEW_DESCRIPTION,
      inLanguage: 'en',
      isAccessibleForFree: false,
      hasPart: [{ '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.premium-locked' }],
    });
    expect(collectionPage?.mainEntity).toBeUndefined();
    await expectSitemapModificationDate(request, NETFLIX_PREVIEW_PATH, collectionPage);
    expect(collectionPage?.mentions).toHaveLength(NETFLIX_PREVIEW_RESOURCES.length);

    const breadcrumb = schemaNodes.find((node) => node['@type'] === 'BreadcrumbList');
    expect((breadcrumb?.['itemListElement'] || []).map((item: any) => item.name)).toEqual([
      'FrontendAtlas',
      'Company Frontend Interview Questions',
      NETFLIX_PREVIEW_H1,
    ]);

    for (const resourcePath of NETFLIX_PREVIEW_RESOURCES) {
      const resourceHtml = await readRawHtml(request, resourcePath);
      const resourceRobots = normalizeText(extractRawMeta(resourceHtml, 'robots')).replace(/\s+/g, '');
      expect(extractRawCanonical(resourceHtml), `self-canonical for ${resourcePath}`).toBe(
        expectedCanonical(resourcePath),
      );
      expect(resourceRobots, `indexable robots for ${resourcePath}`).not.toContain('noindex');
      expect(hasLockedShellMarkup(resourceHtml), `unlocked raw page for ${resourcePath}`).toBe(false);
    }

    for (const inbound of NETFLIX_PREVIEW_INBOUND_PAGES) {
      const sourceHtml = await readRawHtml(request, inbound.path);
      expectCleanRawLink(sourceHtml, NETFLIX_PREVIEW_PATH, inbound.path);
      const anchorTexts = extractRawLinkTexts(sourceHtml, NETFLIX_PREVIEW_PATH);
      expect(
        anchorTexts.some((anchorText) => anchorText.includes(normalizeText(inbound.anchor))),
        `anchor text on ${inbound.path}: ${anchorTexts.join(' | ')}`,
      ).toBe(true);
    }
  });

  test('Netflix company preview reflows without horizontal overflow at target widths', async ({ page }) => {
    const runtimeIssues = collectClientRuntimeIssues(page);
    const viewports = [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 834, height: 1112 },
      { width: 1366, height: 900 },
      { width: 1440, height: 900 },
    ];

    await page.setViewportSize(viewports[0]);
    await page.goto(NETFLIX_PREVIEW_PATH, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveText(NETFLIX_PREVIEW_H1);

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      const layout = await page.evaluate(() => {
        const preview = document.querySelector<HTMLElement>('[data-testid="company-preview-page"]');
        return {
          documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          previewOverflow: preview ? preview.scrollWidth - preview.clientWidth : Number.POSITIVE_INFINITY,
          h1Count: document.querySelectorAll('h1').length,
        };
      });

      expect(layout.documentOverflow, `document overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.previewOverflow, `Netflix preview overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.h1Count, `single H1 at ${viewport.width}px`).toBe(1);
    }

    await page.waitForTimeout(300);
    expectNoHydrationOrChunkIssues(runtimeIssues, NETFLIX_PREVIEW_PATH);
  });

  test('raw company guides carry the plan card above the H1, the same link under a week plan and in the question list offer', async ({ request }) => {
    test.setTimeout(120_000);
    // A guide with a question list leads into the plan from its offer card as well.
    for (const [slug, weekPlan] of [
      ['elevenlabs', true],
      ['netflix', true],
      ['servicenow', true],
      ['apple', false],
    ] as const) {
      const html = await readRawHtml(request, `/companies/${slug}/preview`);
      const cardAt = html.indexOf('data-testid="company-plan-entry"');
      expect(cardAt, `${slug} plan card`).toBeGreaterThan(-1);
      expect(cardAt, `${slug} plan card before the H1`).toBeLessThan(html.indexOf('<h1'));
      const listOffer = QUESTION_LIST_GUIDES.has(slug);
      expect(html.includes('data-testid="company-question-offer"'), `${slug} question list offer`).toBe(listOffer);
      expect(html.split(`href="/companies?company=${slug}"`).length - 1, `${slug} plan links`)
        .toBe(1 + Number(weekPlan) + Number(listOffer));
    }
  });

  test('raw Amazon company preview renders the official preparation pages table with follow links', async ({ request }) => {
    test.setTimeout(120_000);
    const html = await readRawHtml(request, '/companies/amazon/preview');
    const caseText = rawVisibleTextPreserveCase(html);
    expect(caseText).toContain('Official preparation pages from Amazon');
    expect(caseText).toContain('FrontendAtlas is not affiliated with Amazon');
    const anchor = html.match(/<a[^>]*href="https:\/\/atoz\.amazon\/en-us\/jobs\/hiring-process\/interview-prep\/front-end-engineer"[^>]*>/)?.[0] ?? '';
    expect(anchor, 'official link anchor').not.toBe('');
    expect(anchor).toContain('rel="noopener noreferrer"');
    expect(anchor).not.toContain('nofollow');
    expect(anchor).toContain('target="_blank"');

    const apple = await readRawHtml(request, '/companies/apple/preview');
    expect(rawVisibleTextPreserveCase(apple)).toContain('Official preparation pages from Apple');
    expect(apple).toContain('href="https://www.apple.com/careers/us/interview_tips.html"');

    const tesla = await readRawHtml(request, '/companies/tesla/preview');
    expect(rawVisibleTextPreserveCase(tesla)).not.toContain('Official preparation pages from');
  });

  test('raw ByteDance company preview folds its reported items into the question list and links no report for a visitor', async ({ request }) => {
    test.setTimeout(120_000);
    // With the reported-question list the public reports block is gone: its items are rows, their sources the list at the end.
    const html = await readRawHtml(request, '/companies/bytedance/preview');
    expect(rawVisibleTextPreserveCase(html)).not.toContain('Practice items with public ByteDance interview accounts');
    expect(html).not.toContain('data-testid="company-public-reports"');
    expect(html).not.toContain('href="https://www.teamblind.com/post/bytedance-new-grad-frontend-engineer-interview-breakdown-vqyvjs1l"');
    // Compare the section markers, not bare names: the inlined component stylesheet mentions file names first.
    const listAt = html.indexOf('data-testid="company-question-list"');
    const guidesAt = html.indexOf('data-testid="company-official-guides"');
    expect(listAt, 'question list').toBeGreaterThan(-1);
    expect(guidesAt, 'official guides section').toBeGreaterThan(-1);
    expect(listAt).toBeLessThan(guidesAt);

    const microsoft = await readRawHtml(request, '/companies/microsoft/preview');
    expect(rawVisibleTextPreserveCase(microsoft)).not.toContain('Practice items with public');
  });

  test('ByteDance company preview reflows without horizontal overflow and keeps the question list readable', async ({ page }) => {
    const runtimeIssues = collectClientRuntimeIssues(page);
    const previewPath = '/companies/bytedance/preview';
    const viewports = [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 834, height: 1112 },
      { width: 1440, height: 900 },
    ];

    await page.setViewportSize(viewports[0]);
    await page.goto(previewPath, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid="company-question-list"] h2')).toContainText('questions candidates reported');

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      const layout = await page.evaluate(() => {
        const preview = document.querySelector<HTMLElement>('[data-testid="company-preview-page"]');
        const list = document.querySelector<HTMLElement>('[data-testid="company-question-list"]');
        return {
          documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          previewOverflow: preview ? preview.scrollWidth - preview.clientWidth : Number.POSITIVE_INFINITY,
          listOverflow: list ? list.scrollWidth - list.clientWidth : Number.POSITIVE_INFINITY,
          rows: list ? list.querySelectorAll('.cq-row').length : 0,
          h1Count: document.querySelectorAll('h1').length,
        };
      });

      expect(layout.documentOverflow, `document overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.previewOverflow, `ByteDance preview overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.listOverflow, `question list overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
      expect(layout.rows, `question rows at ${viewport.width}px`).toBeGreaterThan(0);
      expect(layout.h1Count, `single H1 at ${viewport.width}px`).toBe(1);
    }

    await page.waitForTimeout(300);
    expectNoHydrationOrChunkIssues(runtimeIssues, previewPath);
  });

  const INTERVIEW_PROCESS_CASES = [
    {
      path: '/companies/amazon/preview',
      heading: 'Amazon Front End Engineer interview process',
      tables: 2,
      // The authored guide opens with the table, right under its hero, and the reported questions follow it.
      after: '<h1',
      before: 'data-testid="company-question-list"',
      officialUrl: 'https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/front-end-engineer',
      reportUrl: 'https://leetcode.com/discuss/post/1984996/',
      practicePath: '/javascript/coding/js-build-tree-from-flat-list',
    },
    {
      path: '/companies/walmart/preview',
      heading: 'Walmart frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'data-testid="company-question-list"',
      reportUrl: 'https://leetcode.com/discuss/post/8288813/walmart-interview-for-frontend-role-by-a-s7fk/',
      practicePath: '/javascript/coding/js-valid-parentheses',
    },
    {
      path: '/companies/tesla/preview',
      heading: 'Tesla frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'data-testid="company-question-list"',
      reportUrl: 'https://www.teamblind.com/post/onsite-experience-8-companies-in-the-past-6-months-0-offers-1niasf5x',
      practicePath: '/react/trivia/react-phone-screen-search-bar-rehearsal',
    },
    {
      // Google keeps its own template branch; its table also opens the page, before the reported questions.
      path: '/companies/google/preview',
      heading: 'Google frontend interview process',
      tables: 1,
      after: '<h1',
      before: 'data-testid="company-question-list"',
      officialUrl: 'https://www.google.com/about/careers/applications/how-we-hire/',
      reportUrl: 'https://www.teamblind.com/post/Google-L5-interview-experience-uyV7evLt',
      practicePath: '/javascript/coding/js-get-by-path-1',
    },
    {
      path: '/companies/meta/preview',
      heading: 'Meta Front End Engineer interview process',
      tables: 2,
      after: '<h1',
      before: 'data-testid="company-question-list"',
      officialUrl: 'https://www.metacareers.com/FEE-prep-onsite/',
      reportUrl: 'https://www.teamblind.com/post/meta-frontend-system-design-yexyrusi',
      practicePath: '/javascript/coding/js-array-foreach',
    },
    {
      path: '/companies/microsoft/preview',
      heading: 'Microsoft frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'data-testid="company-question-list"',
      officialUrl: 'https://careers.microsoft.com/v2/global/en/hiring-tips',
      reportUrl: 'https://leetcode.com/discuss/interview-experience/5456468/',
      practicePath: '/javascript/trivia/js-event-loop',
    },
    {
      // OpenAI keeps its own template branch; its table opens the page, before the reported questions.
      path: '/companies/openai/preview',
      heading: 'OpenAI frontend interview process',
      tables: 1,
      after: '<h1',
      before: 'data-testid="company-question-list"',
      officialUrl: 'https://openai.com/interview-guide/',
      reportUrl: 'https://www.teamblind.com/post/openai-agentic-code-interview-up8jhuiq',
      practicePath: '/system-design/ai-chat-textarea-design',
    },
    {
      // Netflix keeps its own template branch; its table opens the page, and the role lenses come later.
      path: '/companies/netflix/preview',
      heading: 'Netflix frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="netflix-role-lenses"',
      officialUrl: 'https://jobs.netflix.com/careers/new-grads',
      reportUrl: 'https://leetcode.com/discuss/post/7421643/',
      practicePath: '/javascript/coding/js-debounce',
    },
    {
      path: '/companies/elevenlabs/preview',
      heading: 'ElevenLabs frontend interview process',
      tables: 1,
      after: '<h1',
      before: 'id="elevenlabs-role-lenses"',
      officialUrl: 'https://elevenlabs.io/careers',
      reportUrl: 'https://www.aced.io/experiences/eleven-labs-frontend-engineer-interview-c79e72',
      practicePath: '/javascript/debug/js-debug-async-race',
    },
    {
      path: '/companies/waymo/preview',
      heading: 'Waymo frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="waymo-role-lenses"',
      officialUrl: 'https://careers.withwaymo.com/how-we-hire',
      reportUrl: 'https://leetcode.com/discuss/post/7949696/',
      practicePath: '/javascript/coding/js-filter-tree-render-indented',
    },
    {
      path: '/companies/crowdstrike/preview',
      heading: 'CrowdStrike frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="crowdstrike-role-lenses"',
      officialUrl: 'https://www.crowdstrike.com/en-us/careers/interviewing/',
      reportUrl:
        'https://www.jointaro.com/interviews/companies/crowdstrike/experiences/engineering-manager-frontend-united-states-september-3-2025-accepted-offer-neutral-6cbb594c/',
      practicePath: '/html/coding/html-tables-accessibility',
    },
    {
      path: '/companies/disney/preview',
      heading: 'Disney frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="disney-role-lenses"',
      officialUrl: 'https://join.disneycareers.com/global/en/candidate-resources',
      reportUrl:
        'https://www.jointaro.com/interviews/companies/disney/experiences/software-engineer-ii-frontend-bergen-op-zoom-may-1-2025-no-offer-positive-1707e185/',
      practicePath: '/react/coding/react-fetch-list-states',
    },
    {
      path: '/companies/cloudflare/preview',
      heading: 'Cloudflare frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="cloudflare-role-lenses"',
      officialUrl: 'https://www.cloudflare.com/careers/',
      reportUrl:
        'https://leetcode.com/discuss/post/7396827/',
      practicePath: '/javascript/coding/js-get-by-path-1',
    },
    {
      path: '/companies/binance/preview',
      heading: 'Binance frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="binance-role-lenses"',
      reportUrl:
        'https://interview.tw/c/CmbI',
      practicePath: '/guides/interview-blueprint/quiz',
    },
    {
      path: '/companies/verkada/preview',
      heading: 'Verkada frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="verkada-role-lenses"',
      reportUrl:
        'https://frontendlead.com/discuss/t/verkada-senior-fe-phone/2916',
      practicePath: '/react/coding/react-fetch-list-states',
    },
    {
      path: '/companies/notion/preview',
      heading: 'Notion frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="notion-role-lenses"',
      reportUrl:
        'https://frontendlead.com/discuss/t/notion-swe2-phone-screen/3477',
      practicePath: '/react/coding/react-todo-list',
    },
    {
      path: '/companies/airwallex/preview',
      heading: 'Airwallex frontend interview process',
      tables: 5,
      after: '<h1',
      before: 'id="airwallex-role-lenses"',
      reportUrl:
        'https://www.jointaro.com/interviews/companies/airwallex/experiences/frontend-engineer-singapore-february-27-2025-no-offer-neutral-55fafb14/',
      practicePath: '/react/coding/react-fetch-list-states',
    },
    {
      path: '/companies/bloomberg/preview',
      heading: 'Bloomberg frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="bloomberg-prep-faq"',
      reportUrl:
        'https://frontendlead.com/discuss/t/bloomberg-front-end-phone-screen/3471',
      practicePath: '/react/coding/react-autocomplete-search-starter',
    },
    {
      path: '/companies/rippling/preview',
      heading: 'Rippling frontend interview process',
      tables: 1,
      after: '<h1',
      before: 'id="rippling-prep-faq"',
      reportUrl:
        'https://leetcode.com/discuss/post/5375106/rippling-swe-ii-phone-screen-vo-by-anony-mp78/',
      practicePath: '/javascript/coding/js-currency-conversion-rates',
    },
    {
      path: '/companies/doordash/preview',
      heading: 'DoorDash frontend interview process',
      tables: 1,
      after: '<h1',
      before: 'id="doordash-prep-faq"',
      reportUrl:
        'https://frontendlead.com/discuss/t/doordash-frontend-phone-screen/3029',
      practicePath: '/react/coding/react-fetch-list-states',
    },
    {
      path: '/companies/coinbase/preview',
      heading: 'Coinbase frontend interview process',
      tables: 1,
      after: '<h1',
      before: 'id="coinbase-prep-faq"',
      reportUrl:
        'https://frontendlead.com/discuss/t/coinbase-front-end-interview/2250',
      practicePath: '/react/coding/react-star-catalogue-four-levels',
    },
    {
      path: '/companies/visa/preview',
      heading: 'Visa frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="visa-prep-faq"',
      reportUrl:
        'https://frontendlead.com/discuss/t/visa-staff-software-engineer-ui/3291',
      practicePath: '/react/coding/react-fetch-list-states',
    },
    {
      path: '/companies/deel/preview',
      heading: 'Deel frontend interview process',
      tables: 1,
      after: '<h1',
      before: 'id="deel-prep-faq"',
      reportUrl:
        'https://frontendlead.com/discuss/t/interview-deel-for-frontend-role/2522',
      practicePath: '/react/coding/react-autocomplete-search-starter',
    },
    {
      path: '/companies/goldman-sachs/preview',
      heading: 'Goldman Sachs frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="goldman-sachs-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/7160822/',
      practicePath: '/javascript/coding/js-highest-average-per-name',
    },
    {
      path: '/companies/expedia/preview',
      heading: 'Expedia frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="expedia-prep-faq"',
      reportUrl: 'https://www.teamblind.com/post/outside-prospective-how-did-it-go-qxualmqh',
      practicePath: '/react/coding/react-rest-and-graphql-list',
    },
    {
      path: '/companies/american-express/preview',
      heading: 'American Express frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="american-express-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/6373050/amex-engineer-ii-by-anonymous_user-z0qs/',
      practicePath: '/react/coding/react-fetch-list-states',
    },
    {
      path: '/companies/ibm/preview',
      heading: 'IBM frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="ibm-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/4103014/ibm-oa-front-end-by-anonymous_user-iagq/',
      practicePath: '/css/coding/css-style-given-page',
    },
    {
      path: '/companies/cisco/preview',
      heading: 'Cisco frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="cisco-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/7787135/frontendangular-developer-interview-ques-fdi4/',
      practicePath: '/react/coding/react-finish-the-piano-guide',
    },
    {
      path: '/companies/epam/preview',
      heading: 'EPAM frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="epam-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/8593653/',
      practicePath: '/javascript/coding/js-includes-and-array-callbacks',
    },
    {
      path: '/companies/okta/preview',
      heading: 'Okta frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="okta-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/8556825/',
      practicePath: '/react/coding/react-locker-grid',
    },
    {
      path: '/companies/uipath/preview',
      heading: 'UiPath frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="uipath-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/7576808/',
      practicePath: '/css/coding/css-style-given-page',
    },
    {
      path: '/companies/de-shaw/preview',
      heading: 'D. E. Shaw frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="de-shaw-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/8595314/',
      practicePath: '/react/coding/react-autocomplete-search-starter',
    },
    {
      path: '/companies/zscaler/preview',
      heading: 'Zscaler frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="zscaler-prep-faq"',
      reportUrl: 'https://medium.com/p/df8bd862aaf3',
      practicePath: '/react/coding/react-finish-the-piano-guide',
    },
    {
      path: '/companies/wix/preview',
      heading: 'Wix frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="wix-prep-faq"',
      reportUrl: 'https://www.theworker.co.il/company/interviews/Wix/Wix/%D7%9E%D7%A4%D7%AA%D7%97%20WEB#report-62148',
      practicePath: '/guides/interview-blueprint/dsa-for-fe',
    },
    {
      path: '/companies/yahoo/preview',
      heading: 'Yahoo frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="yahoo-prep-faq"',
      reportUrl: 'https://vocus.cc/article/68e4e6adfd8978000143621c',
      practicePath: '/react/coding/react-sortable-api-table',
    },
    {
      path: '/companies/postman/preview',
      heading: 'Postman frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="postman-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/8283595/',
      practicePath: '/react/coding/react-virtualized-list-recycling',
    },
    {
      path: '/companies/palo-alto-networks/preview',
      heading: 'Palo Alto Networks frontend interview process',
      tables: 3,
      after: '<h1',
      before: 'id="palo-alto-networks-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/5984935/',
      practicePath: '/javascript/coding/js-filter-tree-render-indented',
    },
    {
      path: '/companies/autodesk/preview',
      heading: 'Autodesk frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="autodesk-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/7345275/',
      practicePath: '/javascript/coding/js-implement-bind',
    },
    {
      path: '/companies/morgan-stanley/preview',
      heading: 'Morgan Stanley frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="morgan-stanley-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/6610549/',
      practicePath: '/javascript/coding/js-valid-parentheses',
    },
    {
      path: '/companies/atlassian/preview',
      heading: 'Atlassian frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="atlassian-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/8652509/',
      practicePath: '/javascript/trivia/js-event-loop-nested-microtask-output',
    },
    {
      path: '/companies/oracle/preview',
      heading: 'Oracle frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="oracle-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/6963253/',
      practicePath: '/react/coding/react-todo-list',
    },
    {
      path: '/companies/salesforce/preview',
      heading: 'Salesforce frontend interview process',
      tables: 2,
      after: '<h1',
      before: 'id="salesforce-prep-faq"',
      reportUrl: 'https://leetcode.com/discuss/post/7369785/',
      practicePath: '/javascript/coding/js-k-diff-pairs-and-longest-run',
    },
    {
      path: '/companies/airbnb/preview',
      heading: 'Airbnb frontend interview process',
      tables: 1,
      after: 'data-testid="company-reports-describe"',
      before: 'data-testid="company-prep-steps"',
      reportUrl: 'https://www.teamblind.com/post/just-bombed-my-airbnb-coding-interviews-a3idwxsm',
      practicePath: '/react/coding/react-autocomplete-search-starter',
    },
  ];

  // Every company with a sourced table.
  const COMPANIES_WITH_PROCESS_TABLES = [
    'agoda', 'airbnb', 'airwallex', 'amazon', 'american-express', 'anduril', 'apple', 'atlassian', 'autodesk', 'binance', 'bloomberg', 'booking-com', 'bytedance', 'capital-one', 'cisco', 'cloudflare', 'coinbase', 'crowdstrike', 'datadog', 'de-shaw', 'deel', 'disney', 'doordash', 'elevenlabs', 'epam', 'expedia', 'gitlab', 'goldman-sachs', 'google', 'ibm', 'intuit',
    'jpmorgan', 'meta', 'microsoft', 'morgan-stanley', 'netflix', 'notion', 'okta', 'openai', 'oracle', 'palo-alto-networks', 'postman', 'revolut', 'rippling', 'salesforce', 'servicenow', 'shopee', 'spotify', 'stripe', 'tesla', 'uber', 'uipath',
    'verkada', 'visa', 'walmart', 'waymo', 'wix', 'xai', 'yahoo', 'zalando', 'zscaler',
  ];

  test('raw company previews render a sourced process table for every company', async ({ request }) => {
    test.setTimeout(180_000);
    for (const slug of COMPANIES_WITH_PROCESS_TABLES) {
      const html = await readRawHtml(request, `/companies/${slug}/preview`);
      const sectionAt = html.indexOf('data-testid="company-interview-process"');
      expect(sectionAt, `${slug} interview process section`).toBeGreaterThan(-1);
      const section = html.slice(sectionAt, html.indexOf('</section>', sectionAt));
      expect(section.match(/<table\b/g)?.length ?? 0, `${slug} tables`).toBeGreaterThan(0);
      const reportAnchors = section.match(/<a[^>]*rel="noopener noreferrer nofollow"[^>]*>/g) ?? [];
      if (YEAR_ONLY_GUIDES.has(slug)) {
        // A guide that names no source gives each round its evidence and years, with no reporter and no link.
        expect(reportAnchors.length, `${slug} report links in the table`).toBe(0);
        expect(section, `${slug} reporters`).not.toContain('interview-process__reporter');
        expect(rawVisibleTextPreserveCase(section), `${slug} source names`).not.toMatch(SOURCE_SITE_NAMES);
      } else if (QUESTION_LIST_GUIDES.has(slug)) {
        // With the question list the table says who reported each round, and the links wait at the end of the page.
        expect(reportAnchors.length, `${slug} report links in the table`).toBe(0);
        expect(section, `${slug} reporters`).toContain('interview-process__reporter');
      } else {
        expect(reportAnchors.length, `${slug} nofollow report links`).toBeGreaterThan(0);
      }
      // A table may cite a Glassdoor review or a take-home repo, but never shows its link or the site's name.
      expect(section, `${slug} GitHub, Glassdoor or banned sources shown`).not.toMatch(/glassdoor|github\.com|prepfully|dataford/i);
    }
  });

  test('raw Amazon, Walmart and Tesla previews render the sourced interview process tables', async ({ request }) => {
    test.setTimeout(120_000);
    for (const item of INTERVIEW_PROCESS_CASES) {
      const html = await readRawHtml(request, item.path);
      const sectionAt = html.indexOf('data-testid="company-interview-process"');
      expect(sectionAt, `${item.path} interview process section`).toBeGreaterThan(-1);
      const section = html.slice(sectionAt, html.indexOf('</section>', sectionAt));
      expect(rawVisibleTextPreserveCase(section)).toContain(item.heading);
      expect(section.match(/<table\b/g)?.length ?? 0, `${item.path} variant tables`).toBe(item.tables);
      expect(section).toContain('Sources last checked');

      expect(html.indexOf(item.after), `${item.path} content before the table`).toBeGreaterThan(-1);
      expect(html.indexOf(item.after)).toBeLessThan(sectionAt);
      expect(html.indexOf(item.before), `${item.path} content after the table`).toBeGreaterThan(sectionAt);

      if (YEAR_ONLY_GUIDES.has(item.path.split('/')[2])) {
        expect(section, `${item.path} report link in the table`).not.toContain(`href="${item.reportUrl}"`);
        expect(section).not.toContain('interview-process__reporter');
      } else if (QUESTION_LIST_GUIDES.has(item.path.split('/')[2])) {
        expect(section, `${item.path} report link in the table`).not.toContain(`href="${item.reportUrl}"`);
        expect(section).toContain('interview-process__reporter');
      } else {
        const reportAnchor = section.match(new RegExp(`<a[^>]*href="${escapeRegExp(item.reportUrl)}"[^>]*>`))?.[0] ?? '';
        expect(reportAnchor, `${item.path} report anchor`).not.toBe('');
        expect(reportAnchor).toContain('rel="noopener noreferrer nofollow"');
        if (item.officialUrl) {
          const officialAnchor = section.match(new RegExp(`<a[^>]*href="${escapeRegExp(item.officialUrl)}"[^>]*>`))?.[0] ?? '';
          expect(officialAnchor, `${item.path} official anchor`).not.toBe('');
          expect(officialAnchor).not.toContain('nofollow');
        }
      }
      expect(section, `${item.path} crawlable practice link`).toContain(`href="${item.practicePath}"`);
      expect(section).not.toMatch(/glassdoor|github\.com/i);
    }
  });

  // One test per guide: a single test for all of them outgrew its 60 seconds on a slow runner at 24 guides.
  for (const item of INTERVIEW_PROCESS_CASES) {
    test(`interview process tables switch to cards in narrow containers and keep readable cells: ${item.path}`, async ({ page }) => {
      const runtimeIssues = collectClientRuntimeIssues(page);
      const viewports = [
        { width: 360, height: 800 },
        { width: 390, height: 844 },
        { width: 834, height: 1112 },
        // The sidebar narrows the content column here; a viewport breakpoint left 136px cells.
        { width: 1024, height: 768 },
        { width: 1366, height: 900 },
      ];

      await page.setViewportSize(viewports[0]);
      await page.goto(item.path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('[data-testid="company-interview-process"] h2')).toHaveText(item.heading);

      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        const layout = await page.evaluate(() => {
          const section = document.querySelector<HTMLElement>('[data-testid="company-interview-process"]');
          const cells = Array.from(section?.querySelectorAll<HTMLElement>('td[data-label="What happens"]') ?? []);
          return {
            documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            sectionOverflow: section ? section.scrollWidth - section.clientWidth : Number.POSITIVE_INFINITY,
            narrowestCell: Math.min(...cells.map((cell) => cell.getBoundingClientRect().width)),
            rows: section?.querySelectorAll('tbody tr').length ?? 0,
          };
        });

        expect(layout.documentOverflow, `${item.path} document overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
        expect(layout.sectionOverflow, `${item.path} process overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
        expect(layout.rows, `${item.path} process rows at ${viewport.width}px`).toBeGreaterThan(0);
        expect(layout.narrowestCell, `${item.path} readable stage text at ${viewport.width}px`).toBeGreaterThanOrEqual(260);
      }

      await page.waitForTimeout(300);
      expectNoHydrationOrChunkIssues(runtimeIssues, item.path);
    });
  }

  for (const guide of AUTHORED_GUIDE_CASES) {
    test(`raw ${guide.label} company preview exposes the authored guide, its question list, schema and crawlable links`, async ({ request }) => {
      test.setTimeout(120_000);

      const html = await readRawHtml(request, guide.path);
      const text = rawVisibleText(html);
      const caseText = rawVisibleTextPreserveCase(html);
      const robots = normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '');
      const schemaTypes = extractRawJsonLdTypes(html);

      expect(extractRawTitle(html)).toBe(guide.title);
      expect(extractRawMeta(html, 'description')).toBe(guide.description);
      expect(extractRawPropertyMeta(html, 'og:title')).toBe(guide.title);
      expect(extractRawH1(html)).toBe(guide.h1);
      expect(extractRawCanonical(html)).toBe(expectedCanonical(guide.path));
      expect(robots).toBe('index,follow');

      [guide.kicker, ...guide.headings].forEach((expectedText) => {
        expect(text, `${guide.label} preview includes ${expectedText}`).toContain(normalizeText(expectedText));
      });

      expect(caseText).toContain(guide.trustFragment);
      expect(caseText).not.toContain('known questions');
      expect(caseText).not.toContain('Try free challenge');

      for (const resource of guide.resources) {
        expect(html, `crawlable resource link ${resource}`).toContain(`href="${resource}"`);
      }
      for (const sibling of ['/companies/stripe/preview', '/companies/walmart/preview']) {
        expect(html, `crawlable sibling company guide link ${sibling}`).toContain(`href="${sibling}"`);
      }
      // A visitor reads who reported each source, with no link, and the locked questions stay in the page.
      expect(html).not.toContain(`href="${guide.reportUrl}"`);
      expect(html).toMatch(/<span\b(?=[^>]*\bcq-row__question\b)(?=[^>]*\bpremium-locked\b)(?=[^>]*\bdata-nosnippet\b)[^>]*>/);
      expect(schemaTypes).not.toContain('ItemList');
      if (YEAR_ONLY_GUIDES.has(guide.path.split('/')[2])) {
        // Rows say when they were reported and nothing about who or where; the guide ends with its method note.
        expect(caseText).toContain(YEAR_ONLY_FIRST_ROW_LINES[guide.path.split('/')[2]]);
        expect(caseText).not.toMatch(SOURCE_SITE_NAMES);
        expect(caseText).not.toContain('Sources (');
      }
    });

    test(`${guide.label} company preview reflows without horizontal overflow at target widths`, async ({ page }) => {
      const runtimeIssues = collectClientRuntimeIssues(page);
      const viewports = [
        { width: 360, height: 800 },
        { width: 390, height: 844 },
        { width: 834, height: 1112 },
        { width: 1366, height: 900 },
      ];

      await page.setViewportSize(viewports[0]);
      await page.goto(guide.path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1')).toHaveText(guide.h1);

      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        const layout = await page.evaluate(() => {
          const preview = document.querySelector<HTMLElement>('[data-testid="company-preview-page"]');
          return {
            documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            previewOverflow: preview ? preview.scrollWidth - preview.clientWidth : Number.POSITIVE_INFINITY,
            h1Count: document.querySelectorAll('h1').length,
          };
        });

        expect(layout.documentOverflow, `document overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
        expect(layout.previewOverflow, `${guide.label} preview overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
        expect(layout.h1Count, `single H1 at ${viewport.width}px`).toBe(1);
      }

      await page.waitForTimeout(300);
      expectNoHydrationOrChunkIssues(runtimeIssues, guide.path);
    });
  }

  // The header's pricing link appears only after the first client render, so the clicks below reach the router.
  test('a link low on a long page opens the next page at the top, on the first click after load', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/companies/elevenlabs/preview', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('header-pricing-link')).toBeVisible();

    const closingCta = page.locator('.company-guide-cta a');
    await closingCta.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    await page.evaluate(() => { (window as Window & { __sameDocument?: boolean }).__sameDocument = true; });
    await closingCta.click();

    await expect(page).toHaveURL(/\/pricing\?src=company_preview_elevenlabs/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    // A full page load would also start at the top, so this must have been a client-side navigation.
    expect(await page.evaluate(() => (window as Window & { __sameDocument?: boolean }).__sameDocument)).toBe(true);
  });

  test('same-page hash links stay on the page and scroll their target clear of the fixed header', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    // The process table's drill link jumps to the round decoder on the same page.
    await page.goto('/companies/netflix/preview', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('header-pricing-link')).toBeVisible();

    await page.getByRole('link', { name: 'Netflix culture questions and story drill' }).first().click();

    await expect(page).toHaveURL(/\/companies\/netflix\/preview#netflix-round-culture$/);
    await expect(page.locator('h1')).toHaveText('Netflix Frontend Interview Questions');
    const target = page.locator('#netflix-round-culture');
    await expect(target).toBeInViewport();
    const targetTop = await target.evaluate((node) => node.getBoundingClientRect().top);
    expect(targetTop, 'the target clears the fixed header').toBeGreaterThanOrEqual(56);
    expect(targetTop, 'the target is at the top of the viewport, not just somewhere inside it').toBeLessThan(200);

    await page.goto('/legal/privacy', { waitUntil: 'networkidle' });
    await page.locator('a[href$="#cookies"]').first().click();
    await expect(page).toHaveURL(/\/legal\/privacy#cookies$/);
    expect(await page.evaluate(() => window.scrollY), 'privacy scrolled to its section').toBeGreaterThan(0);
  });

  test('section links name their page in the prerendered HTML, so they never open the home page', async ({ request }) => {
    // <base href="/"> resolves a bare "#id" to the home page: before the app answers clicks, in a new tab, in a copied link.
    for (const path of ['/legal/privacy', '/changelog', '/system-design', '/guides/interview-blueprint/intro', '/companies/netflix/preview']) {
      const html = await readRawHtml(request, path);
      expect(html, `${path} has no bare section link`).not.toMatch(/<a\b[^>]*\shref="#/);
      expect(html, `${path} links to its own sections`).toContain(`href="${path}#`);
    }
  });

  test('Back returns to the row a reader opened, on a long list and in an opened one', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    for (const { path, open, row } of [
      { path: '/coding', open: null, row: '[data-testid^="question-card-"]' },
      { path: '/companies/netflix/preview', open: '.cq__more', row: 'app-company-question-list a[href*="/coding/"], app-company-question-list a[href*="/trivia/"]' },
    ]) {
      await page.goto(path, { waitUntil: 'networkidle' });
      if (open) await page.locator(open).first().click();
      const rows = page.locator(row).locator('visible=true');
      const link = open ? rows.last() : rows.nth(40);
      await link.scrollIntoViewIfNeeded();
      const left = await page.evaluate(() => window.scrollY);
      expect(left, `${path} was scrolled`).toBeGreaterThan(1000);
      await link.click();
      await expect(page).not.toHaveURL(new RegExp(`${path}$`));
      await expect.poll(() => page.evaluate(() => window.scrollY), `${path}: the opened page starts at its top`).toBe(0);

      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - left), `${path}: back at the row`).toBeLessThan(5);
      await expect(link).toBeInViewport();
    }
  });

  test('Back returns to a row that was opened while the list was still starting', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    // Opens the row the moment the router has turned the browser's own scroll restoration off. No row answers by then,
    // so the browser follows the link itself and Back loads the list anew.
    await page.addInitScript(() => {
      const own = Object.getOwnPropertyDescriptor(History.prototype, 'scrollRestoration')!;
      Object.defineProperty(History.prototype, 'scrollRestoration', {
        ...own,
        set(mode: ScrollRestoration) {
          own.set!.call(this, mode);
          if (mode !== 'manual' || sessionStorage.getItem('left')) return;
          const row = document.querySelectorAll<HTMLElement>('[data-testid^="question-card-"]')[40];
          row.scrollIntoView({ block: 'center', behavior: 'instant' });
          sessionStorage.setItem('left', String(window.scrollY));
          row.click();
        },
      });
    });
    await page.goto('/coding', { waitUntil: 'commit' });
    await expect(page).not.toHaveURL(/\/coding$/);
    await page.waitForLoadState('load');

    await page.goBack();
    await expect(page).toHaveURL(/\/coding$/);
    const left = await page.evaluate(() => Number(sessionStorage.getItem('left')));
    expect(left).toBeGreaterThan(1000);
    await expect.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - left), 'back at the row').toBeLessThan(5);
  });

  test('Back opens a page from before a reload at its top, not at the place of another page', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/incidents', { waitUntil: 'networkidle' });
    const incident = page.locator('main a[href^="/incidents/"]').locator('visible=true').first();
    await incident.click();
    await expect(page).toHaveURL(/\/incidents\/[^/]+$/);

    await page.reload({ waitUntil: 'networkidle' });
    await page.mouse.wheel(0, 900);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
    await page.goBack();
    await expect(page).toHaveURL(/\/incidents$/);
    await expect(incident).toBeInViewport();
    // A place that is kept would be held while the list loads.
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('a page whose own code does not arrive keeps its address, so a reload opens it and not the home page', async ({ browser }) => {
    // A context of its own: the lost file is a browser error, which fails a test on the shared page.
    const context = await browser.newContext();
    const page = await context.newPage();
    let lost = 0;
    await page.route(/\/chunk-[^/]*\.js/, async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (!body.includes('coding-list-page')) return route.fulfill({ response, body });
      lost += 1;
      return route.abort('internetdisconnected');
    });
    const address = fullUrl('/coding?tech=react');
    await page.goto(address, { waitUntil: 'commit' });
    await expect.poll(() => lost, 'the code of the list was lost').toBeGreaterThan(0);
    await page.waitForTimeout(500);
    expect(page.url()).toBe(address);

    await page.unrouteAll();
    await page.reload();
    await expect(page.getByTestId('coding-list-page')).toBeVisible();
    expect(page.url()).toBe(address);
    await context.close();
  });

  test('a tab that stayed open over a release opens the pages it has no code for, by a link, a button or Back', async ({ browser }) => {
    test.setTimeout(90_000);
    // A context of its own: the lost files are browser errors, which fail a test on the shared page.
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();
    const opened: string[] = [];
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) opened.push(new URL(request.url()).pathname);
    });
    // On a slow processor the network goes quiet before the app runs too, and the page would lose its own code.
    const started = () => page.waitForFunction(() => (window as any).__faEarlyInput.live.includes(document.documentElement));
    /** Takes the files away that the tab has not loaded yet. A page from the server brings the new ones. */
    const release = async () => {
      await started();
      await page.waitForLoadState('networkidle');
      await page.unrouteAll();
      opened.length = 0;
      await page.route(/\/chunk-[^/]*\.js/, (route) => (opened.length ? route.continue() : route.fulfill({ status: 404 })));
    };
    const path = () => new URL(page.url()).pathname;

    await page.goto(fullUrl('/pricing'));
    await release();
    const library = page.locator('a[href="/coding"]').locator('visible=true').first();
    await context.setOffline(true);
    await library.click();
    await page.waitForTimeout(500);
    expect(opened, 'without a connection the reader keeps the page').toEqual([]);
    await context.setOffline(false);
    await library.click();
    await expect(page.getByTestId('coding-list-page')).toBeVisible();
    expect(opened, 'a link').toEqual(['/coding']);

    // A button asks the router without a link.
    await release();
    await page.getByTestId('coding-start-interview').click();
    await expect(page.getByTestId('coding-detail-page')).toBeVisible();
    expect(path()).toMatch(/^\/\w+\/(coding|debug)\//);
    expect(opened, 'a button').toEqual([path()]);

    // From guide to guide only the article is missing. Its loss once read as a guide that does not exist.
    await page.goto(fullUrl('/guides/interview-blueprint/intro'));
    await release();
    const nextGuide = page.locator('fa-guide-shell a[href^="/guides/interview-blueprint/"]:not([href*="#"]):not([href$="/intro"])').locator('visible=true').first();
    const guide = await nextGuide.getAttribute('href');
    await nextGuide.click();
    await expect.poll(path, 'the next guide').toBe(guide);
    await expect(page.locator('fa-guide-shell h1')).toBeVisible();
    expect(opened).toEqual([guide]);

    // Back to a page that the tab showed before it was reloaded.
    await page.goto(fullUrl('/incidents'));
    await started();
    await page.locator('main a[href^="/incidents/"]').locator('visible=true').first().click();
    await expect(page).toHaveURL(/\/incidents\/[^/]+$/);
    const incident = path();
    await page.reload();
    await release();
    await page.goBack();
    await expect.poll(() => opened, 'Back').toEqual(['/incidents']);
    await expect(page.locator('main a[href^="/incidents/"]').first()).toBeVisible();
    await page.goForward();
    await expect.poll(path, 'the entry after it is still there').toBe(incident);
    await context.close();
  });

  test('a tab that stayed open over a release still runs the tests and the checks of its task, every time', async ({ browser }) => {
    test.setTimeout(90_000);
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();
    const lose = (files: RegExp) => page.route(files, (route) => route.fulfill({ status: 404 }));

    const worker = page.waitForEvent('requestfinished', (request) => /\/worker-[^/]*\.js$/.test(request.url()));
    await page.goto(fullUrl('/javascript/coding/js-number-clamp'));
    await worker;
    // The worker's file waits in the browser's cache, which a route bypasses: only the chunks can be taken away here.
    await lose(/\/chunk-[^/]*\.js/);
    await page.getByTestId('js-run-tests').click();
    await expect(page.getByTestId('js-results-panel')).toContainText(/0\/[2-9] passed/);

    await page.unrouteAll();
    await page.goto(fullUrl('/react/coding/react-counter'));
    await expect(page.frameLocator('[data-testid="framework-preview-column"] iframe').locator('.value')).toHaveText('0');
    await page.waitForLoadState('networkidle');
    // The checks lose the worker that builds their document, and the page builds it itself.
    await lose(/\/(chunk|worker)-[^/]*\.js/);
    for (const press of ['first', 'second']) {
      await page.getByTestId('framework-run-checks').click();
      await expect(page.getByTestId('framework-check-result'), `${press} press`).toHaveCount(5, { timeout: 20_000 });
    }
    await context.close();
  });

  test('what a reader does before the app runs is kept: a menu opens, a search filters, a section stays open, a form is sent once and never through the address', async ({ browser }) => {
    test.setTimeout(90_000);
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const logins: string[] = [];
    await context.route('**/api/**', (route) => {
      const sent = route.request();
      if (sent.method() === 'POST' && sent.url().includes('/auth/login')) logins.push(sent.postData() ?? '');
      return route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"Invalid credentials"}' });
    });
    /** Shows a prerendered page and holds the app's own scripts back until `run` is called, as a slow connection does. */
    const show = async (path: string) => {
      const page = await context.newPage();
      let run!: () => void;
      const started = new Promise<void>((resolve) => { run = resolve; });
      await page.route(/\/(?:main|polyfills|chunk)-[^/]*\.js/, async (route) => {
        await started;
        await route.continue().catch(() => undefined);
      });
      await page.goto(fullUrl(path), { waitUntil: 'commit' });
      await expect(page.locator('h1')).toBeAttached();
      return { page, run };
    };

    const library = await show('/coding');
    const menu = library.page.getByTestId('header-mobile-menu-button');
    // Tapped again because nothing happened: it still opens, once.
    await menu.tap();
    await library.page.waitForTimeout(400);
    await menu.tap();
    library.run();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await library.page.close();

    const search = await show('/coding');
    await search.page.getByTestId('coding-list-search').fill('debounce');
    search.run();
    const cards = search.page.locator('[data-testid^="question-card-"]');
    await expect.poll(() => cards.count(), 'the list is filtered').toBeLessThan(40);
    await expect(cards.first()).toContainText(/debounc/i);
    await expect(search.page.getByTestId('coding-list-search')).toHaveValue('debounce');
    await search.page.close();

    const answer = await show('/system-design/notification-toast-system');
    const section = answer.page.locator('details.sd-section').nth(1);
    await section.locator(':scope > summary').tap();
    await expect(section).toHaveAttribute('open', '');
    answer.run();
    await answer.page.waitForFunction(() => (window as any).__faEarlyInput.live.includes(document.documentElement));
    await answer.page.waitForTimeout(300);
    await expect(section, 'hydration closes it, the reader opened it').toHaveAttribute('open', '');
    await answer.page.close();

    const login = await show('/auth/login');
    await login.page.getByTestId('login-email').fill('reader@example.test');
    await login.page.getByTestId('login-password').fill('not-a-real-password');
    await login.page.getByTestId('login-password').press('Enter');
    await login.page.waitForTimeout(300);
    expect(login.page.url(), 'the browser did not send the form itself').toBe(fullUrl('/auth/login'));
    expect(logins).toEqual([]);
    login.run();
    await expect.poll(() => logins.length, 'the app sends it').toBe(1);
    expect(logins[0]).toContain('reader@example.test');
    expect(login.page.url()).toBe(fullUrl('/auth/login'));
    await login.page.waitForTimeout(500);
    expect(logins, 'and sends it once').toHaveLength(1);
    await context.close();
  });

  test('a direct load of /system-design opens at the top', async ({ page, request }) => {
    // A select that writes autofocus into prerendered HTML makes the browser scroll down to the filters on load.
    expect(await readRawHtml(request, '/system-design')).not.toMatch(/\sautofocus\b/);

    for (const width of [1366, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/system-design', { waitUntil: 'networkidle' });
      expect(await page.evaluate(() => window.scrollY), `scroll position at ${width}px`).toBe(0);
      await expect(page.locator('h1')).toBeInViewport();
    }
  });

  test('prerendered pages already hold the sidebar column and the phone plan order, so loading moves nothing', async ({ browser, page }) => {
    const rawContext = await browser.newContext({ javaScriptEnabled: false });
    const rawPage = await rawContext.newPage();
    const prerenderedColumnX = async (path: string, width: number) => {
      await rawPage.setViewportSize({ width, height: 900 });
      await rawPage.goto(fullUrl(path));
      return (await rawPage.locator('.main-col').boundingBox())?.x;
    };

    expect(await prerenderedColumnX('/focus-areas', 1366), 'full sidebar column').toBe(280);
    expect(await prerenderedColumnX('/coding', 1366), 'guest rail on starter routes').toBe(60);
    expect(await prerenderedColumnX('/focus-areas', 390), 'no column where the sidebar is a drawer').toBe(0);

    await rawPage.goto(fullUrl('/pricing'));
    const quarterly = await rawPage.locator('.pr-card--quarterly').boundingBox();
    const monthly = await rawPage.locator('.pr-card--monthly').boundingBox();
    expect(quarterly!.y, 'the recommended plan leads on a phone before any script runs').toBeLessThan(monthly!.y);
    await rawContext.close();

    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/focus-areas', { waitUntil: 'networkidle' });
    await expect(page.locator('app-sidebar aside')).toBeVisible();
    expect((await page.locator('.main-col').boundingBox())?.x, 'the mounted sidebar takes the same column').toBe(280);
  });

  test('a guest opening a premium company link lands on that company guide', async ({ page }) => {
    await page.goto('/companies/agoda');
    await expect(page).toHaveURL(/\/companies\/agoda\/preview$/);
    await expect(page.locator('h1')).toContainText('Agoda');
    await expect(page.locator('app-premium-required-dialog [role="dialog"]')).toHaveCount(0);
  });

  test('addresses with no page of their own end on /404 or their real page', async ({ page }) => {
    for (const path of ['/companies/does-not-exist/preview', '/javascript/trivia/does-not-exist']) {
      await page.goto(path);
      await expect(page, path).toHaveURL(/\/404$/);
    }
    for (const [path, target] of [['/auth', /\/auth\/login/], ['/onboarding', /\/onboarding\/quick-start/], ['/billing', /\/pricing/]] as const) {
      await page.goto(path);
      await expect(page, path).toHaveURL(target);
    }
  });

  test('legal pages and guide anchors stay stable: no reflow from late styles, every heading id unique', async ({ page, request }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.addInitScript(() => {
      (window as any).__shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as any[]) if (!entry.hadRecentInput) (window as any).__shift += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto('/legal/refund', { waitUntil: 'networkidle' });
    expect(await page.evaluate(() => (window as any).__shift), 'layout shift on /legal/refund').toBeLessThan(0.1);

    for (const path of ['/guides/framework-prep/angular-prep-path', '/guides/interview-blueprint/dsa-for-fe']) {
      const ids = [...(await readRawHtml(request, path)).matchAll(/<h[23][^>]*\sid="([^"]+)"/g)].map((match) => match[1]);
      expect(ids.length, path).toBeGreaterThan(3);
      expect(new Set(ids).size, `duplicate heading ids on ${path}`).toBe(ids.length);
    }
  });

  test('raw pages show no unrendered markdown or escaped entities', async ({ request }) => {
    test.setTimeout(120_000);
    const paths = [
      '/interview-questions',
      '/javascript/interview-questions',
      '/angular/interview-questions',
      '/react/interview-questions',
      '/vue/interview-questions',
      '/html/interview-questions',
      '/html-css/interview-questions',
      '/incidents',
      '/tradeoffs/promise-all-vs-sequential-awaits',
      '/companies/revolut/preview',
    ];
    for (const path of paths) {
      const text = rawVisibleTextPreserveCase(await readRawHtml(request, path));
      expect(text.match(/\*\*[^*\s]|`[^`\n]+`|&lt;|&gt;/)?.[0], `unrendered markup on ${path}`).toBeUndefined();
    }

    const solution = rawVisibleTextPreserveCase(await readRawHtml(request, '/javascript/coding/js-debounce'));
    expect(solution, 'solution notes render their inline code').toContain('debounced wrappers typically return void');
  });

  test('raw trivia answers keep HTML examples as text and table cells as values', async ({ request }) => {
    const cascade = await readRawHtml(request, '/css/trivia/css-cascade-order');
    expect(rawVisibleTextPreserveCase(cascade)).toContain('#header');
    expect(cascade).not.toMatch(/<td[^>]*>\s*<h\d/i);

    const semantic = await readRawHtml(request, '/html/trivia/html-semantic-elements');
    expect(semantic.match(/<h1\b/gi), 'one H1 on the page').toHaveLength(1);
    expect(rawVisibleTextPreserveCase(semantic)).toContain('<header><h1>Site Title</h1></header>');

    const inline = rawVisibleTextPreserveCase(await readRawHtml(request, '/html/trivia/html-block-inline-elements'));
    expect(inline).toMatch(/Examples include <span>\s*,\s*<a>\s*,\s*<em>\s*,\s*and\s*<strong>/);

    const lists = rawVisibleTextPreserveCase(await readRawHtml(request, '/html/trivia/html-ol-ul-dl-difference'));
    expect(lists).not.toContain('<pre>');
    expect(lists).toContain('Cook for 10 minutes');
  });

  for (const note of EDITORIAL_NOTE_CASES) {
    test(`raw ${note.label} company preview renders its editorial notes around the catalog blocks`, async ({ request }) => {
      test.setTimeout(120_000);

      const html = await readRawHtml(request, note.path);
      const text = rawVisibleText(html);
      const caseText = rawVisibleTextPreserveCase(html);
      const schemaTypes = extractRawJsonLdTypes(html);
      const schemaNodes = extractRawJsonLdNodes(html);

      expect(extractRawTitle(html)).toBe(note.title);
      expect(extractRawH1(html)).toBe(note.h1);
      expect(extractRawCanonical(html)).toBe(expectedCanonical(note.path));
      expect(normalizeText(extractRawMeta(html, 'robots')).replace(/\s+/g, '')).toBe('index,follow');
      expect((html.match(/<h1[\s>]/g) || []).length).toBe(1);
      for (const heading of note.headings) {
        expect(text, `${note.label} preview includes ${heading}`).toContain(normalizeText(heading));
      }

      const { markers } = note;
      const positions = markers.map((marker) => html.indexOf(marker));
      for (let index = 0; index < positions.length; index += 1) {
        expect(positions[index], `${markers[index]} present`).toBeGreaterThan(-1);
        if (index > 0) expect(positions[index], `${markers[index]} after ${markers[index - 1]}`).toBeGreaterThan(positions[index - 1]);
      }

      expect(html).toContain(`href="${note.practicePath}"`);
      expect(schemaTypes).toContain('CollectionPage');
      expect(schemaTypes).toContain('BreadcrumbList');
      expect(schemaTypes).not.toContain('FAQPage');
      const collection = schemaNodes.find((node: any) => node?.['@type'] === 'CollectionPage') as any;
      expect(collection?.headline).toBe(note.h1);
      expect(typeof collection?.dateModified).toBe('string');
      expect(caseText).toContain('Editorial practice groupings, not verified official interview questions or endorsements.');
      expect(caseText).not.toContain('known questions');
    });
  }

  test('Hydrated HTML renders correct shell + meta (JS enabled)', async ({ page }) => {
    await page.addInitScript(() => {
      (window as Window & { __FA_SEO_HOST__?: string }).__FA_SEO_HOST__ = 'frontendatlas.com';
    });

    for (const entry of CASES) {
      await page.goto(entry.path, { waitUntil: 'domcontentloaded' });
      await expect
        .poll(async () => (await page.locator('h1').first().textContent())?.trim() || '', {
          timeout: 15000,
        })
        .toContain(entry.h1);
      await assertHydratedBasics(page, entry);
    }
  });

  test('dashboard shell does not prerender the prep switcher and hydration is clean', async ({ browser, page }) => {
    const ssrContext = await browser.newContext({ javaScriptEnabled: false });
    const ssrPage = await ssrContext.newPage();

    await ssrPage.goto(fullUrl('/dashboard'), { waitUntil: 'domcontentloaded' });
    await expect(ssrPage.getByTestId('prep-roadmap-switcher')).toHaveCount(0);
    await ssrContext.close();

    const runtimeIssues = collectClientRuntimeIssues(page);
    for (const path of ['/dashboard', '/coding']) {
      runtimeIssues.length = 0;
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('app-root')).toBeVisible();
      await page.waitForTimeout(300);
      expectNoHydrationOrChunkIssues(runtimeIssues, path);
    }
  });

  test('home intent stays stable between SSR and hydration, and differs from blueprint index intent', async ({ browser, page }) => {
    const ssrContext = await browser.newContext({ javaScriptEnabled: false });
    const ssrPage = await ssrContext.newPage();

    await ssrPage.goto(fullUrl('/'), { waitUntil: 'domcontentloaded' });
    const ssrHomeTitle = await ssrPage.title();
    const ssrHomeH1 = (await ssrPage.locator('h1').first().textContent())?.trim() || '';

    expect(normalizeText(ssrHomeTitle)).toContain('frontend interview prep: questions, coding & system design');
    expect(normalizeText(ssrHomeH1)).toContain('practice frontend interviews');

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const hydratedHomeTitle = await page.title();
    const hydratedHomeH1 = (await page.locator('h1').first().textContent())?.trim() || '';

    expect(normalizeText(hydratedHomeTitle)).toContain('frontend interview prep: questions, coding & system design');
    expect(normalizeText(hydratedHomeH1)).toContain('practice frontend interviews');
    expect(normalizeText(hydratedHomeH1)).toBe(normalizeText(ssrHomeH1));

    await page.goto('/guides/interview-blueprint', { waitUntil: 'domcontentloaded' });
    const guidesTitle = await page.title();
    const guidesH1 = (await page.locator('h1').first().textContent())?.trim() || '';

    expect(normalizeText(guidesTitle)).not.toContain('frontend interview prep: questions, coding & system design');
    expect(normalizeText(guidesTitle)).not.toBe(normalizeText(hydratedHomeTitle));
    expect(normalizeText(guidesH1)).not.toBe(normalizeText(hydratedHomeH1));

    await ssrContext.close();
  });

  test('SSR sitemap sampling does not collapse to home meta', async ({ browser, request }) => {
    let response = await request.get(`${BASE_URL}/sitemap-1.xml`);
    if (!response.ok()) {
      response = await request.get(`${BASE_URL}/sitemap.xml`);
    }
    expect(response.ok()).toBeTruthy();

    const xml = await response.text();
    const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g))
      .map((m) => m[1])
      .filter((url) => {
        if (!url) return false;
        try {
          const parsed = new URL(url);
          return parsed.pathname !== '/';
        } catch {
          return url !== '/' && url !== `${BASE_URL}/` && url !== BASE_URL;
        }
      })
      .slice(0, 5);

    expect(urls.length).toBeGreaterThan(0);

    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    for (const url of urls) {
      let path = url;
      try {
        const parsed = new URL(url);
        path = `${parsed.pathname}${parsed.search}`;
      } catch {
        path = url;
      }
      await page.goto(fullUrl(path), { waitUntil: 'domcontentloaded' });
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).not.toBe(`${BASE_URL}/`);
      const title = await page.title();
      expect(title).not.toBe(HOME_TITLE);
    }

    await context.close();
  });
});
