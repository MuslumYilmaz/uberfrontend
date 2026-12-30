import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Okta frontend interview guide, with Auth0. The reported questions live with the process table (company-interview-processes.ts),
 * and the prompts here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names
 * no source (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the
 * questions were collected. The research record is docs/references/company-questions/okta.md. Open sections (decoders, lens
 * titles, FAQ, free practice, plan focus up to its colon) name a locked row by its topic only and never link its Premium task.
 * Nothing here is a leaked, confirmed or official Okta question.
 *
 * Each fact is told once. Eight rows from one candidate, India and the missing offers: hero caveat. How much was read, and what
 * the interview guidelines leave open: sourceBoundary. Turned down for JavaScript: hero, and the row on memory for its second
 * half. Algorithms beside React and JavaScript: third study priority, with the count in the FAQ. TypeScript:
 * second decoder and the FAQ on open jobs; nobody reports a question on tests or accessibility. Lengths: FAQ. An announced interview that became another one, and questions on databases for a
 * Staff frontend job: fourth decoder. Homework: the second and third list of the process table. The short answers to the open
 * rows on theory and to the list that sorts and filters stand in the first two decoders. The behavioural questions of the
 * process entry and the drill hold different questions. The two rules for the board that the candidates give are left out on
 * purpose: the page tells the reader to ask. An answer guide whose task is made up by us starts its statement with "Our example:".
 */
export const OKTA_PREVIEW_TITLE = 'Okta Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const OKTA_PREVIEW_H1 = 'Okta Frontend Interview Questions';
export const OKTA_PREVIEW_DESCRIPTION =
  'Okta frontend interview: a React board of cells, code with promises to read, design questions on sign-in, and {#questions} reported questions.';
export const OKTA_PREVIEW_CANONICAL_PATH = '/companies/okta/preview';
export const OKTA_PREVIEW_TRUST_NOTE =
  'These questions come from people who had an interview at Okta or Auth0 and wrote about it. We put them into new words, and we wrote the answer guides. The company has not confirmed any of this.';

export const OKTA_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'okta',
  label: 'Okta',
  title: OKTA_PREVIEW_TITLE,
  h1: OKTA_PREVIEW_H1,
  description: OKTA_PREVIEW_DESCRIPTION,
  canonicalPath: OKTA_PREVIEW_CANONICAL_PATH,
  trustNote: OKTA_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Okta frontend prep guide',
    subtitle:
      'Learn JavaScript as well as React for this interview. A candidate for an SDE-2 (mid-level) frontend job felt good about the React task and the design, and was turned down for weak basics in JavaScript. So begin tonight with the five short pieces of code under "JavaScript at Okta", and say aloud what each one prints. Then build question 1, a board of cells in React, in 30 minutes. This page also covers Auth0, which belongs to Okta.',
    caveat:
      'One candidate gave 8 of the {#questions} questions. The frontend candidates of 2025 and 2026 who name a place were all in India, and none of them reports an offer.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2017–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'What to practise first',
    paragraphs: [
      'First, asynchronous JavaScript: questions 8 to 10 and 12. You need it for the code that you have to read, and for each request in a React task.',
      'Second, small React builds in which you talk while you type: questions 1 to 3 and 6. Write down the rule of the task first.',
      'Third, one easy or medium algorithm task and one design: questions 14 and 17. The first coding interview can have an algorithm task and React or JavaScript in the same hour.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much we could read, and about which jobs',
    paragraphs: [
      'Eleven of the {#questions} questions rest on posts that we read in full, by three frontend candidates: SDE-2, Senior and Staff. Most of the others rest on short extracts. Cross-site scripting, in the general group, rests on a single line. We also saw only an extract of Okta\'s interview guidelines, and we found no page with the interview steps for experienced engineers.',
      'The three questions in the group "General engineering loops" and all behavioural questions come from general, full-stack or Node.js jobs.',
    ],
  },
  roundSpotlights: [
    {
      id: 'the-javascript-questions',
      kicker: 'Round decoder',
      title: 'JavaScript at Okta: five pieces of code to read, and three short answers',
      lede: [
        'The five examples are ours, and each one trains one rule.',
        'Write down your order for each example, and say the reason for each line. The results stand below example 5. In the examples, log stands for console.log.',
      ],
      facts: [
        {
          label: 'How to read the code',
          value:
            'First run the normal lines from top to bottom. An async function runs up to its first `await`, and the function inside `new Promise` runs too. Then run all microtasks, the oldest first. These are the callbacks of `then` and the code after an `await`. Then run one timer, and after it all new microtasks.',
        },
        { label: 'Example 1', value: "`log('A'); setTimeout(() => log('B')); Promise.resolve().then(() => log('C')); log('D');`" },
        { label: 'Example 2', value: "`async function save() { log('A'); await null; log('B'); } save(); log('C');`" },
        { label: 'Example 3', value: "`new Promise((resolve) => { log('A'); resolve(); log('B'); }).then(() => log('C')); log('D');`" },
        { label: 'Example 4', value: "`Promise.reject('A').catch((e) => log(e)).then((v) => log(v));`" },
        { label: 'Example 5', value: "`setTimeout(() => { log('A'); Promise.resolve().then(() => log('B')); }); setTimeout(() => log('C'));`" },
        { label: 'Result 1', value: 'A, D, C, B. The callback of the promise runs before the timer.' },
        { label: 'Result 2', value: 'A, C, B. The code after `await` waits, and the script goes on.' },
        { label: 'Result 3', value: 'A, B, D, C. The call of `resolve` does not stop the function.' },
        { label: 'Result 4', value: 'A, undefined. After `catch` the chain goes on, and `log` returned nothing.' },
        { label: 'Result 5', value: 'A, B, C. The microtask runs between the two timers.' },
        {
          label: 'Short answer: the event loop',
          value:
            'JavaScript finishes one piece of code before it begins the next. Clicks, timers and answers from the network wait in a queue of tasks, and callbacks of promises in a queue of microtasks. After each task the browser empties the microtask queue, and only then takes the next task. So in example 1, C comes before B.',
        },
        {
          label: 'Short answer: then or await',
          value:
            "Both wait for the same promise. With `then`, the next step is a callback, and errors go to `catch`: `getUser().then((user) => getClub(user.clubId))`. With `await`, the code reads from top to bottom, and errors go to `try` and `catch`. Start independent requests first, and then wait for all with `await Promise.all`. With a synchronous request, the whole page stands still until the answer is there.",
        },
        {
          label: 'Short answer: debounce or throttle',
          value:
            'Debounce waits until the calls stop, for example 300 ms after the last key in a search field. Throttle lets one call through per period, for example every 100 ms while the user scrolls.',
        },
      ],
      practiceLink: { label: 'One more: a promise, a microtask inside it, and a timer (free)', path: '/javascript/trivia/js-event-loop-nested-microtask-output' },
      processLink: { label: 'See the coding interview in the reported process', fragment: 'okta-interview-process-1-stage-coding-interview' },
    },
    {
      id: 'the-react-hour',
      kicker: 'Round decoder',
      title: 'The React task: a plan for 45 minutes, and a list that stays fast',
      lede: [
        'The SDE-2 candidate names three things that counted: clear state, few extra renders and the explanation.',
        'The plan is ours: 30 minutes to build, and 15 to ask and to explain.',
      ],
      facts: [
        {
          label: 'Rule and example: 5 minutes',
          value:
            'If there is code already, look at it first and say what it does. Repeat the rule of the task in your own words and test it on a tiny case. Ask what happens to the old values when the size or the data changes.',
        },
        { label: 'Smallest version: 10 minutes', value: 'Draw fixed data first, and make one click work.' },
        {
          label: 'State: 15 minutes',
          value:
            'Keep only what a click or a server gives you. Work out the rest while you draw: a sum, a count, the filtered list. When the new value needs the old one, give the setter a function: `setCount((old) => old + 1)`. Two updates in one handler, or one after an await, would otherwise start from the same old value.',
        },
        { label: 'Keys and names: 5 minutes', value: 'In a list whose order can change, the key is an id and not the index. Give each button a name that a screen reader can say.' },
        {
          label: 'Speed and talk: 10 minutes',
          value: 'Say which components render after a click, and whether that is too much for this size. Then name the next step, and say that you would measure first.',
        },
        {
          label: 'Short answer: a list that sorts and filters',
          value:
            'Four things are state: the rows from the API, loading or error, the search text and the order. The visible rows are not: filter and sort them while you draw. Use `toSorted`, because `sort` changes the list that you call it on. Show a line for loading, for an error and for "nothing found".',
        },
        {
          label: 'What to say about its speed',
          value:
            'In our test with 10,000 rows, drawing them all took over a second. The filter and the sort took about 20 ms. So first draw fewer rows: pages, or only the rows on the screen. Then add `useMemo`, so that a click somewhere else does not sort again. If the data is too large for the browser, let the server sort and filter.',
        },
        {
          label: 'Questions on how React works',
          value:
            'One candidate says to expect them, and small details of TypeScript too. Know at least three answers. A change of state starts a render of the component and of the components inside it. An effect connects a component to something outside React, such as a timer. A key tells React which item is the same one after the order has changed.',
        },
      ],
      practiceLink: { label: 'Practise with a clock: a wall of n by n lockers (free)', path: '/react/coding/react-locker-grid' },
      processLink: { label: 'See the second coding interview in the reported process', fragment: 'okta-interview-process-1-stage-second-coding-interview' },
    },
    {
      id: 'the-design-interview',
      kicker: 'Round decoder',
      title: 'The design interview: a whole platform, or only one login',
      lede: [
        'Candidates got either a whole platform or only the HTTP requests of a login. So ask first where the task ends, and which part the interviewer wants to talk about.',
      ],
      facts: [
        {
          label: 'The first five minutes',
          value:
            'Write down who uses it, what they do most, and one number that decides something. Our example: a page is read 2,000 times a minute and changes twice a day. Then the server builds the page once per change, and not once per reader.',
        },
        {
          label: 'For a whole platform',
          value:
            'Follow one article from the button "Publish" to the screen of a reader. Say where it is stored, who builds the page, which copies exist on the way, and how each old copy goes away. For each choice, name a second way and what you lose without it.',
        },
        {
          label: 'For one login',
          value: 'Take the requests one by one. Say what each one sends, what comes back, and what the user sees when it fails.',
        },
        {
          label: 'Words from the world of sign-in',
          value:
            'Okta and Auth0 sell sign-in to other companies. A session is what the server remembers about a signed-in user. OAuth lets an app do something for you without your password. OpenID Connect also tells the app who you are. SAML also says who you are, in XML, and is common in large companies.',
        },
      ],
      practiceLink: { label: 'Practise: a help center with few writers and many readers (free)', path: '/system-design/help-center-publishing' },
      processLink: { label: 'See the design interview in the reported process', fragment: 'okta-interview-process-1-stage-design-interview' },
    },
    {
      id: 'manager-and-behaviour',
      kicker: 'Round decoder',
      title: 'The manager interview, and what to ask your recruiter',
      lede: [
        'An Okta employee wrote in 2026 that the interviews are not very standardised. So put these questions to your recruiter as early as you can.',
      ],
      facts: [
        {
          label: 'Ask your recruiter',
          value: '"Which team is this job for? What is the subject of each interview, and in which ones do I write code? Which tool will we use, and may I try it before?"',
        },
        {
          label: 'The subject can still change',
          value:
            'In 2025, a full-stack candidate was told to expect a frontend design and a backend design. Both turned into coding tasks. So keep one coding exercise for the day before a design interview.',
        },
        {
          label: 'A question outside your field',
          value:
            'A Staff Frontend candidate got questions about databases and message queues in 2026. Say what you know, and then what you would ask first. Our example: "I have used a queue, but not run one. What happens to a message when its reader crashes?"',
        },
        {
          label: 'A situation at work',
          value:
            'First limit the damage, for example take the release back. Then tell your lead and the people who wait. Then find the cause, and change what let it happen.',
        },
        {
          label: 'The four values',
          value:
            'The careers page names "Love our customers", "Always secure. Always on.", "Build and own it" and "Drive what\'s next". Have an example from your own work for two of them.',
        },
      ],
      practiceLink: { label: 'Situation, task, action, result: how to tell a story (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the manager interview in the reported process', fragment: 'okta-interview-process-1-stage-manager-interview' },
      drill: {
        note: 'Three questions to answer aloud. The first one is ours. Candidates reported the other two, without a year.',
        questions: [
          {
            id: 'a-friday-evening',
            text: 'It is Friday evening. After your release, the users of one customer cannot sign in. What do you do?',
            source: 'Our question. A full-stack candidate got situations from work in 2025',
            kind: 'approach',
          },
          {
            id: 'what-you-look-for',
            text: 'What do you want from this job?',
            source: 'Principal UI engineer, United States',
            kind: 'view',
          },
          {
            id: 'conflict-in-your-team',
            text: 'Tell us how you led a team, and how you handled a conflict in it.',
            source: 'Senior full stack, Auth0',
          },
        ],
        checks: ['The story takes two minutes or less.', 'It names no customer and no confidential number.'],
        viewChecks: ['I can say it in one minute.', 'It names one fact about this team or its product.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your level at Okta',
    intro: "Our advice, not Okta's.",
    items: [
      {
        title: 'SDE-2 Frontend',
        description:
          'This level had a design interview too, so do not leave it out. Say each short answer under "JavaScript at Okta" with an example from your own code.',
        practiceFocus: 'Days 1, 2 and 3 of the plan, then question 17 on day 5.',
      },
      {
        title: 'Senior Frontend or full stack',
        description:
          'Practise with code that is not yours, and explain while you type. For full stack, ask which language the server uses: the job ads name Node.js and Java equally often.',
        practiceFocus: 'Days 1, 4 and 6 of the plan. For Node.js, add question 12.',
      },
      {
        title: 'Staff Frontend',
        description:
          'Draw the largest frontend that you were responsible for, and mark the parts that other teams use. Write down how a new version reaches them, and one decision that you would take back.',
        practiceFocus: 'Days 1, 3, 5 and 7 of the plan, with your drawing beside you.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'The first question and each locked one has a guide. It gives you a task to try, questions for the interviewer, the steps of a good answer, and one mistake to avoid. A task that begins with "Our example" is made up by us, and so are all names and data.',
    itemListName: 'Okta frontend interview answer guides',
    items: [
      {
        id: 'cells-in-one-flat-list',
        title: 'A board of cells: one flat list, and one rule outside the component',
        statement:
          'Our example: a board of `n` by `n` empty cells. A click on an empty cell writes how many other cells of its row are still empty. A click on a filled cell empties it.',
        whatThisMeasures: 'Turning a rule into state without storing the same thing twice.',
        clarifyFirst: [
          'What happens to the numbers when the user changes `n`?',
          'Do the other cells keep their numbers when one cell is emptied?',
          'What is the largest board you expect?',
        ],
        strongAnswer: [
          'Keep one flat list: `const [cells, setCells] = useState(() => Array(n * n).fill(null))`. `null` means empty, because 0 is a real value here.',
          'The row of cell `i` begins at `start = i - (i % n)`. Its cells are `cells.slice(start, start + n)`.',
          'An input field gives you text. Turn it into a number first, or `start + n` joins two texts: `3 + \'3\'` is "33". Refuse 0 and 1.5.',
          'Write the rule as a function `press(cells, i, n)` outside the component, and test it without a click. A filled cell becomes empty: `cells.with(i, null)`. For an empty one, count the `null` values in its row and subtract 1, because the cell itself is one of them.',
          'Call it as `setCells((old) => press(old, i, n))`. The click handler then does not read `cells`, so `useCallback` with the list `[n]` can keep one handler for the whole board. Each cell calls it with its own `i`.',
          'Talk about renders. On a board of 8 by 8, a click renders all 64 cells again. With `memo` around the cell and that one handler, only one. For 64 cells you can leave it out.',
          'Change `n` and the list in the same handler. An effect that repairs the list later draws one wrong board first.',
          'CSS makes the columns: `gridTemplateColumns: \'repeat(\' + n + \', 40px)\'`. Each cell is a `button` with a name such as "Row 1, column 3, empty".',
        ],
        commonMiss:
          'The test for a filled cell is `if (cells[i])`. In a row of three, the third click writes 0. The next click on that cell should empty it, but the test takes 0 for empty. The code finds no `null` in the row and writes -1. The right test is `cells[i] !== null`.',
        resourceLabel: 'Why a value that you can work out should not be state (free)',
        resourcePath: '/react/trivia/react-derived-state-anti-pattern',
      },
      {
        id: 'one-timer-for-each-message',
        title: 'A toast: each message has its own id and its own timer',
        statement:
          'Our example: a photo app shows "Album saved" for four seconds. A second message can come while the first is still there. The user can close each one, and a message waits while the pointer is on it.',
        whatThisMeasures: 'Connecting a timer to the right message, and cleaning it up.',
        clarifyFirst: [
          'Can several messages be on the screen, and how many at most?',
          'Does an error close by itself too, or does it stay?',
          'Which other parts of the app must be able to show a message?',
        ],
        strongAnswer: [
          'The state is a list of `{ id, text }`. The id is a counter in a ref, `nextId.current++`, because two messages can have the same text.',
          '`close(id)` keeps all others: `all.filter((t) => t.id !== id)`. Wrap it in `useCallback`, or each new message starts all timers again.',
          'Each `Toast` has one effect: `const timer = setTimeout(() => onClose(id), 4000)`. Its cleanup is `clearTimeout(timer)`.',
          'Two states stop the timer, `hover` for the pointer and `focus` for the keyboard. The effect begins with `if (hover || focus) return` and depends on `[id, onClose, hover, focus]`. Only when both have ended do the four seconds begin again.',
          'Other components get a function `show(text)` from a context, for example with `useToast()`. They know nothing about the list.',
          'The list is on the page from the start and has `aria-live="polite"`. A screen reader then reads only the new message. With `role="status"` it may read the whole list again. An error needs `role="alert"` and no timer.',
          'Each button for closing has its own name: `aria-label={\'Close: \' + text}`.',
        ],
        commonMiss:
          'The timer removes the first message, `all.slice(1)`, and not its own. The pointer rests on "Album saved", so this one waits. Then the timer of "Link copied" ends and takes "Album saved" away.',
        resourceLabel: 'What an effect is for, and when its cleanup runs (free)',
        resourcePath: '/react/trivia/react-useeffect-purpose',
      },
      {
        id: 'the-form-is-a-list-of-fields',
        title: 'A form builder: the form is a list, and the preview only reads it',
        statement:
          'Our example: a museum wants to build its own feedback forms. The staff add fields, change their order and see the finished form beside the editor. You have two days.',
        whatThisMeasures: 'The shape that you choose for the data, and what you leave out on purpose.',
        clarifyFirst: [
          'Which kinds of field must work on the first day?',
          'What do you get from me at the end: a JSON file, a link, or both?',
          'Must it work on a phone?',
        ],
        strongAnswer: [
          'The form is one array of `{ id, type, label, required, options? }`. Editor, preview and JSON all read this array, and none keeps a copy.',
          'The id comes from `crypto.randomUUID()` when the field is added. Label and place can change, the id cannot. On a page without https, this function exists only on localhost.',
          'Each change makes a new array: `fields.map((f) => (f.id === id ? { ...f, ...change } : f))`. To move a field, copy the array and swap two places.',
          'Give each field "Up" and "Down" buttons first. They work with a keyboard, and dragging can come later.',
          'One function `ready(fields)` decides if the form can be saved. There is at least one field. Each label has text and appears once. A choice has at least two different options.',
          'The README names what is missing and why, for example rules between fields. Keep two hours for it and for three tests of `ready`.',
        ],
        commonMiss:
          'The index is the key in the preview, and both fields are text inputs. Somebody types "Ada" under "Your name" and moves the field "Comment" up. Now "Ada" stands under "Comment". If one of the two is a `textarea`, the text is gone.',
        resourceLabel: 'What a key does in a React list (free)',
        resourcePath: '/react/trivia/react-keys-in-lists',
      },
      {
        id: 'tabs-made-of-parts',
        title: 'Tabs for any page: four parts that share one context',
        statement:
          'Our example: a recipe page has the tabs Ingredients, Steps and Notes. Another team wants the same tabs with other labels and content, and twice on one page.',
        whatThisMeasures: 'An interface that other people can use without reading your code.',
        clarifyFirst: [
          'Must the page be able to open a tab from outside, for example from the URL?',
          'Should a hidden panel keep what the user typed in it?',
          'Do the arrow keys open a tab at once, or only move the focus?',
        ],
        strongAnswer: [
          'Show the use first: `<Tabs defaultValue="steps">` around `<TabList>`, `<Tab value="steps">` and `<TabPanel value="steps">`. The parts find each other through a context.',
          'With `value` and `onChange` the page decides. Without them the component keeps its own state: `const open = value === undefined ? inner : value`. Do not write `value ?? inner`, because `null` can mean that no tab is open.',
          '`useId()` gives each `Tabs` its own prefix for the ids. With it, `aria-controls` on the tab and `aria-labelledby` on the panel fit together.',
          'The roles are `tablist`, `tab` and `tabpanel`. The open tab has `aria-selected="true"` and `tabIndex={0}`, all others -1. So the Tab key stops only once in the list. If no tab is open, the first one gets the 0.',
          'A panel with only text needs `tabIndex={0}` as well, or the Tab key jumps over it.',
          'The key handler stands on `TabList`. It finds its tabs with `event.currentTarget.querySelectorAll(\'[role="tab"]\')`, in the order on the screen. With `at` for the place of the focused tab, the next one is `(at + step + tabs.length) % tabs.length`. The step is 1 for the right arrow and -1 for the left. Call `.focus()` on it, and open it too if its content is there at once. Home and End go to the first and the last tab.',
          'A closed panel gets `hidden`. So the text that somebody typed in it stays.',
          'If the open tab is removed, no tab has `tabIndex={0}` any more, and the keyboard cannot reach the list. So whoever keeps `open`, the page or the component, must change it too.',
        ],
        commonMiss:
          'The ids are fixed, such as `tab-steps`. With two of these components on one page, the ids are there twice. The second tab then points to the panel of the first component.',
        resourceLabel: 'ARIA roles, and when you need them (free)',
        resourcePath: '/html/trivia/html-aria-roles',
      },
      {
        id: 'read-the-code-in-queues',
        title: 'What prints first: write two queues on paper',
        statement:
          'Our example: `async function load() { log(\'load\'); await null; log(\'loaded\'); return \'data\'; }`. The script then has four lines: `setTimeout(() => log(\'timer\'));` `load().then(log);` `Promise.resolve().then(() => log(\'then\')).finally(() => log(\'finally\'));` `log(\'end\');` What prints, and in which order?',
        whatThisMeasures: 'The rules behind the order. A right guess is not enough.',
        clarifyFirst: [
          'Does the code run in a browser or in Node.js? For this one, both print the same.',
          'May I write the queues down while I think?',
          'Do you want the order only, or also the reason?',
        ],
        strongAnswer: [
          'Say the normal lines first: "load", then "end". `load()` runs at once, up to its `await`.',
          'Now the microtasks wait in this order: the rest of `load`, then the callback that logs "then".',
          'They print "loaded" and "then". Each of them adds a new microtask at the end of the queue: first `log` with "data", then the callback of `finally`.',
          'So "data" comes next, then "finally". The timer is last.',
          'The result: load, end, loaded, then, data, finally, timer. Say why: "A callback joins the queue only when the promise before it has settled."',
          'Know one trap. A `then` callback that returns a promise makes the next `then` wait longer. After `then(() => Promise.resolve())`, the next callback runs behind three short ones of another chain.',
        ],
        commonMiss:
          'You finish one chain before you begin the next one. That gives "loaded, data, then, finally", which is wrong, because the two chains take turns.',
        resourceLabel: 'The event loop, step by step (free)',
        resourcePath: '/javascript/trivia/js-event-loop',
      },
      {
        id: 'what-can-still-be-reached',
        title: 'Memory: start from what the program can still reach',
        statement: 'Our example: a chat window opens and closes many times in one tab. After an hour the tab uses 900 MB. Explain why this can happen, and find the cause.',
        whatThisMeasures: 'The way from the rule to a leak in real code.',
        clarifyFirst: [
          'Do you want the theory first, or shall I start with the tab?',
          'Does the memory go down when I wait, or does it only grow?',
          'Does it grow with each opened window, or with each message?',
        ],
        strongAnswer: [
          'You do not free memory yourself. The garbage collector starts from the global object and from the running code, and marks all that it can reach. Then it frees the rest. This is called mark and sweep.',
          'V8, the engine in Chrome and Node.js, looks at new objects often and at old ones rarely. Most objects are needed only for a moment.',
          'Two objects that point to each other are no problem. If nothing else reaches them, both go. So a leak is something old that is still reachable.',
          'Name the usual causes. In a chat, look first at a WebSocket or a subscription that nobody ends. Then look for a listener on `document`, a timer, and a cache that only grows.',
          'A function keeps the variables that it uses. In V8, functions made in the same call share one scope. So a small key handler can keep a long `history` alive, because a second function uses it.',
          'To find it, take a heap snapshot in the browser tools before and after you open and close the window ten times. Compare them and look for "Detached" elements. Under "Retainers" you see what still holds a reference to such an element.',
          'Clean up where you began: `socket.close()`, `clearInterval`, `removeEventListener` or `controller.abort()` when the window closes.',
        ],
        commonMiss:
          'You explain stack and heap and stop there. A good answer has the word "reachable" in it, and one leak from your own work.',
        resourceLabel: 'Where memory leaks in a web page come from (free)',
        resourcePath: '/javascript/trivia/js-memory-leaks-common-sources',
      },
      {
        id: 'functions-not-promises',
        title: 'A few jobs at a time: take functions, not promises',
        statement:
          'Our example: 500 photos need a small preview picture, and the server allows three requests at once. Write `runLimited(jobs, limit)`.',
        whatThisMeasures: 'Knowing when a promise starts its work, and keeping the results in order.',
        clarifyFirst: [
          'Is each job a function that starts the work, or a promise that is already running?',
          'If one job fails, do we go on or stop?',
          'Must the results stand in the order of the jobs?',
        ],
        strongAnswer: [
          'A promise does not wait for you: its work has begun when you get it. With a list of promises, all 500 requests are already out. So each job is a function.',
          '`fetch` does not fail when the server answers 500, so the job must check it: `async () => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.blob(); }`.',
          'One worker is a loop: `while (next < jobs.length) { const i = next++; ... }`. All workers share `let next = 0`. No other worker can come between the check and the `next++`, because there is no `await` between them.',
          'Inside the loop: `results[i] = { value: await jobs[i]() }`. The index keeps the order, also when a later job is done first.',
          'Put `try` and `catch` around that line, and store `{ error }`. One failed photo then does not stop the others.',
          'Start the workers: `await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, worker))`.',
          'Refuse a limit below 1: `if (!(limit >= 1)) throw new RangeError(\'limit\')`. Without this line, a limit of 0 or `NaN` returns an empty list that looks like success.',
          'Test three cases: no jobs, a limit larger than the list, and a job that throws before its first `await`.',
        ],
        commonMiss:
          'You cut the list into groups of three and wait for each group. One slow photo then holds back two free places.',
        resourceLabel: 'Promises and async/await (free)',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'four-questions-about-this',
        title: 'What this points to: four questions in a fixed order',
        statement:
          'Our example: `const lamp = { name: \'lamp\', show() { console.log(this?.name); } }` and then `const { show } = lamp`. What do `lamp.show()`, `show()` and `setTimeout(lamp.show)` print in a module?',
        whatThisMeasures: 'Looking at the call, and not at the place where the function was written.',
        clarifyFirst: [
          'Is this a module, or an old script without strict mode?',
          'Does it run in the browser or in Node.js?',
          'Shall I also repair the code?',
        ],
        strongAnswer: [
          'First: is it an arrow function? Then it has no own `this` and uses the one around it.',
          'Second: is it called with `new`? Then `this` is the new object, even if the function was bound before.',
          'Third: was it called with `call` or `apply`, or made with `bind`? Then `this` is the given object. After `bind`, a later `call` changes nothing.',
          'Fourth: is there an object before the dot? `lamp.show()` prints "lamp". Without a dot, `this` is `undefined` in a module, and the global object in an old script.',
          'So `show()` prints `undefined` here.',
          'For a callback, ask who makes the call. The browser calls a timer with `window`, and `window.name` is usually an empty string. So `setTimeout(lamp.show)` prints an empty line. In Node.js `this` is the timer object, and you see `undefined`. A listener gets its element: in `button.addEventListener(\'click\', lamp.show)`, `this` is the button.',
          'Repair it with `() => lamp.show()` or `lamp.show.bind(lamp)`. In a class, a field with an arrow function works too: `show = () => { ... }`.',
        ],
        commonMiss: 'You say "this is the object in which the function was written". Then `show()` would print "lamp", and it does not.',
        resourceLabel: 'Write bind yourself (free)',
        resourcePath: '/javascript/coding/js-implement-bind',
      },
      {
        id: 'when-two-values-are-the-same',
        title: 'Duplicates: say first when two values are the same',
        statement:
          'Our example: a machine reads `[7, \'7\', 3, 7, 3, 3]`. Return the values that it read more than once, each of them once. Show two ways, and say where they differ.',
        whatThisMeasures: 'Knowing more than one way, and the inputs for which two ways give different answers.',
        clarifyFirst: [
          'Are 7 and "7" the same value for you?',
          'Do you want each duplicate once, or every extra copy?',
          'May I change the list, or does somebody else still need it?',
        ],
        strongAnswer: [
          'Begin with the rule. If 7 and "7" are different, the answer is 7 and 3. If they are the same, turn each value into a string first.',
          'Two sets need one pass: `for (const x of list) (seen.has(x) ? again : seen).add(x)`. The result is `[...again]`.',
          'A `Map` counts: `counts.set(x, (counts.get(x) ?? 0) + 1)`. Then keep the entries above 1. Now you also know that 3 came three times.',
          'Both take O(n) time and memory, and both take two `NaN` for the same value.',
          'A plain object is a trap here. Its keys are strings, so 7 and "7" become one, and the result is `[\'3\', \'7\']`. An empty object also has a property named `toString` already, so counting the word "toString" goes wrong.',
          'If you may change the list, and all values are numbers, you can sort it: `list.sort((a, b) => a - b)`. Then compare each value with the one before, and skip a value that is already in the result. That takes O(n log n).',
          'With mixed values this fails: `sort()` can put "7" between the two 7s, and you miss them.',
          'End with a choice: "I take the two sets, because nobody asked how often a value came."',
        ],
        commonMiss:
          '`list.filter((x, i) => list.indexOf(x) !== i)` looks short, but it returns 3 twice, and it searches the list again for each value. For 40,000 different numbers it took over a second in our test, and the two sets about 10 ms.',
        resourceLabel: 'Map or object: what is different (free)',
        resourcePath: '/javascript/trivia/js-map-vs-object',
      },
      {
        id: 'one-resource-called-session',
        title: 'The requests of a login: one resource called session',
        statement:
          'Our example: members of a sports club sign in to book a court. Write down the requests for signing in, for opening the page again, for a new password and for signing out.',
        whatThisMeasures: 'What each HTTP method promises, and where a password may stand.',
        clarifyFirst: [
          'Is there only one web page, or also a mobile app that uses the same API?',
          'Do we send the password to our own server, or to a sign-in service?',
          'Is a second step planned, for example a code from a phone?',
        ],
        strongAnswer: [
          '`POST /api/session` with email and password in the body signs in. Never put a password into the URL, because URLs end up in logs and in the history.',
          'It returns 200 with the user, and a cookie: `HttpOnly; Secure; SameSite=Lax; Path=/`. No script can read it. Make a new session id at each sign-in. An id that somebody planted before is then worth nothing.',
          'For an unknown email and for a wrong password, return 401 with the same message. After many attempts, return 429 with `Retry-After`.',
          '`GET /api/session` returns the user, or 401. The page asks once at the start. Add `Cache-Control: no-store`.',
          '`PUT /api/password` sends the old and the new password, and returns 204. Sending it twice leaves the password as the first request set it. That is called idempotent, even if the second answer is an error. Then end the other sessions of this user. For a forgotten password, send a link that works once and only for a short time.',
          '`DELETE /api/session` signs out. It returns 204 and ends the cookie with `Max-Age=0`. The server must forget the session too.',
          'With a second step, the right password does not open a session yet, only the right code does. If a sign-in service holds the passwords, the browser goes there, as in question 19.',
          '`Lax` keeps the cookie out of a `POST` from another site, but not from a subdomain of yours. So check `Origin` as well for each request that changes something.',
        ],
        commonMiss: 'Signing out is a `GET` link. A prefetch, or a picture on another page of your site, can then sign the user out.',
        resourceLabel: 'Which status code says what (free)',
        resourcePath: '/javascript/trivia/http-status-codes',
      },
      {
        id: 'a-third-place-that-knows-the-user',
        title: 'One sign-in for two apps: a third app knows the user',
        statement:
          'Our example: a theatre sells tickets on one domain and gives dance lessons on another. Whoever has signed in for tickets should not type the password again for a lesson.',
        whatThisMeasures: 'Knowing that a cookie does not cross domains, and drawing the way around it.',
        clarifyFirst: [
          'Are these two domains, or two subdomains of one?',
          'Do we run our own sign-in service, or do we use a provider?',
          'Does signing out in one app mean signing out in both?',
        ],
        strongAnswer: [
          'With subdomains of one domain, one cookie with `Domain=theatre.example` can be enough. With two domains, no cookie can be read by both.',
          'So add a third app at `login.theatre.example`. Only this one sees the password, and it keeps its own cookie.',
          'The tickets app sends the browser there. After the password, the browser comes back with a short code. The server of the tickets app exchanges the code for an ID token.',
          'The server checks this token before it believes it: the signature, who made it (`iss`), for which app (`aud`), and when it ends (`exp`). Then it opens a session of its own, with its own cookie.',
          'The lessons app does the same. The login app finds its cookie and sends the browser back at once. The user sees no form.',
          'Three values protect the way. `state` is a random value that must come back to the same browser. PKCE (Proof Key for Code Exchange) keeps a secret in the app until the exchange, so a stolen code is useless. `nonce` is a random value inside the token, so an old token does not count. The return URL must be on a fixed list.',
          'Signing out of one app ends only its own session. To end everything, the login app must close its session and tell each app.',
          'To ask quietly if somebody is signed in, send the browser there with `prompt=none`. If not, it comes back with `login_required` and without a form. A hidden frame no longer works everywhere, because Safari and Firefox keep third-party cookies away.',
        ],
        commonMiss: 'You pass the token to the second app in the URL, or want to share localStorage. The URL ends up in the history, and two origins cannot share localStorage.',
        resourceLabel: 'Where a single-page app keeps its tokens (free)',
        resourcePath: '/javascript/trivia/js-spa-oauth-token-storage',
      },
      {
        id: 'a-small-contract-for-strangers',
        title: 'Plug-ins: a small contract, and errors that stay inside',
        statement:
          'Our example: a photo editor lets other teams add tools, such as a crop tool. Design how a tool joins the editor. Then build two tools: one that shows the size of the photo, and one that fails when it opens.',
        whatThisMeasures: 'Deciding what the code of other people may do, before you write your own.',
        clarifyFirst: [
          'Who writes the plug-ins: our own teams, or anybody?',
          'What may a tool read, and what may it change?',
          'Can a user turn a tool off while the editor is open?',
        ],
        strongAnswer: [
          'A tool is an object: `{ id, title, apiVersion, mount(box, api) }`. `mount` draws into its box and returns a function that cleans up.',
          '`register(tool)` checks the version and refuses an id that is taken. It keeps the tools in a `Map`.',
          'To read, a tool calls `api.getPhoto()` for the name and the size, or `api.onPhoto(callback)` for each change. `Object.freeze` protects these facts, but only the first level. So hand out the pixels as a copy, and only when a tool asks.',
          'To change something, a tool sends a command: `api.apply({ type: \'crop\', x, y, width, height })`. The editor checks it, does it, and can undo it. No tool gets the store of the editor.',
          'Open a tool with `await tool.mount(box, api)` inside `try`. With `await`, you also catch an `async mount` that fails later. If it fails, write "This tool could not start" into the box. Put the cleanup into a `try` too.',
          'If tools are React components, put an error boundary around each one. It catches errors while drawing, but not those in a click or a timer.',
          'Code from strangers goes into an `iframe` with `sandbox` on another origin, and talks through `postMessage`. In your own page, it could read all that the user sees.',
        ],
        commonMiss: 'You design menus and settings, but no tool that fails. Build one with `mount() { throw new Error(\'no network\'); }`, and show that the editor goes on.',
        resourceLabel: 'How a page and an iframe talk to each other (free)',
        resourcePath: '/javascript/trivia/js-page-iframe-communication',
      },
      {
        id: 'map-and-its-three-arguments',
        title: 'map by hand: three arguments, empty places and one length',
        statement:
          'Our example: a ticket machine sends its fares as text: `[\'4.50\', \'7.00\', \'11.00\']`. Write `myMap(list, change)` and use it to get numbers.',
        whatThisMeasures: 'What the real method hands to your callback, and what it does with empty places.',
        clarifyFirst: [
          'Do you want a plain function, or a method on `Array.prototype`?',
          'Shall I support `thisArg` as well?',
          'Can the list have empty places?',
        ],
        strongAnswer: [
          'If `change` is not a function, throw a `TypeError`. The real method does this for an empty list too. Then read the length once: items that the callback adds later are not visited.',
          'Make the result with this length: `const out = new Array(length)`.',
          'The callback gets three arguments: `out[i] = change(list[i], i, list)`. If you support `thisArg`, use `change.call(thisArg, list[i], i, list)`.',
          'Skip empty places with `if (i in list)`. The result of `[5, , 7]` keeps its hole. A version with `push` would lose it and move the 7.',
          'Test it with the fares: `myMap(fares, (f) => Number(f))` gives `[4.5, 7, 11]`.',
          'Know this trap: `myMap([\'4\', \'7\', \'11\'], parseInt)` gives `[4, NaN, 3]`, like the real one. `parseInt` takes the index as the base of the number.',
          'As a method, define it with `Object.defineProperty`, or it shows up in each `for...in` over a list. In an app, do not change `Array.prototype` at all.',
        ],
        commonMiss: 'The callback gets only the value. The fares still work. But the first callback that needs the index gets `undefined`.',
        resourceLabel: 'forEach or map: which one and when (free)',
        resourcePath: '/javascript/trivia/js-foreach-vs-map',
      },
      {
        id: 'by-path-or-by-name',
        title: 'A value inside JSON: ask if you know the way to it',
        statement:
          'Our example: a server sends `{ "wind": null, "days": [{ "wind": { "speed": 0 } }, { "wind": { "speed": 9 } }] }`. Write a function that gives back the wind speed.',
        whatThisMeasures: 'Asking first, before you write a search that nobody needs.',
        clarifyFirst: [
          'Do I know the path, or only the name of the key?',
          'With only the name: do you want the first value, or all of them?',
          'What shall I return when nothing is there?',
        ],
        strongAnswer: [
          'If the path is known, walk along it: `for (const key of path.split(\'.\'))`. A list needs no extra code, because `\'0\'` is a key of an array too: `days.0.wind.speed`.',
          'Stop with `undefined` when the value is not an object, or when `Object.hasOwn(at, key)` is false. `typeof null` is "object", so check `null` first.',
          'If only the name is known, search. Keep a list. Take one object out, check the key, and add from `Object.values(at)` only the objects, never `null`. Go on until the list is empty. If you take from the end, add them in reverse order, or "the first" is the last one.',
          'Say what "first" means. This search checks the keys of an object before it looks inside. In `{ a: { speed: 1 }, speed: 2 }` it finds 2, although 1 comes first in the text.',
          'Recursion is shorter, and fine for normal data. In our test it stopped with a `RangeError` at 50,000 levels, and the list did not.',
                  ],
        commonMiss: 'The search returns `if (found) return found`. The speed 0 of the first day counts as nothing, and you give back 9.',
        resourceLabel: 'Iteration and recursion compared (free)',
        resourcePath: '/javascript/trivia/js-iteration-vs-recursion',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Okta frontend interview preparation plan',
    intro:
      'If you have only three days, take days 1, 2 and 5, and add question 14. Answer the behavioural questions on the evening before. Tasks marked with (Premium) need Premium, all others are free.',
    days: [
      {
        day: 'Day 1',
        focus:
          'Five pieces of code, then a board in React: write down what the five examples under "JavaScript at Okta" print, with the reason for each line. Then build the wall of lockers in 30 minutes, and talk while you type.',
        artifact: 'Five correct orders, and a board that works for every size from 2 to 8.',
        practice: [
          { label: 'A promise, a microtask inside it, and a timer', path: '/javascript/trivia/js-event-loop-nested-microtask-output' },
          { label: 'A wall of n by n lockers', path: '/react/coding/react-locker-grid' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'Asynchronous JavaScript: explain the event loop in two minutes, and write one request with then and with await. Then write a debounce from an empty file.',
        artifact: 'One answer of two minutes, one request in two styles, and a debounce with one test.',
        practice: [
          { label: 'Microtasks and macrotasks', path: '/javascript/trivia/js-microtasks-vs-macrotasks' },
          { label: 'Promises and async/await', path: '/javascript/trivia/js-promises-async-await' },
          { label: 'Debounce', path: '/javascript/coding/js-debounce' },
          { label: 'Only a few jobs at once, for a whole list (Premium)', path: '/javascript/coding/js-concurrency-map-limit' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Memory, duplicates and the word this: find one leak in code of your own, for example a listener that nobody removes. Write three functions with the keyword this, and say what it stands for in each call. Then count the values of a list.',
        artifact: 'One leak with its cause, three calls explained, and a function that counts.',
        practice: [
          { label: 'Garbage collection and pauses', path: '/javascript/trivia/js-garbage-collection-and-gc-pauses' },
          { label: 'How the keyword this gets its value', path: '/javascript/trivia/js-this-keyword' },
          { label: 'Sort a list by how often each value occurs', path: '/javascript/coding/js-sort-by-frequency' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'A list from an API: load the table, sort it, and add a filter that the exercise does not ask for. Then explain for five minutes what gets slow with 10,000 rows.',
        artifact: 'A table that sorts and filters, and a recording of your explanation.',
        practice: [
          { label: 'A table that loads from an API and sorts', path: '/react/coding/react-sortable-api-table' },
          { label: 'A queue of toasts (Premium)', path: '/react/coding/react-toast-notifications' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'A design in 45 minutes: plan the help center on paper before you read our version. Then draw, request by request, how a user of one app gets into a second one.',
        artifact: 'Two drawings: the way of an article to its reader, and the way of a user to the second app.',
        practice: [
          { label: 'A help center with few writers and many readers', path: '/system-design/help-center-publishing' },
          { label: 'Single sign-on for two apps', path: '/javascript/trivia/web-single-sign-on' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'Components for other people: build the tabs, then change them so that another page can use them. If your process begins with homework, build the small form builder too.',
        artifact: 'A tab component that stands twice on one page and still works.',
        practice: [
          { label: 'Tabs with one open view (Premium)', path: '/react/coding/react-tabs-switcher' },
          { label: 'A form builder in one hour (Premium)', path: '/react/coding/react-form-builder' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'Your stories, and the board again: answer the behavioural questions and the drill aloud. Then build the board once more, with a rule that you make up.',
        artifact: 'Your stories in two minutes each, and a second board that took less time.',
        practice: [
          { label: 'How to tell a story as situation, task, action and result', path: '/guides/behavioral/stories' },
          { label: 'The wall of lockers, second run', path: '/react/coding/react-locker-grid' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Okta frontend interview preparation questions',
    items: [
      {
        question: 'Is an interview at Auth0 the same as one at Okta?',
        answer:
          'Do not count on it. At Auth0, frontend candidates had homework and an interview about it, in 2020 or earlier. At Okta, most had live interviews. Jobs for both are on the same job site, so ask which product the team works on.',
      },
      {
        question: 'Are there algorithm tasks in the Okta frontend interview?',
        answer:
          'Yes, beside React and JavaScript. Three of the four candidates who describe their first coding interview had an algorithm task, and three had React or JavaScript. One task was about a list (question 14), one was easy, and one needed dynamic programming, which means saving the results of smaller parts. One Okta employee wrote in 2026 that the first interview is about algorithms, another that such tasks are easy or medium. Start with question 14. For the next topics, read our short guide "Which algorithm topics frontend interviews ask for".',
      },
      {
        question: 'Which tool does Okta use for coding interviews?',
        answer:
          'CodeSignal is the only coding tool that these candidates name. In one interview for a Staff job, the design was drawn on a whiteboard inside it. Open it once before the day, and run some code there.',
      },
      {
        // The place for the rule on AI tools: when the interview guidelines page has been read, check sentences two and three, drop the last one, and correct sourceBoundary (first paragraph).
        question: 'May I use AI or a recorder in an Okta interview?',
        answer:
          'Not without permission. Okta\'s interview guidelines ask for written consent before you use AI or another tool to record, transcribe or take notes, also in technical screens. If Okta suspects that you used AI, it can count against your application. The careers page links the guidelines, so read them before your interview.',
      },
      {
        question: 'How long does the Okta interview process take?',
        answer:
          'Most accounts say five days to a month. A full-stack engineer needed five days in 2025, and a Staff Frontend Engineer two weeks in 2026. A Senior engineer in a general job needed a month. One review from 2024 says three months. Ask for a date at the end of each interview.',
      },
      {
        question: 'What are the interview steps for interns and new graduates?',
        answer:
          'The early careers page names four for technical roles: "CodeSignal pre-screen, Recruiter screen, Technical interview, and Hiring Manager interview". An older page of the company describes the technical interview as 60 minutes of live problem solving, with algorithms and data structures. So prepare algorithms first.',
      },
      {
        question: 'Does Okta hire frontend engineers at the moment?',
        answer:
          'On 29 December 2026 one open job had "frontend" in its title, a Staff job in Toronto. Thirteen others said full stack: nine in Bengaluru and four in Toronto. So search the job site for "full stack" and "React" too. Most of these ads name TypeScript, so use it in your exercises. For a job in Toronto, ask if the process has homework or an online test.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'How the V8 engine runs JavaScript',
        description: 'A full-stack candidate writes that questions can go as far as this engine.',
        path: '/javascript/trivia/js-v8-engine',
      },
      {
        label: 'What happens after you type a URL',
        description: 'One full-stack candidate had a whole interview about networking. This covers DNS, TCP, TLS and HTTP.',
        path: '/javascript/trivia/js-what-happens-when-you-type-a-url',
      },
      {
        label: 'A token or a session cookie',
        description: 'The choice behind each design with a login.',
        path: '/javascript/trivia/js-jwt-vs-session-cookies',
      },
      {
        label: 'Cookie options one by one',
        description: 'Read SameSite and Domain first. You need both for question 19.',
        path: '/javascript/trivia/js-cookie-options',
      },
      {
        label: 'Authentication and authorization',
        description: 'The first checks who you are, the second what you may do.',
        path: '/javascript/trivia/authentication-vs-authorization',
      },
      {
        label: 'Finish five empty functions in a React app',
        description: 'You work in code that is already there, as in question 2.',
        path: '/react/coding/react-finish-the-piano-guide',
      },
      {
        label: 'Which algorithm topics frontend interviews ask for',
        description: 'A short guide, so that you do not spend the week on algorithms.',
        path: '/guides/interview-blueprint/dsa-for-fe',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We used {reports} public accounts of interviews at Okta and Auth0, from 2017 to 2026: posts, comments, interview reviews, and two schedules that candidates shared before their interviews. Two posts by Okta employees and one short review helped with single facts and are not counted.',
      'In December 2026 we also read the official pages linked above and the open jobs on the company\'s job board. The question list shows years and leaves out the sources. Where an account names only a topic, the question is our wording.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Okta practice set',
    copy:
      'Premium opens every locked question with its answer guide. It also opens the tasks behind them, such as the form builder, the tabs, the queue of toasts and a function that runs only a few jobs at once.',
    buttonLabel: 'Unlock the full Okta practice set',
    src: 'company_preview_okta',
  },
  about: [
    'Okta frontend interview preparation',
    'Auth0 frontend interview',
    'Asynchronous JavaScript questions in an Okta interview',
    'Single sign-on as a frontend design question',
  ],
  indexAnchorLabel: 'Okta frontend interview questions',
};
