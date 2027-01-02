/**
 * What the company plan needs to know about each row of COMPANY_INTERVIEW_PROCESSES: what a round tests,
 * stable ids for saved plans, which list a plan opens on, and short notes.
 *
 * It is separate from the process table because an edit to that table re-dates every company guide in the
 * SEO inventory, and no public page imports this file. company-plan-rounds.spec.ts fails when a list or a
 * stage of the table has no entry here, so a new stage goes in both files.
 *
 * Notes only shorten the table's own text: they never add a claim.
 */
export const COMPANY_PLAN_LEVELS = ['junior', 'mid', 'senior', 'staff'] as const;
export type CompanyPlanLevel = (typeof COMPANY_PLAN_LEVELS)[number];

/**
 * recruiter: a call about background and logistics.
 * coding: hands-on or spoken technical work, assessments and take-homes included.
 * design: frontend system design or architecture.
 * people: behavioural, values and manager conversations.
 * outcome: a decision, an offer or team matching, with nothing to prepare.
 * other: a real round FrontendAtlas has no practice for, such as a Rails interview.
 */
export type CompanyPlanRoundKind = 'recruiter' | 'coding' | 'design' | 'people' | 'outcome' | 'other';

export type CompanyPlanRound = {
  /** Saved on accounts: keep it when the stage is renamed. Unique within its list. */
  readonly id: string;
  /** Matches InterviewProcessStage.stage. */
  readonly stage: string;
  /** Main topic first. An onsite or another mixed round lists every topic it covers. */
  readonly kinds: readonly CompanyPlanRoundKind[];
  /** Replaces the first sentence of the stage format when that is too long or says too little. */
  readonly note?: string;
  /** Task routes an editor adds to this round beyond its process row. A plan labels them as our pick. */
  readonly picks?: readonly string[];
};

export type CompanyPlanVariant = {
  /** Saved on accounts: keep it when the list is renamed. Unique within its company. */
  readonly id: string;
  /** Matches InterviewProcessVariant.title. */
  readonly title: string;
  /** Companies with several lists: "These rounds come from <from>." */
  readonly from?: string;
  /** Companies with several lists: the question that switches a plan to this list. */
  readonly ask?: string;
  /**
   * Companies with several lists: the list every plan opens on, whatever the level. The others are one click away
   * on the switch line, also for every level.
   */
  readonly default?: true;
  /** Set only where the table names the levels its accounts come from. Other levels get a warning. */
  readonly reported?: { readonly levels: readonly CompanyPlanLevel[]; readonly who: string };
  /** The table groups these rounds by type and gives no order, so the plan says so instead of "in order". */
  readonly unordered?: true;
  /** The rounds for students, interns and new graduates; the form offers this list under the level question. */
  readonly students?: true;
  readonly rounds: readonly CompanyPlanRound[];
};

export type CompanyPlanCompany = {
  /**
   * A reported question belongs to the lists whose stages cite one of its sources. This names the lists for
   * the questions whose sources no list cites: the list the account matches, else the first list.
   */
  readonly reportVariants?: Readonly<Record<string, readonly string[]>>;
  /**
   * Round ids for a reported task whose report the process table cites on no stage, so the plan does not drop it on
   * the first coding round. Ids are looked up in whichever list the task lands on.
   */
  readonly reportRounds?: Readonly<Record<string, readonly string[]>>;
  readonly variants: readonly CompanyPlanVariant[];
};

export const COMPANY_PLAN_NOTE_MAX_LENGTH = 120;

/** The line a plan shows under a round. */
export function companyPlanRoundNote(round: CompanyPlanRound, format: string): string {
  return round.note ?? format.match(/^.+?[.!?]["”]?(?=\s+[A-Z"“]|$)/)?.[0] ?? format;
}

/** Capital One's CodeSignal test is the same in both of its lists, and so is the practice the plan picks for it. */
const CAPITAL_ONE_ASSESSMENT_PICKS: readonly string[] = [
  '/javascript/coding/js-valid-parentheses',
  '/javascript/coding/js-maze-path',
  '/javascript/coding/js-longest-substring-without-repeating',
];

