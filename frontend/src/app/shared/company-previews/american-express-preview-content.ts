import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * American Express frontend interview guide. The reported questions live with the process table
 * (company-interview-processes.ts), and the prompts here are the answer guides of its open first row and its 16 locked rows,
 * in the order the rows appear. The guide names no source (`sourceDisplay: 'year'`): rows and rounds show the years their
 * accounts give, and the method note says how the questions were collected. The research record is
 * docs/references/company-questions/american-express.md. Open sections (decoders, lens titles, FAQ, free practice, plan focus
 * up to its colon) name a locked row by its topic only and never link its Premium task. Nothing here is a leaked, confirmed
 * or official American Express question.
 *
 * "Amex" stands for American Express on the whole page. American Express Global Business Travel is another company: one FAQ
 * says so, and nothing from its interviews is here. The candidates go by place and date: Gurgaon in March 2023 (full stack,
 * React and Java), February 2025 (Engineer II, no city), the New York area in February 2025 (through a staffing agency),
 * March 2025 (Engineer II, first interview only), Florida in May 2025 (junior React Engineer). Each fact is told once: who had
 * Java and what to ask the recruiter in the fourth decoder (the hero gives only the number, as the reason to ask), how often
 * the hooks and the lifecycle came up in the study priorities, who had algorithm tasks in the FAQ, how many interviews are
 * usual in the process summary, how much of an account we could read in the source boundary. One fact stands three times on
 * purpose, because readers doubted it: four accounts gave most of the questions (caveat, source boundary with their places, method
 * note). The number of open rows is not in the hero, because the question list prints it. The list of behavioural questions (process entry) and
 * the drill hold different questions. The company's income (fifth decoder) was seen in a search extract only. The values
 * come from its careers page. A "response" comes from a server, an "answer" from the reader. An answer guide whose task is
 * made up by us starts its statement with "Our example:".
 */
export const AMERICAN_EXPRESS_PREVIEW_TITLE = 'American Express Frontend Interview Questions: {#questions} Reported';
export const AMERICAN_EXPRESS_PREVIEW_H1 = 'American Express Frontend Interview Questions';
export const AMERICAN_EXPRESS_PREVIEW_DESCRIPTION =
  'Amex frontend interview: small React builds, React and Java in the same interview, web app scenarios, and {#questions} reported questions.';
export const AMERICAN_EXPRESS_PREVIEW_CANONICAL_PATH = '/companies/american-express/preview';
export const AMERICAN_EXPRESS_PREVIEW_TRUST_NOTE =
  'These questions come from people who had an interview at American Express and wrote about it. We put them into new words, and we wrote the answer guides. The company has not confirmed any of this.';

