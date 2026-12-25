/**
 * What /machine-coding says about real rounds, kept in one place so that a new report is one edit.
 *
 * Read on 24 and 25 December 2026: 81 candidate reports of frontend rounds. 50 of them call the round "machine
 * coding"; the other 31 describe the same kind of round under another name.
 */
export const MACHINE_CODING_REPORT_COUNT = 81;

/** One exercise of ours, by its path. The page asks the generated route list whether it needs Premium. */
export type MachineCodingExercise = { label: string; path: string };

export type MachineCodingRound = {
  company: string;
  role: string;
  /** First and last year of the reports; one number when they are the same. */
  years: [number] | [number, number];
  reports: number;
  /** Left out when no report states it. */
  time?: string;
  task: string;
  tools?: string;
  /** Exercises that ask for the same thing. */
  practice?: MachineCodingExercise[];
  /** Exercises that are close to it. */
  similar?: MachineCodingExercise[];
};

const AUTOCOMPLETE = { label: 'React autocomplete', path: '/react/coding/react-autocomplete-search-starter' };
const DROPDOWN = { label: 'Dropdown in plain JavaScript', path: '/react/coding/react-vanilla-dropdown-port' };
const FILE_EXPLORER = { label: 'React file explorer', path: '/react/coding/react-file-explorer' };
const SCHEMA_FORM = { label: 'React form from a schema', path: '/react/coding/react-schema-form-submit' };
const TODO_LIST = { label: 'React todo list', path: '/react/coding/react-todo-list' };

/**
 * The company list, by number of reports and then by date.
 *
 * - Only companies without a guide of ours. A company with a guide has its reported questions there, most of them
 *   Premium, and this list is open to everyone; machine-coding-hub.component.spec.ts checks it.
 * - Only reports that call the round "machine coding" and say what was built.
 * - The page shows no source per row: the sources are the comment above each one. "LC" is a LeetCode Discuss post,
 *   "notes" the interview notes of one candidate, saumyadip25, on GitHub.
 */
