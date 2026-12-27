import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Cisco frontend interview guide, with its units Meraki and ThousandEyes. The reported questions live with the process
 * table (company-interview-processes.ts), and the prompts here are the answer guides of its open first row and its 20
 * locked rows, in the order the rows appear. The guide names no source (`sourceDisplay: 'year'`): rows and rounds show
 * the years their accounts give, and the method note says how the questions were collected. The research record is
 * docs/references/company-questions/cisco.md. Open sections (decoders, FAQ, free practice, plan focus up to its colon)
 * name a locked row by its topic only and never link its Premium task. The free links, the first and the last decoder,
 * the stages "Online test: build task" and "Meraki: pairing on moving points" and days 1 to 6 of the plan name rows by
 * number: a row that moves changes them too, and so does the short answer on the URL (row 2). In the plan the open rows
 * come first, and "with Premium" stands before the locked ones. The hero names row 2 with its six candidates, one of
 * them for a UI job: a new account changes it. Everything on Meraki and ThousandEyes stands in a process table of its
 * own, in rows 9 to 12 and in the last decoder. Three tasks may still be in use (the Angular table, the test of May
 * 2024, the pairing at Meraki), so the page names only their kind. Nothing here is a leaked, confirmed or official
 * Cisco question.
 */
export const CISCO_PREVIEW_TITLE = 'Cisco Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const CISCO_PREVIEW_H1 = 'Cisco Frontend Interview Questions';
export const CISCO_PREVIEW_DESCRIPTION =
  'Cisco frontend interview: {#questions} reported questions, the online test with a React app, the Angular round, pairing at Meraki, answer guides and a 7-day plan.';
export const CISCO_PREVIEW_CANONICAL_PATH = '/companies/cisco/preview';
export const CISCO_PREVIEW_TRUST_NOTE =
  'Candidates reported these questions after interviews at Cisco, Meraki or ThousandEyes. We tell them in our own words and write the answer guides. Cisco has not confirmed the questions.';

