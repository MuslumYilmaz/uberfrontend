import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * UiPath frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and
 * the prompts here are the answer guides of its open first row and its 16 locked rows, in the order the rows appear. The guide
 * names no source (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how
 * the questions were collected. The research record is docs/references/company-questions/uipath.md. Open sections (decoders,
 * lens titles, FAQ, free practice, plan focus up to its colon) name a locked row by its topic only and never link its Premium
 * task. Nothing here is a leaked, confirmed or official UiPath question.
 *
 * The page is for engineers who build the product, not for RPA developers who build robots with it: the hero and one FAQ say
 * so. Each fact is told once: how many had the search box in the hero only, its frameworks in row 1, how many had which round
 * in the process table, how much of an account we could read in the source boundary, tools and waiting times in the FAQ. The
 * limits of the accounts stand in the hero caveat and in the source boundary, and nowhere else. One name for one level: SDE 1
 * and SDE 2, explained in the note of the first table. Row 9 names no city, because its story would point to one person. Rows
 * reported by two candidates or more come first, then the rows follow the rounds, and the only question from 2019 is last. The
 * four values and the list of algorithm topics come from UiPath's own pages. An answer guide whose task is made up by us starts
 * its statement with "Our example:". In row 19 single entries are left out, while its library task counts groups of them, and
 * the label says so.
 */
export const UIPATH_PREVIEW_TITLE = 'UiPath Frontend Interview Questions: {#questions} Reported + Guide';
export const UIPATH_PREVIEW_H1 = 'UiPath Frontend Interview Questions';
export const UIPATH_PREVIEW_DESCRIPTION =
  'UiPath frontend interview: a search box with suggestions, hard algorithm tasks, plain JavaScript in Romania, and {#questions} reported questions.';
export const UIPATH_PREVIEW_CANONICAL_PATH = '/companies/uipath/preview';
export const UIPATH_PREVIEW_TRUST_NOTE =
  'These questions come from people who had an interview at UiPath and wrote about it. We put them into new words, and we wrote the answer guides. The company has not confirmed any of this.';

export const UIPATH_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'uipath',
  label: 'UiPath',
  title: UIPATH_PREVIEW_TITLE,
  h1: UIPATH_PREVIEW_H1,
  description: UIPATH_PREVIEW_DESCRIPTION,
  canonicalPath: UIPATH_PREVIEW_CANONICAL_PATH,
  trustNote: UIPATH_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'UiPath frontend prep guide',
    subtitle:
      'Most frontend candidates had to build something small in the browser, and many also had an algorithm interview. The most common task, in five accounts, is a search box with suggestions. Build it tonight in plain JavaScript, in 45 minutes, and compare it with the guide of question 1. Tomorrow, solve two algorithm tasks aloud. For a job in Romania, practise timers and events instead. This page is for engineers who work on the product, not for RPA (robotic process automation) developers who build robots with it.',
    caveat:
      'We know most about Bengaluru. From Romania and the United States we have only extracts, so parts of those interviews may be missing here. Two of the five accounts of the search box may be from the same person. Questions 2 and 3 also count accounts from other software jobs.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2019–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'What to practise first',
    paragraphs: [
      'Begin with small builds. The search box and the two tables share one skill: show data, and react to the user while more data arrives.',
      'Then take algorithms. Start with questions 2 and 3, the two algorithm tasks that more than one candidate had.',
      'Say your reasons aloud from the first day. The design interview and the manager will both ask for them.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much of each account we read',
    paragraphs: [
      'We read seven of the {reports} accounts in full. Three of these seven are about other software jobs. Of the rest we saw only extracts, so a step or a follow-up question may be missing.',
      'Only four of the {#questions} questions come from more than one candidate. Questions 8 and 13 come from a list of tasks from several companies, and an extract names UiPath for both. Only one frontend candidate writes about being selected, so we do not know how well you must do to pass.',
    ],
  },
  roundSpotlights: [
    {
      id: 'the-search-box',
      kicker: 'Round decoder',
      title: 'The search box: what makes it hard, and a plan for 45 minutes',
      lede: [
        'The data usually comes from an API or another slow source. So the hard part is time: answers arrive late, or in the wrong order. The plan below is ours.',
      ],
      facts: [
        {
          label: 'Before the clock starts',
          value: 'Ask which framework you may use, whether the server does the search, and whether you may look things up.',
        },
        {
          label: 'Minutes 1 to 5',
          value: 'Write down what the user can see: nothing yet, loading, results, no result, an error.',
        },
        {
          label: 'Minutes 6 to 20',
          value: 'Build the field and the list with names from an array in your code. A click on a name fills the field. This part must work before you add a request.',
        },
        {
          label: 'Minutes 21 to 30',
          value: 'Add the request, and send it only after a short pause in the typing.',
        },
        {
          label: 'Minutes 31 to 40',
          value: 'On each new letter: cancel the old request, then wait, then send. After that, add an error line and a "Try again" button.',
        },
        {
          label: 'Minutes 41 to 45',
          value: 'Type fast, delete, and type again. Say what you would add with more time.',
        },
        {
          label: 'After the build',
          value:
            'One candidate had to make the search faster and add a second way to filter. Another was asked how to run it in production, and was not ready. Prepare four sentences: what you measure, what the user sees when the server is down, how long you keep old answers, and how the field works with the keyboard.',
        },
      ],
      practiceLink: { label: 'Read the answer guide for the search box', fragment: 'search-box-in-plain-javascript' },
      processLink: {
        label: 'See the coding interview in the reported process',
        fragment: 'uipath-interview-process-1-stage-frontend-coding-interview',
      },
    },
    {
      id: 'timers-events-and-a-table',
      kicker: 'Round decoder',
      title: 'Timers, events and a table from an API: short answers',
      lede: ['Practise until you can say each answer in under a minute.'],
      facts: [
        {
          label: 'What runs first',
          value:
            'JavaScript first finishes the code that is running. Then it runs the callbacks of promises, and after them the timers. Our example: log A, set a timer of 0 ms that logs B, let a resolved promise log C, and log D. The output is A, D, C, B.',
        },
        {
          label: 'A timer in a loop',
          value:
            'With `var`, all turns of the loop share one variable. Say n goes from 1 to 3, and each turn sets a timer that logs n. The output is 4, 4, 4, because the loop is over before the first timer runs. With `let`, each turn has its own n, and the output is 1, 2, 3.',
        },
        {
          label: 'How an event moves',
          value:
            'A click travels down from the window to the clicked element, and then up again through its parents. So one listener on a parent hears the clicks on all its children. `event.target` is the clicked element, and `event.currentTarget` is the element with the listener.',
        },
        {
          label: 'A table from an API',
          value:
            'Handle four cases: loading, failed, empty and filled. Check `response.ok`, because `fetch` does not fail on a 404 or a 500. Cancel the request when the component goes away. Filter the rows while you render, and do not keep a second, filtered list in the state.',
        },
      ],
      practiceLink: { label: 'What runs first: your code, promises or timers (free, full answer)', path: '/javascript/trivia/js-event-loop' },
      processLink: {
        label: 'See the JavaScript and DOM interview in the reported process',
        fragment: 'uipath-interview-process-2-stage-javascript-and-dom-interview',
      },
    },
    {
      id: 'the-algorithm-interview',
      kicker: 'Round decoder',
      title: 'The algorithm interview: topics, tasks, and how to use hints',
      lede: [
        'This interview can decide the result: one candidate names it as the main reason for the rejection in 2026. An engineer of UiPath wrote an article about it in September 2022. The first two points below come from this article.',
      ],
      facts: [
        {
          label: 'Topics',
          value: 'Candidates get a list before the interview. It has "mostly lists, trees, searching, sorting and traversal", and a few common tasks with them.',
        },
        {
          label: 'Hints',
          value:
            'You may ask for them. A candidate who needs hints and then solves the task can get an offer, and one who knows only the theory may fail. Say first what you have tried, and then ask.',
        },
        {
          label: 'Reported tasks',
          value:
            'Some were harder than these topics suggest. Of the eight reported tasks, three are searches in a graph. Two others need the saved results of smaller parts (dynamic programming).',
        },
        {
          label: 'If you cannot finish the second task',
          value: 'Say the idea, its cost, and the first function you would write.',
        },
        {
          label: 'Priority queue',
          value:
            'JavaScript has no priority queue. Say that you would write one, and sort an array for now.',
        },
      ],
      practiceLink: { label: 'Practise a search in a graph: change money with the fewest conversions (free)', path: '/javascript/coding/js-currency-conversion-rates' },
      processLink: {
        label: 'See the algorithm interview in the reported process',
        fragment: 'uipath-interview-process-1-stage-algorithm-interview',
      },
    },
    {
      id: 'the-design-interview',
      kicker: 'Round decoder',
      title: 'The design interview: three sizes of task, and what to write down first',
      lede: [
        'The size of the task decides how deep you go. Ask at the start whether you should write code, types or only a plan.',
      ],
      facts: [
        {
          label: 'Three sizes',
          value: 'One component: a search box, planned one interview before it was built. One feature: an org chart or a notification centre. A whole app: the frontend of a shop.',
        },
        {
          label: 'Write down first',
          value:
            'One sentence on what the user does. Then the parts, and the data of each part. Then where this data lives: in the URL, on the server or in a component.',
        },
        {
          label: 'Then one hard point',
          value:
            'Choose it yourself. For the org chart: where do you remember which branches are open? For the shop: what happens when two people want the last copy?',
        },
        {
          label: 'Defend a choice',
          value:
            'Say the choice, the reason, and what would change your mind. Our example: "I keep the filter in the URL, because people send each other such links. If the filter showed something private, I would not."',
        },
        {
          label: 'Architecture and AI',
          value:
            'One candidate had both in one interview in 2026. Prepare one feature with a language model: how the text arrives in pieces, how the user stops it, and what the page shows when it fails.',
        },
      ],
      practiceLink: { label: 'Practise a design with a tree: a file browser in the web (free)', path: '/system-design/web-file-browser' },
      processLink: {
        label: 'See the design interview in the reported process',
        fragment: 'uipath-interview-process-1-stage-design-interview',
      },
    },
    {
      id: 'manager-and-behaviour',
      kicker: 'Round decoder',
      title: 'The interview with a manager: four values, a whiteboard, and a drill',
      lede: [
        "UiPath names four values on its careers page, and the quotes are from there. Our advice: prepare one story for each value, and do not say the value's name in the story.",
      ],
      facts: [
        { label: 'Humble', value: '"Keep an open mind." The questions about conflict and feedback belong here.' },
        { label: 'Bold', value: '"Speak up." Tell when you were against a plan, and what you proposed instead.' },
        { label: 'Immersed', value: '"Dive deep." An error in production is a good story for this value.' },
        { label: 'Fast', value: '"Prioritize simplicity." Tell what you left out so that something useful could go out on time.' },
        {
          label: 'A whiteboard',
          value:
            'One manager used it in February 2026. Practise one drawing of your last app: its parts, the path of one request, and the places where you would look for the error.',
        },
        {
          label: 'Questions about the backend',
          value:
            'One manager asked mostly about the backend and databases, although it was a frontend job. Be ready to say where your last app kept its data, and what you would ask the backend team to change.',
        },
      ],
      practiceLink: { label: 'Build your stories step by step (free guide)', path: '/guides/behavioral/stories' },
      processLink: {
        label: 'See this interview in the reported process',
        fragment: 'uipath-interview-process-1-stage-manager-or-behavioural-interview',
      },
      drill: {
        note: 'These four come from two candidates in Bengaluru, in our words. Answer aloud.',
        questions: [
          { id: 'act-under-pressure', text: 'How do you act when the pressure is high?', source: 'SDE 1, February 2026' },
          { id: 'find-an-error-in-production', text: 'An error shows up in production. How do you find it?', source: 'SDE 1, February 2026', kind: 'approach' },
          { id: 'ai-tools-in-daily-work', text: 'How much do you use AI tools in your daily work?', source: 'SDE 1, February 2026', kind: 'view' },
          { id: 'conflict-in-a-team', text: 'How did you deal with a conflict in your team?', source: 'Angular developer, February 2026' },
        ],
        checks: ['The story takes two minutes or less.', 'It names no customer.'],
        viewChecks: ['I can say it in one minute.', 'It has one example from my own work.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'By place',
    title: 'Bengaluru, Romania and the United States',
    intro: 'The accounts differ more by place than by level.',
    items: [
      {
        title: 'Bengaluru, India',
        description:
          'Prepare for all interviews of the first table. Two of the three candidates had to come to the office for a part of the process, and two had a design interview.',
        practiceFocus: 'Question 1, first in plain JavaScript and then in your framework. After that, one algorithm task each day, beginning with question 2.',
      },
      {
        title: 'Bucharest and Cluj-Napoca, Romania',
        description: 'The questions stay close to the browser: timers, events and moving shapes. None of the candidates names a framework.',
        practiceFocus: 'Questions 4 and 21 to 24, without a search engine.',
      },
      {
        title: 'United States',
        description: 'Both candidates of 2025 and 2026 built something in React. One applied for a full-stack job in Bellevue, and the other for a frontend job.',
        practiceFocus: 'Questions 9 and 25 to 27. For a full-stack job, also solve one small task in Python.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'How to answer the reported questions',
    intro: 'Each guide uses an example of our own. The code in it was run before we published it.',
    itemListName: 'UiPath frontend interview answer guides',
    items: [
      {
        id: 'search-box-in-plain-javascript',
        title: 'A search box with suggestions in plain JavaScript',
        statement:
          'Our example: a page for walkers has a text field that suggests mountain huts. The huts that this person has visited are in an array, `visited`, so they can appear at once. All others come from a slow server. `loadHuts(text, signal)` is given and returns a promise of names. Show both in one list.',
        whatThisMeasures: 'Two things: the list stays right when answers come late, and the code stays in order without a framework.',
        clarifyFirst: [
          'After how many letters should I ask the server?',
          'Must a name begin with the letters, or can they stand in the middle?',
          'What should the user see when the server does not answer?',
          'Must the list work with the keyboard too?',
        ],
        strongAnswer: [
          'Keep one object, `state`, with the text in small letters, the names from the server and a status. One function, `draw()`, builds the list from it.',
          'With each letter, clean up first: `clearTimeout(timer)`, `controller?.abort()`, `state.names = []`, `draw()`. The old names belong to the old text, so they must leave the page at once.',
          "Show the visited huts without a request: `const mine = visited.filter((name) => name.toLowerCase().includes(text))`. For an empty field, show nothing and ask nothing, because `includes('')` is true for each name.",
          'Ask the server 250 ms after the last letter: `timer = setTimeout(search, 250)`. In `search`, make a new `AbortController` and pass its `signal` to `loadHuts`.',
          'Check again after the `await`: `if (signal.aborted) return;`. This line keeps an old answer out even if `loadHuts` ignores the signal.',
          'Join the two lists with `[...new Set([...mine, ...state.names])]`, so no hut appears twice. Write each name with `li.textContent = name`. With `innerHTML`, a `<b>` in a name would become part of the page.',
          'If the request fails, keep the visited huts, and show a "Try again" button below the `ul`, not inside it. Ignore an error if `signal.aborted`, because it belongs to the old text.',
          "One click listener on the `ul` is enough: `event.target.closest('li')`. If the list closes when the field loses the focus, call `preventDefault()` on `mousedown` for the list and the button. Otherwise the list is gone before the click arrives.",
          'For the keyboard, the focus stays in the field. The arrows move a mark, Enter picks the marked hut, and Escape closes the list.',
          'For a screen reader, the field has the role `combobox`, and the list is a `listbox` with an `option` for each hut. The field has `aria-expanded`, `aria-controls`, and `aria-activedescendant` with the id of the marked hut. That hut has `aria-selected="true"`.',
        ],
        commonMiss:
          'Trusting the pause alone. Type "al", wait, and type "p". If the server is slow with "al", that answer arrives last and replaces the list for "alp". You can say it like this: "The pause saves requests. The abort, and the check after it, keep old answers out."',
        resourceLabel: 'Practise the abort alone: only the latest call may answer',
        resourcePath: '/javascript/coding/js-take-latest',
      },
      {
        id: 'ask-which-one-goes-last',
        title: 'Remove items from a row in the best order',
        statement:
          'Our example: lanterns hang in a row, and each has a number. You take them down one at a time, but the first and the last stay. Each time, two lanterns become neighbours, and you score the difference between their numbers. Find the highest total.',
        whatThisMeasures: 'Splitting one large task into two smaller ones that do not affect each other (dynamic programming).',
        clarifyFirst: [
          'Can two lanterns have the same number?',
          'How many lanterns can there be?',
          'Do you want the total, or the order too?',
        ],
        strongAnswer: [
          'Begin with three lanterns, `[2, 7, 3]`. Only the 7 can go. Then 2 and 3 are neighbours, and you score 1.',
          'Now take four, `[2, 7, 3, 10]`. If the 7 goes first, 2 and 3 are neighbours: 1 point. Then the 3 goes, and 2 and 10 are neighbours: 8 points. Together 9.',
          'If the 3 goes first, 7 and 10 are neighbours: 3 points. Then the 7 goes: 8 points again. Together 11, and this is the best total.',
          'Look at the last step. It brings 8 points in both orders, because only the two ends are left. So do not ask which lantern goes first. Ask which one goes last.',
          'The last lantern splits the row. Until it goes, no lantern on its left becomes a neighbour of one on its right. So you can solve each side alone.',
          'Now the rule. `best(l, r)` is the highest total between positions `l` and `r`, where the lanterns stay. Try each `k` between them as the last one, and keep the highest `best(l, k) + best(k, r) + Math.abs(p[l] - p[r])`. If nothing hangs between them, `best` is 0.',
          'Check it with the four lanterns. If the 7 goes last, the left side brings 0, the right side 3, and the last step 8. That is 11 again.',
          'Save each result in a table, short parts first. This takes about n × n × n steps: in our test, a tenth of a second for 500 lanterns. A `Map` with text keys took many times longer.',
          'If the two ends must go too, ask what a missing neighbour counts as. If it is a number, add it at both ends, and the rule stays the same.',
        ],
        commonMiss:
          'Taking the most points you can get now. In `[2, 7, 3, 9, 6]`, this brings 8, but the best order brings 13.',
        resourceLabel: 'Practise the first step: remember the results of smaller parts',
        resourcePath: '/javascript/coding/js-ways-to-climb-stairs',
      },
      {
        id: 'start-with-what-needs-nothing',
        title: 'Can every job be done, and in which order?',
        statement:
          'Our example: a theatre gets ready for the evening. Some jobs need another one first. The light needs the stage, and the stage needs a clean floor. You get the names of all jobs and a list of pairs `[job, needs]`. Say whether everything can be done.',
        whatThisMeasures: 'Seeing a graph in a plain list, and noticing jobs that wait for each other in a circle.',
        clarifyFirst: [
          'Can the same pair be in the list twice?',
          'Can a pair name a job that is not in the list of jobs?',
          'Do you want yes or no, or also one possible order?',
        ],
        strongAnswer: [
          'Build two maps. `missing` says for each job how many others it still waits for. `unlocks` holds, for each job, the ones that wait for it.',
          'Check the pairs first. A pair with an unknown job is an error in the data, and not a circle.',
          'Put every job with `missing` 0 into an array `ready`. These can start now.',
          'Go through it with `for (const job of ready)`. This loop also reaches the jobs that you add at the end while it runs.',
          'For each job in `unlocks.get(job)`, take 1 off its `missing`. When it gets to 0, push that job to `ready`.',
          'At the end, compare: `ready.length === jobs.length`. If `ready` is shorter, there is a circle. The jobs that are left are in the circle, or they wait for it.',
          'The array `ready` is also one right order. You touch each job and each pair once.',
          'Test a job that needs itself, and two jobs that need each other.',
        ],
        commonMiss:
          'A pair that comes twice. If `unlocks` holds sets and `missing` counts both pairs, the count never gets to 0, and a good plan looks like a circle. Remove the second pair before you count.',
        resourceLabel: 'Practise a search in a graph: change money over several steps',
        resourcePath: '/javascript/coding/js-currency-conversion-rates',
      },
      {
        id: 'a-component-that-draws-itself',
        title: 'Folders inside folders, drawn by one component',
        statement:
          'Our example: a choir keeps its sheet music in folders. The JSON has items of the form `{ name, children }`, and a file has no `children`. Show the tree in React. A click opens or closes a folder.',
        whatThisMeasures: 'Writing a component that uses itself, and choosing where the open folders are remembered.',
        clarifyFirst: [
          'Is `children` an array, or an object with the names as keys?',
          'Does each item have an id?',
          'Are all folders closed at the start?',
          'Does all the data come at once, or folder by folder?',
        ],
        strongAnswer: [
          'Write the type first: `type Item = { name: string; children?: Item[] }`. The type uses itself, and the component will do the same.',
          '`Row` draws one line. If the folder is open, it draws one more `Row` for each child.',
          'Give each item its own key, for React and for your list of open folders. Use an id from the data. If there is none and the order never changes, use the positions, such as `0/2/1`.',
          'Keep the keys of the open folders in one `Set`, at the top of the tree. "Close all" is then a single line: `setOpen(new Set())`.',
          'Give React a new set with each click: `setOpen((old) => toggle(old, key))`, where `toggle` begins with `new Set(old)`. If you change the old one, nothing is drawn.',
          'Say the price: each click draws all open rows again. With `useState` in each folder, a click draws only that folder and what is open in it. But closing it then forgets which folders inside were open.',
          'Make each folder a `<button aria-expanded={isOpen}>` inside nested `ul` lists. The keyboard and a screen reader can use it without extra code.',
          "If the JSON is an object with names as keys, turn it into `Item` once, before you draw. Look out for `null`: its `typeof` is `'object'`.",
        ],
        commonMiss:
          'Using the name to remember open folders. The choir has `autumn/2025` and `spring/2025`. With the name `2025` as the key, one click opens both. A path of names helps here, but it fails if one folder holds two with the same name.',
        resourceLabel: 'Practise the step before: build a tree from a flat list',
        resourcePath: '/javascript/coding/js-build-tree-from-flat-list',
      },
      {
        id: 'draw-only-what-is-visible',
        title: 'A very long table whose data keeps changing',
        statement:
          'Our example: a city rents out 30,000 bikes. A table shows where each one stands, and hundreds of them move every second. The user scrolls, and searches by the name of a street. Keep the page quick.',
        whatThisMeasures: 'Keeping three kinds of work apart: taking in new data, searching in it, and drawing it.',
        clarifyFirst: [
          'Do only the old rows change, or do new ones come in too?',
          'Do all rows have the same height?',
          'How old may a value on the screen be?',
          'Does the server push the changes, or do I have to ask for them?',
        ],
        strongAnswer: [
          'Keep the bikes in a `Map` by id. A change replaces one entry there, and nothing is drawn yet.',
          'Draw a few times a second, however many changes came in between.',
          'In Angular with Zone.js, each message from the socket also starts change detection. So receive the messages inside `ngZone.runOutsideAngular()`, and call `detectChanges()` yourself when you draw. New apps since Angular 21 have no Zone.js. There, put the visible rows into a signal when you draw.',
          'Find the first row that the user can see: `Math.floor(box.scrollTop / rowHeight)`. Draw as many rows as fit into the box, plus two. One tall element keeps the scroll bar right, and `translateY(first * rowHeight)` moves the drawn rows down to their place in it.',
          'Search in the data, not in the rows on the page. Search again with each drawing, because bikes move to other streets.',
          'After a new search text, set `scrollTop` to 0. Otherwise the shorter list can have no row at the old place, and the table is empty for a moment.',
          'If you have to ask the server, send the next request only after the last answer.',
          "In Angular, the CDK (Component Dev Kit) does the scrolling: `<cdk-virtual-scroll-viewport itemSize=\"40\">` with `*cdkVirtualFor=\"let bike of shown; trackBy: byId\"` inside it.",
        ],
        commonMiss:
          'Drawing with each change. The browser is then busy with rows that nobody sees, and each letter in the search field appears late.',
        resourceLabel: 'Read why Angular needs trackBy when a list changes',
        resourcePath: '/angular/trivia/angular-ngfor-trackby',
      },
      {
        id: 'run-the-tests-first',
        title: 'A carousel in a project that has tests',
        statement:
          'Our example: a project already has a file for a carousel of old postcards, and six automatic tests that all fail. Write the component so that they pass.',
        whatThisMeasures: 'Finding your way in a project that is not yours, before you write your own code.',
        clarifyFirst: [
          'How do I run the tests here?',
          'May I change other files, or add a package?',
          'Does the last picture go on to the first one?',
          'What should the page show when there are no pictures?',
        ],
        strongAnswer: [
          'Run the tests before you write anything, and read the first failure. It says which file the test loads and which text or button it looks for.',
          'Open exactly this file. Change one visible word in it and look at the page. If nothing changes, you are in the wrong file.',
          'Make the easiest test pass first. One green test shows that you work in the right place.',
          'One number is enough: `const [index, setIndex] = useState(0)`. The picture and the line "2 of 6" follow from it.',
          'Go to the next picture with `setIndex((i) => (i + 1) % cards.length)`. It also works in a timer that is set only once. There, `index + 1` would stop at the second picture.',
          'Go back with `(i - 1 + cards.length) % cards.length`. The extra length is needed because `-1 % 6` is `-1`.',
          'Give both buttons a name, such as `aria-label="Next picture"`, and each picture an `alt`. Tests often look for these.',
        ],
        commonMiss:
          'An empty list. The first drawing reads `cards[0].title`, and React stops with an error. Return a short text for this case, but only after all hooks.',
        resourceLabel: 'Practise in a React project that somebody else began',
        resourcePath: '/react/coding/react-finish-the-piano-guide',
      },
      {
        id: 'a-month-from-one-date',
        title: 'A month calendar without a library',
        statement:
          'Our example: a nurse works four days and is then free for two, again and again. You get the first working day, 1 March 2027. Show one month, and mark the working days. A click on a day turns work into free time, or the other way round.',
        whatThisMeasures: 'Can you work out a month from very little data, and count days without a mistake?',
        clarifyFirst: [
          'On which day does the week begin?',
          'Can the user go back to months before the first working day?',
          'Is a changed day still changed when I come back to its month?',
          'Should the empty cells show the days of the other months?',
        ],
        strongAnswer: [
          'Keep only two things in the state: the month that is open, and a `Set` of the days that the user has changed. Work out the rest while you draw.',
          'Count the empty cells before day 1: `(new Date(year, month, 1).getDay() + 6) % 7`. In `getDay()` the week begins on Sunday, and this turns it to Monday.',
          'Get the number of days: `new Date(year, month + 1, 0).getDate()`. Day 0 of the next month is the last day of this one.',
          'Give each day a whole number: `const n = Date.UTC(year, month, day) / 86400000`. Call the number of 1 March 2027 `first`.',
          'A day is a working day if `(((n - first) % 6) + 6) % 6 < 4`. The `+ 6` is for days before the first one, because `-2 % 6` is `-2`.',
          'Use the same `n` in the `Set`. If the set has it, take the opposite.',
          'For the next month, use `new Date(year, month + 1, 1)`. With `setMonth(1)` on 31 January, you land in March.',
          'Check two months by hand. February 2027 fits into four rows, and August 2026 needs six.',
        ],
        commonMiss:
          'Counting the days between two local dates in milliseconds. In Bucharest, 28 March 2027 has only 23 hours. If you round down, the count is one too small from 29 March to 31 October, and the wrong days are marked. In Bengaluru the same code looks right, because the clocks do not change there.',
        resourceLabel: 'Practise dates and time zones: write a date for a given zone',
        resourcePath: '/javascript/coding/js-format-date-timezone',
      },
      {
        id: 'one-path-three-decisions',
        title: 'The frontend of a shop, with three choices you can defend',
        statement:
          'Our example: a shop sells old books, and each book exists only once. Plan the frontend in 25 minutes, and give a reason for each choice.',
        whatThisMeasures: 'Following one path and defending it, instead of listing everything that a shop can have.',
        clarifyFirst: [
          'Is a book held for the buyer while it lies in the cart, and for how long?',
          'Do you want a plan, or running code for one part?',
          'Must search engines find the pages?',
          'Can people buy without an account?',
        ],
        strongAnswer: [
          'Name your path: find a book, open it, put it into the cart, pay. Leave out reviews and wish lists, and say so.',
          'Put the filter into the URL, such as `/books?topic=trains&page=2`. After a reload, or for a friend who gets the link, the list is the same.',
          'First choice: the server renders the list and the book page. Reason: many buyers come from a search engine. Price: a button does nothing until its JavaScript has arrived.',
          'Second choice: the cart is stored on the server. Reason: a buyer who signs in finds it on the phone too, and the server can check each book. Price: one request for each change.',
          'Third choice: a book is held only when the payment begins, for example for ten minutes. Reason: otherwise a forgotten cart blocks the only copy. Price: a book can leave a cart, so the cart page needs a message for it.',
          'Go through the bad case: two people press "Pay" in the same second. The server holds the book for one of them and answers the other with 409 (conflict). That page says "Somebody else is buying this book", before anybody enters a card number.',
          'Show how long the book is held. The server sends the end as a time, `heldUntil`, because a counter in the browser can slow down in a hidden tab.',
          'Say what would change your mind. With a thousand copies of each book, a check at the payment is enough.',
        ],
        commonMiss:
          'Giving the name of a library as the reason. "I use Redux" does not say who needs the cart. Name the parts first, here the header, the cart page and the payment.',
        resourceLabel: 'Read what belongs in a cookie, and what in localStorage',
        resourcePath: '/javascript/trivia/js-cookie-sessionstorage-localstorage',
      },
      {
        id: 'one-shape-for-all-senders',
        title: 'Messages from several services in one list',
        statement:
          'Our example: an app for a large house shows three kinds of messages. The laundry is free, a parcel has come, a repair has a date. Each kind comes from its own service. Design the bell with its number, and the list behind it.',
        whatThisMeasures: 'Bringing different data into one shape, and deciding who counts it and who sorts it.',
        clarifyFirst: [
          'May I put a small server between the three services and the page?',
          'Must a message appear at once, or is a minute late fine?',
          'If I read it on my phone, is it read on the laptop too?',
          'How many messages can one person have?',
        ],
        strongAnswer: [
          "Give all messages one shape: `type Note = { id: string; from: 'laundry' | 'parcels' | 'repairs'; text: string; at: number; read: boolean }`. One small function for each service turns its data into a `Note`.",
          'Build the id from two parts, such as `parcels:17`. Two services can both have a message with the number 17.',
          'Name the hard point: three services have three counts and three lists, but the user sees one number and one list, sorted by time.',
          'Our choice: one small server in front of the three. It adds the unread counts, sorts the messages by time, and sends one page after the other. Price: one more server to run.',
          'Without this server, the browser has to do it. If the laundry is loaded back to Monday and the parcels only to Friday, show nothing older than Friday. Load more parcels first.',
          'Give each service a time limit, such as `AbortSignal.timeout(2000)`. If the repairs are late, show the other two and one line about the third.',
          'Let `Bell` and `NoteList` read from one store, so the number and the list cannot disagree. Mark a message as read at once, and undo it if the request fails.',
          'Ask for new messages once a minute. If they must appear at once, use Server-Sent Events, because the data goes only one way.',
        ],
        commonMiss:
          'Waiting for all three with `Promise.allSettled` and no time limit. It helps when a service fails. But if a service does not answer, the user can wait for minutes and sees no message at all.',
        resourceLabel: 'Read how Server-Sent Events compare with WebSocket',
        resourcePath: '/javascript/trivia/sse-vs-websocket-real-time',
      },
      {
        id: 'parts-types-functions',
        title: 'Plan a search field on one page',
        statement:
          'Our example: a travel site needs a field that suggests train stations. Do not write running code. Write down the parts, the types and the functions, so that somebody else could build it.',
        whatThisMeasures: 'Can you explain a component from the outside before you think about its inside?',
        clarifyFirst: [
          'Is it for one page, or will other teams use it?',
          'Does the server do the search?',
          'How many stations are there?',
          'Do you want types, or are words enough?',
        ],
        strongAnswer: [
          'Begin with what other teams see: `load(text, signal)` returns a promise of stations, `onPick(station)` reports the choice, and `minLetters` has a default.',
          'Name four parts: the field, the list, one entry, and a line for messages.',
          'Write the state as a type: `{ text: string; open: boolean; marked: number; result: Result }`. `marked` is the entry that the arrow keys have reached.',
          "Allow only real cases in `Result`: `{ kind: 'loading' } | { kind: 'done'; stations: Station[] } | { kind: 'failed' }`. Add `idle` for the start.",
          'Decide what the list shows during `loading`. Our choice: no old stations, and a line that says "Searching". The list flickers a little, but nobody picks a station of the old text.',
          'List the functions in the order in which they run: `onInput`, `wait`, `search`, `show`, `pick`. One line for each says what goes in and what comes out.',
          'Write down the keys: the arrows change `marked`, Enter picks, and Escape sets `open` to false.',
          'Add what is easy to forget: an answer that comes late, a letter that was deleted, two stations with one name in different countries.',
        ],
        commonMiss:
          'Three flags: `isLoading`, `isError`, `isEmpty`. Together they allow cases that make no sense, such as loading and failed at the same time. One `Result` with a `kind` cannot do that.',
        resourceLabel: 'Read when to wait for a pause, and when to limit the rate',
        resourcePath: '/javascript/trivia/debounce-vs-throttle-search-input',
      },
      {
        id: 'the-worst-room-decides',
        title: 'A path whose worst step is as small as possible',
        statement:
          'Our example: a baby sleeps, and you cross the flat in the dark. The plan is a grid of rooms, and each room has a number that says how loud its floor is. You can go up, down, left and right. Find the path whose loudest room is as quiet as possible.',
        whatThisMeasures: 'Noticing that the usual search for the shortest path answers another question.',
        clarifyFirst: [
          'Does the first room count too?',
          'Do you want only the number, or also the path?',
          'How large can the plan be?',
        ],
        strongAnswer: [
          'Say first what a path costs: the largest number on it. The sum and the number of steps do not matter.',
          'Keep a list of rooms that you can enter next, each with its cost so far. Begin with the first room and its own number.',
          'Take out the room with the lowest cost and mark it as done. If a room comes out a second time, skip it. Without this mark, the search can go round in circles.',
          'Add its neighbours to the list. The cost of a neighbour is `Math.max(cost, noise[r][c])`.',
          'When you take out the last room, its cost is the answer. Each other path that is still open is at least as loud.',
          'Say the cost: with a heap, about n × log n for n rooms. JavaScript has no heap (priority queue), so sort an array, and say that this is slower.',
          'Know a second way without a heap. Choose a limit, and check with a plain search whether you can cross without a louder room. Then halve the range of limits. For 100,000 different numbers, about 17 searches are enough.',
        ],
        commonMiss:
          'Filling the grid row by row, as if you only went right and down. In `[[3, 8, 3, 3, 3], [3, 8, 3, 8, 3], [3, 3, 3, 8, 3]]`, the quiet path goes up once. Its loudest room is a 3, but the row by row version says 8.',
        resourceLabel: 'Practise halving a range: three searches in sorted data',
        resourcePath: '/javascript/coding/js-binary-search-toolkit',
      },
      {
        id: 'give-back-the-longest',
        title: 'As many jobs as possible before their deadlines',
        statement:
          'Our example: a translator can choose from several texts. Each text has `days` of work, and a day `due` on which it must be ready. The translator works on one text at a time. How many texts can be ready in time?',
        whatThisMeasures: 'Do you take back an early choice when a better one comes?',
        clarifyFirst: [
          'Can the work on a text be stopped and continued later?',
          'Are all texts there from the first day?',
          'Do you want only the number, or also the list?',
        ],
        strongAnswer: [
          'Sort by `due`. If a group of texts can be done in time at all, it can be done in this order.',
          'Take each text, and add its days to `used`.',
          'If `used > text.due`, give back the longest text that you have taken so far. You have as many texts as before, and at least as many free days.',
          'Show an example: 5 days due on day 5, 4 due on day 6, 2 due on day 6. The first two do not fit together, so the 5 days go. The third fits, and the answer is 2.',
          'A heap finds the longest text fast, so the cost is n × log n. An array and `Math.max` is fine at first, if you say that it costs n × n.',
          'Compare it with a slow version that tries every group.',
        ],
        commonMiss:
          'Giving back the text that did not fit, and not the longest one. In the example, you would keep the 5 days and send back the 4 and then the 2. The answer would be 1.',
        resourceLabel: 'Read what sort() does to your array without telling you',
        resourcePath: '/javascript/trivia/js-array-sort-pitfalls',
      },
      {
        id: 'multiply-the-choices',
        title: 'Count the possible sentences without writing them down',
        statement:
          'Our example: somebody has mixed up the letters in each word of a note. Now it says "hte eta si ni eth otp". You have a list of real words: the, tea, eat, ate, is, in, pot, top. How many different notes can it have been?',
        whatThisMeasures: 'Counting the choices instead of building every sentence.',
        clarifyFirst: [
          'What should I count for a word without a partner in the list?',
          'May a word also stay as it is?',
          'Can a word stand in the list twice?',
          'Do you want the number, or the sentences too?',
        ],
        strongAnswer: [
          "Give words with the same letters the same key: `[...word].sort().join('')`. Tea, eat and ate all become `aet`.",
          'Put the list into a `Map`. Each key leads to a `Set` of words, so a word that comes twice counts once.',
          'Look up each part of the note by its key. "eta" can be three words, "otp" can be two, and each of the others can be one.',
          'Multiply: 3 × 2 makes six possible notes. The ones change nothing.',
          'Ask what a part without a real word means. If each part must become a real word, one such part makes the answer 0. If words may stay as they are, it counts as 1.',
          'If a word may stay, count one more for it, unless the set of its key already has it.',
          'Do not build the sentences: twenty words with three choices each already give 3,486,784,401. From 34 such words, a JavaScript number is no longer exact. Ask about `BigInt` or a remainder.',
        ],
        commonMiss:
          'Choosing between 0 and 1 without asking. For a word without a partner, both can be right, and the wrong one spoils the whole product.',
        resourceLabel: 'Read why a Map is safer than an object for such keys',
        resourcePath: '/javascript/trivia/js-map-vs-object',
      },
      {
        id: 'a-window-over-the-places',
        title: 'The longest run when you may leave out a few entries',
        statement:
          "Our example: a diary of the weather, `['sun', 'sun', 'rain', 'sun', 'fog', 'sun']`. You may leave out one day. How many equal days in a row can you get? Here it is three.",
        whatThisMeasures: 'Looking at the positions of one value, instead of trying every part of the list.',
        clarifyFirst: [
          'Is the number of days that I may leave out fixed, or is it an input?',
          'May I leave out fewer days than allowed?',
          'Do you want only the length, or also where the run begins?',
        ],
        strongAnswer: [
          'Collect the positions of each value in a `Map`. Here `sun` stands at 0, 1, 3 and 5.',
          'Take one value and its list of positions `p`. Move two ends, `i` and `j`, through this list.',
          'Step `j` through the list. From `i` to `j` there are `j - i + 1` equal days. The other days in between number `p[j] - p[i] - (j - i)`, and these you leave out.',
          'While they are more than allowed, move `i` one position on. Then compare `j - i + 1` with the best so far.',
          'Do this for each value. With one day to leave out the answer is 3, and with two it is 4.',
          'Both ends only move forward, so the cost grows with the length of the diary and not with its square.',
          'Test an empty diary.',
        ],
        commonMiss:
          'Counting interruptions instead of days. Between two days of sun there can be a whole week of rain. That is one interruption, but seven days to leave out.',
        resourceLabel: 'Practise runs first: repeated letters in a word',
        resourcePath: '/javascript/coding/js-repeated-character-runs',
      },
      {
        id: 'from-both-ends',
        title: 'A palindrome when spaces and punctuation do not count',
        statement: 'Our example: "Ele fac cafele!" Is it the same from both ends when only letters and numbers count?',
        whatThisMeasures: 'Care with the text first, and then a version that needs no copy of it.',
        clarifyFirst: [
          'Do capital and small letters count as the same?',
          'Which alphabets can appear?',
          'What is the answer for a text without any letter?',
        ],
        strongAnswer: [
          "Give the short version first. Turn the text into small letters, remove the rest with `replace(/[^\\p{L}\\p{N}]/gu, '')`, and compare it with its reverse.",
          'Say that this makes several copies of the text. Then offer a version that reads the text itself, from `left = 0` and `right = text.length - 1`.',
          'Skip what does not count: `while (left < right && !letter.test(text[left])) left++;` Do the same on the right.',
          'For `letter`, use `/[\\p{L}\\p{N}]/u`. The short `\\w` does not know ș and ă, but it accepts the underscore.',
          'Compare the two letters with `toLowerCase()`. If they differ, stop. If not, move both one position inwards.',
          'Say what you return for an empty text and for "?!". Our version says yes to both.',
        ],
        commonMiss:
          'The `g` flag on `letter`. With it, `test` remembers where it stopped, and the next call begins there. In our test, "Ele fac cafele!" was then no palindrome.',
        resourceLabel: 'Practise moving in from both ends: trim a text by hand',
        resourcePath: '/javascript/coding/js-trim-by-hand',
      },
      {
        id: 'one-listener-on-the-parent',
        title: 'Clicks on many children, one listener',
        statement:
          'Our example: a board in a hotel shows 200 room keys. Each key is a button with `data-room`. Show the number of the key that is clicked. Keys can be added later.',
        whatThisMeasures: 'Knowing how a click travels through the page, and on which element it began.',
        clarifyFirst: [
          'Can a key hold another element, such as an icon?',
          'Do keys come and go while the page is open?',
          'Should a click between the keys do nothing?',
        ],
        strongAnswer: [
          "Put one listener on the parent: `board.addEventListener('click', onClick)`. A click on a key moves up to it.",
          "Find the key: `const key = event.target.closest('button[data-room]')`. The target itself can be the icon inside the key.",
          'Leave if there is none: `if (!key || !board.contains(key)) return;` The second check is there because `closest` also looks above the board.',
          'Read the number with `key.dataset.room`. A key that you add later works without a new listener.',
          'Real buttons already react to Enter and the space bar. `div` elements do not.',
          'For the focus, listen to `focusin`, because `focus` does not move up.',
          "Name the weak point: if a child calls `stopPropagation()`, the click does not come up to the board. With `true` as the third argument, the board hears it on the way down.",
        ],
        commonMiss:
          "Asking `event.target.matches('button')`. It works until somebody puts an icon into the button. A click on the icon has the icon as its target, and the board does nothing.",
        resourceLabel: 'Read how events move down and up again',
        resourcePath: '/javascript/trivia/js-event-delegation',
      },
      {
        id: 'from-the-router-to-the-screen',
        title: 'A small Next.js app with tRPC',
        statement:
          'Our example: neighbours lend each other tools. Build a page that lists the tools and adds a new one. Next.js runs the page, and tRPC connects it with the server.',
        whatThisMeasures: 'What runs on the server, what runs in the browser, and how the types get from one to the other.',
        clarifyFirst: [
          'App Router or Pages Router?',
          'Is a list in memory enough, or do you want a database?',
          'Must other people see a new tool at once?',
          'May I use a library for loading data, such as React Query?',
        ],
        strongAnswer: [
          'Write the router first, with `const t = initTRPC.create()`. One line gives the list: `list: t.procedure.query(() => tools)`.',
          'Check what comes in: `add: t.procedure.input(z.object({ name: z.string().trim().min(1) })).mutation(({ input }) => save(input))`.',
          'Export only the type: `export type AppRouter = typeof appRouter`. The code of the server stays out of the browser.',
          'One file opens the server to the page: `app/api/trpc/[trpc]/route.ts`. Its `handler` calls `fetchRequestHandler`, and you export this `handler` as `GET` and `POST`.',
          "In the App Router, a page runs on the server first. The form and the reloading list need the browser, so their file begins with `'use client'`. Make `client` with `createTRPCClient` and an `httpBatchLink` to `/api/trpc`, and call `client.list.query()` in an effect.",
          'Do not use this client on the server. With a URL such as `/api/trpc`, the request fails there. Call the router directly: `appRouter.createCaller({}).list()`.',
          'Show loading, an error and an empty list. After adding a tool, load the list again.',
          'Say when you would not use tRPC. If a mobile app or another company needs the same API, REST or GraphQL fits better.',
        ],
        commonMiss:
          'Taking the types for a check. Types are gone when the code runs, and anybody can send a request with an empty name. Only the rule in `input` stops it. In our test, the server answered with 400.',
        resourceLabel: 'Practise the page side with REST and GraphQL',
        resourcePath: '/react/coding/react-rest-and-graphql-list',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day UiPath frontend interview preparation plan',
    intro:
      'Only three days left? For Bengaluru, take days 1, 3 and 6. For Romania, take days 5, 1 and 6. For the United States, begin with a styled page and a list from JSON (questions 25 and 26). Build the carousel on the second day (question 9), and solve one algorithm task on the third. For a full-stack job, build the small Next.js app on the third day instead (question 27).',
    days: [
      {
        day: 'Day 1',
        focus:
          'The search box in plain JavaScript: start with an empty file, and build your own version in 45 minutes. Then read the guide of question 1, and repair your version. The Premium task is larger, so take it afterwards.',
        artifact: 'A page that shows the right list even when an old answer comes last.',
        practice: [
          { label: 'Only the latest call may answer', path: '/javascript/coding/js-take-latest' },
          { label: 'A larger search box without a framework (hard)', path: '/react/coding/react-vanilla-suggestions-box' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'The search box in your framework: build it again, now with the arrow keys. Then answer aloud how you would make it faster, and how you would run it in production.',
        artifact: 'A second version, and four sentences about production.',
        practice: [
          { label: 'The search box in React', path: '/react/coding/react-autocomplete-search-starter' },
          { label: 'The search box in Angular', path: '/angular/coding/angular-autocomplete-search-starter' },
          { label: 'Questions after an autocomplete, with answers', path: '/react/trivia/react-take-home-autocomplete-review-questions' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Algorithm tasks with a clock: count the ways up a staircase and change money with the fewest conversions, both in one hour. Say the idea before you write it, and test an empty input. After a break, take question 2 or 3.',
        artifact: 'Three solutions, each with its cost in one sentence.',
        practice: [
          { label: 'Count the ways up a staircase', path: '/javascript/coding/js-ways-to-climb-stairs' },
          { label: 'Change money with the fewest conversions', path: '/javascript/coding/js-currency-conversion-rates' },
          { label: 'Run tasks that wait for other tasks', path: '/javascript/coding/js-dependency-task-runner' },
          { label: 'The best order to close tram stops, and a second task about rest days (hard)', path: '/javascript/coding/js-closing-order-and-rest-days' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'A table and a tree in React: load the table, with a loading and an error state. Then let the user tick rows, because one candidate got this as an extra task. In the evening, draw folders inside folders.',
        artifact: 'A table that shows an error and can try again, and a tree that opens and closes.',
        practice: [
          { label: 'A table that loads from an API and sorts', path: '/react/coding/react-sortable-api-table' },
          { label: 'A table with a box that ticks all rows', path: '/react/coding/react-files-table-select-all' },
          { label: 'A file explorer', path: '/react/coding/react-file-explorer' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'Timers, events and moving shapes: work without a search engine today. Say the first three short answers of this page aloud. Then let shapes move over a page, and catch clicks on many elements with one listener.',
        artifact: 'A page with moving shapes and one click listener, and three answers without notes.',
        practice: [
          { label: 'What runs first: code, promises or timers', path: '/javascript/trivia/js-event-loop' },
          { label: 'var, let and const', path: '/javascript/trivia/js-block-scoped-or-function-scoped' },
          { label: 'Fish that turn back at the glass', path: '/react/coding/react-vanilla-moving-shapes' },
          { label: 'A delegate function', path: '/javascript/coding/js-delegated-events-1' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'One design aloud, and four stories: take 25 minutes for the design, and draw while you speak. Then tell one story for each of the four values, and use the drill above.',
        artifact: 'One drawing, three choices with their reasons, and four stories of two minutes.',
        practice: [
          { label: 'A file browser in the web', path: '/system-design/web-file-browser' },
          { label: 'A notifications feed', path: '/system-design/scalable-notifications-feed' },
          { label: 'Stories for behavioural questions', path: '/guides/behavioral/stories' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'A rehearsal with a clock: build a carousel in one hour, and speak all the time. After a break, take two hard algorithm tasks in 50 minutes. Then stop, and sleep.',
        artifact: 'A build that runs, and a note on where you lost time.',
        practice: [
          { label: 'A carousel that loops', path: '/react/coding/react-looping-image-carousel' },
          { label: 'A project that somebody else began', path: '/react/coding/react-finish-the-piano-guide' },
          { label: 'The fewest boats, and the path with the lowest pass (hard)', path: '/javascript/coding/js-fewest-changes-and-lowest-pass' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'FAQ',
    title: 'UiPath frontend interview FAQ',
    items: [
      {
        question: 'Is this page for UiPath RPA developers?',
        answer:
          'No. An RPA developer builds robots with the UiPath product, and that interview is about the product. If your job ad names React, Angular, TypeScript or browser APIs, you are in the right place.',
      },
      {
        question: 'What is the UiPath SDE 2 or Software Engineer II frontend interview like?',
        answer:
          'We have four accounts of this level, from 2025 and 2026. All four had a build and a design interview, and three had an algorithm interview. The builds were a search box, two tables (one for an Angular job) and a folder tree.',
      },
      {
        question: 'Does UiPath use React or Angular?',
        answer:
          'Both, and it depends on the team. Since 2025, five candidates had a task in React, and one applied for an Angular job. In 2022, UiPath wrote that the web version of its editor, Studio Web, uses Angular. Ask the recruiter which product you would work on.',
      },
      {
        question: 'Do I need algorithms for a frontend job at UiPath?',
        answer:
          'Prepare for them, wherever you apply. All three candidates in Bengaluru had an algorithm interview, and the one in Bellevue had algorithm tasks too. In Bucharest, the only algorithm task was a palindrome check. Ask the recruiter for the list of topics.',
      },
      {
        question: 'Which online tool does UiPath use for the coding interview?',
        answer:
          'The full-stack candidate in Bellevue worked on CoderPad. HackerRank comes up in accounts about other software jobs, from 2024 to 2026, and in an undated forum post about a frontend job. Ask for the name of the tool, and write one small page in it before the interview.',
      },
      {
        question: 'May I use AI tools or search the web during the interview?',
        answer:
          'We found no general rule. In Cluj-Napoca, a senior candidate was not allowed to search the web in 2024. In Bengaluru, a candidate wrote in 2026 that neither the documentation nor an AI tool was needed. Ask before you start.',
      },
      {
        question: 'How long does the UiPath interview process take?',
        answer:
          'It differs a lot. One candidate had three interviews in about a week and a half in 2026. An intern in Bucharest needed about four weeks in 2022. After a rejection in 2026, a backend candidate was asked to wait three months before the next application.',
      },
      {
        question: 'Is the interview harder for senior frontend engineers?',
        answer:
          'The reported tasks look much like those of other levels. Senior candidates got a search box, a month calendar and moving shapes. A Principal candidate in Bucharest got a loop with a timer and a palindrome check, and did not pass.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'Closures',
        description: 'A timer in a loop is easy to explain once you know what a function remembers.',
        path: '/javascript/trivia/js-closures',
      },
      {
        label: 'requestAnimationFrame',
        description: 'The right clock for shapes that move, and the reason why a timer is the wrong one.',
        path: '/javascript/trivia/js-request-animation-frame',
      },
      {
        label: 'Write a debounce function',
        description: 'The short pause in the search box, written by hand.',
        path: '/javascript/coding/js-debounce',
      },
      {
        label: 'Linked list: build, delete, remove duplicates',
        description: 'Lists are a topic that UiPath names, and the candidate in Bellevue had a task with a linked list.',
        path: '/javascript/coding/js-linked-list-toolkit',
      },
      {
        label: 'Two walks through a binary tree',
        description: 'Trees and traversal are named too.',
        path: '/javascript/coding/js-tree-right-view-and-deepest-leaves',
      },
      {
        label: 'Quicksort, and the smallest values',
        description: 'Sorting is another of these topics. Write it once, and explain why it works.',
        path: '/javascript/coding/js-quicksort-ranks-and-k-smallest',
      },
      {
        label: 'What makes an Angular app slow',
        description: 'For an Angular team. It helps with the table whose rows keep changing.',
        path: '/angular/trivia/angular-performance-optimization',
      },
      {
        label: 'Algorithms for frontend engineers',
        description: 'Which types to learn first when you have only a few evenings.',
        path: '/guides/interview-blueprint/dsa-for-fe',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We used {reports} public accounts of interviews at UiPath, from 2019 to 2026: posts in forums, interview reviews and two articles. The questions that two candidates or more had stand first, and the one that rests only on an account of 2019 is last. Where an account gives just a topic, the question is our wording.',
      'In December 2026 we also read the official pages linked above. The question list shows years and leaves out the sources. Seven accounts show only how old the post is, so we calculated the year.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full UiPath practice set',
    copy:
      'Premium opens every locked question with its answer guide. It also opens the tasks behind them, such as the search box in plain JavaScript, the folder tree, the month calendar and the hard algorithm tasks.',
    buttonLabel: 'Unlock the full UiPath practice set',
    src: 'company_preview_uipath',
  },
  about: [
    'UiPath frontend interview preparation',
    'A search box with suggestions in plain JavaScript and React',
    'Algorithm interviews for frontend engineers',
    'JavaScript and DOM questions in an interview',
  ],
  indexAnchorLabel: 'UiPath frontend interview questions',
};
