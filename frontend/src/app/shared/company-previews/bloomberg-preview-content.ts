import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Bloomberg frontend interview guide. The reported questions live with the process table
 * (company-interview-processes.ts), and the prompts here are the answer guides of its nineteen locked rows: seventeen
 * prompts, two of which each cover a pair of rows. The guide names no source (`sourceDisplay: 'year'`): rows and rounds
 * show the years their accounts give, and the method note says how the questions were collected. The research record is
 * docs/references/bloomberg-questions-and-process-2026-12.md. Open sections (decoders, FAQ, free practice, plan intro)
 * name a locked row by its topic only and never link its practice task. Nothing here is a leaked, confirmed or official
 * Bloomberg question.
 */
export const BLOOMBERG_PREVIEW_TITLE = 'Bloomberg Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const BLOOMBERG_PREVIEW_H1 = 'Bloomberg Frontend Interview Questions';
export const BLOOMBERG_PREVIEW_DESCRIPTION =
  'Bloomberg frontend interview: React builds on a short clock, JavaScript tasks in the phone screen, rounds each team sets and {#questions} reported questions.';
export const BLOOMBERG_PREVIEW_CANONICAL_PATH = '/companies/bloomberg/preview';
export const BLOOMBERG_PREVIEW_TRUST_NOTE =
  "Every row rests on a first-person account of a Bloomberg loop, retold in our words with nothing added. No row is leaked and Bloomberg has confirmed none of them; FrontendAtlas wrote the answer guides. Bloomberg's teams run their own loops, so read a row as what one candidate met with one team in one year.";

