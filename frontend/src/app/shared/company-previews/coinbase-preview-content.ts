import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Coinbase frontend interview guide. The reported questions live with the process table
 * (company-interview-processes.ts), and the prompts here are the answer guides of its eighteen locked rows, one guide per
 * row, in the order the rows appear. The guide names no source (`sourceDisplay: 'year'`): rows and rounds show the
 * years their accounts give, and the method note says how the questions were collected. The research record is
 * docs/references/coinbase-questions-and-process-2026-12.md; the text was drafted in coinbase-page-text-2026-12.md and
 * coinbase-answer-guides-2026-12.md. Open sections (decoders, lenses, FAQ, free practice, plan focus up to its colon)
 * name a locked row by its topic only and never link its practice task. Nothing here is a leaked, confirmed or official
 * Coinbase question.
 */
export const COINBASE_PREVIEW_TITLE = 'Coinbase Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const COINBASE_PREVIEW_H1 = 'Coinbase Frontend Interview Questions';
export const COINBASE_PREVIEW_DESCRIPTION =
  'Coinbase frontend interview: the four-level CodeSignal React test, the cognitive and culture tests, the virtual onsite and {#questions} reported questions.';
export const COINBASE_PREVIEW_CANONICAL_PATH = '/companies/coinbase/preview';
export const COINBASE_PREVIEW_TRUST_NOTE =
  'Each row comes from a candidate describing their own Coinbase interview, retold in our words and nothing added. Coinbase has confirmed none of it, none of it is leaked, and FrontendAtlas wrote every answer guide. Most accounts describe a single round, so read a row as one candidate\'s round in one year, not a script.';

