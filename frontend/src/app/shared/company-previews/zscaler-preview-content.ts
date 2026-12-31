import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Zscaler frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and the
 * prompts here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the questions were
 * collected. The research record is docs/references/company-questions/zscaler.md. Open sections (decoders, lens titles, FAQ, free
 * practice, plan focus up to its colon) name a locked row by its topic only and never link its Premium task. Nothing here is a
 * leaked, confirmed or official Zscaler question, and no company text is quoted.
 *
 * Each fact is told once. "More and more detail" in two accounts from 2023, and the 15 minutes on prototypes: hero. The limits: one
 * sentence in the hero caveat, all numbers in sourceBoundary. That most accounts name only a topic: caveat of the process. "Are you
 * sure?": first decoder. Short answers to the open theory rows: in the row itself. A closure is defined in its row; the decoder asks
 * the next five questions. Cognitive ability: third process table. AI, notes and homework rules, TypeScript and tests, the open jobs
 * with their date: FAQ. All behavioural questions stand in the process entry; the guide has no drill. An answer guide whose task is
 * made up by us starts its statement with "Our example:". Code stands between two lines of three backticks; every block was run.
 */
export const ZSCALER_PREVIEW_TITLE = 'Zscaler Frontend Interview Questions: {#questions} Reported + Guide';
export const ZSCALER_PREVIEW_H1 = 'Zscaler Frontend Interview Questions';
export const ZSCALER_PREVIEW_DESCRIPTION =
  'Zscaler frontend interview guide: a Promise by hand, 15 minutes on prototypes, a hook to finish, and {#questions} reported questions.';
export const ZSCALER_PREVIEW_CANONICAL_PATH = '/companies/zscaler/preview';
export const ZSCALER_PREVIEW_TRUST_NOTE =
  'People who had an interview at Zscaler reported these questions. The wording is ours, and so are the answer guides. This page has no connection with Zscaler, and the company has not confirmed anything on it.';