export const AMERICAN_EXPRESS_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'american-express',
  label: 'American Express',
  title: AMERICAN_EXPRESS_PREVIEW_TITLE,
  h1: AMERICAN_EXPRESS_PREVIEW_H1,
  description: AMERICAN_EXPRESS_PREVIEW_DESCRIPTION,
  canonicalPath: AMERICAN_EXPRESS_PREVIEW_CANONICAL_PATH,
  trustNote: AMERICAN_EXPRESS_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'American Express frontend prep guide',
    subtitle:
      'Expect two or three interviews, and start with React. Three candidates describe a small build with data from a server (questions 1 to 3, the first one free). So begin tonight with question 1: load one object, show it, and test your component. Then say aloud the twelve short answers below the question list. Three candidates had Java in the same process as React, so ask your recruiter whether you will have it too.',
    caveat:
      'Most of the {#questions} questions come from only four candidates. We could read only parts of the accounts from the United States, and we know less about interviews there. None of the accounts has a question on CSS layout, accessibility or TypeScript.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2019–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'What to practise first',
    paragraphs: [
      'Half of the {#questions} questions are about React, and the plan begins with it. Among the short answers, learn the basic hooks first: three candidates were asked about them. The component lifecycle and the choice between function and class come next, with two candidates each.',
      'Algorithms are on day 3 of the plan, because they came in the first technical interview, beside a build or beside React questions. Practise a build and an algorithm task within one hour.',
      'If your job ad names TypeScript, type the props and the state of your first build.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much we could read, and from whom',
    paragraphs: [
      'We read thirteen of the {reports} accounts in full, and of the other nine only extracts. Who are the four behind most of the questions? A full-stack developer in Gurgaon (March 2023), two engineers (February and March 2025) and a junior React Engineer in Florida (May 2025).',
      'In December 2026 we found eight job ads that name React. None has "Front End" in its title, so search the company\'s job site for "React".',
    ],
  },
  roundSpotlights: [
    {
      id: 'react-questions',
      kicker: 'Round decoder',
      title: 'React and web questions at American Express, with twelve short answers',
      lede: [
        'These answers are ours, and each one belongs to a question of the list. Learn the idea, then add an example from your own work.',
        'In Gurgaon the interviewer also sent code into the chat and asked what it prints, while the candidate shared the screen. Read such code aloud, line by line, and say the value of each variable before you give the result.',
      ],
      facts: [
        {
          label: 'Component lifecycle',
          value:
            'A component mounts, updates and unmounts. On mount you send a request or open a connection. On update you do it again if the id in the props has changed. On unmount you clean up. In a function, one effect with its cleanup does all of this. A class has componentDidMount, componentDidUpdate and componentWillUnmount.',
        },
        {
          label: 'Function or class',
          value:
            'You write functions today and still read classes in older code. Both can hold state. Inside a timer, a class sees the new props, and a function sees the props of its own render. Two jobs are left to classes: the error boundary and getSnapshotBeforeUpdate.',
        },
        {
          label: 'The basic hooks',
          value:
            'useState keeps a value, and a new value makes the component render again. useEffect connects it to something outside React, such as a timer. useRef keeps a value without a render, or points to an element. useContext reads a value from further up. useMemo and useCallback keep a result or a function between renders. Never call a hook inside a condition or a loop.',
        },
        {
          label: 'useEffect or useLayoutEffect',
          value:
            'useEffect normally runs after the browser has painted the change. React does not promise this: after a click it often runs before. useLayoutEffect always runs before the paint. Use it only to measure something and correct it before the user sees it, for example the place of a tooltip.',
        },
        {
          label: 'Virtual DOM and reconciliation',
          value:
            'A render returns plain objects that describe the page. React compares them with the last ones and changes only what is different. An element with the same place, type and key keeps its state. In a list the key counts, not the place. So with the index as key, a row that moves gets the state of another row.',
        },
        {
          label: 'The newest React version',
          value:
            'React 19 came in December 2024, with Server Components, use() and Actions: a form takes an async function, and useActionState gives you its result and says whether it still runs. Version 19.2 added useEffectEvent, and Activity, which hides a part of the page and keeps its state. Version 19.3 came in September 2026, with ViewTransition. Look for a newer one before your interview.',
        },
        {
          label: 'Callbacks and the states of a promise',
          value:
            'A callback is a function that you hand over, and other code calls it, now or later. A promise stands for a value that is still on its way. It starts as pending and ends once: as fulfilled with the value, or as rejected with an error. An error thrown directly in the function that you give to new Promise rejects it. An error thrown later, in a timer, does not.',
        },
        {
          label: 'Sign-in with a JWT: what the token is',
          value:
            'The server signs a small piece of JSON that says who you are and how long the token works. With each request it checks the signature and the date. Anybody who holds this token can read it, so put no secret into it. It works until its date, even after a log-out, so its life should be short. A second token, the refresh token, gets the next one, and the server can cancel this second token.',
        },
        {
          label: 'Sign-in with a JWT: where to keep it',
          value:
            'In a cookie marked HttpOnly, because no script can read that. But the browser sends it by itself, even when another site starts the request (CSRF), so set SameSite to Lax or Strict. With Lax, a link from another site still sends it, so no GET may change data. In localStorage, each script on the page can read the token (XSS).',
        },
        {
          label: 'Storage in the browser: cookies',
          value:
            'A cookie goes to its server with each request and holds about 4 KB. A script can read it, unless it is marked HttpOnly. A fetch to another origin sends it only with credentials: "include", and the server must allow that and name your exact origin. To another site, the cookie also needs SameSite=None and Secure.',
        },
        {
          label: 'Storage in the browser: the other stores',
          value:
            'localStorage stays until your code, the user or the browser deletes it. sessionStorage ends with its tab. Both keep strings, about 5 MB each. IndexedDB is for large data. Each script on the page can read all three.',
        },
        {
          label: 'REST methods',
          value:
            'GET reads, POST creates, PUT replaces, PATCH changes a part, and DELETE removes. GET, PUT and DELETE are idempotent: sent twice, they leave the same result as once. POST and PATCH give no such promise, so a POST that arrives twice can create two items.',
        },
      ],
      practiceLink: { label: 'Try one of ours: what does this code print? (free)', path: '/javascript/trivia/js-event-loop-nested-microtask-output' },
      processLink: {
        label: 'See this interview in the reported process',
        fragment: 'american-express-interview-process-1-stage-first-technical-interview-react-questions',
      },
    },
    {
      id: 'build-task',
      kicker: 'Round decoder',
      title: 'The coding task: a small React build, and a plan for 30 minutes',
      lede: [
        'No account says how much time there was for the build. A build and an algorithm task can come in one interview, so we suggest that you practise the build with 30 minutes.',
      ],
      facts: [
        {
          label: 'What was built',
          value:
            'One object from an API, shown on the page and tested, in May 2025. A carousel that loads its slides, in February 2025. An API in April 2024, with the React component that uses it if the job is full-stack.',
        },
        {
          label: 'How hard it was',
          value:
            'The candidate in Florida found the task easy and still got no offer. We do not know why. If yours is easy too, spend the time that is left on unusual cases and on your reasons.',
        },
        {
          label: 'Our plan for 30 minutes',
          value:
            'Your questions and your plan: 3 minutes. The screen with fixed data: 5. The request, with a loading state and an error state: 8. The tests for success and failure: 6. "Try again" with its test: 4. The empty response with its test: 4.',
        },
        {
          label: 'The tool',
          value: 'One account names an online compiler. Find out which tool you will get, and try it once before the day. If it cannot run tests, say which ones you would write.',
        },
      ],
      practiceLink: { label: 'Practise: a team list with loading, empty and error states (free)', path: '/react/coding/react-fetch-list-states' },
      processLink: {
        label: 'See the coding task in the reported process',
        fragment: 'american-express-interview-process-1-stage-first-technical-interview-coding-task',
      },
    },
    {
      id: 'scenarios',
      kicker: 'Round decoder',
      title: 'Scenario questions: an answer in four steps',
      lede: [
        'One candidate had a scenario interview in October 2025: how to take over an old web app (question 7). A Java engineer wrote in August 2025 that the interviewer cared more about the reasons than about the choice itself.',
        'Our example: bus drivers look up their shifts in an old web app, and you take it over.',
      ],
      facts: [
        {
          label: 'First, ask one question',
          value:
            'Choose the one whose answer changes your plan. Here: when must the app not fail? The drivers open it every evening, so a new version goes out in the morning.',
        },
        {
          label: 'Second, name the parts',
          value: 'The drivers, the office that types in the shifts, the server, the way to a release, and the people who know the code.',
        },
        {
          label: 'Third, walk one path',
          value:
            'On day one, run the app yourself and look up a shift. In week one, try a release and the way back from it. Close the security holes that let strangers in, collect the errors, and write a few tests around the page with the shifts. Only then change more, in small steps.',
        },
        {
          label: 'Fourth, say what can fail',
          value:
            'A rewrite of everything. The drivers would wait months for anything new, and rules that stand only in the old code would get lost. Replace one page at a time, and keep the old one until the new one works.',
        },
        {
          label: 'What can wait',
          value:
            'The look, better names, and old code that works and needs no change. Give your reason too: each change there is a risk, and no driver gains anything.',
        },
        {
          label: 'Other scenarios',
          value: 'The log-out in every tab (question 6) and the way back after paying (question 8) take the same four steps.',
        },
        {
          label: 'Payments',
          value:
            'Three candidates had them: a payment gateway in February and in August 2025, a payment by card in April 2024. Learn the two steps of a card payment. First, the bank that gave out the card says yes or no and reserves the money (authorization). With an American Express card, that is usually American Express itself. Later, the shop collects the money (capture).',
        },
      ],
      practiceLink: { label: 'Read the long answer: how to take over an old web app (free)', path: '/javascript/trivia/web-take-over-legacy-app' },
      processLink: { label: 'See the scenario interview in the reported process', fragment: 'american-express-interview-process-1-stage-scenario-interview' },
    },
    {
      id: 'java-in-the-same-round',
      kicker: 'Round decoder',
      title: 'Java in the same interview: who had it, and what to ask your recruiter',
      lede: [
        'Java is not only for full-stack jobs. Three candidates had it together with React, and only one of them had applied for a full-stack job.',
      ],
      facts: [
        {
          label: 'Who had both',
          value:
            'A full-stack developer in Gurgaon, in two of three interviews (March 2023). Two more candidates in February 2025, one of them in the New York area.',
        },
        {
          label: 'What they had to write',
          value: 'In Gurgaon, a small task with two lists. In February 2025, two tasks with streams. In the New York area, two backend tasks beside the one in React.',
        },
        {
          label: 'What the questions looked like',
          value:
            'In Gurgaon most were short: what a thread goes through in its life, which exceptions you meet at work, why a String cannot change. Two showed code and asked what it prints. In February 2025, one candidate had functional interfaces, and the one in the New York area had Spring Boot and microservices.',
        },
        {
          label: 'Who had React without Java',
          value:
            'In the text that we could read, the React Engineer in Florida had no Java (2025). The same is true for a software engineer in the United States, who had React, promises and Node.js (2024).',
        },
        {
          label: 'What to ask your recruiter',
          value:
            'In April 2024, HR told one candidate before the interview which topics to expect. Ask: "Is this a React job or a full-stack job? Which interviews have Java questions? Will I write Java, or only talk about it? Which tool will I use for code?"',
        },
        {
          label: 'If your Java is weak',
          value:
            'Say which backend you know, for example Node.js, and describe one API that you built with it. Then say how much Java you have written. Claim no more than that, because the next question may go deeper.',
        },
        {
          label: 'What to learn first',
          value:
            'We have no Java practice. Write two small programs of your own first, one with two lists and one with streams. Then learn the topics above. In the five accounts from Java jobs, Spring Boot came up in three. Threads, collections, microservices and Kafka came up in two each.',
        },
      ],
      practiceLink: { label: 'For both kinds of job: what a REST API is (free)', path: '/javascript/trivia/http-rest-api' },
      processLink: { label: 'See the first contact in the reported process', fragment: 'american-express-interview-process-1-stage-first-contact' },
    },
    {
      id: 'managerial-round',
      kicker: 'Round decoder',
      title: 'The managerial round: your project, and why you want to join',
      lede: [
        'Five candidates were asked why they want to join: three Java engineers, a trainee and an intern. One of them, in May 2025, heard the question again and again.',
        'Technical questions come up here too, so do not prepare only stories.',
      ],
      facts: [
        {
          label: 'Why Amex',
          value:
            'Open their website or app. Note one thing that works well and one that you would improve, and use both in your reasons.',
        },
        {
          label: 'How the company earns its money',
          value:
            'An intern was asked this in 2022. The largest part is the fee that shops pay on each purchase. Yearly card fees and interest are two other parts.',
        },
        {
          label: 'The values',
          value:
            'The careers page names eight, among them "We back our customers", "We make it great" and "We win as a team". Read all eight there, pick two, and have one example from your own work for each.',
        },
        {
          label: 'Your project',
          value: 'Prepare it in two lengths: two minutes for the start, and 25 minutes of detail. A director spent that long on one project in 2023.',
        },
        {
          label: 'If you do not know an answer',
          value:
            'In April 2024 a candidate had to say what happens when somebody pays with a card. They knew it only roughly, and the interviewer explained the rest. They got the offer.',
        },
        { label: 'Office days', value: 'Two candidates from 2025 mention three office days a week. Ask what your team does.' },
      ],
      practiceLink: {
        label: 'Situation, task, action, result: how to tell a story (free guide)',
        path: '/guides/behavioral/stories',
      },
      processLink: { label: 'See the managerial round in the reported process', fragment: 'american-express-interview-process-1-stage-managerial-round' },
      drill: {
        note: 'These six come from the accounts too, in our words. Each one needs a story or a view of your own.',
        questions: [
          { id: 'something-that-failed', text: 'Tell us about something you failed at.', source: 'Three candidates, 2023 and 2025; one had to name two' },
          { id: 'proud-of', text: 'Which achievement are you proud of?', source: 'Two candidates, 2023' },
          { id: 'disagreement-in-the-team', text: 'Tell us about a disagreement in your team.', source: 'Engineer II, August 2025' },
          { id: 'tight-deadline', text: 'When did you have too little time, and what did you do?', source: 'Engineer II, August 2025' },
          { id: 'asked-for-help', text: 'When did you ask somebody for help?', source: 'Engineer II, August 2025' },
          { id: 'good-leader', text: 'What makes a good leader?', source: 'Gurgaon, April 2023', kind: 'view' },
        ],
        checks: ['The story takes two minutes or less.', 'It names no customer and no confidential number.'],
        viewChecks: ['I can say it in one minute.', 'It names no customer and no confidential number.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your role at American Express',
    intro: "Our advice, not American Express's.",
    items: [
      {
        title: 'React or full-stack engineer with experience',
        description:
          'Many questions start from your current project, for example those on sign-in, REST and releases. Draw it once on paper: the screens, the API, the sign-in, and the way into production.',
        practiceFocus: 'The first five days of the plan, with your drawing beside you.',
      },
      {
        title: 'Software Engineer III in the United States',
        description:
          'The one account from this level is about decisions: how to take over an old app. Prepare a story in which you made old code safer, and one in which you helped another engineer.',
        practiceFocus: 'Day 6 of the plan, then the two stories.',
      },
      {
        title: 'Interns, graduates and apprentices',
        description:
          'In India, and for apprentices in the United Kingdom, the test comes first. Interns in the United States begin with a recorded video, and the test follows. After that, know each line of your resume and each choice in your project. In 2023, one candidate had to defend the choice of a database in both interviews.',
        practiceFocus: 'Three algorithm tasks in 90 minutes, on two different days. Then day 7 of the plan.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'The first question and each locked one has a guide. It gives you a task to try, questions for the interviewer, the steps of a good answer, and one mistake to avoid. A task that begins with "Our example" is made up by us, and so are all names and data.',
    itemListName: 'American Express frontend interview answer guides',
    items: [
      {
        id: 'one-object-and-a-failed-request',
        title: 'Load one object, and test the failed request too',
        statement: 'Our example: load the next ferry from `/api/ferries/next`. The response is `{ harbour, time }`. Show it, and test the component.',
        whatThisMeasures: 'Whether you think of waiting and failure before somebody asks.',
        clarifyFirst: [
          'Can the response be empty, for example after the last ferry?',
          'Should a failed request offer a second try?',
          'Which test library do you use, and may I mock `fetch`?',
        ],
        strongAnswer: [
          'Keep one value in state: `{ status: \'loading\' }`, later `ready` with the `ferry`, `empty` or `failed`. Separate booleans can contradict each other.',
          'Start the request in an effect. In a real app, a data library or the framework does this, with a cache. Check `res.ok` before `res.json()`, because a 500 does not make `fetch` reject.',
          'An empty response is `null`, or a 204 without a body. Check `res.status === 204` first, because `res.json()` would throw there.',
          'The cleanup aborts the request with an `AbortController`. Begin the `catch` with `if (controller.signal.aborted) return`: a request that you stopped has not failed.',
          'Keep one element with `role="status"` on the page and change only its text. The error gets `role="alert"`.',
          '"Try again" sets `loading` and adds 1 to `attempt`, on which the effect depends. The button is gone then, so move the focus to the status line (`tabIndex={-1}`).',
          'Test the success first. Replace `globalThis.fetch` with an async function that throws if the address is not `/api/ferries/next`. Otherwise it returns `{ ok: true, json: async () => ({ harbour: \'Dover\', time: \'18:40\' }) }`. Wait with `await screen.findByText(/Dover/)`.',
          'Then test the failure: the function returns `{ ok: false, status: 500 }`, and you wait with `await screen.findByRole(\'alert\')`. In `afterEach`, put the real `fetch` back, or the next test gets this 500 too. Then add the other cases, each with its test.',
        ],
        commonMiss: 'Only the successful response has a test. Nobody notices that a failed request shows an empty line.',
        resourceLabel: 'Mocks, stubs and spies: what stands in for the network in a test (free)',
        resourcePath: '/javascript/trivia/js-mock-vs-stub-vs-spy',
      },
      {
        id: 'carousel-index-and-timer',
        title: 'A carousel with a number for the slide and an effect for the timer',
        statement:
          'Our example: load film posters and show one at a time, with a button for the next. Then let them change by themselves, with a way to stop that.',
        whatThisMeasures: 'Whether you can restart a timer after a click.',
        clarifyFirst: [
          'What comes after the last poster: the first one, or a stop?',
          'Does a click start the full waiting time again?',
          'How should it behave for users who want less motion?',
        ],
        strongAnswer: [
          'Keep four values in state: `index` for the poster, `playing` for the button, `hovered` for the mouse, `focused` for the keyboard. Mouse and focus need a flag each, because one can leave while the other stays.',
          'Forward is `(i + 1) % n`, back is `(i - 1 + n) % n`. Without the `+ n`, the first poster leads to -1.',
          'The timer is one effect. It begins with `if (!playing || hovered || focused || n < 2) return`. Then it waits once: `const id = setTimeout(() => setIndex((i) => (i + 1) % n), 4000)`. The cleanup is `clearTimeout(id)`.',
          'Its dependency list is `[playing, hovered, focused, index, n]`. Each new `index` starts a full wait, also after a click.',
          '`setInterval` with an empty dependency list keeps the `n` of the first render, a stale closure. The posters are not there yet, so `n` is 0 and each step gives `NaN`, with `(i) =>` too.',
          'Set `hovered` with `onPointerEnter` and `onPointerLeave`. With `onMouseEnter`, a tap on a phone stops the carousel, at least until the next tap somewhere else. Set `focused` in `onFocus`, but only if `event.target.matches(\':focus-visible\')`, or a click on Next stops it in the same way. `onBlur` sets `focused` to false.',
          'One button says Pause or Play. Play also sets `hovered` and `focused` to false, or nothing moves while the mouse is still on it. With `prefers-reduced-motion`, start paused.',
          'While the posters load, show a line of text. If the request fails, say so and offer a second try. Each poster needs an `alt` text.',
        ],
        commonMiss: 'After a click, the old timer keeps running. A moment later the poster jumps again.',
        resourceLabel: 'Why a timer reads an old value: stale closures in React (free)',
        resourcePath: '/react/trivia/react-stale-state-closures',
      },
      {
        id: 'responses-before-code',
        title: 'Write down the responses of the API before any code',
        statement: 'Our example: build a lost-property office. An API lists found items and takes new ones, and a React page uses it.',
        whatThisMeasures: 'Whether your page and your API fit together.',
        clarifyFirst: [
          'Is a list in memory enough, or do you want a database?',
          'Which half matters more to you if time gets short?',
          'May I use Express and a project setup that I know?',
        ],
        strongAnswer: [
          'Write three lines of comment first. `GET /api/items` gives 200 and a list. `POST /api/items` takes `{ name }` and gives 201 with the new item. A blank name gives 400 with `{ message }`.',
          'The server needs `express.json()`, a check that `name` is a string with some text in it, and an `id` that it chooses itself.',
          'Try both routes with `curl` before you open React.',
          'After a successful `POST`, add the item that came back, because only the server knows its `id`. Disable the button while the request runs, or a double click saves two items.',
          'A 400 is meant for the user. Show its `message` beside the field, and keep what they have typed.',
          'Page and API often run on two ports. Let the dev server pass the requests on, or allow the page with CORS. The browser then sends an `OPTIONS` request before your JSON (preflight). Respond to it, and allow the header `Content-Type`.',
        ],
        commonMiss:
          'The request lacks the header `Content-Type: application/json`, and Express does not read the body. In Express 5, `req.body` is then `undefined`. Read `req.body?.name`, or your 400 becomes a 500.',
        resourceLabel: 'CORS and the preflight request (free)',
        resourcePath: '/javascript/trivia/js-secure-cors-handling',
      },
      {
        id: 'groups-with-backtracking',
        title: 'Groups with a target sum, found by backtracking',
        statement: 'Our example: find all groups from `[4, 6, 10]` that add up to 14. Do it once with repeats allowed and once without.',
        whatThisMeasures: 'Whether you can walk through all choices without meeting the same group twice.',
        clarifyFirst: ['Are all numbers above zero?', 'Can the list have the same number twice?', 'Does the order inside a group matter?'],
        strongAnswer: [
          'Write one function, `walk(start, rest)`: choose a number, go on, take it back. `rest` is what is still missing, and `start` is the first position that you may still use.',
          'Sort the list with `list.sort((a, b) => a - b)`. A plain `sort()` compares text and puts 10 before 4.',
          'When `rest` is 0, save a copy: `result.push([...group])`. Without the copy, all results are one array, empty at the end.',
          'The loop begins at `start`. Leave it once `list[i]` is larger than `rest`. With repeats you need this stop, or the calls end in a `RangeError`. It works only with numbers above zero.',
          'Inside the loop, push `list[i]`, call `walk`, then `pop` it again. With repeats, the call is `walk(i, rest - list[i])`. Without them, it is `walk(i + 1, rest - list[i])`.',
          'Check the example: `[4, 4, 6]` and `[4, 10]` with repeats, only `[4, 10]` without.',
          'If the list has equal numbers, skip `i` when `i > start && list[i] === list[i - 1]`.',
          'Say what it costs. Without repeats there are at most `2^n` groups, with repeats at most about `n^(target / smallest number)` calls.',
        ],
        commonMiss: 'The loop starts at 0 in each call. With repeats, the example then gives five results, because `[10, 4]` counts as new.',
        resourceLabel: 'All subsets of an array, a close relative (free)',
        resourcePath: '/javascript/coding/js-subsets-and-permutations',
      },
      {
        id: 'ask-for-the-rule-then-look-back',
        title: 'Groups of three: ask for the rule, then look back for a pair',
        statement:
          'Our example: boxes in a row weigh 7, 2, 6, 5, 9 and 4 kilos. For each box, say whether it makes 15 kilos with two boxes to its left. The rule is ours too.',
        whatThisMeasures: 'How carefully you listen before you use a method that you know.',
        clarifyFirst: ['Is yes or no enough, or do you want all groups?', 'May one box belong to two groups?', 'How long can the row be?'],
        strongAnswer: [
          'Walk along the row once, with each box as the last of the three. Keep a list of the boxes behind you, and a `Set` with the sum of each pair among them.',
          'For a box `x`, look up `15 - x` in the `Set`. Only then add `x` and its sums with the earlier boxes. In the other order, the row `[5, 5]` says yes with only two boxes.',
          'Check the example: no, no, yes, no, no, yes. The 6 finds 7 and 2. The 4 finds two pairs, 2 and 9 as well as 6 and 5.',
          'To return all groups, keep a `Map` from each sum to the list of all its pairs. With one pair for each sum, a group gets lost here.',
          'If a box may go only once, remember which ones are gone.',
          'A row of `n` boxes needs about `n²/2` steps, plus one for each group. Save only sums below 15, because all weights are above zero.',
          'Test it on short random rows against three loops.',
        ],
        commonMiss: 'You sort the row first, as in "three numbers with the sum zero". Then nobody can say which boxes stood to the left.',
        resourceLabel: 'Pairs with a given difference, found with a Set (free)',
        resourcePath: '/javascript/coding/js-k-diff-pairs-and-longest-run',
      },
      {
        id: 'only-the-server-knows',
        title: 'Back from a payment: only the server knows whether it is paid',
        statement: 'Our example: order 731 waits for its payment on the page of a provider. Bring the user back into your app and show the right result.',
        whatThisMeasures: 'Whether you see what a browser cannot prove.',
        clarifyFirst: [
          'Does the whole page go to the provider, or only a frame?',
          'How does the provider tell our server about the result?',
          'What should the user see if the result takes a minute?',
        ],
        strongAnswer: [
          'Before the user leaves, our server saves the order as pending. It sends the provider the amount and the return URL, `/orders/731/return`.',
          'The provider sends the browser back to that URL. An ending such as `?status=success` is no proof, because anybody can type it.',
          'The proof goes from server to server: the provider sends a signed message (a webhook). If none comes, our server asks the provider.',
          'The return page asks our server every few seconds and shows paid, failed or still waiting. After a minute it says what happens next. Only the user who placed the order may see this.',
          'Save the id of each webhook, because the same one can arrive twice. One payment can send "failed" and later "paid", and a late "failed" must not replace "paid".',
          'Let the return page open without a sign-in. With `SameSite=Strict`, the request for it comes without the session cookie. With `Lax`, that happens after a form `POST` or inside a frame.',
          'The page then asks for the order with a request of its own, and that one has the cookie.',
        ],
        commonMiss: 'The order counts as paid because the return page was opened.',
        resourceLabel: 'The options of a cookie, SameSite among them (free)',
        resourcePath: '/javascript/trivia/js-cookie-options',
      },
      {
        id: 'across-the-border-of-a-frame',
        title: 'What may cross the border between a page and its iframe',
        statement: 'Say where you have used an iframe, why it was the right tool, and how the two pages talked to each other.',
        whatThisMeasures: 'How well you know the protection of a frame, and its price.',
        clarifyFirst: [
          'Is the page in the frame our own, or does it come from another company?',
          'Do we show a page inside ours, or does another site show ours?',
          'Shall I cover the security side too?',
        ],
        strongAnswer: [
          'Begin with one case of your own: a map, a video, or the card fields of a payment provider. The frame keeps their code out of your page.',
          'If you have none, say so and use the card fields: no script of the shop can read them.',
          'Across origins, `iframe.contentDocument` is `null`. The pages talk with `postMessage` and name the receiver: `frame.contentWindow.postMessage(data, \'https://pay.example\')`. The other side checks `event.origin` before it reads `event.data`.',
          'Third-party content gets `sandbox`, and only the rights that it needs. With `allow-scripts` alone, its origin is `null`, and a message with a named receiver does not arrive. If the pages talk, add `allow-same-origin`.',
          'Do not give both rights to a page from your own origin: its script can remove the `sandbox`.',
          'For the other direction, send `Content-Security-Policy: frame-ancestors \'self\'`. Then no other site can put your page into a frame and trick the user into clicking on it (clickjacking).',
          'A frame needs a `title` for screen readers. It does not grow with its content. Across origins, the inner page usually sends its height.',
        ],
        commonMiss: '`postMessage(data, \'*\')`. If the frame has moved to another address, a stranger reads the message.',
        resourceLabel: 'The iframe tag, with its title and its sandbox (free)',
        resourcePath: '/html/trivia/html-iframe-tag',
      },
      {
        id: 'mount-and-unmount-side-by-side',
        title: 'Mount and unmount, as a class and as a function',
        statement:
          'Our example: write a help panel that closes on Escape, first as a class, then as a function. The page mounts it to open it, and unmounts it to close it.',
        whatThisMeasures: 'Whether you undo what you started, in the right place.',
        clarifyFirst: [
          'Which React version do you use here?',
          'Should Escape work anywhere on the page, or only inside the panel?',
          'Can the parent pass a new `onClose` while the panel is open?',
        ],
        strongAnswer: [
          '`componentDidMount` runs when the panel is on the page, `componentWillUnmount` just before it goes away. The first one adds a `keydown` listener to `document`, and the second one removes it.',
          'Write the handler as a field: `onKey = (event) => { if (event.key === \'Escape\') this.props.onClose(); }`. Then `this` is right, and you remove the same function that you added.',
          'In the function, one `useEffect` adds the listener, and its cleanup removes it.',
          'Put `onClose` into the dependency list. With an empty one, the effect keeps the first `onClose` (a stale closure). The class reads the newest one from `this.props`. Since React 19.2, `useEffectEvent` can do that in a function too.',
          'Show what a missing cleanup does. Open and close the panel three times, then press Escape once: `onClose` runs three times. In development, StrictMode can make it six.',
          'If Escape should work only inside the panel, `onKeyDown` on it is enough, and there is nothing to clean up. On mount, move the focus into the panel: `tabIndex={-1}` and `ref.current.focus()`.',
        ],
        commonMiss:
          'One arrow function inside `addEventListener` and a second one inside `removeEventListener`. They are two functions, and the listener stays.',
        resourceLabel: 'Why an effect runs twice in development (free)',
        resourcePath: '/react/trivia/react-strictmode-double-invoke-effects',
      },
      {
        id: 'who-owns-the-value',
        title: 'Stateful or stateless: who owns the value?',
        statement: 'Our example: explain stateful and stateless components with the volume slider of a music player.',
        whatThisMeasures: 'Whether you keep a shared value in the right component.',
        clarifyFirst: [
          'Do you mean who has the state, or the older meaning, class and function?',
          'Shall I write the example or draw it?',
          'Is there other code that changes the same value?',
        ],
        strongAnswer: [
          'A stateful component remembers a value between two renders. A stateless one gets everything it shows from its props.',
          'Stateless is `VolumeSlider({ value, onChange })`. It shows the value and reports a move.',
          'Stateful is `Player`. It has `const [volume, setVolume] = useState(40)` and a second state, `muted`. If Mute called `setVolume(0)`, the old volume would be lost.',
          'The slider shows `muted ? 0 : volume`, and a move ends the mute: `onChange={(v) => { setVolume(v); setMuted(false); }}`. With `setVolume` alone, the slider would stay at 0.',
          'The slider and the Mute button both change what the user hears. The component above them has to own it.',
          'Then show the mistake. With `useState(props.value)`, the slider copies the first value and no later one. After Mute there is no sound, and the slider still stands at 40.',
          'Some state belongs in the small component, for example whether a menu is open.',
          'In the older meaning, stateless meant function: before React 16.8 (2019), a function could not have state.',
        ],
        commonMiss: 'All state goes to the top, just in case. From then on, each letter in one field renders the whole page.',
        resourceLabel: 'State that only copies a prop, and why it goes wrong (free)',
        resourcePath: '/react/trivia/react-derived-state-anti-pattern',
      },
      {
        id: 'ways-to-pass-data',
        title: 'Ways to pass data, from the shortest to the longest',
        statement:
          'Our example: a theatre page has a plan of the seats and a summary with the price. Both need the seats that the user chose. How do they get them?',
        whatThisMeasures: 'Whether you choose the smallest tool that does the job.',
        clarifyFirst: [
          'How far apart are the two components?',
          'How often does the value change?',
          'Should it survive a reload, or travel in a link?',
        ],
        strongAnswer: [
          'Down, with a prop: `<Seat number={12} taken={false} />`.',
          'Up, with a function: the parent passes `onChoose`, and `Seat` calls it with its number.',
          'These two are enough here. The plan and the summary stand side by side, and their closest common parent keeps the chosen seats.',
          'Past a component that does not need the value: the parent passes the finished element as `children`, with its props already in it.',
          'Far down, with a context. It suits a value that many parts read and that rarely changes, such as the language.',
          'A context has a price. All components that read it render again when its value changes. An object written in place, `value={{ seat, setSeat }}`, is new in each render of the provider.',
          'Everywhere, with a store such as Redux, when distant parts change the same data often. Each component reads only its own part.',
          'From page to page, with the address: `/plan?row=F&seat=12`. It survives a reload, and the user can send it to a friend.',
        ],
        commonMiss: 'A context or a store for two components that stand side by side.',
        resourceLabel: 'What a context costs, and how to lower that (free)',
        resourcePath: '/react/trivia/react-context-performance-issues',
      },
      {
        id: 'find-the-cause-then-stop-it',
        title: 'Find the cause of a render before you stop it',
        statement: 'Our example: in a chat, each letter that the user types renders the whole list of messages again. Make the typing smooth.',
        whatThisMeasures: 'Your order of work: first the cause, then `memo`.',
        clarifyFirst: [
          'Is it slow on a real phone, or did you see it in a tool?',
          'Is the React Compiler in use?',
          'Which parts need the text while the user types?',
        ],
        strongAnswer: [
          'Look first. The Profiler of the React DevTools has a setting that says why each component rendered.',
          'Here it says that the parent rendered. `draft` is state of `ChatPage`, and each letter renders `ChatPage` with all that is inside it.',
          'Move the state down. With `draft` inside its own `Composer`, the list does not render while you type, and you need no `memo`.',
          'If the state has to stay up, pass the list as `children`: `<ChatFrame><MessageList /></ChatFrame>`. The list is then made outside `ChatFrame` and stays the same element.',
          '`memo(MessageList)` comes third. It compares the props, and `onDelete={(id) => remove(id)}` breaks it: the function is new each time. This one stays the same: `useCallback((id) => setMessages((ms) => ms.filter((m) => m.id !== id)), [])`. The empty `[]` at the end is safe here, because `setMessages` never changes and `ms` always holds the newest messages. If the project builds with the React Compiler, it does both for you.',
          'Count before and after: three letters, three renders of the list (six in development with StrictMode), then none.',
          'If the list itself needs the text, for example to mark matches, give it `useDeferredValue(draft)` and keep the `memo`. The letter then appears first, and the list follows.',
          'Leave a fast render alone.',
        ],
        commonMiss: '`memo` around all components. One new object among the props, and the comparison was for nothing.',
        resourceLabel: 'What useMemo and useCallback cost, and when they help (free)',
        resourcePath: '/react/trivia/react-usememo-vs-usecallback',
      },
      {
        id: 'redux-or-express',
        title: 'Middleware: ask whether Redux or Express is meant',
        statement: 'Explain middleware with one that you have used, and write a small one.',
        whatThisMeasures: 'Whether you see one idea in two places, and can write it down.',
        clarifyFirst: [
          'Do you mean Redux, or a server such as Express?',
          'Shall I write one, or describe one from my project?',
          'Is it about the order of several, or about a single one?',
        ],
        strongAnswer: [
          'In both, a middleware stands between a sender and a handler. It can look, change, stop or pass on.',
          'In Redux it stands between `dispatch` and the reducer. This one drops a second `pay` action while the first is on its way: `const oneAtATime = (store) => (next) => (action) => { if (action.type === \'pay\' && store.getState().paying) return; return next(action); }`. The reducer sets `paying`, and clears it after a success and after a failure.',
          'A reducer must be pure, and a request cannot live there. With `redux-thunk` you dispatch a function that sends the request. `oneAtATime` does not stop that function: check `getState().paying` at its start.',
          'In Express it stands between the request and the route: `function signedIn(req, res, next) { if (!req.user) return res.status(401).end(); next(); }`.',
          'The order counts: `app.use(signedIn)` protects only the routes below it.',
          'An error handler in Express has four parameters, `(err, req, res, next)`. With three, Express takes it for a normal one. Up to Express 4, catch the errors of an `async` route yourself and call `next(err)`.',
          'End with your own example: what it did, and why it was not in each route.',
        ],
        commonMiss: 'No call of `next`. In Express the browser waits and waits. In Redux the action does not reach the reducer.',
        resourceLabel: 'Functions that return functions, the form of a Redux middleware (free)',
        resourcePath: '/javascript/trivia/js-higher-order-function',
      },
      {
        id: 'what-a-copy-must-not-share',
        title: 'A deep copy that shares no object with its original',
        statement: 'Write a function that copies objects and arrays inside each other, and say when you would use the built-in one.',
        whatThisMeasures: 'How well you understand references, and which values need a rule of their own.',
        clarifyFirst: [
          'Which values can come in: dates, maps, functions, instances of a class?',
          'Can an object point back to itself?',
          'May I use `structuredClone`, or shall I write it?',
        ],
        strongAnswer: [
          'Show the problem first. After `const b = { ...order }`, `b.address` is still the same object as `order.address`.',
          'Call it `copy(v, seen = new Map())`. Simple values go back as they are, and functions too, which stay shared: `if (v === null || typeof v !== \'object\') return v`. The test for `null` is needed, because `typeof null` is `\'object\'`.',
          '`seen` leads from each original to its copy. Look into it next. Without it, an object that points to itself (a circular reference) ends in a `RangeError`.',
          'Then make the new value: `const out = v instanceof Date ? new Date(v) : Array.isArray(v) ? [] : {}`. Save it with `seen.set(v, out)` before you fill it.',
          'For each key of `Object.keys(v)`, set `out[key] = copy(v[key], seen)`. Leave out the key `__proto__`, which parsed JSON can have: it would change the prototype of the copy.',
          'More values need a line of their own. A `Map`, a `Set`, a regular expression or an `Error` becomes `{}`, and an instance of a class loses its methods.',
          'Then name the built-in: `structuredClone(order)` handles dates, maps, sets and circular references. It throws for functions, and an instance of a class comes back as a plain object.',
        ],
        commonMiss: 'The test compares only the contents, which are equal even when the address is shared. Change `b.address.city` and look at `order`.',
        resourceLabel: 'Shallow and deep copies compared (free)',
        resourcePath: '/javascript/trivia/js-shallow-vs-deep-copy',
      },
      {
        id: 'what-may-wait',
        title: 'Lazy loading: what may wait, and what must not',
        statement:
          'Our example: a bank page has one large card picture at the top and forty small ones further down. A calculator for interest opens on a click. What may load late?',
        whatThisMeasures: 'Whether you can decide what may wait.',
        clarifyFirst: [
          'Do you mean the browser, or database rows that a library such as Hibernate loads late?',
          'What does a visitor see first, and on which device?',
          'Do we have numbers for this page?',
        ],
        strongAnswer: [
          'The forty pictures get `loading="lazy"`, with `width` and `height`. The browser fetches them when they come near the screen, and nothing jumps.',
          'The large picture loads at once. In JSX, give it `fetchPriority="high"`.',
          'The calculator gets a file of its own, with a default export: `const Calculator = lazy(() => import(\'./Calculator\'))`. Show it inside `<Suspense>`, with a short text for the wait.',
          'Write `lazy` outside the component. Inside, each render of the page makes a new one. The text for the wait comes back, and an input in the calculator loses the focus.',
          'After a release, the old file may be gone, and React does not repeat a failed import. Put an error boundary around it, with a button that reloads the page.',
          'Say what must not come late: the sign-in, a price, an error message.',
          'Say what you gain: the first view is there sooner. Largest Contentful Paint (LCP) measures that. The largest picture or text should appear within 2.5 seconds.',
        ],
        commonMiss: '`loading="lazy"` on all pictures. The large one at the top then comes later than before.',
        resourceLabel: 'How to split the code of a React app (free)',
        resourcePath: '/react/trivia/react-code-splitting-module-federation',
      },
      {
        id: 'which-tests-for-one-form',
        title: 'Which tests to write for one form',
        statement: 'Our example: on a form, a customer reports a lost card and reads when the new one will come. Which tests do you write?',
        whatThisMeasures: 'How you choose a test: by what can break, or by habit.',
        clarifyFirst: [
          'Which tests does the team have today?',
          'Do frontend engineers write the end-to-end tests too?',
          'Shall I tell you about my last project or about this form?',
        ],
        strongAnswer: [
          'Unit test: one function without a screen, `daysUntil(dueDate, today)`. Pass `today` in, or the test gives another result tomorrow.',
          'Integration test: render the form, fill it in, press the button, and read what the customer reads. Mock only the network.',
          'Second integration test: the request fails. The form says that it could not confirm the report, keeps the text and offers a second try. The first try may be saved already, so both carry the same id.',
          'Find elements by role and name: `getByRole(\'button\', { name: \'Report card\' })`. An icon button without a name makes this line fail, and a screen reader cannot name it either.',
          'End-to-end test: one run in a real browser, from the empty form to the confirmation. Keep these few: they are slow.',
          'If the API changes, a mocked network still returns the old response, and the test stays green. A contract test finds that, or one run against the real API.',
          'Tell them about one bug that a test of yours caught, and one that got through.',
        ],
        commonMiss: 'Tests that check whether `setState` was called. They break when you improve the code, and stay green when the page is wrong.',
        resourceLabel: 'Which test notices that an API has changed? (free)',
        resourcePath: '/javascript/trivia/js-mocked-api-vs-contract-test-vs-e2e',
      },
      {
        id: 'the-wrong-mails-first',
        title: 'Code review: the wrong mails first',
        statement:
          'Our example: a colleague lets the user switch between two mailboxes and asks for your review. `Inbox` gets a `userId` and starts with `const [mails, setMails] = useState([])`. Its effect calls `loadMails(userId).then(setMails)`, with an empty dependency list. It returns `mails.length && <MailList items={mails} />`. What do you write?',
        whatThisMeasures: 'Whether you find what harms the user first.',
        clarifyFirst: [
          'Does `userId` change while the inbox is on the page?',
          'What should an empty inbox show?',
          'Do tests and a linter run before a person looks?',
        ],
        strongAnswer: [
          'Before any comment, read what the change is for, run it, and read its tests.',
          'Comment in the order of damage: wrong data and access rights, then wrong display, names last. Say which comments block the merge: here, the three below.',
          'First comment: the effect reads `userId`, but its dependency list is empty. The linter rule `exhaustive-deps` finds that. After a switch, the page still shows the first mailbox. Write `[userId]`.',
          'That alone is not enough. The old mails stay until the new ones arrive, and for good if the request fails. Let the parent write `<Inbox key={userId} userId={userId} />`. Each mailbox then starts empty, and a late response of the old one changes nothing.',
          'Second comment: without mails, the page shows a lone 0, also while the first ones load. Begin with `useState(null)`: `null` means loading, `[]` means no mails. Show a text for each.',
          'Third comment: nothing handles a failed `loadMails`. Show an error message.',
          'Ask for one test for each of the three. Today it would fail.',
          'If the author disagrees, explain your reason again or suggest a short call.',
        ],
        commonMiss: 'Comments in the order of the lines: three remarks on names, then the one on the wrong mails.',
        resourceLabel: 'When an old response arrives last (free)',
        resourcePath: '/javascript/trivia/js-async-race-conditions',
      },
      {
        id: 'a-like-that-fails',
        title: 'Like button: what to do when the request fails',
        statement: 'Our example: build a like button with a count. Then let the request fail, and show the right number again.',
        whatThisMeasures: 'Whether two things on the screen can contradict each other in your code.',
        clarifyFirst: [
          'Can the user take the like back?',
          'Is there a server, or only the page?',
          'Does the number from the server include my own like?',
        ],
        strongAnswer: [
          'One value in state is enough, `liked`. Compute the number from it: `others + (liked ? 1 : 0)`. With a second state for the count, the two can drift apart.',
          'If the server counts the user\'s own like, `others` is `likes - (likedByMe ? 1 : 0)`. Without this step the button shows one too many.',
          'Use a real `<button>` with `aria-pressed={liked}` and a text such as Like. A heart alone tells a screen reader nothing.',
          'Change the screen at once, then send the request (an optimistic update). If it fails, set `liked` back and tell the user.',
          'React has `useOptimistic` for this, inside `startTransition`. When the transition ends, its value goes back, after a success too. Set the real `liked` before that, as soon as the server says yes.',
          'Send the state that you want, `{ liked: true }`, and no toggle. Then the request may arrive twice, and the result is still right.',
          'Decide what a fast second click does. Either the button waits, or you send the latest state after the first response.',
          'Test three cases: like, take it back, and a failed request that returns to the old number.',
        ],
        commonMiss: '`setCount(count + 1)` on each click. The second click then adds a like where it should take one back.',
        resourceLabel: 'What came with React 19, useOptimistic among it (free)',
        resourcePath: '/react/trivia/react-19-whats-new',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day American Express frontend interview preparation plan',
    intro:
      'If you have only three days, take days 1, 2 and 7. Add one number task from day 3 to day 2, and the short answers on JWT, storage and REST to day 7. With a full week, use day 6 for Java if it counts for your job.',
    days: [
      {
        day: 'Day 1',
        focus:
          'Build a team list and test it: show its loading, empty, error and ready states. The exercise asks for no test. Write one yourself, for the failed request.',
        artifact: 'A component with four states and one test that passes.',
        practice: [
          { label: 'Team list with its loading, empty and error states', path: '/react/coding/react-fetch-list-states' },
          { label: 'What a test with a mocked API can prove, and what it cannot', path: '/javascript/trivia/js-mocked-api-vs-contract-test-vs-e2e' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'A carousel and six answers: build the carousel with its buttons first and add the timer after that. Then give six React answers aloud, one minute each: lifecycle, function or class, hooks, the two effects, virtual DOM, newest version.',
        artifact: 'A carousel that pauses, and six answers without notes.',
        practice: [
          { label: 'Looping image carousel', path: '/react/coding/react-looping-image-carousel' },
          { label: 'The lifecycle of a React component', path: '/react/trivia/react-component-lifecycle' },
          { label: 'Reconciliation and how React compares two trees', path: '/react/trivia/react-diffing-algorithm' },
          { label: 'What came with React 19', path: '/react/trivia/react-19-whats-new' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Algorithms, then a feature with an API: solve two number tasks in one hour, and write down the unusual inputs before the code. Then build the task list. For a full-stack job, write a small API behind it as well.',
        artifact: 'Two solutions, each with its cost, and a page that adds an item.',
        practice: [
          { label: 'Combinations with a target sum', path: '/javascript/coding/js-combination-targets' },
          { label: 'Three numbers with the sum zero', path: '/javascript/coding/js-three-sum' },
          { label: 'Live task list over a mock API', path: '/react/coding/react-live-task-list' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'Extra renders and deep copies: find the reason for a double render and remove it. Then write a deep copy by hand, and explain the states of a promise.',
        artifact: 'A repaired component with a note on its cause, and a copy function that can handle a circular reference.',
        practice: [
          { label: 'Find out why a component renders twice', path: '/react/coding/react-debug-double-render' },
          { label: 'Write a deep copy', path: '/javascript/coding/js-deep-clone' },
          { label: 'Promises and async/await', path: '/javascript/trivia/js-promises-async-await' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'Sign-in and open tabs: build the log-out that reaches all tabs. Then draw how your own project signs a user in, where it keeps the cookie or the token, and which HTTP methods it uses.',
        artifact: 'A log-out that works in two windows, and one drawing of your project.',
        practice: [
          { label: 'Log out in all tabs of a React app', path: '/react/coding/react-logout-all-tabs' },
          { label: 'A token or a session cookie', path: '/javascript/trivia/js-jwt-vs-session-cookies' },
          { label: 'Cookies, sessionStorage and localStorage compared', path: '/javascript/trivia/js-cookie-sessionstorage-localstorage' },
          { label: 'What a REST API is, method by method', path: '/javascript/trivia/http-rest-api' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'Scenarios in four steps: answer three of them in two minutes each. Take the old app, the way back to the app after paying, and the application page for a credit card. Record one answer and check that each choice in it has a reason.',
        artifact: 'Three answers, four lines each.',
        practice: [
          { label: 'How to take over an old web app', path: '/javascript/trivia/web-take-over-legacy-app' },
          { label: 'A checkout that survives a lost response', path: '/system-design/resilient-checkout-payment-flow' },
          { label: 'The application page for a credit card', path: '/system-design/credit-card-application-page' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'Why Amex, and day 1 again: say in one minute why you want to join, and explain your project in two. Then answer the six questions of the drill. At the end, start from an empty file and build the team list once more, with its test.',
        artifact: 'Your reasons in one minute, your stories, and a second build that took less time.',
        practice: [
          { label: 'How to tell a story as situation, task, action and result', path: '/guides/behavioral/stories' },
          { label: 'Team list with its states, second run', path: '/react/coding/react-fetch-list-states' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common American Express frontend interview preparation questions',
    items: [
      {
        question: 'Are there algorithm tasks in the interview?',
        answer:
          'In some interviews. Two candidates with React questions had one algorithm task each, in February and March 2025. In April 2024, a New York candidate had two, and then an API to build. A candidate in Gurgaon had only a small Java task with two lists, in March 2023. In interviews for Java jobs, four of five candidates had one or two algorithm tasks.',
      },
      {
        question: 'May I use AI in an American Express interview?',
        answer:
          'Not in an interview, unless the interviewer allows it, says the company\'s page about AI. In a coding test you must not hand in solutions that AI wrote. AI may improve work that you understand and could write and explain without it. Breaking these rules can end your application. You may practise with AI beforehand. For some jobs a test looks at how well you work with AI. Ask whether yours has one.',
      },
      {
        question: 'May I use a translator or take notes with a device?',
        answer:
          'Not to help you with your answers. The same page says: "It\'s not acceptable to use digital devices to take photos, videos, notes, or translate information to manipulate your interview answers." It names smart glasses, headphones and hidden earpieces. AI that supports a medical need is allowed. If you need notes or a translation for another reason, ask your recruiter before the interview.',
      },
      {
        question: 'Is there an online coding test for engineers with experience?',
        answer:
          'Probably not, but ask your recruiter. No engineer with experience has reported a test since 2022. Four other reviews name one. Three of them are from 2019 to 2021. The fourth has no date and says that a front-end process in New York began with a test.',
      },
      {
        question: 'How long does the process take, and when do I hear back?',
        answer:
          'Between one and six weeks in the three accounts that give a length. The decision came right after the last interview, two days later, or a week later. One engineer was still waiting in May 2026, after four interviews with good feedback. Ask for a date before you leave.',
      },
      {
        question: 'What do Engineer I, II and III mean at American Express?',
        answer:
          'The order is not the same everywhere. A candidate from India wrote in 2024 that Engineer I is the highest level there. In the job ads of 2026, level I looks like the first step. Ask your recruiter: "How many years of experience does this level expect, and which level comes next?"',
      },
      {
        question: 'Is American Express the same company as Amex GBT?',
        answer:
          'No. American Express Global Business Travel, or Amex GBT, is another company. Review sites show its interviews beside those of American Express, so check the full name. This page has none of them.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'Load a table from an API and sort it',
        description: 'Close to question 1: show the wait, a failure and an empty list. No account asks for the sorting.',
        path: '/react/coding/react-sortable-api-table',
      },
      {
        label: 'What does it print? Logs, promises and a timer',
        description: 'For the code in the chat. The candidate does not show that code, and this one is ours.',
        path: '/javascript/trivia/js-event-loop-nested-microtask-output',
      },
      {
        label: 'Where memory leaks come from',
        description: 'A topic of the interview in March 2025, named without a question.',
        path: '/javascript/trivia/js-memory-leaks-common-sources',
      },
      {
        label: 'Why an effect runs twice in development',
        description: 'You will see it in your first build with StrictMode. Be able to explain it.',
        path: '/react/trivia/react-strictmode-double-invoke-effects',
      },
      {
        label: 'Where a single-page app keeps its tokens',
        description: 'It joins two reported questions, the one on JWT and the one on browser storage.',
        path: '/javascript/trivia/js-spa-oauth-token-storage',
      },
      {
        label: 'HTTP status codes for the frontend',
        description: 'What to show for a 401, a 404 or a 500.',
        path: '/javascript/trivia/http-status-codes',
      },
      {
        label: 'The iframe tag and its attributes',
        description: 'A topic of an account from October 2025. Read it if you have never used one.',
        path: '/html/trivia/html-iframe-tag',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We used {reports} public accounts of interviews at American Express, from 2019 to 2026: posts in forums, interview reviews and one blog article. Four of them gave us most of the {#questions} questions. Many give only a topic, such as hooks, callbacks or closures. There the question is our wording. Where an account describes one technical interview, we count it as the first.',
      'In December 2026 we also read the official pages linked above. The question list shows years and leaves out the sources. Accounts without a date, Java questions, the algorithm tasks of Java jobs, and puzzles are not in it.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full American Express practice set',
    copy:
      'Premium opens every locked question with its answer guide. It also opens the tasks behind them, such as the carousel, the task list over an API and the four pull requests to review.',
    buttonLabel: 'Unlock the full American Express practice set',
    src: 'company_preview_american_express',
  },
  about: [
    'American Express frontend interview preparation',
    'React questions in an American Express interview',
    'Java and React in one interview',
    'Loading data from an API in React, with tests',
  ],
  indexAnchorLabel: 'American Express frontend interview questions',
};