export const BLOOMBERG_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'bloomberg',
  label: 'Bloomberg',
  title: BLOOMBERG_PREVIEW_TITLE,
  h1: BLOOMBERG_PREVIEW_H1,
  description: BLOOMBERG_PREVIEW_DESCRIPTION,
  canonicalPath: BLOOMBERG_PREVIEW_CANONICAL_PATH,
  trustNote: BLOOMBERG_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Public Bloomberg prep guide',
    subtitle:
      'Frontend, UI, web and JavaScript accounts from 2019 to 2026 describe an HR screen, a technical phone screen of 45 to 60 minutes that was usually a React build or a JavaScript task, and an onsite of coding, design and manager rounds whose shape each team decides. Below the table sit {questions} reported questions from experienced frontend loops; the short concept questions and the rows that give only a topic are open.',
    caveat:
      'About half of the rows come from accounts of 2020 to 2022, and none from 2023 or 2024: the 2023 posts give a process, or a React round without its task. The 2026 frontend questions come from one phone screen, most accounts are senior, and no early-career frontend loop could be read. A code review round appears only in one candidate\'s own preparation notes from 2026.',
    chips: ['{#questions} reported questions', 'Reported 2019–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'Get a React build working fast, then make the JavaScript screen tasks routine',
    paragraphs: [
      'Start with a React build against the clock. Frontend first rounds from 2020 to 2025 that name a task asked for one: a search box and buttons with state and effects in 2022, a small UI component in 2021, a React question in 2023 that the candidate solved 90% of and was rejected, and in 2025 a React question that needed some algorithmic thinking. Onsites in 2020 asked for two interactive UI components, and one in 2025 for a complicated and lengthy problem in 35 minutes. Practise a build you can get running in the first ten minutes and then extend, because a 2020 candidate was asked to run the code early and to adapt an earlier solution to new specifications.',
      'Then make the JavaScript tasks of the screen routine. Accounts from 2021 to 2026 asked for grouping without a key, Promise.all, allSettled and race, a chain of steps that run in order even when a step finishes on a timer, an async job queue, and a polyfill to write or to read aloud. One 2022 candidate described the phone rounds as maps, sets, strings and arrays rather than LeetCode-style problems, but other screens did set an algorithm problem, so keep a few medium problems warm as well.',
      'Last, prepare the rounds each team sets. Design rounds were frontend-specific in some loops and drifted into databases in another; one web team asked many SEO and accessibility questions; and the HR screen and manager rounds asked why Bloomberg, what you know about it, and about your stack and your work. Ask your recruiter which team you are interviewing with, how many rounds it holds and which language it expects.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Many teams, mostly senior accounts: how far the Bloomberg evidence goes',
    paragraphs: [
      'Behind the table and the rows are {reports} public reports: interview-experience pages and forum posts from 2016 to 2026, a candidate\'s three-part blog series from 2020, and replies by people who went through a loop. Most are senior frontend, UI, web or JavaScript loops, and most of those that give a place are in New York, London or San Francisco. Loops from before 2019 stay in the table only, and the general rows follow the frontend rows in a group of their own, out of the headline count.',
      "Bloomberg's careers pages describe the experienced-hire process and how it assesses candidates; those {official} pages are what Bloomberg itself says. Its JavaScript blog adds, as context rather than interview evidence, that JavaScript powers the Terminal and that the company works on the language's standard. Three things only your recruiter can settle: which team you are interviewing with, how many technical rounds it runs, and whether it expects JavaScript or lets you choose.",
    ],
  },
  roundSpotlights: [
    {
      id: 'react-screen',
      kicker: 'Round decoder',
      title: 'The Bloomberg React screen: a working build on a short clock',
      lede: [
        'Most Bloomberg frontend first rounds that name a task, from 2020 to 2025, asked for a React build in a shared editor, with one engineer and 45 to 60 minutes in all.',
        'The tasks are small and practical; what the accounts stress is how much has to run, and how soon.',
      ],
      facts: [
        {
          label: 'Format',
          value: 'One engineer, 45 to 60 minutes, on HackerRank or CoderPad, sometimes with video. Officially you may pick your language, but a 2026 recruiter said they prefer JavaScript in coding rounds.',
        },
        {
          label: 'What was built',
          value: 'React tasks across a 2022 loop, a small UI component (2021) and a React question with some algorithmic thinking in it (2025). Onsites in 2020 asked for interactive UI components.',
        },
        {
          label: 'How it runs',
          value: 'A 2020 candidate was asked to run the code right away rather than walk through it, and in a later round to adapt the earlier solution to new specifications.',
        },
        {
          label: 'How long',
          value: 'A 2025 onsite gave 35 minutes for a problem the candidate called complicated and lengthy, and a 2023 candidate solved 90% of a React-based question and was rejected.',
        },
        {
          label: 'Where this comes from',
          value: 'Interview-experience pages, forum posts and replies from 2020 to 2025, and a 2020 blog series that describes the rounds in detail.',
        },
      ],
      practiceLink: { label: 'Read the React build answer guide', fragment: 'react-build-on-a-clock' },
      processLink: { label: 'See the technical phone screen in the reported process', fragment: 'bloomberg-interview-process-1-stage-technical-phone-screen' },
    },
    {
      id: 'team-dependent-loop',
      kicker: 'Round decoder',
      title: 'Why no two Bloomberg loops match: each team sets its rounds',
      lede: [
        "Bloomberg's careers pages say no two of its interview processes are exactly alike, and the accounts agree: each team can run its own screen and onsite.",
        'Ask early which team you are interviewing with, because the number of rounds, the language and the third round all follow from it.',
      ],
      facts: [
        {
          label: 'A loop per team',
          value: 'In 2020 a candidate interested in two teams did a separate phone screen and onsite for each, and both teams made offers. In 2025 a team declined a backend-leaning senior with positive feedback because it needed more frontend help.',
        },
        {
          label: 'How many rounds',
          value: 'A 2025 reply counts from two fairly straightforward technical rounds to five or six, depending on the team. A 2022 frontend candidate had algorithms, then JavaScript, HTML and CSS or React on HackerRank, then a round set by the team.',
        },
        {
          label: 'Language',
          value: 'In 2020 one team held a candidate to JavaScript; in 2021 a first screen for a JavaScript role asked for Python; in 2026 a recruiter said they prefer JavaScript in coding rounds.',
        },
        {
          label: 'The team round',
          value: 'In a 2022 web loop the third round brought many questions on SEO and accessibility, and a 2022 reply to another web candidate expected the same.',
        },
        {
          label: 'Where this comes from',
          value: "Bloomberg's careers pages, a 2020 blog series, and forum posts and replies from 2020 to 2026.",
        },
      ],
      practiceLink: { label: 'Practise the accessibility questions of a web team round', path: '/html/trivia/web-accessibility-make-page-accessible' },
      processLink: { label: 'See the team-specific loops in the reported process', fragment: 'bloomberg-interview-process-1-stage-team-specific-loops' },
    },
    {
      id: 'design-round',
      kicker: 'Round decoder',
      title: 'The Bloomberg design round: frontend in some loops, databases in others',
      lede: [
        'Most loops in the accounts had one or two design rounds, from 2020 to 2025: two in a 2020 loop, and two hours in a 2022 London loop.',
        'Whether the round stays in the browser depends on the team, so prepare a client-side design and be ready to talk about the server behind it.',
      ],
      facts: [
        {
          label: 'Frontend-specific',
          value: "A 2022 London candidate was scheduled for a frontend-specific design round, and one candidate's 2026 notes plan a frontend design round in the final stage.",
        },
        {
          label: 'Not only frontend',
          value: 'In a 2022 senior frontend loop the design round went deep into databases, schemas and indexing; in 2025 a candidate found the design round vague; a 2022 recruiter outlined one system design round beside a data-structures round, a frontend round and a behavioural one.',
        },
        {
          label: 'What to prepare',
          value: 'A component and data model for the client, how data loads and stays fresh, uploads and progress, lists that grow large, and what the server must give the client; then the database questions you would ask in return.',
        },
        {
          label: 'Where this comes from',
          value: 'Interview-experience pages and forum posts from 2020 to 2025.',
        },
      ],
      practiceLink: { label: 'Design a web file browser for large shared folders', path: '/system-design/web-file-browser' },
      processLink: { label: 'See the system design round in the reported process', fragment: 'bloomberg-interview-process-1-stage-onsite-system-design' },
    },
    {
      id: 'official-rules-and-ai',
      kicker: 'Round decoder',
      title: "Bloomberg's own interview rules, and where AI comes in",
      lede: [
        "Bloomberg's careers pages ask for open-ended problem solving in a language of your choice, and put fluency ahead of the most optimal answer.",
        'They also say candidates must represent their own abilities, and name AI among the resources that rule covers.',
      ],
      facts: [
        {
          label: 'Officially',
          value: 'Open-ended questions with several possible solutions; paper, whiteboard or laptop; any language you are comfortable with, keeping the role in mind. The pillars are data structures, algorithms, problem solving and communication, with more weight on problem solving and coding fluency than on the most optimal solution.',
        },
        {
          label: 'AI in the interview',
          value: 'The conduct rule on representing your own abilities applies to any resource, AI included. In December 2026 one London candidate, role not stated, had an AI pair-programming interview instead of a LeetCode-style one.',
        },
        {
          label: 'Code review',
          value: "One candidate's 2026 preparation notes plan a first stage of React coding and a code review, and a final round with a frontend code review and a frontend design round. It is that candidate's plan, not a confirmed round.",
        },
        {
          label: 'JavaScript at Bloomberg',
          value: "Bloomberg's JavaScript blog says JavaScript has powered the Terminal for more than 20 years and that the company works on the language's standard, with proposals such as Promise.withResolvers. That is context, not interview evidence.",
        },
      ],
      practiceLink: { label: 'Review a junior\'s code, then rewrite it in one pass', path: '/javascript/debug/js-debug-spoken-prefix-review' },
      processLink: { label: 'See the onsite coding rounds in the reported process', fragment: 'bloomberg-interview-process-1-stage-onsite-coding' },
    },
    {
      id: 'hr-and-managers',
      kicker: 'Round decoder',
      title: 'The Bloomberg HR screen and manager rounds: the questions candidates got',
      lede: [
        'The HR screen opens most loops: officially a video or phone interview with Talent Acquisition, and in a 2026 account a 30-minute call.',
        'After the technical rounds come a manager round and, in some loops, a director or the manager\'s manager, then a final HR call.',
      ],
      facts: [
        {
          label: 'HR screen',
          value: 'Your background, why Bloomberg, what you know about the company, and sometimes salary expectations (2021 to 2026).',
        },
        {
          label: 'Manager round',
          value: "In 2022 a talk about your stack and your work in general, and the team's; in some loops a director or the manager's manager follows.",
        },
        {
          label: 'Final HR call',
          value: 'The last step in loops from 2020 to 2022; in 2020 HR asked which team the candidate preferred.',
        },
        {
          label: 'Where this comes from',
          value: "Bloomberg's careers pages, and forum posts, replies and interview-experience pages from 2020 to 2026.",
        },
      ],
      practiceLink: { label: 'Shape your stories with the STAR stories guide', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the HR screen in the reported process', fragment: 'bloomberg-interview-process-1-stage-recruiter-or-hr-screen' },
      drill: {
        note: 'The questions come from a 2025 recruiter screen for a senior frontend role, a 2021 JavaScript loop, a 2020 phone interview, a 2022 manager round and a 2024 frontend account.',
        questions: [
          { id: 'why-bloomberg', text: 'Why Bloomberg?', source: 'Recruiter screen, 2025', kind: 'view' },
          { id: 'what-you-know-about-bloomberg', text: 'What do you know about the company?', source: 'Recruiter screen, 2025', kind: 'view' },
          { id: 'recent-technical-challenge', text: 'What is a recent technical challenge you faced?', source: 'Phone interview, 2020' },
          { id: 'your-stack-and-work', text: "Talk about the stack you use and your work in general, and the team's.", source: 'Manager round, 2022' },
          { id: 'learning-new-technologies', text: 'How do you usually learn new technologies?', source: 'Frontend account, 2024', kind: 'approach' },
        ],
        checks: [
          'It names the code: what I built, what broke and what I changed, so an engineer has something to ask about next.',
          'It ends with a result someone else could see: a number, a shipped change, or a decision the team made.',
        ],
        viewChecks: [
          "It names something real about Bloomberg's products or engineering, not something any company could hear.",
          'It takes less than a minute to say out loud.',
        ],
      },
    },
  ],
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the locked Bloomberg questions',
    intro:
      'FrontendAtlas, not Bloomberg, wrote an answer guide for each locked row. Each guide ends on a practice task: most run checks on your code and come with a reference solution, one is a system design walkthrough and one a concept answer.',
    itemListName: 'Bloomberg frontend interview answer guides',
    items: [
      {
        id: 'react-build-on-a-clock',
        title: 'Extend a working React app against the clock',
        statement:
          'You get a small React app that already renders a list through a child component. Add a search box that filters it, buttons that change state, and props passed to the child; then take a change request that reshapes what you built, within about 35 minutes.',
        whatThisMeasures:
          'Whether you can read existing code quickly, keep state in the right component, get something running early, and change your own solution without starting over.',
        clarifyFirst: [
          'Ask what the search should match: one field or several, with case and outer spaces ignored or not.',
          'Ask where state should live if a later change needs it, and whether the starter may be restructured.',
          'Ask whether the interviewer wants to see the code running after each step or at the end.',
          'Ask what counts as done when time runs short: the main path working, or every edge case.',
        ],
        strongAnswer: [
          'Read the starter for two minutes before typing: where the list comes from, which component renders a row, and what props it takes already.',
          'Get a first visible change running within ten minutes, a controlled input that filters the list, and keep the app running after every step.',
          'Lift the state that two parts of the screen need into their common parent, and pass the child a value and a callback rather than letting it own a copy.',
          'Name buttons by what they do, show a toggled state with aria-pressed, and give the empty result a line of its own.',
          'Take the change request by asking what stays the same, then change the smallest part: a derived list instead of a second copy of the state, and an effect only where something outside React has to be kept in sync, such as saved data.',
          'Say aloud what you would add with ten more minutes: a debounce if the search calls a server, sorting, or tests for the toggle.',
        ],
        commonMiss:
          'Copying the list into state and filtering that copy, so the filter and the toggles drift apart, or rewriting the starter instead of extending it and running out of time before anything works.',
        resourceLabel: 'Extend a React watchlist with search, toggles and a change request (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-watchlist-change-request',
      },
      {
        id: 'group-by-equivalence',
        title: 'Group an array when all you have is a pairwise test',
        statement:
          'Write a function that groups an array into equivalence classes, given only a function that says whether two items are equivalent. There is no key to group by.',
        whatThisMeasures:
          'Whether you notice that a pairwise test is not a key, keep the output order defined, and can say what the answer means when the test is not a true equivalence.',
        clarifyFirst: [
          'Ask in what order the groups and their members should come out: the order of each group\'s first member, with input order inside it, is a natural default.',
          'Ask whether the test is guaranteed to be an equivalence: reflexive, symmetric and transitive.',
          'Ask how large the input gets, since comparing each item with one member of each group costs O(n × g) calls.',
          'Ask whether a key function could exist, which would turn the task into a Map lookup.',
        ],
        strongAnswer: [
          'Keep a list of groups; for each item, compare it with the first member of each group in order and push it into the first group that matches, or open a new group.',
          'Compare with one representative per group, not every member: for a true equivalence that is enough, and it keeps the call count at most n × g.',
          'Return an empty list for an empty array, one group when the test accepts everything, and single-item groups when it accepts nothing.',
          'Say what a non-transitive test does: the result depends on the order of the input, so name the rule you chose rather than hiding it.',
          'Offer the fast path: with a key function, a Map from key to group is O(n); with the relation given as pairs, union-find.',
        ],
        commonMiss:
          'Comparing each item with every member of every group, or with only the previous item, so the output depends on order or the cost grows to n squared without need.',
        resourceLabel: 'Group an array with only a pairwise test (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-group-equivalence-classes',
      },
      {
        id: 'map-and-set-processing',
        title: 'Process data with Map and Set in plain JavaScript',
        statement:
          'Process a list of records with Map and Set. The account names the tools and not the exact task, so practise the shapes such a round takes: count, remove duplicates, group by a key and compare two lists.',
        whatThisMeasures:
          'Whether you pick the right structure for each step, keep the order you promise, and know how Map and Set compare their keys.',
        clarifyFirst: [
          'Ask what the input looks like and what should come out: a plain object, a Map or an array, and in what order.',
          'Ask how two items count as the same: by value for strings and numbers, or by a field such as an id for objects, since a Set compares objects by reference.',
          'Ask whether ties or missing fields can occur, and what the output should do with them.',
        ],
        strongAnswer: [
          'Count with a Map from key to count, map.set(k, (map.get(k) ?? 0) + 1), and sort the entries once at the end if the top values are wanted.',
          'Remove duplicates with a Set when the values are primitives; for objects, keep a Set of their ids and skip an item whose id is already in it.',
          'Group with a Map from key to array: it keeps insertion order and does not turn the keys 1 and \'1\' into the same string, as an object would.',
          'Compare two lists by putting one into a Set and filtering the other, which is O(n + m) rather than a nested loop, and say what happens to repeated values.',
          'Convert only at the edge: return Object.fromEntries(map) or [...set] when the caller wants plain data, and say why you kept a Map inside.',
          'State the cost of each step and check an empty input, a repeated key and a key such as __proto__ before you finish.',
        ],
        commonMiss:
          'Using a plain object as the map, so the keys 1 and \'1\' collide, or putting objects into a Set and expecting two equal-looking objects to count once.',
        resourceLabel: 'Group an array by a key (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-group-by',
      },
      {
        id: 'flow-step-chain',
        title: 'Run chained steps in order when some finish on a timer',
        statement:
          'Implement a Flow class: step(fn) adds a step and returns the instance, each step receives a next function and the previous step\'s value, and execute(callback) runs the steps in order and passes the last value to the callback.',
        whatThisMeasures:
          'Whether you separate building the chain from running it, and start a step only when the previous one calls next, however late that call comes.',
        clarifyFirst: [
          'Ask whether a step may call next synchronously, later from a timer, or both.',
          'Ask what a second call to next from the same step should do: ignore it, or treat it as an error.',
          'Ask what execute does with no steps, and whether execute may run twice on the same flow.',
          'Ask how an error should travel: next(error), a thrown exception, or neither.',
        ],
        strongAnswer: [
          'Store the steps in an array during step() and return this, so calls chain; run nothing until execute().',
          'In execute, keep an index and a run function: run(value) calls the step at the index with a next that moves the index and calls run with its argument.',
          'Guard each next so a second call does nothing, and start each execute from the first step so two runs do not share an index.',
          'Call the callback with the last value when the index passes the end, and at once with no steps.',
          'Walk through a step that waits 1000 ms before calling next: the next step starts only from inside that call, so the order holds whatever the delays.',
          'Then offer the follow-ups: a run() that returns a promise, errors through next(error), cancellation, and a timeout per step.',
        ],
        commonMiss:
          'Looping over the steps and calling each one at once, so a step that calls next from a timer lets the following steps start before it finishes.',
        resourceLabel: 'Flow class: run step(next) callbacks in order (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-flow-steps-in-order',
      },
      {
        id: 'promise-combinators',
        title: 'Implement Promise.all, allSettled and race',
        statement: 'Implement Promise.all, Promise.allSettled and Promise.race with promises.',
        whatThisMeasures:
          'Whether you know when each combinator settles, keep results in input order, and handle values that are not promises.',
        clarifyFirst: [
          'Ask whether the input is an array or any iterable.',
          'Ask whether the functions should be standalone or attached to Promise.',
          'Ask what an empty input should give for each: all and allSettled resolve with an empty array, and race stays pending.',
        ],
        strongAnswer: [
          'Return a new Promise from each function and wrap every input in Promise.resolve, so plain values and thenables work.',
          'For all: store each value at its index, count the settled ones, resolve when the count reaches the length, and reject on the first rejection.',
          'For allSettled: never reject; store { status: "fulfilled", value } or { status: "rejected", reason } at each index.',
          'For race: settle with whichever input settles first, fulfilled or rejected, by passing resolve and reject straight to each then.',
          'Handle the empty input for all and allSettled before the loop, or the promise never settles.',
          "If time allows, mention Promise.withResolvers, a proposal that Bloomberg's JavaScript blog lists among its standards work, which hands you resolve and reject without a wrapper callback.",
        ],
        commonMiss:
          'Pushing results in the order they arrive instead of storing them by index, or resolving all when a counter is checked before any input settles, so an empty input never resolves.',
        resourceLabel: 'Implement Promise.all (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-promise-all',
      },
      {
        id: 'async-job-queue',
        title: 'Run asynchronous jobs through a queue',
        statement: 'Implement a queue that runs asynchronous jobs.',
        whatThisMeasures:
          'Whether you pin down the contract before coding: how many jobs run at once, what a caller gets back, and what a failure does to the rest.',
        clarifyFirst: [
          'Ask how many jobs may run at once: one at a time, or a limit.',
          'Ask whether add() returns a promise of that job\'s result.',
          'Ask what happens when a job fails: reject its own promise and go on, or stop the queue.',
          'Ask whether the queue needs pause, cancel or a way to know when it is empty.',
        ],
        strongAnswer: [
          'Hold pending jobs in an array and a running count; add() pushes a job with its resolve and reject and calls a next() function.',
          'next() starts jobs while the running count is under the limit, and each job\'s settle handler lowers the count and calls next() again.',
          'Resolve or reject each caller\'s promise with its own job\'s result, so one failure does not stop the others.',
          'Start a job inside a try or with Promise.resolve().then(job), so a job that throws synchronously is still a rejection.',
          'Add an onIdle() promise if the caller needs to know when everything finished, and say how you would test it with jobs on fake timers.',
          'The practice task adds something the account does not mention, a name on each job: keep one queue per name, so jobs under a name run one after another, different names run side by side, and an empty name is dropped from the map.',
        ],
        commonMiss:
          'Starting every job as soon as it is added, so the queue limits nothing, or chaining all jobs onto one promise so the first failure skips every later job.',
        resourceLabel: 'Task scheduler that runs jobs one after another per name, with cancel and clear (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-named-task-scheduler',
      },
      {
        id: 'read-a-polyfill',
        title: 'Read an Array polyfill aloud and say why each line is there',
        statement: 'You are shown the source of an Array method polyfill and asked what it does. Explain it line by line.',
        whatThisMeasures:
          'Whether you know the guard clauses behind the built-in methods well enough to explain code you did not write.',
        clarifyFirst: [
          'Ask which method it polyfills, or say what you infer from the callback\'s arguments and the return value.',
          'Ask whether the interviewer wants the behaviour or the reasons for each guard.',
        ],
        strongAnswer: [
          'Object(this) turns the receiver into an object, so the method also works when called on a string or another array-like with call.',
          'length >>> 0 turns length into an unsigned 32-bit integer: a missing or non-numeric length becomes 0 and a fraction is dropped, so the loop bound is always a whole number.',
          'A check that the callback is a function throws a TypeError early, as the built-in method does.',
          'callback.call(thisArg, value, index, object) passes the optional this argument and the three arguments every Array callback receives.',
          'A k in O check skips holes in a sparse array, which is why forEach never visits an index that was never set.',
          'Then say how forEach, map, filter and reduce differ: what each returns, and that reduce without an initial value takes the first present element.',
        ],
        commonMiss:
          'Reading the loop and the callback but skipping the guards, which are what the question is about.',
        resourceLabel: 'Read an Array polyfill and explain it (free concept answer)',
        resourcePath: '/javascript/trivia/js-array-polyfill-read-and-explain',
      },
      {
        id: 'tabs-with-info-cards',
        title: 'Build tabs that each show their own info cards',
        statement: 'Build tabs in React, each tab with its own set of info cards.',
        whatThisMeasures:
          'Whether you drive the view from data and one piece of state, and build tabs that a keyboard and a screen reader can use.',
        clarifyFirst: [
          'Ask where the tab and card data come from: a fixed array, props or a request.',
          'Ask whether the selected tab should survive a reload, for example in the URL.',
          'Ask whether hidden tabs keep their content mounted or are rendered only when selected.',
        ],
        strongAnswer: [
          'Model the data as an array of tabs, each with an id, a label and its cards, and keep only the selected id in state.',
          'Render a role="tablist" of buttons with role="tab", aria-selected and aria-controls, and one role="tabpanel" with aria-labelledby.',
          'Move between tabs with the arrow keys, with Home and End, and keep only the selected tab in the tab order.',
          'Render the cards of the selected tab from the data, with a stable key per card and an empty state for a tab without cards.',
          'Say what changes if cards load per tab: a loading state, and a check that a late response for an old tab does not overwrite the current one.',
        ],
        commonMiss: 'Keeping a copy of the cards in state for each tab, or building tabs from divs with click handlers only, so a keyboard user cannot reach them.',
        resourceLabel: 'React tabs and multi-view switcher (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-tabs-switcher',
      },
      {
        id: 'date-picker',
        title: 'Build a date picker in React',
        statement: 'Build a date picker in React.',
        whatThisMeasures:
          'Whether you handle the calendar arithmetic, keep the selected and the displayed month apart, and make the grid usable from the keyboard.',
        clarifyFirst: [
          'Ask whether it picks one date or a range, and whether dates before today or past a limit are disabled.',
          'Ask which day starts the week, and in which time zone the date is meant.',
          'Ask whether it opens from a text input that also accepts typing.',
        ],
        strongAnswer: [
          'Keep two pieces of state: the selected date, and the month on display, so moving months does not change the selection.',
          'Build the grid from the first weekday of the month and its number of days, padding the first week, and make each day a button.',
          'Compare dates by year, month and day, not by timestamps, so a time of day or a daylight-saving change does not shift the selection.',
          'Add the keyboard: arrows move by a day or a week, Page Up and Page Down by a month, Enter selects, and Escape closes.',
          'Mark today, the selected day with aria-pressed or aria-selected, and disabled days with aria-disabled, and label the month heading.',
        ],
        commonMiss: 'Building the month with new Date(year, month, day) and timestamps, so a time zone or daylight-saving change shifts days by one, or moving the selection when the user only changes the month.',
        resourceLabel: 'Journey date calendar with month navigation (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-journey-date-calendar',
      },
      {
        id: 'game-of-life-board',
        title: 'Put a React front end on the Game of Life',
        statement:
          'The function that computes the next state is given. Build the React front end: a random first board, the grid, a style for live cells, a button that moves to the next state, and a click that toggles a cell.',
        whatThisMeasures:
          'Whether you treat the board as immutable data, update it in one place, and keep rendering cheap enough for a large grid.',
        clarifyFirst: [
          'Ask how large the board is and whether the size can change.',
          'Ask whether the random source can be injected, so a test can repeat the first board.',
          'Ask whether automatic play is wanted after the step button works.',
        ],
        strongAnswer: [
          'Keep the board as an array of rows in state, created once from the random source with a lazy initial state.',
          'Apply the given next-state function in a functional update, so a fast double click steps twice from the right board.',
          'Toggle a cell by copying only its row and the outer array, never by mutating the board in place.',
          'Render each cell as a button with a label and a pressed state, and style live cells from a class or a data attribute.',
          'For play and pause, keep a running flag in state and let one effect own the interval while the flag is on, clearing it on cleanup; for a large board, memoise rows or draw on a canvas.',
        ],
        commonMiss: 'Mutating the board array and setting the same reference back, so React does not re-render, or calling Math.random during render so the board changes on every update.',
        resourceLabel: 'Game of Life board with a next step and cell toggles (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-game-of-life-board',
      },
      {
        id: 'currying',
        title: 'Turn f(a, b, c) into f(a)(b)(c)',
        statement: 'Write a curry function that turns a function of several arguments into a chain of calls.',
        whatThisMeasures: 'Whether you can collect arguments in a closure and decide, from the function\'s length, when to call it.',
        clarifyFirst: [
          'Ask whether a call may pass several arguments at once, as in f(a, b)(c).',
          'Ask what should happen for a function with default or rest parameters, whose length undercounts.',
          'Ask whether this should be kept for methods.',
        ],
        strongAnswer: [
          'Return a function that collects arguments; when it has at least fn.length of them, call fn with them, otherwise return a function that collects more.',
          'Keep each partial call independent, so f(1) can be reused for f(1)(2)(3) and f(1)(5)(6).',
          'Pass this through with fn.apply(this, args) so a curried method still works.',
          'Say where length fails: default and rest parameters are not counted, so accept an explicit arity.',
          'Give a use: a curried formatter or comparator built once and passed to map or sort.',
        ],
        commonMiss: 'Pushing arguments into one shared array, so reusing a partial call adds to arguments from an earlier chain.',
        resourceLabel: 'Curry function (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-curry-function',
      },
      {
        id: 'photo-upload-client-design',
        title: 'Design the client of a photo upload app with albums and sharing',
        statement: 'Design a web app where users upload photos, group them into albums and share them with others. Focus on the client.',
        whatThisMeasures: 'Whether you scope the client side clearly, design the upload flow for failure, and know what the server has to provide.',
        clarifyFirst: [
          'Ask how many photos an upload holds and how large they are, and whether uploads must survive a reload.',
          'Ask what sharing means: a link anyone can open, or named people with view or edit rights.',
          'Ask which devices matter, and whether albums can hold thousands of photos.',
        ],
        strongAnswer: [
          'Lay out the screens and the state: albums, photos with an upload status, and share settings, kept apart from what the server confirmed.',
          'Upload each file on its own, with progress, retry and cancel; show a local preview from an object URL and release it afterwards; check type and size before sending.',
          'For large files, ask for upload URLs from the server and send parts, so a failed part is resent alone.',
          'Show albums as a virtualised grid of thumbnails at the right sizes, loaded lazily, with the full image only on open.',
          'Treat sharing as permissions the server enforces; the client shows who can see what and never decides it.',
          'Name the server pieces you would ask about, storage, thumbnails and the share links, without designing the database unless the interviewer goes there.',
          'If the round does move to the server, as one 2022 Bloomberg design round moved to databases, sketch tables for users, albums, photos and shares, index photos by album and shares by the person they are shared with, and keep the image files in object storage with only their keys in the database.',
        ],
        commonMiss: 'Uploading every file in one request with no progress or retry, or spending the round on database tables when the question was the client.',
        resourceLabel: 'Image upload and preview component (Premium system design)',
        resourcePath: '/system-design/image-upload-preview',
      },
      {
        id: 'react-data-table',
        title: 'Process a data set and show it in a data grid',
        statement: 'Process a data set in React and show the result in a table built on a component library\'s data grid.',
        whatThisMeasures: 'Whether you keep the data processing out of the render, derive the rows once, and give the grid stable ids and column definitions.',
        clarifyFirst: [
          'Ask what the processing is: filtering, grouping, totals or a join of two sets.',
          'Ask how many rows there are, and whether sorting and paging happen in the grid or on the server.',
          'Ask which grid component is used and which of its features are allowed.',
        ],
        strongAnswer: [
          'Write the processing as a pure function from the raw data to rows, test it on its own, and call it with useMemo keyed on its inputs.',
          'Give every row a stable id and define the columns once, outside the render or memoised, so the grid does not reset.',
          'Format numbers and dates in the column definitions, not in the data, so sorting still works on the raw values.',
          'Show loading, error and empty states around the grid.',
          'Say when you would move processing to the server: large data, or totals that must match what other screens show.',
        ],
        commonMiss: 'Processing the data inside the render on every change, or building rows with index ids, so sorting and selection jump around.',
        resourceLabel: 'React dynamic table (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-dynamic-table',
      },
      {
        id: 'change-existing-game',
        title: "Change a game's existing code without breaking it",
        statement:
          'You get the code of a small game like Minesweeper and a change to make. The account does not say which change was asked, so practise the habits any such change needs.',
        whatThisMeasures:
          'Whether you read code you did not write before you edit it, change the smallest part that does the job, and show that the game still plays.',
        clarifyFirst: [
          'Ask what the change must do and what must stay as it is: the rules, the board size, the way the game is started.',
          'Ask whether you can run the game while you work and whether it has tests.',
          'Ask how much time the change has, so you know whether the main path comes first.',
        ],
        strongAnswer: [
          'Spend the first minutes on a map of the code: where the board state lives, which function opens a cell, how a win or a loss is decided, and what causes a render.',
          'Restate the change as an input and the result you expect, then find the one place in the state or the rules it touches before you look at the markup.',
          'Change the rule first and the display second, and play the game after each step rather than at the end.',
          'Keep the existing names and structure unless they block the change, and say so before you restructure anything.',
          'Try the cases a change to a grid game tends to break: a corner cell, a cell with no neighbours, a restart in the middle of a game, and the last move before a win.',
          'Say what you would test with more time, for example a fixed board that pins down the rule you changed.',
        ],
        commonMiss:
          'Rewriting the game in your own style before the change works, or changing what the board shows without the rule underneath, so the board looks right and plays wrong.',
        resourceLabel: 'Minesweeper with flood opening and flags (free; checks and a reference solution): build it, then change one rule of your own version',
        resourcePath: '/react/coding/react-minesweeper',
      },
      {
        id: 'max-stack',
        title: 'A stack that also returns its largest value, in less space',
        statement: 'Implement Max Stack: push, pop, top and a max that returns the largest value; then reduce the extra space.',
        whatThisMeasures: 'Whether you keep the maximum in step with the stack in O(1) time, and can trade space against simplicity.',
        clarifyFirst: [
          'Ask whether a popMax that removes the largest value is needed, which changes the data structure.',
          'Ask what pop or max on an empty stack should do.',
        ],
        strongAnswer: [
          'Keep a second stack of maxima: push the new value or the current max, whichever is larger, and pop both together; every operation is O(1).',
          'To save space, push onto the max stack only when the value is at least the current max, and pop it only when the popped value equals it.',
          'Mention the single-stack version that stores the difference from the max, and why it is harder to read.',
          'If popMax is needed, move to a doubly linked list with a sorted structure, at O(log n) per operation.',
        ],
        commonMiss: 'Pushing onto the max stack only when the value is strictly greater, so a repeated maximum is lost when the first copy is popped.',
        resourceLabel: 'Min stack and sort a stack (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-min-stack-and-sort-a-stack',
      },
      {
        id: 'next-word-prediction',
        title: 'Predict the next word from training sentences',
        statement: 'Given training sentences, build a predictor that returns the word that most often followed a given word.',
        whatThisMeasures: 'Whether you count followers in one pass, define ties and edges, and keep each prediction cheap.',
        clarifyFirst: [
          'Ask whether words compare without case and without surrounding punctuation.',
          'Ask how ties are broken: the follower seen first is a clear rule.',
          'Ask what an unknown word, or a word seen only at the end of sentences, should return.',
        ],
        strongAnswer: [
          'Split each sentence into words and count, for each word, how often each following word comes next, in a Map of Maps; never link the last word of one sentence to the first of the next.',
          'Track the best follower while counting, or pick it once at the end of training, so predict() is one lookup.',
          'Break ties by first appearance: a Map keeps insertion order, so the first follower with the highest count wins.',
          'Return null for an unknown word or one with no follower.',
          'Then offer the follow-ups: the top k followers, adding sentences later, two words of context, and memory for a large corpus.',
        ],
        commonMiss: 'Joining all sentences into one stream, so the end of one sentence predicts the start of the next, or leaving ties to whatever order an object happens to give.',
        resourceLabel: 'Next-word predictor from training sentences (free; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-next-word-predictor',
      },
      {
        id: 'connect-four-scoring',
        title: 'Find the scoring opportunities on a Connect Four board',
        statement: 'Given an m by n Connect Four board already filled with tokens of two colours, find the scoring opportunities.',
        whatThisMeasures: 'Whether you define the term before coding, scan four directions without double counting, and respect gravity.',
        clarifyFirst: [
          'Ask what a scoring opportunity is: an existing line of four, or a move that would complete one.',
          'Ask whether only playable cells count, the lowest empty cell of each column.',
          'Ask whether lines longer than four count once or several times.',
        ],
        strongAnswer: [
          'Scan from every cell in four directions only, right, down, down-right and down-left, so each line is seen once.',
          'For a move that completes a line, check each column\'s lowest empty cell and count same-colour tokens on both sides in each direction.',
          'Return the opportunities with their cells and colour, so the caller can show them.',
          'Say the cost, O(m × n) for a full scan, and how to update only around the last move in a running game.',
        ],
        commonMiss: 'Checking all eight directions, which finds each line twice, or treating every empty cell as playable when only the lowest one in a column is.',
        resourceLabel: 'Connect Four with wins in every direction (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-connect-four',
      },
      {
        id: 'suspicious-transactions',
        title: 'Flag suspicious transactions from a text log',
        statement:
          'Read transactions from a multi-line string, one per line with a name, an amount, a time and a location, and return the suspicious ones: an amount over 1000, or another transaction by the same name in a different location within 60 minutes.',
        whatThisMeasures: 'Whether you parse defensively, group by person, check a time window in both directions and settle the boundaries before coding.',
        clarifyFirst: [
          'Ask whether exactly 1000 and exactly 60 minutes apart count.',
          'Ask whether both transactions of a pair are flagged, and whether the output keeps the input order.',
          'Ask what to do with a malformed line: skip it, report it, or fail.',
        ],
        strongAnswer: [
          'Parse each line into a record with its line number; collect lines that do not parse in a separate list rather than dropping them.',
          'Flag the amount rule on each record on its own.',
          'Group records by name, sort each group by time, and compare each record with the others within 60 minutes, before and after, flagging both when the locations differ.',
          'Return the flagged records in input order, each once, with every reason that applies.',
          'For large inputs, use a sliding window per name over the sorted times instead of comparing every pair.',
        ],
        commonMiss: 'Checking only the previous transaction, so a pair more than one line apart is missed, or flagging only one side of a pair.',
        resourceLabel: 'Suspicious transactions: flag a text log by amount and location (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-flag-suspicious-transactions',
      },
      {
        id: 'stock-price-stream',
        title: 'Store a stream of stock prices and return each latest price',
        statement: 'Implement a class that takes a stream of stock price updates and returns the latest price of each stock.',
        whatThisMeasures: 'Whether you ask what "latest" means when updates arrive out of order or are corrected, and pick structures that keep each answer cheap.',
        clarifyFirst: [
          'Ask whether each update carries a time, and whether updates can arrive out of order.',
          'Ask what a second update for the same stock and time means: a correction that replaces the first?',
          'Ask whether the highest and lowest price are wanted too.',
        ],
        strongAnswer: [
          'Keep a Map from symbol to its prices by time, and the time of its newest update; latest() returns the price at that time, not the last one received.',
          'Treat a repeat time as a correction: replace the price at that time and update anything derived from it.',
          'For the highest and lowest price under corrections, use two heaps with lazy deletion, or rescan only when a correction removes the current extreme.',
          'Return null for an unknown symbol, treat 0 as a real price, and reject an invalid update without changing state.',
          'Say how you would test it without market data: hand-written streams in order, out of order and with corrections.',
        ],
        commonMiss: 'Returning the last price received as the latest, so a late update for an older time overwrites a newer price.',
        resourceLabel: 'Stock price stream: latest, high and low per symbol (Premium; checks and a reference solution)',
        resourcePath: '/javascript/coding/js-stock-price-stream',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Bloomberg frontend interview preparation plan',
    intro:
      'Seven days, one part of the loop each: a React build against the clock, the JavaScript tasks of the phone screen, async code, a design round, the concept questions, a round your team may set, and the HR and manager conversations.',
    days: [
      {
        day: 'Day 1',
        focus: 'A React build in 35 minutes: extend a small app with a search box, toggles and props, then take a change request, with the app running after every step.',
        artifact: 'A working build and a note of the minute each step first ran.',
        practice: [{ label: 'Extend a React watchlist on a 35-minute clock', path: '/react/coding/react-watchlist-change-request' }],
      },
      {
        day: 'Day 2',
        focus: 'Grouping and data processing in plain JavaScript: Map and Set, then grouping with only a pairwise test, in under 30 minutes each.',
        artifact: 'Two solutions and a spoken explanation of their cost.',
        practice: [{ label: 'Group an array with only a pairwise test', path: '/javascript/coding/js-group-equivalence-classes' }],
      },
      {
        day: 'Day 3',
        focus: 'Async JavaScript: Promise.all, allSettled and race, then a chain of steps that run in order when some finish on a timer.',
        artifact: 'Three combinators and a step chain, each with a test that uses timers.',
        practice: [
          { label: 'Implement Promise.all', path: '/javascript/coding/js-promise-all' },
          { label: 'Flow class: run step(next) callbacks in order', path: '/javascript/coding/js-flow-steps-in-order' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'A React onsite build: a board or a calendar with state you update without mutation, built in 45 minutes.',
        artifact: 'A board that steps and toggles, plus the next three features you would build and why.',
        practice: [
          { label: 'Game of Life board with a next step and cell toggles', path: '/react/coding/react-game-of-life-board' },
          { label: 'Journey date calendar with month navigation', path: '/react/coding/react-journey-date-calendar' },
        ],
      },
      {
        day: 'Day 5',
        focus: 'A frontend design round in 45 minutes: a client with uploads, a large list and data that changes, plus the server questions you would ask back.',
        artifact: 'A one-page diagram with the client state, the upload flow and the failure states.',
        practice: [
          { label: 'Design a web file browser for large shared folders', path: '/system-design/web-file-browser' },
          { label: 'System design blueprint', path: '/guides/system-design-blueprint' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'Concepts out loud and a polyfill: frameworks compared, hooks, context or Redux, this, testing, then explain a polyfill line by line.',
        artifact: 'A two-minute answer for each concept and one polyfill explained without notes.',
        practice: [
          { label: 'Angular vs React vs Vue: how to compare frontend frameworks', path: '/javascript/trivia/js-angular-vs-react-vs-vue' },
          { label: 'Read an Array polyfill and explain it', path: '/javascript/trivia/js-array-polyfill-read-and-explain' },
        ],
      },
      {
        day: 'Day 7',
        focus: 'The conversations and the team round: why Bloomberg, a recent technical challenge, your stack, and the SEO and accessibility basics a web team may ask about.',
        artifact: 'Your drill answers, and three questions for the recruiter: which team, how many rounds, which language.',
        practice: [
          { label: 'STAR stories guide', path: '/guides/behavioral/stories' },
          { label: 'How would you make a page accessible?', path: '/html/trivia/web-accessibility-make-page-accessible' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Bloomberg frontend interview preparation questions',
    items: [
      {
        question: 'What is the Bloomberg frontend interview process?',
        answer:
          "Officially, experienced engineers typically have one or two phone interviews, among them a 45 to 60 minute technical conversation with one engineer, then in-house rounds of about an hour, each with two engineers, from two hours to a full day in all. Frontend accounts from 2019 to 2026 describe an HR screen, a technical phone screen on HackerRank or CoderPad, an onsite of coding, design and manager rounds, and in some loops team matching and a final HR call. Each team can run its own loop, so ask your recruiter which rounds yours has.",
      },
      {
        question: 'Are these real Bloomberg interview questions?',
        answer:
          "A candidate reported each one from their own Bloomberg loop, and the wording is ours. Nothing on the list was leaked, Bloomberg has confirmed none of it, and a row shows what one team asked one candidate, so do not expect the same script.",
      },
      {
        question: 'What happens in the Bloomberg HR round?',
        answer:
          'Officially, a video or phone interview with Talent Acquisition, or a call with HR or an engineer about your interests. Candidates from 2021 to 2026 were asked about their background, why Bloomberg and what they know about the company, and sometimes about salary expectations; a 2026 call took 30 minutes. A final HR call closed some loops from 2020 to 2022.',
      },
      {
        question: 'Does Bloomberg ask LeetCode questions in frontend interviews?',
        answer:
          'Sometimes. A 2022 candidate found the frontend phone rounds practical, not LeetCode-style, and a 2025 frontend screen was a React question that needed some algorithmic thinking. Other loops set algorithm problems: two LeetCode mediums in a 2022 London onsite, and a hard one in 2026, set by a backend engineer in a screen for a senior UI role. General software engineering loops from 2025 and 2026 describe one coding question in the screen and coding and design rounds after it.',
      },
      {
        question: 'Is the Bloomberg frontend interview in React or JavaScript?',
        answer:
          'Mostly React for the builds and JavaScript for the screen tasks. Officially you may pick any language you are comfortable with, but a 2026 recruiter said they prefer JavaScript in coding rounds, one team held a 2020 candidate to JavaScript, and a 2021 screen for a JavaScript role asked for Python. Ask which language your team expects.',
      },
      {
        question: 'What is the Bloomberg final round for frontend engineers?',
        answer:
          "The onsite, in person or virtual, is a set of hour-long rounds, each run by two engineers from the team: React or JavaScript coding, one or two design rounds, and a manager round, sometimes followed by a director or the manager's manager. Some loops then match you with a team, or run a second team's interviews, before a final HR call.",
      },
      {
        question: 'Can I use AI in a Bloomberg interview?',
        answer:
          "Bloomberg's hiring page says candidates must represent their own abilities, and that this covers any resource they use, AI included; it does not describe an interview that allows AI tools. In December 2026 one London candidate, role not stated, had an AI pair-programming interview instead of a LeetCode-style one, so ask your recruiter what your rounds allow.",
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for the Bloomberg rounds',
    intro:
      "Free tasks for the skills Bloomberg's rounds test: a small React build, a polyfill and a Promise helper, the concept questions candidates met, a bug in async code, accessibility for a web team, and the stories behind the HR and manager questions. They are our tasks, not Bloomberg's.",
    items: [
      {
        label: 'React autocomplete search',
        description: 'A small React build with input state and effects, to warm up for the builds of the first rounds.',
        path: '/react/coding/react-autocomplete-search-starter',
      },
      {
        label: 'Implement Function.prototype.bind',
        description: 'A polyfill to write against the clock, with this and arguments handled.',
        path: '/javascript/coding/js-implement-bind',
      },
      {
        label: 'Promise.any (first fulfilled)',
        description: 'A Promise helper with its own settle rule, for practice beside the combinators a screen may ask for.',
        path: '/javascript/coding/js-promise-any',
      },
      {
        label: 'Angular vs React vs Vue in an interview',
        description: 'How to compare frontend frameworks with criteria instead of taste, the question three accounts report.',
        path: '/javascript/trivia/js-angular-vs-react-vs-vue',
      },
      {
        label: 'Which React Hooks have you used?',
        description: 'Short spoken answers on hooks, for the concept questions of a phone screen.',
        path: '/react/trivia/react-hooks-youve-used',
      },
      {
        label: 'Fix an async race in fetchWithCache',
        description: 'A piece of async JavaScript to debug, for practice reading code you did not write.',
        path: '/javascript/debug/js-debug-async-race',
      },
      {
        label: 'How would you make a page accessible?',
        description: 'For the SEO and accessibility questions a web team may ask in its own round.',
        path: '/html/trivia/web-accessibility-make-page-accessible',
      },
      {
        label: 'STAR stories guide',
        description: 'For why Bloomberg, a recent technical challenge and the manager round.',
        path: '/guides/behavioral/stories',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How we collected these questions',
    paragraphs: [
      'We read first-person accounts of Bloomberg loops that candidates made public: interview-experience pages, forum posts and their replies, and a blog series. A question is listed when an account says enough about it to practise; a summary on a prep site or a tag in a question bank can back an account up but never makes a row on its own. Accounts from before 2019 inform only the process table, and general coding problems, whatever the role, appear in a group of their own.',
      "Each row shows the year its account gives for the interview or, when it gives none, the year the account was posted. Each row is in our own words, and no candidate's code or sample answer is reproduced. We also read Bloomberg's careers pages on the experienced-hire process and on how it hires, and its JavaScript blog for context. Teams differ, so take the list as what candidates met, not as a fixed set.",
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Bloomberg practice set',
    copy: 'Premium opens each locked Bloomberg row with its answer guide, and the React build with a change request, the grouping, step-chain, Game of Life and stock-stream tasks with checks and reference solutions.',
    buttonLabel: 'Unlock the full Bloomberg practice set',
    src: 'company_preview_bloomberg',
  },
  about: [
    'Bloomberg frontend interview preparation',
    'Bloomberg frontend phone screen',
    'Bloomberg interview process for frontend engineers',
    'React coding interview on a short clock',
  ],
  indexAnchorLabel: 'Bloomberg frontend interview questions',
};
