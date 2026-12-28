import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Goldman Sachs frontend interview guide. The reported questions live with the process table
 * (company-interview-processes.ts), and the prompts here are the answer guides of its open first row and its locked
 * rows, in the order the rows appear. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the
 * questions were collected. The research record is docs/references/company-questions/goldman-sachs.md. Open sections
 * (decoders, lens titles, FAQ, free practice, plan focus up to its colon) name a locked row by its topic only and never
 * link its Premium task. Goldman Sachs asks candidates not to share its CoderPad questions. So the rows name the type
 * of a task in our own words, and every story, name, number and line of code here is ours: never copy a task text, a
 * sample or a function name from an account into this file, the process table or a practice task. Nothing here is a
 * confirmed or official Goldman Sachs question.
 */
export const GOLDMAN_SACHS_PREVIEW_TITLE = 'Goldman Sachs Frontend Interview Questions ({#questions} Reported)';
export const GOLDMAN_SACHS_PREVIEW_H1 = 'Goldman Sachs Frontend Interview Questions';
export const GOLDMAN_SACHS_PREVIEW_DESCRIPTION =
  'Goldman Sachs frontend interview: the CoderPad screen, the Superday, where JavaScript and React come up, and {#questions} reported questions from 2018 to 2026.';
export const GOLDMAN_SACHS_PREVIEW_CANONICAL_PATH = '/companies/goldman-sachs/preview';
export const GOLDMAN_SACHS_PREVIEW_TRUST_NOTE =
  'People who interviewed at Goldman Sachs reported these questions. We name the type of each task in our own words, and the examples and answer guides are ours too. This is not an official page of the company, and it has confirmed nothing here.';

