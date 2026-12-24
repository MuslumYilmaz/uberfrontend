import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Rippling frontend interview guide. The reported questions live with the process table
 * (company-interview-processes.ts), and the prompts here are the answer guides of ten of its locked headline rows, one
 * prompt per row. The locked rows added on 2026-12-23 (memoize, currying, the closing modal, this) and 2026-12-24 (the
 * component API, the seat booking take-home) link their exercise and have no guide. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the
 * questions were collected. The research record is docs/references/company-questions/rippling.md (its page package of
 * 2026-12-16). Question-bank items and early-career rows follow the headline rows in groups of their own, outside the
 * count. Open sections (decoders, FAQ, free practice, plan intro) name a locked row by its topic only and never link its
 * practice task. Nothing here is a leaked, confirmed or official Rippling question.
 */
export const RIPPLING_PREVIEW_TITLE = 'Rippling Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const RIPPLING_PREVIEW_H1 = 'Rippling Frontend Interview Questions';
export const RIPPLING_PREVIEW_DESCRIPTION =
  'Rippling frontend interview: a React list that grows into infinite scroll, a form built from a data schema, image-site design and {#questions} reported questions.';
export const RIPPLING_PREVIEW_CANONICAL_PATH = '/companies/rippling/preview';
export const RIPPLING_PREVIEW_TRUST_NOTE =
  "Each headline row retells, in our words, a task a candidate reported from a Rippling interview; the tasks that only question banks list sit in a group below the headline rows. None of it is leaked or confirmed by Rippling, and we wrote the answer guides ourselves. Rippling posts most frontend work under full-stack titles, so read a row as one loop's task rather than a fixed script.";

