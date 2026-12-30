import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * EPAM frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and
 * the prompts here are the answer guides of its open first row and its locked rows, in the order the rows appear. The guide
 * names no source (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how
 * the questions were collected. The research record is docs/references/company-questions/epam.md. Open sections (decoders,
 * lens titles, FAQ, free practice, plan focus up to its colon) name a locked row by its topic only and never link its Premium
 * task. Nothing here is a leaked, confirmed or official EPAM question.
 *
 * Places are countries and dates are years, so that no text leads to one account; no row points to another row of the same
 * candidate. The limits of the sources stand twice: two sentences in the hero caveat, and the source boundary at the end.
 * Everything to ask the recruiter stands in the first decoder. The decoder on theory gives spoken answers to the open rows
 * 4, 15, 17 and 30 (event loop, SOLID, hooks, hoisting); its code stands in backticks, as in the answer guides. The levels A1
 * to A4 are explained above the first process table, and again in the FAQ for the search. The list of behavioural questions
 * (process entry) and the drill hold different questions, and the drill puts the frontend ones first. The four articles quoted
 * here stand on campus.epam.com and were read in full. The company's guideline for candidates was seen in a search extract
 * only: the FAQ on AI and recording is the place for its rules. A guide whose task is made up by us starts its statement with
 * "Our example".
 */
export const EPAM_PREVIEW_TITLE = 'EPAM Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const EPAM_PREVIEW_H1 = 'EPAM Frontend Interview Questions';
export const EPAM_PREVIEW_DESCRIPTION =
  'EPAM frontend interview: write map or a debounce by hand, small React and Angular tasks, a slow page, and {#questions} reported questions.';
export const EPAM_PREVIEW_CANONICAL_PATH = '/companies/epam/preview';
export const EPAM_PREVIEW_TRUST_NOTE =
  'These questions come from people who had an interview at EPAM and wrote about it. We put them into new words, and we wrote the answer guides. The company has not confirmed any of this.';

export const EPAM_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'epam',
  label: 'EPAM',
  title: EPAM_PREVIEW_TITLE,
  h1: EPAM_PREVIEW_H1,
  description: EPAM_PREVIEW_DESCRIPTION,
  canonicalPath: EPAM_PREVIEW_CANONICAL_PATH,
  trustNote: EPAM_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'EPAM frontend prep guide',
    subtitle:
      'Prepare for one or two technical interviews of one to two hours each, with questions and small coding tasks. The most common coding tasks were an array method such as map, and a debounce helper, both written by hand. So begin tonight with question 1, in a plain editor without code completion. For an Angular job, add questions 11 and 12. Then ask your recruiter which framework the interview is about: one candidate for an Angular job got React questions.',
    caveat:
      '27 of the {#reports} accounts name the questions, and we saw most of them only as short extracts. So a task here can lack a detail, and no account is clearly from the United States or Canada.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2022–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'What to practise first',
    paragraphs: [
      'Start with small functions by hand. Five candidates had debounce, and three had an array method such as map. Write both until you no longer look anything up.',
      'Then learn to explain three subjects in one minute each: the SOLID principles, the event loop and a slow page. No other theory came up so often. The section on theory questions has short answers to the first two.',
      'After that, build small things and test them: a list, a counter, a timer. Algorithms get the least time: one task on day 6. If time runs out, leave out questions 26 and 32 to 37: one candidate each had them, in 2022 or 2024.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much we could read, and from whom',
    paragraphs: [
      '27 of the {#reports} accounts name the questions, and the others tell only the steps. We read nine accounts in full. The others, with almost all of the questions, we saw only as extracts in search results. So a task may have had rules that are missing here. More than half of the {#questions} questions come from one candidate each.',
      'In questions 1, 16 and 26, one account does not show clearly who had the task, or in which country. Nobody mentions homework.',
    ],
  },
  roundSpotlights: [
    {
      id: 'the-long-technical-interview',
      kicker: 'Round decoder',
      title: 'The technical interviews at EPAM: questions, then small tasks',
      lede: [
        'Expect one to two hours: nine candidates give a length, and all of them are in this range. An article on the EPAM Campus site says an hour and a half on average (2022).',
        'So practise both halves in one sitting: explain for half an hour, then write code while you are already tired.',
      ],
      facts: [
        {
          label: 'Ask your recruiter',
          value:
            'Which framework is the interview about? In 2026 a candidate for a JavaScript job got a task in Angular. Then ask: how many technical interviews are there? Is there a test, homework or system design? Which level is the job? Do I meet the client before the offer?',
        },
        {
          label: 'What the company says',
          value:
            'A test engineer wrote the article of 2022, mainly for beginners. One or two practical tasks are common, it says. "Developers are asked to describe the result of code execution, write a code fragment in accordance with certain requirements, and conduct a code review." For the review, practise with an old pull request of your team.',
        },
        {
          label: 'The order and the editor',
          value:
            'Two candidates had the questions first and the code after them. Another began with HTML and CSS. One wrote on an EPAM platform without code completion (2026).',
        },
        {
          label: 'An answer of one minute',
          value: 'Our advice: explain the idea in two sentences, give one example from your work, and stop.',
        },
        {
          label: 'When you do not know',
          value:
            'An EPAM lead engineer advises you to admit it (2023). The article of 2022 tells you to avoid the words "I don\'t know" and to think aloud. You can do both: "I have not used this library. I would first check how it handles errors."',
        },
        {
          label: 'Questions on teamwork',
          value: 'The article of 2022 plans about 20 minutes for them, with an imaginary project that goes wrong. The drill on this page has such a question.',
        },
      ],
      practiceLink: { label: 'What JavaScript interviews test, and how to prepare (free guide)', path: '/guides/interview-blueprint/javascript-interviews' },
      processLink: { label: 'See the technical interview in the reported process', fragment: 'epam-interview-process-1-stage-technical-interview' },
    },
    {
      id: 'theory-in-one-minute',
      kicker: 'Round decoder',
      title: 'The theory questions: short answers to say aloud',
      lede: [
        'Six candidates were asked about SOLID or one of its principles, five about the event loop, and three each about hoisting and hooks. Say our answers aloud, then replace each example with your own.',
      ],
      facts: [
        {
          label: 'Event loop (question 4)',
          value:
            'JavaScript runs one task at a time, to its end. Then all waiting microtasks run, such as a `then` callback or the rest of a function after `await`. After that the browser can paint, and the next task starts, for example a timer or a click.',
        },
        {
          label: 'Event loop: example',
          value:
            '`setTimeout(() => log("timer"), 0); Promise.resolve().then(() => log("promise")); log("now");` prints now, promise, timer. The delay is 0, but the timer still has to wait for the next task.',
        },
        {
          label: 'S: single responsibility (question 15)',
          value: 'A piece of code has one reason to change. A component that loads, formats and shows a bill has three. Move the loading into a hook and the formatting into a function.',
        },
        {
          label: 'O: open for extension, closed for changes',
          value: 'A new case is new code, not an edit in old code. A `Button` takes its icon as a prop. With an `if` for each icon name, every new icon would change the `Button`.',
        },
        {
          label: 'L: Liskov substitution',
          value: 'A special version works wherever the general one works. If a `SearchField` replaces a `TextField`, it must still call `onChange` with the text.',
        },
        {
          label: 'I: interface segregation',
          value: 'Ask only for what you use. An `Avatar` with the props `{ name: string; photo: string }` also works for a team. An `Avatar` that wants a whole `User` does not.',
        },
        {
          label: 'D: dependency inversion',
          value: 'Depend on a small type, not on one tool. An `OrderList` gets the prop `load: () => Promise<Order[]>`, so a test can hand in a fake.',
        },
        {
          label: 'Hoisting (question 30)',
          value:
            'The engine knows all declarations of a function before its first line runs. A function declaration works above its own line. A `var` is `undefined` there, and `let`, `const` and `class` throw a `ReferenceError`. So `console.log(price); var price = 5;` prints `undefined`.',
        },
        {
          label: 'Hooks (question 17)',
          value:
            'A hook lets a function component use React, for example to keep a value between two renders. `useState` keeps a value and renders again when you change it. `useRef` keeps a value without a render, for example the id of a timer. `useEffect` works with something outside React, such as a server.',
        },
      ],
      practiceLink: { label: 'The SOLID principles in one React example, with their limits (free)', path: '/javascript/trivia/js-solid-principles' },
      processLink: { label: 'See the technical interview in the reported process', fragment: 'epam-interview-process-1-stage-technical-interview' },
    },
    {
      id: 'write-it-by-hand',
      kicker: 'Round decoder',
      title: 'Write it by hand: how to use ten minutes',
      lede: [
        'You write a function that JavaScript already has, such as map, or a common helper such as debounce. The task is short, so the details decide.',
      ],
      facts: [
        {
          label: 'Minute 1: ask',
          value: 'What comes back? What if the input is empty? Which arguments does the callback need?',
        },
        {
          label: 'Minute 2: one example',
          value: 'Write a call and its result as a comment. Our example: `mapOf([2, 5], (n) => n * 3)` gives `[6, 15]`.',
        },
        {
          label: 'Minutes 3 to 7: the simple version',
          value: 'Write it for the normal case first, and say each step before you type it.',
        },
        {
          label: 'Minutes 8 to 10: the details',
          value: 'Go through this list: all arguments, "this", the returned value, empty input, the value 0, and an input that must not change.',
        },
        {
          label: 'If you do not finish',
          value: 'Say what is missing and how you would test it. One candidate did not finish such a task and still came to the next interview.',
        },
      ],
      practiceLink: { label: 'Read a finished array method line by line (free)', path: '/javascript/trivia/js-array-polyfill-read-and-explain' },
      processLink: { label: 'See the technical interview in the reported process', fragment: 'epam-interview-process-1-stage-technical-interview' },
    },
    {
      id: 'the-slow-page',
      kicker: 'Round decoder',
      title: 'A slow page: tell it as one case, not as a list of tricks',
      lede: ['Six candidates were asked about the speed of a page, one of them for Next.js. The order is our advice.'],
      facts: [
        {
          label: 'Who is waiting',
          value:
            'Begin with real visitors, not with your laptop. Which page do they open, on which device? PageSpeed Insights shows numbers from real visits, if there are enough.',
        },
        {
          label: 'LCP, Largest Contentful Paint',
          value: 'The time until the largest picture or text of the first screen is visible. Up to 2.5 seconds is good.',
        },
        {
          label: 'INP, Interaction to Next Paint',
          value: 'The time from a click or a key until the screen reacts. Up to 200 milliseconds is good.',
        },
        {
          label: 'CLS, Cumulative Layout Shift',
          value: 'How much the page jumps. Up to 0.1 is good. For all three, 75 of 100 visits should reach the good value.',
        },
        {
          label: 'Where the time goes',
          value:
            'Slow down the network and the processor in the Performance panel, and record the load. Start at the late picture and go back in time. For a slow click, record the click.',
        },
        {
          label: 'One repair',
          value: 'Look at pictures, fonts and scripts first: is one too large, or requested too late? Change one thing, record again, and say both numbers.',
        },
        {
          label: 'A first sentence',
          value: '"I would first ask who is waiting, and for what. Then I record the load and look for the longest gap."',
        },
      ],
      practiceLink: { label: 'How to find the slow part in the browser tools (free)', path: '/javascript/trivia/js-performance-profiling-workflow' },
      processLink: { label: 'See the technical interview in the reported process', fragment: 'epam-interview-process-1-stage-technical-interview' },
    },
    {
      id: 'manager-and-client',
      kicker: 'Round decoder',
      title: 'The manager and the client: your project, and how your team works',
      lede: ['Prepare one project, and one change in it that you can explain from start to end. The same project works for the client.'],
      facts: [
        {
          label: 'One change, from start to end',
          value:
            'Who wrote the ticket? Who reviewed the code, and what did they find? How was it merged, which checks ran, and how did it go live?',
        },
        {
          label: 'Your story in English',
          value: 'The EPAM article of 2022 advises six or seven sentences about yourself: your projects, your part in them, and the results.',
        },
        {
          label: 'Your last employer',
          value: 'The same article calls harsh words about former colleagues a "red flag". Say what you want to do next.',
        },
        {
          label: 'Your own question',
          value: 'An EPAM lead engineer advises you to end with an interesting question (2023). For example: "Which project would I start on, and who reviews my code there?"',
        },
        {
          label: 'If the client interviews you',
          value:
            'A Java engineer was asked about earlier projects, design decisions, problems in production, and growth to many more users (2026). Ask HR: "Is the offer firm before I meet the client?"',
        },
      ],
      practiceLink: { label: 'Situation, task, action, result: how to tell a story (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the manager interview in the reported process', fragment: 'epam-interview-process-1-stage-manager-interview' },
      drill: {
        note: 'These six come from other engineers, an EPAM article and us, in our own words. Choose one, answer it aloud, then check your answer.',
        questions: [
          { id: 'draw-your-project', text: 'Draw your project and explain it: screens, server, data.', source: 'Graduate, 2025', kind: 'approach' },
          { id: 'first-week', text: 'You join a project in the middle. What do you want to know in your first week?', source: 'Our own question', kind: 'approach' },
          {
            id: 'project-that-goes-wrong',
            text: 'Imagine a project in which the plan changes each week and two colleagues argue. What do you do first?',
            source: 'EPAM article, 2022',
            kind: 'approach',
          },
          { id: 'design-decision', text: 'Which technical decision did you make, and what spoke against it?', source: 'Java engineer, client interview, 2026' },
          { id: 'production-problem', text: 'Tell us about a problem in production that you solved.', source: 'Java engineer, client interview, 2026' },
          {
            id: 'ten-times-more-users',
            text: 'What would you change in your app if ten times as many people used it?',
            source: 'Java engineer, client interview, 2026',
            kind: 'approach',
          },
        ],
        checks: ['The story takes two minutes or less.', 'It names no client and no confidential number.'],
        viewChecks: ['I can say it in one minute.', 'It names one real thing from my own work.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your role at EPAM',
    intro: "Our advice, not EPAM's.",
    items: [
      {
        title: 'Senior JavaScript or React engineer (level A3)',
        description:
          'One A3 candidate met a tech lead in the second interview and had to write tests (2026). Another had JavaScript, React and a couple of array problems (2023). Servers, cloud, AI and system design can come up too. Prepare one feature of yours with its state, data, errors and release.',
        practiceFocus: 'All seven days of the plan. Write a test for each thing you build.',
      },
      {
        title: 'Angular engineer',
        description:
          'Candidates were asked about forms, tests and NgRx. In India, the questions went from the basics to advanced subjects (2025). Also review signals, dependency injection and observables.',
        practiceFocus: 'Questions 10 to 12, then the Angular half of day 4.',
      },
      {
        title: 'Juniors and graduates',
        description: 'Tests come before the interviews, and one can be on paper. Know your project well enough to draw it and to explain each line.',
        practiceFocus: 'The three questions for graduates, two easy algorithm tasks on paper, basic Java and SQL, then days 1 and 7.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'Question 1 and each locked question have an answer guide. It has a task to try, questions for the interviewer, the steps of a good answer, and one mistake to avoid. "Our example" marks what we made up.',
    itemListName: 'EPAM frontend interview answer guides',
    items: [
      {
        id: 'a-map-of-your-own',
        title: 'Your own map: three arguments, this, and the gaps',
        statement: 'Our example: write `mapOf(list, fn, thisArg)`. It gives the same result as `list.map(fn, thisArg)`.',
        whatThisMeasures: 'How well you know what the built-in method hands to the callback.',
        clarifyFirst: [
          'A function with the list as its first argument, or a method on `Array.prototype`?',
          'Should a gap in the list stay a gap?',
          'May I use other array methods inside?',
        ],
        strongAnswer: [
          'Read the length once: `const { length } = list`. Then make the result: `const result = new Array(length)`. Items that the callback adds later are then not visited.',
          'The heart is one line in a loop: `if (i in list) result[i] = fn.call(thisArg, list[i], i, list)`.',
          'The callback gets three arguments: value, index and list. So `mapOf([\'7\', \'8\', \'9\'], parseInt)` gives `[7, NaN, NaN]`, because `parseInt` takes the index as the base of the number.',
          '`i in list` keeps the gaps. With `mapOf([4, , 6], (n) => n * 2)` the middle stays empty. Without the check it becomes `NaN`.',
          '`thisArg` works for a normal function. An arrow function has no `this` of its own and ignores it.',
          'If `fn` is not a function, throw a `TypeError` before the loop.',
          '`forEach` is the same loop without a result. It gives back `undefined`.',
          'As a method, add it with `Object.defineProperty`. After a plain `Array.prototype.myMap = …`, each `for...in` over an array also gives `myMap`.',
        ],
        commonMiss: '`if (list[i])` in place of `if (i in list)`. A 0 or an empty text is then left out.',
        resourceLabel: 'Read a finished array method line by line (free)',
        resourcePath: '/javascript/trivia/js-array-polyfill-read-and-explain',
      },
      {
        id: 'one-timer-and-the-last-arguments',
        title: 'Debounce: one timer, and the last arguments',
        statement: 'Our example: a field saves a note. Write `debounce(save, 400)`, so that `save` runs once, 400 milliseconds after the last key.',
        whatThisMeasures: 'How you keep a value between calls, and pass `this` and the arguments on.',
        clarifyFirst: [
          'Should the first call run at once, or only the last one?',
          'What happens to a waiting call when the user leaves the page?',
          'Is this for plain JavaScript or for a React component?',
        ],
        strongAnswer: [
          'Put `let timer` into `debounce`, outside the function that you return. All calls then share one timer.',
          'Return a normal function with `...args`. It calls `clearTimeout(timer)` and starts again: `timer = setTimeout(() => fn.apply(this, args), wait)`. The arrow function keeps `this` and the arguments of this call.',
          'Go through it aloud: calls at 0, 100 and 250 milliseconds lead to one save, at 650.',
          'Add `cancel`, which clears the timer. Add `flush`, which runs the waiting call at once: for this, keep the last `this` and `args` too.',
          'In a React component, `const later = debounce(save, 400)` makes a new timer in each render. After three keys, `save` runs three times.',
          'Use an effect with the list `[text]`: `if (text === saved) return; const id = setTimeout(() => save(text), 400); return () => clearTimeout(id);`. Here `saved` is the last saved text. Without the first line, opening the page already saves.',
          'When the component goes away, this cleanup drops the last words. Keep unsaved text in a ref, and empty the ref after each save. A second effect with `[]` saves what is left in it when it cleans up.',
        ],
        commonMiss: '`setTimeout(fn, wait)`. The function runs at the right time, but without its arguments.',
        resourceLabel: 'Debounce or throttle for a search field (free)',
        resourcePath: '/javascript/trivia/debounce-vs-throttle-search-input',
      },
      {
        id: 'back-from-the-poster',
        title: 'A slow page: trace the delay backwards',
        statement: 'Our example: the start page of a cinema shows its first film poster after seven seconds on a phone. What do you do?',
        whatThisMeasures: 'Your order of work, and whether you can put a number on each step.',
        clarifyFirst: [
          'What do the numbers of real visitors say: is it slow for all, or only on phones?',
          'Is only the first visit slow, or the second one too?',
          'Did it get slower with a certain release?',
        ],
        strongAnswer: [
          'Record the load five times, with a slow network and a slow processor, and take the middle one.',
          'Begin at the end. The poster is the largest thing on the first screen, so its time is the LCP (Largest Contentful Paint): 6.8 seconds.',
          'Split it into four parts: first byte 0.6, wait before the request 4.5, download 1.1, wait before the paint 0.6.',
          'The longest part is the wait before the request. The URL of the poster stands in a script that the browser had to load and run first.',
          'So put the poster into the HTML as an `<img>`, with `fetchpriority="high"` and without `loading="lazy"`.',
          'Then make the script smaller: load the code of the seat plan only when somebody chooses a seat.',
          'After each change, record again and say both numbers. After the release, look at real visitors again.',
          'If the page is slow after a click and not at the start, record the click. Look for one long task, too many renders or a very long list. `useMemo` can help there, but not a page that waits for a file.',
        ],
        commonMiss: 'You begin with "I would compress the pictures". The download took only 1.1 seconds. The request came too late.',
        resourceLabel: 'How to work with the Performance panel (free)',
        resourcePath: '/javascript/trivia/js-performance-profiling-workflow',
      },
      {
        id: 'keep-the-start-time',
        title: 'A stopwatch that keeps the start time and counts no ticks',
        statement: 'Our example: a stopwatch for a swimming club. One button starts and stops the clock, a second one notes a lap.',
        whatThisMeasures: 'Two habits: you expect a timer to be late, and you clean it up.',
        clarifyFirst: [
          'Should the clock go on from the old time after a stop, or begin at zero?',
          'Should it go on while the tab is in the background?',
          'Is a lap the whole time, or the time since the last lap?',
        ],
        strongAnswer: [
          'Do not add 0.1 for each tick: `setInterval` comes late on a busy page, and later still in a background tab.',
          'Keep three values: `startedAt` (`null` while the clock is stopped), `before` (the time of earlier runs) and `now`.',
          'The time on the screen is `before + (startedAt === null ? 0 : now - startedAt)`. A late tick then changes nothing.',
          'To start, read the clock once, `const t = performance.now()`, and set both `now` and `startedAt` to `t`.',
          'To stop, set `before` to `before + performance.now() - startedAt`, and `startedAt` to `null`.',
          'The effect depends on `[startedAt]`. If it is `null`, it does nothing. Otherwise it starts `setInterval(() => setNow(performance.now()), 100)`, and its cleanup calls `clearInterval`.',
          'For a lap, read the clock again. The number on the screen can be 100 milliseconds old.',
          'Test it with fake timers that also move `performance.now()`: run for 3 seconds, stop for 5, run for 2 more. The screen says 5.0.',
        ],
        commonMiss: '`setInterval(() => setSeconds(seconds + 1), 1000)` in an effect with an empty list. The clock stops at 1, because this function sees the first `seconds` each time.',
        resourceLabel: 'Why a timer reads an old value in React (free)',
        resourcePath: '/react/trivia/react-stale-state-closures',
      },
      {
        id: 'three-tests-first',
        title: 'Three tests for the function, two for the component',
        statement:
          'Our example: `loadTram(stop)` calls `/api/trams?stop=…` and gives back `{ line, minutes }`. A failed request throws an error with the status. Test it, and also the component `Tram` that shows the result.',
        whatThisMeasures: 'Can your tests fail? A test that also passes with broken code proves nothing.',
        clarifyFirst: [
          'Which test library do you use here?',
          'What should the user see while the request runs, and after an error?',
          'May I hand `fetch` over as an argument, or do I replace the global one?',
        ],
        strongAnswer: [
          'Before each test, replace only the request: `vi.stubGlobal(\'fetch\', vi.fn())` in Vitest. After it, `vi.unstubAllGlobals()` puts the real one back.',
          'Write one helper for all responses: `const reply = (status, body) => ({ ok: status < 300, status, json: async () => body })`.',
          'Test 1, a good response: `fetch.mockResolvedValue(reply(200, { line: 7, minutes: 4 }))`. Compare the result of `loadTram(\'Quay\')` with `toEqual`.',
          'Test 2, a failure: answer with `reply(500, { error: \'down\' })`. Write `await expect(loadTram(\'Quay\')).rejects.toThrow(\'500\')`. A bare `toThrow()` accepts any error, also one from a mistake in your test.',
          'Test 3, a name with a special character: `new URL(fetch.mock.calls[0][0], \'http://x\').searchParams.get(\'stop\')` has to be `\'Market & Hall\'`. Do not compare the whole URL, because `%20` and `+` both mean a space.',
          'The component: render `<Tram stop="Quay" />` and wait for what the user sees, `await screen.findByText(/\\b4 min/)`. After a 500, wait for `findByRole(\'alert\')`.',
          'A component with a button, such as a counter: click with `await userEvent.click(button)`, and read the number that the user sees, not the state.',
          'At the end, break the code on purpose. Without the check of `res.ok`, test 2 fails. Without `encodeURIComponent`, test 3 fails.',
        ],
        commonMiss: 'The only check is that `fetch` was called. It still passes when the screen shows the wrong number.',
        resourceLabel: 'What a test with a mocked API can prove, and what it cannot (free)',
        resourcePath: '/javascript/trivia/js-mocked-api-vs-contract-test-vs-e2e',
      },
      {
        id: 'a-pause-you-can-stop',
        title: 'A timer as a promise, and a way to stop it',
        statement: 'Our example: `pause(300)` gives back a promise that is fulfilled after 300 milliseconds. Then add a way to stop it.',
        whatThisMeasures: 'Turning a callback into a promise, and knowing what a promise cannot do.',
        clarifyFirst: [
          'May I use the built-in `setTimeout` inside, or do you want a timer without it?',
          'Should it call a function, or only wait?',
          'If somebody stops it, what should the promise do?',
        ],
        strongAnswer: [
          'The short form: `const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });`.',
          'With a function, like the original: `const later = (fn, ms, ...args) => pause(ms).then(() => fn(...args))`. An error in `fn` now rejects the promise.',
          'A promise has no stop button. Only the timer can be cleared, so take a signal: `pause(ms, signal)`.',
          'Begin with `if (signal?.aborted) return reject(signal.reason)`. If the signal was stopped earlier, its event does not come again.',
          'Then listen for `abort`: clear the timer and reject with `signal.reason`. A promise that stays pending would leave the `await` hanging.',
          'When the time is over, remove the listener. Otherwise a signal that lives long collects one for each pause.',
          'The time is the least you wait. After `pause(0)`, all waiting microtasks still run first.',
          'If `setTimeout` is not allowed, ask `performance.now()` in each `requestAnimationFrame`. In a background tab this version stands still.',
        ],
        commonMiss: '`setTimeout(resolve(), ms)`. The brackets call `resolve` at once, and nothing waits.',
        resourceLabel: 'Promises and async/await, step by step (free)',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'a-form-with-one-cross-check',
        title: 'An Angular form with one rule across two fields',
        statement: 'Our example: a form books a rowing boat from a start time to an end time. The end must be later than the start.',
        whatThisMeasures: 'Where you put a rule, and how you work with another person while you type.',
        clarifyFirst: [
          'Which Angular version do we use, and do you want reactive forms?',
          'When should an error appear: at once, or after the user leaves the field?',
          'Is there a server that can refuse the booking?',
        ],
        strongAnswer: [
          'Say why you choose reactive forms: the rules stand in the class, and you can test them without a page. Angular 21 also has signal forms, still experimental.',
          'Two required fields: `form = this.fb.nonNullable.group({ start: [\'\', Validators.required], end: [\'\', Validators.required] }, { validators: endAfterStart })`.',
          'The rule needs both fields, so it belongs to the group: `const { start, end } = group.value; return start && end && end <= start ? { order: true } : null;`. Times such as `09:30` can be compared as text.',
          'The error then stands on the group too: `form.hasError(\'order\')`. Show it once the user has left the end field, and connect the text with that field through `aria-describedby`.',
          'In `save()`, an invalid form calls `form.markAllAsTouched()` and stops. Some teams disable the button instead: be ready to argue for either way. A second click must not send the form twice.',
          'If the server refuses, use `form.setErrors({ taken: true })`. The next change of a field runs the rules again and removes this error.',
          'In a pair, say the next step before you type it, and ask for an opinion once.',
        ],
        commonMiss: 'The rule stands on the end field only. The user corrects the start, and the old error stays.',
        resourceLabel: 'What to test in an Angular app, and with which tool (free)',
        resourcePath: '/angular/trivia/angular-testing-strategy',
      },
      {
        id: 'three-lists-for-the-order',
        title: 'What prints first? Keep three lists while you read',
        statement:
          'Our example: `console.log(\'A\'); setTimeout(() => console.log(\'B\'), 0); Promise.resolve().then(() => console.log(\'C\')); (async () => { console.log(\'D\'); await null; console.log(\'E\'); })(); console.log(\'F\');`. What does it print?',
        whatThisMeasures: 'Following a rule while you read, and not guessing.',
        clarifyFirst: [
          'Shall I give only the order, or the reason for each line too?',
          'Does it run in a browser or in Node.js?',
          'Is this all the code, or does other code run before it?',
        ],
        strongAnswer: [
          'Write three headings: now, microtasks, tasks. Read line by line and put each letter under one of them.',
          'Now: A, D and F. An `async` function runs at once, up to its first `await`.',
          'Microtasks: first C, then E. A `then` on a ready promise goes here, and so does the rest after an `await`.',
          'Tasks: B. The timer waits until the script has ended and no microtask is left.',
          'The result is A, D, F, C, E, B.',
          'Add a twist yourself: a second `then` inside the first one prints after E and still before B.',
          'With variables, look at the line of the declaration. Read before it, a `let` throws a `ReferenceError`, and a `var` gives `undefined`. For `let`, this time is called the temporal dead zone.',
          'Such an error ends the script. In a browser, the promises and timers from the lines above it still run.',
        ],
        commonMiss: 'B before C, "because the timer says 0". Zero is the shortest time to wait, not a place in the queue.',
        resourceLabel: 'Microtasks and tasks compared (free)',
        resourcePath: '/javascript/trivia/js-microtasks-vs-macrotasks',
      },
      {
        id: 'who-changes-it-and-who-reads-it',
        title: 'Context or Redux: who changes the value, and who reads it?',
        statement: 'Our example: a ticket shop has a language, a basket and a list of concerts from the server. Where does each of them live?',
        whatThisMeasures: 'Choosing by how a value is used, not by habit.',
        clarifyFirst: [
          'How often does the value change?',
          'How many parts of the page read it?',
          'Does the project have a store already?',
        ],
        strongAnswer: [
          'A context only carries a value down the tree. The value still lives in `useState` or `useReducer`. Redux is a place for state, with a named action for each change.',
          'The language goes into a context: many parts read it, and it rarely changes.',
          'Write it: `const LanguageContext = createContext(\'en\')`, then `<LanguageContext value={language}>` around the app (before React 19, `LanguageContext.Provider`). A component reads it with `useContext(LanguageContext)`.',
          'Choose Redux for the basket if several pages change it and you want to trace each change in the DevTools.',
          'Redux also saves renders: with `useSelector((state) => state.basket.length)`, other changes in the store cause no render.',
          'With a context, each reader renders with each new value, also inside `memo`. An object written in place, `value={{ basket, add }}`, is a new value in each render.',
          'The concerts belong to the server. A data library such as TanStack Query or RTK Query keeps the copy, its loading state and its errors.',
          'In a small app, start with state in the component, and move it up when a second part needs it.',
        ],
        commonMiss: '"Context replaces Redux." It saves you from passing props. But a reader cannot ask for a part of the value, and there is no log of actions.',
        resourceLabel: 'What a context costs, and how to lower that (free)',
        resourcePath: '/react/trivia/react-context-performance-issues',
      },
      {
        id: 'from-set-state-to-the-screen',
        title: 'From a click to the screen, in four steps',
        statement: 'Our example: a click adds a guest to a table booking. Say what React does until the new number is on the screen.',
        whatThisMeasures: 'Can you put four words into one story: render, virtual DOM, reconciliation and Fiber?',
        clarifyFirst: [
          'Shall I follow one click, or explain one of the words?',
          'How deep shall I go into priorities?',
          'Is it about React in the browser only?',
        ],
        strongAnswer: [
          'Step 1, the update. `setGuests((g) => g + 1)` does not change the screen. React notes the update, gives it a priority, and plans a render.',
          'Step 2, the render. React calls `Booking`, which returns plain objects that describe the page. People call them the virtual DOM.',
          'Step 3, the reconciliation. React compares these objects with the last ones, one component after the other. The same type at the same place keeps its state. Another type or `key` starts from new.',
          'Step 4, the commit. React changes the real DOM, here only the text 3 into 4. Nothing interrupts it. Then the browser paints the 4.',
          'Fiber is the structure behind this: one object for each component and element. React keeps two trees of them: the one on the screen, and the one it prepares. The commit swaps them.',
          'So React can drop half-finished work. It does this for work that may wait, such as a long list inside `startTransition`. The render for a click runs to its end.',
          'A component can therefore run twice for one commit. It must not send a request while it renders.',
        ],
        commonMiss: '"The virtual DOM is fast." It is extra work. You describe the result, and React finds the few changes for you.',
        resourceLabel: 'Render phase and commit phase (free)',
        resourcePath: '/react/trivia/react-render-vs-commit-phase',
      },
      {
        id: 'is-it-a-hook-at-all',
        title: 'A hook that only calculates: write it, then say what you think',
        statement: 'Our example: write `useSeatsLeft(total, taken)`, which gives back how many seats of a boat are free. Then say whether it should be a hook.',
        whatThisMeasures: 'What you think a hook is, and how politely you can disagree.',
        clarifyFirst: [
          'Should the hook only calculate, or also keep the number of taken seats?',
          'Will several components use it?',
          'Do the numbers come from input fields?',
        ],
        strongAnswer: [
          'First write what was asked for: `function useSeatsLeft(total, taken) { return total - taken; }`.',
          'Then say it kindly: "It calls no hook inside. A normal function `seatsLeft(total, taken)` does the same, and I may call it in an `if` or in a loop."',
          'Offer a version that keeps state: `useBoat(total, start)` has `useState(start)` for `taken`. It gives back `book`, `cancel` and `left: total - taken`.',
          'The value of a field is a text. If `start` is `\'3\'`, `book` calculates `\'3\' + 1`, and that is `\'31\'`. Convert it at the field with `Number(event.target.value)`.',
          'Calculate `left` in each render. Kept in state with an effect, it costs a second render, and the old number is there for a moment.',
          'If two components call `useBoat(12, 0)`, each of them gets its own copy of the number. For one common number, move the state up.',
          'Name a hook from your work that connects to something outside. `usePageVisible()` listens to `visibilitychange` and cleans up.',
        ],
        commonMiss: '`useMemo` around the subtraction, to make it look like a hook. The comparison costs more than the calculation.',
        resourceLabel: 'Why hooks have rules (free)',
        resourcePath: '/react/trivia/react-why-hooks-have-rules',
      },
      {
        id: 'handed-over-or-remembered',
        title: 'A callback is handed over, a closure remembers',
        statement: 'Our example: each desk in an office gives out numbers, and a screen shows the newest one. Where do you need a closure, and where a callback?',
        whatThisMeasures: 'Using both words for real code.',
        clarifyFirst: [
          'Do you want definitions, or an example in code?',
          'Can the function be called more than once?',
          'Shall I compare them with promises too?',
        ],
        strongAnswer: [
          'Callback answers the question: who calls this function? Closure answers: what does this function remember?',
          'You need a closure when a value must live on between calls and nobody else should touch it: `function makeDesk() { let last = 0; return () => ++last; }`. Two desks have two values of `last`.',
          'You need a callback when other code decides the moment: `button.addEventListener(\'click\', next)` or `list.filter(isOpen)`.',
          'One line can hold both: `function makeDesk(onNext) { let last = 0; return () => onNext(++last); }`. `onNext` is the callback. The returned function is the closure.',
          'Check it: `const a = makeDesk(print), b = makeDesk(print); a(); a(); b();` prints 1, 2, 1.',
          'For one result that comes later, a promise is easier: it has one place for errors. For something that happens many times, take a callback.',
          'In React, a callback keeps the values of the render in which it was made. And a listener on `window` that nobody removes keeps its large objects in memory.',
        ],
        commonMiss: 'Two definitions and no "when". The question was when you use each of them.',
        resourceLabel: 'Functions that take or return functions (free)',
        resourcePath: '/javascript/trivia/js-higher-order-function',
      },
      {
        id: 'follow-one-lookup',
        title: 'Prototypes: follow one property up the chain',
        statement:
          'Our example: `class Boat { honk() { return \'Toot\'; } }`, `class Ferry extends Boat {}` and `const f = new Ferry()`. Where does `f.honk` come from?',
        whatThisMeasures: 'What you know about the objects behind the word `class`.',
        clarifyFirst: [
          'Shall I use `class`, or show it with plain objects?',
          'Do you want inheritance for objects only, or for `static` methods too?',
          'Shall I also explain what `new` does?',
        ],
        strongAnswer: [
          'Each object has a link to another object, its prototype. If a property is missing, JavaScript looks there, then one step further, until the link is `null`.',
          'Follow it: `f` has no `honk`, `Ferry.prototype` has none, `Boat.prototype` has it. In the call `f.honk()`, `this` is still `f`.',
          'Prove it: `Object.hasOwn(f, \'honk\')` is `false`, `\'honk\' in f` is `true`, and `Object.getPrototypeOf(f) === Ferry.prototype` is `true`.',
          'Writing works on the object itself: `f.honk = () => \'Silent\'` hides the method of the class, and `delete f.honk` brings it back. The exception is a setter or a read-only property with this name on the chain.',
          '`new Ferry()` runs the constructors, and the new object is linked to `Ferry.prototype`.',
          '`extends` sets two links: from `Ferry.prototype` to `Boat.prototype` for the methods, and from `Ferry` to `Boat` for the `static` ones.',
          'Do not put a list on the prototype. After `Boat.prototype.crew = []` and `f.crew.push(\'Mia\')`, all boats have Mia on board. Make the list in the constructor.',
          'Without a class, `Object.create(boat)` makes an object with `boat` as its prototype.',
        ],
        commonMiss: '"An instance has a `prototype`." It does not: `f.prototype` is `undefined`. Normal functions and classes have one.',
        resourceLabel: 'prototype and __proto__ compared (free)',
        resourcePath: '/javascript/trivia/js-prototype-vs-proto',
      },
      {
        id: 'one-kind-of-value-at-a-time',
        title: 'JSON text, one kind of value at a time',
        statement: 'Our example: write `toJson(value)`. For plain data it gives the same text as `JSON.stringify(value)`.',
        whatThisMeasures: 'How you order the kinds of values, and which ones you forget.',
        clarifyFirst: [
          'Do you want the other two arguments too, `replacer` and `space`?',
          'May I use the built-in for a single text, because of its special characters?',
          'What should happen with an object that contains itself?',
        ],
        strongAnswer: [
          'First ask for `toJSON`: `if (typeof value?.toJSON === \'function\') value = value.toJSON()`. The question mark protects `null`. A `Date` becomes its ISO text.',
          'Then `null`, because `typeof null` is `\'object\'`. Booleans and finite numbers become `String(value)`. `NaN` and `Infinity` become `null`.',
          'A text gets quotation marks around it. Inside, a quotation mark or a backslash gets a backslash in front. A line break becomes `\\n`, a tab `\\t`, and most other characters below U+0020 become `\\u` with four hex digits.',
          '`undefined`, functions and symbols have no JSON text. An object leaves the property out. An array writes `null`, because each place counts.',
          'Arrays: `\'[\' + Array.from(value, (v) => toJson(v) ?? \'null\').join(\',\') + \']\'`. With `value.map`, the gap in `[1, , 2]` would give `[1,,2]`, and that is no JSON.',
          'Objects: go through `Object.keys(value)`, and add `toJson(key) + \':\' + text` only if `text` is not `undefined`.',
          'Keep a list of the objects on the way down. If one comes again, the data has a circle: throw a `TypeError`. The same object twice, side by side, is fine.',
          'A BigInt such as `10n` throws a `TypeError` too.',
        ],
        commonMiss: '`undefined` is left out of an array too. `[1, undefined, 3]` turns into `[1,3]`, and the 3 has moved.',
        resourceLabel: 'What typeof tells you, and what it does not (free)',
        resourcePath: '/javascript/trivia/js-check-data-type-with-typeof',
      },
      {
        id: 'look-up-the-missing-part',
        title: 'A pair with a sum: look up the missing part',
        statement: 'Our example: two parcels should weigh 30 kilos together. The list is `[18, 7, 15, 23, 15]`. Which two?',
        whatThisMeasures: 'Do you see that the second loop is not needed?',
        clarifyFirst: [
          'Do you want the positions or the weights?',
          'One pair, or all of them?',
          'What should come back if no pair fits?',
        ],
        strongAnswer: [
          'Say the simple way first: two loops compare each parcel with each later one. That is O(n²) time.',
          'Then the better one, with O(n) time and O(n) memory: walk along the list once, with a `Map` from weight to position. For a weight `w`, look up `30 - w`.',
          'Look first, save after that. In the other order, a single parcel of 15 would find itself.',
          'Go through the example: 18, 7 and 15 find nothing. 23 finds the 7. The positions are 1 and 3, and 2 and 4 fit too.',
          'Test the small cases: `[15]` has no pair, `[15, 15]` has one.',
          'For all pairs of positions, keep a list of positions for each weight. With only the last position, `[15, 15, 15]` loses the pair 0 and 2.',
          'If the list comes in sorted, two pointers from both ends need no `Map`. Sum too small: move the left one. Sum too large: move the right one.',
        ],
        commonMiss: '`if (seen.get(30 - w))`. The first parcel has the position 0, and 0 counts as false. Compare with `undefined`.',
        resourceLabel: 'Pairs with a given difference, a close relative (free)',
        resourcePath: '/javascript/coding/js-k-diff-pairs-and-longest-run',
      },
      {
        id: 'four-attacks-and-one-line-each',
        title: 'Five attacks, and the defence against each',
        statement: 'Our example: on the site of a sports club, members write comments and pay their fee. How do you make it safer?',
        whatThisMeasures: 'Connecting each defence with the attack that it stops.',
        clarifyFirst: [
          'Does the site use a cookie or a token for the sign-in?',
          'May a comment contain HTML, such as bold text?',
          'Do other sites show our pages in a frame?',
        ],
        strongAnswer: [
          'Begin with foreign code in the page (XSS, cross-site scripting). A comment contains `<img src=x onerror="…">`. Show comments as text, with `textContent` or `{comment}` in React. If HTML is allowed, clean it first, for example with DOMPurify.',
          'Check links too: a URL that begins with `javascript:` runs code, so allow only `https:`.',
          'Add a second layer, the header `Content-Security-Policy: script-src \'nonce-…\'`. Only a script with this random value may run, and each response has a new one.',
          'A request in the name of the member (CSRF, cross-site request forgery): another site sends a form to `/pay`. Set the session cookie to `SameSite=Lax`, change data only with POST, and let the server check a token in the form.',
          'A script cannot read an `HttpOnly` cookie, but the browser sends it by itself. A token in a header is safe from CSRF, but a script can read it from `localStorage`.',
          'Our page in a foreign frame (clickjacking): send `Content-Security-Policy: frame-ancestors \'self\'`.',
          'Foreign packages: keep a lockfile, read `npm audit`, and load few scripts from other companies.',
          'Let the server check the rights for `/api/members/812`. A hidden button protects nothing.',
        ],
        commonMiss: '"CORS protects us from CSRF." Another site can send a form without CORS, and a simple `fetch` too. CORS decides which other sites may read our response.',
        resourceLabel: 'CORS, set up in a safe way (free)',
        resourcePath: '/javascript/trivia/js-secure-cors-handling',
      },
      {
        id: 'look-at-the-call',
        title: 'What is this? Look at the call, not at the function',
        statement:
          'Our example, in a module: `const bus = { line: 9, normal() { return this?.line; }, arrow: () => this?.line }; const f = bus.normal;`. What do `bus.normal()`, `f()` and `bus.arrow()` give?',
        whatThisMeasures: 'One rule for all pieces of code, in place of a guess for each.',
        clarifyFirst: [
          'Is it a module or an old script?',
          'Shall I say what `this` is, or only the result?',
          'May I show how I would repair it?',
        ],
        strongAnswer: [
          'For a normal function, look at the call in this order: `new`, `bind`, `call` or `apply`, and then the object in front of the dot.',
          '`bus.normal()` has `bus` in front of the dot, so the result is 9.',
          '`f()` has none of the four. In a module `this` is then `undefined`, and so is the result. In an old script `this` is `window`.',
          '`bus.arrow()` gives `undefined` too, for another reason. An arrow function takes the `this` of the code around it. The braces of an object do not make a new one.',
          'Code that calls your callback can choose `this`. A listener gets the element. `setTimeout(bus.normal, 100)` gets `window` in a browser: the result is `undefined`, without an error. Write `setTimeout(() => bus.normal(), 100)`.',
          'Inside a method, an arrow function is what you want: in `this.stops.map((stop) => this.line + stop)`, `this` is still the bus.',
          'For an arrow function, `call`, `apply` and `bind` change nothing. It has no `arguments` of its own, and `new` with it throws a `TypeError`.',
        ],
        commonMiss: '"An arrow function takes the `this` of its object." It takes the one around it, and an object is not a function.',
        resourceLabel: 'Arrow functions and normal functions compared (free)',
        resourcePath: '/javascript/trivia/js-arrow-vs-regular-functions',
      },
      {
        id: 'one-level-then-any-level',
        title: 'Flatten: one level first, then any level',
        statement: 'Our example: `[2, [4, [6, []], 8]]` should become `[2, 4, 6, 8]`, without the method `flat`.',
        whatThisMeasures: 'Writing a recursion, and saying where it ends.',
        clarifyFirst: [
          'Down to any depth, or only to a given one?',
          'How deep can the arrays be?',
          'Can they have gaps, as in `[1, , 3]`?',
        ],
        strongAnswer: [
          'Write `flatten(list, result = [])` with one loop. For an array, call `flatten(item, result)`. For anything else, `result.push(item)`. At the end, return `result`.',
          'Hand the same `result` on. With `result = result.concat(flatten(item))`, you copy the whole list again and again.',
          'Test with `Array.isArray(item)`. `typeof item === \'object\'` is also true for `null` and for plain objects, and those are values here.',
          'Choose the loop: `for...of` turns the gap in `[1, , 3]` into `undefined`. `list.forEach` leaves it out, and so does `flat`.',
          'For a given depth, add a parameter. Go down only while `depth > 0`, and hand `depth - 1` on.',
          'A very deep array ends in a `RangeError`, in our test between 5,000 and 8,000 levels.',
          'Then use a list of your own: `const stack = [...list]`. Take the last item with `pop()`. If it is an array, `for (const x of item) stack.push(x)`, else `result.push(item)`. Give back `result.reverse()`.',
          'Not `stack.push(...item)`: with 130,000 items it threw a `RangeError` too.',
        ],
        commonMiss: '`list.toString().split(\',\')`. Numbers become text, and a text with a comma in it is cut in two.',
        resourceLabel: 'Loop or recursion (free)',
        resourcePath: '/javascript/trivia/js-iteration-vs-recursion',
      },
      {
        id: 'keep-the-original',
        title: 'Change console.log, and put it back',
        statement: 'Our example: while one function runs, each line of `console.log` should begin with the time. After that, all is as before.',
        whatThisMeasures: 'Your care with an object that all code shares.',
        clarifyFirst: [
          'For the whole page, or only while one piece of code runs?',
          'Is this code asynchronous?',
          'Is it for a test or for the app?',
        ],
        strongAnswer: [
          'Keep the original: `const original = console.log;`.',
          'The simple version puts the time in front: `console.log = (...args) => original(time(), ...args);`. Here `time` gives back `new Date().toISOString()`.',
          'But `%d` works only in the first argument. `console.log(\'%d seats\', 3)` now prints `%d seats 3` after the time.',
          'So join the time to a text: if `typeof args[0] === \'string\'`, call `original(time() + \' \' + args[0], ...args.slice(1))`. The line ends with `3 seats` again.',
          'Call `original` inside, not `console.log`. Otherwise the function calls itself until a `RangeError`.',
          'Put it back in `finally`, also after an error: `try { return work(); } finally { console.log = original; }`. For asynchronous code, write `return await work()`.',
          'While asynchronous work waits, lines of other code get the time too. Two such runs at once can leave the changed version in place for good.',
          'So in an app, hand a `log` function to the code that needs it. In a test, use `vi.spyOn(console, \'log\')` and `mockRestore()`.',
        ],
        commonMiss: 'No `finally`. After one error, all later logs of the page still carry the time.',
        resourceLabel: 'Spies, stubs and mocks in tests (free)',
        resourcePath: '/javascript/trivia/js-mock-vs-stub-vs-spy',
      },
      {
        id: 'plus-is-special',
        title: 'Conversions: plus can join, the others calculate',
        statement: 'Our example, from a bus app: `const line = \'6\'` and `const stops = [4]`. What do `line + 1`, `line - 1`, `stops + 1`, `stops - 1`, `null * 5` and `undefined * 5` give?',
        whatThisMeasures: 'The rule behind the odd results.',
        clarifyFirst: [
          'Shall I give the type of each result as well?',
          'Shall I explain the steps, or only the result?',
          'Is it about `==` too?',
        ],
        strongAnswer: [
          'One rule covers most of it. If one side of `+` is a string (a text), `+` joins. The other operators, such as `-` and `*`, turn both sides into numbers.',
          'So `line + 1` is `\'61\'`, and `line - 1` is 5. Read from left to right: `\'Bus \' + 2 + 3` is `\'Bus 23\'`.',
          'An array becomes a text first, here `\'4\'`. So `stops + 1` is `\'41\'`, and `stops - 1` is 3.',
          '`null` counts as 0, so `null * 5` is 0. `undefined` is no number: `undefined * 5` is `NaN`. Without a text, `+` calculates too: `null + 4` is 4.',
          'Comparisons do it too. `\'12\' < \'7\'` is `true`, because two texts are compared letter by letter. `\'12\' < 7` is `false`.',
          'Know three cases of `==`: `null == undefined` is `true`, `null == 0` is `false`, and `[] == false` is `true`. In a condition, `[]` and `\'0\'` count as true.',
          'End with your habit: "I convert once, where the value comes in, with `Number(text)`. I check the empty text before, because `Number(\'\')` is 0."',
        ],
        commonMiss: '"JavaScript is strange here", and then a guess. Convert both sides aloud first.',
        resourceLabel: 'Truthy, falsy and strict equality in real code (free)',
        resourcePath: '/javascript/trivia/js-truthy-falsy-pass-by-value-reference-strict-equality-use-case',
      },
      {
        id: 'count-the-odd-letters',
        title: 'Letters of a palindrome: count the odd ones',
        statement: 'Our example: the letters of `torro` can form a word that reads the same from both ends. The letters of `tattoo` cannot. Write the check.',
        whatThisMeasures: 'Finding the property that makes the answer short.',
        clarifyFirst: [
          'Do you want yes or no, or the new order itself?',
          'Do capital letters and spaces count?',
          'What about an empty text?',
        ],
        strongAnswer: [
          'In a palindrome, each letter has a partner on the other side. Only the one in the middle may be alone.',
          'So at most one letter may come an odd number of times.',
          'A `Set` is enough: `for (const c of word) { if (!odd.delete(c)) odd.add(c); }`. `delete` tells you whether the letter was there. The answer is `odd.size <= 1`.',
          'Check the example. In `torro` only the t is left, so yes: `rotor`. In `tattoo` a t and the a are left, so no.',
          'If they want the word itself, count with a `Map` and take half of each letter. Then join: half, middle, half reversed.',
          'It costs O(n) time. Do not try all orders: ten different letters have more than 3.6 million.',
          'The loop with `of` keeps a simple emoji whole, but not a flag or an emoji with a skin tone. For those, use `Intl.Segmenter`.',
        ],
        commonMiss: 'You ask for an even number of each letter. Then `rotor` itself fails.',
        resourceLabel: 'Count items and sort them by their number (free)',
        resourcePath: '/javascript/coding/js-sort-by-frequency',
      },
      {
        id: 'three-forms-of-one-effect',
        title: 'One effect with three kinds of list',
        statement: 'Our example: a page shows the weather of the chosen town. Load it in an effect. Say what changes without the list, with an empty one, and with `[town]`.',
        whatThisMeasures: 'When an effect runs, and what stops it.',
        clarifyFirst: [
          'Is the town a prop, or state of this component?',
          'Can the user change the town while a request is running?',
          'Do you use a data library in your projects?',
        ],
        strongAnswer: [
          'An effect connects a component with something outside React, here a server. It runs after React has changed the page, usually after the paint.',
          'Without the list, it runs after each render. With `[]`, it runs after the first render only: the user chooses another town, and the old weather stays.',
          'With `[town]`, it runs after the first render and again for each new town. Take this one.',
          'Two ways lead to renders without end. First: no list, and the effect sets the loaded weather. The new object causes a render, and the render starts the effect again.',
          'Second: `const options = { town }` in the body, and `[options]` as the list. React compares with `Object.is`, and this object is new in each render.',
          'Stop an old request in the cleanup: `const c = new AbortController(); load(town, c.signal).then(setWeather); return () => c.abort();`.',
          'Add a `catch` that shows an error, but not if `c.signal.aborted` is `true`.',
          'While the new town loads, show "Loading". Otherwise the old weather stands under the new name.',
        ],
        commonMiss: '"Without the list it runs once." That is the empty list. Without a list it runs after each render.',
        resourceLabel: 'Why an effect runs twice in development (free)',
        resourcePath: '/react/trivia/react-strictmode-double-invoke-effects',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day EPAM frontend interview preparation plan',
    intro: 'If you have only three days, take days 1, 3 and 7. On day 7, leave out the list. Links that need Premium are marked (Premium).',
    days: [
      {
        day: 'Day 1',
        focus:
          'Write it by hand: write forEach, map and reduce in a plain editor, ten minutes for each. Then write a debounce helper that passes "this" and the arguments on. In the evening, write map and the helper again without looking.',
        artifact: 'Two short functions that you can write from memory.',
        practice: [
          { label: 'forEach, map, reduce and includes by hand', path: '/javascript/coding/js-includes-and-array-callbacks' },
          { label: 'Debounce with this and the last arguments', path: '/javascript/coding/js-debounce' },
          { label: 'map as a method on every array (Premium)', path: '/javascript/coding/js-array-prototype-map' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'Small builds against the clock: build the list in 30 minutes and the counter in 15. Then build the timer. Turn code completion off for one of them.',
        artifact: 'Three small apps, and a note on what you had to look up.',
        practice: [
          { label: 'Task list: add, tick off, remove', path: '/react/coding/react-todo-list' },
          { label: 'Counter that does not go below zero', path: '/react/coding/react-counter' },
          { label: 'Countdown with Start, Pause and Reset (Premium)', path: '/react/coding/react-countdown-timer' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Event loop, SOLID and a slow page: say our short answers on the first two aloud, each with an example from your own code. Say what a short script prints. Then answer the question on the slow page with a page of your own project.',
        artifact: 'Three recorded answers, and the LCP time of a page that you know.',
        practice: [
          { label: 'The event loop', path: '/javascript/trivia/js-event-loop' },
          { label: 'What does it print?', path: '/javascript/trivia/js-event-loop-nested-microtask-output' },
          { label: 'The SOLID principles in frontend code', path: '/javascript/trivia/js-solid-principles' },
          { label: 'How to make a page load faster', path: '/javascript/trivia/web-performance-optimize-load-time' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'Tests, and your framework: for React, click the counter of day 2 in a test and read the number, then test a component that loads data. For Angular, build a form with one rule across two fields, and test the rule.',
        artifact: 'Five tests, each of which you have seen fail once.',
        practice: [
          { label: 'React: test a component that loads data', path: '/react/trivia/react-testing-loading-component' },
          { label: 'Write tests for an API function until they catch each broken copy (Premium)', path: '/javascript/coding/js-tests-that-catch-bugs' },
          { label: 'Angular: what to test, and with which tool', path: '/angular/trivia/angular-testing-strategy' },
          { label: 'Angular: a sign-up form in three steps (Premium)', path: '/angular/coding/angular-multi-step-form-starter' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'Answers of one minute: record yourself on hooks, on hoisting, on generics, and on the difference between a context and Redux. Add an example from your own work to each.',
        artifact: 'Four recordings, none longer than a minute.',
        practice: [
          { label: 'Hooks that you have used', path: '/react/trivia/react-hooks-youve-used' },
          { label: 'Hoisting with var, let, const and functions', path: '/javascript/trivia/js-hoisting' },
          { label: 'Generics in TypeScript', path: '/javascript/trivia/js-typescript-generics' },
          { label: 'Where Redux keeps state', path: '/react/trivia/react-state-management-redux' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'More small functions: write the sleep function, flatten an array, and find a pair with a given sum. Take 15 minutes for each. If time is left, start your own JSON.stringify.',
        artifact: 'Three functions, each with its awkward input as a comment.',
        practice: [
          { label: 'A sleep function that gives back a promise', path: '/javascript/coding/js-sleep' },
          { label: 'Flatten one level', path: '/javascript/coding/js-flatten-once' },
          { label: 'Four number tasks; the first is the pair (Premium)', path: '/javascript/coding/js-number-warm-ups' },
          { label: 'JSON.stringify by hand (Premium)', path: '/javascript/coding/js-json-stringify' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'One run of 90 minutes: explain the event loop, SOLID, a slow page, hooks and hoisting in half an hour. Then write map and build the list in 40 minutes. Use the last 20 minutes for your project and the six questions of the drill, in English.',
        artifact: 'Better versions of your two weakest answers.',
        practice: [
          { label: 'forEach, map, reduce and includes, second run', path: '/javascript/coding/js-includes-and-array-callbacks' },
          { label: 'Task list, second run', path: '/react/coding/react-todo-list' },
          { label: 'How to tell a story as situation, task, action and result', path: '/guides/behavioral/stories' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common EPAM frontend interview preparation questions',
    items: [
      {
        question: 'Does EPAM ask algorithm questions in frontend interviews?',
        answer:
          'Sometimes, and mostly small ones. Candidates had a pair of numbers (2025), the letters of a palindrome (2022), or a couple of array problems (2023). A senior candidate in Greece had none (2026). For a full-stack job, one candidate had three coding questions, one easy and two of medium difficulty (2023). A test before the interview can be harder.',
      },
      {
        question: 'Which level of English do I need?',
        answer:
          'For its training programmes, an EPAM recruiter names B1 or better (2023). The first interview has a short conversation in English. For jobs, a junior in Poland had a test in English (2025), and a full-stack candidate talked about it in the first call (2022).',
      },
      // PLACE FOR THE GUIDELINE FOR CANDIDATES (AI tools, camera, recording): only a search extract was seen. When its text has
      // been read, state its rules as rules, drop "only as an extract", and add the page to official.ts.
      {
        question: 'May I use AI, a search engine or a recorder in an EPAM interview?',
        answer:
          'Plan without them. We saw the company\'s guideline for candidates only as an extract. It allows no AI tools, phone, search engine or other help, unless the interviewer permits a tool for a task. It asks for a visible face and a private room, and it does not allow a recording. The EPAM article of 2022 warns that interviewers notice a web search.',
      },
      {
        question: 'What is the interview with the AI interviewer like?',
        answer:
          'EPAM Campus uses it for its training programmes, and a junior in Poland had one for a job (2025). You need a webcam and about 20 quiet minutes. Close all other tabs first, because changing the tab can count as cheating. With a good reason, you can ask for another form of interview.',
      },
      {
        question: 'What do A1, A2, A3 and A4 mean at EPAM?',
        answer:
          'They are job levels, as offers from 2022 to 2026 name them. A1 is a Junior Software Engineer, A2 a Software Engineer, A3 a Senior and A4 a Lead Software Engineer.',
      },
      {
        question: 'How long does the process take, and will I get feedback?',
        answer:
          'It took one to two weeks in Kazakhstan, Greece (both 2026) and Armenia (2022). An engineer for an A2 job heard the result on the next day (2024). After a rejection, ask for feedback: "we usually write recommendations", says the EPAM article of 2022.',
      },
      {
        question: 'Is the interview the same in India, Europe and Latin America?',
        answer:
          'Two tasks came up in more than one country: map in India and in Mexico, and debounce in India and in Colombia. The steps can differ: only graduates had a group discussion, and only a junior in Poland had a test in English.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'These subjects came up too, most of them without an exact question. The pages are free and need no sign-in.',
    items: [
      {
        label: 'for...in or for...of',
        description: 'The loops of JavaScript came up twice in 2023.',
        path: '/javascript/trivia/js-for-in-vs-for-of',
      },
      {
        label: 'Currying',
        description: 'Came up in 2022 and in 2025. Know one use of it.',
        path: '/javascript/trivia/js-currying',
      },
      {
        label: 'The lifecycle of a React component',
        description: 'A question from Mexico (2025).',
        path: '/react/trivia/react-component-lifecycle',
      },
      {
        label: 'From HTML to the first picture on the screen',
        description: 'The critical rendering path came up in India (2026).',
        path: '/html/trivia/html-parsing-rendering',
      },
      {
        label: 'Design patterns in JavaScript',
        description: 'Came up in two interviews for senior jobs (2025 and 2026). A third candidate had the singleton pattern.',
        path: '/javascript/trivia/js-design-patterns',
      },
      {
        label: 'How garbage collection can stop the page',
        description: 'Came up for a senior job (2026).',
        path: '/javascript/trivia/js-garbage-collection-and-gc-pauses',
      },
      {
        label: 'px, em, rem and percent',
        description: 'The second half of question 34.',
        path: '/css/trivia/css-units-em-rem-percent-px',
      },
      {
        label: 'Map and Set',
        description: 'The last part of question 24.',
        path: '/javascript/trivia/js-map-set-get',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We used {reports} public accounts from 2022 to 2026: reviews of interviews, forum posts and a few blog articles. Where an account gave only a subject, we wrote the question. The names of the levels come from four more posts about offers.',
      'In December 2026 we also read {official} articles on the EPAM Campus site, from 2022 to 2025. The question list shows years and leaves out the sources. Java questions and accounts without a date are not in it.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full EPAM practice set',
    copy:
      'Premium opens every locked question with its answer guide. It also opens the tasks behind them, such as a countdown with Start, Pause and Reset, and a function for which you write the tests.',
    buttonLabel: 'Unlock the full EPAM practice set',
    src: 'company_preview_epam',
  },
  about: [
    'EPAM frontend interview preparation',
    'JavaScript functions written by hand in an EPAM interview',
    'React and Angular questions in an EPAM interview',
    'EPAM technical interview, manager interview and client interview',
  ],
  indexAnchorLabel: 'EPAM frontend interview questions',
};