export const CISCO_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'cisco',
  label: 'Cisco',
  title: CISCO_PREVIEW_TITLE,
  h1: CISCO_PREVIEW_H1,
  description: CISCO_PREVIEW_DESCRIPTION,
  canonicalPath: CISCO_PREVIEW_CANONICAL_PATH,
  trustNote: CISCO_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Cisco frontend prep guide',
    subtitle:
      'Candidates tell of an online test, one or two technical interviews, and a round with a manager. First ask your recruiter: React or Angular? Then start with a free task: finish a half-written React app, or build a todo list in Angular. After that, say the ten short answers on JavaScript, CSS and the browser aloud. Most of the {#questions} questions were reported only once, so learn the subject and not the wording. Meraki and ThousandEyes, two parts of Cisco, have steps of their own.',
    caveat:
      'Ten of the {#questions} questions come from one UI developer alone, from about December 2023. No frontend candidate since 2022 reports an offer: the offers in this guide went to a software engineer and five students. So we do not know which frontend answers were good enough. We read 17 of the {#reports} accounts in full, and only parts of the others.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2017–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'From the accounts',
    title: 'What candidates say after a no, and after offers for other jobs',
    paragraphs: [
      'Out of time: the frontend candidate of May 2024 did not find the test hard. But two functions were still missing at the end, and no answer came. Another candidate blames one forgotten piece of syntax for a no. Our advice: write the shortest function first. If you forget some syntax, say so and ask.',
      'A no without a reason: in 2026 a student passed the interview with the manager and was turned down after a short last one. Two of their own guesses: a CV with too many technologies, and an answer about the next years that had nothing to do with Cisco. Our advice: put the technology of this job first in your CV. When they ask about the next years, end with a goal in this team.',
      'Offers: in 2020 a software engineer got an offer. The code had to run with all edge cases, and then came a small change on request. Five students got offers too, and each was asked about their own projects or CV in detail. No account gives a reason from Cisco. Our advice: have one project that starts on your laptop, and try an empty input before you say "done".',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How far you can trust these accounts',
    paragraphs: [
      'Where we could not read an account in full, we know only the parts that a web search shows. If these parts disagree about the place or the month of a question, we leave both out. For questions 13, 14, 30, 31, 32 and 36, even the year is only the most likely one.',
      'Eight accounts are about general software or student jobs. They back mostly the manager round and the behavioural questions.',
    ],
  },
  roundSpotlights: [
    {
      id: 'online-test',
      kicker: 'Round decoder',
      title: 'The Cisco online test: what was in it, year by year',
      lede: [
        'Eight accounts from 2020 to 2024 describe an online test for frontend, full-stack or software jobs. The last test with an app to build or finish is from May 2024. Cisco still sends tests: one for a junior software job in Bengaluru, in December 2026, had five questions in 90 minutes and no page to build.',
      ],
      facts: [
        { label: 'May 2024, United States', value: '135 minutes for eight questions. One of them was the half-finished app from question 1.' },
        { label: 'About December 2023', value: 'Two hours, with multiple-choice questions and one React task.' },
        {
          label: 'August and October 2023',
          value:
            'Each test had one React task, one algorithm and three short questions, in August on CSS. The one in October took 90 minutes. They are so alike that they may come from one person.',
        },
        { label: 'November 2021', value: 'Two tests without an app. One had 16 short problems. The other had the four problems of question 35.' },
        { label: 'Autumn 2020', value: 'Two tests, each with one algorithm and one app. One app was in React. The other was in Angular or React, in a test of 90 minutes.' },
        {
          label: 'An order of work (our advice)',
          value: 'Read everything first. Answer the short questions, then write the app, then the algorithm. Keep the last ten minutes to run it all once more.',
        },
      ],
      practiceLink: { label: 'Read the answer guide for the half-finished app (free account)', fragment: 'finish-somebody-elses-app' },
      processLink: { label: 'See the online test in the reported process', fragment: 'cisco-interview-process-1-stage-online-test-build-task' },
    },
    {
      id: 'build-a-page',
      kicker: 'Round decoder',
      title: 'The build round: the same decisions in React and in Angular',
      lede: ['This is our advice, in the order in which you meet the decisions.'],
      facts: [
        {
          label: 'Data',
          value:
            'Write the type of one row first, then the call that loads the list. In Angular, HttpClient sends nothing before you subscribe.',
        },
        {
          label: 'State',
          value:
            'Keep only what you cannot work out: the rows, the column to sort by, and how the request is doing. React has useState, Angular has signals. An older Angular project may use streams.',
        },
        { label: 'Derived list', value: 'Sort a copy of the rows for the page, because sort() changes the list itself. In React this is plain code in the component, in Angular a computed signal.' },
        { label: 'List', value: 'Every row needs a stable id. React takes this id as the key of the row, Angular after the word track. The position in the list is not an id.' },
        { label: 'Action', value: 'Say what a click sends, what the row shows while it waits, and what happens when the server says no.' },
        { label: 'Waiting, empty, failed', value: 'Write these three before any styling. "Nothing found" and "could not load" are different sentences.' },
      ],
      practiceLink: { label: 'Build a React table that loads rows from an API and sorts them', path: '/react/coding/react-sortable-api-table' },
      processLink: { label: 'See the build round in the reported process', fragment: 'cisco-interview-process-1-stage-build-round-a-small-page' },
    },
    {
      id: 'javascript-and-browser',
      kicker: 'Round decoder',
      title: 'JavaScript, CSS and the browser: ten answers to say aloud',
      lede: [
        'These ten subjects came up in technical interviews or online tests between 2020 and 2025. Say the short answer, and then tell where you met the subject in your own work.',
      ],
      facts: [
        {
          label: 'Closure',
          value: 'A function remembers the variables around it, also when it runs much later. A click handler that shows an old value often remembers an old render.',
        },
        {
          label: 'Hoisting',
          value:
            'JavaScript knows all names of a scope before the first line runs. You can call a function declaration even above its line. A variable made with var is undefined until its line, and one made with let or const gives an error until then.',
        },
        {
          label: 'Event loop',
          value: 'The running code finishes first. Then all waiting promise callbacks run. Only then comes the next timer or click. The delay of a timer is the shortest wait, not the exact time.',
        },
        { label: 'Reducer', value: 'A function that takes the old state and an action and returns the new state. It helps when one click changes several values.' },
        {
          label: 'Context',
          value: 'It hands a value down the tree without a prop on every level. Every reader renders again when the value changes, so keep an object in useMemo.',
        },
        {
          label: 'What happens after you type a URL',
          value: 'First the browser looks into its cache. Then DNS turns the name into an address. The browser connects with TCP and TLS, or with QUIC in HTTP/3, and asks for the page. It builds the DOM while the HTML arrives, and loads CSS and scripts. A plain script holds up the DOM until it has run, and CSS holds back the first paint. Last come layout and paint. The full answer is linked at question 2.',
        },
        {
          label: 'Authentication and authorization',
          value: 'The first asks who you are, and a failure is a 401. The second asks what you may do, and a failure is a 403.',
        },
        {
          label: 'CSS specificity: which rule wins',
          value:
            'The order is !important, inline style, layer, specificity. An id beats a class, and a class beats a tag. In a tie the later rule wins. A later layer beats an earlier one, and rules outside of layers beat both. With !important it is the other way round: the earliest layer wins.',
        },
        {
          label: 'CSS layout',
          value: 'Flex for one row or one column, grid for rows and columns together. A flex item does not get narrower than its longest word until you set its min-width to 0.',
        },
        {
          label: 'ARIA',
          value: 'It adds what HTML alone does not say. On an icon button, aria-label gives the name, and aria-expanded says whether the menu is open. On a field, aria-describedby points to the error text. A role adds no focus and no keys, so a real button is better than a div with a role.',
        },
      ],
      practiceLink: { label: 'Predict what the event loop runs next, then watch it', path: '/javascript/trivia/js-event-loop' },
      processLink: {
        label: 'See the technical interview in the reported process',
        fragment: 'cisco-interview-process-1-stage-technical-interview-javascript-and-the-browser',
      },
    },
    {
      id: 'manager-round',
      kicker: 'Round decoder',
      title: 'The manager round at Cisco: your project, what Cisco sells, and why Cisco',
      lede: [
        'One frontend candidate in Bengaluru had this round in 2024 and gives no question from it. The nine behavioural questions above come mostly from general software and student interviews. Three facts below help with "What can you tell us about Cisco?"',
      ],
      facts: [
        { label: 'Your project on the screen', value: 'One intern in 2024 had to start their own projects and show the database behind them.' },
        { label: 'Your story in the STAR order', value: 'Situation, task, action, result. Say "I" for your own part, and end with a number.' },
        {
          label: 'What Cisco sells',
          value: 'Switches, routers, Wi-Fi access points and firewalls for organizations, and Webex for online meetings.',
        },
        {
          label: 'The Meraki Dashboard',
          value: 'A web app in which customers watch and set up their networks from the cloud: "millions of network devices", Cisco writes. Two adverts of December 2026 for jobs on this app name React.',
        },
        {
          label: 'Splunk and ThousandEyes',
          value: 'Both belong to Cisco. Splunk shows faults and attacks in apps and servers, ThousandEyes faults in networks.',
        },
        {
          label: 'An answer to "Why Cisco?"',
          value:
            'Our example: "In my last job I built a React page that shows which of our servers are down. The Meraki Dashboard does this for millions of network devices, and I want to learn how you keep it fast."',
        },
      ],
      practiceLink: { label: 'How to tell a STAR story, with an example for each step', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the manager round in the reported process', fragment: 'cisco-interview-process-1-stage-manager-round' },
      drill: {
        note: 'Three of the nine reported questions, in our words.',
        questions: [
          { id: 'a-project-in-detail', text: 'Take us through one of your projects in detail.', source: 'Six accounts, 2019 to 2026' },
          { id: 'why-cisco', text: 'Why do you want to work at Cisco?', source: 'Last interview, intern and software engineer, 2021 and 2022', kind: 'view' },
          { id: 'how-you-solve-a-conflict', text: 'How do you solve a conflict?', source: 'Manager round, software engineer, 2021' },
        ],
        checks: ['The story is over in about two minutes.'],
        viewChecks: ['It is over in less than a minute.'],
      },
    },
    {
      id: 'meraki-and-thousandeyes',
      kicker: 'Round decoder',
      title: 'Meraki and ThousandEyes: code review and system design',
      lede: ['This is our advice. The dice roller below is a free warm-up for questions 9 and 12.'],
      facts: [
        { label: 'Code review at Meraki', value: 'Start the app and use it before you read the code. Give each problem its place and its effect on a user, and name the most serious one first.' },
        {
          label: 'System design at ThousandEyes',
          value: 'The account does not name the task. ThousandEyes looks for problems in networks, and its advert of October 2026 asked for experience with real-time data. So we would practise a page with live alerts. Server-Sent Events connect again by themselves after a lost connection, but not after an answer such as a 503. With a WebSocket you write that part yourself. Say what the user sees meanwhile.',
        },
      ],
      practiceLink: { label: 'Build a dice roller in React, with a timer that stops by itself', path: '/react/coding/react-dice-roller' },
      processLink: { label: 'See the tasks at Meraki and ThousandEyes in the reported process', fragment: 'cisco-interview-process-2-stage-meraki-pairing-on-moving-points' },
    },
  ],
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the Cisco build tasks, algorithms and longer questions',
    intro: 'FrontendAtlas wrote these guides, not Cisco. The examples are our own, and we ran the JavaScript, React and Angular code in them. The first guide opens with a free account.',
    itemListName: 'Answer guides for reported Cisco frontend interview questions',
    items: [
      {
        id: 'finish-somebody-elses-app',
        title: 'A half-finished React app: read it, then write the shortest function first',
        statement:
          'Our example: a chess club has an app in React and TypeScript that shows who sits at which table tonight. Five functions are empty. We take two of them: one moves a player to another table, and one counts who still waits.',
        whatThisMeasures: 'How you work in code that somebody else wrote.',
        clarifyFirst: [
          'Nobody answers in a test. So read the README, and run the tests if there are any: what must each empty function return?',
          'Look in the types: which field can be empty? Here, `table: number | null` says that a player may still wait.',
          'Look in the functions that work: what does the user see when a request fails?',
        ],
        strongAnswer: [
          'Begin with the shortest function: `players.filter((player) => player.table === null).length` counts who waits, and needs no state.',
          'For the move, put the request in `try`. `fetch` throws without a network, but not on a 404 or a 500. So add `if (!response.ok) throw new Error("not saved");`.',
          'Then give React a new list: `setPlayers((old) => old.map((player) => (player.id === id ? { ...player, table } : player)))`. After `player.table = table` React still has the old list, and the page may stay the same.',
          'Switch the button off while the request runs: `disabled={saving.has(player.id)}`. A double click then sends one request. `saving` needs a new Set each time: `setSaving((old) => new Set(old).add(id))`.',
          '`catch` shows a message and leaves the list as it is. `finally` takes the player out of `saving`, again in a copy: `next.delete(id); return next;`, because `delete` itself returns `true`. Otherwise the button can stay off.',
          'With time left, change the page before the answer comes (optimistic update). After a no, put back only this player (rollback), not the whole list.',
        ],
        commonMiss: 'You write all five functions before you press Run for the first time.',
        resourceLabel: 'The five empty functions, with checks',
        resourcePath: '/react/coding/react-finish-the-piano-guide',
      },
      {
        id: 'one-list-two-groups',
        title: 'React state: one list, and a filter for each group',
        statement:
          'Our example: a bicycle rental has two shops with a list each, and some bicycles are in both lists. Show every bicycle once, and let the staff mark which bicycles go to repair.',
        whatThisMeasures: 'Keeping each record only once in state.',
        clarifyFirst: [
          'Which shop is right when two records of one bicycle differ?',
          'Are the ids of the same type in both lists? In a Map, 7 and "7" are two keys.',
          'What do I show when only one shop answers?',
        ],
        strongAnswer: [
          'Ask both shops at once: `await Promise.allSettled([loadNorth(), loadSouth()])`. If one shop fails, you still show the other list and a note.',
          '`allSettled` waits for the slower shop. On a 500, your loader must throw the error itself.',
          'Merge by id with a Map: `byId.set(bike.id, { ...byId.get(bike.id), ...bike })`. The later record wins, field by field.',
          'A later `null` wipes out a good value. Where `null` means "not known", keep the old value: `battery: bike.battery ?? old?.battery ?? null`. But `rentedBy: null` is a true answer: the bicycle is back.',
          'Keep two things in state: the list `bikes`, and a Set `inRepair` with ids. Both groups are filters over `bikes`.',
          'A click makes a new Set: `const next = new Set(old); if (!next.delete(id)) next.add(id); return next;`. If you change the old Set, React sees no difference.',
          'With three groups, keep a Map from id to group instead of the Set.',
        ],
        commonMiss: 'You keep one array in state for each group. Soon the same bicycle is in both arrays, or in none.',
        resourceLabel: 'Two lists with one state',
        resourcePath: '/react/coding/react-transfer-list',
      },
      {
        id: 'rebuild-a-page-in-angular',
        title: 'From a picture to a working Angular table, in the right order',
        statement:
          'Our example: the picture shows a page of a parcel office, with a long table on several pages. Rebuild this page in Angular. A collected parcel leaves the table.',
        whatThisMeasures: 'Finding the data and the state behind a picture.',
        clarifyFirst: [
          'Does the server send all parcels, or one page at a time?',
          'What happens when a colleague has already marked the parcel?',
          'What should the page show when no parcel is left?',
        ],
        strongAnswer: [
          'Name the columns and controls in the picture. Write a real `<table>` with `<th scope="col">` and three fixed rows, and load data last.',
          'Load the list: `this.http.get<Parcel[]>("/api/parcels").subscribe({ next: (list) => { this.parcels.set(list); this.state.set("ready"); }, error: () => this.state.set("failed") })`. A 404 or a 500 arrives in `error`, not in `next`.',
          'Keep three signals: `parcels`, `page` and `state`. Compute `rows`, the ten parcels of this page, and `pages = computed(() => Math.max(1, Math.ceil(this.parcels().length / 10)))`.',
          'Write `@for (parcel of rows(); track parcel.id)`, with "No parcel is waiting" in `@empty`. Show the table only when the request is ready.',
          '"Collected" sends a second request. Remove the parcel in `next`, and after a 409 too, because a colleague was faster. After any other error the parcel stays, with a message.',
          'When page 3 loses its only parcel, go back to page 2: `this.page.update((page) => Math.min(page, this.pages()))`. On the last page, "Next" is off.',
          'If the server sends one page at a time, `pages` counts from the total in its answer. After a removal, take 1 from the total, correct the page as above, then load.',
        ],
        commonMiss: 'The table looks good, but it goes blank when the last page loses its only parcel.',
        resourceLabel: 'An Angular table with pages',
        resourcePath: '/angular/coding/angular-pagination-table',
      },
      {
        id: 'an-address-for-each-trail',
        title: 'Angular routing: an address for each trail',
        statement:
          'Our example: a hiking club wants an address for each trail, which members can send to a friend. A button on that page leads to the next trail. The app has a ready service.',
        whatThisMeasures: 'Using the router, a stream and the template together.',
        clarifyFirst: [
          'Does the service find a trail by its id?',
          'What should the page show for an unknown id?',
          'Is this a new Angular with `@if`, or an older version?',
        ],
        strongAnswer: [
          'The route is `{ path: "trails/:id", component: TrailPage }`, with a `<router-outlet />` in the shell.',
          'The page reads the id as a stream: `route.paramMap.pipe(map((p) => Number(p.get("id"))), switchMap((id) => this.find(id)))`. The id is text, so you need `Number`. For `/trails/abc`, `Number` gives `NaN`: show "unknown" without a request.',
          'Why not `route.snapshot`? From trail 7 to trail 8 Angular keeps the component, and the old id stays.',
          '`find` calls the service and catches the error. Only a 404 means an unknown id: `catchError((e: HttpErrorResponse) => of(e.status === 404 ? "unknown" as const : "failed" as const))`. With `catchError` outside of `switchMap`, the first error ends the stream, and no other trail loads.',
          'Put `startWith("loading" as const)` after `catchError`. Otherwise the old trail stays until the new one is there.',
          'Read the stream once: `@if (trail$ | async; as trail)`. Two `async` pipes send two requests.',
          'Now `trail` is a trail or one of three words, and a word has no `next`. So rule out the words first: `@if (trail === "loading") { … } @else if (trail === "unknown") { … }`, and the same for "failed".',
          'The last `@else` shows the trail and the link: `@if (trail.next) { <a [routerLink]="[\'/trails\', trail.next]">Next trail</a> }`.',
        ],
        commonMiss: 'You write `href` instead of `routerLink`. The link works, but the browser loads the whole app again.',
        resourceLabel: 'Routes and outlets in Angular',
        resourcePath: '/angular/trivia/angular-routing',
      },
      {
        id: 'points-into-a-shape',
        title: 'Moving points in React: one step function, one timer',
        statement:
          'Our example: eight points stand on a grid, and each point has its place in a ring. After "Start" all points move one field per tick, until the ring is complete.',
        whatThisMeasures: 'Keeping the rule for the movement apart from the timer.',
        clarifyFirst: [
          'May a point move diagonally?',
          'Should the page say when the ring is complete?',
          'Should the points glide, or jump from field to field?',
        ],
        strongAnswer: [
          'Draw the points first, with `transform: translate(…)` and 40 pixels for each field. For a smooth glide, give `transform` a `linear` transition as long as one tick.',
          'Write one pure function, `step`, for all points: `points.map((p) => ({ ...p, x: p.x + Math.sign(p.toX - p.x), y: p.y + Math.sign(p.toY - p.y) }))`. `Math.sign` gives -1, 0 or 1, so on whole numbers no point runs past its place. Without diagonal moves, change `y` only when `x` is right.',
          'Work out the end from the positions: `const done = points.every((p) => p.x === p.toX && p.y === p.toY)`.',
          'Try `step` with a button first. Then use one timer for all points. An effect begins with `if (!running || done) return;`, starts a `setTimeout` for `setPoints(step)`, and clears the timer in the cleanup. Each new position starts the next timer.',
          'Round every place in the ring: `toX: Math.round(5 + 3 * Math.cos(angle))`. Each step is 1. A point at 7 that belongs at 7.12 jumps to 8, back to 7, and never stops.',
          'The other way is `requestAnimationFrame`. In each frame `t = Math.min(1, elapsed / 800)` grows to 1, and `x = fromX + (toX - fromX) * t`. This needs no rounding, and all points arrive together.',
        ],
        commonMiss: 'Each point gets a timer of its own. Some timers still run when everything should stand still.',
        resourceLabel: 'Build our version in React',
        resourcePath: '/react/coding/react-points-into-formation',
      },
      {
        id: 'join-the-overlapping-ranges',
        title: 'Merge overlapping ranges: sort by start, then compare with the last range',
        statement:
          'Our example: a greenhouse writes down when its lamps were on, in minutes: `[[60, 95], [5, 50], [20, 30], [90, 110]]`. Return the times when at least one lamp was on. Here that is `[[5, 50], [60, 110]]`.',
        whatThisMeasures: 'Whether you see that sorting first makes the rest easy.',
        clarifyFirst: ['Are the ranges sorted?', 'Do `[5, 10]` and `[10, 15]` become one range?', 'May I change the input?'],
        strongAnswer: [
          'Sort a copy by the start: `[...ranges].sort((a, b) => a[0] - b[0])`.',
          'Build the result in `out`. Compare each range only with the last range in `out`, because all ranges before it ended earlier.',
          'If the two ranges touch or overlap, the last range grows: `if (last && start <= last[1]) last[1] = Math.max(last[1], end);`. Otherwise push a new range.',
          'Try a short range inside a long one, here `[20, 30]` inside `[5, 50]`. Without `Math.max` your result ends at minute 30, not at 50.',
          'Push `[start, end]` and not the pair from the input. Otherwise you change the data of the caller.',
          'The sort costs n log n, and the loop after the sort costs n.',
          'A harder version can ask how many lamps were on at once. Put all starts (+1) and all ends (-1) in order of time, and keep a running sum. If one range ends when the next begins, ask whether that counts as two lamps. If not, the end goes first.',
        ],
        commonMiss: 'You forget to sort. `[[2, 5], [9, 12], [4, 10]]` is one long range, but your loop returns two ranges.',
        resourceLabel: 'Three more tasks on ranges',
        resourcePath: '/javascript/coding/js-interval-toolkit',
      },
      {
        id: 'notes-for-a-review',
        title: 'Code review: notes that you can defend aloud',
        statement:
          'Our example: before the interview you get the code of a small bakery app. Read it like a pull request from a colleague. Then defend your notes in the interview.',
        whatThisMeasures: 'How you find the most serious problem and explain it.',
        clarifyFirst: ['Should I only comment, or fix things as well?', 'Do I review one change, or the whole code?', 'How much time do you expect me to spend?'],
        strongAnswer: [
          'Read `package.json` before you install. `npm install` can run scripts of the repository and of every package that it installs. `--ignore-scripts` stops both, but not `npm start`, so read the `start` script as well.',
          'Then start the app and use it. Note what you did, what you expected and what happened.',
          'Read in the direction of the data: types, request, state, and the components last.',
          'Give each note the place, the effect on a user, and a proposal. "`OrderList.tsx`, line 40. After a failed save the order is gone from the list. Put the order back and show a message."',
          'Sort your notes by weight: lost data and security first, then bugs, then code that is hard to read.',
          'Begin with the most serious problem: "This problem would stop the merge for me."',
        ],
        commonMiss: 'All thirty notes look equally important. The bug that loses data is number 22, between two missing commas.',
        resourceLabel: 'Four pull requests to review',
        resourcePath: '/react/coding/react-four-pull-requests-review',
      },
      {
        id: 'a-small-game-against-the-clock',
        title: 'A small React game in four steps, against the clock',
        statement:
          'Our example: there are nine lamps, and one is lit. A click on this lamp gives a point, and another lamp lights up. After ten clicks the game is over. Build the game in React in four steps: board, click, score, end.',
        whatThisMeasures: 'Whether your app runs after each small step.',
        clarifyFirst: [
          'Do I see all four steps now, or one after the other?',
          'Does a wrong click cost anything?',
          'May the same lamp light up twice in a row?',
        ],
        strongAnswer: [
          'Plan the time aloud: ten minutes for each step, and five at the end.',
          'One object holds the game: `{ lit: 4, round: 1, score: 0 }`. The game is over at `round > 10`, so the end needs no extra state.',
          'Write the rules as a pure function: `play(game, clicked, next)`. When the game is over, `play` returns the old game.',
          'Draw the next lamp in the click handler: `(lit + 1 + Math.floor(Math.random() * 8)) % 9` is always another lamp. Inside `setGame` you would draw two numbers in development, because Strict Mode calls that function twice.',
          'Make the lamps real buttons with names, such as "Lamp 3, lit".',
          'With ten minutes left, drop colours and best scores. Finish the last step and a button for a new game.',
        ],
        commonMiss: 'The look of the board takes 30 minutes, and no time is left for the rule that ends the game.',
        resourceLabel: 'A dice roller in four steps',
        resourcePath: '/react/coding/react-dice-roller',
      },
      {
        id: 'two-sorted-lists-one-pass',
        title: 'Merge two sorted lists: walk through both once',
        statement:
          'Our example: two weather stations send temperatures that are already in order, such as `[-4, 0, 3]` and `[1]`. Return one ordered array, without `sort()`, and leave both inputs as they are.',
        whatThisMeasures: 'Using the order that both lists already have.',
        clarifyFirst: ['Do both lists start with the smallest number?', 'Can a list be empty?', 'Does the order of equal values matter?'],
        strongAnswer: [
          'Begin with the idea: "The smallest number left is at the front of one of the two lists."',
          'Keep two positions, `i` and `j`. Compare `a[i]` with `b[j]`, push the smaller value, and move only the position of that list.',
          'Loop while both lists have something left: `while (i < a.length && j < b.length)`. Then add the rest of the list that is not finished.',
          'With `<=`, equal values come from the first list first. Records with the same date then keep their order.',
          'A zero breaks the short form `(a[i] || Infinity) <= (b[j] || Infinity)`. This form takes 0 for "nothing left" and returns `[-4, 1, 0, 3]`.',
          'Each comparison puts one number into the result, so time and memory grow with n + m.',
          'A harder version writes the result into the first array. Fill that array from the back, so that you overwrite no number that you still need.',
        ],
        commonMiss: 'Your loop ends when one list is empty, and the rest of the other list is missing.',
        resourceLabel: 'Write the merge, with checks',
        resourcePath: '/javascript/coding/js-merge-sorted-arrays',
      },
      {
        id: 'the-first-box-that-holds-both',
        title: 'Lowest common ancestor: count from below',
        statement:
          'Our example: the boxes in a store room stand inside each other, and each box has a `label` and a list `inside`. For two labels, return the smallest box that holds both.',
        whatThisMeasures: 'Whether you can say what a recursive call returns.',
        clarifyFirst: [
          'Are both labels certain to be in the room?',
          'If one box stands inside the other, is the outer box the answer?',
          'Does a box know the box around it?',
        ],
        strongAnswer: [
          'Say first: "Each call returns how many of the two labels are in this box: 0, 1 or 2."',
          'Count the box itself, then add the boxes inside: `let n = Number(box.label === a) + Number(box.label === b); for (const inner of box.inside) n += count(inner);`.',
          'On the way back up, the first box with 2 is the answer. Do not overwrite this answer.',
          'If one label does not exist, the count stays at 1, and you return `null`. The well-known short solution returns the box of the other label.',
          'You visit each box once, and the calls go as deep as the boxes.',
          'If each box knows the box around it, put the first box and every box around it into a Set. Then go up from the second box until you reach a box in the Set.',
        ],
        commonMiss: 'A new search from the top on every level opens the same boxes many times.',
        resourceLabel: 'The shared ancestor, with checks',
        resourcePath: '/javascript/coding/js-tree-path-between-nodes',
      },
      {
        id: 'a-queue-with-two-doors',
        title: 'A deque: both ends in constant time',
        statement:
          'Name two data structures that are fast at both ends, also with a million elements. Say why a JavaScript array is not one of them. Then write such a structure.',
        whatThisMeasures: 'Knowing what each operation of a data structure costs.',
        clarifyFirst: ['Do you mean the idea, or the types of one language?', 'Must adding be fast at both ends too?', 'Do I ever need an element from the middle?'],
        strongAnswer: [
          'Say the idea first: a deque is open at both ends. Then name two ways to build a deque. In a doubly linked list, each node knows both neighbours. A ring buffer is an array in which position 0 follows the last position.',
          'An array is fast at the back with `pop()`. After `shift()` all other elements get a new position, and that takes long in a long array.',
          'The short way is a `Map` with two counters: `front` is the first key, `back` the next free key, and `size` is `back - front`.',
          '`addFront` is what a plain queue does not have: `this.items.set(--this.front, x)`. The key can be -1, and a `Map` allows that.',
          '`takeFront` reads and deletes the key `front`, then adds 1 to `front`. `takeBack` first takes 1 from `back`, then reads and deletes that key.',
          'Begin both with `if (this.size === 0) return undefined;`, or the size of an empty deque becomes -1.',
        ],
        commonMiss: 'You answer "an array, because of `shift` and `pop`". An array has both methods, but only `pop` is cheap.',
        resourceLabel: 'Why shift() can be slow',
        resourcePath: '/javascript/trivia/js-queue-vs-stack',
      },
      {
        id: 'third-largest-in-one-pass',
        title: 'Third-largest number: ask about equal numbers, then use three variables',
        statement: 'Our example: a mountain race wrote down how many hundred metres each runner climbed, `[70, 8, 70, 31, 8]`. Return the third-largest number.',
        whatThisMeasures: 'Whether you clear up the task before you write code.',
        clarifyFirst: ['Do two equal numbers take one place or two?', 'What do I return when there is no third number?', 'Can numbers be negative?'],
        strongAnswer: [
          'Show why the first question matters. If equal numbers share a place, the answer here is 8. If each takes its own place, the answer is 31.',
          'The short form, when equal numbers share a place: `[...new Set(numbers)].sort((a, b) => b - a)[2] ?? null`.',
          'Then offer one pass with `first`, `second` and `third`. Skip a number that is already in one of these variables.',
          'A new largest number pushes the others down: `[first, second, third] = [n, first, second]`. A number between `first` and `second` changes only `second` and `third`.',
          'Start all three variables at `-Infinity`. If you start at 0, you get 0 for the list `[-5, -9, -2]`.',
          'With fewer than three different numbers, `third` is still `-Infinity`, and you return `null`.',
          'Compare the cost aloud: "The sort is n log n, the single pass is n. For ten numbers I would take the sort, because it is easier to read."',
        ],
        commonMiss: 'You call `numbers.sort()` without a compare function. JavaScript then sorts as text, and 100 comes before 8.',
        resourceLabel: 'Warm-up: the second-largest number',
        resourcePath: '/javascript/coding/js-array-warm-ups',
      },
      {
        id: 'one-function-two-forms',
        title: 'Promises and async/await: the same function, written twice',
        statement:
          'Our example: load a user, then the next train from their station, and return the time of this train. Write the function with `.then`, and again with `async` and `await`. What happens in each version when a request fails?',
        whatThisMeasures: 'Knowing where an error goes in each version.',
        clarifyFirst: [
          'Should my function handle the error, or pass it on?',
          'Does the second request need the answer of the first?',
          'What should the caller get when there is no train?',
        ],
        strongAnswer: [
          'The chain: `return getUser(id).then((user) => getTrain(user.station)).then((train) => train?.time ?? null);`. Without the first `return` the caller gets `undefined`.',
          'The version with `await`: `const user = await getUser(id); const train = await getTrain(user.station); return train?.time ?? null;`. This function returns a promise too.',
          'In the chain an error goes to the next `.catch`. With `await` the error goes to the `catch` of the `try` around the call.',
          'The trap is `return getTrain(station)` inside `try`. Without `await` the function has left the block before the request fails, and your `catch` does not run.',
          'An `async` function passes errors on to its caller. If you neither `await` nor `return` a call, no caller hears of its error: you get an unhandled rejection.',
          'When two requests do not need each other, start both at once: `await Promise.all([a(), b()])`. It fails as soon as one request fails. The other request goes on, but you never see its result.',
        ],
        commonMiss: 'You say that async/await has replaced promises. Then they ask: "What does an `async` function return?"',
        resourceLabel: 'Promise chains and async/await',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'a-small-class-and-its-chain',
        title: 'Inheritance and abstraction: two classes and the prototype chain',
        statement:
          'Show inheritance and abstraction with a small example of your own. Then say what happens in JavaScript when somebody calls a method on your object.',
        whatThisMeasures: 'Whether you can explain inheritance and abstraction with code.',
        clarifyFirst: ['Do you want JavaScript, or may I choose the language?', 'Should I use `class`, or show the prototypes under it?', 'Should I also say when I would not use inheritance?'],
        strongAnswer: [
          'Take something small: `class Ticket` for a museum, with `total(people)`, and `label(people)`, which prints the total. The field `#price` is private: this is encapsulation.',
          'Inheritance: `class GroupTicket extends Ticket` calls `super.total(people)` and takes off 20 percent from ten people on.',
          'Abstraction: `label` has to know that `total(people)` exists, but not how `total` works. TypeScript can demand such a method with `abstract`. In JavaScript the base class can throw an error instead.',
          'Polymorphism: `label` stands only in `Ticket`, but it calls `this.total(people)`. A group ticket has its own `total`, so its label shows the lower price.',
          'JavaScript looks for `label` on the ticket, then on `GroupTicket.prototype`, then on `Ticket.prototype`. This is the prototype chain.',
          'When should you not use inheritance? When two things only share some code. Then use composition, where one object holds the other, or share one function.',
        ],
        commonMiss: 'You show a dog and a cat with different sounds. This does not show why a class helps.',
        resourceLabel: 'How the prototype chain works',
        resourcePath: '/javascript/trivia/js-prototypal-inheritance',
      },
      {
        id: 'patterns-with-one-example',
        title: 'React patterns, shown on a box that opens and closes',
        statement: 'Our example: a box that opens and closes. Show with this box which React patterns you know, and say which pattern you would choose today.',
        whatThisMeasures: 'Whether you can give a reason for each pattern.',
        clarifyFirst: [
          'Patterns to share logic, or patterns for the shape of a component?',
          'Should I name several patterns, or go deep into one?',
          'Do other teams fill the box with their own content?',
        ],
        strongAnswer: [
          'Custom hook: `const { open, toggle } = useFold();`. The hook shares the logic and not the state, so two boxes open and close on their own. The button gets `aria-expanded={open}`.',
          'Compound components: `<Fold><Fold.Button>More</Fold.Button><Fold.Body>Text</Fold.Body></Fold>`. The parts share one state through Context, and whoever uses `Fold` decides what stands between the parts.',
          'Controlled or uncontrolled: with `open` and `onToggle` as props the parent decides. Without these props the box keeps its own state.',
          'Two older patterns. Render prop: the box calls a function from its props with `open`. Higher-order component: `withFold(Card)` returns a new component.',
          'A `Fold.Button` outside of `Fold` finds no Context. Throw an error: "Use Fold.Button inside Fold."',
          'Choose aloud: "For logic I take a hook. For a box that other teams fill, I take compound components."',
        ],
        commonMiss: 'You list seven names. Then they ask: "Where did you use the third pattern?"',
        resourceLabel: 'Render props and higher-order components',
        resourcePath: '/react/trivia/react-render-props-vs-hocs',
      },
      {
        id: 'from-html-to-first-paint',
        title: 'Critical rendering path: from HTML to the first paint',
        statement:
          'Our example: a page has a photo, a heading under it, and a stylesheet and a script in the head. What does the browser do until the heading is visible, and what would you change?',
        whatThisMeasures: 'Knowing what delays the first paint.',
        clarifyFirst: ['Does the network count too?', 'Is the script needed for the first view?', 'Is it a first visit, or are the files in the cache?'],
        strongAnswer: [
          'Step 1, the DOM: the parser reads the HTML. A plain script in the head stops the parser, and that script waits for a stylesheet above it. With `defer`, `async` or `type="module"` the parser goes on.',
          'Step 2, the CSSOM: the browser reads the CSS. Nothing is painted before the stylesheet has arrived.',
          'Step 3, the render tree: DOM and CSSOM together, without the elements that have `display: none`.',
          'Steps 4 and 5: layout works out sizes and places, and paint draws the elements.',
          'Then look in the network panel. If the script arrives last, add `defer`.',
          'If the CSS arrives last, write the rules of the first view into a `<style>` in the head, and split the rest by `media`. On a phone, `<link rel="stylesheet" href="wide.css" media="(min-width: 60em)">` does not delay the first paint.',
          'Give the photo `width` and `height`. Without them the heading jumps down later.',
        ],
        commonMiss: 'You name the five steps in order, but you have no answer to "And what would you change?"',
        resourceLabel: 'What blocks the first paint',
        resourcePath: '/html/trivia/html-parsing-rendering',
      },
      {
        id: 'one-page-several-languages',
        title: 'A page in several languages: English, Czech and Hebrew',
        statement:
          'Our example: the page of a town library says "3 books, due on 4 March, fee 2.50". Prepare the page for English, Czech and Hebrew, and say what has to change besides the words.',
        whatThisMeasures: 'Whether you also think of dates, plurals and text direction.',
        clarifyFirst: [
          'Does the user choose the language, or does the address decide?',
          'Must search engines find each language?',
          'What do we show when a translation is missing?',
        ],
        strongAnswer: [
          'Internationalization prepares the code once. Localization adds one language and one country.',
          'Keep whole sentences under a key, with a place for each value: `"due": "Due on {date}"`. Parts joined with `+` break, because word order differs.',
          'Plurals need more than `n === 1 ? book : books`. `new Intl.PluralRules("cs").select(n)` gives "one" for 1, "few" for 3 and "other" for 5. A library such as FormatJS does this with ICU messages: `{count, plural, one {# book} other {# books}}`.',
          'Let `Intl.DateTimeFormat` write the date. For `2027-03-04` add `timeZone: "UTC"`, or a reader in New York sees 3 March. If the server also sends a time, use the time zone of the town library.',
          'The fee needs its currency: `new Intl.NumberFormat("cs", { style: "currency", currency: "EUR" })`.',
          'Hebrew runs from right to left. Set `lang` and `dir="rtl"` on `<html>`, and write `margin-inline-start` instead of `margin-left`.',
          'Give each language its own address, and link the versions with `hreflang`.',
          'When a text is missing, log the key and show the English text, on the Hebrew page with `lang="en" dir="ltr"`.',
        ],
        commonMiss: 'You only add a file with translations. On the Hebrew page the arrow for "back" still points the wrong way.',
        resourceLabel: 'Several languages in a whole app',
        resourcePath: '/javascript/trivia/web-app-several-languages',
      },
      {
        id: 'a-union-that-leaves-both-sets-alone',
        title: 'Union of two sets: return a new set, and change neither',
        statement:
          'Our example: two ice cream stands each have a set of flavours. Write a class with a method `union(other)` that returns all flavours of both stands, each flavour once. Neither stand may change.',
        whatThisMeasures: 'Returning a new object instead of changing an old one.',
        clarifyFirst: ['May I use the built-in `Set`?', 'Should the method return an object of the same class?', 'Are the values texts, numbers or objects?'],
        strongAnswer: [
          'With the built-in `Set`: `union(other) { return new Stand([...this.items, ...other.items]); }`, and the constructor does `this.items = new Set(items)`. A Set drops duplicates and keeps the order.',
          'Return a new `Stand`, so that `a.union(b).union(c)` works. A loop with `this.items.add(x)` would change the first stand.',
          'Test with 1 and "1". For a Set these are two values. As keys of a plain object they are the same key.',
          'Without `Set`, and only for texts and numbers: store each value in an object `seen`, under the key `typeof x + ":" + x`. So 1 and "1" stay apart.',
          'Objects need an id. As a key they all become "[object Object]", and in a Set two objects with the same fields are two values.',
          'New browsers have a `union` method on `Set`. Say so, and still write your own.',
        ],
        commonMiss: 'You check each value with `includes` on an array. With ten thousand flavours on each side that can take more than a hundred million comparisons.',
        resourceLabel: 'Map, Set and equal values',
        resourcePath: '/javascript/trivia/js-map-set-get',
      },
      {
        id: 'a-sign-in-from-click-to-sign-out',
        title: 'A sign-in from the click to the sign-out: what is stored where',
        statement:
          'Our example: a member signs in to the site of a garden club and is still signed in the next morning. What happens, and what is stored where?',
        whatThisMeasures: 'Following one user through browser and server.',
        clarifyFirst: ['How long may somebody stay signed in?', 'Are page and API on the same domain?', 'Must a sign-out end the session on every device?'],
        strongAnswer: [
          'The form sends the password by POST over HTTPS. The server keeps only a slow, salted hash, such as Argon2.',
          'The server saves a session with an end date, and sends its random id in a cookie: `HttpOnly; Secure; SameSite=Lax`, with a `Max-Age` of a few days. Without the end date, a stolen id works for ever.',
          '`HttpOnly` hides the id from scripts. Against CSRF, `SameSite=Lax` keeps the cookie out of a POST from another site. A link still sends the cookie, so no GET may change anything.',
          'The next morning `GET /api/me` gives the user or a 401.',
          'If the API has its own subdomain, every request needs `credentials: "include"`. The server answers with `Access-Control-Allow-Credentials: true`, and `Access-Control-Allow-Origin` names the exact origin of the page: `https://www.club.example`, without a path, not `*`.',
          'There, the browser asks with `OPTIONS` before a sign-in with JSON, and the answer needs `Access-Control-Allow-Headers: content-type`.',
          'A script cannot delete an `HttpOnly` cookie. On sign-out the server deletes the cookie in its answer, and ends one or all sessions.',
        ],
        commonMiss: 'You put a token into `localStorage`, where any script on the page can read it.',
        resourceLabel: 'Session cookies and tokens',
        resourcePath: '/javascript/trivia/js-jwt-vs-session-cookies',
      },
      {
        id: 'read-four-take-the-shortest',
        title: 'Four short problems: read all of them, then start with the shortest',
        statement: 'Our examples: four small problems in one test, each with an input, the answer and the idea.',
        whatThisMeasures: 'How you divide your time between the problems.',
        clarifyFirst: [
          'Look in the text of the problem: how large can the input get?',
          'Does each passed check give points, or only a full solution?',
          'Can the input be empty?',
        ],
        strongAnswer: [
          'Note one input and its answer for each problem, and begin with the shortest one.',
          'Count words. Input `"  two  cats "`, answer 2. Idea: look for words, not for gaps, `(text.match(/\\S+/g) ?? []).length`. An empty text then gives 0.',
          'Find numbers that read the same from both sides. Input `[7, 10, 33, 454]`, answer `[7, 33, 454]`. Idea: turn each number into text and compare the text with its mirror, `s === [...s].reverse().join("")`.',
          'Count different fractions. Input `[[1, 2], [2, 4], [3, 4]]`, answer 2, because one half is there twice. Idea: shorten each fraction with `const gcd = (a, b) => (b ? gcd(b, a % b) : a);`, and put the text, such as "1/2", into a Set. The value of `a / b` is not safe for large numbers.',
          'Make groups with a sum of at most 60, in the given order. Input `[30, 25, 50, 20]`, answer `[[30, 25], [50], [20]]`. Idea: one running sum, and a new group when the next number does not fit. Ask whether a number can be larger than 60, and never close an empty group.',
          'Keep ten minutes to run all four functions with an empty and a huge input.',
        ],
        commonMiss: 'You spend forty minutes on the first problem because it stood first.',
        resourceLabel: 'Four short number problems',
        resourcePath: '/javascript/coding/js-number-warm-ups',
      },
      {
        id: 'one-update-step-by-step',
        title: 'A React update, step by step: render, commit, effects',
        statement:
          'Our example: `LiftStatus` listens to a ski lift in an effect, and keeps the last message in its state `status`. The prop `lift` changes from "North" to "East". What does React do, in which order?',
        whatThisMeasures: 'Knowing when each part of your code runs.',
        clarifyFirst: ['Function components, or classes too?', 'Should I begin with what starts an update?', 'Should I name typical mistakes?'],
        strongAnswer: [
          'What starts an update: new state, a new Context value, or a parent that renders. Three `set` calls in one click give one render (batching).',
          'A child renders with its parent, unless it came in as `children`, or is in `memo` with the same props.',
          'Render: React calls `LiftStatus` with "East" and compares the result with the last render (reconciliation). The page has not changed yet.',
          'Commit: React changes only what differs on the page. `useLayoutEffect` runs now, before the browser paints.',
          'Then the effects, normally after the paint, but after a click often before it: the cleanup of the old effect, which still sees "North", and then the new effect with "East".',
          'With `[lift]` the effect runs again only when `lift` changes. With `[]` the component goes on listening to "North".',
          'For a moment the page says "East" with the old `status` from North. `<LiftStatus key={lift} lift={lift} />` starts with fresh state.',
          'In a class, cleanup and new effect belong in `componentDidUpdate(prevProps)`, behind `if (prevProps.lift !== this.props.lift)`, and the last cleanup in `componentWillUnmount`.',
        ],
        commonMiss: 'You say that `setStatus` changes the page at once. But `console.log(status)` in the next line prints the old value.',
        resourceLabel: 'Render phase and commit phase',
        resourcePath: '/react/trivia/react-render-vs-commit-phase',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Cisco frontend interview preparation plan',
    intro:
      'Each day takes about 90 minutes, day 6 two hours. The numbers in brackets are questions from the list above. Is the next step in three days? Before an online test do days 1, 3 and 6, and before an interview days 2, 3 and 5. For an Angular job begin with day 2, and for Meraki or ThousandEyes with day 4.',
    days: [
      {
        day: 'Day 1',
        focus:
          'Finish what somebody else began (question 1): first write to your recruiter and ask for the framework, the tool and the rule on AI. Then complete a half-finished app in 35 minutes, and run it after each function.',
        artifact: 'A mail to the recruiter, a complete app, and a note that says where the minutes went.',
        practice: [
          { label: 'Five empty functions in a React and TypeScript app', path: '/react/coding/react-finish-the-piano-guide' },
          { label: 'One change to a working React app', path: '/react/coding/react-watchlist-change-request' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'One table in the framework of the team (questions 3 and 8, and with Premium 4, 6 and 7): load the rows, write the waiting, empty and failed states, and then add the controls. Questions 3 and 4 are for React, 6 to 8 for Angular. No answer from the recruiter yet? Take the framework that the advert names first.',
        artifact: 'A table that you can build again in 45 minutes without looking.',
        practice: [
          { label: 'React: a table with rows from an API', path: '/react/coding/react-sortable-api-table' },
          { label: 'Angular: pipes, above all the async pipe', path: '/angular/trivia/angular-pipes' },
          { label: 'Angular: a table with pages', path: '/angular/coding/angular-pagination-table' },
          { label: 'Angular: filter a list with signals', path: '/angular/coding/angular-filterable-user-list' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'Small array tasks aloud (question 14, and with Premium 13 and 17): sort without the built-in sort, merge two sorted lists, and find the third-largest number.',
        artifact: 'Three functions, and for each the input that broke your first version.',
        practice: [
          { label: 'Quicksort and two more questions on order', path: '/javascript/coding/js-quicksort-ranks-and-k-smallest' },
          { label: 'Merge two sorted arrays', path: '/javascript/coding/js-merge-sorted-arrays' },
          { label: 'Array warm-ups', path: '/javascript/coding/js-array-warm-ups' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'A list that grows, or things that move (question 5, and with Premium 9 and 12): for a React or Angular job, build a todo list with add, tick off and remove. For Meraki, make points move. For ThousandEyes, build a small game and plan the design case. Explain each step aloud.',
        artifact: 'One app that ran after each step. If things move in it, the timer stops by itself.',
        practice: [
          { label: 'React: a todo list', path: '/react/coding/react-todo-list' },
          { label: 'Angular: a todo list', path: '/angular/coding/angular-todo-list-starter' },
          { label: 'Meraki: points that fly into a shape', path: '/react/coding/react-points-into-formation' },
          { label: 'ThousandEyes: a console with live alerts', path: '/system-design/monitors-and-alerts-console' },
        ],
      },
      {
        day: 'Day 5',
        focus: 'Ten answers aloud: take the ten subjects from the section on JavaScript, CSS and the browser, two minutes for each. With Premium, add promises, the first paint, sign-in, and what happens when React updates (questions 19, 23, 33 and 36). Then read the four pages below, and say your answers again with what was missing.',
        artifact: 'A recording. Listen to it once, and repeat the two weakest answers.',
        practice: [
          { label: 'CSS specificity, layers and order', path: '/css/trivia/css-cascade-order' },
          { label: 'What happens after you type a URL', path: '/javascript/trivia/js-what-happens-when-you-type-a-url' },
          { label: 'Session cookies and tokens', path: '/javascript/trivia/js-jwt-vs-session-cookies' },
          { label: 'Mounting, updating and unmounting in React', path: '/react/trivia/react-component-lifecycle' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'A test against the clock: two hours for one small app in your framework, one algorithm (question 14, or 15 with Premium) and short questions (30, and with Premium 16, 31 and 35). For React, build question 3 again. For Meraki, take questions 10 and 11 (both with Premium) in place of the app and the algorithm. Work without AI, unless your recruiter allows it.',
        artifact: 'A list of what is not finished, the most important part first.',
        practice: [
          { label: 'React: a list with all its states', path: '/react/coding/react-fetch-list-states' },
          { label: 'Angular: a search with all its states', path: '/angular/coding/angular-debounced-search' },
          { label: 'One algorithm: the shared ancestor in a tree', path: '/javascript/coding/js-tree-path-between-nodes' },
          { label: 'For Meraki: three tasks on ranges', path: '/javascript/coding/js-interval-toolkit' },
        ],
      },
      {
        day: 'Day 7',
        focus: 'Your project and your questions: tell one project in two minutes, start it on your laptop, and answer the nine behavioural questions.',
        artifact: 'Four short stories with a number in each, and three questions for the team.',
        practice: [{ label: 'How to tell a STAR story', path: '/guides/behavioral/stories' }],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Cisco frontend interview preparation questions',
    items: [
      {
        question: 'Is there a HackerRank test in the Cisco frontend interview?',
        answer:
          'Often, yes. At least three candidates name HackerRank as the tool. Students in India had a test too, with multiple-choice questions and algorithms.',
      },
      {
        question: 'Does Cisco ask React JS or Angular questions in frontend interviews?',
        answer:
          'Both. The tests were mostly in React, and the newest build round was in Angular. In December 2026 an open job in Bengaluru asked for a "UI Developer with strong experience in Angular". Prepare the framework of your advert, and be able to say in two sentences how the other one works.',
      },
      {
        question: 'Are there algorithm questions in a Cisco front end developer interview?',
        answer:
          'Yes, mostly short ones on an array, and one on a tree. In 2025 a frontend candidate had been told to expect testing, patterns, React and TypeScript, and then got a small algorithm.',
      },
      {
        question: 'What is different at Meraki, ThousandEyes, Splunk or Webex?',
        answer:
          'Meraki and ThousandEyes have steps of their own, shown above. From Splunk, which joined Cisco in March 2024, and from Webex we found no frontend account.',
      },
      {
        question: 'Can I use AI in a Cisco interview?',
        answer:
          'Not unless your recruiter allows it. Cisco\'s page for candidates allows AI for practice, but AI must not write your solution in a test or an interview. Two accounts are exceptions. In Canada, a candidate had to fix a bug with AI. In India, AI was announced in 2026 as a subject of the first round.',
      },
      {
        question: 'How long does the Cisco interview process take?',
        answer:
          'Cisco says that many interviews are finished within two to three weeks. In 2025 it took one week in Lisbon and about six weeks in Switzerland.',
      },
      {
        question: 'Does Cisco ask about testing, TypeScript or system design?',
        answer:
          'No frontend candidate reported a question on testing or on build tools, although job adverts name Jest and Webpack. TypeScript was the language of one app in a test. System design came up for a lead engineer at ThousandEyes and for a full-stack candidate in 2020.',
      },
      {
        question: 'What are students in India asked at Cisco?',
        answer:
          'Six accounts from 2021 to 2026 tell of questions on the candidate\'s own work, five of them also of networks and algorithms. None names a frontend framework.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for a Cisco frontend interview',
    intro: 'These seven pages are free.',
    items: [
      {
        label: 'An app that somebody else began',
        description: 'For question 1: write the five empty functions.',
        path: '/react/coding/react-finish-the-piano-guide',
      },
      {
        label: 'A sortable table with rows from an API',
        description: 'For the build round in React.',
        path: '/react/coding/react-sortable-api-table',
      },
      {
        label: 'Todo list in Angular',
        description: 'For the build round in Angular.',
        path: '/angular/coding/angular-todo-list-starter',
      },
      {
        label: 'Observables in Angular',
        description: 'For questions 7 and 8, with the async pipe.',
        path: '/angular/trivia/angular-observables-rxjs',
      },
      {
        label: 'Dice roller in React',
        description: 'For Meraki and ThousandEyes, with a timer.',
        path: '/react/coding/react-dice-roller',
      },
      {
        label: 'What happens after you type a URL',
        description: 'For question 2, which more candidates report than any other in the list.',
        path: '/javascript/trivia/js-what-happens-when-you-type-a-url',
      },
      {
        label: 'JWT or session cookies',
        description: 'For questions on sign-in and security.',
        path: '/javascript/trivia/js-jwt-vs-session-cookies',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'This guide rests on public interview experiences from 2017 to 2026 about Cisco, Meraki and ThousandEyes, and on Cisco\'s own pages. We read 17 of the {#reports} accounts in full, and only parts of the others. Each question shows the years of its accounts, and we do not name the sources. If an account gives no date for the interview, we use the date of the post.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Cisco practice set',
    copy:
      'Premium opens each locked question with its answer guide, for example the Angular table or the moving points at Meraki. It also opens the tasks marked Premium and the whole 7-day plan.',
    buttonLabel: 'Unlock the full Cisco practice set',
    src: 'company_preview_cisco',
  },
  about: ['Cisco frontend interview preparation', 'Cisco online test with a React app', 'Cisco Meraki pairing interview', 'Angular interview questions at Cisco'],
  indexAnchorLabel: 'Cisco frontend interview questions',
};