export const GOLDMAN_SACHS_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'goldman-sachs',
  label: 'Goldman Sachs',
  title: GOLDMAN_SACHS_PREVIEW_TITLE,
  h1: GOLDMAN_SACHS_PREVIEW_H1,
  description: GOLDMAN_SACHS_PREVIEW_DESCRIPTION,
  canonicalPath: GOLDMAN_SACHS_PREVIEW_CANONICAL_PATH,
  trustNote: GOLDMAN_SACHS_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Goldman Sachs frontend prep guide',
    subtitle:
      'The first real hurdle is a coding screen: two short algorithm tasks, the same kind that backend engineers get. If you pass, three interviews follow, which Goldman Sachs calls the Superday: algorithms, software engineering practices and design. The hiring manager comes after that. Expect more algorithms than React, which comes up mostly in the last two interviews of the Superday. Only three frontend candidates wrote about the interviews after the screen. Eleven of the {#questions} questions are free to read. Begin with the most reported task, the highest average per name: fifteen candidates had it.',
    caveat:
      'Of the {reports} accounts behind this page, 14 name a frontend role. Only three of those describe the interviews after the first screen: one in 2018 and two in 2025. Most of the React questions come from one candidate, who had them in 2026 together with questions on Java. We know much more about the coding screen: more than forty accounts describe it.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2018–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'First the coding screen, then JavaScript by hand, then your own project',
    paragraphs: [
      'Start with the coding screen, even if React is your strong side. Two frontend candidates were turned down in 2025, and both name the algorithms: one a task in the coding screen, the other the algorithm interview after it. Day 1 of the plan covers the highest average per name, our most reported question, and the second smallest number, where one of them failed. Combination sum, where a third candidate ran out of time in 2022, follows on day 2.',
      'Next comes plain JavaScript without documentation. The reported tasks are small: a counter that uses a closure, flatten, filter and reduce, a debounce function. Practise until you can write each one in ten minutes and explain it.',
      'Third, your last project, because the design interview starts from your resume. Choose one feature, write down its test cases, and find one part you would build differently today. This order is our advice.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Where these questions come from',
    paragraphs: [
      'Most of the accounts come from people who applied for full-stack or general engineering roles, and seven come from students. None describes an interview that was only about React.',
      'Nobody has reported how an answer is scored. Six accounts could only be read in part, and two from 2025 may be by the same person. Whether you have an interview on React, only your recruiter can say.',
    ],
  },
  roundSpotlights: [
    {
      id: 'coding-screen',
      kicker: 'Round decoder',
      title: 'The Goldman Sachs CoderPad round: two tasks in a shared editor',
      lede: [
        'You share an editor with an engineer and solve two tasks while you talk. Two accounts from 2021 disagree on the tasks: in one, every technology gets the same ones, in the other, JavaScript has a set of its own.',
        'Your code has to work. Eight candidates had to run it or pass test cases, and three had to talk through their approach before they typed.',
      ],
      facts: [
        {
          label: 'How to use 60 minutes',
          value: 'Our suggestion: five minutes for the start, then 25 for each task: four to plan, 16 to write and five to test. The last five are your reserve.',
        },
        {
          label: 'Language',
          value:
            'Prepare in JavaScript, and settle it with your recruiter. In 2025 one frontend candidate had to use JavaScript, while two other candidates were expected to use Java.',
        },
        {
          label: 'What opens in the editor',
          value: 'The task as a comment, a function to complete and a small test function. In three accounts from 2024 to 2026 the comment suggests that you add tests.',
        },
        {
          label: 'What they look at',
          value: 'The preparation document names problem solving, the quality of your code and communication. It also mentions edge cases and tasks that are described vaguely.',
        },
        {
          label: 'Asked most often',
          value:
            'The highest average per name is in fifteen of our accounts, and trapping rain water in seven. No other coding task is in more than four.',
        },
        {
          label: 'The rule about preparing',
          value:
            'The preparation document expects candidates "not to review CoderPad questions in advance of their interview", and not to share them afterwards. So this page names only the type of each task and repeats no text, data or code from the editor. Practise the type, and if you get a task that you know, say so.',
        },
      ],
      practiceLink: { label: 'Read the open answer guide for the most reported question', fragment: 'average-in-one-pass' },
      processLink: { label: 'See the coding screen in the reported process', fragment: 'goldman-sachs-interview-process-1-stage-coding-screen' },
    },
    {
      id: 'superday',
      kicker: 'Round decoder',
      title: 'The Goldman Sachs Superday: three interviews with a subject each',
      lede: [
        'The company plans these interviews together, on one day or spread over several weeks.',
        'Only the first one is like the coding screen. The other two start from your resume and your past projects.',
      ],
      facts: [
        { label: 'Length', value: 'An hour each in most accounts, 45 minutes each in Dallas in 2020.' },
        {
          label: 'Who is there',
          value: 'Two interviewers at a time in six accounts. The preparation document says that you will not get their names in advance.',
        },
        {
          label: 'Where it can end',
          value:
            'Two candidates in 2026 write that a single interview could end the process. One of them passed the practices interview, was told so two hours later, and failed the next one, on design.',
        },
        { label: 'Notice', value: "One candidate got two days' notice for each interview in 2025. So start with the practices and design part while you wait for the date." },
      ],
      practiceLink: { label: 'Practise binary search, also in a rotated array (free)', path: '/javascript/coding/js-binary-search-toolkit' },
      processLink: { label: 'See the three interviews in the reported process', fragment: 'goldman-sachs-interview-process-1-stage-superday-algorithms' },
    },
    {
      id: 'javascript-and-react-hour',
      kicker: 'Round decoder',
      title: 'JavaScript and React at Goldman Sachs: where they come up, with seven short answers',
      lede: [
        'You meet them in the practices interview, in the design interview and sometimes with the manager: as small functions to write, and as short questions to answer.',
        'The seven short answers below are ours. Add a case from your own work to each, and say when you would not use the thing you describe.',
      ],
      facts: [
        {
          label: 'What was asked',
          value: 'Small functions by hand in 2025, all in the practices interview. In 2026 one candidate had six short questions on React: two in the practices interview, four in the design interview.',
        },
        {
          label: 'What nobody reported',
          value: 'We found no question on CSS or accessibility, and no task to do at home.',
        },
        {
          label: 'Prop drilling',
          value:
            'You hand a value through components that do not need it, so that one far below gets it. Two ways out: create the element where the value is and pass it down as children, or use a context, for example for the signed-in user.',
        },
        {
          label: 'Hooks you have used',
          value:
            'Name three with a case for each: useState for the data on the screen, useRef for a value that needs no render, and useEffect to load the trades of one account, with a cleanup that aborts the old request when the account changes.',
        },
        {
          label: 'Entry point of a React app',
          value: 'The file where the app starts, often main.jsx or index.js, and not App.jsx. It passes one element of the HTML page to createRoot, then calls render with the top component.',
        },
        {
          label: 'Function or class component',
          value:
            'Write new components as functions, because they can share logic through hooks of your own. Still learn to read a class with this.state and componentDidMount: an error boundary has to be a class.',
        },
        {
          label: 'useMemo',
          value: 'It keeps a result until a dependency changes. React may drop the result earlier, so use it only for speed: for slow work, or for an object that you pass to a component wrapped in memo. For a cheap value it only adds code.',
        },
        {
          label: 'Arrow functions',
          value: 'They have no this and no arguments of their own, and you cannot call them with new. They suit callbacks. If a method uses this, write it as a normal function.',
        },
        {
          label: 'Status codes and idempotent requests',
          value:
            '2xx: it worked. 4xx: something is wrong with the request. 5xx: the server failed. Know the pairs that people mix up: 401 (not signed in) and 403 (signed in, but not allowed), 200 (it worked) and 201 (something new was created). A request is idempotent when sending it twice leaves the server as sending it once does: GET, PUT and DELETE are, POST is not.',
        },
      ],
      practiceLink: { label: 'Say which hooks you have used, and when (free)', path: '/react/trivia/react-hooks-youve-used' },
      processLink: { label: 'See the practices interview in the reported process', fragment: 'goldman-sachs-interview-process-1-stage-superday-software-engineering-practices' },
    },
    {
      id: 'manager-and-behaviour',
      kicker: 'Round decoder',
      title: 'The hiring manager and the behavioural questions at Goldman Sachs',
      lede: [
        'The manager comes at the end. Expect your projects, your reasons for leaving, and questions about difficult situations at work. Several of these are about information that you may not share.',
      ],
      facts: [
        {
          label: 'A technical task',
          value: 'Some managers add one: a web app in several languages (2021), a short task in Java (2024 and 2025), the design of a logging service (2026).',
        },
        {
          label: 'It can start with you',
          value: 'One manager in 2025 first asked what the candidate wanted to know. The candidate had questions ready on the department and its software, and was selected.',
        },
        {
          label: 'The four values',
          value: "Client service, partnership, integrity and excellence, says the company's page on its purpose. The questions about information are about integrity.",
        },
        {
          label: 'Finance',
          value: "You need no experience in it, according to the preparation document, but it points you to the financial results. One candidate was asked for last year's revenue in 2026.",
        },
      ],
      practiceLink: { label: 'How to tell a STAR story, with an example for each step (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the hiring manager in the reported process', fragment: 'goldman-sachs-interview-process-1-stage-hiring-manager' },
      drill: {
        note: 'Candidates reported all ten; the words are ours. In the first five, say what you would do. A time when you did it makes the answer stronger.',
        questions: [
          {
            id: 'colleague-takes-the-credit',
            text: 'A colleague takes the credit for your work. What do you do, and how do you work with them afterwards?',
            source: 'Coding screen and manager, 2020 to 2026',
            kind: 'approach',
          },
          {
            id: 'information-you-may-not-share',
            text: 'A client, or your own manager, asks for information they are not allowed to see. What do you do?',
            source: 'Coding screen and manager, 2021 to 2025',
            kind: 'approach',
          },
          {
            id: 'work-left-by-a-colleague',
            text: 'A colleague leaves you with work that is unfinished, or that does not fit your project. What do you do?',
            source: 'Coding screen and manager, 2021 to 2025',
            kind: 'approach',
          },
          {
            id: 'report-with-an-error',
            text: 'A report is already with its readers when you find a mistake in it. What do you do?',
            source: 'Coding screen, 2021 and 2024',
            kind: 'approach',
          },
          {
            id: 'news-about-a-colleague',
            text: "By chance you hear bad news about a colleague's pay or promotion, before they know it. What do you do?",
            source: 'Last round, 2025 and 2026',
            kind: 'approach',
          },
          {
            id: 'decision-you-disagreed-with',
            text: 'Tell us about a policy, a decision or a teammate you disagreed with, and how you went on from there.',
            source: 'Coding screen, 2020 to 2025',
          },
          { id: 'why-goldman-sachs', text: 'Why Goldman Sachs?', source: 'Last round, 2022 to 2026', kind: 'view' },
          { id: 'why-change-so-early', text: 'Why do you want to leave your job, and why so soon?', source: 'Last round, 2022 and 2025', kind: 'view' },
          {
            id: 'ai-tools-in-your-work',
            text: 'How do you use AI tools in your work, and how do you decide whether an answer from them is right?',
            source: 'Design interview and hiring manager, 2026',
            kind: 'view',
          },
          {
            id: 'revenue-and-interest-in-finance',
            text: "Do you know the bank's revenue for last year, and does finance interest you?",
            source: 'Hiring manager, 2026',
            kind: 'view',
          },
        ],
        checks: ['It takes about two minutes out loud.', 'I can say which of the four values it shows.'],
        viewChecks: ['It takes less than a minute to say out loud.', 'It names something concrete: a product, a figure, or a piece of my own work.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What changes with your role',
    intro: "Our advice, not Goldman Sachs'. The groups follow the accounts and the roles that were open in December 2026.",
    items: [
      {
        title: 'Frontend and React roles',
        description:
          'Ask three things on the first call: must it be JavaScript, does an online test come first, and is there an interview on React. If there is one, give React two days of the plan instead of one.',
        practiceFocus: 'Two tasks in JavaScript each evening, the short React questions aloud, and test cases for one feature you built.',
      },
      {
        title: 'Full-stack roles with Java',
        description:
          'We read six open roles that name React or Angular, and five of them also name Java. In 2024 one analyst had used C++ and JavaScript in the first rounds, and then the manager asked for a task in Java. So keep a small set of tasks that you can write in both of your languages.',
        practiceFocus: 'The same two tasks in Java and in JavaScript, then the SOLID principles with an example from each side.',
      },
      {
        title: 'Students and first jobs',
        description:
          'In the second part of the online test you find faults in an app you have not seen before. Choose the Node.js version if JavaScript is your language, and train on code that somebody else wrote. In the video interview you may have only 30 seconds to prepare an answer, so have three stories ready.',
        practiceFocus: 'Reading unfamiliar code with a 45-minute clock, two-minute answers to a camera, and one sentence on why you use React.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides, in the order of the questions above',
    intro: 'FrontendAtlas wrote these guides, not Goldman Sachs, and we ran the code in them. The first guide is open.',
    itemListName: 'Goldman Sachs frontend interview answer guides',
    items: [
      {
        id: 'average-in-one-pass',
        title: 'Highest average per name: keep a sum and a count',
        statement: 'Our example: Mira has 71 and 95 points, Jonas has 80. Mira averages 83, so the answer is 83.',
        whatThisMeasures: 'How you group data, and whether you ask about odd input before a test fails on it.',
        clarifyFirst: [
          'Do you want the exact average or a rounded one?',
          'Do you want the average, the name, or both?',
          'Does a person with a single score count?',
          'Do all scores count, or only the five best of each person, as in High Five?',
        ],
        strongAnswer: [
          'Say the plan first: one pass over the pairs for a sum and a count per name, then one pass over the names for the best average. That is O(n) time and one entry for each name.',
          'Keep the totals in a `Map`. In a plain object, a person called "constructor" would already have an entry.',
          'Start the best value at `-Infinity`. From 0, a list with only negative averages returns 0.',
          'An empty list needs its own line. Ask what it should give: 0, `null` or an error.',
          'If they want a rounded result, round once, at the end, and ask in which direction.',
          'Test one person, three scores for one person, a tie, two negative scores and an empty list.',
          'If only the five best scores count, sort the scores of each person with `(a, b) => b - a` and take the first five. Ask what happens to somebody with four.',
        ],
        commonMiss: '`(average + score) / 2` for each new score. For 90, 60 and 30 that gives 52.5, but the average is 60.',
        resourceLabel: 'Write it with tests: the highest average per name (free)',
        resourcePath: '/javascript/coding/js-highest-average-per-name',
      },
      {
        id: 'water-with-two-pointers',
        title: 'Trapping rain water: two pointers',
        statement: 'Columns with the heights 6, 2, 4, 1, 5 stand in a row. How much water stays between them after rain? Then do it without extra arrays.',
        whatThisMeasures: 'Whether you find the rule for one column first, and then save memory.',
        clarifyFirst: ['Is each column one unit wide?', 'Does the water run off at both ends of the row?', 'May I start with two extra arrays and remove them later?'],
        strongAnswer: [
          'Draw it. Above one column, the water rises to the lower of two heights: the highest column to its left and the highest to its right. Take away the height of the column itself. Here that leaves 3, 1 and 4, so 8.',
          'Get a working version first: one array with the highest column so far from the left, one from the right, and a pass that adds up the differences. That is O(n) steps.',
          'To lose the arrays, put one pointer at each end and keep the highest column that each has seen.',
          'Move the pointer that is on the lower column. The other one stands on the highest column seen so far, so no water runs off on that side. The water above the lower column then depends only on the highest one on its own side, which you already know.',
          'Update the highest column before you subtract. A new highest one then adds 0 and not a negative number.',
          'Test what must give 0: no columns, two columns, a slope, a flat top.',
        ],
        commonMiss: 'Each dip is treated by itself. But between 6 and 5, the column of 4 lies under water too.',
        resourceLabel: 'Trapping rain water, with tests (Premium)',
        resourcePath: '/javascript/coding/js-trapping-rain-water',
      },
      {
        id: 'second-smallest-with-your-own-tests',
        title: 'Second smallest number: two variables, one pass',
        statement: 'Return the second smallest number in a list. Explain your approach before you type, and name the edge cases yourself.',
        whatThisMeasures: 'How you handle an unclear question, and two values in one loop.',
        clarifyFirst: ['For 1, 1, 2, is the answer 1 or 2?', 'What do I return if there is no second number?', 'Can the array be empty, or hold negative numbers?'],
        strongAnswer: [
          'Write down the cases before any code: empty, one number, the same number twice, sorted backwards, negative.',
          'Name the simple way with its price: sort with `(a, b) => a - b`, then take the first number that differs from the smallest. That is O(n log n).',
          'For a single pass, start `min` and `second` at `Infinity`. If a number is smaller than `min`, the old `min` moves to `second` and the number takes its place.',
          'If not, test `n > min && n < second`. So 1, 1, 2 gives 2. If the answer should be 1, test only `n < second`.',
          'Go through 1, 3, 2 aloud. A version that only moves the old minimum along finds nothing here.',
          'If `second` is still `Infinity` at the end, return the value you agreed on.',
        ],
        commonMiss: '`min = nums[0]` and `second = nums[1]` at the start. For 3, 1 the loop has nothing left to do, and the answer is 1 instead of 3.',
        resourceLabel: 'Practise the single pass on the second largest number (Premium)',
        resourcePath: '/javascript/coding/js-array-warm-ups',
      },
      {
        id: 'window-without-repeats',
        title: 'Longest substring without repeats: a sliding window',
        statement: 'Return the length of the longest substring in which no character repeats. For "kayak" it is 3.',
        whatThisMeasures: 'Can you replace two loops by two positions that never go back?',
        clarifyFirst: ['Are "a" and "A" the same? Do spaces count?', 'Can the string be empty, or hold emoji?'],
        strongAnswer: [
          'The window lies between two positions. The right one goes forward one character at a time, the left one jumps when a character repeats.',
          'Keep the last position of each character in a `Map` called `last`. For a character you have seen, move the start: `if (last.has(c)) start = Math.max(start, last.get(c) + 1)`. Then store it: `last.set(c, i)`.',
          'Without `Math.max`, the window in "noon" jumps back, and you get 3 where 2 is right.',
          'After each character, compare `i - start + 1` with the best length so far. Each one is read once, so the cost is O(n).',
          'Test "", "a", "zzzz" and "noon". They give 0, 1, 1 and 2.',
          'Many emoji take two places in a string. `Array.from(s)` counts those as one, but still splits skin tones and flags. `Intl.Segmenter` counts what people see.',
          'For at most k different characters, keep a count for each character in a `Map`. While `map.size` is above k, lower the count of the character on the left, delete it at 0, and move on.',
        ],
        commonMiss: 'The window is emptied at a repeated character. For "tutor" that gives 3, but "utor" has 4.',
        resourceLabel: 'Longest substring without a repeated character, with tests (Premium)',
        resourcePath: '/javascript/coding/js-longest-substring-without-repeating',
      },
      {
        id: 'filter-and-reduce-in-one-task',
        title: 'filter and reduce in one task: the paid orders of each customer',
        statement:
          'Neither account gives the task, so this one is ours: from a list of orders, keep those that are paid and return the total amount for each customer.',
        whatThisMeasures: 'Whether you know what each method returns, and why `reduce` needs a start value.',
        clarifyFirst: ['What should come back: an object, a `Map`, or a list of pairs?', 'What should an empty list give?', 'Can an amount be missing or negative?'],
        strongAnswer: [
          'Say first what each method returns: `filter` a list with the same number of items or fewer, `reduce` whatever you build, here a `Map`.',
          'As one chain: `orders.filter(order => order.paid).reduce(addAmount, new Map())`.',
          '`addAmount(totals, order)` reads the total of this customer, or 0 if there is none, adds `order.amount`, stores it and returns `totals`.',
          '`new Map()` is the start value. Without it, the first order becomes the start, and an empty list throws.',
          'If they ask for the spread operator: `{ ...totals, [name]: sum }` copies everything built so far, in every step. That is slow for a long list with many customers.',
          'One `reduce` with an `if` needs only one pass. The chain of two is easier to read, and both are O(n).',
        ],
        commonMiss: 'Curly braces without `return` in the callback of `reduce`. The second step then gets `undefined` in place of the map, and the code throws.',
        resourceLabel: 'Write reduce yourself (Premium)',
        resourcePath: '/javascript/coding/js-array-prototype-reduce',
      },
      {
        id: 'typeahead-and-late-replies',
        title: 'React typeahead: the list, the pause, the late replies',
        statement: 'Build a search field in React that shows matching suggestions while somebody types.',
        whatThisMeasures: 'Whether an old reply can win over a new one, and whether the field works without a mouse.',
        clarifyFirst: [
          'Do I have the list, or does a server search it?',
          'What does a choice do: fill the field, or open something?',
          'Do you want the keyboard in the first version?',
        ],
        strongAnswer: [
          'Begin with a fixed list, the input in state, and `filter` while rendering. That works after five minutes, and you build the rest on it.',
          'If a server does the search, send the request in an effect that depends on the input, after a timer of 300 ms. Clear the timer in the cleanup, and three quick letters send one request. A `Map` with the last answers saves a request when somebody goes back to a text that was already searched.',
          'A slow answer for "li" can arrive after the one for "lis". Abort the old request in the same cleanup. An aborted `fetch` rejects, so check `signal.aborted` after the `await` and in the `catch`, or typing shows an error.',
          'Keep the query with its results, so that you know which text they belong to. While the next request runs, leave the old list in place and say that a search is running. A list that disappears with every letter flickers.',
          'Show five states: nothing typed, searching, results, no match, failed. Put the words for them into an element with `role="status"`.',
          'Give the input a `<label>`, `role="combobox"`, `aria-expanded` and `aria-controls`. The list gets `role="listbox"`, each entry `role="option"` and an id, and the active entry `aria-selected="true"`.',
          'The focus stays in the input. Arrow keys move `aria-activedescendant`, Enter chooses, Escape closes.',
          'A click on an option takes the focus away first, and the list may close before the click counts. `preventDefault()` on `mousedown` solves it.',
        ],
        commonMiss: 'The debounced function is made in the body of the component. Each render then makes a new one with its own timer, and three letters send three requests.',
        resourceLabel: 'Suggestions from a fake API, with a pause and all states (Premium)',
        resourcePath: '/react/coding/react-debounced-search',
      },
      {
        id: 'runs-of-the-same-letter',
        title: 'String compression: count each run',
        statement: 'Turn "zzzyxx" into "z3y1x2": each run of the same letter becomes the letter and its length.',
        whatThisMeasures: 'The ends of a loop: the first letter, the last run and the empty string.',
        clarifyFirst: ['Can the string hold digits? If so, nobody can turn the result back into the text.', 'If the result is longer than the input, which one do you want?'],
        strongAnswer: [
          'Add 1 for each letter. When `s[i] !== s[i + 1]`, write the letter and the count, and set the count back to 0.',
          'The last run needs no extra code, because `s[i + 1]` is `undefined` after the last letter.',
          'If they want it short, show the regular expression: `s.replace(/(.)\\1*/gs, (run, c) => c + run.length)`. In it, `\\1` means "the same character again", and the flag `s` includes line breaks.',
          'Prepare the reverse function as well. Read a letter, then all digits after it, because "a12" is one letter with a count of twelve.',
          'It is one pass, O(n). The result can be longer than the input: "abc" becomes "a1b1c1".',
        ],
        commonMiss: 'A run is written only when a new letter starts. The last run is then missing, and the result stops at "z3y1".',
        resourceLabel: 'Run-length compression, and back to the text (Premium)',
        resourcePath: '/javascript/coding/js-run-length-compression',
      },
      {
        id: 'busiest-address-in-a-log',
        title: 'Most frequent IP address: count, then collect the ties',
        statement:
          'A log has six lines: three contain the address 203.0.113.9, two contain 203.0.113.10, and one contains 192.0.2.4. The answer is 203.0.113.9.',
        whatThisMeasures: 'Whether you ask about the input and about ties before you count.',
        clarifyFirst: ['Where in a line is the address, and can lines be empty?', 'In a tie, do you want all addresses, and in which order?', 'What should an empty log give?'],
        strongAnswer: [
          '`line.trim().split(/\\s+/)` gives the words of a line, also with a tab or two spaces between them. Skip empty lines.',
          'Count the addresses in a `Map`. That is O(n) time, and one entry for each different address.',
          'Remember the highest count while you go. Then collect all addresses that reach it, and a tie needs no extra code.',
          'If they want a fixed order, sort the addresses. In string order 203.0.113.10 comes before 203.0.113.9, so ask whether that is all right.',
        ],
        commonMiss: 'Only the first address with the highest count is returned. In both accounts, all tied addresses had to be returned.',
        resourceLabel: 'Write it with tests, and two more counts (Premium)',
        resourcePath: '/javascript/coding/js-counting-warm-ups',
      },
      {
        id: 'own-values-as-text',
        title: 'Nested object to string: a function that calls itself',
        statement:
          'Our example: `valuesAsText` turns `{ trip: { from: "Oslo", to: { city: "Bergen", day: 4 } }, seats: 2 }` into "Oslo / Bergen / 4 / 2".',
        whatThisMeasures: 'Can you write a small recursion, and do you know which loops also see inherited properties?',
        clarifyFirst: ['Which separator do you want between the values?', 'Do inherited properties count?', 'What should null, undefined, arrays and dates become?', 'Can an object contain itself?'],
        strongAnswer: [
          'Collect the values in a list and join it once at the end. Then no separator is left over.',
          'Go through `Object.keys(obj)`, which returns own keys only. `for...in` visits inherited properties too, unless you test each one with `hasOwnProperty`.',
          'One line decides: if the value is an object, call the function for it and add everything that comes back. If not, add the value itself.',
          'Test for null first. `typeof null` is "object", and `Object.keys(null)` throws.',
          'Arrays then work without extra code, but a `Date` has no keys of its own and would vanish.',
          'With an object that contains itself, the function calls itself until the stack is full. Keep a `Set` of the objects you are inside of, and throw when one comes up again.',
          'If inherited properties stay out, test that with `Object.create({ hidden: 1 })` and one property of its own. The 1 must not appear.',
        ],
        commonMiss: '`join` on the list without a look at its values. null and undefined turn into empty strings, and two separators stand side by side.',
        resourceLabel: 'Write JSON.stringify, with its rules for null, arrays and dates (Premium)',
        resourcePath: '/javascript/coding/js-json-stringify',
      },
      {
        id: 'balanced-pieces-with-one-number',
        title: 'Balanced strings: one number that goes up and down',
        statement: 'Cut a string of A and B into as many pieces as you can. In each piece, both letters must come equally often: `AABBBABA` gives 3, namely AABB, BA and BA.',
        whatThisMeasures: 'Whether you find the smallest structure that does the job, and can say why it works.',
        clarifyFirst: ['Can the string be empty, and is the answer then 0?', 'Can I rely on the whole string being balanced?', 'Do you want the number of pieces, or the pieces?'],
        strongAnswer: [
          'One number is enough. Add 1 for A, subtract 1 for B, and count a piece each time it is back at 0.',
          'Say why you cut at once: the part so far is balanced, so the rest is too. If you wait, two pieces become one.',
          'Check a second case by hand: `AABABB` gives 1.',
          'The cost is O(n) time and no extra memory. A stack works as well, but it stores letters that you only need to count.',
          'If they want the pieces, remember the last cut and take `text.slice(start, index + 1)`.',
        ],
        commonMiss: 'Trying every place for a cut. That finds the right number too, but it takes far longer than one pass.',
        resourceLabel: 'Write it with tests, and two more counts (Premium)',
        resourcePath: '/javascript/coding/js-counting-warm-ups',
      },
      {
        id: 'combinations-by-backtracking',
        title: 'Combination sum: backtracking step by step',
        statement: 'You get a list of numbers and a target. Return all combinations that add up to the target. A number may be used again and again.',
        whatThisMeasures: 'Whether your recursion ends, repeats no combination, and stays clear to the person who listens.',
        clarifyFirst: ['Are all numbers above 0, and is each one in the list only once?', 'Are 3 + 3 + 5 and 5 + 3 + 3 the same combination?', 'If nothing fits, do you want an empty list?'],
        strongAnswer: [
          'Explain it with 3, 4, 5 and target 11. Take 3: 8 is left. Take 3 again: 5 is left. Take 5, and you are done. Then go back one step and try the next number.',
          'Write `walk(start, left)`. `start` is the position of the first number it may still use, `left` is the amount that is still missing.',
          'At `left === 0`, save a copy, `[...path]`, and return. If you save `path` itself, all results end up empty, because the same array is emptied on the way back.',
          'Return when `left < 0` too, or the walk never ends. If you sort first, the loop can stop at the first number larger than `left` instead.',
          'Pass `i` to the next call, so that a number can come again. No call looks back before `start`, so 3 + 3 + 5 does not come again as 5 + 3 + 3.',
          'After the call, `path.pop()`. Without it, the next combination carries numbers from the last one.',
          'The cost grows exponentially, with up to n choices at each step.',
        ],
        commonMiss: '`i + 1` in the next call, by habit. Each number is then used once, and both answers, 3 + 3 + 5 and 3 + 4 + 4, are gone.',
        resourceLabel: 'Combinations that reach a target, with each number used once (Premium)',
        resourcePath: '/javascript/coding/js-combination-targets',
      },
      {
        id: 'tree-from-preorder-in-one-pass',
        title: 'Search tree from preorder: one pass with an upper limit',
        statement: 'From the list 30, 10, 20, 50, 40, build the tree with 30 at the top, 10 and 50 below it, the 20 below the 10, and the 40 below the 50. Return its root.',
        whatThisMeasures: 'Whether you use the order of the list, instead of looking for the place of each value from the top.',
        clarifyFirst: ['Are all values different?', 'What should an empty list give?', 'How long can the list be?'],
        strongAnswer: [
          'You can insert one value after another. That works, but with a sorted list it takes O(n²) steps.',
          'One pass is enough with `build(max)` and one shared position in the list. If the list has ended, or the next value is larger than `max`, return `null`.',
          'Otherwise make the node and move the position on by one. Then set its left side to `build(node.value)` and its right side to `build(max)`. Start with `build(Infinity)`.',
          'Check the tree in two ways. Read in order (left side, node, right side), the values must come out sorted. Read in preorder, they must give the list again. One check alone misses some wrong trees.',
          'Name the limit: a sorted list makes one long branch. In our test (Node 22), 12,000 values filled the call stack. A loop with its own stack avoids that.',
        ],
        commonMiss: 'The right side is built without a limit. From 30, 10, 50 you then get the 50 under the 10.',
        resourceLabel: 'Write it with tests, and two searches (Premium)',
        resourcePath: '/javascript/coding/js-search-tree-warm-ups',
      },
      {
        id: 'numbers-written-as-text',
        title: 'K-th largest number as a string: compare the length first',
        statement: 'The numbers in a list are strings: `["85", "9", "120", "23"]`. Return the k-th largest one, again as a string: for k = 2 it is "85".',
        whatThisMeasures: 'Do you know where `Number` stops being exact, and can you compare two strings yourself?',
        clarifyFirst: ['How long can a number get?', 'Can it start with zeros or a minus sign?', 'If the same number is in the list twice, does it count twice?'],
        strongAnswer: [
          'Ask about the length first, because it decides everything. `Number` is exact only up to 9007199254740991, which has 16 digits.',
          'Without zeros in front, the longer string is the larger number. If both have the same length, the order of the strings is the order of the numbers.',
          'That fits into one compare function, from large to small: `(a, b) => b.length - a.length || (b > a ? 1 : b < a ? -1 : 0)`. Sort a copy with it and return the entry at `k - 1`. That is O(n log n).',
          'If there can be zeros in front, compare without them: `s.replace(/^(-?)0+(?=\\d)/, "$1")` leaves "0" as it is and also works behind a minus sign. Numbers with a minus sign go behind the others, in the opposite order.',
          '`BigInt` is a fair choice too, and it reads zeros in front and a minus sign by itself. But `sort` cannot use a `BigInt` as the result of the compare function, so compare with `<` and `>` instead of subtracting.',
          'For a long list and a small k, offer a heap that keeps only the k largest: O(n log k). Quickselect needs O(n) on average.',
        ],
        commonMiss: '`Number(b) - Number(a)`. Each short example passes, but some long numbers count as equal, such as 9007199254740992 and 9007199254740993.',
        resourceLabel: 'K-th largest number in a list of strings, with bids that have too many digits for a JavaScript number (Premium)',
        resourcePath: '/javascript/coding/js-kth-largest-number-string',
      },
      {
        id: 'two-searches-in-sorted-data',
        title: 'Two searches on a whiteboard: use the order that is there',
        statement:
          'First, find a value in a binary search tree. Then say whether any number in a sorted array of unique numbers equals its own index, as the 2 does in `[-3, 0, 2, 9]`.',
        whatThisMeasures: 'Whether you use the order that is already there, instead of looking at everything.',
        clarifyFirst: ['Are all numbers in the array whole numbers? The second question depends on it.', 'Is the tree balanced?', 'Is one match enough, or do you want all of them?'],
        strongAnswer: [
          'The tree: a loop that goes left for a smaller value and right for a larger one, and stops at `null`.',
          'Its cost is the height of the tree: about log n if it is balanced, and n if the values came in sorted.',
          'The array: look at value minus index. With different whole numbers in order, that difference never goes down.',
          'So begin in the middle. If the value there is smaller than its index, everything on the left is too small as well, so go right. If it is larger, go left. The cost is O(log n).',
          'Say when this breaks. With equal numbers or with fractions, the difference can go down, and you have to look at both sides.',
        ],
        commonMiss: 'A loop over the whole array for the second question. The answer is right, but the loop ignores that the numbers are sorted.',
        resourceLabel: 'Both searches with tests, and a tree from preorder (Premium)',
        resourcePath: '/javascript/coding/js-search-tree-warm-ups',
      },
      {
        id: 'flatten-and-its-cost',
        title: 'Flatten nested arrays: one level, then any depth',
        statement: 'Flatten an array of arrays with `reduce`. Then write a version for arrays that are nested deeper.',
        whatThisMeasures: 'Can you explain the start value and the price of copying, and end a recursion at the right place?',
        clarifyFirst: ['One level, or all of them?', 'May I use `flat`, or is writing it the point?', 'How long can a row be?'],
        strongAnswer: [
          'Short and right for one level: `rows.reduce((out, row) => out.concat(row), [])`.',
          'Then name the price: `concat` makes a new array at each step. In our test (Node 22, 20,000 rows of two numbers) this took about a second, and one `push` per number about 3 ms.',
          '`out.push(...row)` looks like a good compromise, but it throws if a row is very long. In our test that was at 130,000 items.',
          'For any depth, look at the item: if `Array.isArray(item)` and `depth > 0`, flatten it with `depth - 1`. If not, push it.',
          'The built-in method does one level unless you say more, and `flat(Infinity)` does all.',
          'Test an empty list, an empty row, and a string among the rows. `Array.isArray` leaves "ab" whole, but a `for...of` loop cuts it into letters.',
        ],
        commonMiss: 'No start value. With `push`, the first row then becomes the result, and the input has changed.',
        resourceLabel: 'Flatten an array to any depth (Premium)',
        resourcePath: '/javascript/coding/js-flatten-depth',
      },
      {
        id: 'solid-in-your-own-code',
        title: 'SOLID: five principles, shown in your own code',
        statement: 'Explain the five SOLID principles, show Liskov substitution (the L) in code, and say which of them your project follows and which it does not.',
        whatThisMeasures: 'Whether the five names mean something in code that you wrote, and whether you can criticise that code calmly.',
        clarifyFirst: ['Shall I use classes, or examples from React?', 'All five in short, or one in depth?', 'May I take my current project as the example?'],
        strongAnswer: [
          'One sentence each. Single responsibility: one reason to change. Open/closed: new cases come in as new code. Liskov substitution: a subtype works wherever its parent does. Interface segregation: nobody depends on methods they do not use. Dependency inversion: depend on a contract, not on one concrete class.',
          'Show the L with something small. `preview(format, items)` calls `format.toText(items)`. A new format that throws for an empty list breaks a page that was fine before.',
          'Then repair it: for an empty list, the new format returns an empty text, as the others do. TypeScript does not see such a mistake, because the types fit. So write one test that gives every format an empty list.',
          'Pick one file of your project that follows a principle and one that breaks one. A component that loads, sorts and draws has three reasons to change.',
          'Say what the gap costs today, and why it is still there.',
          'Have two design patterns ready that you really used, with the place in the code, such as an observer for events.',
          'For "one more principle", composition over inheritance is easy to show in React: pass `children` instead of extending a class.',
        ],
        commonMiss: '"My project follows all five." The next question asks where, letter by letter.',
        resourceLabel: 'The five SOLID principles in JavaScript and React (free)',
        resourcePath: '/javascript/trivia/js-solid-principles',
      },
      {
        id: 'test-cases-out-loud',
        title: 'Test cases out loud: eight kinds in a fixed order',
        statement: 'Name the test cases for your last project, out loud. The interviewers keep asking for more.',
        whatThisMeasures: 'Do you see what can go wrong in a system you know, and can others follow you?',
        clarifyFirst: ['The whole project, or one part of it?', 'Cases for the people who use it, or for the code?', 'Shall I say how I would automate them?'],
        strongAnswer: [
          'Choose one flow, and say why: "I take the checkout, because a mistake there costs money."',
          'Go through eight words in a fixed order: normal, empty, limits, wrong input, network, rights, keyboard, small screen. When they want more, take the next word.',
          'Each case has three parts: what is there at the start, what the person does, and what must be true afterwards, on the screen and in the data.',
          'Then add time: a double click on "Pay" (it must book one payment, not two), an answer that comes late, a session that ends halfway, the same page in two tabs.',
          'Say which test catches it: a unit test for the price, a component test for the form, one run in a real browser for the whole flow.',
          'After about eight cases, stop and ask whether you should go deeper.',
          'Finish with a bug that really happened: how it got through, and the test you wrote then.',
        ],
        commonMiss: 'A list of test tools. The interviewers asked for test cases.',
        resourceLabel: 'Find edge cases with a system (free)',
        resourcePath: '/javascript/trivia/js-testing-edge-cases-strategy',
      },
      {
        id: 'balance-point-and-inversions',
        title: 'Balance point and inversions: a running sum and a merge sort',
        statement:
          'Two tasks in two hours. Find the place in a list where both sides have the same sum. Then count the inversions: the pairs in which a larger number comes before a smaller one.',
        whatThisMeasures: 'Whether you find an idea that is still fast on a long list.',
        clarifyFirst: [
          'You cannot ask anybody in an online test, so look in the task itself. Does the number at the balance point belong to neither side?',
          'Can the position be the first or the last one, with a sum of 0 beside it?',
          'How long can the list get?',
        ],
        strongAnswer: [
          'For the balance point, add up everything once. Walk through with the sum on the left; the right side is `total - left - number`. Add the number to the left only after the check.',
          'For the pairs, write the two plain loops first and submit them. HackerRank usually gives points for each test case that passes, so the short lists already count. Then write the fast version, and check it against the loops on small random lists.',
          'The fast version is merge sort, O(n log n). When a number from the right half goes in first, it overtakes all numbers still waiting on the left: add that many.',
          'If both are equal, take the left one. With the wrong comparison, 2, 2, 2 gives 3 pairs instead of 0.',
          'In 2021 the task was to count groups of three numbers that get smaller from left to right. For each middle number, count the larger numbers before it and the smaller ones after it. Then multiply the two counts, and add up the products. One merge sort can count both sides.',
        ],
        commonMiss: 'Time spent on polishing the two loops. A small gain does not help on a long list, but the merge does.',
        resourceLabel: 'Pairs out of order in a long list, and two shorter counts (Premium)',
        resourcePath: '/javascript/coding/js-counting-warm-ups',
      },
      {
        id: 'people-with-filter-map-and-reduce',
        title: 'A list of people: filter, map, then reduce',
        statement: 'Our example: each member of a sports club has a name, a team and an age. Keep the members over 17, add a year to each of them, and group them by team.',
        whatThisMeasures: 'Whether you choose the method that says what you mean, and leave the old list as it was.',
        clarifyFirst: ['One chain, or three separate results?', 'Does everybody get a year older, or only those over 17?', 'What happens to a member without a team?', 'Should the groups be an object, a `Map`, or lists?'],
        strongAnswer: [
          'As one chain: `members.filter(m => m.age > 17).map(m => new Member(m.name, m.team, m.age + 1)).reduce(addToGroup, new Map())`. If the younger ones get older too, `map` comes first, and you have to ask which age the 17 means, the old or the new one.',
          '`addToGroup(groups, member)` looks up the list for this team, starts one if there is none, pushes the member and returns `groups`.',
          'The old list stays as it was, because `map` makes new members. `{ ...m, age: m.age + 1 }` makes a copy too, but the copy is a plain object and no longer a `Member`.',
          'Give `reduce` a start value. Without one, the first member becomes the start, and an empty list throws.',
          'At the end, name `Object.groupBy(members, m => m.team)`. Its keys are strings, which fits the names of teams. `Map.groupBy` keeps numbers and objects as keys.',
        ],
        commonMiss: 'Curly braces without `return` in a callback. Such a `filter` gives an empty list, and such a `map` a list of `undefined`.',
        resourceLabel: 'Group a list by a key, with tests (Premium)',
        resourcePath: '/javascript/coding/js-group-by',
      },
      {
        id: 'anagram-positions-to-highlights',
        title: 'Anagram search, and how to show the matches',
        statement: 'Find each position in a string where an anagram of a second string begins. Then say how you would show the matches on a page.',
        whatThisMeasures: 'Whether you can take an algorithm all the way to something that a person sees.',
        clarifyFirst: ['Is the long string fixed, or does somebody type it?', 'How should matches look that overlap?', 'Do capital letters and spaces count?'],
        strongAnswer: [
          'Slide a window as long as the second string over the first. One letter comes in, one goes out, and a `Map` holds what is still needed.',
          'Keep one more number: how many different letters are off. At 0 you have a match. Each step costs the same, so the search is O(n).',
          '"an" in "banana" matches at 1, 2, 3 and 4. These overlap, so join them into one stretch: the letters at 1 to 5.',
          'Cut the string at the borders of the stretches and put each stretch into a `<mark>`. Do not build HTML from strings, since the input may come from a user.',
          'In React, work out the positions while rendering. A copy in state can fall behind.',
          'Write the number of matches above the result, in an element with `role="status"`, so that a screen reader says it too.',
        ],
        commonMiss: 'One `<mark>` for each position. In "banana", the letters in the middle would then be on the page twice.',
        resourceLabel: 'Valid anagram, the check for one pair of words (Premium)',
        resourcePath: '/javascript/coding/js-valid-anagram',
      },
      {
        id: 'shortest-window',
        title: 'Minimum window: move both ends',
        statement: 'Find the shortest substring that holds all letters of a second string, each as often as it appears there. Write it in JavaScript.',
        whatThisMeasures: 'Whether your counts stay right while both ends of the window move.',
        clarifyFirst: ['Does the order of the letters matter?', 'What do I return if no substring fits?', 'Do capital letters count as different letters?'],
        strongAnswer: [
          'If the second string is empty, return the empty string first. Then count the letters you need in a `Map`, and keep one more number, `missing`, for how many are still to be found.',
          'Move the right end. If the letter was still needed, `missing` goes down. Lower its count in any case; below zero means that you have more than enough.',
          'As long as `missing` is 0, the window fits. Save its two positions if it is the shortest so far, raise the count of the letter at the left end, and move that end.',
          'If that count is now above 0, the letter is needed again, so `missing` goes up.',
          'Try "peppermint" with "ppm" by hand: the answer is "pperm". Both ends only go forward, so the cost is O(n).',
          'Know your loops: `for...of` gives letters and throws on a plain object, `for...in` gives positions as strings, and over a `Map` it does nothing at all, without an error.',
        ],
        commonMiss: 'A `Set` that only tests whether each letter is there. "ppm" needs two of the letter p, and a `Set` cannot count.',
        resourceLabel: 'Minimum window, after the longest common substring (Premium)',
        resourcePath: '/javascript/coding/js-common-substring-and-minimum-window',
      },
      {
        id: 'debounce-then-improve',
        title: 'Debounce: one timer, and improvements that fit the use',
        statement: 'Write `debounce(fn, wait)`. The new function runs `fn` once nobody has called it for `wait` milliseconds. Then make it better.',
        whatThisMeasures: 'Timers and closures first. After that, whether each improvement has a reason.',
        clarifyFirst: ['What is it for: a search field, a window that changes size, a button?', 'Should it run at the start of a burst of calls, at the end, or both?', 'Must somebody be able to stop a waiting call?'],
        strongAnswer: [
          'All calls share one variable: `clearTimeout(timer)`, then `timer = setTimeout(() => fn.apply(this, args), wait)`.',
          'Return a `function` and not an arrow function, so that `this` comes from the caller. The last arguments win.',
          'Name the cost: each call clears one timer and starts another. lodash keeps the time of the last call instead and sets a new timer only when the old one has run out. That saves little, so it is rarely the first thing to improve.',
          'Fit the function to its use. A search field waits for the pause. A "Load more" button runs on the first click and ignores the next ones for a moment.',
          'For a field in which somebody types without a break, add a maximum wait, so that something happens after a second at the latest.',
          'For a search, the pause is half the job. Keep answers you already have, and throw away a late answer to an old query.',
          'In React, create the debounced function once, because a new one in each render has a timer of its own: `const [send] = useState(() => debounce(search, 300))`. `useMemo` is only a cache, and React may empty it. This `search` sees the props of the first render, so pass the text and other changing values as arguments.',
          'Add a `cancel()` that clears the timer, and call it in the cleanup of an effect.',
          'Say where you would take `throttle`: while scrolling you want a steady beat, not one call after the end.',
        ],
        commonMiss: 'A list of improvements nobody needs. The account does not say what the interviewers wanted to hear, so ask what the function is for and improve it for that.',
        resourceLabel: 'An autocomplete engine: pause, cache, late replies, cancel (Premium)',
        resourcePath: '/javascript/coding/js-autocomplete-engine',
      },
      {
        id: 'live-table-design',
        title: 'Live table over millions of rows: the rows in view, then their changes',
        statement: 'A page has to show all rows of a live table, and there are millions of them. Design the system behind it.',
        whatThisMeasures: 'Whether you ask what "all" and "live" mean before you draw boxes.',
        clarifyFirst: [
          'What do people do here: watch the newest rows, look for one, or compare?',
          'How many rows change per second, and how late may a change appear?',
          'By which columns do they sort and filter?',
        ],
        strongAnswer: [
          'Say early that nobody reads a million rows. The server sorts, filters and counts; the browser gets the rows in view and some around them.',
          'Load by key and not by row number: "100 rows after this key". The key is the value people sort by plus a unique id. The database needs an index on these two, with the column people filter by in front. With page numbers, rows repeat when new ones come in above, and go missing when some are deleted.',
          'If the value people sort by changes live, rows jump from one side of the key to the other. So keep the order as it is until the person asks for a new one.',
          'With a key, you cannot jump to row 500,000. If somebody drags the scrollbar that far, load once by row number, which is slower, and go on with the key from there. Browsers also limit the height of an element, Chrome to about 33 million pixels, which is a million rows of 32 pixels each. For a longer table, translate the position of the scrollbar into a row number.',
          'Draw thirty or so row elements and change their content while somebody scrolls. `aria-rowcount` and `aria-rowindex` tell a screen reader how long the table really is.',
          'For the live part, the server has to know which rows you see. Over a WebSocket you send it the filter, the sort order and the key range. Server-sent events do the job too, if a normal request tells the server about each new view.',
          'The server sends the changes in that range and the number of new rows above it. It numbers its messages, so a missing number means a lost message.',
          'On a new view: subscribe, keep the changes that come in, load the rows with their version, then apply the changes that are newer.',
          'Draw the collected changes once per frame. New rows must not push away the line somebody is reading, so show "12 new rows" and let them decide.',
          'Show the age of the data. When a live table stops updating, it still looks normal.',
        ],
        commonMiss: 'The answer starts with WebSocket or polling. First decide which rows travel, then how.',
        resourceLabel: 'Design a console for thousands of live objects (Premium)',
        resourcePath: '/system-design/object-triage-console',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Goldman Sachs frontend interview preparation plan',
    intro:
      'Days 1 to 3 are for the coding screen, days 4 to 6 for the interviews after it. Plan an hour and a half for each day, but two hours for days 3 and 5. If you have only three evenings before the coding screen, do days 1 to 3, with a clock running for two of the tasks. Also prepare your answer to the question about a colleague who takes the credit for your work. If you have already passed the screen, begin with day 4.',
    days: [
      {
        day: 'Day 1',
        focus:
          'Group, count, compare: in an empty JavaScript file, write the function that finds the highest average per name, in 30 minutes and with your own tests. Then find the second smallest number in one pass. If there is time left, change the first function so that only the five best scores count.',
        artifact: 'Two functions in one file, and a list of the edge cases they pass.',
        practice: [
          { label: 'Find the highest average per name', path: '/javascript/coding/js-highest-average-per-name' },
          { label: 'Fix a sort that puts 100 before 20', path: '/javascript/debug/js-debug-numeric-sort' },
          { label: 'Array warm-ups: the second largest number, and two more', path: '/javascript/coding/js-array-warm-ups' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'Two harder tasks, spoken aloud: write trapping rain water, first with two extra arrays and then without them. After it comes combination sum. Talk while you type, as in the interview.',
        artifact: 'Both functions, and for each the case that broke your first version.',
        practice: [
          { label: 'Trapping rain water', path: '/javascript/coding/js-trapping-rain-water' },
          { label: 'Combinations that reach a target', path: '/javascript/coding/js-combination-targets' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          "Strings, and a broken function: compress a string, find the longest substring without repeats, then the shortest window that holds all letters of a second string. End with the broken function, and say what is wrong before you change a line.",
        artifact: 'Three functions of your own, and one sentence on the cause of the fault you repaired.',
        practice: [
          { label: 'Run-length compression, and back to the text', path: '/javascript/coding/js-run-length-compression' },
          { label: 'Longest substring without a repeated character', path: '/javascript/coding/js-longest-substring-without-repeating' },
          { label: 'Longest common substring and minimum window', path: '/javascript/coding/js-common-substring-and-minimum-window' },
          { label: 'Fix a function that cuts a list into pieces', path: '/javascript/debug/js-debug-off-by-one' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'JavaScript without documentation: a counter with a closure, flatten, a list grouped with reduce, and debounce, ten minutes each. Then explain closures, arrow functions, promises and the common status codes aloud.',
        artifact: 'Four small functions from memory, and a list of what you had to look up.',
        practice: [
          { label: 'Flatten an array by one level', path: '/javascript/coding/js-flatten-once' },
          { label: 'Group a list by a key', path: '/javascript/coding/js-group-by' },
          { label: 'Write debounce', path: '/javascript/coding/js-debounce' },
          { label: 'Promises and async/await', path: '/javascript/trivia/js-promises-async-await' },
          { label: 'HTTP status codes and what the page should do with each', path: '/javascript/trivia/http-status-codes' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'React, first in words and then in code: take a minute each for prop drilling, the hooks you have used, the building blocks of React, the entry point, function or class components, and useMemo. Give an example from your own work each time. Then build a search field with suggestions in 40 minutes.',
        artifact: 'Six answers of a minute, and a field that ignores late replies.',
        practice: [
          { label: 'Prop drilling, and how to lift state up', path: '/react/trivia/react-lifting-state-up' },
          { label: 'Which hooks have you used, and when?', path: '/react/trivia/react-hooks-youve-used' },
          { label: 'What is the entry point of a React app?', path: '/react/trivia/react-entry-point-createroot' },
          { label: 'Function or class components', path: '/react/trivia/react-functional-vs-class-components' },
          { label: 'useMemo and useCallback: what each one keeps', path: '/react/trivia/react-usememo-vs-usecallback' },
          { label: 'Autocomplete search field', path: '/react/coding/react-autocomplete-search-starter' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'Your own project: say twenty test cases for one feature in a fixed order. Find one file that follows a SOLID principle and one that breaks one. Then sketch the live table on paper, with the URL from which it loads its rows.',
        artifact: 'A page of test cases, two file names with a reason, and a sketch with arrows.',
        practice: [
          { label: 'Testing strategy: edge cases and boundaries', path: '/javascript/trivia/js-testing-edge-cases-strategy' },
          { label: 'The five SOLID principles in JavaScript and React', path: '/javascript/trivia/js-solid-principles' },
          { label: 'Virtualized list: 10,000 rows, twenty nodes', path: '/react/coding/react-virtualized-list-recycling' },
          { label: 'Path parameter or query parameter?', path: '/javascript/trivia/http-path-vs-query-parameters' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'A rehearsal with a clock: take 60 minutes for a search in a rotated list and a task on a search tree. Explain as you go, and write your own tests. Then say, without code, how two stacks make the back and forward buttons of a browser work. End with the ten questions of the drill.',
        artifact: 'Two solutions that run, notes for three stories, and three questions of your own for the manager.',
        practice: [
          { label: 'Three binary searches', path: '/javascript/coding/js-binary-search-toolkit' },
          { label: 'Search tree warm-ups', path: '/javascript/coding/js-search-tree-warm-ups' },
          { label: 'Text editor with undo and redo (the same two stacks)', path: '/javascript/coding/js-text-editor-undo-redo' },
          { label: 'How to tell a STAR story', path: '/guides/behavioral/stories' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Goldman Sachs frontend interview preparation questions',
    items: [
      {
        question: 'How many rounds does a Goldman Sachs frontend interview have?',
        answer:
          'Five or six in most accounts that reach the end: a coding screen, three Superday interviews and a hiring manager, with an online test in front for some. One engineer had seven rounds in 2021. Another had more than eight by 2025: the first role was filled, and the interviews began again for a second one.',
      },
      {
        question: 'How long does the whole Goldman Sachs process take?',
        answer:
          'It varies a lot. In 2025 one analyst took the online test on 30 March and had the last interview on 19 May. One engineer needed two and a half months from the test to the offer letter in 2021, and another more than seven months for two roles. If you have no answer after two weeks, Goldman Sachs tells you to ask your recruiter.',
      },
      {
        question: 'How hard are the coding questions?',
        answer:
          'More than ten candidates name a level, and most of them say easy or medium. Some coding screens were harder: one US candidate had three tasks in 75 minutes in 2024 and called two of them hard. The most reported one is short: our solution for the highest average per name, on its free page, has fewer than twenty lines.',
      },
      {
        question: 'Does Goldman Sachs ask LeetCode questions?',
        answer:
          'Yes, in the coding screen and in the algorithm interview, also for frontend roles. Our advice: begin with arrays, strings and hash maps, because most of the reported tasks need nothing else.',
      },
      {
        question: 'Will I get React questions?',
        answer:
          'Some candidates did. Two frontend candidates got past the coding screen in 2025: one then had general questions on JavaScript and React, the other only on JavaScript. A third did not get past it. Be ready to explain every tool on your resume.',
      },
      {
        question: 'Is there an online test for frontend roles?',
        answer:
          'At least four frontend candidates had one between 2018 and 2022. One writes that every time limit had to be met, and got the job. Another failed the second task and heard nothing more.',
      },
      {
        question: 'May I use AI tools in the interview?',
        answer:
          'Ask at the start, and be ready to work without them. We found no rule for experienced candidates on the company pages. In one coding screen in 2025, web search for syntax was allowed and AI tools were not. The online test for students has a limited assistant of its own. In 2026 two candidates also had to say how they use such tools in their work.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for the coding screen and the interviews after it',
    intro: 'All nine are free, and Goldman Sachs wrote none of them. The first two fit the coding screen, the third the algorithm interview, and the others what comes after.',
    items: [
      {
        label: 'Find the highest average per name in a list of pairs',
        description: 'The most reported question on this page.',
        path: '/javascript/coding/js-highest-average-per-name',
      },
      {
        label: 'Fix a sort that puts 100 before 20',
        description: 'A broken function to repair, as some candidates get in the coding screen.',
        path: '/javascript/debug/js-debug-numeric-sort',
      },
      {
        label: 'Binary search: sorted array, rotated array and square root',
        description: 'Two accounts from 2025 have the rotated array in the algorithm interview.',
        path: '/javascript/coding/js-binary-search-toolkit',
      },
      {
        label: 'Create a counter function',
        description: 'Closures in their smallest form, and one of the reported tasks.',
        path: '/javascript/coding/js-create-counter',
      },
      {
        label: 'map, filter and reduce compared',
        description: 'Two accounts from 2025 have them in the practices interview.',
        path: '/javascript/trivia/js-map-filter-reduce',
      },
      {
        label: 'Which React hooks have you used, and when?',
        description: 'How to answer with examples from your own work, and not with a list of names.',
        path: '/react/trivia/react-hooks-youve-used',
      },
      {
        label: 'What is the entry point of a React app?',
        description: 'Why App.js is not the full answer, and what the small file before it does.',
        path: '/react/trivia/react-entry-point-createroot',
      },
      {
        label: 'Path parameter or query parameter?',
        description: 'A short question from a design interview in 2025.',
        path: '/javascript/trivia/http-path-vs-query-parameters',
      },
      {
        label: 'What does TypeScript add to JavaScript?',
        description: 'The open role in London asks for JavaScript or TypeScript. The answer also covers when to use an interface or a type.',
        path: '/javascript/trivia/js-typescript-interface-vs-type',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We read public interview accounts from 2018 to 2026: first those from frontend and full-stack roles, then students, then other engineers. In December 2026 we read the company pages listed above and the open roles we could find. For each question you see its years, not its source.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Goldman Sachs practice set',
    copy: 'Premium opens the locked questions with their answer guides, and the practice tasks that go with them.',
    buttonLabel: 'Unlock the full Goldman Sachs practice set',
    src: 'company_preview_goldman_sachs',
  },
  about: ['Goldman Sachs frontend interview preparation', 'Goldman Sachs CoderPad interview', 'Goldman Sachs Superday for engineers', 'JavaScript coding tasks in a live interview'],
  indexAnchorLabel: 'Goldman Sachs frontend interview questions',
};