export const COMPANY_PLAN_ROUNDS: Readonly<Record<string, CompanyPlanCompany>> = {
  agoda: {
    variants: [
      {
        id: 'bangkok',
        title: 'Front-end engineers, Bangkok relocation loops, Senior and Staff, 2025 to 2026',
        from: 'Senior and Staff candidates in Bangkok',
        ask: 'Interviewing in Bangkok?',
        default: true,
        reported: { levels: ['senior', 'staff'], who: 'Senior and Staff candidates' },
        rounds: [
          { id: 'recruiter-prep-call', stage: 'Recruiter prep call', kinds: ['recruiter'] },
          {
            id: 'hackerrank-assessment',
            stage: 'HackerRank assessment',
            kinds: ['coding'],
            note: 'A HackerRank online test per the official page; one 2025 Senior account had an online assessment, the others none.',
          },
          {
            id: 'coding-interview',
            stage: 'Coding interview',
            kinds: ['coding'],
            note: '60 minutes on HackerRank: two easy-to-medium DSA problems in JavaScript, then a few spoken follow-up questions.',
          },
          {
            id: 'frontend-platform-interview',
            stage: 'Frontend Platform interview',
            kinds: ['coding'],
            note: '60 minutes on HackerRank: spoken questions, a JavaScript implementation or a front-end architecture discussion.',
            // Prompt 5 practises the utility a Staff account's JavaScript implementation round asked for; its report is
            // also cited on the coding hour, which would otherwise take the task as a DSA problem.
            picks: ['/javascript/trivia/js-web-fundamentals-hour-hotel-booking', '/javascript/coding/js-debounce'],
          },
          {
            id: 'preliminary-call',
            stage: 'Preliminary call',
            kinds: ['recruiter'],
            note: '30 minutes with the recruiter on compensation, relocation and feedback.',
          },
          {
            id: 'architecture-interview',
            stage: 'Architecture interview',
            kinds: ['design'],
            note: '60 minutes on a frontend-flavoured product design such as a hotel search page, with no diagram expected.',
            picks: ['/system-design/hotel-search-page-frontend'],
          },
          {
            id: 'culture-fit',
            stage: 'Culture fit',
            kinds: ['people'],
            note: '60 minutes with an engineering manager on behavioural questions.',
          },
          {
            id: 'decision-and-offer',
            stage: 'Decision and offer',
            kinds: ['outcome'],
            note: 'The official target is a decision within two weeks of the last round, or under 30 days overall.',
          },
        ],
      },
      {
        id: 'gurgaon',
        title: 'Front-end engineers, Gurgaon, 2024 to 2025',
        from: 'candidates in Gurgaon',
        ask: 'Interviewing in Gurgaon?',
        rounds: [
          {
            id: 'online-assessment-or-take-home',
            stage: 'Online assessment or take-home',
            kinds: ['coding'],
            note: 'An online assessment of HTML/CSS and JavaScript questions, or a React and TypeScript take-home.',
          },
          { id: 'hr-screen', stage: 'HR screen', kinds: ['recruiter'] },
          {
            id: 'coding-round',
            stage: 'Coding round',
            kinds: ['coding'],
            note: '60 minutes of JavaScript or DSA problems, on HackerRank in one account.',
          },
          {
            id: 'platform-or-architecture-round',
            stage: 'Platform or architecture round',
            kinds: ['coding', 'design'],
            note: 'Spoken JavaScript and front-end questions, or a 60-minute front-end architecture design.',
            picks: ['/javascript/trivia/js-web-fundamentals-hour-hotel-booking', '/system-design/hotel-search-page-frontend'],
          },
          { id: 'hr-salary-and-relocation-call', stage: 'HR salary and relocation call', kinds: ['recruiter'] },
          {
            id: 'managerial-or-technical-strategy-round',
            stage: 'Managerial or technical-strategy round',
            kinds: ['people'],
            note: 'A managerial round in a 2024 account, a 60-minute technical-strategy round in a 2025 account.',
          },
        ],
      },
    ],
  },
  airbnb: {
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers, mostly 2024 to April 2026',
        // Most accounts list tasks without naming the round, so the table groups the rows by type and gives no order.
        unordered: true,
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: 'Usually one small interface, built live; a few accounts had a JavaScript, debugging or algorithm task instead.',
          },
          {
            id: 'coding-ui-or-react',
            stage: 'Coding: UI or React',
            kinds: ['coding'],
            note: 'UI built live in React or plain DOM code; a card game in 7 accounts from 2022 to 2025.',
          },
          {
            id: 'coding-javascript',
            stage: 'Coding: JavaScript',
            kinds: ['coding'],
            note: 'JavaScript coding without a framework, a round of its own in a 2024 frontend loop.',
          },
          { id: 'frontend-system-design', stage: 'Frontend system design', kinds: ['design'] },
          { id: 'experience-deep-dive', stage: 'Experience deep dive', kinds: ['people'] },
          { id: 'core-values-or-behavioural', stage: 'Core values or behavioural', kinds: ['people'] },
          {
            id: 'algorithms',
            stage: 'Algorithms',
            kinds: ['coding'],
            note: 'Accounts disagree: one reports no algorithms, two from 2025 report a LeetCode-hard problem.',
          },
          { id: 'team-matching', stage: 'Team matching', kinds: ['outcome'] },
        ],
      },
    ],
    // One of the card game's seven accounts had it in the screen; the exercise still stands under the UI round only.
    reportRounds: { 'react-shuffle-and-deal-cards': ['coding-ui-or-react'] },
  },
  airwallex: {
    variants: [
      {
        id: 'singapore',
        title: 'Frontend engineers, Singapore, 2025',
        from: 'three frontend loops in 2025, two of them in Singapore',
        ask: 'Interviewing for a frontend role in Singapore?',
        default: true,
        rounds: [
          { id: 'hr-screen', stage: 'Recruiter or HR screen', kinds: ['recruiter'] },
          {
            id: 'technical-round-1',
            stage: 'Technical round 1',
            kinds: ['coding'],
            note: 'Live coding: a React task or coding problems explained on a shared screen.',
          },
          { id: 'technical-round-2', stage: 'Technical round 2', kinds: ['coding', 'people'] },
          { id: 'third-round', stage: 'Third round', kinds: ['other'] },
        ],
      },
      {
        id: 'australia',
        title: 'Frontend engineers, Australia, 2023 and 2025',
        from: 'frontend loops in Sydney and Melbourne in 2023 and 2025',
        ask: 'Interviewing for a frontend role in Australia?',
        rounds: [
          { id: 'recruiter-screen', stage: 'Recruiter screen', kinds: ['recruiter'] },
          {
            id: 'project-interview',
            stage: 'Project and behaviour interview',
            kinds: ['people'],
            note: 'An hour with an engineering manager and a lead engineer on a recent project and its decisions.',
          },
          { id: 'coding-exercise', stage: 'Coding exercise', kinds: ['coding'] },
          { id: 'take-home-review', stage: 'Take-home review panel', kinds: ['coding'] },
          {
            id: 'final',
            stage: 'Final',
            kinds: ['people', 'coding'],
            note: 'An hour with a director and a senior engineer: a project deep dive, architecture and brain teasers.',
          },
        ],
      },
      {
        id: 'official-2022',
        title: 'The engineering process Airwallex published in 2022',
        from: "Airwallex's own 2022 post on getting hired",
        ask: 'Interviewing for a general engineering role?',
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          { id: 'tech-screen', stage: 'Tech screen', kinds: ['coding'] },
          {
            id: 'take-home-or-live',
            stage: 'Take-home or live coding',
            kinds: ['coding'],
            note: 'A take-home of about 3 to 4 hours, or a harder problem coded live in 60 minutes.',
          },
          { id: 'design-and-problem-solving', stage: 'System design and problem solving', kinds: ['design', 'coding'] },
          { id: 'final-senior-leader', stage: 'Final with a senior leader', kinds: ['people'] },
        ],
      },
      {
        id: 'london-2026',
        title: 'Engineering roles in London, 2026',
        from: "Airwallex's own 2026 post on London",
        ask: 'Interviewing for an engineering role in London?',
        rounds: [
          { id: 'coding-interview', stage: 'Coding interview', kinds: ['coding'] },
          { id: 'system-design-interview', stage: 'System design interview', kinds: ['design'] },
          { id: 'hiring-manager-interview', stage: 'Hiring manager interview', kinds: ['people'] },
          {
            id: 'bar-raiser',
            stage: 'Bar raiser',
            kinds: ['people'],
            note: 'Motivations, behaviours, fit with the values and operating principles, and how you use AI.',
          },
        ],
      },
      {
        id: 'early-careers',
        title: 'Early careers, 2026',
        from: "Airwallex's early-careers page and a 2026 intern account",
        ask: 'Interviewing as an intern or graduate?',
        students: true,
        rounds: [
          { id: 'early-careers-recruiter-screen', stage: 'Early-careers recruiter screen', kinds: ['recruiter'] },
          { id: 'working-sessions', stage: 'Technical or working sessions', kinds: ['coding'] },
        ],
      },
    ],
  },
  amazon: {
    reportVariants: {
      'js-array-prototype-filter': ['experienced'],
      'js-array-prototype-map': ['experienced'],
      'js-array-prototype-reduce': ['experienced'],
      'js-array-sort': ['experienced'],
      'react-accordion-faq': ['experienced'],
    },
    variants: [
      {
        id: 'experienced',
        title: 'Front End Engineer, experienced hires',
        from: 'experienced hires',
        ask: 'Interviewing as an experienced hire?',
        default: true,
        rounds: [
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: '90 minutes for two JavaScript coding questions, then system design scenarios and a work style survey.',
          },
          { id: 'phone-screen', stage: 'Phone screen', kinds: ['coding', 'people'] },
          {
            id: 'loop-coding-interviews',
            stage: 'Loop: coding interviews',
            kinds: ['coding'],
            note: 'Three interviews on maintainable code, problem solving, and data structures and algorithms.',
          },
          { id: 'loop-front-end-system-design', stage: 'Loop: front-end system design', kinds: ['design'] },
          { id: 'loop-leadership-principles', stage: 'Loop: Leadership Principles', kinds: ['people'] },
        ],
      },
      {
        id: 'students',
        title: 'Students and new graduates',
        from: 'students and new graduates',
        ask: 'Interviewing as a student or new graduate?',
        // Two tracks in one list: the internship round and the new-graduate rounds are not one sequence.
        unordered: true,
        students: true,
        rounds: [
          { id: 'internship-interviews', stage: 'Internship interviews', kinds: ['coding', 'people'] },
          { id: 'new-graduate-first-round', stage: 'New graduate first round', kinds: ['coding'] },
          { id: 'new-graduate-final-stage', stage: 'New graduate final stage', kinds: ['coding'] },
        ],
      },
    ],
  },
  'american-express': {
    variants: [
      {
        id: 'experienced',
        title: 'Engineers with experience, 2022 to 2026',
        from: 'engineers with experience in India and the United States, from 2022 to 2026',
        ask: 'Interviewing with work experience?',
        default: true,
        rounds: [
          {
            id: 'first-contact',
            stage: 'First contact',
            kinds: ['recruiter'],
            note: 'A call or a message from a recruiter about your experience and the pay you expect.',
          },
          {
            id: 'first-technical-interview-react-questions',
            stage: 'First technical interview: React questions',
            kinds: ['coding'],
            note: 'Short questions about React, for 20 to 30 minutes in one account. Java can come up too, whatever the job title says.',
          },
          {
            id: 'first-technical-interview-coding-task',
            stage: 'First technical interview: coding task',
            kinds: ['coding'],
            note: 'Something small to build in React, an algorithm task, or both.',
          },
          {
            id: 'second-technical-interview',
            stage: 'Second technical interview',
            kinds: ['coding', 'design'],
            note: 'Your own project in detail, then deeper questions on React, JavaScript and, in some jobs, Java.',
          },
          {
            id: 'scenario-interview',
            stage: 'Scenario interview',
            kinds: ['design'],
            note: 'You hear about a situation and say what you would do. One account describes this interview.',
          },
          {
            id: 'managerial-round',
            stage: 'Managerial round',
            kinds: ['people', 'coding'],
            note: 'Your project, how your team works and why you want to join, with technical questions in between.',
          },
        ],
      },
      {
        id: 'graduates',
        title: 'Students and graduates, with one older account, 2019 to 2026',
        from: 'six accounts by students, graduates and one full-stack developer, from 2019 to 2026',
        ask: 'Interviewing as an intern or a graduate?',
        students: true,
        rounds: [
          {
            id: 'online-test',
            stage: 'Online test',
            kinds: ['coding'],
            note: 'A coding test against the clock, for 60 or 90 minutes. Five of the six tests had three tasks.',
            picks: ['/javascript/coding/js-best-time-to-buy-and-sell-stock', '/javascript/coding/js-number-warm-ups'],
          },
          {
            id: 'technical-interview',
            stage: 'Technical interview',
            kinds: ['coding'],
            note: 'Your project or internship, databases, and the basics of JavaScript or React. Some accounts had a short piece of code.',
          },
          {
            id: 'final-talk',
            stage: 'Final talk',
            kinds: ['people'],
            note: 'A manager, a director or HR asks about you, your project and your reasons, for 30 minutes in one account.',
          },
        ],
      },
      {
        id: 'official-student-steps',
        title: 'Students and apprentices: the official steps',
        from: "American Express's page for students",
        ask: 'Interviewing for an internship in the United States or an apprenticeship in the United Kingdom?',
        rounds: [
          {
            id: 'recorded-video-two-interviews-and-an-assessment',
            stage: 'Recorded video, two interviews and an assessment',
            kinds: ['people', 'coding'],
            note: 'You send in recorded answers and then have two video interviews of 30 minutes. Technology jobs add an assessment.',
          },
          {
            id: 'coding-test-online-event-and-two-interviews',
            stage: 'Coding test, online event and two interviews',
            kinds: ['coding', 'people'],
            note: 'Seven days for a coding test, then an online event with two interviews of 30 minutes, one right after the other.',
            picks: ['/javascript/coding/js-best-time-to-buy-and-sell-stock', '/javascript/coding/js-number-warm-ups'],
          },
        ],
      },
    ],
  },
  anduril: {
    // The 2025 FrontendLead accounts behind the memory card game (a full-time L2 loop) and the object triage console (a
    // senior L5 onsite) are United States frontend loops that no stage cites.
    reportVariants: { 'react-memory-card-game': ['us'], 'object-triage-console': ['us'] },
    variants: [
      {
        id: 'us',
        title: 'Frontend engineers, United States',
        from: 'frontend engineers in the United States',
        ask: 'Interviewing for a full-time role?',
        default: true,
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: 'About an hour on one applied frontend problem rather than a LeetCode puzzle, built live and usually in React.',
          },
          {
            id: 'onsite',
            stage: 'Onsite',
            kinds: ['coding', 'design', 'people'],
            note: 'Three or four interviews: two coding rounds, one system design round and one behavioral interview.',
          },
          { id: 'decision', stage: 'Decision', kinds: ['outcome'] },
        ],
      },
      {
        id: 'interns',
        title: 'Frontend interns, 2023',
        from: 'a 2023 internship loop',
        ask: 'Interviewing for an internship?',
        students: true,
        rounds: [
          { id: 'introductory-interview', stage: 'Introductory interview', kinds: ['recruiter'] },
          { id: 'two-technical-rounds', stage: 'Two technical rounds', kinds: ['coding'] },
          { id: 'behavioral-interview', stage: 'Behavioral interview', kinds: ['people'] },
        ],
      },
    ],
  },
  apple: {
    // The 2025 IC3 account is cited on the assessment, the recruiter call and the screen; its nested-tabs task was the
    // screen's main coding task, not an assessment question.
    reportRounds: {
      'js-build-tree-from-flat-list': ['technical-screen'],
    },
    variants: [
      {
        id: 'main',
        title: 'Frontend roles (the loop varies by team)',
        rounds: [
          { id: 'online-assessment', stage: 'Online assessment', kinds: ['coding'] },
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          { id: 'hiring-manager-conversation', stage: 'Hiring manager conversation', kinds: ['people'] },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: 'Usually 45–60 minutes of React, JavaScript or TypeScript coding, sometimes with an algorithm problem.',
          },
          {
            id: 'team-loop',
            stage: 'Team loop',
            kinds: ['coding', 'people'],
            note: 'Usually four to seven interviews of 30–60 minutes, mostly JavaScript, React and CSS coding and concepts.',
          },
        ],
      },
    ],
  },
  atlassian: {
    variants: [
      {
        id: 'frontend',
        title: 'The frontend interviews',
        from: 'candidates for frontend jobs and engineers of other teams, from 2022 to 2026',
        ask: 'Interviewing for a frontend job?',
        default: true,
        rounds: [
          {
            id: 'technical-screening',
            stage: 'Technical screening',
            kinds: ['coding'],
            note: 'One problem with an engineer: first the code, and then a talk about its design.',
            picks: ['/javascript/coding/js-feature-flag-client', '/javascript/coding/js-batch-by-size-or-time'],
          },
          {
            id: 'karat-screen-until-early-2026',
            stage: 'Karat screen, until early 2026',
            kinds: ['coding'],
            note: 'JavaScript output, short questions, a small piece of UI in HTML and CSS, and a list without a framework.',
            picks: [
              '/javascript/trivia/js-event-loop-nested-microtask-output',
              '/react/coding/react-vanilla-repair-a-list',
              '/css/coding/css-style-given-page',
            ],
          },
          {
            id: 'ai-enabled-coding',
            stage: 'AI-enabled coding',
            kinds: ['coding'],
            note: 'Add features to a project that exists, with an AI assistant, and explain each change.',
            picks: ['/react/coding/react-finish-the-piano-guide', '/react/coding/react-ai-assistant-three-changes'],
          },
          {
            id: 'javascript-coding',
            stage: 'JavaScript coding',
            kinds: ['coding'],
            note: 'A helper in plain JavaScript, without a page.',
            picks: ['/javascript/coding/js-feature-flag-client', '/javascript/coding/js-measure-duration'],
          },
          {
            id: 'browser-coding',
            stage: 'Browser coding',
            kinds: ['coding'],
            note: 'A small piece of UI, such as a game on a board, a tree, tabs or a menu. Tests matter.',
            picks: ['/react/coding/react-tree-load-on-demand', '/react/coding/react-vanilla-line-game'],
          },
          {
            id: 'system-design',
            stage: 'System design',
            kinds: ['design'],
            note: 'Most often a board with columns and cards. For P60, an editor for several people.',
            picks: ['/system-design/team-task-board', '/system-design/shared-text-editor'],
          },
          {
            id: 'management-interview',
            stage: 'Management interview',
            kinds: ['people'],
            note: 'Projects that you have led, the way your team works, and results.',
          },
          {
            id: 'values-interview',
            stage: 'Values interview',
            kinds: ['people'],
            note: 'Questions about the values of the company. Have a true story ready for each one.',
          },
        ],
      },
      {
        id: 'full-stack',
        title: 'Full stack: what was different',
        from: 'full-stack candidates, in 2024 and 2025',
        ask: 'Interviewing for a full-stack job?',
        rounds: [
          {
            id: 'karat-screen-for-full-stack-until-early-2026',
            stage: 'Karat screen for full stack, until early 2026',
            kinds: ['coding'],
            note: 'Describe a login step by step, and then write a task with words and letters.',
            picks: ['/javascript/trivia/js-jwt-vs-session-cookies', '/javascript/coding/js-sort-by-frequency'],
          },
          {
            id: 'full-stack-craft',
            stage: 'Full-stack craft',
            kinds: ['design', 'people'],
            note: 'A talk without code: a request from the browser to the database, or one of your projects.',
            picks: ['/javascript/trivia/js-what-happens-when-you-type-a-url'],
          },
          {
            id: 'browser-coding-for-full-stack',
            stage: 'Browser coding for full stack',
            kinds: ['coding'],
            note: 'A bar chart, a table that filters, or a dropdown.',
            picks: [
              '/react/coding/react-vanilla-bar-chart',
              '/react/coding/react-dashboard-with-filters',
              '/react/coding/react-vanilla-dropdown-port',
            ],
          },
        ],
      },
    ],
  },
  autodesk: {
    variants: [
      {
        id: 'israel',
        title: 'Frontend and web jobs in Israel, 2020 to 2025',
        from: 'candidates for frontend and web jobs in Israel, from 2020 to 2025',
        ask: 'Interviewing for a frontend or web job in Israel?',
        rounds: [
          {
            id: 'first-call',
            stage: 'First call',
            kinds: ['coding'],
            note: 'Short questions on JavaScript, HTML and React, and sometimes two small coding tasks at the end.',
            picks: ['/javascript/trivia/js-equality-vs-strict-equality', '/javascript/coding/js-sleep'],
          },
          {
            id: 'technical-interviews',
            stage: 'Technical interviews',
            kinds: ['coding'],
            note: 'One or two talks with developers or the team lead, with questions and small tasks.',
            picks: ['/javascript/trivia/js-single-threaded', '/javascript/coding/js-implement-bind'],
          },
          {
            id: 'hr',
            stage: 'HR',
            kinds: ['people'],
            note: 'It can be the first step or the last one. Have a short story about your work ready.',
          },
        ],
      },
      {
        id: 'engineers',
        title: 'Software engineer and full-stack jobs, 2020 to 2026',
        from: 'software engineers and full-stack candidates in several countries, from 2020 to 2026',
        ask: 'Interviewing for a software engineer job?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'The job, your experience and your salary. Ask which kind of build comes later.',
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            kinds: ['people'],
            note: 'Your past work, and questions about you. It can be the second step or the last one.',
          },
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'Coding tasks that you solve online before you meet an engineer. Not everybody had one.',
            picks: ['/javascript/coding/js-deep-merge', '/javascript/coding/js-min-stack-and-sort-a-stack'],
          },
          {
            id: 'react-build',
            stage: 'React build',
            kinds: ['coding'],
            note: 'A small React app or one feature, most often with data from an API.',
            picks: ['/react/coding/react-save-every-change', '/react/coding/react-finish-the-piano-guide'],
          },
          {
            id: 'take-home',
            stage: 'Take-home',
            kinds: ['coding'],
            note: 'A project in your own time. Be ready to explain it afterwards.',
            picks: ['/javascript/coding/js-retry-with-delay', '/react/coding/react-fetch-list-states'],
          },
          {
            id: 'interviews-with-engineers',
            stage: 'Interviews with engineers',
            kinds: ['coding', 'design'],
            note: 'Technical interviews with code in a shared editor, or a talk without code about an app that you plan.',
            picks: ['/javascript/coding/js-linked-list-merge-and-reverse', '/javascript/trivia/http-caching-basics'],
          },
        ],
      },
    ],
  },
  binance: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend engineers, Taiwan and remote, 2020 to 2022',
        from: 'Taiwan and remote loops from 2020 to 2022',
        ask: 'Interviewing in Taiwan or remotely?',
        default: true,
        rounds: [
          {
            id: 'hr-contact',
            stage: 'HR contact',
            kinds: ['recruiter'],
            note: 'Taiwan and remote loops: an HR invitation on LinkedIn or a referral; in 2020, HR scheduled remote rounds.',
          },
          { id: 'technical-round-1', stage: 'Technical round 1', kinds: ['coding'] },
          {
            id: 'technical-round-2',
            stage: 'Technical round 2',
            kinds: ['coding'],
            note: 'Short implementations, the event loop, redux, token storage and an order book fed by a socket, in 2022.',
          },
          {
            id: 'technical-round-3',
            stage: 'Technical round 3',
            kinds: ['coding', 'people'],
            note: 'By account: the résumé and a design question; SSR, bundlers and performance; or Vue against React and a slow page.',
          },
          {
            id: 'team-or-fourth-technical-round',
            stage: 'Team or fourth technical round',
            kinds: ['coding', 'people'],
            note: 'A fourth round in two accounts, on topics such as caching and a CDN, fiber, a list component and English.',
          },
          { id: 'hr-and-offer', stage: 'HR and offer', kinds: ['outcome'] },
        ],
      },
      {
        id: 'juejin-and-senior',
        title: 'Juejin account, 2020, and a senior loop, 2024',
        from: 'a 2020 account on Juejin and a 2024 senior account',
        ask: 'Interviewing for a senior role?',
        rounds: [
          {
            id: 'first-technical-interview',
            stage: 'First technical interview',
            kinds: ['coding'],
            note: 'A compose and a deep copy to write, then closures, hooks and fiber, redux, design patterns and permissions.',
          },
          { id: 'second-technical-interview', stage: 'Second technical interview', kinds: ['coding', 'people'] },
          {
            id: 'senior-question-drill',
            stage: 'Senior question drill',
            kinds: ['coding'],
            note: 'One stream of questions on CSS, React, JavaScript, Webpack and algorithms, with no résumé questions.',
          },
        ],
      },
    ],
  },
  bloomberg: {
    variants: [
      {
        id: 'experienced',
        title: 'Experienced frontend, UI, web and JavaScript roles, 2019 to 2026',
        from: 'experienced frontend, UI, web and JavaScript loops from 2019 to 2026, most of them senior',
        ask: 'Interviewing for an experienced frontend role?',
        default: true,
        reported: { levels: ['mid', 'senior'], who: 'experienced engineers, most of them senior' },
        rounds: [
          { id: 'recruiter-or-hr-screen', stage: 'Recruiter or HR screen', kinds: ['recruiter'] },
          {
            id: 'technical-phone-screen',
            stage: 'Technical phone screen',
            kinds: ['coding'],
            note: '45 to 60 minutes with one engineer on HackerRank or CoderPad: mostly a React build or a JavaScript task.',
          },
          {
            id: 'team-specific-loops',
            stage: 'Team-specific loops',
            kinds: ['other'],
            note: 'Each team can run its own screen and onsite, and the number of rounds and the language rules differ.',
          },
          {
            id: 'onsite-coding',
            stage: 'Onsite: coding',
            kinds: ['coding'],
            note: 'Rounds of about an hour with two engineers: a React build, theory or LeetCode-style problems.',
          },
          { id: 'onsite-system-design', stage: 'Onsite: system design', kinds: ['design'] },
          {
            id: 'team-round',
            stage: 'Team round',
            kinds: ['coding'],
            note: 'A round the team sets; one 2022 frontend loop asked many questions on SEO and accessibility.',
          },
          { id: 'manager-and-senior-leaders', stage: 'Manager and senior leaders', kinds: ['people'] },
          { id: 'team-matching', stage: 'Team matching', kinds: ['outcome'] },
          { id: 'final-hr-call', stage: 'Final HR call', kinds: ['outcome'] },
        ],
      },
      {
        id: 'older-2016-2018',
        title: 'Older loops, 2016 to 2018',
        from: 'web, UI, JavaScript and full-stack loops from 2016 to 2018',
        ask: 'Interviewing with a take-home before the phone screen?',
        rounds: [
          { id: 'take-home-before-phone-screen', stage: 'Take-home before the phone screen', kinds: ['coding'] },
          {
            id: 'screens-and-coding-rounds',
            stage: 'Screens and coding rounds',
            kinds: ['coding'],
            note: 'Questions on JavaScript inheritance, equality and React state, and algorithm problems such as balanced brackets.',
          },
        ],
      },
    ],
  },
  coinbase: {
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers, mid-level to Staff, 2024 to 2026',
        reported: { levels: ['mid', 'senior', 'staff'], who: 'frontend engineers from mid-level to Staff' },
        rounds: [
          { id: 'recruiter-screen', stage: 'Recruiter screen', kinds: ['recruiter'], note: 'About 30 minutes on your background, why Coinbase, crypto, remote work and a conflict.' },
          { id: 'assessments', stage: 'Assessments', kinds: ['other'], note: 'A test of about 30 minutes on cognitive ability and culture alignment.' },
          {
            id: 'codesignal-frontend-test',
            stage: 'CodeSignal frontend test',
            kinds: ['coding'],
            note: 'One React app over four levels; a level opens only after the one before it passes.',
            picks: ['/react/coding/react-inventory-table-four-levels'],
          },
          { id: 'technical-screen', stage: 'Technical screen', kinds: ['coding'], note: 'Live React coding with an engineer, in place of the work trial other roles get.' },
          {
            id: 'virtual-onsite',
            stage: 'Virtual onsite',
            kinds: ['coding', 'design'],
            note: 'Up to four one-to-one rounds on Google Meet: React, debugging, utilities and system design.',
          },
          { id: 'manager-round', stage: 'Manager round', kinds: ['people'], note: 'A conversation about past work, with a technical deep dive on a feature you built.' },
          { id: 'offer-review', stage: 'Offer review', kinds: ['outcome'], note: 'A panel review of the loop; the CEO or COO reviews each offer.' },
        ],
      },
    ],
  },
  'booking-com': {
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers, 2021 to 2025',
        rounds: [
          {
            id: 'hackerrank-assessment',
            stage: 'HackerRank assessment',
            kinds: ['coding'],
            note: '90–100 minutes, about five items: algorithm problems, HTML and CSS questions and a React component.',
          },
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'frontend-coding',
            stage: 'Frontend coding',
            kinds: ['coding'],
            note: 'One or two live rounds of about 60 minutes, building a UI component in plain JavaScript, HTML and CSS or React.',
            picks: ['/javascript/coding/js-autocomplete-engine', '/react/coding/react-autocomplete-search-starter'],
          },
          { id: 'fit-interview', stage: 'Fit interview', kinds: ['people'] },
        ],
      },
    ],
  },
  bytedance: {
    variants: [
      {
        id: 'us',
        title: 'Frontend engineers, United States',
        from: 'candidates in the United States',
        ask: 'Interviewing in the United States?',
        default: true,
        rounds: [
          { id: 'online-assessment', stage: 'Online assessment', kinds: ['coding'] },
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          { id: 'technical-rounds', stage: 'Technical rounds', kinds: ['coding'] },
          { id: 'hiring-manager-round', stage: 'Hiring manager round', kinds: ['design', 'people'] },
          { id: 'product-manager-round', stage: 'Product manager round', kinds: ['people'] },
          { id: 'department-leader-round', stage: 'Department leader round', kinds: ['people', 'design'] },
          { id: 'hr-or-behavioural-round', stage: 'HR or behavioural round', kinds: ['people'] },
        ],
      },
      {
        id: 'singapore-australia',
        title: 'Frontend engineers, Singapore and Australia',
        from: 'candidates in Singapore and Australia',
        ask: 'Interviewing in Singapore or Australia?',
        rounds: [
          { id: 'online-assessment', stage: 'CodeSignal assessment', kinds: ['coding'] },
          { id: 'technical-rounds', stage: 'Technical rounds (Singapore and Australia)', kinds: ['coding', 'design'] },
          { id: 'hiring-manager-round', stage: 'Hiring manager or director round', kinds: ['people', 'coding'] },
          { id: 'hr-round', stage: 'HR round', kinds: ['people'] },
        ],
      },
      {
        id: 'new-grads',
        title: 'New graduates and interns',
        from: 'new graduates and interns',
        ask: 'Interviewing as a new graduate or intern?',
        students: true,
        rounds: [
          { id: 'online-assessment', stage: 'Early-careers online assessment', kinds: ['coding'] },
          { id: 'technical-interviews', stage: 'Technical interviews', kinds: ['coding', 'design'] },
          { id: 'manager-or-behavioural-round', stage: 'Manager or behavioural round', kinds: ['people', 'coding'] },
        ],
      },
    ],
  },
  'capital-one': {
    // The 2020 front end developer account behind Minesweeper is cited on no stage and names no level, so the game
    // goes to the first list; so does the 2021 Power Day account behind the electric meter design case.
    reportVariants: { 'react-minesweeper': ['senior'], 'electric-meter-usage-portal': ['senior'] },
    // The 2024 account behind the case task is cited on most Power Day stages; the task practises the case.
    reportRounds: {
      'js-debug-intern-budget-summary': ['power-day-case'],
    },
    variants: [
      {
        id: 'senior',
        title: 'Senior frontend engineers, United States, 2022 to 2024',
        from: 'senior frontend engineers in the United States',
        ask: 'Interviewing as a senior engineer?',
        default: true,
        reported: { levels: ['senior'], who: 'senior candidates' },
        rounds: [
          { id: 'recruiter-screen', stage: 'Recruiter screen', kinds: ['recruiter'] },
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'CodeSignal, about 70 minutes, four LeetCode-style questions in most accounts and three in one.',
            // Problems for the CodeSignal test, which no reported task practises: a stack, a grid walk and a hash-map
            // window, the skills the reported matrix, array navigation and pair-counting problems call for.
            picks: CAPITAL_ONE_ASSESSMENT_PICKS,
          },
          {
            id: 'power-day-frontend-design',
            stage: 'Power Day: frontend design',
            kinds: ['design'],
          },
          {
            id: 'power-day-frontend-technical',
            stage: 'Power Day: frontend technical',
            kinds: ['coding'],
            note: 'About an hour of hands-on work in a frontend framework, graded on component structure, syntax and coding style.',
          },
          {
            id: 'power-day-case',
            stage: 'Power Day: case',
            kinds: ['coding'],
            note: 'A business scenario worked through existing code: reading it, tracing example numbers and explaining what to fix.',
          },
          { id: 'power-day-behavioral', stage: 'Power Day: behavioral', kinds: ['people'] },
          {
            id: 'result-and-team-matching',
            stage: 'Result and team matching',
            kinds: ['outcome'],
            note: 'Feedback within a day in one account; in others team matching stalled or the position was filled.',
          },
        ],
      },
      {
        id: 'lead',
        title: 'Lead frontend engineers, 2022 to 2024',
        from: 'lead frontend engineers',
        ask: 'Interviewing as a lead engineer?',
        reported: { levels: ['staff'], who: 'lead candidates' },
        rounds: [
          { id: 'online-assessment', stage: 'Online assessment', kinds: ['coding'], picks: CAPITAL_ONE_ASSESSMENT_PICKS },
          {
            id: 'power-day',
            stage: 'Power Day',
            kinds: ['coding', 'design', 'people'],
            note: 'Four interviews in one day: in 2024 frontend design, a behavioral round, a case study and a frontend technical round.',
          },
          { id: 'result', stage: 'Result', kinds: ['outcome'] },
        ],
      },
    ],
  },
  cisco: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend and UI jobs at Cisco',
        from: 'candidates for frontend and UI jobs at Cisco, from 2020 to 2026',
        ask: 'Interviewing for a frontend or UI job at Cisco?',
        default: true,
        rounds: [
          {
            id: 'recruiter-contact',
            stage: 'Recruiter contact',
            kinds: ['recruiter'],
            note: 'You apply online, and a recruiter answers or a link to an online test arrives.',
          },
          {
            id: 'online-test-build-task',
            stage: 'Online test: build task',
            kinds: ['coding'],
            note: 'You finish or build a small app, mostly in React. Where a time is given, the whole test took 90 to 135 minutes.',
          },
          {
            id: 'online-test-algorithms-and-short-questions',
            stage: 'Online test: algorithms and short questions',
            kinds: ['coding'],
            note: 'Most tests with an app also had one algorithm, and there were short questions, for example on CSS.',
            picks: ['/javascript/coding/js-array-warm-ups', '/css/trivia/css-cascade-order'],
          },
          {
            id: 'technical-interview-javascript-and-the-browser',
            stage: 'Technical interview: JavaScript and the browser',
            kinds: ['coding'],
            note: 'Engineers ask short questions on JavaScript, React and the browser, often with a small task on a list or a tree.',
            picks: ['/javascript/trivia/js-closures', '/javascript/coding/js-merge-sorted-arrays'],
          },
          {
            id: 'build-round-a-small-page',
            stage: 'Build round: a small page',
            kinds: ['coding'],
            note: 'You build a small page, or one part of it. Two candidates did this in React and two in Angular.',
          },
          {
            id: 'manager-round',
            stage: 'Manager round',
            kinds: ['people'],
            note: 'A manager asks about your projects, your goals and how you work with other people.',
          },
        ],
      },
      {
        id: 'meraki-and-thousandeyes',
        title: 'Meraki and ThousandEyes',
        from: 'candidates at Meraki and ThousandEyes, two units of Cisco, from 2019 to 2025',
        ask: 'Interviewing at Meraki or ThousandEyes?',
        rounds: [
          {
            id: 'meraki-algorithm-interview',
            stage: 'Meraki: algorithm interview',
            kinds: ['coding'],
            note: 'One engineer gives you an algorithm, on a call with a shared editor or by phone.',
            picks: ['/javascript/coding/js-interval-toolkit'],
          },
          {
            id: 'meraki-pairing-on-moving-points',
            stage: 'Meraki: pairing on moving points',
            kinds: ['coding'],
            note: 'You write code together with an interviewer, and points move on the screen.',
            picks: ['/react/coding/react-points-into-formation'],
          },
          {
            id: 'meraki-code-review',
            stage: 'Meraki: code review',
            kinds: ['coding'],
            note: 'You get access to a repository before the day on site, and one interview is about your review.',
            picks: ['/react/coding/react-four-pull-requests-review'],
          },
          {
            id: 'thousandeyes-react-build',
            stage: 'ThousandEyes: React build',
            kinds: ['coding'],
            note: 'A small game in one account, and two components in the other. The interviewer may give hints.',
            picks: ['/react/coding/react-dice-roller'],
          },
        ],
      },
      {
        id: 'official-steps',
        title: 'What Cisco itself describes',
        from: "Cisco's own pages for candidates",
        ask: 'Interviewing for any other role at Cisco?',
        rounds: [
          {
            id: 'application-and-assessment',
            stage: 'Application and assessment',
            kinds: ['recruiter', 'coding'],
            note: 'Most applicants hear back within 7 to 10 days, Cisco writes. Some jobs need a test that a partner company runs.',
            picks: ['/react/coding/react-finish-the-piano-guide', '/javascript/coding/js-number-warm-ups'],
          },
          {
            id: 'interviews',
            stage: 'Interviews',
            kinds: ['coding', 'people'],
            note: 'Three to five after a first call, for security teams. Some have live coding on a virtual whiteboard.',
            picks: ['/javascript/trivia/js-what-happens-when-you-type-a-url', '/react/coding/react-sortable-api-table'],
          },
        ],
      },
    ],
  },
  cloudflare: {
    // The four-task app item belongs to the app round; its newest source (PracHub, 2026-02) is also cited on the
    // JavaScript phone screen, which would otherwise bind the task there too.
    reportRounds: { 'react-webhook-deliveries-four-tasks': ['app-coding-and-debugging'] },
    variants: [
      {
        id: 'frontend',
        title: 'Frontend engineers, 2024 to 2026',
        from: 'frontend engineers',
        ask: 'Interviewing for a frontend role?',
        default: true,
        rounds: [
          {
            id: 'recruiter-conversation',
            stage: 'Recruiter conversation',
            kinds: ['recruiter'],
            note: 'A first conversation with a recruiter about your background, your interests and the role.',
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            kinds: ['people'],
            note: 'The first round in four of the five frontend accounts: a conversation about your background.',
          },
          {
            id: 'javascript-phone-screen',
            stage: 'JavaScript phone screen',
            kinds: ['coding'],
            note: 'A 45-minute technical phone screen in JavaScript with one interviewer, in a 2025 account.',
          },
          {
            id: 'app-coding-and-debugging',
            stage: 'App coding and debugging',
            kinds: ['coding'],
            note: 'One hour of coding in React and TypeScript in a 2025 account, with AI tools not allowed.',
          },
          { id: 'architecture-or-system-design', stage: 'Architecture or system design', kinds: ['design'] },
          {
            id: 'orange-cloud-interview',
            stage: 'Orange Cloud Interview',
            kinds: ['people'],
            note: "A 30-minute behavioural round based on Cloudflare's values, in a 2025 account.",
          },
          {
            id: 'pm-and-executive-conversations',
            stage: 'PM and executive conversations',
            kinds: ['people'],
            note: 'PM and cross-collaboration rounds and a final C-level executive conversation, in a 2026 account.',
          },
          { id: 'offer-or-result', stage: 'Offer or result', kinds: ['outcome'] },
        ],
      },
      {
        id: 'engineers',
        title: 'Engineers on other teams, 2024 to 2026',
        from: 'engineers on other teams',
        ask: 'Interviewing for another engineering team?',
        rounds: [
          {
            id: 'hiring-manager-screen',
            stage: 'Hiring manager screen',
            kinds: ['people'],
            note: 'The first round in most accounts: a conversation about your background and experience.',
          },
          { id: 'hr-screen', stage: 'HR screen', kinds: ['recruiter'] },
          {
            id: 'online-test',
            stage: 'Online test',
            kinds: ['coding'],
            note: 'A coding test on HackerRank, announced after the hiring manager round in one 2024 account.',
          },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: 'A coding round after the hiring manager round, live with an interviewer in most accounts.',
          },
          { id: 'interview-loop', stage: 'Interview loop', kinds: ['people', 'coding', 'design'] },
          {
            id: 'senior-leadership-round',
            stage: 'Senior leadership round',
            kinds: ['people'],
            note: 'One 2026 senior loop: a 45-minute virtual round with senior leadership, announced as mostly behavioural.',
          },
          { id: 'ai-assisted-coding', stage: 'AI-assisted coding', kinds: ['coding'] },
          {
            id: 'executive-call-and-office-visit',
            stage: 'Executive call and office visit',
            kinds: ['people'],
            note: 'A 2026 account was invited to a final call with a senior executive or co-founder; the careers page lists such calls.',
          },
          {
            id: 'team-fit-and-offer',
            stage: 'Team fit and offer',
            kinds: ['outcome'],
            note: 'Announced to a 2025 candidate: a hiring manager call on which team fits you, then an offer round.',
          },
        ],
      },
      {
        id: 'early-career',
        title: 'Interns and new graduates',
        from: 'interns and new graduates',
        ask: 'Interviewing for an internship or a graduate role?',
        students: true,
        rounds: [
          {
            id: 'application-and-assignment',
            stage: 'Application and assignment',
            kinds: ['coding'],
            note: 'Several intern and new-graduate accounts from 2020 to 2023 begin with a coding assignment.',
          },
          {
            id: 'intern-and-graduate-interviews',
            stage: 'Intern and graduate interviews',
            kinds: ['coding', 'people'],
            note: 'A screening interview with the hiring manager, a pair programming interview and an HR interview, in a 2023 account.',
          },
        ],
      },
    ],
  },
  crowdstrike: {
    reportVariants: {
      'model-training-progress-dashboard': ['us'],
    },
    // The 2025 account is cited on several stages. The table task belongs to the take-home build, and to the review,
    // whose follow-ups its Pressure Mode rounds rehearse, for someone whose build is already behind them.
    reportRounds: { 'react-files-table-select-all': ['take-home-build', 'take-home-review'] },
    variants: [
      {
        id: 'us',
        title: 'Frontend and UI engineers, United States, 2021 to 2025',
        from: 'candidates in the United States',
        ask: 'Interviewing in the United States?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'A short call about the role and your background.',
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            kinds: ['people'],
            note: 'An early conversation with the hiring manager or an engineering manager about your experience.',
          },
          // The format's first sentence is the note: the old note named the subjects of locked questions.
          { id: 'web-fundamentals-with-engineers', stage: 'Web fundamentals with engineers', kinds: ['coding'] },
          { id: 'take-home-build', stage: 'Take-home build', kinds: ['coding'], picks: ['/react/coding/react-files-table-select-all'] },
          // The format's first sentence is the note: the old note named the review's locked follow-up questions.
          { id: 'take-home-review', stage: 'Take-home review', kinds: ['coding', 'design'] },
          {
            id: 'closing-round',
            stage: 'Closing round',
            kinds: ['people'],
            note: 'A culture interview, a collaboration panel, or an informational talk with the hiring manager.',
          },
          {
            id: 'result',
            stage: 'Result',
            kinds: ['outcome'],
            note: 'An offer or a standard rejection email without feedback; loops took one to four months.',
          },
        ],
      },
      {
        id: 'uk-denmark',
        title: 'Senior frontend engineers, United Kingdom and Denmark, 2024 to 2025',
        from: 'senior engineers in the United Kingdom and Denmark',
        ask: 'Interviewing in the United Kingdom or Denmark?',
        reported: { levels: ['senior'], who: 'senior candidates' },
        rounds: [
          // The table links the fundamentals quiz here, a guide; the plan also needs a free task, and every free
          // CrowdStrike-tagged task but the take-home's table practises a locked row.
          { id: 'technical-questions-two-stages', stage: 'Technical questions, two stages', kinds: ['coding'], picks: ['/javascript/trivia/js-event-loop'] },
          {
            id: 'home-task',
            stage: 'Home task',
            kinds: ['coding'],
            note: 'One 2024 report: a week to deliver a task estimated at 5 hours; the candidate spent 10.',
          },
          {
            id: 'announced-later-stages',
            stage: 'Announced later stages',
            kinds: ['people'],
            note: 'One 2024 report: a presentation, a team meet-and-greet and a talk with HR were announced, content unknown.',
          },
          { id: 'live-coding', stage: 'Live coding', kinds: ['coding'] },
          { id: 'whiteboard-design', stage: 'Whiteboard design', kinds: ['design'] },
        ],
      },
      {
        id: 'interns',
        title: 'Interns and new graduates',
        from: 'interns and new graduates',
        ask: 'Interviewing as an intern or new graduate?',
        students: true,
        rounds: [
          { id: 'application-and-recruiter-contact', stage: 'Application and recruiter contact', kinds: ['recruiter'] },
          { id: 'technical-assessment', stage: 'Technical assessment', kinds: ['coding'] },
          { id: 'interviews', stage: 'Interviews', kinds: ['coding', 'people'] },
          { id: 'second-team', stage: 'Second team', kinds: ['people'] },
        ],
      },
    ],
  },
  datadog: {
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers, mostly in Europe',
        rounds: [
          { id: 'recruiter-screen', stage: 'Recruiter screen', kinds: ['recruiter'] },
          { id: 'technical-screen', stage: 'Technical screen', kinds: ['coding'] },
          { id: 'react-live-coding', stage: 'React live coding', kinds: ['coding'] },
          {
            id: 'take-home-project',
            stage: 'Take-home project',
            kinds: ['coding'],
            note: 'A small frontend app built at home, with 4–6 suggested hours; one 2024 candidate chose it over React live coding.',
          },
          { id: 'second-coding-round', stage: 'Second coding round', kinds: ['coding'] },
          { id: 'frontend-system-design', stage: 'Frontend system design', kinds: ['design'] },
          { id: 'experience-and-values', stage: 'Experience and values', kinds: ['people'] },
          { id: 'team-match', stage: 'Team match', kinds: ['outcome'] },
        ],
      },
    ],
  },
  disney: {
    // The 2019 full-stack account behind the pet adoption design case is cited on no stage; its candidate was no
    // intern, so the case goes to the frontend list.
    reportVariants: { 'pet-adoption-app-front-to-back': ['frontend'] },
    variants: [
      {
        id: 'frontend',
        title: 'Frontend and web engineers, 2020 to 2025',
        from: 'frontend and web engineers',
        ask: 'Interviewing for a frontend or web role?',
        default: true,
        rounds: [
          { id: 'recruiter-screen', stage: 'Recruiter screen', kinds: ['recruiter'] },
          { id: 'hiring-manager-or-tech-lead', stage: 'Hiring manager or tech lead', kinds: ['people'] },
          { id: 'technical-interview-or-take-home', stage: 'Technical interview or take-home', kinds: ['coding'] },
          { id: 'code-review', stage: 'Code review', kinds: ['coding'] },
          { id: 'frontend-system-design', stage: 'Frontend system design', kinds: ['design'] },
          { id: 'pm-director-and-behavioral', stage: 'PM, director and behavioral', kinds: ['people'] },
          { id: 'result', stage: 'Result', kinds: ['outcome'] },
        ],
      },
      {
        id: 'lead',
        title: 'Lead frontend engineer, Seattle, 2025',
        from: 'a lead frontend loop in Seattle',
        ask: 'Interviewing for a lead frontend role?',
        reported: { levels: ['senior', 'staff'], who: 'lead candidates' },
        rounds: [
          { id: 'senior-tpm-conversation', stage: 'Senior TPM conversation', kinds: ['people'] },
          { id: 'code-review-with-a-principal-engineer', stage: 'Code review with a principal engineer', kinds: ['coding'] },
          { id: 'frontend-design-at-the-whiteboard', stage: 'Frontend design at the whiteboard', kinds: ['design'] },
          { id: 'hiring-manager-follow-up', stage: 'Hiring manager follow-up', kinds: ['people'] },
        ],
      },
      {
        id: 'early-career',
        title: 'Interns, 2019 to 2022',
        from: 'interns',
        ask: 'Interviewing for an internship?',
        students: true,
        rounds: [
          { id: 'recruiter-and-technical-interviews', stage: 'Recruiter and technical interviews', kinds: ['recruiter', 'coding'] },
          { id: 'take-home-challenge', stage: 'Take-home challenge', kinds: ['coding'] },
        ],
      },
    ],
  },
  elevenlabs: {
    // The 2026 Aced account behind the async-race task is cited on the assessment too, but the task practises its live
    // round, where the candidate fixed a practical problem with the interviewer; the guide links it there as well.
    // Each account below is cited on both coding stages, so without an entry its task would land on both; the entry
    // keeps the round the account put it in.
    reportRounds: {
      'js-debug-async-race': ['live-technical-round'],
      'react-debug-transcript-sync': ['live-technical-round'],
      'react-voice-service-wiring': ['live-technical-round'],
      'react-chat-streaming-ui': ['live-technical-round'],
      'js-dubbing-review-status': ['live-technical-round'],
      'react-debug-api-misuse': ['coding-assessment'],
      'react-autocomplete-search-starter': ['coding-assessment'],
    },
    variants: [
      {
        id: 'main',
        title: 'Full-stack and software engineers',
        reported: { levels: ['mid', 'senior'], who: 'senior, full-stack and frontend-leaning candidates' },
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'coding-assessment',
            stage: 'Coding assessment',
            kinds: ['coding'],
            note: 'Usually a timed test of about 90 minutes, sometimes on CoderPad: React or JS tasks beside LeetCode-style problems.',
            picks: ['/javascript/coding/js-stream-to-text'],
          },
          {
            id: 'live-technical-round',
            stage: 'Live technical round',
            kinds: ['coding'],
            picks: ['/react/coding/react-debug-transcript-sync', '/javascript/debug/js-debug-stale-closure-autosave'],
          },
          {
            id: 'product-or-design-round',
            stage: 'Product or design round',
            kinds: ['design'],
            picks: ['/system-design/live-chart-high-frequency-updates'],
          },
          {
            id: 'final-conversation',
            stage: 'Final conversation',
            kinds: ['people'],
            note: 'A call with the CTO, a co-founder or the head of the organisation; the careers FAQ names a founder or Bar Raiser.',
          },
        ],
      },
    ],
  },
  epam: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend and JavaScript jobs, 2022 to 2026',
        from: 'candidates for JavaScript, React and Angular jobs, from 2022 to 2026',
        ask: 'Interviewing for a frontend or JavaScript job?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'A recruiter writes or calls, about pay, the way of working or your English. Ask which framework it will be.',
          },
          {
            id: 'test',
            stage: 'Test',
            kinds: ['coding'],
            note: 'Not everybody has one. It can be an algorithm task, a written exam or multiple choice on React.',
            picks: ['/javascript/coding/js-number-warm-ups', '/javascript/coding/js-palindrome-check'],
          },
          {
            id: 'technical-interview',
            stage: 'Technical interview',
            kinds: ['coding'],
            note: 'One or two of them, one to two hours each: you explain JavaScript, React or Angular, and you write code.',
          },
          {
            id: 'manager-interview',
            stage: 'Manager interview',
            kinds: ['people'],
            note: 'About 30 minutes on your projects and how your team works: sprints, code reviews, merges and releases.',
          },
          {
            id: 'client-interview',
            stage: 'Client interview',
            kinds: ['people', 'coding'],
            note: 'Ask your recruiter about it. EPAM engineers work on projects for clients, and the client may interview you too.',
            picks: ['/javascript/trivia/js-closures', '/react/trivia/react-hooks-youve-used'],
          },
          {
            id: 'offer',
            stage: 'Offer',
            kinds: ['outcome'],
            note: 'HR discusses pay and the offer with you. Your level can stay open until then.',
          },
        ],
      },
      {
        id: 'graduates',
        title: 'Graduates, 2024 and 2025',
        from: 'two graduates, in 2024 and 2025',
        ask: 'Interviewing as a student or a graduate?',
        students: true,
        rounds: [
          {
            id: 'tests-and-group-discussion',
            stage: 'Tests and group discussion',
            kinds: ['coding', 'people'],
            note: 'Two small coding tasks online and some questions, perhaps a task on paper, then a group discusses a subject.',
            picks: ['/javascript/coding/js-palindrome-check', '/javascript/coding/js-number-warm-ups'],
          },
          {
            id: 'technical-interview-for-graduates',
            stage: 'Technical interview for graduates',
            kinds: ['coding', 'people'],
            note: 'Easy algorithms, basic Java and SQL, a small React task and your own projects. A short HR interview follows.',
          },
        ],
      },
      {
        id: 'epam-campus',
        title: 'EPAM Campus training programmes: the official steps',
        from: 'two articles on the EPAM Campus site',
        ask: 'Interviewing for a training programme of EPAM Campus?',
        rounds: [
          {
            id: 'cv-and-tests',
            stage: 'CV and tests',
            kinds: ['recruiter', 'coding'],
            note: 'You send your CV and take a test in English and a technical test.',
            picks: ['/javascript/trivia/js-closures', '/javascript/coding/js-number-warm-ups'],
          },
          {
            id: 'interview-with-an-ai-interviewer',
            stage: 'Interview with an AI interviewer',
            kinds: ['people', 'coding'],
            note: 'About 20 minutes in English on your background, your reasons and basic technical questions. It is recorded.',
            picks: ['/javascript/trivia/js-event-loop', '/javascript/trivia/js-equality-vs-strict-equality'],
          },
        ],
      },
    ],
  },
  expedia: {
    variants: [
      {
        id: 'frontend',
        title: 'Mostly frontend roles, 2025 and 2026',
        from: 'three candidates for mostly frontend roles, from October 2025 to August 2026',
        ask: 'Interviewing for a mostly frontend role?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'Expedia says the recruiter tells you what to expect, whom you will meet and what to prepare.',
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            kinds: ['people'],
            note: 'A talk before any code, 30 minutes in one account. Neither candidate writes what was asked.',
          },
          {
            id: 'react-coding-round',
            stage: 'React coding round',
            kinds: ['coding'],
            note: 'A React component on HackerRank, or pair programming in a React app. Neither account gives the task.',
          },
          {
            id: 'final-round-react-app',
            stage: 'Final round: React app',
            kinds: ['coding'],
            note: 'A React app with missing parts: fetch the data with REST and with GraphQL, and show it in a given way.',
          },
          {
            id: 'final-round-react-and-javascript',
            stage: 'Final round: React and JavaScript',
            kinds: ['coding', 'design'],
            note: 'Short questions on React and JavaScript, a web page to design, and reduce to write by hand.',
          },
          {
            id: 'final-round-system-design',
            stage: 'Final round: system design',
            kinds: ['design'],
            note: 'A back-end design, although the role was mostly frontend. The account gives no task.',
          },
          {
            id: 'final-round-typescript-component',
            stage: 'Final round: TypeScript component',
            kinds: ['coding'],
            note: 'Another React component, in TypeScript only. The interviewer helped with the type errors.',
          },
        ],
      },
      {
        id: 'earlier-loops',
        title: 'Older accounts: India and Geneva, 2018 to 2023',
        from: 'six candidates in India, Geneva and one unstated place, from 2018 to 2023',
        ask: 'Interviewing in India or Geneva?',
        rounds: [
          {
            id: 'online-test',
            stage: 'Online test',
            kinds: ['coding'],
            note: 'Two algorithm tasks in one account. In Geneva in 2018, questions answered on video or in writing.',
            picks: ['/javascript/coding/js-tree-right-view-and-deepest-leaves', '/javascript/coding/js-number-warm-ups'],
          },
          {
            id: 'algorithm-round',
            stage: 'Algorithm round',
            kinds: ['coding'],
            note: 'One or two algorithm tasks in a round. One candidate had two such rounds on the same day.',
          },
          {
            id: 'javascript-and-react-round',
            stage: 'JavaScript and React round',
            kinds: ['coding'],
            note: 'From closures and promises to hooks, state and props. Most candidates also had something small to write.',
          },
          {
            id: 'system-design',
            stage: 'System design',
            kinds: ['design'],
            note: 'Architecture, unclear requirements, maintainability and API styles. No account names a task.',
          },
          {
            id: 'hiring-manager-and-director',
            stage: 'Hiring manager and director',
            kinds: ['people'],
            note: 'Past projects, conflicts, the first months, leading and how the business works.',
          },
        ],
      },
      {
        id: 'students',
        title: 'Graduates and interns: the official steps',
        from: "Expedia's pages for graduates and interns",
        ask: 'Interviewing as a graduate or intern?',
        students: true,
        rounds: [
          {
            id: 'hackerrank-test',
            stage: 'HackerRank test',
            kinds: ['coding'],
            note: 'Set 90 minutes aside and finish in one sitting. The page describes the test for security and mobile engineering.',
            picks: [
              '/javascript/coding/js-best-time-to-buy-and-sell-stock',
              '/javascript/coding/js-binary-search-toolkit',
              '/javascript/coding/js-number-warm-ups',
            ],
          },
          {
            id: 'final-interviews',
            stage: 'Final interviews',
            kinds: ['coding', 'people'],
            note: 'Two interviews: one on algorithms, one on data structures. Both can include some of the five Behaviors.',
            picks: ['/javascript/coding/js-linked-list-toolkit', '/javascript/coding/js-stack-queue-implementation'],
          },
        ],
      },
    ],
  },
  gitlab: {
    reportVariants: {
      'html-head-seo-basics': ['frontend'],
    },
    variants: [
      {
        id: 'frontend',
        title: 'Frontend engineers, all levels',
        from: 'frontend engineers',
        ask: 'Interviewing as a frontend engineer?',
        default: true,
        rounds: [
          { id: 'written-assessment', stage: 'Written assessment', kinds: ['coding'] },
          {
            id: 'recruiter-screening-call',
            stage: 'Recruiter screening call',
            kinds: ['recruiter'],
            note: '30 to 40 minutes on video: background, motivation, experience with each listed skill and salary range.',
          },
          {
            id: 'merge-request-review',
            stage: 'Merge request review',
            kinds: ['coding'],
            note: 'A self-contained merge request on a small application arrives at least 72 hours before the call.',
          },
          {
            id: 'technical-interview',
            stage: 'Technical interview',
            kinds: ['coding'],
            note: '90 minutes on video: walk through your review, then write code to improve the merge request.',
          },
          { id: 'behavioral-interview', stage: 'Behavioral interview', kinds: ['people'] },
          {
            id: 'director-interview',
            stage: 'Director interview',
            kinds: ['people'],
            note: '60 minutes with a Director of Engineering on past experience and values.',
          },
          { id: 'references-and-offer', stage: 'References and offer', kinds: ['outcome'] },
        ],
      },
      {
        id: 'full-stack',
        title: 'Full-stack engineers',
        from: 'full-stack engineers',
        ask: 'Interviewing as a full-stack engineer?',
        rounds: [
          { id: 'recruiter-screening-call', stage: 'Recruiter screening call', kinds: ['recruiter'] },
          { id: 'backend-technical-interview', stage: 'Backend technical interview', kinds: ['other'] },
          { id: 'frontend-technical-interview', stage: 'Frontend technical interview', kinds: ['coding'] },
          { id: 'manager-and-director-interviews', stage: 'Manager and director interviews', kinds: ['people'] },
        ],
      },
    ],
  },
  'goldman-sachs': {
    variants: [
      {
        id: 'frontend',
        title: 'Analyst, Associate and VP roles with frontend work, 2018 to 2026',
        from: 'Analyst, Associate and VP roles with frontend work',
        ask: 'Interviewing for an Analyst, Associate or VP role?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'Pay, notice period and experience, then the date of the coding screen and the language you may use.',
          },
          {
            id: 'online-test',
            stage: 'Online test',
            kinds: ['coding'],
            note: 'Two problems, on HackerRank where a site is named. The candidates who describe a frontend loop in 2025 had none.',
          },
          {
            id: 'coding-screen',
            stage: 'Coding screen',
            kinds: ['coding'],
            note: 'Two algorithm tasks in CoderPad in 60 or 75 minutes. You write and run the code while you talk about your approach.',
          },
          {
            id: 'superday-algorithms',
            stage: 'Superday: algorithms',
            kinds: ['coding'],
            note: 'An hour, often with two interviewers: mostly two more algorithm tasks in the same editor.',
          },
          {
            id: 'superday-software-engineering-practices',
            stage: 'Superday: software engineering practices',
            kinds: ['coding'],
            note: 'An hour on projects, testing and releases, and on JavaScript and React: closures, array methods, prop drilling, hooks.',
          },
          {
            id: 'superday-design-and-architecture',
            stage: 'Superday: design and architecture',
            kinds: ['design', 'coding'],
            note: 'An hour that starts from your resume. Two analysts designed a system, such as a live table over millions of rows.',
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            kinds: ['people'],
            note: 'Your projects, why you want to leave and why Goldman Sachs. Some managers add a technical task.',
          },
          {
            id: 'answer-and-offer',
            stage: 'Answer and offer',
            kinds: ['outcome'],
            note: 'The bank aims to answer within two weeks. Good news often came the same day, one rejection took seven days.',
          },
        ],
      },
      {
        id: 'london',
        title: 'London, Frontend Engineer, autumn 2026',
        from: 'one post about a Frontend Engineer role in London',
        ask: 'Interviewing for a frontend role in London?',
        rounds: [
          {
            id: 'software-design',
            stage: 'Software design',
            kinds: ['design'],
            note: 'One hour on architecture, system design, design patterns, scalability and problem solving.',
            picks: ['/javascript/trivia/js-solid-principles'],
          },
          {
            id: 'react',
            stage: 'React',
            kinds: ['coding'],
            note: 'One hour on React basics, hooks, the lifecycle of a component, state, performance and JavaScript.',
            picks: ['/react/trivia/react-usememo-vs-usecallback', '/react/coding/react-login-form'],
          },
          {
            id: 'software-delivery',
            stage: 'Software delivery',
            kinds: ['coding'],
            note: 'One hour on Agile, Scrum and Kanban, CI/CD, testing, code reviews and deployment.',
          },
        ],
      },
      {
        id: 'students',
        title: 'Students and graduates: the official steps',
        from: "Goldman Sachs' pages for students",
        ask: 'Interviewing as a student or graduate?',
        students: true,
        rounds: [
          {
            id: 'technical-assessment',
            stage: 'Technical assessment',
            kinds: ['coding'],
            note: 'On HackerRank: 30 minutes of algorithms, and for engineering roles 45 minutes of repairing an existing app.',
            picks: ['/javascript/coding/js-highest-average-per-name', '/javascript/coding/js-valid-parentheses'],
          },
          {
            id: 'recorded-video-interview',
            stage: 'Recorded video interview',
            kinds: ['people'],
            note: 'You answer on camera in HireVue, without an interviewer, after a short time to prepare each answer.',
          },
          {
            id: 'student-interviews',
            stage: 'Student interviews',
            kinds: ['coding', 'people'],
            note: 'Two or three interviews about your projects, with at least one algorithm task in each.',
            picks: ['/javascript/coding/js-valid-anagram', '/javascript/coding/js-linked-list-toolkit'],
          },
        ],
      },
    ],
  },
  google: {
    variants: [
      {
        id: 'main',
        title: 'Software engineers in front-end roles',
        rounds: [
          { id: 'recruiter-conversations', stage: 'Recruiter conversations', kinds: ['recruiter'] },
          { id: 'assessment', stage: 'Assessment', kinds: ['coding'] },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: 'About an hour of coding in a shared document, in JavaScript or on an algorithm problem.',
          },
          {
            id: 'interview-loop',
            stage: 'Interview loop',
            kinds: ['coding'],
            note: 'Four or five interviews: algorithm coding and usually one JavaScript or frontend round.',
          },
          {
            id: 'googleyness-interview',
            stage: 'Googleyness interview',
            kinds: ['people'],
            note: 'About 45 minutes of behavioural and hypothetical questions, often called Googleyness and Leadership.',
          },
          { id: 'system-design', stage: 'System design', kinds: ['design'] },
          { id: 'hiring-committee-and-team-match', stage: 'Hiring committee and team match', kinds: ['outcome'] },
        ],
      },
    ],
  },
  ibm: {
    variants: [
      {
        id: 'frontend',
        title: 'Your title says front end: reports from 2022 to 2026',
        from: 'candidates for front end jobs and internships, from 2022 to 2026',
        ask: 'Interviewing for a front end job?',
        default: true,
        rounds: [
          {
            id: 'online-test-page-task',
            stage: 'Online test: page task',
            kinds: ['coding'],
            note: 'You style a given HTML page until it meets a list of conditions, or you build one piece, such as a navigation bar.',
          },
          {
            id: 'online-test-coding-task',
            stage: 'Online test: coding task',
            kinds: ['coding'],
            note: 'One task on a list or a text, easy to medium, checked by automated tests. Some reports had two such tasks and no page.',
          },
          {
            id: 'technical-interview-javascript',
            stage: 'Technical interview: JavaScript',
            kinds: ['coding'],
            note: 'Questions on the language, to answer aloud: hoisting, rest and spread, callbacks, the event loop and promises.',
          },
          {
            id: 'technical-interview-react-or-angular',
            stage: 'Technical interview: React or Angular',
            kinds: ['coding'],
            note: 'Questions on React or Angular and on your work with it, sometimes with something small to build.',
          },
          {
            id: 'manager-and-hr',
            stage: 'Manager and HR',
            kinds: ['people'],
            note: 'The last round, with a manager. Nobody shares its questions, so practise those of other interviews at IBM.',
          },
        ],
      },
      {
        id: 'full-stack',
        title: 'Your title says full stack, cloud or something else: reports from 2023 to 2026',
        from: 'candidates for full-stack and other developer jobs, from 2023 to 2026',
        ask: 'Interviewing for a full-stack or another developer job?',
        rounds: [
          {
            id: 'online-test-for-full-stack-jobs',
            stage: 'Online test for full-stack jobs',
            kinds: ['coding'],
            note: 'Two coding tasks, in 60 minutes where the report gives a time. In San Jose the second one was an SQL query.',
          },
          {
            id: 'javascript-and-node-js-interview',
            stage: 'JavaScript and Node.js interview',
            kinds: ['coding'],
            note: 'Your resume first, project by project, then JavaScript, Node.js or computer science, often with a small task.',
          },
          {
            id: 'manager-round',
            stage: 'Manager round',
            kinds: ['people'],
            note: 'A teammate who disagrees, a release that is close, your last project. For the internship it took 20 minutes.',
          },
        ],
      },
      {
        id: 'official-steps',
        title: 'What IBM itself describes',
        from: "IBM's own pages for applicants",
        ask: 'Interviewing for any other role at IBM?',
        rounds: [
          {
            id: 'application-and-assessments',
            stage: 'Application and assessments',
            kinds: ['recruiter', 'coding'],
            note: 'Recruiters compare your resume with the role. If the role has assessments, you get one or two online.',
            picks: ['/css/coding/css-style-given-page', '/javascript/coding/js-k-diff-pairs-and-longest-run'],
          },
          {
            id: 'interviews-and-decision',
            stage: 'Interviews and decision',
            kinds: ['coding', 'people'],
            note: 'One or more talks, with one person or a panel. Some technical roles can have a live coding interview.',
            picks: ['/react/coding/react-fetch-list-states'],
          },
        ],
      },
    ],
  },
  intuit: {
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers',
        rounds: [
          { id: 'recruiter-or-hr-call', stage: 'Recruiter or HR call', kinds: ['recruiter'] },
          {
            id: 'technical-phone-interview',
            stage: 'Technical phone interview',
            kinds: ['coding'],
            note: '45–75 minutes with an engineer: spoken JavaScript and React questions and an algorithm problem.',
          },
          {
            id: 'craft-demonstration',
            stage: 'Craft demonstration',
            kinds: ['coding'],
            note: 'Build a small app against a brief, then demo it to a panel, walk through the code and change it on request.',
          },
          {
            id: 'assessor-or-technical-rounds',
            stage: 'Assessor or technical rounds',
            kinds: ['coding'],
            note: 'One or two rounds of 30–60 minutes, including changes to the craft code.',
          },
          { id: 'ai-round', stage: 'AI round', kinds: ['other'] },
          { id: 'hiring-manager', stage: 'Hiring manager', kinds: ['people'] },
          { id: 'team-matching', stage: 'Team matching', kinds: ['outcome'] },
        ],
      },
    ],
  },
  jpmorgan: {
    variants: [
      {
        id: 'main',
        title: 'Front-end and React engineers, team-run loops, 2017 to 2026',
        rounds: [
          { id: 'recruiter-contact', stage: 'Recruiter contact', kinds: ['recruiter'] },
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'HackerRank with two easy-to-medium problems, or a recorded video interview for some roles.',
          },
          {
            id: 'frontend-technical-conversation',
            stage: 'Frontend technical conversation',
            kinds: ['coding'],
            note: 'About an hour of spoken questions on JavaScript, React and browser fundamentals and on your CV.',
          },
          {
            id: 'live-coding',
            stage: 'Live coding',
            kinds: ['coding'],
            note: '30 to 90 minutes with an interviewer: a small React build, or simple paper coding with a tech lead.',
          },
          {
            id: 'security-and-framework-rounds',
            stage: 'Security and framework rounds',
            kinds: ['coding', 'people'],
            note: 'Three 60-minute rounds in one sitting: security and React, JavaScript and framework, hiring manager.',
          },
          {
            id: 'super-day',
            stage: 'Super day',
            kinds: ['coding', 'design', 'people'],
            note: 'Three rounds of 45 to 60 minutes in one day: a pull-request review, high-level design and a behavioural round.',
          },
          {
            id: 'hiring-manager-and-leadership',
            stage: 'Hiring manager and leadership',
            kinds: ['people'],
            note: 'A team manager and a managing director, or a hiring-manager round on your project and culture fit.',
          },
        ],
      },
    ],
  },
  meta: {
    reportVariants: {
      'js-stack-queue-implementation': ['ic4-ic6'],
    },
    variants: [
      {
        id: 'ic4-ic6',
        title: 'Front End Engineer, IC4 to IC6',
        from: 'Front End Engineer candidates at IC4 to IC6',
        ask: 'Interviewing for a full-time role?',
        default: true,
        reported: { levels: ['mid', 'senior', 'staff'], who: 'IC4 to IC6 candidates' },
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          { id: 'initial-technical-screen', stage: 'Initial technical screen', kinds: ['coding'] },
          {
            id: 'full-loop-coding',
            stage: 'Full loop: coding',
            kinds: ['coding'],
            note: 'About two problems in about 40 minutes, in JavaScript, with no dynamic programming.',
          },
          { id: 'full-loop-ui-architecture-and-design', stage: 'Full loop: UI architecture and design', kinds: ['design'] },
          { id: 'full-loop-behavioural', stage: 'Full loop: behavioural', kinds: ['people'] },
        ],
      },
      {
        id: 'interns',
        title: 'Front End Engineer internships',
        from: 'internship candidates',
        ask: 'Interviewing for an internship?',
        students: true,
        rounds: [
          { id: 'recruiter-call', stage: 'Internship recruiter call', kinds: ['recruiter'] },
          { id: 'technical-interviews', stage: 'Technical interviews', kinds: ['coding'] },
        ],
      },
    ],
  },
  microsoft: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend roles (the loop varies by team)',
        from: 'frontend roles, and the loop varies by team',
        ask: 'Interviewing for a full-time role?',
        default: true,
        // The accounts run their rounds in different orders (machine coding first in 2020 and 2021, system design or
        // algorithms first in 2024, and one senior loop calls its order random), so the table groups the rows by type.
        unordered: true,
        rounds: [
          { id: 'recruiter-or-hr-call', stage: 'Recruiter or HR call', kinds: ['recruiter'] },
          {
            id: 'machine-coding',
            stage: 'Machine coding',
            kinds: ['coding'],
            note: 'A UI build: plain JavaScript in the 2020–2021 prompts that name a stack, mostly React in accounts since 2024.',
          },
          { id: 'javascript-and-react-concepts', stage: 'JavaScript and React concepts', kinds: ['coding'] },
          { id: 'algorithms-and-problem-solving', stage: 'Algorithms and problem solving', kinds: ['coding'] },
          { id: 'design', stage: 'Design', kinds: ['design'] },
          {
            id: 'behavioural-and-hiring-manager',
            stage: 'Behavioural and hiring manager',
            // Technical in the 2020 and 2021 loops: output, performance and browser questions and coding problems.
            kinds: ['people', 'coding'],
          },
          // A senior leader's round that can be a conversation or a data-structure problem.
          { id: 'as-appropriate', stage: 'As Appropriate round', kinds: ['people', 'coding'] },
        ],
      },
      {
        id: 'students',
        title: 'Students',
        from: 'students',
        ask: 'Interviewing as a student?',
        students: true,
        rounds: [
          { id: 'initial-interview', stage: 'Initial interview', kinds: ['coding'] },
          { id: 'final-interview', stage: 'Final interview', kinds: ['coding'] },
        ],
      },
    ],
  },
  'morgan-stanley': {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend, UI and Angular jobs',
        from: 'candidates for frontend, UI and Angular jobs, from 2018 to 2026',
        ask: 'Interviewing for a frontend, UI or Angular job?',
        default: true,
        rounds: [
          {
            id: 'first-call',
            stage: 'First call',
            kinds: ['recruiter'],
            note: 'HR or a recruiter. Ask which framework the team works with, and in which version.',
          },
          {
            id: 'online-test',
            stage: 'Online test',
            kinds: ['coding'],
            note: 'Older tests mixed multiple choice with small tasks. Nobody names a test since then.',
            picks: ['/angular/coding/angular-todo-list-starter', '/javascript/coding/js-trapping-rain-water'],
          },
          {
            id: 'technical-interviews',
            stage: 'Technical interviews',
            kinds: ['coding'],
            note: 'Questions on your framework and on JavaScript, and a small thing to build while people watch.',
            picks: ['/angular/trivia/angular-custom-directive', '/angular/coding/angular-pagination-table'],
          },
          {
            id: 'design-interview',
            stage: 'Design interview',
            kinds: ['design'],
            note: 'A page with a live stock price, forms from templates, and the choice of a framework.',
            picks: ['/system-design/live-chart-high-frequency-updates', '/system-design/schema-driven-admin-forms'],
          },
          {
            id: 'director-and-hr',
            stage: 'Director and HR',
            kinds: ['people'],
            note: 'A talk about you and how you work. The accounts give no question from it.',
          },
        ],
      },
      {
        id: 'full-stack',
        title: 'Full-stack jobs with a frontend part',
        from: 'candidates for full-stack jobs with a frontend part, from 2021 to 2026',
        ask: 'Interviewing for a full-stack job?',
        rounds: [
          {
            id: 'full-stack-test',
            stage: 'Full-stack test',
            kinds: ['coding'],
            note: 'Each test was different: questions on Java and Angular, algorithm tasks, or code to debug.',
            picks: ['/javascript/coding/js-knapsack-best-value', '/angular/trivia/angular-ngoninit-vs-constructor'],
          },
          {
            id: 'codepair-interview',
            stage: 'CodePair interview',
            kinds: ['coding'],
            note: 'A shared editor with algorithms, a confirmation dialog, and questions on CSS and Angular.',
            picks: ['/html/coding/html-dialog-confirm-a11y', '/css/trivia/css-position-relative-absolute-fixed'],
          },
          {
            id: 'technical-assessments',
            stage: 'Technical assessments',
            kinds: ['coding'],
            note: 'A small web app in an online editor while the interviewer watches, and a lot of theory.',
            picks: ['/angular/coding/angular-pagination-table', '/javascript/trivia/js-hoisting'],
          },
          {
            id: 'three-interviewers-in-a-row',
            stage: 'Three interviewers in a row',
            kinds: ['coding', 'design'],
            note: 'Frontend, backend and system design, one after the other, with live code on a shared screen.',
            picks: ['/angular/coding/angular-debounced-search', '/system-design/live-chart-high-frequency-updates'],
          },
          {
            id: 'system-design-in-person',
            stage: 'System design in person',
            kinds: ['design', 'coding'],
            note: 'A service to design, an algorithm, and the architecture of your current project.',
            picks: ['/javascript/coding/js-create-lru-cache', '/javascript/coding/js-best-time-to-buy-and-sell-stock'],
          },
          {
            id: 'projects-director-and-hr',
            stage: 'Projects, director and HR',
            kinds: ['people'],
            note: 'Your projects, leadership and behaviour, and HR at the end.',
          },
        ],
      },
    ],
  },
  netflix: {
    reportVariants: {
      'js-debounce': ['experienced'],
      'react-debounced-search': ['experienced'],
    },
    variants: [
      {
        id: 'experienced',
        title: 'Experienced frontend and UI engineers',
        from: 'experienced engineers',
        ask: 'Interviewing as an experienced engineer?',
        default: true,
        rounds: [
          { id: 'recruiter-conversation', stage: 'Recruiter conversation', kinds: ['recruiter'] },
          {
            id: 'hiring-manager-conversation',
            stage: 'Hiring-manager conversation',
            kinds: ['people'],
            note: 'A long behavioural interview with a UI manager in the 2020 account; a 2024 commenter expects a manager screen.',
          },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: 'One hour with three small JavaScript tasks in a 2025 screen for an L4 or L5 frontend role.',
          },
          {
            id: 'take-home',
            stage: 'Take-home',
            kinds: ['coding'],
          },
          {
            id: 'onsite',
            stage: 'Onsite',
            kinds: ['coding', 'people', 'design'],
            note: 'One coding interview, a take-home review and two behavioural interviews in 2020, with no LeetCode-type questions.',
          },
        ],
      },
      {
        id: 'new-grads',
        title: 'New graduates and interns',
        from: 'new graduates and interns',
        ask: 'Interviewing as a new graduate or intern?',
        students: true,
        rounds: [
          {
            id: 'take-home-assessment',
            stage: 'Take-home assessment',
            kinds: ['coding'],
            note: 'A take-home assessment opens the process.',
          },
          { id: 'interview-rounds', stage: 'Interview rounds', kinds: ['coding', 'people'] },
        ],
      },
    ],
  },
  notion: {
    variants: [
      {
        id: 'frontend',
        title: 'Front End track and frontend-leaning loops, experienced, 2022 to 2026',
        from: 'the Front End guide and frontend and software loops from 2022 to 2026',
        ask: 'Interviewing for the Front End track or a software role?',
        default: true,
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: '60 minutes of live React coding on CodeSignal: a practical build in parts, with AI tools restricted.',
          },
          {
            id: 'ai-enabled-coding',
            stage: 'Onsite: AI-enabled coding',
            kinds: ['coding'],
            note: 'A small TypeScript codebase that may have failing tests, slow code or messy code, with AI tools encouraged.',
            picks: ['/react/coding/react-ai-assistant-three-changes'],
          },
          { id: 'code-review', stage: 'Onsite: code review', kinds: ['coding'], note: 'Listed in the 2026 Front End guide; no candidate describes it.' },
          {
            id: 'software-design',
            stage: 'Onsite: software design',
            kinds: ['design'],
            note: 'An open-ended design on a diagramming tool; a calendar UI and data modelling are reported.',
          },
          {
            id: 'career-history',
            stage: 'Onsite: career history',
            kinds: ['people'],
            note: 'An hour with an engineering leader on your past teams, successes, challenges and transitions, and why Notion.',
          },
          {
            id: 'second-coding-round',
            stage: 'Before 2026: a second coding round',
            kinds: ['coding'],
            note: 'Onsites from 2022 to 2025 had a second coding round, an algorithm or backend one, beside frontend coding.',
          },
          {
            id: 'hiring-manager-call',
            stage: 'Hiring manager or executive call, and team match',
            kinds: ['people', 'outcome'],
            note: 'A talk about past projects; 2026 staff posts say it probed team conflicts. Then a team search.',
          },
          {
            id: 'final-interview',
            stage: 'Final interview',
            kinds: ['people'],
            note: 'With a leader; two 2026 accounts name the CEO: your experience, values and motivations.',
          },
          {
            id: 'references',
            stage: 'References and background check',
            kinds: ['outcome'],
            note: 'Reference checks, sometimes before the level and offer are discussed, and a background check.',
          },
        ],
      },
      {
        id: 'early-career',
        title: 'Interns and new grads, 2024 to 2026',
        from: 'the intern and new-grad guides and loops from 2024 to 2026',
        ask: 'Interviewing as an intern or new grad?',
        students: true,
        rounds: [
          { id: 'initial-call', stage: 'Initial call', kinds: ['recruiter'] },
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'An online assessment before the take-home, in some 2025 and 2026 intern loops.',
          },
          { id: 'take-home', stage: 'Take-home', kinds: ['coding'] },
          {
            id: 'debugging',
            stage: 'Onsite: debugging',
            kinds: ['coding'],
            note: 'A 10-minute review of your take-home, then 40 minutes of debugging a codebase.',
          },
          {
            id: 'practical-coding',
            stage: 'Onsite: practical coding',
            kinds: ['coding'],
            note: 'A practical coding interview that accounts call not LeetCode-style, such as a class for storing documents.',
          },
          { id: 'final-conversation', stage: 'Final conversation', kinds: ['people'] },
          { id: 'values-capstone', stage: 'New grads: values capstone and references', kinds: ['people'] },
          { id: 'background-check', stage: 'Background check', kinds: ['outcome'] },
        ],
      },
      {
        id: 'india',
        title: 'India, 2023 to 2025',
        from: 'three loops in India from 2023 to 2025',
        ask: 'Interviewing in India?',
        rounds: [
          { id: 'assignment', stage: 'Assignment', kinds: ['coding'] },
          {
            id: 'technical-rounds',
            stage: 'Technical rounds',
            kinds: ['coding'],
            note: 'React and JavaScript questions, text-editor functions, or code quality and pair programming, by account.',
          },
          { id: 'hr-round', stage: 'HR round', kinds: ['recruiter'] },
        ],
      },
    ],
  },
  okta: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend and full-stack jobs, 2025 and 2026',
        from: 'candidates for frontend and full-stack jobs, in 2025 and 2026',
        ask: 'Interviewing for a frontend or full-stack job at Okta?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'A recruiter writes or calls. Ask for the subject of each interview.',
          },
          {
            id: 'coding-interview',
            stage: 'Coding interview',
            kinds: ['coding'],
            note: 'A small build in React, an algorithm task, or both, and questions on JavaScript.',
          },
          {
            id: 'second-coding-interview',
            stage: 'Second coding interview',
            kinds: ['coding'],
            note: 'One larger piece of code, with questions about its speed. Say aloud what you would change, and why.',
          },
          {
            id: 'design-interview',
            stage: 'Design interview',
            kinds: ['design'],
            note: 'You design something for the web: a whole platform, or only the requests of a login.',
          },
          {
            id: 'manager-interview',
            stage: 'Manager interview',
            kinds: ['people'],
            note: 'A manager asks about your work, how you lead, and why you want the job.',
          },
        ],
      },
      {
        id: 'homework-loop',
        title: 'A process that began with homework, Bengaluru 2025',
        from: 'one candidate for a Senior frontend job in Bengaluru, in 2025',
        ask: 'Interviewing at Okta with homework first?',
        rounds: [
          {
            id: 'homework',
            stage: 'Homework',
            kinds: ['coding'],
            note: 'Two tasks to build at home in about two days: a page from a design, and a form builder.',
          },
          {
            id: 'technical-interview-with-a-live-build',
            stage: 'Technical interview with a live build',
            kinds: ['coding'],
            note: 'A technical talk in which you also write a React component.',
          },
          {
            id: 'interview-with-a-manager',
            stage: 'Interview with a manager',
            kinds: ['people'],
            note: 'The last of the three parts. We do not know its questions.',
          },
        ],
      },
      {
        id: 'auth0',
        title: 'Jobs at Auth0, which belongs to Okta',
        from: 'candidates for jobs at Auth0 and from a text by Auth0, from 2017 to 2026',
        ask: 'Interviewing at Auth0?',
        rounds: [
          {
            id: 'interviews-before-the-homework',
            stage: 'Interviews before the homework',
            kinds: ['recruiter', 'people'],
            note: 'A call with a recruiter, then several interviews without live coding: a manager, engineers and an engineering leader.',
          },
          {
            id: 'homework-at-auth0',
            stage: 'Homework at Auth0',
            kinds: ['coding'],
            note: 'A task for your job, to solve at home. Ask for the time you may use, because the reported times differ a lot.',
            picks: ['/react/coding/react-form-builder', '/react/coding/react-login-form'],
          },
          {
            id: 'interview-about-your-code',
            stage: 'Interview about your code',
            kinds: ['coding', 'people'],
            note: 'You show your solution and explain why you built it that way. Other questions can follow.',
          },
        ],
      },
    ],
  },
  openai: {
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers',
        rounds: [
          { id: 'resume-review', stage: 'Résumé review', kinds: ['recruiter'] },
          {
            id: 'recruiter-or-hiring-manager-call',
            stage: 'Recruiter or hiring-manager call',
            kinds: ['recruiter'],
            note: 'A conversation with the hiring manager or recruiter about work experience, motivations and goals.',
          },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding', 'design'],
          },
          {
            id: 'agentic-coding-option',
            stage: 'Agentic coding option',
            kinds: ['coding'],
            note: 'In October 2026 one senior candidate could choose a JavaScript interview or an agentic coding interview.',
          },
          {
            id: 'final-interviews',
            stage: 'Final interviews',
            kinds: ['coding', 'design', 'people'],
            note: '4 to 6 hours with 4 to 6 people over 1 to 2 days, per the guide.',
          },
          { id: 'decision', stage: 'Decision', kinds: ['outcome'] },
        ],
      },
    ],
  },
  oracle: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend and UI jobs, 2022 to 2025',
        from: 'candidates for frontend and UI jobs, from 2022 to 2025',
        ask: 'Interviewing for a frontend or UI job?',
        default: true,
        rounds: [
          {
            id: 'first-technical-call',
            stage: 'First technical call',
            kinds: ['coding'],
            note: 'Short questions on JavaScript and React, and a small task such as a form or a debounce.',
            picks: [
              '/javascript/trivia/js-event-loop',
              '/react/coding/react-signup-form-validation',
              '/javascript/coding/js-debounce',
            ],
          },
          {
            id: 'technical-interviews',
            stage: 'Technical interviews',
            kinds: ['coding', 'people'],
            note: 'JavaScript, React, your projects, and an algorithm task for more than half of the candidates.',
            picks: ['/javascript/trivia/js-closures', '/javascript/coding/js-linked-list-toolkit'],
          },
          {
            id: 'live-build',
            stage: 'Live build',
            kinds: ['coding'],
            note: 'A list from an API, a page from a screenshot or a small board game, while somebody watches.',
            picks: ['/react/coding/react-fetch-list-states', '/css/coding/css-style-given-page'],
          },
          {
            id: 'take-home',
            stage: 'Take-home',
            kinds: ['coding'],
            note: 'A project at home. Be ready to extend your own code in the next interview.',
          },
          {
            id: 'design-questions',
            stage: 'Design questions',
            kinds: ['design'],
            note: 'A link shortener or a long list, and once a user journey with new requirements.',
            picks: ['/system-design/link-shortener-front-to-back', '/system-design/infinite-scroll-list'],
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            kinds: ['people'],
            note: 'Your projects, a conflict and a difficult piece of work. It can be the first interview or the last.',
          },
        ],
      },
      {
        id: 'general',
        title: 'Full-stack and general engineering jobs, 2021 to 2026',
        from: 'candidates for full-stack and general engineering jobs, from 2021 to 2026',
        ask: 'Interviewing for a full-stack or general job?',
        rounds: [
          {
            id: 'first-technical-call-general-jobs',
            stage: 'First technical call (general jobs)',
            kinds: ['coding'],
            note: 'Most candidates had an algorithm task, and one had an accordion in plain JavaScript.',
            picks: ['/javascript/coding/js-k-diff-pairs-and-longest-run', '/react/coding/react-vanilla-accordion'],
          },
          {
            id: 'technical-interviews-general-jobs',
            stage: 'Technical interviews (general jobs)',
            kinds: ['coding'],
            note: 'Algorithms and your stack, and for full-stack jobs also JavaScript and React.',
            picks: ['/javascript/trivia/js-promises-async-await', '/javascript/trivia/js-esm-vs-cjs'],
          },
          {
            id: 'debugging-general-jobs',
            stage: 'Debugging (general jobs)',
            kinds: ['coding'],
            note: 'You look for the bugs in a web page with the tools of the browser.',
            picks: ['/react/coding/react-vanilla-repair-a-list'],
          },
          {
            id: 'design-questions-general-jobs',
            stage: 'Design questions (general jobs)',
            kinds: ['design'],
            note: 'You plan a system such as a search bar. Ask first which part matters most.',
            picks: ['/system-design/realtime-search-debounce-cache', '/system-design/search-and-filters-large-table'],
          },
          {
            id: 'hiring-manager-general-jobs',
            stage: 'Hiring manager (general jobs)',
            kinds: ['people'],
            note: 'Your projects, and technical questions too, for example on security.',
            picks: ['/javascript/trivia/web-xss-vs-csrf'],
          },
          {
            id: 'bar-raiser-bartender-round',
            stage: 'Bar raiser (bartender round)',
            kinds: ['people'],
            note: 'Somebody from another team talks with you about your work and your behaviour.',
          },
        ],
      },
    ],
  },
  'palo-alto-networks': {
    variants: [
      {
        id: 'senior-staff-and-principal',
        title: 'Senior staff and principal jobs, 2021 to 2024',
        from: 'candidates for senior staff and principal jobs, from 2021 to 2024',
        ask: 'Interviewing for a senior staff or principal job?',
        default: true,
        rounds: [
          {
            id: 'first-technical-round',
            stage: 'First technical round',
            kinds: ['coding'],
            note: 'Online, before the day on site: a component with several steps.',
            picks: ['/react/coding/react-multi-step-signup', '/react/trivia/react-controlled-vs-uncontrolled'],
          },
          {
            id: 'system-design',
            stage: 'System design',
            kinds: ['design'],
            note: 'Plan the search and the filters above a large table: rows in parts, and dropdowns with many options.',
            picks: ['/system-design/search-and-filters-large-table', '/system-design/admin-user-management-console'],
          },
          {
            id: 'react-build',
            stage: 'React build',
            kinds: ['coding'],
            note: 'Something small that runs, such as an app with a side menu, or a table with data from an API.',
            picks: ['/react/coding/react-side-menu-practice-clocks', '/react/coding/react-sortable-api-table'],
          },
          {
            id: 'coding-round',
            stage: 'Coding round',
            kinds: ['coding'],
            note: 'One task without a user interface, such as a nested list with totals.',
            picks: ['/javascript/coding/js-nested-list-indent-and-totals', '/javascript/coding/js-build-tree-from-flat-list'],
          },
          {
            id: 'behavioural-round',
            stage: 'Behavioural round',
            kinds: ['people'],
            note: 'A story from your work, and your goals. For a principal job, it was a talk with designers.',
          },
        ],
      },
      {
        id: 'israel',
        title: 'Web, frontend and full-stack jobs in Israel, 2019 to 2026',
        from: 'candidates for web, frontend and full-stack jobs in Israel, from 2019 to 2026',
        ask: 'Interviewing for a web or full-stack job in Israel?',
        rounds: [
          {
            id: 'first-interview',
            stage: 'First interview',
            kinds: ['coding', 'people'],
            note: 'By phone or on Zoom: short questions on the web, your own work, or a class to write.',
            picks: ['/javascript/trivia/js-cookie-sessionstorage-localstorage', '/javascript/coding/js-priority-queue-class'],
          },
          {
            id: 'technical-interviews',
            stage: 'Technical interviews',
            kinds: ['coding'],
            note: 'Short questions on Angular and on the speed of an app, or a page to build from a design.',
            picks: ['/css/coding/css-style-given-page', '/javascript/trivia/web-performance-optimize-load-time'],
          },
          {
            id: 'take-home-task',
            stage: 'Take-home task',
            kinds: ['coding'],
            note: 'A quiz app, or a program that checks a text file. Be ready to talk about your code.',
            picks: ['/react/coding/react-quiz-app', '/javascript/coding/js-stream-to-text'],
          },
          {
            id: 'hr-interview',
            stage: 'HR interview',
            kinds: ['people'],
            note: 'The last step in both accounts that name it.',
          },
        ],
      },
      {
        id: 'leap',
        title: 'LEAP, the programme for graduates in Israel, 2024 to 2026',
        from: 'candidates for LEAP, the programme for graduates, from 2024 to 2026',
        ask: 'Interviewing for the LEAP programme?',
        students: true,
        rounds: [
          {
            id: 'coding-test',
            stage: 'Coding test',
            kinds: ['coding'],
            note: 'Three coding tasks, easy to medium, in two to two and a half hours.',
            picks: ['/javascript/coding/js-k-diff-pairs-and-longest-run', '/javascript/coding/js-build-tree-from-flat-list'],
          },
          {
            id: 'interviews-and-hr',
            stage: 'Interviews and HR',
            kinds: ['coding', 'people'],
            note: 'Two technical interviews can follow, and then a talk with HR. Practise to write a solution in words first.',
            picks: ['/javascript/coding/js-min-stack-and-sort-a-stack'],
          },
        ],
      },
    ],
  },
  postman: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend jobs, 2024 to 2026',
        from: 'candidates for frontend jobs, from 2024 to 2026',
        ask: 'Interviewing for a frontend job?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'The first contact. Ask for the material to study, and for the list of interviews.',
          },
          {
            id: 'manager-interview',
            stage: 'Manager interview',
            kinds: ['people', 'coding'],
            note: 'Your past projects in detail, and sometimes a small build such as a stopwatch.',
            picks: ['/react/coding/react-stopwatch-with-laps', '/javascript/coding/js-create-deferred-promise'],
          },
          {
            id: 'machine-coding',
            stage: 'Machine coding',
            kinds: ['coding'],
            note: 'A small app that runs, in a fixed time: folders inside folders, or a form builder.',
            picks: ['/react/coding/react-finish-the-piano-guide', '/react/trivia/react-controlled-vs-uncontrolled'],
          },
          {
            id: 'technical-interview',
            stage: 'Technical interview',
            kinds: ['coding'],
            note: 'Security, the DOM, async code, long lists and an algorithm. We know this from one candidate.',
            picks: ['/react/coding/react-virtualized-list-recycling', '/javascript/trivia/web-content-security-policy'],
          },
          {
            id: 'system-design',
            stage: 'System design',
            kinds: ['design'],
            note: 'You plan a product and explain your choices, for example a feed, a wiki page or a chat.',
            picks: ['/system-design/infinite-scroll-list', '/system-design/help-center-publishing'],
          },
          {
            id: 'product-and-culture-talk',
            stage: 'Product and culture talk',
            kinds: ['people'],
            note: 'A talk about products: which feature you would build, and how you would see that it works.',
          },
        ],
      },
      {
        id: 'frontend-2021-2022',
        title: 'Frontend jobs, about 2020 to 2022',
        from: 'candidates for frontend jobs, from about 2020 to 2022',
        ask: 'Interviewing with a take-home task first?',
        rounds: [
          {
            id: 'take-home-task',
            stage: 'Take-home task',
            kinds: ['coding'],
            note: 'A project at home, then questions on JavaScript and React. We know this from one candidate.',
          },
          {
            id: 'file-explorer-build',
            stage: 'File explorer build',
            kinds: ['coding'],
            note: 'Folders inside folders against the clock, then short questions.',
            picks: ['/system-design/web-file-browser', '/react/trivia/react-functional-vs-class-components'],
          },
          {
            id: 'technical-knowledge',
            stage: 'Technical knowledge',
            kinds: ['coding', 'design'],
            note: 'JavaScript, CSS and React, and for two candidates a monorepo.',
            picks: ['/javascript/trivia/js-event-delegation', '/javascript/trivia/web-monorepo'],
          },
        ],
      },
      {
        id: 'one-team',
        title: 'What one Postman team writes, and a coding interview with AI',
        from: 'a blog post of one Postman team, and one senior engineer outside frontend, in 2026',
        ask: 'Interviewing for another engineering job?',
        rounds: [
          {
            id: 'take-home-task-and-review',
            stage: 'Take-home task and review',
            kinds: ['coding', 'people'],
            note: 'A task at home with any tools, AI included. Then you explain how your code works.',
          },
          {
            id: 'design-interview',
            stage: 'Design interview',
            kinds: ['design'],
            note: 'Ask questions early, and say what you do not know. For a senior job, you lead the talk.',
            picks: ['/system-design/help-center-publishing', '/system-design/infinite-scroll-list'],
          },
          {
            id: 'coding-with-ai',
            stage: 'Coding with AI',
            kinds: ['coding'],
            note: 'A task that is described only roughly. Understand it first, then write code and tests with AI.',
          },
        ],
      },
    ],
  },
  revolut: {
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers in European hubs',
        rounds: [
          { id: 'recruiter-or-hr-screen', stage: 'Recruiter or HR screen', kinds: ['recruiter'] },
          { id: 'hackerrank-assessment', stage: 'HackerRank assessment', kinds: ['coding'] },
          {
            id: 'live-coding',
            stage: 'Live coding',
            kinds: ['coding'],
          },
          { id: 'system-design', stage: 'System design', kinds: ['design'] },
          { id: 'team-fit', stage: 'Team fit', kinds: ['people'] },
          { id: 'bar-raiser', stage: 'Bar Raiser', kinds: ['people'] },
        ],
      },
    ],
  },
  salesforce: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend jobs: SMTS, LMTS and Senior, 2022 to 2025',
        from: 'candidates for frontend jobs, from 2022 to 2025',
        ask: 'Interviewing for a frontend job?',
        default: true,
        rounds: [
          {
            id: 'online-test',
            stage: 'Online test',
            kinds: ['coding'],
            note: 'Algorithm tasks on HackerRank, and nothing on CSS or React.',
            picks: ['/javascript/coding/js-k-diff-pairs-and-longest-run'],
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            kinds: ['people', 'coding'],
            note: 'Already technical: a low frame rate, canvas and animation in CSS.',
            picks: ['/javascript/trivia/web-low-frame-rate', '/javascript/trivia/web-canvas-vs-svg-vs-dom'],
          },
          {
            id: 'javascript-css-and-react',
            stage: 'JavaScript, CSS and React',
            kinds: ['coding'],
            note: 'Short questions and two small tasks, or two larger ones such as a Promise and a bar chart.',
            picks: [
              '/javascript/coding/js-implement-bind',
              '/javascript/trivia/js-event-loop',
              '/react/coding/react-vanilla-bar-chart',
            ],
          },
          {
            id: 'frontend-design',
            stage: 'Frontend design',
            kinds: ['design'],
            note: 'An online map, a chat app, a text editor or a site for coding tasks.',
            picks: ['/system-design/zoomable-map-in-the-browser', '/system-design/messaging-inbox-frontend'],
          },
          {
            id: 'code-review',
            stage: 'Code review',
            kinds: ['coding'],
            note: 'You comment on a change that somebody else made.',
            picks: ['/react/coding/react-vanilla-repair-a-list', '/react/coding/react-four-pull-requests-review'],
          },
          {
            id: 'culture-round',
            stage: 'Culture round',
            kinds: ['people'],
            note: 'Conflicts, a bug in production and a difficult colleague.',
          },
          {
            id: 'hiring-day',
            stage: 'Hiring day',
            kinds: ['coding', 'people'],
            note: 'In Hyderabad, all interviews came on one day: algorithms, JavaScript, CSS and a manager.',
            picks: [
              '/javascript/coding/js-interval-toolkit',
              '/javascript/coding/js-debounce',
              '/css/trivia/css-cascade-order',
            ],
          },
        ],
      },
      {
        id: 'general',
        title: 'Full-stack and general engineering jobs: AMTS, MTS and SMTS, 2022 to 2026',
        from: 'candidates for full-stack and general engineering jobs, from 2022 to 2026',
        ask: 'Interviewing for a full-stack or MTS job?',
        rounds: [
          {
            id: 'first-call',
            stage: 'First call',
            kinds: ['people'],
            note: 'Questions about your work, from the hiring manager or a recruiter.',
          },
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'Algorithm tasks. Once a small app in plain JavaScript came too, and once a project with bugs.',
            picks: ['/javascript/coding/js-k-diff-pairs-and-longest-run', '/react/coding/react-vanilla-crud-list'],
          },
          {
            id: 'technical-interviews',
            stage: 'Technical interviews',
            kinds: ['coding', 'design'],
            note: 'Two algorithm tasks first, and then an interview about design.',
            picks: ['/javascript/coding/js-interval-toolkit', '/javascript/coding/js-sort-by-frequency'],
          },
          {
            id: 'frontend-round',
            stage: 'Frontend round',
            kinds: ['coding'],
            note: 'An easy algorithm in JavaScript, a small task in HTML and CSS, or an app in React.',
            picks: ['/javascript/coding/js-repeating-signal-sequence', '/react/coding/react-fetch-list-states'],
          },
          {
            id: 'design',
            stage: 'Design',
            kinds: ['design'],
            note: 'Most often a search bar with suggestions, and once a tool that builds queries.',
            picks: ['/react/coding/react-autocomplete-search-starter', '/system-design/realtime-search-debounce-cache'],
          },
          {
            id: 'manager-round',
            stage: 'Manager round',
            kinds: ['people'],
            note: 'Questions about your projects and about you, and lately also about AI.',
          },
        ],
      },
    ],
  },
  servicenow: {
    variants: [
      {
        id: 'main',
        title: 'UI and frontend engineers, 2022 to 2026',
        reported: { levels: ['junior', 'mid', 'senior'], who: 'IC2 to senior candidates' },
        // No notes: the first sentence of each format is short and names no reported question.
        rounds: [
          { id: 'screening-call', stage: 'Screening call', kinds: ['recruiter'] },
          { id: 'javascript-fundamentals', stage: 'JavaScript fundamentals', kinds: ['coding'] },
          { id: 'second-technical-round', stage: 'Second technical round', kinds: ['coding', 'design'] },
          { id: 'design-or-machine-coding', stage: 'Design or machine coding', kinds: ['coding'] },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            // Spoken JavaScript questions and a design task, so a polyfill drill does not land here.
            kinds: ['people', 'design'],
          },
        ],
      },
    ],
  },
  shopee: {
    // No reportVariants: SH5 (GoodJob, Taipei 2021), the only report behind css-inline-centering and js-shallow-clone,
    // is now cited on the Taipei stages, so those tasks land on the Taipei list by their source.
    variants: [
      {
        id: 'ho-chi-minh',
        title: 'Front-end engineers, Ho Chi Minh City, 2025',
        // The table rests on one account, so the plan says so beside the company's whole source count.
        from: 'one account of a Ho Chi Minh City loop',
        ask: 'Interviewing in Ho Chi Minh City?',
        default: true,
        rounds: [
          {
            id: 'hr-call',
            stage: 'HR call',
            kinds: ['recruiter'],
            // The first round the form offers names the loop, since the form shows no list title.
            note: 'Ho Chi Minh City loop, from one account: personal details, expected salary and whether you would move to Saigon.',
          },
          {
            id: 'frontend-technical-round',
            stage: 'Frontend technical round',
            kinds: ['coding'],
            note: 'About two hours in clear parts: CSS, JavaScript, a React build and an algorithm.',
          },
          {
            id: 'cs-fundamentals-round',
            stage: 'CS-fundamentals round',
            kinds: ['coding', 'design'],
            note: 'A design discussion that starts from your current work, then networking and security fundamentals.',
          },
          { id: 'behavioural-interview', stage: 'Behavioural interview', kinds: ['people'] },
          { id: 'final-conversation-and-offer', stage: 'Final conversation and offer', kinds: ['people'] },
        ],
      },
      {
        id: 'singapore',
        title: 'Fresh graduates, Singapore, 2020 to 2022',
        from: 'fresh graduates in Singapore',
        ask: 'Interviewing as a fresh graduate in Singapore?',
        students: true,
        rounds: [
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'A 70-minute test in the 2022 account: multiple-choice on systems and networking plus two coding problems.',
          },
          {
            id: 'technical-video-rounds',
            stage: 'Technical rounds on a shared editor',
            kinds: ['coding'],
            note: 'One to three rounds of 60 to 90 minutes on a shared editor: coding problems, CS fundamentals and a design concept.',
          },
          {
            id: 'hr-call-with-a-verbal-offer',
            stage: 'HR call with a verbal offer',
            kinds: ['outcome'],
            note: 'A verbal offer from HR about five weeks after applying in the 2020 account; a 2022 loop ended in a rejection.',
          },
        ],
      },
      {
        id: 'mainland-china',
        title: 'Campus and social hires, mainland China, in Chinese, 2019 to 2026',
        from: 'candidates in mainland China',
        ask: 'Interviewing in mainland China?',
        rounds: [
          {
            id: 'application-or-referral-then-a-written-test',
            stage: 'Application or referral, then a written test',
            kinds: ['coding'],
            note: 'The campus posting lists an online application or referral, then a written test that some roles skip.',
          },
          {
            id: 'first-technical-interview',
            stage: 'First technical interview',
            kinds: ['coding'],
            note: 'JavaScript, CSS, HTTP and framework basics plus one to three short coding tasks.',
          },
          {
            id: 'second-technical-interview',
            stage: 'Second technical interview',
            kinds: ['coding'],
            note: 'Deeper framework, tooling and performance questions, scenarios, project depth and often a second coding task.',
          },
          {
            id: 'hr-interview-and-offer',
            stage: 'HR interview and offer',
            kinds: ['recruiter'],
            note: 'The posting lists an HR conversation before the offer.',
          },
        ],
      },
      {
        id: 'taipei',
        title: 'Front-end and software engineers, Taipei, 2021 to 2023',
        from: 'candidates in Taipei',
        ask: 'Interviewing in Taipei?',
        rounds: [
          { id: 'hr-phone-screen', stage: 'HR phone screen', kinds: ['recruiter'] },
          { id: 'onsite-written-test', stage: 'Onsite written test', kinds: ['coding'] },
          {
            id: 'team-interviews',
            stage: 'Team interviews',
            kinds: ['coding', 'people'],
            note: 'Panels with a product manager and a tech lead on practical work, or a manager round and a peer round.',
          },
          { id: 'senior-manager-conversation', stage: 'Senior-manager conversation', kinds: ['people'] },
        ],
      },
    ],
  },
  spotify: {
    variants: [
      {
        id: 'main',
        title: 'Web and full-stack engineers',
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: '60 to 90 minutes with one or two engineers: JavaScript and CSS questions and a coding task.',
          },
          {
            id: 'final-web-practical',
            stage: 'Final: web practical',
            kinds: ['coding'],
            // The accounts' web hour has no framework, so the extra build renders into the DOM by hand.
            picks: ['/javascript/coding/js-dom-renderer'],
          },
          { id: 'final-algorithms', stage: 'Final: algorithms', kinds: ['coding'] },
          { id: 'final-system-design', stage: 'Final: system design', kinds: ['design'] },
          { id: 'final-values', stage: 'Final: values', kinds: ['people'] },
        ],
      },
    ],
  },
  stripe: {
    // The LeetCode Discuss post behind both tasks describes a software engineer 2 initial screen, not the onsite.
    // The bug squash rehearsal's accounts list every onsite round, and it rehearses one of them.
    reportRounds: {
      'js-group-by': ['technical-screen'],
      'js-lodash-get': ['technical-screen'],
      'js-debug-bug-squash-invoices': ['onsite-bug-squash'],
    },
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers',
        rounds: [
          { id: 'recruiter-screen', stage: 'Recruiter screen', kinds: ['recruiter'] },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: '60 minutes of live, multi-part coding in CoderPad, sometimes building a UI component.',
          },
          { id: 'onsite-bug-squash', stage: 'Onsite: bug squash', kinds: ['coding'] },
          { id: 'onsite-integration', stage: 'Onsite: integration', kinds: ['coding'] },
          { id: 'onsite-programming-exercise', stage: 'Onsite: programming exercise', kinds: ['coding'] },
          { id: 'onsite-frontend-design', stage: 'Onsite: frontend design', kinds: ['design'] },
          { id: 'onsite-manager-conversation', stage: 'Onsite: manager conversation', kinds: ['people'] },
        ],
      },
    ],
  },
  tesla: {
    reportVariants: {
      'js-deep-clone': ['engineers'],
      'js-shallow-clone': ['engineers'],
      'react-battery-site-layout': ['engineers'],
    },
    // The 2022 and 2021 accounts are cited on both the assessment and the screen. Their tasks were assessment items
    // (the 2022 one lists five for a two-hour, five-question Codility test; the 2021 like button was in a three-hour
    // assessment), so the screen gets its own rehearsal instead.
    reportRounds: {
      'css-positioning-badge': ['online-assessment'],
      'html-forms-validation-required': ['online-assessment'],
      'html-semantic-layout': ['online-assessment'],
      'js-color-contrast-ratio': ['online-assessment'],
      'react-fetch-list-states': ['online-assessment'],
      'react-like-button': ['online-assessment'],
    },
    variants: [
      {
        id: 'engineers',
        title: 'Frontend developer and engineer roles',
        from: 'frontend developer and engineer roles',
        ask: 'Interviewing for a full-time role?',
        default: true,
        rounds: [
          { id: 'recruiter-or-hr-call', stage: 'Recruiter or HR call', kinds: ['recruiter'] },
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'Often on Codility: one account lists 2 hours for 5 questions, another a three-hour assessment.',
          },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            picks: ['/react/coding/react-autocomplete-search-starter', '/javascript/coding/js-valid-parentheses'],
          },
          {
            id: 'final-loop-frontend-coding',
            stage: 'Final loop: frontend coding',
            kinds: ['coding'],
            note: 'One or two frontend coding rounds in React, or an Angular round followed by a TypeScript and JavaScript round.',
          },
          { id: 'final-loop-data-structures-and-algorithms', stage: 'Final loop: data structures and algorithms', kinds: ['coding'] },
          {
            id: 'final-loop-frontend-system-design',
            stage: 'Final loop: frontend system design',
            kinds: ['design'],
          },
          {
            id: 'final-loop-hiring-manager-and-behavioural',
            stage: 'Final loop: hiring manager and behavioural',
            kinds: ['people'],
            note: "A behavioural round; one recruiter's plan listed a hiring-manager and a product manager interview.",
          },
          { id: 'team-match', stage: 'Team match', kinds: ['outcome'] },
        ],
      },
      {
        id: 'interns',
        title: 'Internships',
        from: 'internship candidates',
        ask: 'Interviewing for an internship?',
        students: true,
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'technical-rounds',
            stage: 'Technical rounds',
            kinds: ['coding'],
          },
          { id: 'system-design-final', stage: 'System design final', kinds: ['design'] },
        ],
      },
    ],
  },
  uber: {
    // The 2025 SDE 2 account is cited on the phone screen, the algorithms round and the specialization; its memory game
    // was the specialization's task. The 2025 L5A account is cited on the algorithms round and the specialization; its
    // Jira-style drag and drop was the specialization's task.
    reportRounds: { 'react-memory-card-game': ['frontend-specialization'], 'react-drag-drop-board': ['frontend-specialization'] },
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers, L3 to L5A',
        reported: { levels: ['mid', 'senior'], who: 'L4 to L5A candidates' },
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'HackerRank in the official guide; CodeSignal in accounts from 2022 and 2024.',
          },
          { id: 'phone-screen', stage: 'Phone screen', kinds: ['coding'] },
          { id: 'algorithms-and-data-structures', stage: 'Algorithms and data structures', kinds: ['coding'] },
          { id: 'frontend-specialization', stage: 'Frontend specialization', kinds: ['coding'] },
          // The table's first sentence says the format; the old note named the design task of a locked question.
          { id: 'system-design', stage: 'System design', kinds: ['design'] },
          { id: 'collaboration-and-leadership', stage: 'Collaboration and leadership', kinds: ['people'] },
        ],
      },
    ],
  },
  uipath: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend jobs, 2025 and 2026',
        from: 'twelve candidates for frontend jobs, in 2025 and 2026',
        ask: 'Interviewing for a frontend job?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'A call about the interviews that follow. Ask which product team it is and which framework it uses.',
          },
          {
            id: 'frontend-coding-interview',
            stage: 'Frontend coding interview',
            kinds: ['coding'],
            note: 'You build something small in the browser, in about an hour. The most common task is a search box with suggestions.',
          },
          {
            id: 'algorithm-interview',
            stage: 'Algorithm interview',
            kinds: ['coding'],
            note: 'Usually two tasks in about an hour. Ask for the list of topics before this interview.',
          },
          {
            id: 'design-interview',
            stage: 'Design interview',
            kinds: ['design'],
            note: 'You plan one component, one feature or a whole app, and you defend your choices.',
          },
          {
            id: 'manager-or-behavioural-interview',
            stage: 'Manager or behavioural interview',
            kinds: ['people'],
            note: 'Your projects, your way of working, and why you want the job.',
          },
        ],
      },
      {
        id: 'romania',
        title: 'Jobs in Bucharest and Cluj-Napoca, 2022 to 2025',
        from: 'four candidates in Bucharest and Cluj-Napoca, from 2022 to 2025',
        ask: 'Interviewing in Romania?',
        rounds: [
          {
            id: 'recruiter-and-short-technical-interview',
            stage: 'Recruiter and short technical interview',
            kinds: ['recruiter', 'coding'],
            note: 'A call with a recruiter, then a short technical interview.',
            picks: ['/javascript/trivia/js-closures', '/javascript/trivia/js-event-loop'],
          },
          {
            id: 'javascript-and-dom-interview',
            stage: 'JavaScript and DOM interview',
            kinds: ['coding'],
            note: 'You write plain JavaScript, or you say what a piece of code does: timers, events, moving things on the page.',
          },
          {
            id: 'interviews-in-the-office',
            stage: 'Interviews in the office',
            kinds: ['coding', 'people'],
            note: 'A technical interview with coding, a coding task to do offline, and an interview with the manager.',
            picks: ['/react/coding/react-vanilla-moving-shapes', '/javascript/coding/js-delegated-events-1'],
          },
        ],
      },
      {
        id: 'full-stack',
        title: 'A full-stack job in Bellevue, United States, 2025',
        from: 'one candidate for a full-stack job in Bellevue, in 2025',
        ask: 'Interviewing for a full-stack job in the United States?',
        rounds: [
          {
            id: 'first-interview-on-coderpad',
            stage: 'First interview on CoderPad',
            kinds: ['recruiter', 'coding'],
            note: 'A call about your CV, then a simple web page and one algorithm task in Python, in a shared editor.',
          },
          {
            id: 'interviews-2-to-5',
            stage: 'Interviews 2 to 5',
            kinds: ['coding', 'design'],
            note: 'A React component, your CV with algorithm tasks, a small Next.js app, and a system design interview.',
          },
        ],
      },
    ],
  },
  verkada: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend engineers, mid level to senior, United States, 2023 to 2026',
        from: 'frontend loops from 2023 to 2026, in the United States where a place is given',
        ask: 'Interviewing for a frontend role in the United States?',
        default: true,
        reported: { levels: ['mid', 'senior'], who: 'mid-level and senior frontend engineers' },
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'hiring-manager-screen',
            stage: 'Hiring-manager screen',
            kinds: ['people'],
            note: 'Officially, behavioural and role-specific questions with the hiring manager; in 2023 it was the technical screen.',
          },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: 'Live coding on video; most screens reported in 2025 that name a task asked for a video player built from still frames.',
          },
          {
            id: 'onsite',
            stage: 'Onsite at the San Mateo office',
            kinds: ['coding', 'design', 'people'],
            note: 'Several technical interviews and a manager interview: selection in a grid, broken JavaScript, a camera grid design.',
          },
          { id: 'offer-and-checks', stage: 'Offer and checks', kinds: ['outcome'] },
        ],
      },
      {
        id: 'canada',
        title: 'Software roles with a frontend round, Canada, 2024 to 2025',
        from: 'two software loops in Canada in 2024 and 2025',
        ask: 'Interviewing for a software role in Canada?',
        rounds: [
          { id: 'screening', stage: 'Recruiter call or screening', kinds: ['recruiter'] },
          { id: 'frontend-technical-interview', stage: 'Frontend technical interview', kinds: ['coding'] },
          { id: 'second-technical-interview', stage: 'Second technical interview', kinds: ['coding'] },
          { id: 'behavioural-interview', stage: 'Behavioural interview', kinds: ['people'] },
        ],
      },
      {
        id: 'take-home-2019',
        title: 'A frontend loop with a take-home, United States, 2019',
        from: 'a 2019 frontend loop with a take-home',
        ask: 'Interviewing through a staffing agency?',
        rounds: [
          { id: 'agency-and-recruiter-call', stage: 'Agency and recruiter call', kinds: ['recruiter'] },
          { id: 'take-home', stage: 'Take-home', kinds: ['coding'] },
        ],
      },
    ],
  },
  walmart: {
    reportVariants: {
      'js-add-two-promises': ['swe3'],
      'js-curry-function': ['sde3-ui'],
      'js-valid-anagram': ['swe3'],
      'messaging-inbox-frontend': ['swe3'],
      'react-accordion-faq': ['swe3'],
    },
    // The 2022 loop's tasks belong to the onsite coding rounds, not to the 2026 assessment or the Karat screen.
    reportRounds: {
      'js-add-two-promises': ['coding-rounds'],
      'js-valid-anagram': ['coding-rounds'],
      'react-accordion-faq': ['coding-rounds'],
    },
    variants: [
      {
        id: 'sde3-ui',
        title: 'Software Development Engineer 3 (UI), Walmart Global Tech',
        from: 'SDE 3 (UI) roles at Walmart Global Tech',
        ask: 'Interviewing for SDE 3 (UI)?',
        reported: { levels: ['senior'], who: 'SDE 3 candidates' },
        rounds: [
          { id: 'dsa-round', stage: 'DSA round', kinds: ['coding'] },
          {
            id: 'javascript-react-and-web-fundamentals',
            stage: 'JavaScript, React and web fundamentals',
            kinds: ['coding'],
            note: '60 minutes of JavaScript problem solving plus questions on React, CSS, HTML and how the web works.',
          },
          { id: 'hiring-manager', stage: 'Hiring manager', kinds: ['people'] },
          { id: 'hr-call', stage: 'HR call', kinds: ['recruiter'] },
        ],
      },
      {
        id: 'sde2',
        title: 'SDE-2 and frontend engineer roles in India',
        from: 'SDE-2 and frontend engineer roles in India',
        ask: 'Interviewing for an SDE-2 role in India?',
        reported: { levels: ['mid'], who: 'SDE-2 and frontend engineer candidates' },
        rounds: [
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['coding'],
            note: 'One 2024 assessment: multiple-choice on HTML, CSS, JavaScript and React or Angular, plus two easy coding questions.',
          },
          {
            id: 'technical-rounds',
            stage: 'Technical rounds',
            kinds: ['coding'],
            note: 'Two technical rounds of about an hour: data structures or a medium LeetCode problem, then React questions.',
          },
          { id: 'final-round', stage: 'Final round', kinds: ['people'] },
        ],
      },
      {
        id: 'swe3',
        title: 'Software Engineer III, senior and frontend engineer roles',
        from: 'Software Engineer III and senior roles',
        ask: 'Interviewing for Software Engineer III or a senior role?',
        default: true,
        rounds: [
          {
            id: 'online-assessment',
            stage: 'Online assessment (2026 accounts)',
            kinds: ['coding'],
            note: 'A HackerRank assessment with a coding problem and a React or Angular debugging task.',
          },
          {
            id: 'coding-screen',
            stage: 'Coding screen',
            kinds: ['coding'],
            note: 'A Karat screen, a one-hour HackerRank interview, two React code challenges or a JavaScript coding round.',
          },
          {
            id: 'coding-rounds',
            stage: 'Coding rounds',
            kinds: ['coding'],
            note: 'One or two coding rounds: React coding, a debugging session, medium DSA problems or a UI and JavaScript round.',
          },
          { id: 'system-design', stage: 'System design', kinds: ['design'] },
          { id: 'behavioural-and-hiring-manager', stage: 'Behavioural and hiring manager', kinds: ['people'] },
        ],
      },
    ],
  },
  waymo: {
    // The PracHub May 2026 account is cited on both the phone screen and the onsite. The guide puts the tree filter on
    // the screen and the account's other tasks on the onsite, so the plan does too.
    reportRounds: {
      'js-filter-tree-render-indented': ['phone-or-video-interviews'],
      'js-debounce': ['virtual-onsite'],
      'angular-autocomplete-search-starter': ['virtual-onsite'],
      'angular-debounced-search': ['virtual-onsite'],
      'js-create-deferred-promise': ['virtual-onsite'],
      'js-fetch-json-timeout': ['virtual-onsite'],
      'js-promise-all': ['virtual-onsite'],
      'ng-debug-fleet-status-bug-reports': ['virtual-onsite'],
    },
    variants: [
      {
        id: 'frontend',
        title: 'Frontend engineers',
        from: 'frontend engineers',
        ask: 'Interviewing as a frontend engineer?',
        default: true,
        rounds: [
          { id: 'sourcer-or-recruiter-conversation', stage: 'Sourcer or recruiter conversation', kinds: ['recruiter'] },
          { id: 'phone-or-video-interviews', stage: 'Phone or video interviews', kinds: ['coding', 'people'] },
          { id: 'virtual-onsite', stage: 'Virtual onsite', kinds: ['coding', 'design'] },
        ],
      },
      {
        id: 'software',
        title: 'Software engineers with a UI round, 2026',
        from: 'a software engineer loop with a UI round',
        ask: 'Interviewing as a software engineer with a UI round?',
        rounds: [
          { id: 'recruiter-screen', stage: 'Recruiter screen', kinds: ['recruiter'] },
          {
            id: 'progressive-coding-round',
            stage: 'Progressive coding round',
            kinds: ['coding'],
            note: 'One problem whose constraints kept changing, judged on correctness and complexity.',
          },
          {
            id: 'javascript-and-ui-round',
            stage: 'JavaScript and UI round',
            kinds: ['coding'],
          },
          {
            id: 'hiring-manager-round',
            stage: 'Hiring-manager round',
            kinds: ['people'],
            note: 'Conversational and scenario-based: production ownership, reliability and cross-team collaboration.',
          },
          { id: 'algorithms-round', stage: 'Algorithms round', kinds: ['coding'] },
        ],
      },
    ],
  },
  wix: {
    variants: [
      {
        id: 'web-israel',
        title: 'Web and frontend jobs in Israel, 2022 to 2025',
        from: 'candidates for web and frontend jobs in Israel, from 2022 to 2025',
        ask: 'Interviewing for a web or frontend job?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'A short talk about you and the job. Ask whether there is a test before the first interview.',
          },
          {
            id: 'test-before-the-first-interview',
            stage: 'Test before the first interview',
            kinds: ['coding'],
            note: 'Not everybody has one: algorithm tasks, or a small React game with two other tasks.',
            picks: ['/react/coding/react-match-pairs-game', '/javascript/trivia/js-array-sort-pitfalls'],
          },
          {
            id: 'technical-interview',
            stage: 'Technical interview',
            kinds: ['coding'],
            note: 'Short questions on JavaScript, and code: small tools by hand, a class or an algorithm.',
            picks: ['/javascript/coding/js-some-every-none-negate', '/javascript/coding/js-evaluate-formula-string'],
          },
          {
            id: 'take-home',
            stage: 'Take-home',
            kinds: ['coding'],
            note: 'A task at home, such as a menu of any depth or a small test library.',
            picks: ['/react/coding/react-nested-menu-and-breadcrumb', '/javascript/coding/js-tiny-test-library'],
          },
          {
            id: 'design-interview',
            stage: 'Design interview',
            kinds: ['design'],
            note: 'You design a system with the interviewer. The task that candidates name is an online spreadsheet.',
            picks: ['/system-design/online-spreadsheet', '/javascript/coding/js-spreadsheet-evaluation'],
          },
          {
            id: 'hr-interview',
            stage: 'HR interview',
            kinds: ['people'],
            note: 'The last step. Have the name of somebody who can recommend you.',
          },
        ],
      },
      {
        id: 'official-steps',
        title: 'What Wix itself says about frontend hiring',
        from: 'two articles by Wix, from 2024 and 2025',
        ask: 'Interviewing for a frontend job outside Israel?',
        rounds: [
          {
            id: 'technical-interview-with-two-developers',
            stage: 'Technical interview with two developers',
            kinds: ['coding', 'people'],
            note: 'A video call: your experience, the engineering culture, and JavaScript that you write.',
            picks: ['/javascript/coding/js-some-every-none-negate', '/javascript/trivia/js-closures'],
          },
          {
            id: 'take-home-code-test',
            stage: 'Take-home (code test)',
            kinds: ['coding'],
            note: 'A new project, or a new feature in given code, planned for people who use AI.',
            picks: ['/react/coding/react-finish-the-piano-guide', '/react/coding/react-nested-menu-and-breadcrumb'],
          },
          {
            id: 'design-interview-with-wix-developers',
            stage: 'Design interview with Wix developers',
            kinds: ['design'],
            note: 'A whole system: your choice of tools, the risks that you see, and your sense for the product.',
            picks: ['/system-design/online-spreadsheet'],
          },
          {
            id: 'managerial-interview',
            stage: 'Managerial interview',
            kinds: ['people'],
            note: 'A short meeting about the projects that you could work on.',
          },
          {
            id: 'hr-interview-about-values',
            stage: 'HR interview about values',
            kinds: ['people'],
            note: 'Your values, your motivation, and your own questions about the company.',
          },
        ],
      },
      {
        id: 'students-and-juniors',
        title: 'Programmes for students and juniors, 2023 to 2026',
        from: 'candidates for the programmes for students and juniors, from 2023 to 2026',
        ask: 'Interviewing for a programme for students or juniors?',
        rounds: [
          {
            id: 'first-test',
            stage: 'First test',
            kinds: ['coding'],
            note: 'Two hours or more, mostly algorithm tasks. In 2026, two tests ended with bugs to fix with an AI tool.',
            picks: ['/javascript/coding/js-grid-steps-groups-and-spread', '/react/coding/react-vanilla-repair-a-list'],
          },
          {
            id: 'interview-after-the-test',
            stage: 'Interview after the test',
            kinds: ['coding'],
            note: 'Several students wrote a small class, and then a second question or a change followed.',
            picks: ['/javascript/coding/js-repair-desk-class', '/javascript/coding/js-quiet-logger'],
          },
          {
            id: 'personal-or-hr-interview',
            stage: 'Personal or HR interview',
            kinds: ['people'],
            note: 'The last step. The questions are not known.',
          },
        ],
      },
    ],
  },
  xai: {
    // The London posting behind the flag is cited on the React and the HTML/CSS stages; the flag is the CSS round's task.
    reportRounds: { 'css-iceland-flag': ['html-css-interview'] },
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers, London and Bay Area, from postings 2025-03 to 2026-02 and one London account',
        rounds: [
          { id: 'application-review', stage: 'Application review', kinds: ['recruiter'] },
          { id: 'screening', stage: 'Screening', kinds: ['recruiter'] },
          {
            id: 'react-coding-interview',
            stage: 'React coding interview',
            kinds: ['coding'],
            note: 'A small React app in TypeScript on Google Meet: 45 minutes in London, one or two interviews on Bay Area teams.',
          },
          {
            id: 'html-css-interview',
            stage: 'HTML/CSS interview',
            kinds: ['coding'],
            note: 'Implement a UI from a screenshot; 45 minutes with Tailwind in London. Postings only.',
          },
          {
            id: 'coding-assessment-in-a-language-of-your-choice',
            stage: 'Coding assessment in a language of your choice',
            kinds: ['coding'],
            note: 'A general coding round before the frontend interviews. Postings only.',
          },
          {
            id: 'systems-hands-on',
            stage: 'Systems hands-on',
            kinds: ['coding', 'design'],
            note: 'A live problem-solving session on practical skills. Posting only.',
          },
          {
            id: 'meet-the-team-or-founding-engineer',
            stage: 'Meet the team or founding engineer',
            kinds: ['people'],
            note: 'Bay Area: present your past work to a small audience. London: 30 minutes with a founding engineer.',
          },
          {
            id: 'ui-design-exercise-and-presentation',
            stage: 'UI design exercise and presentation',
            kinds: ['other'],
            note: 'A UI design in a tool of your choice and a 20-minute presentation of past design work. Posting only.',
          },
          {
            id: 'take-home-and-code-reading-final',
            stage: 'Take-home and code-reading final',
            kinds: ['coding'],
            note: 'A four-hour take-home with AI coding assistants allowed, then a one-hour in-person coding round on existing code.',
          },
        ],
      },
    ],
  },
  yahoo: {
    variants: [
      {
        id: 'taiwan',
        title: 'Frontend jobs in Taiwan, 2018 to 2025',
        from: 'candidates for frontend jobs in Taiwan, from 2018 to 2025',
        ask: 'Interviewing for a frontend job in Taiwan?',
        default: true,
        rounds: [
          {
            id: 'hr-or-recruiter-call',
            stage: 'HR or recruiter call',
            kinds: ['recruiter'],
            note: 'A first call about your background and pay. Ask how many interviews follow, and in which language.',
          },
          {
            id: 'technical-interview',
            stage: 'Technical interview',
            kinds: ['coding'],
            note: 'Many short questions on JavaScript, CSS and the browser, one after another.',
            picks: ['/javascript/trivia/js-event-loop', '/javascript/trivia/js-hoisting'],
          },
          {
            id: 'live-coding',
            stage: 'Live coding',
            kinds: ['coding'],
            note: 'Small things while people watch: a simple sort, some CSS, a small app.',
            picks: ['/react/coding/react-todo-list', '/css/coding/css-center-div-unknown-size'],
          },
          {
            id: 'talk-about-your-cv',
            stage: 'Talk about your CV',
            kinds: ['people'],
            note: 'The interviewer goes through your work and asks about each tool that you list.',
            picks: ['/css/trivia/css-tailwind-pros-and-cons', '/javascript/trivia/web-monorepo'],
          },
        ],
      },
      {
        id: 'senior-and-us',
        title: 'Senior and US frontend jobs, 2021 to 2025',
        from: 'candidates for senior jobs and for jobs in the United States, from 2021 to 2025',
        ask: 'Interviewing for a senior job, or in the United States?',
        rounds: [
          {
            id: 'coding-project',
            stage: 'Coding project',
            kinds: ['coding'],
            note: 'A small build against the clock, in React or in plain JavaScript.',
            picks: ['/react/coding/react-sortable-api-table', '/react/coding/react-login-form'],
          },
          {
            id: 'basics-and-an-algorithm',
            stage: 'Basics and an algorithm',
            kinds: ['coding'],
            note: 'Questions on HTML, CSS, JavaScript and React hooks, or one algorithm.',
            picks: ['/javascript/coding/js-flatten-once', '/react/trivia/react-hooks-youve-used'],
          },
          {
            id: 'talk-about-the-project',
            stage: 'Talk about the project',
            kinds: ['people', 'coding'],
            note: 'You explain what you built, and the talk can move on to React itself.',
            picks: ['/react/trivia/react-component-lifecycle', '/react/trivia/react-rerender-decision-and-render'],
          },
          {
            id: 'debugging-or-code-review',
            stage: 'Debugging or code review',
            kinds: ['coding'],
            note: 'You read code that somebody else wrote, say what is wrong, and repair it.',
            picks: ['/react/coding/react-vanilla-repair-a-list', '/javascript/trivia/js-promises-async-await'],
          },
          {
            id: 'technical-discussion',
            stage: 'Technical discussion',
            kinds: ['design', 'people'],
            note: 'Your past projects: slow rendering, loading data, modules, speed and errors.',
          },
          {
            id: 'two-manager-talks',
            stage: 'Two manager talks',
            kinds: ['people'],
            note: 'First how you work with others, then your career and the culture of the company.',
          },
        ],
      },
      {
        id: 'first-jobs',
        title: 'First jobs and internships, 2018 to 2024',
        from: 'interns and candidates for a first job, from 2018 to 2024',
        ask: 'Interviewing for an internship or a first job?',
        students: true,
        rounds: [
          {
            id: 'phone-screen',
            stage: 'Phone screen',
            kinds: ['coding'],
            note: 'An algorithm in a shared editor, or a small component to finish.',
            picks: ['/javascript/coding/js-randomized-set', '/javascript/coding/js-primes-and-multiplication'],
          },
          {
            id: 'coding-interview-for-an-internship',
            stage: 'Coding interview for an internship',
            kinds: ['coding'],
            note: 'Algorithm problems in one interview. The account does not name them.',
            picks: ['/javascript/coding/js-quicksort-ranks-and-k-smallest', '/javascript/coding/js-valid-parentheses'],
          },
          {
            id: 'day-at-the-office',
            stage: 'Day at the office',
            kinds: ['people', 'coding'],
            note: 'HR, engineers and managers on one day. We know this from one graduate.',
          },
        ],
      },
    ],
  },
  zalando: {
    variants: [
      {
        id: 'main',
        title: 'Frontend engineers, Berlin',
        rounds: [
          { id: 'talent-acquisition-call', stage: 'Talent acquisition call', kinds: ['recruiter'] },
          {
            id: 'coding-challenge',
            stage: 'Coding challenge',
            kinds: ['coding'],
            note: 'An assessment at home: a Codility challenge of two to three hours in accounts from 2021 to 2024.',
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager',
            kinds: ['people'],
            note: '45 to 60 minutes on the official pages; a Blind commenter calls it non-technical, but in 2021 it went into code.',
          },
          // The review discusses the take-home's design and further optimisation, so a design case modelled on it fits here.
          { id: 'final-take-home-review', stage: 'Final: take-home review', kinds: ['coding', 'design'] },
          { id: 'final-javascript-fundamentals', stage: 'Final: JavaScript fundamentals', kinds: ['coding'] },
          { id: 'final-coding', stage: 'Final: coding', kinds: ['coding'] },
          {
            id: 'final-system-design',
            stage: 'Final: system design',
            kinds: ['design'],
            note: 'One hour: a shopping cart page and widget in 2021, a backend API in 2022, a backend-leaning problem in 2024.',
          },
          { id: 'final-engineering-manager-or-hr', stage: 'Final: engineering manager or HR', kinds: ['people'] },
        ],
      },
    ],
  },
  // Both guides name no source, so no catalog task carries a report for them and `reportRounds` would bind nothing.
  // The picks put on its round each task the page packages (records, 2026-12-16) assign to one, which the generator
  // would otherwise leave unbound or file under the first round of its kind.
  rippling: {
    variants: [
      {
        id: 'main',
        title: 'Experienced frontend and frontend-leaning full-stack roles, 2024 to 2026',
        reported: { levels: ['mid', 'senior'], who: 'mid-level and senior engineers' },
        rounds: [
          { id: 'recruiter-screen', stage: 'Recruiter screen', kinds: ['recruiter'] },
          {
            id: 'technical-screen',
            stage: 'Technical screen',
            kinds: ['coding'],
            note: 'About an hour of pair programming: a React list that grows into infinite scroll, or a key-value store with transactions.',
            picks: ['/javascript/coding/js-throttle'],
          },
          {
            id: 'hiring-manager',
            stage: 'Hiring manager (departmental screen)',
            kinds: ['people'],
            note: 'Officially a talk with the hiring manager about the role, the team and the company.',
          },
          {
            id: 'web-fundamentals',
            stage: 'Web fundamentals',
            kinds: ['coding'],
            note: 'An onsite React build in 2024 and 2025: a form whose fields come from data rather than from markup.',
            picks: ['/system-design/schema-driven-admin-forms'],
          },
          {
            id: 'frontend-system-design',
            stage: 'Frontend system design',
            kinds: ['design'],
            note: "Officially a design compared with other approaches; image sites in 2024, a component's API in 2021.",
          },
          { id: 'algorithm-round', stage: 'Algorithm round', kinds: ['coding'] },
          {
            id: 'javascript-coding',
            stage: 'JavaScript coding',
            kinds: ['coding'],
            note: 'Where a loop asks for it, plain JavaScript: async utilities lately, output snippets, closures and CSS from 2020 to 2022.',
            picks: ['/javascript/coding/js-flatten-depth', '/javascript/coding/js-implement-bind'],
          },
        ],
      },
    ],
  },
  doordash: {
    variants: [
      {
        id: 'main',
        title: 'Experienced frontend roles, 2022 to 2026',
        reported: { levels: ['mid', 'senior'], who: 'the accounts that give a level, E4 to E6' },
        rounds: [
          { id: 'recruiter-call', stage: 'Recruiter call', kinds: ['recruiter'] },
          {
            id: 'technical-phone-screen',
            stage: 'Technical phone screen',
            kinds: ['coding'],
            note: 'About an hour on Zoom, 45 minutes of it a live fetch-and-render build in a browser CodeSandbox.',
            picks: ['/javascript/debug/js-debug-missing-return-map-filter', '/css/coding/css-grid-card-gallery', '/react/coding/react-dashboard-with-filters'],
          },
          {
            id: 'onsite-feature-coding',
            stage: 'Onsite: feature coding',
            kinds: ['coding'],
            note: "The screen's UI grows: comments and votes per image, or like and dislike buttons; 75 minutes in one account.",
            picks: ['/react/coding/react-shopping-cart', '/css/coding/css-flexbox-navbar'],
          },
          {
            id: 'onsite-domain-knowledge',
            stage: 'Onsite: domain knowledge',
            kinds: ['people', 'coding'],
            note: 'About an hour on a past project in depth, then client-side data, JavaScript, testing and optimization.',
            picks: ['/system-design/offline-email-client'],
          },
          {
            id: 'onsite-system-design',
            stage: 'Onsite: system design',
            kinds: ['design'],
            note: 'About an hour on a frontend product, with follow-ups that reach into the backend.',
          },
          {
            id: 'onsite-hiring-manager-and-values',
            stage: 'Onsite: hiring manager and values',
            kinds: ['people'],
            note: '45 to 60 minutes of behavioural questions built on the values; officially a values round for all candidates.',
          },
          {
            id: 'ai-assisted-working-session',
            stage: 'AI-assisted working session',
            kinds: ['coding'],
            note: 'Officially 60 minutes in your own IDE with an AI assistant; the one account is from a full-stack loop.',
            picks: ['/javascript/trivia/sse-vs-websocket-real-time', '/react/coding/react-chat-streaming-ui', '/react/coding/react-ai-assistant-three-changes'],
          },
        ],
      },
    ],
  },
  visa: {
    variants: [
      {
        id: 'experienced',
        title: 'Experienced frontend engineers, 2021 to 2026',
        from: 'experienced frontend candidates, from 2021 to 2026',
        ask: 'Interviewing for an experienced frontend role?',
        default: true,
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'About 30 minutes on your background, your goals, your right to work and your expected pay.',
          },
          {
            id: 'online-assessment-in-react',
            stage: 'Online assessment in React',
            kinds: ['coding'],
            note: 'One small app in steps: show records, add one through a form, load the list from an API, page through it.',
          },
          {
            id: 'take-home',
            stage: 'Take-home',
            kinds: ['coding'],
            note: 'A small app to build on your own, such as a list of records with add, edit and delete.',
          },
          { id: 'team-interview-on-the-take-home', stage: 'Team interview on the take-home', kinds: ['coding'] },
          {
            id: 'react-coding-round',
            stage: 'React coding round',
            kinds: ['coding'],
            note: 'Build something small in React: a card, a calculator, or the task from the assessment again.',
            // Both were asked in this round; without the picks the plan files them under the assessment.
            picks: ['/react/coding/react-calculator', '/react/coding/react-implement-usememo-context'],
          },
          {
            id: 'concepts-round',
            stage: 'Concepts round',
            kinds: ['coding'],
            note: '50 to 60 minutes on promises, making a site faster, debounce, caching, security and what a snippet prints.',
          },
          {
            id: 'design-round',
            stage: 'Design round',
            kinds: ['design'],
            note: 'An admin dashboard for managing users in one account; rendering, sign-in and TypeScript in the other.',
          },
          {
            id: 'behavioural-round',
            stage: 'Behavioural round',
            kinds: ['people'],
            note: 'A conflict, a complex task, why Visa and how you collect feedback; about 50 minutes in one account.',
          },
        ],
      },
      {
        id: 'new-grads',
        title: 'New graduates, general software loop, 2025',
        from: 'two new graduates in general software loops',
        ask: 'Interviewing as a new graduate?',
        students: true,
        rounds: [
          // The account does not say what the test asked, so no task is filed under it; the React builds go where one was asked.
          {
            id: 'phone-screen-and-assessment',
            stage: 'Phone screen and assessment',
            kinds: ['recruiter', 'other'],
            note: 'A phone screen, then an online test. The account does not say what the test asked.',
          },
          {
            id: 'technical-rounds-manager-and-team-match',
            stage: 'Technical rounds, manager and team match',
            kinds: ['coding', 'people'],
            picks: ['/react/coding/react-dashboard-with-filters'],
          },
        ],
      },
    ],
  },
  'de-shaw': {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend, full-stack and Application Engineering jobs, 2024 to 2026',
        from: 'candidates for frontend, full-stack and Application Engineering jobs, from 2024 to 2026',
        ask: 'Interviewing for a job with frontend work?',
        default: true,
        rounds: [
          {
            id: 'application-or-recruiter-message',
            stage: 'Application or recruiter message',
            kinds: ['recruiter'],
            note: 'You apply on the careers page, or a recruiter writes. Ask what the online test covers.',
          },
          {
            id: 'online-test',
            stage: 'Online test',
            kinds: ['coding'],
            note: 'Often one React task and one or two algorithm tasks. Your invitation can list the parts.',
          },
          {
            id: 'first-interview',
            stage: 'First interview',
            kinds: ['coding', 'people'],
            note: 'It can be algorithm tasks, small builds, JavaScript by hand, or a talk about your projects.',
          },
          {
            id: 'more-technical-interviews',
            stage: 'More technical interviews',
            kinds: ['coding'],
            note: 'Small builds in React, JavaScript written by hand, and sometimes an algorithm task.',
            picks: ['/javascript/coding/js-promise-any', '/react/coding/react-todo-list'],
          },
          {
            id: 'manager-interviews',
            stage: 'Manager interviews',
            kinds: ['people', 'coding'],
            note: 'Half technical: a slow web app, React or Angular, a website for phones, and your reasons for a new job.',
            picks: ['/javascript/trivia/js-angular-vs-react-vs-vue', '/javascript/trivia/web-mobile-friendly-website'],
          },
          {
            id: 'hr-and-pay',
            stage: 'HR and pay',
            kinds: ['people', 'outcome'],
            note: 'A talk about your reasons and plans, then the role, the pay and the benefits.',
          },
        ],
      },
      {
        id: 'other-software-jobs',
        title: 'Other software jobs, 2024 to 2026',
        from: 'candidates for other software jobs, from 2024 to 2026',
        ask: 'Interviewing for a software job without a frontend focus?',
        rounds: [
          {
            id: 'algorithm-test',
            stage: 'Algorithm test',
            kinds: ['coding'],
            note: 'Two algorithm tasks online.',
            picks: ['/javascript/coding/js-cheapest-level-and-no-two-adjacent', '/javascript/coding/js-best-time-to-buy-and-sell-stock'],
          },
          {
            id: 'first-interview-other-jobs',
            stage: 'First interview, other jobs',
            kinds: ['coding'],
            note: 'One or two algorithm tasks, often with questions on your main language.',
          },
          {
            id: 'design-interviews',
            stage: 'Design interviews',
            kinds: ['design', 'other'],
            note: 'You design the classes of a small system. Two candidates also had to write code for several threads.',
          },
          {
            id: 'recruiter-or-hr-talk',
            stage: 'Recruiter or HR talk',
            kinds: ['people'],
            note: 'Why you want to change jobs, what kind of role you want, and your plans.',
          },
        ],
      },
      {
        id: 'graduates',
        title: 'Internships, graduates and other junior jobs, 2019 to 2025',
        from: 'interns, graduates and candidates for other junior jobs, from 2019 to 2025',
        ask: 'Interviewing for an internship or a first job?',
        students: true,
        rounds: [
          {
            id: 'test-for-graduates',
            stage: 'Test for graduates',
            kinds: ['coding'],
            note: 'Programming tasks with a time limit, and often questions on computer science and logic.',
            picks: ['/javascript/coding/js-best-time-to-buy-and-sell-stock', '/javascript/coding/js-create-lru-cache'],
          },
          {
            id: 'technical-interviews-for-graduates',
            stage: 'Technical interviews for graduates',
            kinds: ['coding', 'people'],
            note: 'Algorithms, databases and operating systems, then your own projects. Be ready to explain React if you used it.',
            picks: ['/react/trivia/react-diffing-algorithm', '/javascript/trivia/js-event-loop'],
          },
        ],
      },
    ],
  },
  deel: {
    variants: [
      {
        id: 'main',
        title: 'Frontend and senior frontend engineers, 2022 to 2026',
        reported: { levels: ['mid', 'senior'], who: 'candidates for frontend and senior frontend roles' },
        rounds: [
          {
            id: 'recruiter-call',
            stage: 'Recruiter call',
            kinds: ['recruiter'],
            note: 'About 30 minutes on your background, your reasons and your pay. Technical questions can come up this early.',
          },
          // Neither post says what the assessment asks, so no task is filed under it.
          {
            id: 'online-assessment',
            stage: 'Online assessment',
            kinds: ['other'],
            note: 'For some candidates only. Two short posts mention it, and neither says what it asks.',
          },
          {
            id: 'take-home',
            stage: 'Take-home',
            kinds: ['coding'],
            note: 'An autocomplete in React and TypeScript: up to 90 minutes of work, sent back within 48 hours to seven days.',
          },
          {
            id: 'technical-interview',
            stage: 'Technical interview',
            kinds: ['coding'],
            note: 'About an hour, mostly on React and JavaScript. Some candidates also talked about their take-home.',
            // The guides of this round; without the picks the plan files their tasks under the take-home.
            picks: [
              '/react/trivia/react-take-home-autocomplete-review-questions',
              '/react/coding/react-debug-api-misuse',
              '/react/coding/react-use-effect-once',
              '/react/coding/react-implement-usememo-context',
              '/react/coding/react-virtualized-list-recycling',
              '/react/coding/react-cursor-list-infinite-scroll',
            ],
          },
          {
            id: 'engineering-manager-or-director',
            stage: 'Engineering manager or director',
            kinds: ['people'],
            note: 'About 30 minutes on past work, motivation and pace. In four accounts it is the culture talk as well.',
          },
          {
            id: 'culture-talk',
            stage: 'Culture talk',
            kinds: ['people'],
            note: 'How you would act in a situation, the team and the values. For some it is part of the call before.',
          },
          {
            id: 'offer',
            stage: 'Offer',
            kinds: ['outcome'],
            note: 'One 2025 candidate had it two days after the last talk. Pay follows the country you live in.',
          },
        ],
      },
    ],
  },
  zscaler: {
    variants: [
      {
        id: 'frontend',
        title: 'Frontend and React jobs for experienced developers, 2023 to 2025',
        from: 'seven candidates for frontend and React jobs, from 2023 to 2025',
        ask: 'Interviewing for a frontend or React job?',
        default: true,
        rounds: [
          {
            id: 'recruiter-or-hr-call',
            stage: 'Recruiter or HR call',
            kinds: ['recruiter'],
            note: 'The first contact. Ask what each interview will be about, and who will lead it.',
          },
          {
            id: 'homework',
            stage: 'Homework',
            kinds: ['coding'],
            note: 'A React task to do at home, before the technical interviews. We know this from one candidate.',
          },
          {
            id: 'javascript-and-react-questions',
            stage: 'JavaScript and React questions',
            kinds: ['coding'],
            note: 'You explain basics of JavaScript, React, CSS and HTML aloud, and the interviewer asks about your answers.',
            picks: ['/javascript/trivia/js-closures', '/javascript/trivia/js-prototype-vs-proto'],
          },
          {
            id: 'coding-interview',
            stage: 'Coding interview',
            kinds: ['coding'],
            note: 'You write something small in JavaScript or React, or you finish code that is given.',
            picks: ['/javascript/coding/js-debounce', '/react/coding/react-counter'],
          },
          {
            id: 'problem-solving',
            stage: 'Problem solving',
            kinds: ['coding'],
            note: 'A task on arrays or text.',
            picks: ['/javascript/coding/js-flatten-once', '/javascript/coding/js-valid-parentheses'],
          },
          {
            id: 'manager-interview',
            stage: 'Manager interview',
            kinds: ['people', 'design'],
            note: 'A talk about your work, with many behavioural questions and some on system design.',
          },
        ],
      },
      {
        id: 'campus',
        title: 'Campus, internship and first jobs, 2020 to 2026',
        from: 'campus candidates and interns, in 2023 and 2024',
        ask: 'Interviewing for an internship or a first job?',
        students: true,
        rounds: [
          {
            id: 'online-test',
            stage: 'Online test',
            kinds: ['coding'],
            note: 'Multiple choice on HTML, CSS and JavaScript, coding tasks, and one task in the DOM.',
          },
          {
            id: 'first-technical-interview',
            stage: 'First technical interview',
            kinds: ['coding', 'people'],
            note: 'Your internship or project first, then JavaScript, small coding tasks and some frontend work.',
          },
          {
            id: 'second-technical-interview',
            stage: 'Second technical interview',
            kinds: ['coding'],
            note: 'Quick questions on React, CSS and JavaScript, then a change in React code that already exists.',
            picks: ['/react/coding/react-finish-the-piano-guide', '/javascript/trivia/js-polyfill-vs-transpiler'],
          },
          {
            id: 'manager-or-hr-interview',
            stage: 'Manager or HR interview',
            kinds: ['people', 'coding'],
            note: 'The company, your internship and other offers, sometimes with easy frontend questions.',
          },
        ],
      },
      {
        id: 'company-description',
        title: 'What Zscaler says, and what three senior candidates saw in 2026',
        from: 'the company pages of Zscaler, for all jobs',
        ask: 'Interviewing for another job at Zscaler?',
        rounds: [
          {
            id: 'application-and-recruiter-call',
            stage: 'Application and recruiter call',
            kinds: ['recruiter'],
            note: 'A recruiter talks with you first. Ask about pay, the place of work and the subject of each interview.',
          },
          {
            id: 'interviews-with-several-people',
            stage: 'Interviews with several people',
            kinds: ['coding', 'people'],
            note: 'Knowledge for the job, general cognitive ability, and fit with the way of working.',
            picks: ['/javascript/trivia/js-closures', '/react/trivia/react-hooks-youve-used'],
          },
          {
            id: 'interviews-on-cognitive-ability-or-values',
            stage: 'Interviews on cognitive ability or values',
            kinds: ['people'],
            note: 'Named by senior candidates outside frontend. Ask your recruiter if you will have one.',
          },
          {
            id: 'decision',
            stage: 'Decision',
            kinds: ['outcome'],
            note: 'You should hear from the recruiter also when it is a no. Go on with other applications until you have the offer.',
          },
        ],
      },
    ],
  },
};