export const RIPPLING_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'rippling',
  label: 'Rippling',
  title: RIPPLING_PREVIEW_TITLE,
  h1: RIPPLING_PREVIEW_H1,
  description: RIPPLING_PREVIEW_DESCRIPTION,
  canonicalPath: RIPPLING_PREVIEW_CANONICAL_PATH,
  trustNote: RIPPLING_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Public Rippling prep guide',
    subtitle:
      'Between 2024 and 2026, frontend and frontend-leaning candidates went through a recruiter call, a technical screen run as pair programming, a talk with the hiring manager, and an onsite of web fundamentals, frontend system design and an algorithm round. The {questions} reported questions under the table come from those loops, from loops of 2020 to 2022, which gave most of the JavaScript and CSS fundamentals, and from one take-home of 2018; tasks that only question banks list, and the early-career rows, have groups of their own after them and stay out of that number.',
    caveat:
      'Only one recent frontend loop is told in full in public: a 2024 US loop for a full-stack role with a frontend focus. A 2025 account adds the four onsite rounds a frontend candidate was told about. More than half of the questions date from 2018 to 2022; each row shows its years. Rippling posts most frontend work under full-stack titles, so a frontend candidate can meet a backend-flavoured screen, and loops differ by team, level and country. No Rippling page sets a rule on AI tools; the accounts of an opt-in AI-assisted format, from 2025 and 2026, come from general engineering loops.',
    chips: ['{#questions} reported questions', 'Reported 2018–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'Rehearse both technical screens, then a React form that comes from data',
    paragraphs: [
      'The technical screen came in two shapes in the 2024 and 2025 accounts, and you learn which one only when it starts. One is a React list fed by an API that keeps growing, from the first fetch to Load more and then to infinite scroll; the other is an in-memory key-value store whose later part adds transactions. Rehearse both against a clock, because each keeps adding work for as long as you keep finishing it, and a 2025 senior screen set an async memoize task beside the list.',
      'Next comes web fundamentals, the onsite round with the most agreement between accounts: both frontend loops that describe their onsite, in 2024 and 2025, set a React form there whose fields come from data rather than markup. Build one until the wiring is routine, then spend the practice on what an interviewer can still score once it runs: the shape of the state, validation, accessible errors and the types of the values you return.',
      'Last, the rest of the onsite. The 2024 design rounds were image sites, one of them a marketplace; the algorithm round was an exchange-rate problem; and async JavaScript utilities appear in senior accounts from 2025 and in question banks, from a memoize for callback-style functions and a task runner with a limit to throttle and flatten. The JavaScript and CSS fundamentals in the list come mostly from first rounds of 2020 to 2022, and no later account we found describes such a round, so go through them last. The hiring manager conversation centres on one project told in depth: what it changed, what you did yourself, and how you knew it worked.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Few recent frontend loops, many full-stack ones: how far the Rippling evidence goes',
    paragraphs: [
      'This guide rests on {reports} public reports: forum posts and interview reviews written after a loop, community tips, a comment under a question thread, a take-home that candidates published in 2018, and lists kept by prep sites. About half come from frontend-titled loops, most of those from 2020 to 2022; where an account gives a level or a place, it is mostly mid-level or senior, in the United States or India. Question-bank items, early-career rows and behavioural questions each sit apart from the headline count, and general engineering loops inform only the notes, the hiring manager material and the FAQ.',
      "Rippling's own careers pages, {official} of them, give the engineering interview kit, the kit for all roles and the leadership principles its behavioural questions draw on. Its engineering blog says React runs almost all of its web interfaces, which is context rather than interview evidence. No Rippling page we found says whether you may use AI tools in an interview.",
      'A few reported tasks are named here and not in the list. A 2026 prep note for a mid-level frontend loop names a custom React hook for infinite scroll over cursor pagination. First rounds of 2022 also asked for debounce, a flatten that goes level by level and a Redux-like store.',
    ],
  },
  roundSpotlights: [
    {
      id: 'technical-screen',
      kicker: 'Round decoder',
      title: 'The Rippling technical screen: a list that keeps growing, or a store that can roll back',
      lede: [
        "Rippling's engineering interview kit describes the technical screen as pair programming with an engineer from the hiring team.",
        'Frontend and frontend-leaning accounts from 2024 and 2025 describe one of two tasks, and neither stays the size it starts at.',
      ],
      facts: [
        {
          label: 'Format',
          value: 'Pair programming with one engineer, officially. One 2025 account gives the screen an hour, and a 2025 senior candidate was not allowed to search the web during it.',
        },
        {
          label: 'The list',
          value: 'A React list fed by an API, built up step by step until it loads more by itself as you scroll (2025).',
        },
        {
          label: 'The store',
          value: 'An in-memory key-value store whose later part adds transactions (2024). A 2024 community tip calls it the task most often reported for Rippling.',
        },
        {
          label: 'Also asked',
          value: 'An async memoize, in the same 2025 senior round as the list.',
        },
        {
          label: 'Where this comes from',
          value: "Rippling's engineering interview kit, and forum posts and community tips from 2024 and 2025.",
        },
      ],
      practiceLink: { label: 'Read the answer guide for the Load more and infinite scroll screen', fragment: 'load-more-then-infinite-scroll' },
      processLink: { label: 'See the technical screen in the reported process', fragment: 'rippling-interview-process-1-stage-technical-screen' },
    },
    {
      id: 'web-fundamentals',
      kicker: 'Round decoder',
      title: 'The Rippling web fundamentals round: a React form driven by data',
      lede: [
        'Both frontend loops that describe their onsite, in 2024 and 2025, held a round called web fundamentals, and both set a React form in it.',
        'No other Rippling round has two accounts agreeing on the task, so this is the one to rehearse until the build itself takes little thought.',
      ],
      facts: [
        {
          label: 'What it is',
          value: 'A React build: a form whose fields come from data rather than from markup (2024, 2025).',
        },
        {
          label: 'What is scored',
          value: "Neither account gives a rubric. Rippling's kit rewards a clear spoken thought process, stated trade-offs and real variable names in its coding rounds.",
        },
        {
          label: 'Another opening',
          value: 'A senior account from India, online since early 2025, opened its first round with a talk on web performance and caching instead, and first rounds from 2020 to 2022 went through JavaScript and CSS questions.',
        },
        {
          label: 'Where this comes from',
          value: 'Forum posts from 2024 and 2025, one of them a full loop from recruiter call to onsite.',
        },
      ],
      practiceLink: { label: 'Read the answer guide for the form built from a data schema', fragment: 'schema-form-web-fundamentals' },
      processLink: { label: 'See the web fundamentals round in the reported process', fragment: 'rippling-interview-process-1-stage-web-fundamentals' },
    },
    {
      id: 'onsite-and-hiring-manager',
      kicker: 'Round decoder',
      title: 'The rest of the Rippling onsite: design, an algorithm round and the hiring manager',
      lede: [
        'Beside web fundamentals, frontend accounts describe a hiring manager conversation and onsite rounds of frontend system design and algorithms.',
        "Rippling's kit for all roles also lists a behavioural panel of about three people, and asks you to bring specific examples of your past work.",
      ],
      facts: [
        {
          label: 'Frontend system design',
          value: "Image sites in 2024, one of them a marketplace, and a component's API in 2021. Rippling's own design brief is generic: requirements, fault tolerance, availability and scale.",
        },
        {
          label: 'Algorithm round',
          value: 'An exchange-rate problem in 2024. The kit suggests working through about 50 algorithm problems before the loop.',
        },
        {
          label: 'Hiring manager',
          value: 'One project in depth and your career goals (2024). In that loop the first call came from a backend team and ended on team fit; a second call, with a frontend team, went through.',
        },
        {
          label: 'Senior loops',
          value: 'General engineering candidates in 2025 and 2026 presented one project, some with slides, and were asked about its SLAs and how the work was split.',
        },
        {
          label: 'Where this comes from',
          value: "Rippling's two interview kits and its leadership principles, a 2024 frontend-focused loop, and general engineering loops from 2025 and 2026.",
        },
      ],
      practiceLink: { label: 'Shape your stories with the STAR stories guide', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the hiring manager round in the reported process', fragment: 'rippling-interview-process-1-stage-hiring-manager-departmental-screen' },
      drill: {
        note: 'The questions come from an entry-level frontend loop in 2026, a full-stack loop with a frontend focus in 2024, and general engineering loops in 2025 and 2026. None of the accounts quotes a question built on a leadership principle, so the checks below bring three of the principles in.',
        questions: [
          { id: 'why-rippling', text: 'Why Rippling?', source: 'Recruiter screen, 2026', kind: 'view' },
          { id: 'data-heavy-tables-and-forms', text: 'Have you worked on products with complex, data-heavy tables and forms?', source: 'Recruiter screen, 2026' },
          { id: 'conflicts-and-deadlines', text: 'On your past projects, how did you handle conflicts and tight deadlines?', source: 'Onsite behavioural round, 2026' },
          { id: 'career-goals', text: 'What are your career goals?', source: 'Hiring manager call, 2024', kind: 'view' },
          { id: 'why-change-jobs', text: 'Why are you looking to change jobs?', source: 'Hiring manager round, 2026', kind: 'view' },
          {
            id: 'project-impact-and-measures',
            text: 'For each past project: what was its impact, what was your own part, and how did you measure success?',
            source: 'Recruiter screen, 2026',
          },
          {
            id: 'presented-project-slas',
            text: 'About the project you presented: what were its SLAs, and how was the work split across the team?',
            source: 'Manager round, 2025',
          },
        ],
        checks: [
          'Go and see: it shows that I looked at the data, the logs or the users myself before I decided anything.',
          'Ownership outside my lane: it includes a problem outside my own area that I took on and saw through to the end.',
          'Be right a lot: it names the measure I chose before the work began, and says whether the result met it.',
        ],
        viewChecks: [
          'It points to a Rippling product or engineering choice I have looked at myself.',
          'Spoken aloud, it is over within a minute.',
        ],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'Which Rippling loop is yours: full stack with a frontend focus, senior frontend, or staff',
    intro: 'The accounts split by role and by country. Start with the lens that matches your invitation; each keeps to its own accounts.',
    items: [
      {
        title: 'SWE II, full stack with a frontend focus (US)',
        description:
          'A 2024 loop: the key-value store as the phone screen, a hiring manager call that first came from a backend team, then an onsite of three rounds, design, algorithms and web fundamentals. The candidate found the bar and the questions the same across levels.',
        practiceFocus: 'The key-value store with nested transactions, the React form from a schema, exchange rates as a graph, then an endless image grid.',
      },
      {
        title: 'Senior frontend (India)',
        description:
          "In 2025 one coding round held both an async memoize and a cursor-paged list, with no web search allowed, and the candidate was not selected. A 2021 Bangalore loop asked JavaScript concepts, curry and bind, CSS, React context and hooks and a component's API, with a hierarchy problem in the hiring manager round. Another senior account, online since early 2025, opened with web performance and caching.",
        practiceFocus: 'The async memoize and its promise version, the cursor list through to infinite scroll, a map with a concurrency limit, and HTTP caching.',
      },
      {
        title: 'Staff full-stack engineer (frontend): from the posting only',
        description:
          'No staff frontend loop has been reported. The one frontend-titled posting, on-site in New York, San Francisco or Seattle, asks for 7+ years with React, React Native and Python/Django or similar, and lists backend experience among its requirements; employees who live near an office work there at least three days a week. A 2026 general account says senior and staff candidates go through the same loop.',
        practiceFocus: 'Both image-site designs in depth, and the full-stack points in the FAQ below.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the locked Rippling questions',
    intro:
      'Ten of the locked rows open onto an answer guide of ours, not of Rippling\'s; the other six lead straight to a practice page. Eight of the ten guides finish on a coding task with automatic checks and a worked solution, two of them on the same schema form; the other two finish on a system design walkthrough, one of which is free.',
    itemListName: 'Rippling frontend interview answer guides',
    items: [
      {
        id: 'load-more-then-infinite-scroll',
        title: 'From Load more to an observer, with no listener added',
        statement:
          'You get existing React code and an API paged by cursor, where the first request needs a cursor too. Render the items and add Load more, then switch to infinite scroll, and finally make it work without adding any event listener.',
        whatThisMeasures:
          'Whether you read the code you inherit before changing it, keep the paging state right across requests, and know the browser API that watches visibility for you.',
        clarifyFirst: [
          'Ask which cursor the first request takes, and what the API sends back at the end of the list.',
          'Ask whether items can repeat between pages, and whether the order must follow the API.',
          'Ask what a failed page should do: retry that page, and keep what is already on screen.',
          'Ask whether you may add libraries or must use what the browser gives you.',
        ],
        strongAnswer: [
          'Spend the first minutes in the existing code: where the fetch lives, what a page returns and which component renders the list. The 2025 senior candidate who reported this round could not search the web, so know the APIs before you go in.',
          'Keep the items, the next cursor, a loading flag and an error in state, and send the starting cursor the API expects on the first request rather than an empty value.',
          'Make Load more fetch the next cursor and append, disable it while a request is in flight, and replace it with an end line when the cursor comes back empty.',
          'For infinite scroll, place a sentinel after the last item and let one IntersectionObserver load the next page when the sentinel appears. That candidate first wrote a scroll handler and was then asked for a version with no listener: the observer is that version.',
          'Ignore a second trigger while a page is loading, skip ids already on screen, and disconnect the observer on unmount so a late response changes nothing.',
          'Write the observer by hand at least once: a 2025 tip from another candidate had the fetch, the list and Load more working and then stumbled on the observer, having used it only through wrappers at work.',
        ],
        commonMiss:
          'Keeping a throttled scroll listener after the interviewer has asked for no listener at all, or letting the sentinel fire twice so the same page loads twice.',
        resourceLabel: 'Load more, then infinite scroll: a cursor-paged React list (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-cursor-list-infinite-scroll',
      },
      {
        id: 'schema-form-web-fundamentals',
        title: 'From a data schema to a submitted form',
        statement:
          "You get React boilerplate and a data schema with fields such as name, age and email. Build a form component that renders from the schema and hands the user's input back on submit.",
        whatThisMeasures:
          'Whether you turn data into controlled inputs quickly, hand back values in their proper types, and deal with validation and errors before anyone asks.',
        clarifyFirst: [
          'Ask what a field in the schema can hold: a type, a required flag, limits, options for a select.',
          'Ask what handing the input back means: a callback prop called with an object keyed by field name, or something else.',
          'Ask whether validation is expected, and when: on submit, on blur or while the user types.',
          'Ask whether the schema can change while the form is open.',
        ],
        strongAnswer: [
          'Map each field type to one small input component with a label tied to it by id, so a new type is one new case and not a rewrite.',
          'Keep one state object keyed by field name, built from the schema, and update it through a single change handler.',
          'Hand back typed values: age as a number, a checkbox as a boolean, and no key for an optional field the user left empty.',
          'Validate on submit, show each message under its field with aria-invalid and aria-describedby, move focus to the first invalid field, and keep the callback from running while anything is invalid.',
          'Say what you would add next: fields that depend on other answers, repeated groups, and a server check such as an email already in use.',
          'The 2024 candidate who reported this round did not pass it, though the algorithm round of the same onsite went well. In a loop for a role with a frontend focus, the form is the round where you are expected to be quickest.',
        ],
        commonMiss: 'Writing each field by hand instead of from the schema, or handing back every value as a string, so the age arrives as "34".',
        resourceLabel: 'React form from a schema: fields, validation and submit (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-schema-form-submit',
      },
      {
        id: 'kv-store-transactions',
        title: 'A key-value store that can take back its writes',
        statement:
          'Build an in-memory key-value store in three parts: get, set and delete; then begin, commit and rollback; then nested transactions and safe concurrent use, which the account calls the senior bar.',
        whatThisMeasures:
          'Whether you pick a data shape that makes rollback cheap, define what commit means once transactions nest, and can talk through clients working at the same time.',
        clarifyFirst: [
          'Ask whether commit applies only the innermost transaction or every open one.',
          'Ask what get returns for a missing or deleted key, and whether a stored 0 or empty string must come back as it is.',
          'Ask what commit and rollback should do when no transaction is open.',
          'Ask what concurrent use means here: several clients with their own transactions, or several threads.',
        ],
        strongAnswer: [
          'Expect it as a screen or as an onsite round: a 2024 candidate for a full-stack role with a frontend focus passed it as the phone screen, and general engineering loops set it onsite the same year.',
          'Keep committed data in a Map and a stack of transaction layers above it, each layer holding the writes and deletes made inside it.',
          'Read from the top layer down to the store, and mark a delete with a sentinel, so a key deleted inside a transaction stays hidden until a rollback.',
          'Rollback pops the top layer; commit merges it into the layer below, or into the store when it is the outermost, so an inner commit followed by an outer rollback drops both.',
          'Return a clear result, such as false, when commit or rollback finds nothing open.',
          'For the senior part, give each client its own stack and detect a conflicting write at commit, for example with a version number per key, then name the cost: copied maps make reads O(1) and use memory, a log per layer is lighter but reads walk the stack.',
        ],
        commonMiss:
          'Treating commit as "write everything to the store" when transactions nest, or storing undefined for a delete, so a deleted key and a stored falsy value look the same.',
        resourceLabel: 'Key-value store with nested transactions (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-kv-store-transactions',
      },
      {
        id: 'one-hour-list-screen',
        title: 'Pacing a four-step list screen in one hour',
        statement:
          'A one-hour screen that grows in four steps: set up React state; fetch from an API with error handling; add a Load more button with pagination, a step you only learn about when you reach it; then infinite scroll with a throttle and de-duplication written by hand, with no library imports.',
        whatThisMeasures: 'Whether you leave a working version behind at every step, and can write a throttle and a de-duplication from memory.',
        clarifyFirst: [
          'Ask whether the steps are known at the start or come one at a time.',
          'Ask which imports are allowed before you reach for a helper.',
          'Ask how the API pages: a page number, a cursor or an offset.',
        ],
        strongAnswer: [
          'Treat each step as something to hand in: the state and the item shape first, then the fetch with its loading and error states, so the list renders well inside the first quarter of the hour.',
          'When Load more arrives, keep the page or cursor in state, append the results, and disable the button while a request runs.',
          'Write the throttle yourself: a function that runs at most once per interval with a trailing call, so the last scroll is not lost, and that is cleared on unmount.',
          'De-duplicate with a Set of the ids already shown, so an overlap between pages renders once and the order stays as it arrived.',
          'Then name the cleaner option, an IntersectionObserver on a sentinel, even if the step asked you for a throttled listener.',
          'The 2025 candidate who described this screen finished three steps and part of the fourth, was rejected, and called it too much for an hour. Speed on the first two steps is what pays for the last one.',
        ],
        commonMiss:
          'Building the first steps for a list that never grows, so Load more means rewriting the state, or importing a throttle when imports are not allowed.',
        resourceLabel: 'React fetch and render a list with loading, error and empty states (free; the fetch and its states, not the later steps)',
        resourcePath: '/react/coding/react-fetch-list-states',
      },
      {
        id: 'memoize-async-callbacks',
        title: 'Caching calls that have not finished yet',
        statement:
          'Memoize an async function that reports its result through callbacks: build the cache key from the serialized arguments and handle errors. Follow-ups: finish without passing a success callback, using promises; then memoize async work with neither promises nor callbacks.',
        whatThisMeasures:
          'Whether you cache the call while it is still pending and not only its result, keep failures out of the cache, and know where a serialized key breaks.',
        clarifyFirst: [
          'Ask for the callback shape: one callback(error, result), or separate success and error callbacks.',
          'Ask whether a second call with the same arguments should wait for a first call that is still running.',
          'Ask whether errors should be cached, and whether entries expire.',
          'Ask which argument types to expect, since JSON.stringify drops functions and fails on cycles.',
        ],
        strongAnswer: [
          'Key the cache by JSON.stringify of the arguments without the callback, and say where that fails: functions, cycles, Maps, and objects whose keys come in another order.',
          'Keep a map from key to an entry that is pending, done or failed; a call that finds a pending entry joins its waiting list instead of calling the function again.',
          'When the call settles, deliver the outcome to every waiting callback in call order, cache a success, and drop a failure so the next call retries.',
          'On a cache hit, still call back asynchronously, for example through queueMicrotask, so no caller sees its callback run inside its own call.',
          'For the promise follow-up, store the promise itself while it is pending, so every caller with that key gets the same promise, and remove it when it rejects.',
          'The 2025 account says the interviewer wanted a particular answer to the last follow-up without saying which. Ask what the caller is allowed to use, then talk through what is left once promises and callbacks are gone, such as events the caller listens for, and why each still needs some way to call back.',
        ],
        commonMiss:
          'Caching only finished results, so three quick calls with the same arguments run the function three times, or caching the error so one failure sticks for good.',
        resourceLabel: 'Memoize an async function: callbacks, then promises (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-memoize-async-callback',
      },
      {
        id: 'dynamic-form-react',
        title: 'When the form works and the round still fails',
        statement: 'Build a dynamic form in React, in the first of four announced onsite rounds.',
        whatThisMeasures:
          'What a web fundamentals interviewer can score beyond a form that works: the state model, validation, accessibility, the edge cases, and how you explain your choices while you build.',
        clarifyFirst: [
          'Ask what makes the form dynamic: fields from a config, fields that appear based on earlier answers, or rows the user adds.',
          'Ask where the result goes: an API, a parent component, or the screen.',
          'Ask what matters most in the time you have: field types, validation or accessibility.',
        ],
        strongAnswer: [
          'Say the plan in two sentences before typing: a config drives the fields, one state object holds the values, and each rule is one small validator.',
          'Derive what you can instead of storing it: the visible fields from the current values, the errors from the values and the rules.',
          'Make it usable without a mouse: labels tied to inputs, errors linked and announced, focus on the first error after a failed submit.',
          'Try the edges aloud: an empty submit, a field that hides while it holds an invalid value, text in a number field, a double submit.',
          'Close with what you would change at scale: memoised field components, so one keystroke does not re-render a hundred fields, and a schema library once the rules grow.',
          'In the 2025 account the form worked and the interviewer seemed satisfied, yet a rejection came two days later with no feedback. Nobody knows why; what you can control past a working form is the list above.',
        ],
        commonMiss: 'Stopping once the happy path submits, with no validation messages, no keyboard check and no word on why the state has the shape it has.',
        resourceLabel: 'React form from a schema: fields, validation and submit (Premium; the same task as the schema form guide: fields from a config, validation and focus, not fields that appear from earlier answers; checks and a reference solution)',
        resourcePath: '/react/coding/react-schema-form-submit',
      },
      {
        id: 'image-search-site-design',
        title: 'An image search site in one design round',
        statement:
          'Design an image site like Unsplash: search, an image grid, filtering and sorting by tags, and downloads. Cover the API, the React components, pagination and rendering performance.',
        whatThisMeasures:
          'Whether you budget the round so performance gets its share, and know the parts images add: sizes, placeholders, a long grid and prefetching.',
        clarifyFirst: [
          'Ask which devices matter, how many images a page shows, and whether downloads need an account or a choice of size.',
          'Ask whether tag filters and sorting combine with the search, and whether the URL should keep them.',
          'Ask how far into the server to go: the API shape only, or storage and a CDN as well.',
        ],
        strongAnswer: [
          'Set a clock at the start: requirements in five minutes, then components and state, the API and pagination, and keep the last ten to fifteen minutes for performance. The 2024 candidate followed a well-known frontend design framework, ran out of time on performance and did not pass the round.',
          'Keep the search, the tags and the sort in the URL so a result can be shared and the back button works, and debounce the search input.',
          'Design one search endpoint taking a query, tags, a sort and a cursor, returning image ids, sizes, a dominant colour and the author, and a separate download endpoint that returns the file or a signed link.',
          'Page by cursor rather than offset, so new uploads do not shift what the user has seen, and lay the grid out from known aspect ratios so it does not jump.',
          'For performance: srcset and sizes for responsive images, lazy loading below the fold, a colour or blurred placeholder in the reserved space, virtualisation for long sessions, and the next page prefetched near the end.',
          'Name what you would measure: largest contentful paint on the first grid, layout shift, and memory after a long scroll.',
        ],
        commonMiss: 'Spending the round on the component tree and the API, then squeezing images and performance into the last two minutes.',
        resourceLabel: 'Infinite scroll system design (free; the endless grid with cursor paging, not search or downloads)',
        resourcePath: '/system-design/infinite-scroll-list',
      },
      {
        id: 'image-marketplace-design',
        title: 'A marketplace, not a gallery',
        statement:
          'System design round: design an image marketplace like Shutterstock. The account does not say whether the interviewer wanted the frontend or the backend.',
        whatThisMeasures:
          'Whether you settle the scope in the first minutes, then design what a marketplace adds to a gallery: licences, buying and the contributors who upload.',
        clarifyFirst: [
          'Ask first whether the round is about the client, the server or both; the 2024 account does not say, so the question falls to you.',
          'Ask which users matter: buyers who search and license, contributors who upload, or both.',
          'Ask what a purchase is: a single licence, credits, or a subscription.',
        ],
        strongAnswer: [
          'Split the product in two: a buyer side for search, preview and checkout, and a contributor side for uploads, metadata and earnings.',
          'Keep previews and licensed files apart: watermarked, smaller previews are public and cached, and the full file is released only after purchase, through a short-lived signed link.',
          'Show the licence type and the price in the results, and the licence terms before checkout, not after.',
          'For contributors, design an upload flow with progress, retry and review states, since an image is not for sale until someone has checked it.',
          'If the interviewer pushes towards the backend, sketch the services you would split, search, assets, orders and payouts, and say what each one owns.',
          'The 2024 loop sat in the marketing organisation, with a talk with a VP and a standard algorithm round beside the design, and the candidate passed. A lighter loop still left the scope open, so prepare both halves.',
        ],
        commonMiss: 'Designing a free gallery with a buy button added, so the preview and the licensed file share one URL and nothing stops a download before payment.',
        resourceLabel: 'Design a hotel search page frontend (Premium system design; search with filters and sorting, not images or licences)',
        resourcePath: '/system-design/hotel-search-page-frontend',
      },
      {
        id: 'currency-conversion',
        title: 'Exchange rates as a graph',
        statement: 'Convert an amount between two currencies from a list of exchange rates. Follow-ups on complexity, scaling and race conditions.',
        whatThisMeasures:
          'Whether you treat the rates as a graph with implied inverses, handle missing pairs and cycles, and can talk about scale and rates that change while you convert.',
        clarifyFirst: [
          'Ask whether a rate implies its inverse, and whether a conversion may pass through other currencies.',
          'Ask what to return for an unknown currency, or for two currencies no chain of rates connects.',
          'Ask whether any path will do, the one with the fewest conversions, or the best rate.',
        ],
        strongAnswer: [
          'Build a map from each currency to its neighbours with the rate, and add 1 / rate for the reverse edge.',
          'Search breadth first from the source, multiplying rates along the way, with a visited set so a cycle of rates cannot loop.',
          'Return the amount for the same currency, and null for an unknown currency or a pair with no path.',
          "For many queries, build the graph once; for constant-time answers, store each currency's rate against one root of its connected group.",
          'On race conditions: if rates change while conversions run, read from one snapshot or version, so a single conversion never mixes old and new rates.',
          'The best rate is a different problem, because a cycle that gains money makes it unbounded. The 2024 candidate passed this round without reaching that follow-up; the interviewer had first offered a question the candidate had already seen, and switched when told.',
        ],
        commonMiss: 'Using only the direction a rate is listed in, or searching without a visited set, so a cycle of rates never ends.',
        resourceLabel: 'Currency conversion over a rate graph (free; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-currency-conversion-rates',
      },
      {
        id: 'concurrency-limited-task-runner',
        title: 'At most n at once: a queue of async tasks',
        statement: 'Write an async task runner that lets at most n tasks run at once and queues the rest until a slot frees.',
        whatThisMeasures:
          'Whether you keep the count of running tasks right through success and failure, and can tell a runner for tasks that keep arriving from a map over a fixed list.',
        clarifyFirst: [
          'Ask whether tasks arrive over time or as one list, and whether results must keep the input order.',
          "Ask what a failure does: reject that task's promise only, or stop the runner.",
          'Ask whether some tasks should run before others.',
        ],
        strongAnswer: [
          'Keep a queue of pending tasks and a running count; add() returns a promise for that task and calls next().',
          'next() starts tasks while the count is under n; each one lowers the count in a finally and calls next() again, so a failure frees its slot too.',
          'Start each task through Promise.resolve().then(task), so one that throws synchronously still becomes a rejection.',
          'Set it beside a map with a concurrency limit: the map takes a fixed list and returns results in input order, while a runner keeps accepting tasks and settles each one on its own.',
          'The senior account behind this question added follow-ups on tasks streaming in every second with different durations, and on which to run first when several could. Keep pending tasks in a priority queue, and say how low-priority work avoids waiting forever.',
        ],
        commonMiss: 'Lowering the count only on success, so every failure keeps a slot for good, or starting each task the moment it is added.',
        resourceLabel: 'Concurrency-limited map, order-preserving (Premium; checks and a reference solution; a fixed list, not tasks that arrive over time)',
        resourcePath: '/javascript/coding/js-concurrency-map-limit',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Rippling frontend interview preparation plan',
    intro:
      'Seven days, one round each: both shapes of the technical screen, the web fundamentals form, async JavaScript utilities, an image-site design, the algorithm round, and the hiring manager conversation.',
    days: [
      {
        day: 'Day 1',
        focus: "The technical screen's list: fetch a cursor-paged API, add Load more, then infinite scroll with an observer and no scroll listener, inside an hour.",
        artifact: 'A working list and a note of the minute each stage first ran.',
        practice: [
          { label: 'Load more, then infinite scroll: a cursor-paged React list', path: '/react/coding/react-cursor-list-infinite-scroll' },
          { label: 'React fetch and render a list with loading, error and empty states', path: '/react/coding/react-fetch-list-states' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'The other technical screen: a key-value store with begin, commit and rollback, then nested transactions, built in three timed parts.',
        artifact: 'The store, and two sentences on how you would add clients working at the same time.',
        practice: [{ label: 'Key-value store with nested transactions', path: '/javascript/coding/js-kv-store-transactions' }],
      },
      {
        day: 'Day 3',
        focus: 'Web fundamentals: a React form rendered from a data schema, with validation, focus on errors and typed values on submit.',
        artifact: 'A form that passes five edge cases you wrote yourself.',
        practice: [
          { label: 'React form from a schema: fields, validation and submit', path: '/react/coding/react-schema-form-submit' },
          { label: 'Design schema-driven forms for a back-office console', path: '/system-design/schema-driven-admin-forms' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'Async JavaScript: memoize a callback-style function, then a promise version, then a runner that keeps at most n tasks in flight.',
        artifact: 'Three utilities, each with a test that runs on timers.',
        practice: [
          { label: 'Memoize an async function: callbacks, then promises', path: '/javascript/coding/js-memoize-async-callback' },
          { label: 'Concurrency-limited map', path: '/javascript/coding/js-concurrency-map-limit' },
        ],
      },
      {
        day: 'Day 5',
        focus: 'Frontend system design: an image search and download site, timed so the performance part gets its share.',
        artifact: 'A one-page design with the API, the component tree and three performance choices.',
        practice: [
          { label: 'Infinite scroll system design', path: '/system-design/infinite-scroll-list' },
          { label: 'Design a hotel search page frontend', path: '/system-design/hotel-search-page-frontend' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'The algorithm round: currency conversion over a rate graph, then its follow-ups on scale, changing rates and the best rate.',
        artifact: 'A solution and a spoken answer to each follow-up.',
        practice: [{ label: 'Currency conversion over a rate graph', path: '/javascript/coding/js-currency-conversion-rates' }],
      },
      {
        day: 'Day 7',
        focus: 'The hiring manager round: one project told in depth, with its impact, your own part, its measures and its SLAs, checked against the leadership principles.',
        artifact: 'Two stories that pass the drill checks on this page.',
        practice: [{ label: 'STAR stories guide', path: '/guides/behavioral/stories' }],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Rippling frontend interview preparation questions',
    items: [
      {
        question: 'What are the stages of the Rippling frontend interview?',
        answer:
          "Rippling's engineering interview kit lists a technical screen, a departmental screen with the hiring manager, two coding rounds and a system design round, and its kit for all roles adds a recruiter screen and a behavioural panel. In the frontend accounts from 2024 and 2025 the order ran recruiter screen, technical screen, hiring manager, then an onsite of web fundamentals, frontend system design and an algorithm round.",
      },
      {
        question: 'What does the Rippling technical screen ask frontend candidates?',
        answer:
          'One of two tasks in the 2024 and 2025 accounts: a React list fed by an API that grows into infinite scroll, or an in-memory key-value store with transactions. A 2025 senior screen also set an async memoize task. From 2020 to 2022 the first technical round went through JavaScript and CSS fundamentals instead.',
      },
      {
        question: 'What is the Rippling web fundamentals round?',
        answer: 'An onsite React round. Both frontend accounts that describe it, from 2024 and 2025, asked for a form built from data, such as a schema, rather than written field by field.',
      },
      {
        question: 'What does the Rippling frontend system design round cover?',
        answer:
          "Image sites in the 2024 accounts, a search site and a marketplace. The usual frontend design order applies to both, from requirements to optimisations, so set aside time for performance before you start. A 2021 senior loop asked for a component's API instead. Rippling's own design brief is generic: requirements, fault tolerance, availability and scale.",
      },
      {
        question: 'Which JavaScript questions come up at Rippling?',
        answer:
          'Senior accounts from 2025 name async utilities: a memoize for callback-style functions, and a map that keeps only a few tasks running. First rounds from 2020 to 2022 asked about closures, currying, bind, this, hoisting, inheritance, debounce and the order of timers and promises. Question banks also list an event emitter, throttle and flatten. A 2025 comment says frontend rounds no longer ask for polyfills; we could not confirm it.',
      },
      {
        question: 'Can you use AI tools in a Rippling interview?',
        answer:
          'No Rippling page we found sets a rule. Accounts from general engineering loops in 2025 and 2026 describe AI-assisted coding as a format the candidate can opt into, with prep guides from the recruiter, and comments say AI help could be declined. No frontend account mentions AI tools, so check with your recruiter whether your loop offers that format.',
      },
      {
        question: 'Will a Rippling frontend candidate get backend or full-stack questions?',
        answer:
          'Probably. A 2024 candidate for a full-stack role with a frontend focus got the key-value store as the phone screen and a first hiring manager call from a backend team. The one frontend-titled posting open in December 2026 asks for backend experience, and a 2026 senior onsite task expected a frontend change inside a full-stack codebase.',
      },
      {
        question: 'Is a Rippling frontend job remote or in the office?',
        answer: 'Employees who live near an office work there at least three days a week under the current policy, and the frontend-titled posting is on-site in New York, San Francisco or Seattle.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for the Rippling rounds',
    intro:
      "Free tasks for skills the Rippling rounds lean on: the browser API behind infinite scroll, memoization and HTTP caching for the async questions, a bug in someone else's async code, and a tree built from linked records. They are our tasks, not Rippling's.",
    items: [
      {
        label: 'How would you implement lazy loading yourself?',
        description: 'IntersectionObserver from scratch, the piece the list screen leans on.',
        path: '/javascript/trivia/js-lazy-loading-intersection-observer',
      },
      {
        label: 'What is memoization in JavaScript?',
        description: 'Cache keys, what is safe to cache and what is not, before the async version.',
        path: '/javascript/trivia/js-memoization',
      },
      {
        label: 'HTTP caching in frontend',
        description: 'Cache-Control, ETag and 304, for a round that opens with web performance and caching.',
        path: '/javascript/trivia/http-caching-basics',
      },
      {
        label: 'Fix an async race in fetchWithCache',
        description: 'Read async code you did not write and find why a cached fetch returns the wrong result.',
        path: '/javascript/debug/js-debug-async-race',
      },
      {
        label: 'Build a tree from a flat list of nodes',
        description: 'A hierarchy built from linked records, as Rippling loops of 2020 and 2021 asked in the hiring manager round.',
        path: '/javascript/coding/js-build-tree-from-flat-list',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How we collected these questions',
    paragraphs: [
      'We started from what candidates posted in public about their Rippling interviews, and from Rippling\'s careers pages. A row stands for one task, however many accounts describe it. A task that only a prep site\'s list names never counts as an account and is marked as a listing; most such tasks sit in a group of their own, as do the early-career rows.',
      "Behavioural questions keep the kind of loop they come from in their label, since few come from frontend loops. Algorithm rounds from general engineering loops appear only in the notes above. Every row is written in our words, years are given instead of sources, and no candidate's code is used. Rippling's teams and countries run different loops, so treat the list as what candidates met.",
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Rippling practice set',
    copy: 'Premium opens every locked Rippling row and all ten answer guides, and the schema form, the cursor-paged list, the key-value store and the async memoize as tasks with checks and reference solutions.',
    buttonLabel: 'Unlock the full Rippling practice set',
    src: 'company_preview_rippling',
  },
  about: [
    'Rippling frontend interview preparation',
    'Rippling technical screen',
    'Rippling web fundamentals round',
    'Rippling interview process for frontend engineers',
  ],
  indexAnchorLabel: 'Rippling frontend interview questions',
};