export const COINBASE_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'coinbase',
  label: 'Coinbase',
  title: COINBASE_PREVIEW_TITLE,
  h1: COINBASE_PREVIEW_H1,
  description: COINBASE_PREVIEW_DESCRIPTION,
  canonicalPath: COINBASE_PREVIEW_CANONICAL_PATH,
  trustNote: COINBASE_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Coinbase frontend prep guide',
    subtitle:
      'Frontend accounts from 2024 to 2026 describe a recruiter call, a cognitive test and a culture questionnaire, a CodeSignal test in which one React app is extended level by level, four times, and a virtual onsite of one-hour rounds. Fourteen accounts describe the four-level format, in the test or in a live screen; the app changes, the format does not. Of the {questions} reported questions under the table, two React knowledge questions and one row that gives only a topic are open to everyone.',
    caveat:
      'Most rows come from short posts, each about one round, and no account from 2025 or 2026 walks through a whole onsite from start to end; the newest onsite that names its questions is from 2026. Older posts, from 2023 and 2024, look like translations of earlier accounts and back rows up without adding any, and the levels candidates give (L2, IC4, IC5, E5, Staff) do not map to one system.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2022–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'Finish all four levels first, then the live-data screens, then the onsite',
    paragraphs: [
      'Most Coinbase frontend accounts of the coding test describe the same format: a React app in CodeSignal that grows over four levels, where the next level opens only after the current one passes and automatic browser tests do the grading. The app changes from candidate to candidate (tasks, books, blog posts, food orders, an inventory table, counters, a search feature), but the climb is the same: local data first, then a form, then an API, then one last feature that depends on the app. A senior candidate who was rejected in 2026 ran out of time and wrote that finishing everything seems to be what counts. Practise it against a clock until the API level feels routine.',
      "Next, get comfortable with screens fed by live data. The task reported most often across live coding screens is an order book, from a mid-level phone screen in 2025 to a round in 2026; a 2025 senior screen asked for buys and sells in two columns. Coinbase's own 2021 engineering post says most candidates who fail its loop fail in pair programming, that problems are designed to fill more than the time, and that it gives credit for the route to a solution, not only the solution.",
      "For the onsite, expect up to four one-hour rounds on video, each with a focus that Coinbase says it shares in advance. Candidates from 2024 to 2026 report a React component built live, most often a dropdown; a debugging or TypeScript round; utilities such as throttle and flatten; frontend system design for a price chart or from a screenshot; and a manager conversation about past work. Read Coinbase's cultural tenets before the recruiter call: a 2025 candidate advises it, and Coinbase says its recruiters ask about them.",
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Many short accounts, one round each: how far the Coinbase evidence goes',
    paragraphs: [
      "Behind the rows and the table are {reports} public reports. Most are short first-person posts from 2025 and 2026 on a discussion forum, each about one round: a recruiter call, the tests, a coding test, a screen or part of an onsite. A 2024 interview-experience page describes a whole loop for an early-career frontend role, a 2025 thread and its comments describe onsite rounds, and a 2022 comment describes a first-round build. We also read a candidate's own notes from 2021 on an order book screen, and sixteen older posts, from late 2023 to mid 2024, that look like translated retellings; they support rows but are not counted among the reports.",
      'Coinbase describes its own process in {official} pages read for this guide: six stages over about 60 days, a recruiter call that shares the level and pay of the role, an assessment of about 30 minutes on cognitive ability and culture alignment, CodeSignal for engineering candidates, and up to four individual interviews over video, each with a focus shared beforehand. Its applicant privacy notice says Coinbase may use AI in recruiting and in assessments but makes no hiring decision without a person; none of these pages tells candidates whether they may use AI tools themselves. Three things only your recruiter can settle: the focus of each onsite round, the time limit of your CodeSignal test, and whether an earlier CodeSignal score carries over.',
    ],
  },
  roundSpotlights: [
    {
      id: 'codesignal-frontend-test',
      kicker: 'Round decoder',
      title: 'Coinbase CodeSignal frontend assessment: one React app in four levels',
      lede: [
        'Coinbase asks engineering candidates to take a CodeSignal test, and frontend candidates from 2024 to 2026 describe the same format: one React app built over four levels, each level opening only when the one before it passes.',
        'Fourteen accounts describe it, most of them the test itself and a few a live screen in the same format. The app changes between candidates; the climb from local data to a form, an API and a final feature does not.',
      ],
      facts: [
        {
          label: 'Format',
          value: 'Starter HTML and CSS are provided, and candidates used React, with TypeScript allowed. Automatic browser tests check each level, and one candidate wrote that the test is scored out of 800 or 1000 points.',
        },
        {
          label: 'The four levels',
          value: 'Render data from a local file; add items with a form; load the data from an API; then a last feature that differs from app to app. The rows below give each app; their details sit behind the lock.',
        },
        {
          label: 'The apps reported',
          value: 'A task list, a book catalogue, a blog, food orders, an inventory table, a list with counters and a search feature, from 2024 to 2026.',
        },
        {
          label: 'What decides it',
          value: 'Finishing. Two candidates name the API level as the hardest, and the one who wrote that completion is key had run out of time.',
        },
        {
          label: 'Time',
          value: 'None of the 2025 or 2026 accounts gives a limit; older posts say 90 minutes. Ask your recruiter.',
        },
        {
          label: 'Instead of React',
          value: 'One 2025 candidate at IC4 got an algorithm problem in this slot.',
        },
        {
          label: 'Where this comes from',
          value: "Fourteen first-person posts from 2024 to 2026 about this format, Coinbase's 2024 hiring post for the CodeSignal stage, and older posts for the time limit.",
        },
      ],
      practiceLink: { label: 'Read the four-level answer guide', fragment: 'four-level-app-pacing' },
      processLink: { label: 'See the CodeSignal test in the reported process', fragment: 'coinbase-interview-process-1-stage-codesignal-frontend-test' },
    },
    {
      id: 'assessments',
      kicker: 'Round decoder',
      title: 'Coinbase cognitive and personality tests: what the assessment holds',
      lede: [
        'Coinbase describes a vendor assessment of about 30 minutes that measures cognitive ability and culture alignment, as one of the six stages of its general hiring process.',
        'Frontend candidates describe two parts: a timed test of about 50 short reasoning questions, and an untimed questionnaire of statements to agree or disagree with.',
      ],
      facts: [
        {
          label: 'Cognitive part',
          value: 'About 50 questions in 15 minutes, in 2025 accounts: patterns, basic arithmetic and reading. One candidate wrote that a correct answer scores one point and a wrong one none; another advised guessing and moving on. One 2026 candidate called it a CCAT; Coinbase does not name the vendor.',
        },
        {
          label: 'Culture part',
          value: 'Around 50 statements answered on a scale from strongly disagree to strongly agree. Two candidates found no real time limit, and one noticed the same questions coming back in different words to test consistency.',
        },
        {
          label: 'When it comes',
          value: 'In one 2025 loop the tests came before the recruiter call; in a 2026 screen they came first, followed by a React coding test.',
        },
        {
          label: 'How to prepare',
          value: "Read Coinbase's cultural tenets, as a 2025 candidate advises (its culture page lists ten); answer the questionnaire as yourself and consistently. Coinbase publishes no questions, and this guide gives none.",
        },
        {
          label: 'Where this comes from',
          value: "Coinbase's 2024 hiring post, and posts by candidates who took the tests in 2025 and 2026.",
        },
      ],
      processLink: { label: 'See the assessments in the reported process', fragment: 'coinbase-interview-process-1-stage-assessments' },
    },
    {
      id: 'virtual-onsite',
      kicker: 'Round decoder',
      title: 'The Coinbase virtual onsite: debugging, React and frontend system design',
      lede: [
        'Coinbase holds up to four one-to-one interviews on Google Meet, each with its own focus, and says it shares that focus with you in advance.',
        'Across 2024 to 2026, candidates report a React component built live, a debugging or TypeScript round, coding utilities, frontend system design and a manager conversation; no single account has all of them.',
      ],
      facts: [
        {
          label: 'Length',
          value: 'Rounds of an hour with about 50 minutes of coding, in a 2025 thread; one 2025 loop had five rounds from the phone screen to the manager.',
        },
        {
          label: 'React and debugging',
          value: 'A dropdown or similar component, built live, from 2024 to 2026; a debugging round on a small project; a 2026 round on a typed string check.',
        },
        {
          label: 'Utilities and knowledge',
          value: 'A throttle, a flatten without the built-in, the difference between two React hooks, and rendering long lists, in one 2025 onsite.',
        },
        {
          label: 'System design',
          value: 'Frontend-only: a price chart that stays responsive (2025), and a design from a screenshot (2025). One older candidate stressed that it was about the client, not server databases.',
        },
        {
          label: 'Manager round',
          value: 'Past projects in depth, the hardest one, performance work you did, and what you want next. A 2026 candidate was pressed hard on the technical detail of a feature they built.',
        },
        {
          label: 'The decision',
          value: 'Coinbase says the panel meets, the hiring manager or an executive decides, and its CEO or COO reviews every offer.',
        },
        {
          label: 'Where this comes from',
          value: "Candidates' own posts from 2025 and 2026, a 2025 thread and a 2024 interview-experience page about the rounds, and Coinbase's 2024 hiring post.",
        },
      ],
      practiceLink: { label: 'Shape your stories with the STAR stories guide', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the virtual onsite in the reported process', fragment: 'coinbase-interview-process-1-stage-virtual-onsite' },
      drill: {
        note: "The questions come from recruiter calls, manager rounds and one onsite that frontend candidates described in 2025 and 2026. In the conversations listed with the reported questions, each one also carries a check tied to Coinbase's cultural tenets, which its recruiters ask about.",
        questions: [
          { id: 'why-coinbase', text: 'Why do you want to work at Coinbase, and what do you know about crypto?', source: 'Recruiter call, 2025', kind: 'view' },
          { id: 'feature-you-are-proud-of', text: 'What is a recent product or feature you built that you are proud of, and how long did it take?', source: 'Recruiter call, 2025' },
          { id: 'technical-deep-dive', text: 'Walk me through a feature you built and the performance improvements you made.', source: 'Manager round, 2026' },
          { id: 'conflict-at-work', text: 'How have you handled conflict in a previous team?', source: 'Recruiter call, 2025' },
          { id: 'testing-and-priorities', text: 'How would you test a feature, which metrics would you use, and how do you prioritise?', source: 'Recruiter call, 2025', kind: 'approach' },
          { id: 'hardest-project-and-next-role', text: 'What was your most challenging project, and what do you expect from your next role?', source: 'Manager round, 2025' },
          { id: 'difficult-feedback', text: 'Tell me about a time you received difficult feedback and what you did with it.', source: 'Onsite, 2025' },
        ],
        checks: [
          'It names something I owned from start to finish and a result I can put a number on.',
          'An engineer who builds trading or wallet screens would have a technical question to ask about it.',
        ],
        viewChecks: [
          "It connects to Coinbase's mission or a product I have used, not to something any company could hear.",
          'It fits in about a minute when spoken.',
        ],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'Which Coinbase loop matches yours: mid-level, senior or Staff',
    intro:
      "Candidates name their level in their own terms, and Coinbase's levels behind them are not public. Grouped by what they wrote, the accounts fall into three loops.",
    items: [
      {
        title: 'Mid-level engineers (L2, IC4, SDE 2, "mid-level")',
        description:
          'The broadest set of accounts. A 2025 phone screen asked for an order book; CodeSignal tests in 2025 and 2026 asked for a book catalogue; one IC4 candidate got an algorithm problem, a nested-list iterator, instead of React. A 2025 SDE 2 onsite covered a throttle, a flatten, a price chart design and two React knowledge questions; a 2026 L2 onsite had a typed string check, a behavioural round and a dropdown. Recruiter calls asked why Coinbase, about crypto, and about a conflict or a problem you solved.',
        practiceFocus:
          'The four-level test against a clock, small utilities written from scratch, one frontend design talked through end to end, and a dropdown built live.',
      },
      {
        title: 'Senior engineers (IC5, E5, "senior")',
        description:
          'Most CodeSignal accounts: task lists, blogs with likes, counters, food orders and a book catalogue that an E5 candidate did not pass. Senior screens asked for buy and sell columns, an image carousel, and a four-step food-order app. Senior candidates also describe the cognitive test of about 50 questions in 15 minutes and the culture questionnaire.',
        practiceFocus:
          'Finishing all four levels with the API level done properly, lists that change while you look at them, and the edge cases of a carousel.',
      },
      {
        title: 'Staff engineers',
        description:
          'One account, from 2026: a CodeSignal test in four parts on an inventory table, the most involved of the reported apps. The frontend postings open in December 2026 are Staff roles in trading products, remote in the US or Canada. Ask your recruiter what the rest of a Staff loop holds; no account describes it.',
        practiceFocus: 'The four-level format at its hardest, and frontend system design for data that moves.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the locked Coinbase questions',
    intro:
      'Each of the eighteen locked rows comes with an answer guide by FrontendAtlas; Coinbase wrote none of them. Each guide says what the round is testing, what to settle before you start, and where the practice task stops short of the reported question.',
    itemListName: 'Coinbase frontend interview answer guides',
    items: [
      {
        id: 'four-level-app-pacing',
        title: 'Finish four levels of one React app on the clock: the task list with inline editing',
        statement:
          'In the CodeSignal frontend test, one React app grows over four levels. In the task-list version you show a static list of tasks, add tasks with a form, load them from an API, and finally edit a row inline. The next level opens only when the current one passes.',
        whatThisMeasures:
          'Whether you can pace a timed build so all four levels pass, structure the first level so the later ones do not force a rewrite, and keep moving when a check fails.',
        clarifyFirst: [
          'You see one level at a time, so write level 1 as if its data will later come from an API and change.',
          'Check what the starter gives you: HTML and CSS, a mock API, types, a test runner you can run yourself.',
          'Find out whether the checks read text, roles or test ids, and keep those names exactly as given.',
        ],
        strongAnswer: [
          'Put the data in one state from level 1, even when it is a static import, and render from it; level 3 then only changes where the data comes from.',
          'Write the form at level 2 with its own small state, validate on submit, and add a task with an id the API will not reuse.',
          'At level 3, load in an effect with loading and error states; when the API returns ids first and details from another call, fetch the details and merge them before rendering, as the chained-calls guide describes.',
          'For inline editing at level 4, store which id is being edited and a draft value; Enter or blur saves, Escape cancels, and the row returns to text.',
          'Run the checks after every level, not at the end. If a check fails and the cause is not clear within a few minutes, move on and come back; candidates report that finishing all levels matters more than polish.',
          'Leave styling to the end unless a check reads it.',
        ],
        commonMiss:
          'Spending the first half of the time on a polished level 1 and component structure, then running out of time at the API level, which two reports name as the hardest part.',
        resourceLabel: 'Build a live task list over a mock API (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-live-task-list',
      },
      {
        id: 'book-catalogue-groups-and-sorts',
        title: 'Group a book catalogue by author and sort it without losing new books',
        statement:
          'A four-level app shows books from a JSON file grouped by author, adds books through a form, loads them from an API, and sorts the list by title, author or publication year.',
        whatThisMeasures:
          'Whether you keep one flat list of books and derive the groups and the order from it, write comparators for text and numbers, and validate a form whose result has to land in the right group at once.',
        clarifyFirst: [
          'Group by the whole author name, by surname, or by the first letter of the surname? One older account grouped by initial and sorted inside each group.',
          'Does the chosen sort apply inside each group, or does it replace the grouping?',
          'What makes a year valid: four digits, not in the future, a number at all?',
          'Is the author one string, or a first and last name in separate fields?',
        ],
        strongAnswer: [
          'Hold the books as one array in state. Build the groups in a memo: a `Map` from group key to books, then sort the keys and the books inside each group.',
          'Write one comparator per field: `a.title.localeCompare(b.title)` for text, `a.year - b.year` for years, and a second key such as the title to settle ties so equal values keep a steady order.',
          'Sort a copy (`[...books].sort(...)` or `toSorted`), never the array held in state.',
          'Validate the form on submit, give the new book an id, and append it to the flat list; because groups and order are derived, it appears in the right place without extra code.',
          'At the API level only the source changes: load into the same flat list, with loading and error states, and keep any books the user added if the agreed rule says so.',
          'Show the active sort with a pressed or selected state on its control, so a check or a screen reader can read it.',
        ],
        commonMiss:
          'Storing the grouped object itself as state, so every added book or change of sort means rebuilding groups by hand, and sorting with `.sort()` on the state array, which mutates it and can leave the screen unchanged.',
        resourceLabel: 'Build a validated form that adds rows to a sortable table (Premium; grouping and an API are the parts to add)',
        resourcePath: '/react/coding/react-form-and-table',
      },
      {
        id: 'blog-likes-missing-field',
        title: 'Add likes and dislikes to blog posts whose data has no likes field',
        statement:
          'A four-level app renders blog posts from a JSON file, lets the user write a new post, loads the posts from an API, and finally adds like and dislike buttons to every post.',
        whatThisMeasures:
          'Whether you normalise data at the point it enters the app, update one item in a list without touching the others, and keep typing from eating the clock if you write TypeScript.',
        clarifyFirst: [
          'Are likes and dislikes counters anyone can press repeatedly, or a choice per user that can be undone?',
          'Do the starting posts, the API posts and the new posts all have the same shape? One older account found no likes field in the data.',
          'Must the counts survive a reload or a new fetch?',
        ],
        strongAnswer: [
          'Write one `normalisePost` function that fills missing fields with defaults (`likes: 0`, `dislikes: 0`) and run every post through it: the JSON at level 1, the API response at level 3 and the form result at level 2.',
          'Update counts by id with `map`, returning a new object for the clicked post only, and use a functional state update so fast clicks are not lost.',
          "If a like and a dislike exclude each other, store the user's choice per post and derive the counts from it, so a second click undoes the first.",
          'Give each new post an id from the helper the starter offers, or `crypto.randomUUID()`.',
          "In TypeScript, type the post once and the handlers with React's event types (`React.ChangeEvent<HTMLTextAreaElement>`); if a type fight takes more than a few minutes, loosen that one type so the code compiles and move on, since the checks read the page, not the types.",
        ],
        commonMiss:
          'Adding one to `post.likes` when the field does not exist, so the count shows `NaN`, or giving new posts a likes field while the loaded ones have none.',
        resourceLabel: 'Build a like button with a counter that never goes below zero (Premium; the list of posts and the missing field are yours to add)',
        resourcePath: '/react/coding/react-like-button',
      },
      {
        id: 'chained-calls-and-merge',
        title: 'Load orders, a menu and availability from separate APIs and merge them',
        statement:
          'A four-level app shows food orders as cards, then adds a form for a new order. At the next level the orders, the menu and the availability each come from their own API, and the page may show only the items that are available. One report adds a to-go option at the last level.',
        whatThisMeasures:
          'Whether you can tell which calls depend on each other, run them in the right order, merge the results in one tested function outside the UI, and keep loading and error handling correct across several requests.',
        clarifyFirst: [
          'Which call needs the result of another? An order may carry item ids that only the menu can turn into names and prices.',
          'What does "available" mean when an item is missing from the availability response: hidden, or shown as unavailable?',
          'If one of the three calls fails, should the page show nothing, the orders without details, or an error with a retry?',
        ],
        strongAnswer: [
          'Write the merge as a pure function first: take orders, menu and availability, build maps by id, and return cards with names, prices and only the available items. It can be tested without React.',
          'Await a call before another only when the second needs its result; start calls that do not depend on each other together with `Promise.all`.',
          'Keep one status for the whole load (loading, ready, failed), and ignore results that arrive after the component has unmounted or the request has been replaced.',
          'Use `for...of` with `await` when calls must run in order; an `async` callback passed to `forEach` is not awaited.',
          'Add the to-go option as a field on the order: a checkbox in the form, a default for old orders, and a label on the card, with the merge function passing it through.',
        ],
        commonMiss:
          'Merging inside the JSX with nested `find` calls and awaiting inside `forEach`, so cards render before the details arrive and the time runs out while you debug the order of requests.',
        resourceLabel: 'Load a list with loading, error and empty states (free; one request, so the chaining and merge are the next step)',
        resourcePath: '/react/coding/react-fetch-list-states',
      },
      {
        id: 'inventory-crud-and-join',
        title: 'Turn a static inventory table into one that creates, updates, deletes and joins',
        statement:
          'Show hard-coded inventory data in a table. Then load the same data over HTTP, add create, update and delete, and at the last level join data from more than one response and sort and filter by several fields.',
        whatThisMeasures:
          'Whether you keep the data layer apart from the table from the first level, so that fetching, changing and joining stay in plain functions and the table only renders what it is given.',
        clarifyFirst: [
          'Do changes go to the server, or only to local state? If to the server, which ids does it return for a new item?',
          'What is the join key between the responses, and what should a row show when the other side has no match?',
          'Which fields can be sorted and filtered, and do sort and filter combine?',
        ],
        strongAnswer: [
          'Keep the rows in a reducer with actions for loaded, created, updated and deleted, and give new rows a temporary id until the server returns the real one.',
          'Do the join in a selector: build a map from the second response by key, then map over the rows once. That stays linear instead of searching one array inside another.',
          'Derive the visible rows from the joined list, the filter values and the sort key in one memo; keep the sort stable so equal values do not swap on every change.',
          'Edit in a form or inline with a draft, and confirm a delete; show which row is saving and roll back if the server refuses.',
          "Keep the table component unaware of where the data came from: it receives rows and callbacks. One candidate's own tip was exactly this: the last level is much easier when fetching and transforming stay out of the UI.",
        ],
        commonMiss:
          'Fetching and joining inside the table component and mutating the fetched array on edit, so the last level means rewriting the whole component under time pressure.',
        resourceLabel: 'Build a files table with filter, sort and select all across pages (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-files-table-select-all',
      },
      {
        id: 'counters-that-survive-sorting',
        title: 'Keep a counter on every entry, then sort the list without mixing the counts up',
        statement:
          'A four-level app renders entries from a JSON file, adds a counter to each entry, sorts the results, and finally loads the entries from a real API.',
        whatThisMeasures:
          'Where per-item state lives, whether it is tied to identity or to position, and how it survives sorting and a change of data source.',
        clarifyFirst: [
          'Can the list be sorted by the counter itself, and in which direction?',
          'When the API replaces the local file, should counts carry over for entries that still exist?',
          'Can a counter go below zero, and is there a reset?',
        ],
        strongAnswer: [
          'Keep counts in an object keyed by entry id (`{ [id]: count }`), or as a field on each entry, never in an array indexed by position.',
          'Derive the sorted view from the entries and the counts in a memo; a sort by count reads from the same object.',
          'Increment with a functional update (`setCounts(c => ({ ...c, [id]: (c[id] ?? 0) + 1 }))`) so rapid clicks all count.',
          'When the API data arrives, keep the counts whose ids are still present and drop the rest, and show loading and error states while it loads.',
          "Key each rendered row by id, so React keeps each row's state with its entry when the order changes.",
        ],
        commonMiss:
          'Counters stored by index, so after a sort the counts stay in place while the entries move, and every number now belongs to a different entry.',
        resourceLabel: 'Build counter buttons kept in state arrays (Premium; the list, the sort and the API are the parts to add)',
        resourcePath: '/react/coding/react-dynamic-counter-buttons',
      },
      {
        id: 'order-book-flashing-rows',
        title: 'Build an order book that takes new orders and flashes the row that changed',
        statement:
          'Show buy and sell orders in one table, sells above and buys below, let the user add an order with a form or a button, and highlight the row that changed for a moment. Then talk through what happens at thousands of orders.',
        whatThisMeasures:
          'Whether the table is derived from one list of orders, whether each row keeps its identity when the order list re-sorts, and whether a short-lived highlight is owned and cleaned up by the row it belongs to.',
        clarifyFirst: [
          'Does a new order at an existing price add to that level, or appear as its own row?',
          'How long should a row stay highlighted, and what should happen if it changes again before the highlight ends?',
          'Should orders also arrive on their own, from a feed, or only from the form?',
          'Which validation does the form need: positive price and size, a side, a cap on decimals?',
        ],
        strongAnswer: [
          'Keep the orders in one array of objects with an id, a side, a price and a size; derive the sells (highest price at the top, falling to the spread) and the buys (highest first) with a sort in a memo, never by sorting state in place.',
          'Key every row by order id or by price level, never by index, so an insert above a row does not move its highlight onto a neighbour.',
          'Mark a change with a timestamp or a counter on the order, and let the row start its own timeout in an effect that clears the previous one and clears again on unmount; the CSS animation does the fading.',
          'Validate the form before it touches state: price and size as numbers greater than zero, the side required, and each error shown beside its own field.',
          'For the follow-ups: wrap rows in `React.memo` so an add re-renders one row and the new order, not the table; batch feed messages per animation frame; aggregate by price level; and switch to a virtualised list only when the book is deep enough that scrolling it is a real need.',
          'Close with production readiness: number formatting with fixed decimals, prices as integers or strings rather than floats, an empty state, and a header row that stays visible.',
        ],
        commonMiss:
          'Keying rows by index and storing the highlight in the parent, so one new order shifts every flash by a row and the timers pile up instead of resetting.',
        resourceLabel: 'Build an order book with a form and flashing rows (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-order-book-flash-and-stream',
      },
      {
        id: 'streaming-buys-and-sells-columns',
        title: 'Move entries between a buys column and a sells column while the stream keeps running',
        statement:
          'A stream keeps sending buys and sells. Show them in two columns, and give each entry a button that moves it to the other column, in both directions.',
        whatThisMeasures:
          'Whether you can let user actions and a live stream change the same lists without one undoing the other: stable identity, a single place where an entry\'s column is decided, and cleanup of the stream.',
        clarifyFirst: [
          'Does a moved entry change its type, or does it only change the column it is shown in?',
          'Can the stream later send an update for an entry the user has already moved? Who wins?',
          'Do new entries go to the top or the bottom, and is there a limit on how many a column keeps?',
          'Is the stream a socket, an interval in the starter code, or a callback you subscribe to?',
        ],
        strongAnswer: [
          "Store entries by id in one map and keep each entry's column as a field, or keep a separate set of overrides for the ids the user moved; render each column with a filter over that one source.",
          'Subscribe to the stream in one effect, add or update entries with a functional state update so no message is lost between renders, and unsubscribe in the cleanup.',
          "Make the move a pure function: flip the column of one id. Because the column is stored on the entry, a stream update for the same id keeps the user's choice unless the agreed rule says otherwise.",
          'Cap each column, dropping the oldest entries, so a long session does not grow without bound; say so when the interviewer asks about memory.',
          'Give each button a label that names the action and the entry, and keep focus on something sensible after the entry leaves the column.',
        ],
        commonMiss:
          'Keeping two arrays and splicing an entry out of one into the other, so the next stream message, which still knows the entry as a buy, adds it back to the buys column.',
        resourceLabel: 'Practise moving items between two lists with selection and keyboard support (Premium; the second part of the order book task adds the stream)',
        resourcePath: '/react/coding/react-transfer-list',
      },
      {
        id: 'carousel-that-wraps-around',
        title: 'Build an image carousel that loops from the last image to the first',
        statement:
          'Show one image at a time with Next and Previous buttons. Next on the last image goes to the first, and Previous on the first goes to the last. Autoplay or keyboard navigation are a bonus.',
        whatThisMeasures:
          'Index arithmetic, timer cleanup when autoplay is added, keyboard and screen-reader support, and the edge cases of very short lists.',
        clarifyFirst: [
          'What should happen with one image, or none?',
          'If autoplay is added, does it pause on hover or focus, and does a click restart its timer?',
          'Is a sliding animation expected, or does a plain swap pass?',
        ],
        strongAnswer: [
          'Wrap with `(index + 1) % count` for Next and `(index - 1 + count) % count` for Previous; in JavaScript `-1 % 3` is `-1`, which is why the second form adds `count`.',
          'Hide both buttons, or turn them off, when there is one image, and show an empty state for none.',
          'For autoplay, start one interval in an effect that depends on whether it is playing, clear it in the cleanup, and pause while the pointer or focus is inside; reset the timer after a manual move.',
          'Listen for the left and right arrows on the carousel, not the whole window, and announce the slide ("Image 3 of 5") in a polite live region.',
          'Give each image alt text and load the next one ahead of time so Next does not flash an empty frame.',
        ],
        commonMiss:
          'Using `index - 1` with a modulo and getting `-1`, so Previous on the first image shows nothing, or starting a new interval on every render.',
        resourceLabel: 'Build a carousel that wraps, autoplays and answers the arrow keys (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-looping-image-carousel',
      },
      {
        id: 'dropdown-where-css-is-graded',
        title: 'Build a dropdown in React when the styling is part of the grade',
        statement:
          'Build a dropdown or select component in React: it opens and closes, the user picks an option, it works with the keyboard and screen readers, and its layout and visual finish are judged along with the code. One older loop placed it inside a screenshot of an exchange screen.',
        whatThisMeasures:
          'Component structure and state, the interaction details of a listbox, accessibility, and CSS you can explain: positioning, stacking, overflow and states.',
        clarifyFirst: [
          'Single or multiple selection? Is there a search field inside the list?',
          'Is there a design or screenshot to match, and how close should it be?',
          'Should it be a reusable component with props, or one built for this page?',
        ],
        strongAnswer: [
          'Use a button that controls a list with `aria-expanded` and `aria-controls`, options with `role="option"` and `aria-selected`, and a visible label.',
          'Handle the keyboard: arrows move the active option, Enter or Space selects, Escape closes and returns focus to the button, Tab leaves; close on a click outside.',
          'Keep open, active index and selected value in state, or one reducer; report a change to the parent only when the value really changes.',
          'Position the list relative to the trigger with `position: absolute` inside a `position: relative` wrapper, cap its height and scroll, and set a z-index so it sits over the page.',
          'Style every state: hover, focus visible, selected, disabled; truncate long labels with an ellipsis and a title; match the spacing and font of the design you were given.',
          'Keep the logic and the styles apart so the interviewer can read both quickly.',
        ],
        commonMiss:
          'A `div` with an `onClick` that cannot be reached by keyboard, and styling left for the last minute in a round where candidates report that the CSS was graded.',
        resourceLabel: 'Build a dropdown as a JavaScript class, then port it to React (free; checks for both versions)',
        resourcePath: '/react/coding/react-vanilla-dropdown-port',
      },
      {
        id: 'throttle-from-scratch',
        title: 'Write a throttle from scratch in an onsite coding round',
        statement:
          'Implement a throttle utility without a library: the wrapped function runs at most once in each interval, however often it is called.',
        whatThisMeasures:
          'Closures and timers, care with `this` and arguments, a clear choice about which calls run, and whether you can test timing code without waiting for real time.',
        clarifyFirst: [
          'Should the first call run immediately, and should the last call of a burst run once the interval ends?',
          'Is there a return value the caller expects?',
          'Does the caller need to cancel a pending call, for example on unmount?',
        ],
        strongAnswer: [
          'Start with the smallest correct version: remember when `fn` last ran, compare `Date.now()` (or `performance.now()`) with that moment whenever the wrapper is called, and run only when the interval has passed.',
          'Return a regular `function (...args)` and call `fn.apply(this, args)`, so the throttled method keeps its object when it is used as one.',
          'Add the trailing call as a second step: keep the latest arguments, set at most one timer for the remaining time, and clear the stored arguments when it fires.',
          'Offer `cancel()`, which drops any pending timer and the saved arguments, and say where you would use it: when a component that throttles a handler unmounts.',
          'Test it with fake timers: call ten times, advance the clock, and assert how many runs happened and with which arguments.',
          'Tie it to a real use: price updates or a resize handler, where a steady rate matters more than catching every event.',
        ],
        commonMiss:
          "Starting a new timeout on every call, which delays the function instead of limiting it, or returning an arrow function that loses the caller's `this`.",
        resourceLabel: 'Write a leading-only throttle against tests (Premium; add the trailing call and cancel yourself)',
        resourcePath: '/javascript/coding/js-throttle',
      },
      {
        id: 'flatten-without-flat-and-objects',
        title: 'Flatten a deeply nested array without .flat(), then handle objects mixed in',
        statement:
          'Flatten an array nested to any depth without calling `.flat()`. The follow-up mixes plain objects and arrays in the input.',
        whatThisMeasures:
          'Recursion and its iterative twin, exact type checks, keeping the original order, and asking what a vague follow-up means before coding it.',
        clarifyFirst: [
          'Flatten every level, or up to a depth?',
          'In the follow-up, is an object a value to keep as it is, or should its contents be flattened as well? If so, into its values or into dot-separated keys?',
          'Can the input contain the same array twice, or refer to itself?',
        ],
        strongAnswer: [
          'Recursive version: walk the array, and for each item push it, or the result of flattening it when `Array.isArray(item)` is true.',
          'Iterative version, to avoid the call-stack limit on very deep input: start a stack with the input reversed, pop one item at a time, push an array\'s contents back in reverse, and append everything else to the output, which then stays in the original order.',
          "Detect arrays with `Array.isArray`, not `typeof x === 'object'`, which is also true for `null` and for plain objects.",
          'For objects, write down the rule you agreed and implement it: keep the object as a leaf, take `Object.values` in order, or produce `a.b.c` keys; each is a few lines once the rule is clear.',
          'If self-references are possible, keep a `WeakSet` of arrays and objects already seen and stop when one comes back.',
        ],
        commonMiss:
          'A stack-based version that returns the items in reverse order, or a type check that treats objects as arrays and either crashes or flattens them without being asked.',
        resourceLabel: 'Flatten arrays to a given depth with mixed values (Premium; objects are the follow-up to add)',
        resourcePath: '/javascript/coding/js-flatten-depth',
      },
      {
        id: 'typed-alphanumeric-check',
        title: 'Write a typed check that a string has only letters and digits, and debug one',
        statement:
          "In a round about debugging and TypeScript, write a method that returns whether a string contains only letters and digits. Expect questions on the empty string, special characters and the function's type, and possibly an existing version with a bug to find.",
        whatThisMeasures:
          'TypeScript signatures and narrowing, regular expressions you can explain, edge-case decisions stated out loud, and calm debugging of code you did not write.',
        clarifyFirst: [
          'Is the empty string valid? The answer decides between `+` and `*` in the pattern.',
          'Letters in English only, or any language? `é` and `ş` are letters too.',
          'Is the input always a string, or can it be `null`, a number or anything else?',
        ],
        strongAnswer: [
          "Start with the signature: `function isAlphanumeric(value: string): boolean`; if the input can be anything, take `unknown` and check `typeof value === 'string'` first, or write it as a type guard.",
          'For ASCII: `/^[A-Za-z0-9]+$/.test(value)`. The anchors matter; without them `abc!` passes because part of it matches.',
          'For any language: `/^[\\p{L}\\p{N}]+$/u`, and say that the `u` flag is required for `\\p{...}`.',
          "Offer the loop as well: check each character's code against the ranges 48–57, 65–90 and 97–122. It is easy to read and has no regex surprises.",
          'When debugging an existing version, look for the usual suspects: `\\w`, which also allows `_`; a missing anchor; and a regex with the `g` flag reused across calls, whose `lastIndex` makes every second call fail.',
        ],
        commonMiss: 'Using `\\w` and calling it alphanumeric, so `a_b` passes, or leaving the empty string to chance.',
        resourceLabel: 'Validate a username against rules and edge cases (free; different rules, the same habits)',
        resourcePath: '/javascript/coding/js-validate-username',
      },
      {
        id: 'failing-tests-debugging-round',
        title: "Make a small project's failing tests pass, including the Promise in a loop",
        statement:
          'You get a small project with a set of failing unit tests and an hour. Fix the code, not the tests, until as many as possible pass. Older reports say the last case involves a Promise used inside a loop.',
        whatThisMeasures:
          'How you read unfamiliar code, how you use the tests as the specification, whether you narrate your reasoning, and whether you know the async traps that tests catch.',
        clarifyFirst: [
          'Can you run single tests, add logs, and use the debugger in this environment?',
          'Are the tests independent, or does a later one depend on an earlier fix?',
          'Is it fine to leave a test and come back to it?',
        ],
        strongAnswer: [
          'Run the whole suite first and read the names of the failing tests; they tell you what the code is meant to do. Then read one test before the code it exercises.',
          'Fix one test at a time, run the suite after each fix, and keep changes small so a new failure has an obvious cause.',
          "Say what you expect before you run something. Coinbase's 2021 engineering guide says it credits how you reached a result as well as the result.",
          'For a Promise in a loop: `forEach` with an `async` callback does not wait; use `for...of` with `await` for order, or `Promise.all` over a mapped array when the work can run together, and return or await that Promise so the test sees the result.',
          'Watch for the other async classics: a function that forgets to return its Promise, and an assertion that runs before the work finished.',
          'If one test resists, move on and come back; one report counts about 22 tests in the hour, so no single test deserves ten minutes.',
        ],
        commonMiss: 'Changing a test so it passes, or rewriting a module instead of finding the one wrong line.',
        resourceLabel: 'Fix failing tests, a slow path and messy code in a notes app (Premium; checks and a reference solution)',
        resourcePath: '/javascript/debug/js-debug-notes-app-repo',
      },
      {
        id: 'responsive-crypto-price-chart',
        title: 'Design a crypto price chart that stays responsive under fast updates',
        statement:
          'Design the frontend of a price chart for a fast-moving market: live updates, several time ranges, hover details. The discussion reported covers debouncing, memoization, and canvas against SVG.',
        whatThisMeasures:
          'Whether you separate the data rate from the drawing rate, pick a rendering technology for a reason, keep memory bounded, and still make the chart usable for keyboard and screen-reader users.',
        clarifyFirst: [
          'What is the peak update rate, and how many points can one range hold?',
          'Line, candles or both? Zoom and pan, or fixed ranges?',
          'How many charts can be on one screen at once?',
        ],
        strongAnswer: [
          'Receive updates outside React into a buffer, and draw once per animation frame, so a burst of ticks becomes one redraw.',
          'Downsample to the screen: keep the minimum and maximum per pixel column, or build candles, so a year of data costs as much to draw as a day.',
          'Draw the series on canvas, where thousands of points are cheap, and keep axes, labels and the hover tooltip in SVG or HTML, where text and accessibility are easy; layer them.',
          'Memoize scales and computed series by range and size; debounce resize and the end of a zoom; throttle the crosshair to the frame.',
          'Keep a window of points per range and drop the rest; fill gaps after a reconnect from a history request.',
          'Give the chart a text summary (last price, change, range) and a table view for screen readers.',
        ],
        commonMiss:
          'An SVG element per point re-rendered by React on every tick, which looks fine in a demo and freezes the page when the market moves.',
        resourceLabel: 'Design live chart rendering for high-frequency updates (Premium)',
        resourcePath: '/system-design/live-chart-high-frequency-updates',
      },
      {
        id: 'design-from-a-screenshot',
        title: 'From a UI screenshot, design the component tree, the data flow and the API contract',
        statement:
          'You are shown a screenshot of a product screen and asked how you would build its frontend: the component tree, where each piece of state lives, how data moves, and what the API between the client and the server looks like.',
        whatThisMeasures:
          'Frontend system design rather than backend design: component boundaries, server state against local state, the shape of requests and responses, folder structure, and loading and error behaviour.',
        clarifyFirst: [
          'Which parts of the screen are in scope, and which can you treat as given?',
          'Is anything live, such as prices or notifications, or is it all request and response?',
          'Who uses it, on what devices, and is there a deep link to any state?',
        ],
        strongAnswer: [
          'Walk the screenshot from top to bottom, name each region, and draw the tree: page, layout, sections, reusable pieces.',
          'Sort the state: what comes from the server (cache it, with a key per request), what belongs in the URL (filters, the selected item), what is local (open panels, form drafts).',
          'Write the contract: endpoints, request parameters, response fields with types, pagination, error shapes and ids. Say which fields the UI needs and which it does not.',
          'Describe loading, empty and error states for each region, and what happens to the rest of the page when one request fails.',
          'Mention folder structure and where API calls live, so components stay free of fetching details.',
        ],
        commonMiss: 'Drawing databases and services, when the interviewer wanted the frontend: components, state and the API contract.',
        resourceLabel: "Design a UI's components and state from a mock (Premium)",
        resourcePath: '/system-design/ui-component-state-from-mock',
      },
      {
        id: 'exchange-screen-from-a-mock',
        title: 'Rebuild part of a Coinbase screen from a mock, one step at a time',
        statement:
          'Rebuild part of a real product screen from a mock-up, an animated mock or the live site, with code you would ship. One report had 30 minutes; another had the interviewer add requirements in order: behaviour first, then layout, then animation.',
        whatThisMeasures:
          'Reading a design fast, choosing what to build first, writing code that is ready for review, and taking new requirements without restarting.',
        clarifyFirst: [
          'What must work by the end, and what is decoration?',
          'Is there an API, or do you start with fake data?',
          'Which browsers or screen sizes count?',
        ],
        strongAnswer: [
          'Spend the first minutes listing what the mock shows and what moves; agree on the order with the interviewer.',
          'Build the behaviour with fake data and real types first, then the layout with flexbox or grid, then the animation with CSS transitions.',
          'Keep code production-ready as you go: named components, no dead code, loading and empty states, semantic markup.',
          'When a new step arrives, extend the component instead of rewriting it; say what you would change if you had more time.',
          'Close with performance: what re-renders when data changes, and how you would keep it smooth.',
          'The linked task works from a written spec, not an image. To practise the reported version, take a screenshot of one panel of an app you use and rebuild it in 30 minutes, behaviour first.',
        ],
        commonMiss: 'Chasing pixel-perfect styling first and having no working behaviour when the time runs out.',
        resourceLabel: 'Build an event log from a written design spec (Premium; checks read layout and styles)',
        resourcePath: '/react/coding/react-event-log-design-spec',
      },
      {
        id: 'nested-list-iterator',
        title: 'Write an iterator over a nested list of integers with hasNext and next',
        statement:
          'Given a list whose items are integers or lists of the same kind, nested to any depth, write a class with `hasNext()` and `next()` that returns the integers in order. Follow-ups ask about other data types and lazy evaluation.',
        whatThisMeasures:
          'Class design, recursion or an explicit stack, clean code, and whether you can make the iterator lazy instead of flattening everything first.',
        clarifyFirst: [
          'What should `next()` do when nothing is left: throw, or return `undefined`?',
          'Can inner lists be empty, including at the very end?',
          'Can the input change while it is being iterated?',
        ],
        strongAnswer: [
          'The simple version flattens in the constructor with recursion and keeps an index. Name its cost: all memory up front, and recursion depth on deep input.',
          'The lazy version keeps a stack of arrays and positions. `hasNext()` moves forward until the top of the stack points at an integer or the stack is empty, and `next()` calls it first.',
          'Make `hasNext()` safe to call many times in a row without moving past an integer.',
          'Handle empty inner lists anywhere, including after the last integer.',
          'For the follow-ups: a generator with `yield*` gives the same laziness in a few lines; other data types need a check that decides what counts as a leaf.',
        ],
        commonMiss:
          'A `hasNext()` that only checks the current index and returns true before an empty inner list at the end, so `next()` returns `undefined`.',
        resourceLabel: 'Write a lazy nested list iterator (free; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-nested-list-iterator',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Coinbase frontend interview preparation plan',
    intro:
      'Seven days in the order the loop runs: the four-level test twice, the live-data screens, the onsite component, debugging and utilities, frontend design, and the tests and conversations around them.',
    days: [
      {
        day: 'Day 1',
        focus:
          "The four-level format: one app built level by level, from a static file to a finished feature, against a 90-minute clock, running each level's checks as you go.",
        artifact: 'A finished app, the time each level took, and the level where you lost most of it.',
        practice: [
          { label: 'Star catalogue in four levels: local data, a form, chained calls and inline editing', path: '/react/coding/react-star-catalogue-four-levels' },
          { label: 'Live task list over a mock API', path: '/react/coding/react-live-task-list' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'The hard level twice: data from several APIs in the right order, merged into one view; then create, update, delete and a join, with the data layer kept out of the components.',
        artifact: 'A merge function and a join selector with their own tests.',
        practice: [
          { label: 'Inventory table in four levels: local data, an API load, create, update and delete, and a join', path: '/react/coding/react-inventory-table-four-levels' },
          { label: 'Fetch and render a list with loading, error and empty states', path: '/react/coding/react-fetch-list-states' },
          { label: 'Downloadable files table: select all across pages', path: '/react/coding/react-files-table-select-all' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Live data on screen: an order book built in under an hour, then a stream that the user can also change, then the same list at thousands of rows.',
        artifact: 'An order book whose rows re-render one at a time, with a render count to prove it.',
        practice: [
          { label: 'Order book: add orders, flash changed rows, move streamed trades', path: '/react/coding/react-order-book-flash-and-stream' },
          { label: 'Transfer list: select and move items between two lists', path: '/react/coding/react-transfer-list' },
          { label: 'Virtualized list: 10,000 rows, twenty nodes', path: '/react/coding/react-virtualized-list-recycling' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'The onsite component: a dropdown with the keyboard, focus and styling finished, then a carousel that wraps at both ends, each in 45 minutes; then a screenshot of a real product turned into working UI within half an hour.',
        artifact: 'The three builds, and a short list of what you would polish with ten more minutes.',
        practice: [
          { label: 'Build a dropdown as a JavaScript class, then port it to React', path: '/react/coding/react-vanilla-dropdown-port' },
          { label: 'Looping image carousel: wrap-around, autoplay that pauses, arrow keys', path: '/react/coding/react-looping-image-carousel' },
          { label: 'Event log from a design spec', path: '/react/coding/react-event-log-design-spec' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          "Debugging and utilities: fix a small project's failing tests in an hour, then write a typed string check, a throttle and a flatten from scratch.",
        artifact: "The fixed project with each bug's cause in one line, and three utilities with tests.",
        practice: [
          { label: 'Bug squash: failing tests, a slow path and messy code in a notes app', path: '/javascript/debug/js-debug-notes-app-repo' },
          { label: 'Validate a username: rules and edge cases', path: '/javascript/coding/js-validate-username' },
          { label: 'Throttle function', path: '/javascript/coding/js-throttle' },
          { label: 'Flatten with depth', path: '/javascript/coding/js-flatten-depth' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'Frontend system design: a price chart under fast updates in 45 minutes, then a screen from a screenshot with its components, state and API contract, then one React knowledge question out loud.',
        artifact: 'Two one-page designs and a two-minute spoken answer on memoization.',
        practice: [
          { label: 'Live chart rendering for high-frequency updates', path: '/system-design/live-chart-high-frequency-updates' },
          { label: 'UI component and state design from a mock', path: '/system-design/ui-component-state-from-mock' },
          { label: 'useMemo vs useCallback, and when memoizing makes it slower', path: '/react/trivia/react-usememo-vs-usecallback' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          "The tests and the conversations: Coinbase's ten tenets, the drill's seven questions with a story each, a timed set of reasoning questions, and the nested-list iterator in case your test is an algorithm.",
        artifact: 'Seven stories tied to tenets, and a list of questions for the recruiter: the round focuses, the test time limit and the team.',
        practice: [
          { label: 'STAR stories guide', path: '/guides/behavioral/stories' },
          { label: 'Nested list iterator: lazy hasNext and next', path: '/javascript/coding/js-nested-list-iterator' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Coinbase frontend interview preparation questions',
    items: [
      {
        question: 'How does the Coinbase CodeSignal frontend assessment work?',
        answer:
          'Candidates who took it between 2024 and 2026 build one React app in four levels: render local data, add items through a form, fetch them from an API, and finally one feature that depends on the app. You cannot start a level until the previous one is done, automatic browser tests check the work, and one candidate gives a score out of 800 or 1000. The app differs between candidates; finishing all four levels is what candidates say matters.',
      },
      {
        question: 'How long is the Coinbase CodeSignal test?',
        answer:
          'The 2025 and 2026 accounts do not say. Posts from 2023 and 2024 give 90 minutes, and one older post says a score from the last six months is reused instead of a new attempt. Ask your recruiter for both.',
      },
      {
        question: 'What is on the Coinbase cognitive and culture assessment?',
        answer:
          'Coinbase says the assessment takes about 30 minutes and measures cognitive ability and culture alignment. Candidates describe a timed test of about 50 reasoning questions in 15 minutes (patterns, basic arithmetic, reading) and a questionnaire of about 50 statements to agree or disagree with, which repeats questions in different words. Coinbase publishes no questions.',
      },
      {
        question: 'How long does the Coinbase hiring process take?',
        answer:
          'Coinbase says about 60 days on average, in six stages: application review, a recruiter call, the assessment (with CodeSignal for engineering roles), up to four interviews, a work trial that engineering roles replace with live coding, and a review of the offer. Coinbase also says only about 5% of applications pass the first stage. One frontend candidate who interviewed in 2024 wrote that the process took two weeks.',
      },
      {
        question: 'Is the Coinbase frontend interview in React?',
        answer:
          'Yes, in every frontend account that names a framework. One 2026 candidate notes TypeScript was allowed in the CodeSignal test; a 2023 post says another framework could be chosen there. Ask your recruiter if you would rather use something else.',
      },
      {
        question: 'Do I need to know crypto for a Coinbase frontend interview?',
        answer:
          "Coinbase's 2021 engineering post says crypto knowledge is not required unless the role says so. Recruiters still ask: most recruiter calls in the accounts ask why Coinbase and what you know about crypto or web3, and Coinbase says its recruiters ask how you connect with its mission.",
      },
      {
        question: 'Does Coinbase ask algorithm questions in frontend interviews?',
        answer:
          'Sometimes. A 2025 phone screen paired a React component with easy algorithm problems, a 2025 IC4 candidate got a nested-list iterator instead of a React test, and a 2024 early-career loop opened with two algorithm problems. Most frontend rounds in the accounts are React, JavaScript and frontend design.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for the Coinbase rounds',
    intro:
      'Free tasks to rehearse before a Coinbase loop: a search box, a todo list with local state, a long list that keeps only the visible rows, memoization, throttle and flatten basics, a bug to fix, and stories for the conversations. None comes from Coinbase; each trains a skill its rounds test.',
    items: [
      {
        label: 'Build an autocomplete search in React',
        description: 'One CodeSignal test in 2024 asked for a search feature in a starter app.',
        path: '/react/coding/react-autocomplete-search-starter',
      },
      {
        label: 'Todo list with local state',
        description: 'The first two levels of the four-level test, in their smallest form.',
        path: '/react/coding/react-todo-list',
      },
      {
        label: 'Virtualized list: 10,000 rows, twenty nodes',
        description: 'For the onsite question on rendering long lists.',
        path: '/react/coding/react-virtualized-list-recycling',
      },
      {
        label: 'useMemo against useCallback, and when memoizing makes it slower',
        description: 'Asked in a 2025 onsite.',
        path: '/react/trivia/react-usememo-vs-usecallback',
      },
      {
        label: 'Debounce against throttle for a search input',
        description: 'The difference to have ready before you write a throttle.',
        path: '/javascript/trivia/debounce-vs-throttle-search-input',
      },
      {
        label: 'Flatten one level',
        description: 'The warm-up before flattening to any depth.',
        path: '/javascript/coding/js-flatten-once',
      },
      {
        label: 'Fix an async race in a cached fetch',
        description: "Practice in reading someone else's code and fixing it.",
        path: '/javascript/debug/js-debug-async-race',
      },
      {
        label: 'Infinite scroll system design',
        description: 'A frontend design about lists that keep growing.',
        path: '/system-design/infinite-scroll-list',
      },
      {
        label: 'STAR stories guide',
        description: 'For why Coinbase, a conflict, difficult feedback and the other conversation questions.',
        path: '/guides/behavioral/stories',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How we collected these questions',
    paragraphs: [
      'We read public, first-person interview reports that candidates posted on discussion forums and interview-experience sites, comments under them, and one candidate\'s public notes. A question is listed when a candidate describes it well enough to practise. A post that seems to retell someone else\'s interview can confirm a question but cannot add one, and the oldest loops, from 2021 to 2024, are kept to a note in the process table.',
      "Every question is in our own words; we never copy a brief, a candidate's code or a company's data. The year beside a question is the year of the newest account that reports it. We also read Coinbase's 2024 hiring post, its 2021 engineering post, its culture page, its careers page and its applicant privacy notice, and Coinbase's own statements are kept apart from what candidates reported.",
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Coinbase practice set',
    copy: 'Premium opens each locked Coinbase row with its practice and answer guide, the four-level app in two themes on a clock, and a new order book task, both with checks and reference solutions.',
    buttonLabel: 'Unlock the full Coinbase practice set',
    src: 'company_preview_coinbase',
  },
  about: [
    'Coinbase frontend interview preparation',
    'Coinbase CodeSignal frontend assessment',
    'Coinbase cognitive and culture assessments',
    'Frontend system design for a live price chart',
  ],
  indexAnchorLabel: 'Coinbase frontend interview questions',
};