export const MACHINE_CODING_ROUNDS: readonly MachineCodingRound[] = [
  // LC 7594200, 6943688, 6909362, 6680220; Medium @karunakumari000532 (August 2025); roundz (April 2025)
  {
    company: 'Flipkart',
    role: 'UI Engineer 2 and Frontend',
    years: [2025, 2026],
    reports: 6,
    time: '90 to 120 min',
    task: 'An email inbox, a chat app or a calendar from a written brief, then a code review. 15 to 30 candidates can share the call.',
    tools: 'Plain HTML, CSS and JavaScript',
    similar: [DROPDOWN, { label: 'React weekly calendar', path: '/react/coding/react-weekly-calendar' }],
  },
  // LC 6866999, 6399134, 6273899; Medium @iamyashkhandelwal (December 2023)
  {
    company: 'Razorpay',
    role: 'Frontend Engineer',
    years: [2023, 2025],
    reports: 4,
    time: '90 min in two reports',
    task: 'One component like those in a UI library: tabs, a dropdown with search, a carousel or pagination.',
    tools: 'React',
    practice: [{ label: 'React tabs', path: '/react/coding/react-tabs-switcher' }],
    similar: [AUTOCOMPLETE],
  },
  // LC 7150898; notes (July 2024)
  {
    company: 'MakeMyTrip',
    role: 'Senior Software Engineer',
    years: [2024, 2025],
    reports: 2,
    time: '60 min in 2024',
    task: 'Progress bars that fill one after another, then a file explorer. In 2024, a counter with start, stop and reset.',
    tools: 'React in 2025',
    practice: [FILE_EXPLORER],
    similar: [{ label: 'React countdown timer', path: '/react/coding/react-countdown-timer' }],
  },
  // LC 6422079, 6334442
  {
    company: 'Swiggy',
    role: 'Frontend SDE 1 and 2',
    years: [2024, 2025],
    reports: 2,
    time: 'Part of an online test in 2024',
    task: 'A file explorer with nested folders, or a text editor.',
    tools: 'React on HackerRank',
    practice: [FILE_EXPLORER],
  },
  // notes (August 2024); GeeksforGeeks (2023)
  {
    company: 'Kotak',
    role: 'SDE 2 Frontend',
    years: [2023, 2024],
    reports: 2,
    time: '30 min of a 60 min round in 2024',
    task: 'A file explorer where you add and delete files and folders. In 2023, a progress bar that pauses and resumes.',
    tools: 'CodeSandbox in 2024, React in 2023',
    practice: [FILE_EXPLORER],
  },
  // LC 8283595
  {
    company: 'Postman',
    role: 'Software Engineer Frontend',
    years: [2026],
    reports: 1,
    task: 'A form builder: add fields in a side panel, see the live form and submit its values.',
    tools: 'React',
    similar: [SCHEMA_FORM],
  },
  // Medium @yashpreetbathla (May 2026)
  {
    company: 'Headout',
    role: 'Senior Frontend',
    years: [2026],
    reports: 1,
    task: 'Infinite scroll and a list of 10,000 rows.',
    tools: 'Plain JavaScript',
    practice: [{ label: 'Virtualized list of 10,000 rows', path: '/react/coding/react-virtualized-list-recycling' }],
  },
  // Medium @yashpreetbathla (May 2026)
  {
    company: 'Harness',
    role: 'Senior Frontend',
    years: [2026],
    reports: 1,
    task: 'A memory pattern game on a grid.',
    tools: 'Plain JavaScript and CSS',
    similar: [{ label: 'React memory card game', path: '/react/coding/react-memory-card-game' }],
  },
  // LC 7911432
  {
    company: 'FanCode',
    role: 'SDE 1 Frontend',
    years: [2026],
    reports: 1,
    time: '60 min',
    task: 'A given UI, built live. The online test before it asks for a to-do list.',
    tools: 'React in the test',
    practice: [TODO_LIST],
    similar: [{ label: 'Landing page from a design spec', path: '/react/coding/react-landing-page-design-spec' }],
  },
  // LC 7598082
  {
    company: 'Jio Hotstar',
    role: 'SDE 2 Frontend',
    years: [2025, 2026],
    reports: 1,
    task: 'A dropdown, then its edge cases, accessibility, state and performance.',
    practice: [DROPDOWN],
  },
  // notes (October 2025)
  {
    company: 'CommerceIQ',
    role: 'SDE 2 Frontend',
    years: [2025],
    reports: 1,
    time: '60 min',
    task: 'A task queue with progress bars, three running at once.',
    tools: 'React, Vue, Svelte or Angular',
    similar: [{ label: 'Concurrency limit in JavaScript', path: '/javascript/coding/js-concurrency-map-limit' }],
  },
  // notes (October 2025)
  {
    company: 'TrueFoundry',
    role: 'Senior Frontend',
    years: [2025],
    reports: 1,
    time: '30 min of a 60 min round',
    task: 'Tic-tac-toe on an N by N board.',
    tools: 'React',
    practice: [{ label: 'React tic-tac-toe', path: '/react/coding/react-tictactoe' }],
  },
  // notes (September 2025)
  {
    company: 'Arctic Wolf',
    role: 'Senior Developer UI',
    years: [2025],
    reports: 1,
    time: '60 min',
    task: 'A to-do list with three filter tabs.',
    practice: [TODO_LIST],
  },
  // Code360 (September 2025)
  {
    company: 'Deutsche Telekom Digital Labs',
    role: 'Frontend Engineer 2',
    years: [2025],
    reports: 1,
    time: 'Part of a 45-minute round',
    task: 'A checkbox list with Select All.',
    practice: [{ label: 'React nested checkboxes', path: '/react/coding/react-nested-checkboxes' }],
  },
  // Medium @abhishek4075 (August 2025)
  {
    company: 'Mercer Mettl',
    role: 'SDE 2',
    years: [2025],
    reports: 1,
    time: 'Part of a 2-hour round',
    task: 'A search box with suggestions.',
    practice: [AUTOCOMPLETE],
  },
  // LC 6992535
  {
    company: 'Zeta',
    role: 'SDE 1 Frontend',
    years: [2025],
    reports: 1,
    task: 'A search bar that calls an API after a 200 ms pause.',
    tools: 'React',
    practice: [AUTOCOMPLETE],
  },
  // Medium @abhishek4075 (April 2025)
  {
    company: 'SaaS Labs',
    role: 'SDE 2',
    years: [2025],
    reports: 1,
    task: 'A to-do app with search and saved tasks.',
    tools: 'React',
    practice: [TODO_LIST],
  },
  // notes (July 2024)
  {
    company: 'CoinDCX',
    role: 'Senior Frontend',
    years: [2024],
    reports: 1,
    time: '60 min',
    task: 'Nested comments: add, edit and delete.',
    practice: [{ label: 'React nested comments', path: '/react/coding/react-nested-comments' }],
  },
  // notes (July 2024)
  {
    company: 'Eightfold',
    role: 'Senior Frontend',
    years: [2024],
    reports: 1,
    time: '60 min',
    task: 'A form built from a config, with validation.',
    practice: [SCHEMA_FORM],
  },
];

/** Reports on the list by one and the same candidate: the rows whose comment says "notes". */
export const MACHINE_CODING_REPORTS_BY_ONE_CANDIDATE = 7;

/** The two FAQ answers that count reports. Both count the 50 that call the round "machine coding". */
export const MACHINE_CODING_REPORT_FAQS = [
  {
    question: 'How long is a machine coding round?',
    answer:
      'Most often 60 minutes. We read 50 reports that call it a machine coding round, and 27 give a time: 13 say 60 minutes, six say 90, five say two hours and three say 45 to 60 minutes. In three of the 60-minute rounds, the build itself got only 20 to 30 minutes.',
  },
  {
    question: 'Can I use React in a machine coding round?',
    answer:
      'Often, but ask your recruiter first. In the 50 reports we read that call it a machine coding round, 18 rounds were done in React and 10 did not allow a framework. Every Flipkart report that names the tools asks for plain HTML, CSS and JavaScript; candidates at Razorpay, Swiggy and Postman built in React. If frameworks are not allowed, redo one exercise here in plain JavaScript before the day.',
  },
];