export const ZSCALER_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'zscaler',
  label: 'Zscaler',
  title: ZSCALER_PREVIEW_TITLE,
  h1: ZSCALER_PREVIEW_H1,
  description: ZSCALER_PREVIEW_DESCRIPTION,
  canonicalPath: ZSCALER_PREVIEW_CANONICAL_PATH,
  trustNote: ZSCALER_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Zscaler frontend prep guide',
    subtitle:
      'In two accounts from 2023, the interviewer stayed on one topic and asked for more and more detail. An interviewer in Bengaluru spent about 15 minutes on prototypes. So learn a short answer for each topic in the list below. Then take your three best topics, and prepare answers to the questions that could follow. Tonight, write a small Promise by hand, and say aloud why each line is there. Only three days left? Take one for these topics, one for hooks and effects, and one for a small build.',
    caveat:
      'The newest frontend account is from June 2025. For 15 of the {#questions} questions, we could read only extracts, and 13 of these come from two people.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2018–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'With experience, take days 1, 3 and 5. Add the six questions on prototypes from day 2, questions 22 to 25 on CSS, and one easy algorithm from day 6.',
      'For a campus or a first job, take days 1, 2 and 4. In the evenings, do the early-career questions and the algorithms of day 6.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much we could read, and where people interviewed',
    paragraphs: [
      'We used {reports} public accounts, and thirteen of them gave us the questions. For eleven of the {#questions} questions, we read at least one account in full, all from 2023. For the other 15 we had only extracts, so details can be missing there. Two people are behind 13 of these 15. One account was published in January 2025, and its interviews may be older.',
      'One of the thirteen holds the reviews of two people, so 14 people are behind the questions. Six interviewed in India, four in the United States and two in Tel Aviv, and two do not name a place. The four from the United States are from 2018, 2020 and 2024 (an intern test).',
    ],
  },
  roundSpotlights: [
    {
      id: 'the-follow-up-questions',
      kicker: 'Round decoder',
      title: 'Follow-up questions: "Are you sure?", and six on prototypes',
      lede: [
        'In 2023, a React developer in Bengaluru had two right answers. The interviewer sounded doubtful, so the developer changed both. Then the interviewer asked for a second look, and in the end both answers were right. The developer got the offer.',
        'So doubt in the voice of the interviewer does not mean that you are wrong. From here to the 7-day plan, all questions and examples are our own.',
      ],
      facts: [
        {
          label: 'When you hear "Are you sure?"',
          value:
            'Do not change your answer yet. First, name the line of code that decides. Run the smallest case, in the editor or aloud. Then say "yes, because" or "no, I missed this".',
        },
        {
          label: 'Our example',
          value:
            'You say that `[10, 9, 1].sort()` gives `[1, 10, 9]`. "Are you sure? Not 1, 9, 10?" Your answer: "Yes. Without a function, `sort` compares the numbers as strings, and the string 10 comes before the string 9."',
        },
        { label: 'Prototypes 1', value: '"What is a prototype?" The object in which JavaScript looks next, when the first object does not have the property.' },
        { label: 'Prototypes 2', value: '"How does JavaScript find `train.ring()`?" It looks in `train`, then in its prototype, then in the next one. It stops when it finds `ring`. If the next prototype is `null`, the result is `undefined`, and the call throws a TypeError.' },
        { label: 'Prototypes 3', value: '"Who sets this link?" `new Train()` does: the new object gets `Train.prototype` as its prototype. `Object.create(parent)` sets the link directly.' },
        { label: 'Prototypes 4', value: '"How can you see it?" `Object.getPrototypeOf(train)` returns the prototype. `train instanceof Train` looks through the whole chain.' },
        {
          label: 'Prototypes 5',
          value:
            '"Does `class` change this?" No. Methods are still on `Train.prototype`. `extends` makes two links, one between the prototypes and one between the classes. But a field with an arrow function is on each object.',
        },
        {
          label: 'Prototypes 6',
          value:
            '"What is `this` in a method from the parent?" In `train.ring()`, it is `train`. The call decides, not the place of the method. After `const r = train.ring;`, the method of a class gets `undefined` as `this` when you call `r()`.',
        },
      ],
      practiceLink: { label: 'Practise: write instanceof yourself and walk up the chain (free)', path: '/javascript/coding/js-implement-instanceof' },
      processLink: { label: 'See the JavaScript and React questions in the reported process', fragment: 'zscaler-interview-process-1-stage-javascript-and-react-questions' },
    },
    {
      id: 'closures-and-one-effect',
      kicker: 'Round decoder',
      title: 'Five follow-up questions on closures, and five on one effect',
      lede: ['Cover the answer, say your own first, and then compare.'],
      facts: [
        {
          label: 'Our example for closures',
          value: '`const opens = (code) => (tried) => tried === code;` and then `const door = opens(4711);`. Now `door(4711)` is true.',
        },
        { label: 'Closures 1', value: '"`opens` has finished. Why does the number 4711 still exist?" Because `door` can still use it. So a listener that you forget to remove keeps everything alive that it uses.' },
        { label: 'Closures 2', value: '"Do two doors share one number?" No, each call of `opens` makes a new variable. After `const shed = opens(1234);`, `shed(4711)` is false.' },
        { label: 'Closures 3', value: '"Does it keep a copy of the value?" No, it keeps the variable. Take `let fee = 2; const total = (n) => n * fee; fee = 3;`. Now `total(10)` gives 30, not 20.' },
        { label: 'Closures 4', value: '"Where have you used one?" Name code of your own. Debounce is a good case: each debounced function keeps its own timer.' },
        { label: 'Closures 5', value: '"Where does this go wrong in React?" A function from an old render sees the old state, as in the next example.' },
        {
          label: 'Our example for an effect',
          value:
          'The state `seconds` begins at 0.\n```\n' +
            'useEffect(() => {\n' +
            '  const id = setInterval(\n' +
            '    () => setSeconds(seconds + 1),\n' +
            '    1000,\n' +
            '  );\n' +
            '  return () => clearInterval(id);\n' +
            '}, []);\n```',
        },
        { label: 'Effect 1', value: '"What does the page show after five seconds?" It shows 1. The effect ran once, so its function sees the `seconds` of the first render: 0 + 1 is 1 each time.' },
        { label: 'Effect 2', value: '"What if you put `seconds` into the dependency list?" The number is right then. But each change clears the timer and starts a new one.' },
        { label: 'Effect 3', value: '"Can you avoid that?" Yes: `setSeconds((old) => old + 1)`. The effect does not read `seconds` any more, so the empty list is right.' },
        { label: 'Effect 4', value: '"When does the cleanup run?" Before the effect runs again, and when the component goes away.' },
        { label: 'Effect 5', value: '"Do you need an effect here at all?" Yes, because a timer lives outside React. A value that you can work out from the state needs none.' },
      ],
      practiceLink: { label: 'Practise: why a callback sees an old state (free)', path: '/react/trivia/react-stale-state-closures' },
      processLink: { label: 'See the JavaScript questions in the process', fragment: 'zscaler-interview-process-1-stage-javascript-and-react-questions' },
    },
    {
      id: 'what-does-this-code-print',
      kicker: 'Round decoder',
      title: '"What does this code print?" Four short pieces',
      lede: ['One React developer had many questions of this kind in 2023. Write down your answer before you read on.'],
      facts: [
        {
          label: 'The order',
          value:
          '```\n' +
            'setTimeout(() => console.log(\'bus\'));\n' +
            'Promise.resolve()\n' +
            '  .then(() => console.log(\'tram\'))\n' +
            '  .then(() => console.log(\'boat\'));\n' +
            'console.log(\'walk\');\n```\nIt prints walk, tram, boat, bus. The timer waits until no callback of a Promise is left.',
        },
        {
          label: 'The loop',
          value:
          '```\n' +
            'var jobs = [];\n' +
            'for (var i = 1; i <= 3; i++) jobs.push(() => i);\n' +
            'console.log(jobs.map((job) => job()));\n```\nIt prints `[4, 4, 4]`. There is only one `i`, and it is 4 at the end. With `let`, each round has its own: `[1, 2, 3]`.',
        },
        {
          label: 'The copy',
          value:
          '```\n' +
            'const plan = { day: 1, team: [\'Ana\'] };\n' +
            'const next = { ...plan };\n' +
            'next.day = 2;\n' +
            'next.team.push(\'Ben\');\n' +
            'console.log(plan.day, plan.team.length);\n```\nIt prints 1 and 2. The spread syntax `...plan` copies only the first level, so both plans share one `team`.',
        },
        {
          label: 'The state',
          value:
          'A component has `count` 0, and a click runs this:\n```\n' +
            'setCount(count + 1);\n' +
            'setCount(count + 1);\n' +
            'console.log(count);\n```\nThe console shows 0, and the page shows 1. During one render, `count` does not change.',
        },
      ],
      practiceLink: { label: 'Practise: what does map with parseInt return? (free)', path: '/javascript/trivia/js-map-parseint-callback-arity-output' },
      processLink: { label: 'See this part in the reported process', fragment: 'zscaler-interview-process-1-stage-javascript-and-react-questions' },
    },
    {
      id: 'code-that-is-already-there',
      kicker: 'Round decoder',
      title: 'Code that is already there: a plan for 20 minutes',
      lede: [
        'Four candidates did not start with an empty file. They changed React code, finished a hook, or made a page or component fit a small screen. Three of them applied for a campus or internship job.',
        'One of these interviews had only 30 minutes, with a talk about a project first. If you have more time, double each step.',
      ],
      facts: [
        { label: 'Read (4 minutes)', value: 'Begin with the component that you see on the page, and follow its data back to the place where it is stored. Say one sentence about each part.' },
        { label: 'Ask (2 minutes)', value: 'Repeat the change with a small example. Then ask what must stay as it is.' },
        { label: 'Change (8 minutes)', value: 'Make the smallest change that works, and run the code after each step. Do not rename or tidy up.' },
        { label: 'Check (4 minutes)', value: 'Try the parts of the page that you did not touch, but that use the same data.' },
        { label: 'Talk (2 minutes)', value: 'Say what you left alone, and which test you would add.' },
        { label: 'When you do not understand a line', value: 'Say so: "I do not know when this runs. I will log it once."' },
        {
          label: 'When the page is too wide for a phone',
          value:
            'First look for `<meta name="viewport" content="width=device-width, initial-scale=1">`. Without it, a phone uses a width of 980px, and your media queries for phones do nothing. Then find the element that sticks out, in the phone mode of the browser tools. Our example: `.card { width: 480px; }` becomes `max-width: 480px;`.',
        },
      ],
      practiceLink: { label: 'Practise: five empty functions in a given React app (free)', path: '/react/coding/react-finish-the-piano-guide' },
      processLink: { label: 'See the coding interview in the reported process', fragment: 'zscaler-interview-process-1-stage-coding-interview' },
    },
    {
      id: 'cognitive-ability-and-values',
      kicker: 'Round decoder',
      title: 'Cognitive ability and values: what to ask your recruiter',
      lede: ['No frontend account has an interview called "general cognitive ability". Two other candidates met something like it. One of them was asked about past projects and about imaginary situations.'],
      facts: [
        { label: 'Ask your recruiter', value: '"Will there be an interview on cognitive ability, or one on values? Who leads it, and do I write code in it? Which coding tool do you use?"' },
        { label: 'Prepare two stories', value: 'Two of the company values are easy to prepare: Ownership and Customer Obsession. Have one story for each.' },
        { label: 'When you have no experience with something', value: 'Say so, and add what you would try first. In 2026, a senior engineer admitted this twice. They still got an offer, one level lower.' },
      ],
      practiceLink: { label: 'Situation, task, action, result: how to tell a story (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See what two senior candidates met', fragment: 'zscaler-interview-process-3-stage-interviews-on-cognitive-ability-or-values' },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your job',
    intro: "Our advice, not Zscaler's.",
    items: [
      {
        title: 'Frontend and React developers with experience',
        description:
          'In 2023, a senior candidate was rejected for their skills, although they thought that every answer was right. So ask after an answer: "Is that enough, or shall I go deeper?"',
        practiceFocus: 'Days 1 to 5 of the plan, then the plan for an app on day 6. For a senior job, explain that plan aloud, and let somebody ask you questions about it.',
      },
      {
        title: 'Frontend manager',
        description:
          'Repeat the theory, even if you write little code now: in Bengaluru in 2024, two staff engineers began with it. Zscaler also has a separate list of principles for managers. Prepare a story about a hire, and one about somebody who grew in your team.',
        practiceFocus: 'Day 3, questions 11 to 13 and 22 to 25, then day 7.',
      },
      {
        title: 'Campus, internship and first job',
        description:
          'For the online test, learn HTML, CSS and the DOM. Both selected campus candidates from 2023 first talked about an internship or a project. Explain yours in five minutes, with one thing that went wrong.',
        practiceFocus: 'Days 1 to 4, the algorithms of day 6, and the questions under "Early-career loops".',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'The first question and each locked one has a guide. It gives you a task, questions to ask, the steps of a good answer, and one case that breaks a common solution. "Our example" means that we made up the task, the names and the data.',
    itemListName: 'Zscaler frontend interview answer guides',
    items: [
      {
        id: 'a-small-promise',
        title: 'A small Promise',
        statement:
          'Our example: an airport page asks for a gate, and the answer comes after a second. The sign and the phone both wait for it. Write a class `Later`, so that `new Later((ok) => …).then(show)` works and `then` can be chained.',
        whatThisMeasures: 'What a Promise stores, and why each line is there.',
        clarifyFirst: [
          'Do you want errors and `catch` too, or first only the good case?',
          'Should `then` wait when my callback returns a Promise?',
        ],
        strongAnswer: [
          'Write the good case first. It has no errors yet:\n```\n' +
            'class Later {\n' +
            '  waiting = [];\n' +
            '  done = false;\n' +
            '\n' +
            '  constructor(run) {\n' +
            '    let locked = false;\n' +
            '    const settle = (value) => {\n' +
            '      if (typeof value?.then === \'function\') {\n' +
            '        value.then(settle);\n' +
            '        return;\n' +
            '      }\n' +
            '      this.value = value;\n' +
            '      this.done = true;\n' +
            '      this.waiting.forEach((call) => queueMicrotask(call));\n' +
            '    };\n' +
            '    run((value) => {\n' +
            '      if (locked) return;\n' +
            '      locked = true;\n' +
            '      settle(value);\n' +
            '    });\n' +
            '  }\n' +
            '\n' +
            '  then(fn) {\n' +
            '    return new Later((next) => {\n' +
            '      const call = () => next(fn(this.value));\n' +
            '      if (this.done) queueMicrotask(call);\n' +
            '      else this.waiting.push(call);\n' +
            '    });\n' +
            '  }\n' +
            '}\n```',
          '`settle` first looks for a `then` on the value. So a callback may return a Promise, and the next step waits for it.',
          '`locked` lets only the first call count. A check of `done` comes too late: it is still false while an inner Promise is waiting.',
          '"Why `queueMicrotask`?" Without it, a callback would sometimes run before the next line of code and sometimes after it.',
          '"Why arrow functions?" `settle` is passed around, and an arrow keeps its `this`.',
          '"What about errors?" Then write the whole class. The lock and a `try` move into `start`, so each inner Promise gets its own:\n```\n' +
            'class Later {\n' +
            '  waiting = [];\n' +
            '  done = false;\n' +
            '  failed = false;\n' +
            '\n' +
            '  constructor(run) {\n' +
            '    this.start(run);\n' +
            '  }\n' +
            '\n' +
            '  start(run) {\n' +
            '    let locked = false;\n' +
            '    const once = (fn) => (x) => {\n' +
            '      if (locked) return;\n' +
            '      locked = true;\n' +
            '      fn(x);\n' +
            '    };\n' +
            '    const fail = once((error) => this.end(error, true));\n' +
            '    const ok = once((value) => {\n' +
            '      if (typeof value?.then !== \'function\') {\n' +
            '        this.end(value, false);\n' +
            '      } else this.start((yes, no) => value.then(yes, no));\n' +
            '    });\n' +
            '    try { run(ok, fail); }\n' +
            '    catch (error) { fail(error); }\n' +
            '  }\n' +
            '\n' +
            '  end(value, failed) {\n' +
            '    this.value = value;\n' +
            '    this.failed = failed;\n' +
            '    this.done = true;\n' +
            '    this.waiting.forEach((call) => queueMicrotask(call));\n' +
            '  }\n' +
            '\n' +
            '  then(fn, onFail) {\n' +
            '    return new Later((next, fail) => {\n' +
            '      const call = () => {\n' +
            '        const use = this.failed ? onFail : fn;\n' +
            '        const pass = this.failed ? fail : next;\n' +
            '        if (!use) return pass(this.value);\n' +
            '        try { next(use(this.value)); }\n' +
            '        catch (error) { fail(error); }\n' +
            '      };\n' +
            '      if (this.done) queueMicrotask(call);\n' +
            '      else this.waiting.push(call);\n' +
            '    });\n' +
            '  }\n' +
            '}\n' +
            '```\nWithout a callback, the value or the error goes on. So `catch(f)` is only `then(undefined, f)`.',
        ],
        commonMiss:
          'One variable in place of the list `waiting`: `this.callback = fn`. The sign calls `then`, then the phone calls `then` on the same Promise. The second call replaces the first, so only the phone shows the gate.',
        resourceLabel: 'In which order the callbacks run (free)',
        resourcePath: '/javascript/trivia/js-event-loop-nested-microtask-output',
      },
      {
        id: 'one-timer-two-rules',
        title: 'Debounce and throttle',
        statement:
          'Our example: a map sends its position while the user drags it. The calls come at 0, 100, 200 and 300 ms, and the pause is 250 ms. Write both functions, and say which calls get through.',
        whatThisMeasures: 'When each function calls, and with which values.',
        clarifyFirst: [
          'Should throttle also send the last call, after the pause?',
          'Should debounce call at the start or at the end?',
        ],
        strongAnswer: [
          'Debounce starts its timer again on each call:\n```\n' +
            'function debounce(fn, ms) {\n' +
            '  let timer;\n' +
            '  return function (...args) {\n' +
            '    clearTimeout(timer);\n' +
            '    timer = setTimeout(() => fn.apply(this, args), ms);\n' +
            '  };\n' +
            '}\n```',
          'Its result: one call at 550 ms, with the position from 300 ms.',
          'Throttle also needs the time of the last real call:\n```\n' +
            'function throttle(fn, ms) {\n' +
            '  let last = -Infinity;\n' +
            '  let timer;\n' +
            '  return function (...args) {\n' +
            '    const run = () => {\n' +
            '      last = performance.now();\n' +
            '      fn.apply(this, args);\n' +
            '    };\n' +
            '    const left = last + ms - performance.now();\n' +
            '    clearTimeout(timer);\n' +
            '    if (left <= 0) run();\n' +
            '    else timer = setTimeout(run, left);\n' +
            '  };\n' +
            '}\n```',
          'Its result: calls at 0, 250 and 500 ms, with the positions from 0, 200 and 300 ms.',
          'In React, keep one debounced function for all renders, and let it call the newest `send`. Without the ref, it keeps the props of the first render:\n```\n' +
            'const newest = useRef(send);\n' +
            'useLayoutEffect(() => {\n' +
            '  newest.current = send;\n' +
            '});\n' +
            'const [save] = useState(() =>\n' +
            '  debounce((text) => newest.current(text), 300),\n' +
            ');\n```',
          'Add `cancel`, which clears the timer, for the cleanup of an effect.',
        ],
        commonMiss:
          'A throttle that forgets every call during the pause: `if (timer) return;`. The user drags for only 200 ms and lets go. The calls at 100 and 200 ms are lost, so the map keeps the position from 0 ms.',
        resourceLabel: 'Which of the two fits a search field (free)',
        resourcePath: '/javascript/trivia/debounce-vs-throttle-search-input',
      },
      {
        id: 'who-listens-and-who-sends',
        title: 'A hook for components that are far apart',
        statement:
          'Our example: a kitchen app. The oven sends `done` with the name of a dish, and a bell somewhere else on the page counts the dishes. Write `hear(name, fn)` and `send(name, data)`, and a hook `useHear(name, fn)` for the bell.',
        whatThisMeasures: 'Cleaning up a listener, and reading the newest state inside it.',
        clarifyFirst: [
          'Must a component that comes later still get the last event?',
          'What should happen when one listener throws an error?',
        ],
        strongAnswer: [
          'Begin with the simple version:\n```\n' +
            'const listeners = new Map();\n' +
            '\n' +
            'function hear(name, fn) {\n' +
            '  if (!listeners.has(name)) listeners.set(name, new Set());\n' +
            '  const entry = { fn };\n' +
            '  listeners.get(name).add(entry);\n' +
            '  return () => listeners.get(name).delete(entry);\n' +
            '}\n' +
            '\n' +
            'function send(name, data) {\n' +
            '  for (const { fn } of listeners.get(name) ?? []) fn(data);\n' +
            '}\n' +
            '\n' +
            'function useHear(name, fn) {\n' +
            '  useEffect(() => hear(name, fn));\n' +
            '}\n```',
          '`hear` returns its own cleanup. It stores a new `entry` for each call, because a Set keeps the same function only once. With the bare function, the first cleanup would remove both listeners.',
          'One danger: a listener that leaves and joins again during `send` makes the loop endless. So go over a copy: `[...(listeners.get(name) ?? [])]`.',
          'One listener that throws stops all the others. Put `try` around `fn(data)`, and give the error to `reportError`.',
          'This `useHear` leaves and joins again after each render. With a ref, it joins once:\n```\n' +
            'function useHear(name, fn) {\n' +
            '  const newest = useRef(fn);\n' +
            '  useLayoutEffect(() => {\n' +
            '    newest.current = fn;\n' +
            '  });\n' +
            '  useEffect(\n' +
            '    () => hear(name, (data) => newest.current(data)),\n' +
            '    [name],\n' +
            '  );\n' +
            '}\n```\nSince React 19.2, `useEffectEvent` can do this too.',
          'Ask whether an event is right at all. If nobody listens yet, it is lost. A number that must be right at any time is state: put it in the parent, in context or in a store.',
        ],
        commonMiss:
          'The effect passes `fn` directly to `hear`, and its dependency list is `[name]`. The Set then keeps the first function, and its `setCount(count + 1)` always gives 1. Take the ref. For three dishes at once, use `setCount((n) => n + 1)`.',
        resourceLabel: 'Write a hook that subscribes and cleans up (free)',
        resourcePath: '/react/trivia/react-custom-hooks',
      },
      {
        id: 'time-from-the-clock',
        title: 'A timer in React: take the time from the clock',
        statement:
          'Our example: a page for people who practise a speech. One button starts the time and pauses it. The page shows seconds with one decimal. The time must also be right after the browser tab was in the background.',
        whatThisMeasures: 'Cleaning up a timer, and choosing state that cannot go wrong.',
        clarifyFirst: ['Does it count up or down, and is there a reset?', 'Can the laptop sleep during the speech?'],
        strongAnswer: [
          'Keep three values in milliseconds, and show `(time / 1000).toFixed(1)`:\n```\n' +
            'const [saved, setSaved] = useState(0);\n' +
            'const [startedAt, setStartedAt] = useState(null);\n' +
            'const [now, setNow] = useState(0);\n' +
            'const time =\n' +
            '  startedAt === null ? saved : saved + now - startedAt;\n' +
            '\n' +
            'useEffect(() => {\n' +
            '  if (startedAt === null) return;\n' +
            '  const id = setInterval(() => {\n' +
            '    setNow(performance.now());\n' +
            '  }, 100);\n' +
            '  return () => clearInterval(id);\n' +
            '}, [startedAt]);\n' +
            '\n' +
            'function start() {\n' +
            '  const t = performance.now();\n' +
            '  setStartedAt(t);\n' +
            '  setNow(t);\n' +
            '}\n' +
            '\n' +
            'function pause() {\n' +
            '  setSaved(saved + performance.now() - startedAt);\n' +
            '  setStartedAt(null);\n' +
            '}\n```',
          'During a pause, `saved` holds the time so far, `startedAt` is `null`, and no timer runs. Reset sets `saved` to 0 as well.',
          'Why not count the ticks? A browser slows down timers in a hidden tab, so a counted time falls behind.',
          '"Which clock?" Take `performance.now()`, because `Date.now()` jumps when somebody sets the clock of the computer. But if the laptop may sleep during the speech, take `Date.now()`: the other one can stand still then.',
        ],
        commonMiss:
          'A `start` that sets only `startedAt`. Then `now` still has its old value until the first tick. At the first start, the page shows a negative time. At a later one, the time jumps back by the length of the pause.',
        resourceLabel: 'Which values belong in a ref, and which in state (free)',
        resourcePath: '/react/trivia/react-useref-vs-usestate',
      },
      {
        id: 'ask-which-list',
        title: 'A flat list',
        statement:
          "Our example: a packing list, `const bag = ['tent', ['pan', ['lid'], 'cup'], 'rope']`. Return one array without nesting, in the same order. Do not use the built-in `flat`.",
        whatThisMeasures: 'Asking before you type, and then a clean recursion.',
        clarifyFirst: [
          'Do you mean an array without nesting, a list on a page, or `FlatList` in React Native?',
          'Should I go down one level or all levels?',
        ],
        strongAnswer: [
          'One level is one line: `[].concat(...bag)`. Here `lid` is still inside an array.',
          'For all levels, use a generator:\n```\n' +
            'function* flat(list) {\n' +
            '  for (const x of list) {\n' +
            '    if (Array.isArray(x)) yield* flat(x);\n' +
            '    else yield x;\n' +
            '  }\n' +
            '}\n```\nThen `[...flat(bag)]` gives tent, pan, lid, cup, rope.',
          'Name both limits. `[].concat(...bag)` makes each item an argument: in Node.js, 130,000 items gave a RangeError. The generator needs a call for each level, and failed after a few thousand levels. A loop with a stack of your own has neither limit.',
          'For a list on a page, `map` turns each item into a `<li>` with `item.id` as its key. Turn nested data into flat rows, `{ id, depth, name }`: `depth` sets the space on the left. With thousands of rows, draw only the visible ones.',
        ],
        commonMiss:
          'A version that collects the items in `out`, with the line `out.push(flat(x))`. It puts the whole inner array in as one item, so the result is as nested as before. Use `for (const y of flat(x)) out.push(y)`.',
        resourceLabel: 'Walk through a nested list one value at a time (free)',
        resourcePath: '/javascript/coding/js-nested-list-iterator',
      },
      {
        id: 'copy-with-a-map-of-what-you-saw',
        title: 'A deep copy',
        statement:
          'Our example: the plan of a music festival. It has a Date, a Map of seats, and a list of stages with objects of the class `Band`. `plan.self` points back to the plan. Write `copy(value)`, so that no object is shared.',
        whatThisMeasures: 'Which kinds of values you think of, and what you do with a circular reference (an object that leads back to itself).',
        clarifyFirst: [
          'What should I do with a type that I do not know?',
          'May both plans share a function?',
        ],
        strongAnswer: [
          'The built-in `structuredClone(plan)` copies dates, maps and circular references. But it throws an error on a function, and a `Band` comes back without its methods.',
          'JSON does not work here: `JSON.stringify(plan)` throws an error on `plan.self`. Even without it, a date becomes a string, and a Map becomes `{}`.',
          'The whole function:\n```\n' +
            'function copy(v, seen = new Map()) {\n' +
            '  if (v === null || typeof v !== \'object\') return v;\n' +
            '  if (seen.has(v)) return seen.get(v);\n' +
            '\n' +
            '  const type = Object.prototype.toString.call(v);\n' +
            '  let out;\n' +
            '  if (Array.isArray(v)) out = Array(v.length);\n' +
            '  else if (v instanceof Date) out = new Date(v);\n' +
            '  else if (v instanceof Map) out = new Map();\n' +
            '  else if (type === \'[object Object]\') {\n' +
            '    out = Object.create(Object.getPrototypeOf(v));\n' +
            '  } else throw new TypeError(\'Cannot copy \' + type);\n' +
            '  seen.set(v, out);\n' +
            '\n' +
            '  if (v instanceof Map) {\n' +
            '    for (const [key, x] of v) {\n' +
            '      out.set(copy(key, seen), copy(x, seen));\n' +
            '    }\n' +
            '  }\n' +
            '  for (const key of Object.keys(v)) {\n' +
            '    Object.defineProperty(out, key, {\n' +
            '      value: copy(v[key], seen),\n' +
            '      writable: true,\n' +
            '      enumerable: true,\n' +
            '      configurable: true,\n' +
            '    });\n' +
            '  }\n' +
            '  return out;\n' +
            '}\n```',
          'Put the new object into `seen` before you copy its contents. Otherwise the function follows `plan.self` again and again, until the call stack is full.',
          '`Object.create(…)` gives a `Band` its methods again.',
          'Why not simply `out[key] = copy(v[key], seen)`? Take `JSON.parse(\'{"__proto__": {"isAdmin": true}}\')`. That line changes the prototype of the copy, and `isAdmin` is then true on it.',
          'For a type that it does not know, such as a Set or a RegExp, the function throws. A copy that is wrong without an error is worse.',
          'Name the limits: symbol keys are left out. A private field such as `#fans` is not copied, and each method that reads it throws.',
        ],
        commonMiss:
          'Every object gets the same treatment: a new `{}`, and then a loop over its keys. A Date and a Map have no keys of their own, so both come back as empty objects, and a `Band` comes back without its methods.',
        resourceLabel: 'Write the shallow copy first (free)',
        resourcePath: '/javascript/coding/js-shallow-clone',
      },
      {
        id: 'two-links-and-one-call',
        title: 'Inheritance without class',
        statement:
          'Our example: a `Parcel` has a weight and a list of stops, and `price()` returns 3 plus the weight. `Parcel.of(5)` is a short way to make one. An `Express` parcel also has hours, and costs double. Write both as constructor functions.',
        whatThisMeasures: 'What `class`, `extends` and `super` do for you.',
        clarifyFirst: [
          'Should functions on the constructor itself be inherited too?',
          'Must a call without `new` fail?',
        ],
        strongAnswer: [
          'You need one call and two links:\n```\n' +
            'function Parcel(weight) {\n' +
            '  if (!(this instanceof Parcel)) {\n' +
            '    throw new TypeError(\'Use new\');\n' +
            '  }\n' +
            '  this.weight = weight;\n' +
            '  this.stops = [];\n' +
            '}\n' +
            'Parcel.prototype.price = function () {\n' +
            '  return 3 + this.weight;\n' +
            '};\n' +
            'Parcel.of = function (weight) {\n' +
            '  return new this(weight);\n' +
            '};\n' +
            '\n' +
            'function Express(weight, hours) {\n' +
            '  Parcel.call(this, weight);\n' +
            '  this.hours = hours;\n' +
            '}\n' +
            'Object.setPrototypeOf(Express.prototype, Parcel.prototype);\n' +
            'Object.setPrototypeOf(Express, Parcel);\n' +
            'Express.prototype.price = function () {\n' +
            '  return Parcel.prototype.price.call(this) * 2;\n' +
            '};\n```',
          'The call, `Parcel.call(this, weight)`, plays the part of `super(weight)`. So each parcel gets its own list of stops.',
          'The first link is for the methods. With a weight of 5, an express parcel costs 16 and a normal one still 8.',
          'The second link is for functions such as `Parcel.of`. It needs `new this(weight)`: with `new Parcel(weight)`, `Express.of(5)` gives a normal parcel.',
          'You may know another form of the first link: `Express.prototype = Object.create(Parcel.prototype)`. Then `constructor` says `Parcel`, and you must set it again.',
          '`Parcel.call(this)` works only for a normal function. If the parent is a `class` or `Array`, use `class` and `extends`.',
        ],
        commonMiss:
          '`Express.prototype = Parcel.prototype`. Now both kinds share one object, and the new `price` replaces the old one. It calls itself until the stack is full, and the normal parcel throws the same RangeError.',
        resourceLabel: 'Write the new operator yourself (free)',
        resourcePath: '/javascript/coding/js-implement-new',
      },
      {
        id: 'read-goes-up-write-stays',
        title: 'The prototype chain',
        statement:
          'Our example:\n```\n' +
            'const house = { rooms: 2, tags: [] };\n' +
            'const cabin = Object.create(house);\n' +
            'cabin.rooms += 1;\n' +
            'cabin.tags.push(\'sunny\');\n```\nWhat do `house.rooms` and `house.tags` hold now, and what is `cabin.door`?',
        whatThisMeasures: 'Using the chain on real code, after you have explained it.',
        clarifyFirst: [
          'Do you want only the results, or each step?',
          'Does the code run in strict mode, as in a module?',
        ],
        strongAnswer: [
          'First the reported question. JavaScript looks in the object, then in each prototype. When the next prototype is `null`, the result is `undefined`, not an error. So `cabin.door` is `undefined`, and only the call `cabin.door()` throws a TypeError.',
          'The rest: `house.rooms` is still 2, and `house.tags` is `[\'sunny\']`. Reading goes up the chain, and writing normally stays on the object.',
          '`cabin.rooms += 1` reads 2 from `house` and writes 3 into `cabin`. But `cabin.tags.push(…)` writes no property. It reads the array from `house` and changes that array.',
          'To see the link, call `Object.getPrototypeOf(cabin)`. It returns `house`. But `cabin.prototype` is `undefined`, because only classes and ordinary functions have that property.',
          'Know two exceptions for writing. If the parent has a setter, that one runs. If `house` was frozen first, `cabin.rooms += 1` throws a TypeError in strict mode, and otherwise changes nothing.',
        ],
        commonMiss:
          'You repair it with `cabin.tags = []`. Now `cabin` has its own list, but `house` still holds `sunny`, and so does the next object made from it. Give each object its own list when you make it.',
        resourceLabel: 'How inheritance with prototypes works (free)',
        resourcePath: '/javascript/trivia/js-prototypal-inheritance',
      },
      {
        id: 'pick-the-hook-you-can-defend',
        title: 'One hook, explained',
        statement:
          'Our example: you choose `useRef`. The interviewer writes `const clicks = useRef(0);`, a button with `clicks.current += 1`, and `<p>{clicks.current}</p>`. The user clicks twice. What does the page show?',
        whatThisMeasures: 'Which change makes React render again, and which does not.',
        clarifyFirst: [
          'May I choose the hook, or do you have one in mind?',
          'Should I compare it with another hook?',
        ],
        strongAnswer: [
          'Say it in one sentence: "`useRef` keeps one object, `{ current: … }`, as long as the component is on the page. Changing it does not cause a render."',
          'So the page still shows 0. If the component renders for another reason, it shows 2.',
          'This is why React has a rule: do not read or write a ref during a render. Use it in click handlers and effects.',
          'What the user sees belongs in `useState`. What you only need to remember, such as a timer id, belongs in a ref.',
          'The second use is a DOM node: `<input ref={field} />`, then `field.current.focus()` in a click handler or an effect.',
          'If you talk about `useEffect`, use the five questions on one effect below. For `useState`, say why `count` stays the same during one render.',
        ],
        commonMiss:
          'Calling `field.current.focus()` directly in the body of the component. During the first render, `field.current` is still `null`, and the call throws a TypeError.',
        resourceLabel: 'Why hooks have rules (free)',
        resourcePath: '/react/trivia/react-why-hooks-have-rules',
      },
      {
        id: 'three-lists-three-logs',
        title: 'An effect and its dependency list',
        statement:
          'Our example: `<Radio channel={7} />` has one effect. It logs "on 7", and its cleanup logs "off 7". React renders it with 7, again with 7, then with 9, and then removes it. Write the log for an effect without a dependency list, with `[]` and with `[channel]`.',
        whatThisMeasures: 'When an effect runs again, and which values its cleanup sees.',
        clarifyFirst: [
          'Does the app run in StrictMode?',
          'Is `channel` a number, or a new object in each render?',
        ],
        strongAnswer: [
          'Without a list, it runs after each render: on 7, off 7, on 7, off 7, on 9, off 9.',
          'With `[]`, it runs once: on 7, off 7. The radio plays 7 while the page says 9.',
          'With `[channel]`, it runs when the channel changes: on 7, off 7, on 9, off 9. The second render with 7 does nothing.',
          'React compares each value in the list with the last one, as `Object.is` does.',
          'The old cleanup runs before the new effect. It says "off 7", because it belongs to the render with 7.',
          '"Before or after the browser paints?" Usually after. `useLayoutEffect` runs before. Use it when you measure an element, or the user sees a flicker.',
          'In development, StrictMode shows on 7, off 7, on 7 at the start, to test your cleanup.',
        ],
        commonMiss:
          'An object in the list: `const options = { channel };` in the component, and then `[options]`. It is a new object in each render, so the radio goes off and on again, although the channel is still 7. Make the object inside the effect, and put `channel` into the list.',
        resourceLabel: 'Why an effect runs twice in development (free)',
        resourcePath: '/react/trivia/react-strictmode-double-invoke-effects',
      },
      {
        id: 'one-loop-in-one-direction',
        title: 'Redux, from click to screen',
        statement:
          'Our example: a library page. A click reserves book 17, and a badge at the top shows how many books are reserved. Explain each step from the click to the new number.',
        whatThisMeasures: 'Following one click through action, reducer, store and component.',
        clarifyFirst: [
          'Do you use Redux Toolkit, or Redux without it?',
          'Do you want hooks, or the older `connect`?',
        ],
        strongAnswer: [
          "The click dispatches an action, a plain object that says what happened: `dispatch({ type: 'books/reserved', payload: 17 })`.",
          'The reducer gets the old state and the action, and returns a new state: `{ ...state, reserved: [...state.reserved, action.payload] }`.',
          'The store tells all its listeners. If the state is a new object, each `useSelector` compares its new result with the old one.',
          'For the badge, `useSelector((s) => s.reserved.length)` goes from 0 to 1, so it renders again.',
          'A selector with `filter` returns a new array each time it runs. So its component renders after any change in the store, also one that it does not show. Use `createSelector`, or `shallowEqual` as the second argument.',
          'The reducer sends no requests. That happens before it, for example in a thunk: a function that you dispatch in place of an action.',
          'In Redux Toolkit, you may write `state.reserved.push(…)`. A library called Immer then makes the new object.',
        ],
        commonMiss:
          'The same `push` in a reducer without Redux Toolkit, and then `return state`. The store still tells its listeners. But `useSelector` sees the same state object as before, and does not ask for a render. The badge stays at 0. If the selector is defined outside the component, not even the next render repairs it.',
        resourceLabel: 'Why changing the copy can change the original (free)',
        resourcePath: '/javascript/trivia/js-mutability-vs-immutability',
      },
      {
        id: 'four-pages-and-one-session',
        title: 'An app with accounts and data',
        statement:
          'Our example: a booking app for a sports hall. New members confirm their email address. The app shows two tables: their own bookings, at most 40, and all free hours, about 9,000. Plan the frontend.',
        whatThisMeasures: 'Planning a wide task, and seeing where it can fail.',
        clarifyFirst: [
          'Can two people book the same hour at the same moment?',
          'Should a link to a filtered table work for another user?',
        ],
        strongAnswer: [
          'Draw four pages: sign up, confirm, log in, tables. Then name the parts. `Session` knows the user, `MembersOnly` guards the tables, and one function `api` sends all requests. Each table has its own filter and its own loading, error and empty states.',
          'Then follow one click through the parts. A member changes a filter, the table asks `api`, and the server answers 401. `api` tells `Session` that nobody is logged in, and `MembersOnly` shows the login page.',
          'Keep the session in a cookie with `HttpOnly`, `Secure` and `SameSite=Lax`. Scripts cannot read it. `SameSite=Lax` stops most requests that another site makes with it (CSRF). For each change, the server also checks a CSRF token or the `Origin` header.',
          'On load, ask `GET /me`, and show neither the login nor the tables until the answer is there. The real check is on the server, for each request.',
          'If an email address is already in use, say so only in an email to it. Strangers must not learn who is a member.',
          'Forty rows: sort them in the browser. 9,000 rows: the server filters, sorts and sends pages. Put filter and page into the URL: `/hours?day=tue&page=3`.',
          'When the filter changes, stop the old request with an `AbortController`, or a late answer can replace the new one.',
          'Two people book the same hour: the second one gets a 409. Say that the hour is gone, and load the row again.',
        ],
        commonMiss:
          'Two tables that each renew the login alone. Some teams use tokens in place of the session cookie: an access token for the requests, and a refresh token that gets a new one. The access token runs out, both tables get a 401, and both send the refresh token. If that one works only once, the second use looks like theft, and the server ends the session. Let both tables wait for one shared Promise. Two browser tabs need a lock, `navigator.locks`.',
        resourceLabel: 'Where to keep the tokens of a session (free)',
        resourcePath: '/javascript/trivia/js-spa-oauth-token-storage',
      },
      {
        id: 'the-smallest-change',
        title: 'React code that already exists: the smallest change',
        statement:
          'Our example: a tool shop. `List` gets `tools` from its parent and shows them: rake (0 in stock), saw (3), axe (0), hoe (1). `Newest`, beside it, shows `tools[0]`. The interviewer says: "Tools that are sold out should come last."',
        whatThisMeasures: 'Reading before typing, and seeing what a change touches.',
        clarifyFirst: [
          'Should the other tools keep their order?',
          'Is this only for the list, or for the whole page?',
        ],
        strongAnswer: [
          'Read first, and say what you see: "The parent owns the tools. `List` and `Newest` read the same array."',
          'Repeat the wish with the data: the new order is saw, hoe, rake, axe.',
          'Change one thing in `List`:\n```\n' +
            'const shown = tools.toSorted(\n' +
            '  (a, b) => Number(a.stock === 0) - Number(b.stock === 0),\n' +
            ');\n```\nTrue counts as 1, so the empty ones go to the end. In an older browser, write `[...tools].sort(…)`.',
          'The other tools keep their order, because sorting is stable. And `shown` needs no state: work it out in each render.',
          'Run it, and look at `Newest` too. It must still show the rake.',
        ],
        commonMiss:
          '`tools.sort(…)` in place of `toSorted`. The list looks right. But `sort` changes the array of the parent. `Newest` then shows the saw, at once or only after the next render. So make the page render again before you say that it is right.',
        resourceLabel: 'What breaks when you change props (free)',
        resourcePath: '/react/trivia/react-why-props-immutable',
      },
      {
        id: 'one-list-and-a-side',
        title: 'Entries between two tables',
        statement:
          'Our example: a football coach has two tables, "On the field" and "On the bench". Each row has a button that moves the player to the other table. Build it so that no player is lost or appears in both tables.',
        whatThisMeasures: 'Choosing state that can never show one player in both tables.',
        clarifyFirst: ['Does one click move one entry, or do I mark several first?', 'Does a moved entry go to the end, or back to its old place?'],
        strongAnswer: [
          "Keep one list: `{ id: 1, name: 'Kim', side: 'field' }`. With two lists, one mistake doubles a player.",
          'Each table filters it: `players.filter((p) => p.side === side)`.',
          'A move names its goal: `move(id, \'bench\')`. With `map`, one player gets the new side and keeps the old place: `p.id === id ? { ...p, side } : p`.',
          'For "at the end", take the player out and add the new object: `[...rest, { ...p, side }]`.',
          'Use a real `table` with a `caption`. Name each button in full: "Move Kim to the bench".',
          'The button disappears with its row, and the keyboard focus is lost. Set it to the button in the next row, or in the row before if it was the last. Say the move in a live region: "Kim is on the bench."',
        ],
        commonMiss:
          'A double click. After the first click, the next row moves up under the pointer, and the second click moves that player too. `if (event.detail > 1) return;` stops it, but it also stops somebody who moves three players fast. An "Undo" button is the other way.',
        resourceLabel: 'What keys do in a list (free)',
        resourcePath: '/react/trivia/react-keys-in-lists',
      },
      {
        id: 'first-the-way-up',
        title: 'Distances in a binary tree: first the way up',
        statement:
          'Our example: six ponds, joined by pipes like a tree. A is joined to B and C, B to D and E, and E to F. A gardener puts a dye into E. Each hour it reaches the ponds next to it. After how many hours is all the water blue?',
        whatThisMeasures: 'Seeing which link a tree does not have, and adding it.',
        clarifyFirst: ['Do I get the first node itself, or only its value?', 'What is the result for a tree with one node?'],
        strongAnswer: [
          'A node knows its children, but not its parent, and the dye also goes up. So walk through the tree once and note each parent in the Map `up`. Then go in rounds, beginning with E:\n```\n' +
            'function hours(root, start) {\n' +
            '  const up = new Map();\n' +
            '  const walk = (node) => {\n' +
            '    for (const child of [node.left, node.right]) {\n' +
            '      if (!child) continue;\n' +
            '      up.set(child, node);\n' +
            '      walk(child);\n' +
            '    }\n' +
            '  };\n' +
            '  walk(root);\n' +
            '\n' +
            '  const seen = new Set([start]);\n' +
            '  let round = [start];\n' +
            '  let count = 0;\n' +
            '  while (true) {\n' +
            '    const next = [];\n' +
            '    for (const node of round) {\n' +
            '      const near = [node.left, node.right, up.get(node)];\n' +
            '      for (const x of near) {\n' +
            '        if (!x || seen.has(x)) continue;\n' +
            '        seen.add(x);\n' +
            '        next.push(x);\n' +
            '      }\n' +
            '    }\n' +
            '    if (next.length === 0) return count;\n' +
            '    round = next;\n' +
            '    count++;\n' +
            '  }\n' +
            '}' +
            '\n```',
          'Each round looks at both children and at the parent. Without the Set `seen`, the dye goes back and forth without end.',
          'Hour 1 reaches F and B, hour 2 D and A, hour 3 C. The answer is 3. The last round finds nothing, so it does not count as an hour.',
        ],
        commonMiss:
          'Taking the height of the tree below the first node. Below E there is only F, so the answer would be 1.',
        resourceLabel: 'Queue and stack in JavaScript (free)',
        resourcePath: '/javascript/trivia/js-queue-vs-stack',
      },
      {
        id: 'the-sign-in-front-of-the-bracket',
        title: 'Arithmetic in a string',
        statement:
          'Our example: `8-(3-(2+1))+4` should give 12. The text has whole numbers, two signs and brackets. The brackets are our addition. Write `sum(text)`.',
        whatThisMeasures: 'Turning a rule from school into a small loop.',
        clarifyFirst: ['Do you want a number, or a shorter text?', 'Are there brackets, and can the text begin with a minus?'],
        strongAnswer: [
          'Read one character at a time:\n```\n' +
            'function sum(text) {\n' +
            '  const signs = [1];\n' +
            '  let sign = 1;\n' +
            '  let number = 0;\n' +
            '  let total = 0;\n' +
            '  for (const c of text + \'+\') {\n' +
            '    if (c === \' \') continue;\n' +
            '    if (c >= \'0\' && c <= \'9\') {\n' +
            '      number = number * 10 + Number(c);\n' +
            '      continue;\n' +
            '    }\n' +
            '    total += sign * number;\n' +
            '    number = 0;\n' +
            '    if (c === \'(\') signs.push(sign);\n' +
            '    else if (c === \')\') signs.pop();\n' +
            '    else sign = c === \'-\' ? -signs.at(-1) : signs.at(-1);\n' +
            '  }\n' +
            '  return total;\n' +
            '}\n```',
          'For each open bracket, `signs` holds what a plus means inside it: 1 or −1. The last entry belongs to the innermost bracket.',
          "The extra `'+'` at the end adds the last number too.",
          'If the result should be a text, the same list helps: `rent-(food+gas-(bus-tea))` becomes `rent-food-gas+bus-tea`.',
          'Why not `eval`? It runs any code that is in the text.',
        ],
        commonMiss:
          'One yes-or-no variable for "I am in a bracket after a minus". In `8-(3-(2+1)-1)`, the inner bracket closes first and clears it. The last 1 then gets the wrong sign.',
        resourceLabel: 'Check brackets with a stack (free)',
        resourcePath: '/javascript/coding/js-valid-parentheses',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Zscaler frontend interview preparation plan',
    intro:
      'Below this plan is a short one for three days. Tasks marked with (Premium) and all locked questions need Premium.',
    days: [
      {
        day: 'Day 1',
        focus:
          'A Promise, and why each line is there: do the warm-up, then write your own small Promise. Next to each line, write one question that an interviewer could ask. In the evening, answer questions 11 to 13 aloud.',
        artifact: 'A Promise that two places can wait for, and a list of the answers that did not come at once.',
        practice: [
          { label: 'A Promise that you settle from outside', path: '/javascript/coding/js-create-deferred-promise' },
          { label: 'Promise chains and async/await', path: '/javascript/trivia/js-promises-async-await' },
          { label: 'The whole Promise: then, catch and finally (Premium)', path: '/javascript/coding/js-promise-polyfill' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'Prototypes, inheritance and copies: answer the six questions on prototypes without looking. Write inheritance with constructor functions, and a deep copy that can handle a circular reference.',
        artifact: 'A drawing of one prototype chain up to its end, and two working functions.',
        practice: [
          { label: 'prototype and __proto__', path: '/javascript/trivia/js-prototype-vs-proto' },
          { label: 'Inheritance by hand, without a class', path: '/javascript/coding/js-inherit-by-hand' },
          { label: 'Shallow copy and deep copy', path: '/javascript/trivia/js-shallow-vs-deep-copy' },
          { label: 'Deep clone (Premium)', path: '/javascript/coding/js-deep-clone' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Hooks, effects and Redux: explain questions 14 to 16 aloud, each with a small piece of code. Then give short answers to questions 17 to 21. After that, do the ten questions on closures and one effect, and the four pieces of code.',
        artifact: 'A recording of ten minutes, and the log of one effect on paper.',
        practice: [
          { label: 'Hooks that you have used', path: '/react/trivia/react-hooks-youve-used' },
          { label: 'useEffect: timing, dependencies and cleanup', path: '/react/trivia/react-useeffect-purpose' },
          { label: 'When an app needs Redux', path: '/react/trivia/react-state-management-redux' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'Code that somebody else wrote, in TypeScript: finish the given app with the plan for 20 minutes, each step doubled. Speak while you read, and say what each type allows. Then make a navigation bar fit a phone, and answer questions 22 to 25 on CSS.',
        artifact: 'A finished app, and three sentences on what you left alone in it.',
        practice: [
          { label: 'Five empty functions in a given React and TypeScript app', path: '/react/coding/react-finish-the-piano-guide' },
          { label: 'A navigation bar for small screens', path: '/css/coding/css-flexbox-navbar' },
          { label: 'Four changes in a given React app (Premium)', path: '/react/coding/react-webhook-deliveries-four-tasks' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'A counter with a test, debounce and throttle: build the counter in ten minutes. Write one test for it: the user clicks minus at 0, and the page still shows 0. Then write debounce and throttle. After that, build a timer, or finish the hook in the app with two railway stations.',
        artifact: 'Three small pieces of code that pass their checks, and one larger one.',
        practice: [
          { label: 'A counter that stops at 0', path: '/react/coding/react-counter' },
          { label: 'Four tests for one React component, with the setup', path: '/react/trivia/react-testing-loading-component' },
          { label: 'Debounce function', path: '/javascript/coding/js-debounce' },
          { label: 'Throttle function (Premium)', path: '/javascript/coding/js-throttle' },
          { label: 'A timer that counts down (Premium)', path: '/react/coding/react-countdown-timer' },
          { label: 'A given app with two railway stations (Premium)', path: '/react/coding/react-event-channel-hook' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'Three easy algorithms, and a plan for an app: remove duplicates from an array, make a nested one flat, and check the brackets of a text. Then plan question 26 on paper, in 30 minutes. For a campus, do a medium task on trees instead.',
        artifact: 'Three short functions, and one page with the screens and their requests.',
        practice: [
          { label: 'Make an array one level flatter', path: '/javascript/coding/js-flatten-once' },
          { label: 'Check the brackets of a text', path: '/javascript/coding/js-valid-parentheses' },
          { label: 'Two medium tasks on the levels of a tree', path: '/javascript/coding/js-tree-right-view-and-deepest-leaves' },
          { label: 'Component architecture of an app with a login (Premium)', path: '/system-design/authenticated-app-component-architecture' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'Stories, and the first task again: answer four of the behavioural questions aloud, and go through the list from day 1 again. Then write the Promise once more, from an empty file.',
        artifact: 'Four stories, each under two minutes, and a faster Promise.',
        practice: [
          { label: 'How to tell a story as situation, task, action and result', path: '/guides/behavioral/stories' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'How many interviews does a frontend candidate have at Zscaler, and how long does it take?',
        answer:
          'Plan for two to four after the call with the recruiter, with the one by a manager included. Most accounts that give a number say three or four, and two from 2024 say two. In Tel Aviv in 2024, everything took about two weeks. In Bengaluru in 2023, the first call came about 15 days after the application.',
      },
      {
        question: 'Does Zscaler use HackerRank or CodeSignal?',
        answer:
          'Both names come up. Tests from 2023 to 2025 and the shared editor were on HackerRank. The company page now names CodeSignal, and an internship test ran there in October 2026. One candidate could not load it, and after 20 minutes the link had expired. So open the link early, and have the email address of your recruiter ready.',
      },
      {
        question: 'May I use AI, notes or a search engine in a Zscaler interview?',
        answer:
          'Assume no. In a live interview or coding task, help from AI is not allowed. The one exception: Zscaler has told you in advance that it is part of the task. Your notes, a web search or a friend beside you are not allowed either. For homework, you may use AI to look things up. Write the solution yourself, unless the recruiter allows more.',
      },
      {
        question: 'Are there hard algorithm tasks?',
        answer:
          'Not in the accounts of experienced frontend candidates. Expect easy or medium tasks on arrays and text. Campus tests ask for more: one from 2023 had two medium tasks besides the frontend part. The same candidate names dynamic programming for the interviews.',
      },
      {
        question: 'Which framework do I need, and do I need TypeScript?',
        answer:
          'React. Nobody reports a question on Angular or Vue, and nobody reports one on TypeScript or tests. But the two open jobs that we found in December 2026 both name TypeScript and tests. That is why the plan has a TypeScript app on day 4 and a test on day 5.',
      },
      {
        question: 'Do I need to know about security?',
        answer:
          'No frontend account has a question on it. But Zscaler sells security, so learn its main idea, zero trust. Being inside the company network is not enough: each user and each device is checked for each app.',
      },
      {
        question: 'Does Zscaler hire frontend engineers at the moment?',
        answer:
          'On 30 December 2026, two open jobs asked for React in the frontend: Staff Software Engineer - React.js, and a Sr. Staff full-stack job with Java. They ask for at least five and eight years of experience, and both are in the San Francisco Bay Area. The full-stack job requires US citizenship. We found no job with frontend, UI or full stack in its title in India or Israel.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'Why "this" is undefined in a callback',
        description: 'The next step after the sixth question on prototypes.',
        path: '/javascript/trivia/js-this-keyword',
      },
      {
        label: 'One listener for many elements in the DOM',
        description: 'Both campus tests from 2023 had a task in the DOM.',
        path: '/javascript/trivia/js-event-delegation',
      },
      {
        label: 'What TypeScript adds, and when to use an interface or a type',
        description: 'Read it before day 4.',
        path: '/javascript/trivia/js-typescript-interface-vs-type',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'Five of the accounts are about internship tests or jobs outside frontend, and we used them only for the process. The question list shows years and leaves out the sources.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Zscaler practice set',
    copy:
      'Premium opens every locked question with its answer guide. It also opens the tasks behind them, such as the whole Promise, the timer, and two given apps to finish or to change.',
    buttonLabel: 'Unlock the full Zscaler practice set',
    src: 'company_preview_zscaler',
  },
  about: [
    'Zscaler frontend interview preparation',
    'Zscaler UI developer interview',
    'React and JavaScript questions in a Zscaler interview',
    'Follow-up questions on prototypes and Promises',
  ],
  indexAnchorLabel: 'Zscaler frontend interview questions',
};
