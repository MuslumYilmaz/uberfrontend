import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Autodesk frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and the
 * prompts here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give. The research record is
 * docs/references/company-questions/autodesk.md. Open sections (decoders, FAQ, free practice, plan focus up to its colon) name a locked
 * row by its topic only and never link its Premium task. Nothing here is a leaked, confirmed or official Autodesk question.
 *
 * Each fact is told once. Which job gets which interview: first decoder, in one sentence also in the hero. How many accounts we could read
 * in full, and which questions rest on them: hero caveat. What the count leaves out, and what nobody reports: sourceBoundary. The rule on
 * AI: fourth decoder. What the careers site says (only search extracts, so no links): FAQ, first decoder and fourth decoder. Take-home tasks: second process table and
 * row 3. How long the process takes, CoderPad, algorithms, SQL, Angular, 3D and the open jobs: FAQ. The short answers to the open rows
 * are in the rows, and the second decoder goes one step further. Tasks, names and data in the guides are made up by us, and the intro above them says so. Code stands between two
 * lines of three backticks; every block was run (lab: tests over the finished file, and one measurement in Chromium).
 */
export const AUTODESK_PREVIEW_TITLE = 'Autodesk Frontend Interview Questions: {#questions} Reported + Guide';
export const AUTODESK_PREVIEW_H1 = 'Autodesk Frontend Interview Questions';
export const AUTODESK_PREVIEW_DESCRIPTION =
  'Autodesk frontend interview guide: the first call on JavaScript, a React app that saves to an API, and {#questions} reported questions with answers.';
export const AUTODESK_PREVIEW_CANONICAL_PATH = '/companies/autodesk/preview';
export const AUTODESK_PREVIEW_TRUST_NOTE =
  'People who had an interview at Autodesk reported these questions. The wording is ours, and so are the answer guides. This page has no connection with Autodesk, and the company has not confirmed anything on it.';

export const AUTODESK_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'autodesk',
  label: 'Autodesk',
  title: AUTODESK_PREVIEW_TITLE,
  h1: AUTODESK_PREVIEW_H1,
  description: AUTODESK_PREVIEW_DESCRIPTION,
  canonicalPath: AUTODESK_PREVIEW_CANONICAL_PATH,
  trustNote: AUTODESK_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Autodesk frontend prep guide',
    subtitle:
      'For frontend and web jobs in Israel, two candidates (2023 and 2025) first had a call full of short questions, mostly on JavaScript. In Canada and the United States, five candidates for software or full-stack jobs built something in React, four of them with an API. We know the React builds (questions 1 to 4) only from search extracts. The jobs called "frontend" in our {#reports} reports were all in Israel. Tonight, build a React list that saves by itself (question 1). Then answer the eight short questions aloud: equality, let and const, promises, hoisting, null, arrow functions, div and span, and fragments.',
    caveat:
      'Only five of the {#reports} accounts are for a frontend or web job. We read 13 accounts in full, and only search extracts of the others. Eight of the {#questions} questions rest on a full account: the flat array, the stack, equality, let and const, promises, hoisting, div and span, and hiding an element. For the others, a detail can be missing, so ask your recruiter about the format.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2020–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'Day 1: the build. Do the free task of question 1, the list that saves by itself. Let its connection fail, and then compare your list with our guide.',
      'Day 2: the first call. Answer the eight short questions (11 to 16, 18 and 21) aloud, and then our seven follow-up questions.',
      'Day 3: the part that fits your job. For a job in Israel, do the free tasks on closed brackets and on bind. Then take the stack, the cache and "apply" (6, 7 and 9, Premium). For the other jobs, load a list with all its states (free), or build the app of question 4 (Premium). Then tell two stories.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much we could read, and what is missing',
    paragraphs: [
      'We left out questions on Java and other backend work. Two accounts, one on hoisting from 2020 and one from May 2021, could come from the same person.',
      'Outside the count of {#questions}, there are eight questions on you and your work, and three from intern or general engineering interviews. Reviews without a date or without a clear question are not counted either.',
      'We found no question on accessibility, on tests in the browser, or on a layout that you have to build from a picture.',
    ],
  },
  roundSpotlights: [
    {
      id: 'which-interview-will-you-get',
      kicker: 'Round decoder',
      title: 'Which interview will you get?',
      lede: [
        'Look for the line that is closest to your job, and check it with your recruiter. The lines on the United States and on the principal engineer rest on one person each, the others on two or three. Each task named here is free, and the guides of the numbered questions need Premium.',
      ],
      facts: [
        {
          label: 'Frontend or web developer in Israel',
          value:
            'A first call with short questions (2023 and 2025), or a phone call on data structures (2024). Prepare the eight short questions first. Then do the tasks on closed brackets and on `bind`, and read the guides of questions 6 and 9.',
        },
        {
          label: 'Software engineer or full-stack developer in Canada',
          value:
            'A React app that works with an API. In Toronto, one candidate built it in an interview (2025), and one at home (2026), as in Montreal (2020). Begin with the autosave list. For a project at home, send a failed request again, and then read the guide of question 3.',
        },
        {
          label: 'Senior software engineer in the United States',
          value:
            'In Portland in 2026, one interview had a coding exercise and a React feature with an AI assistant (question 2). Another one on system design was only planned. Finish the empty functions of a given React app, once with an assistant and once without. For the exercise, make a nested array flat.',
        },
        {
          label: 'Software engineer in India',
          value:
            'Two technical interviews of an hour each. Pune had one very simple algorithm task (2024). Bengaluru had a stack problem and folders inside folders, with a loop and with recursion (2025). Practise a stack and a tree from our free list near the end of the page, the tree in both ways.',
        },
        {
          label: 'Principal engineer',
          value:
            'A candidate in Bengaluru compared tools for state in React, and rendering in the browser and on the server (2025). Begin with the two pages beside questions 23 and 25: when a React app needs Redux, and browser or server rendering.',
        },
        {
          label: 'Intern or graduate',
          value:
            'In Canada in 2024, a phone call of 30 minutes, and then Java and React with a small task. In Bengaluru in 2024, a test with four tasks, and then two interviews with short algorithm tasks. Prepare the two early-career questions below the main list. According to search extracts of the careers site, students can get a simple coding question or an exercise of 30 to 60 minutes.',
        },
        {
          label: 'What to ask the recruiter',
          value:
            '"Will I write React code in the next interview, and in which editor? Is there a home task?"',
        },
      ],
      practiceLink: { label: 'A small build before any of these interviews: an autosave list (free)', path: '/react/coding/react-save-every-change' },
      processLink: { label: 'See the steps of the frontend jobs in Israel', fragment: 'autodesk-interview-process-1-stage-first-call' },
    },
    {
      id: 'follow-ups-in-the-first-call',
      kicker: 'Round decoder',
      title: 'The first call: seven follow-up questions',
      lede: [
        'We wrote these seven, one step beyond the answers in the question list. The flat array and hoisting come from later interviews.',
      ],
      facts: [
        {
          label: 'The flat array, for any depth (question 5)',
          value:
            'The function calls itself for each inner list:\n```\n' +
            'function flat(items) {\n' +
            '  const all = [];\n' +
            '  for (const item of items) {\n' +
            '    if (Array.isArray(item)) {\n' +
            '      for (const inner of flat(item)) {\n' +
            '        all.push(inner);\n' +
            '      }\n' +
            '    } else {\n' +
            '      all.push(item);\n' +
            '    }\n' +
            '  }\n' +
            '  return all;\n' +
            '}\n```',
        },
        {
          label: 'Equality (question 11)',
          value:
            'What is `NaN === NaN`? It is false, so use `Number.isNaN(x)`. Two objects with the same content are not equal either, since `===` compares which object it is.',
        },
        {
          label: 'var in a loop (question 12)',
          value:
            'What does this print, and what changes with `let`?\n```\n' +
            'for (var i = 0; i < 3; i++) {\n' +
            '  setTimeout(() => console.log(i));\n' +
            '}\n```\n' +
            'It prints 3 three times, because all three functions share one `i`. With `let`, each round has an `i` of its own, so you see 0, 1, 2.',
        },
        {
          label: 'After a rejected promise (question 13)',
          value:
            'What does this print?\n```\n' +
            'Promise.reject(new Error(\'rain\'))\n' +
            '  .catch(() => \'take the tent\')\n' +
            '  .then((x) => console.log(x));\n```\n' +
            'It prints "take the tent". `catch` returns a new promise, which is fulfilled with your value.',
        },
        {
          label: 'A function in a variable (question 14)',
          value:
            'What happens here?\n```\n' +
            'greet();\n' +
            'var greet = () => \'Hello\';\n```\n' +
            'It throws a `TypeError`, because only the name exists so far, and not the function. Written as `function greet() {}`, it would work.',
        },
        {
          label: 'A default value (question 15)',
          value:
            'What does `size(null)` return for `const size = (n = 5) => n`? It returns `null`. A default value is used only for `undefined`. If `null` should get it too, write `n ?? 5`.',
        },
        {
          label: 'A method as a callback (question 16)',
          value:
            'A class has `count() { this.n++; }`, and you write `button.onclick = shop.count`. A click now changes the `n` of the button. Write `() => shop.count()`, or `shop.count.bind(shop)`.',
        },
      ],
      practiceLink: { label: 'Practise: hoisting, with more snippets (free)', path: '/javascript/trivia/js-hoisting' },
      processLink: { label: 'See the first call in the reported process', fragment: 'autodesk-interview-process-1-stage-first-call' },
    },
    {
      id: 'a-build-with-a-slow-server',
      kicker: 'Round decoder',
      title: 'A React build with a server: what the user reads',
      lede: [
        'In the autosave list, the take-home and the two-hour app, the server can be slow or wrong. Write a sentence for each of these five moments before you write the code.',
      ],
      facts: [
        {
          label: 'The first load',
          value:
            'The user reads "Loading the trips…". The page gets `{ status: \'loading\' }`, and not an empty list. Otherwise, the page says "No trips" for a second.',
        },
        {
          label: 'Nothing there',
          value:
            'The user reads "No trips on this day". The request has worked, and the list is empty.',
        },
        {
          label: 'It failed',
          value:
            'The user reads "We could not load the trips" and finds a button "Try again". The state holds the status `failed`. For `fetch`, a 404 or a 500 is not an error, so test `response.ok`.',
        },
        {
          label: 'It is being saved',
          value:
            'The user reads "Saving…" beside the entry that changed. After an error, what the user typed must still be there.',
        },
        {
          label: 'The answer comes too late',
          value:
            'Somebody clicks Monday and then Tuesday, and the answer for Monday arrives last. When the day changes, stop the old request, and keep the day beside its list:\n```\n' +
            'const [view, setView] = useState({});\n' +
            '\n' +
            'useEffect(() => {\n' +
            '  const control = new AbortController();\n' +
            '  loadTrips(day, control.signal)\n' +
            '    .then((list) => {\n' +
            '      setView({ day, status: \'ready\', list });\n' +
            '    })\n' +
            '    .catch(() => {\n' +
            '      if (control.signal.aborted) return;\n' +
            '      setView({ day, status: \'failed\' });\n' +
            '    });\n' +
            '  return () => control.abort();\n' +
            '}, [day]);\n' +
            '\n' +
            'const now = view.day === day\n' +
            '  ? view : { status: \'loading\' };\n```\n' +
            'The page shows `now`. If it showed `view`, the trips of Monday would stay under the word "Tuesday" until the new ones arrive. Test it with a server that is slower for Monday.',
        },
      ],
      practiceLink: { label: 'Practise: load a list with all its states (free)', path: '/react/coding/react-fetch-list-states' },
      processLink: { label: 'See the React build in the reported process', fragment: 'autodesk-interview-process-2-stage-react-build' },
    },
    {
      id: 'with-or-without-ai',
      kicker: 'Round decoder',
      title: 'AI in the interview: allowed or not?',
      lede: [
        'It was allowed in one reported interview, but the general rule says no. So write to your recruiter: "May I use an AI tool in this interview or in the home task? If yes, which one, and in whose editor?"',
      ],
      facts: [
        {
          label: 'The rule on the careers page',
          value:
            'In an interview or an assessment, you work without real-time help from AI tools or from other people. If a task allows or needs AI, Autodesk says so. We know this rule only from a search extract, so search for "Autodesk careers FAQ" and read it there.',
        },
        {
          label: 'The exception',
          value:
            'In question 2, the editor had an AI assistant, and the interviewers also judged how the candidate used it.',
        },
        {
          label: 'If the answer is no',
          value:
            'Before you share the screen, switch off the assistant in your editor, and also its suggestions.',
        },
        {
          label: 'If the answer is yes',
          value:
            'Speak while you use it: what you ask for, what you expect, and why you accept or reject the answer.',
        },
      ],
      practiceLink: { label: 'Practise: finish a given React app, once with and once without AI (free)', path: '/react/coding/react-finish-the-piano-guide' },
      processLink: { label: 'See the React build in the reported process', fragment: 'autodesk-interview-process-2-stage-react-build' },
    },
    {
      id: 'questions-about-you',
      kicker: 'Round decoder',
      title: 'Questions about you: prepare three stories',
      lede: [
        'Two subjects come back in the reported questions: code reviews in three accounts, and conflicts in two. Three stories and one opinion cover six of the eight questions. For the other two, on old code and on remote work, prepare a short answer.',
      ],
      facts: [
        {
          label: 'Story 1: a review that changed something',
          value:
            'Take a comment that made the code better, and say what changed in the team after it.',
        },
        {
          label: 'Story 2: a conflict with somebody above you',
          value:
            'Say what both of you wanted, who decided, and what you did afterwards.',
        },
        {
          label: 'Story 2 as a full answer (we made it up)',
          value:
            '"Our head of product wanted the new booking form online before the summer. I said that two weeks were too short, because the form lost everything after an error. We disagreed in front of the team, so I asked for ten minutes with just the two of us. There I learned that one big customer had this date in the contract. I showed the error on my phone, and I brought two plans: the whole form in five weeks, or the first page in two. Our head of product chose the small plan. The page was on time, and no customer lost data. The other pages came a month late. Today, I would ask about the date first."',
        },
        {
          label: 'Story 3: a technology that was new to you',
          value:
            'Say how you began, whom you asked, and what worked after the first week.',
        },
        {
          label: 'The opinion: why Autodesk',
          value:
            'Pick one product and the people who use it. Frontend adverts of 2026 name Forma and Construction Cloud, both for people who plan buildings or build them. Watch a short video of one, and say what is hard in its frontend, for example a big plan on a tablet.',
        },
      ],
      drill: {
        note: 'The first five come from the reported list, in short form. The last one is ours.',
        questions: [
          { id: 'conflict-with-a-leader', text: 'Tell the story of a conflict with a leader above you.', source: 'Principal engineer, 2026' },
          { id: 'a-team-that-does-not-review', text: 'How do you get a team to review its open pull requests?', source: 'Principal engineer, 2026', kind: 'approach' },
          { id: 'how-you-review', text: 'What do you look at first when you review the code of somebody else?', source: 'Two candidates, 2021 and 2023', kind: 'approach' },
          { id: 'a-new-technology', text: 'How do you begin with a technology that is new to you?', source: 'Frontend developer, 2021', kind: 'approach' },
          { id: 'why-this-company', text: 'Why Autodesk?', source: 'Intern in 2022, apprentice in 2024', kind: 'view' },
          { id: 'the-leader-says-no', text: 'You explained your view, and the leader still says no. What do you do next?', source: 'Our question' },
        ],
        checks: ['The story takes two minutes or less.'],
        viewChecks: ['I can say it in one minute.', 'I name a group of people, not only a product.'],
      },
      practiceLink: { label: 'How to tell a story about your work (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the talk with HR in the reported process', fragment: 'autodesk-interview-process-1-stage-hr' },
    },
  ],
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'The first question and each locked one has a guide. We made up all tasks, names and data in them.',
    itemListName: 'Autodesk frontend interview answer guides',
    items: [
      {
        id: 'one-queue-for-each-row',
        title: 'An autosave list, with one queue for each row',
        statement:
          'Our example: a small theatre lists its lamps, and each lamp has a slider for its brightness, from 0 to 10. The last value of each slider has to reach the server, which can be slow and can fail.',
        whatThisMeasures: 'Whether the page tells the truth about what is saved, even when an answer comes late.',
        clarifyFirst: [
          'When a save fails, should the new value stay on the page, or should the old one come back?',
          'Does the server need every step, or only the last value?',
          'Can two people change the same lamp at the same time?',
        ],
        strongAnswer: [
          'First load the lamps, and show an error if this fails. Each lamp has a state of its own. `show` changes only one lamp:\n```\n' +
            'const [lamps, setLamps] = useState(null);\n' +
            'const [failed, setFailed] = useState(false);\n' +
            '\n' +
            'useEffect(() => {\n' +
            '  // gives { l1: { value: 4, state: \'saved\' } }\n' +
            '  loadLamps()\n' +
            '    .then(setLamps, () => setFailed(true));\n' +
            '}, []);\n' +
            '\n' +
            'const show = (id, patch) =>\n' +
            '  setLamps((all) => ({\n' +
            '    ...all,\n' +
            '    [id]: { ...all[id], ...patch },\n' +
            '  }));\n```',
          'Begin with a small version. Show the new value at once, and then send it. This is called an optimistic update. After a refusal, go back to the old value:\n```\n' +
            'const send = (id, options) =>\n' +
            '  fetch(`/api/lamps/${id}`, {\n' +
            '    ...options,\n' +
            '    headers: {\n' +
            '      \'Content-Type\': \'application/json\',\n' +
            '    },\n' +
            '    signal: AbortSignal.timeout(10000),\n' +
            '  });\n' +
            '\n' +
            'async function save(id, body) {\n' +
            '  const { ok, status } = await send(id, {\n' +
            '    method: \'PUT\',\n' +
            '    body: JSON.stringify(body),\n' +
            '  });\n' +
            '  if (ok) return \'saved\';\n' +
            '  const unclear = status === 429 || status >= 500;\n' +
            '  return unclear ? \'unknown\' : \'refused\';\n' +
            '}\n' +
            '\n' +
            '// inside the component\n' +
            'async function change(id, value) {\n' +
            '  const old = lamps[id].value;\n' +
            '  show(id, { value, state: \'saving\' });\n' +
            '  const state = await save(id, { value })\n' +
            '    .catch(() => \'unknown\');\n' +
            '  show(id, state === \'refused\'\n' +
            '    ? { state, value: old } : { state });\n' +
            '}\n```',
          'Say the state in words beside the slider. Without an answer, the value may still have arrived:\n```\n' +
            'const words = {\n' +
            '  saving: \'Saving…\',\n' +
            '  saved: \'Saved\',\n' +
            '  unknown: \'The server may have another value.\',\n' +
            '  refused: \'Not saved.\',\n' +
            '};\n' +
            '\n' +
            '// beside the slider of one lamp\n' +
            '<span>{words[state]}</span>\n' +
            '{state === \'unknown\' && (\n' +
            '  <button onClick={() => change(id, value)}>\n' +
            '    Try again\n' +
            '  </button>\n' +
            ')}\n```',
          'Above the list, one line with `role="status"` counts the lamps that are not saved, also for a screen reader.',
          'Name the weak place yourself: for 5, 6 and 7, three requests are on their way, and the 5 can arrive last. This is a race condition. If they ask for more, give each lamp a queue, with one request at a time. It remembers only the newest value:\n```\n' +
            'let turn = 0; // outside the component\n' +
            '\n' +
            '// inside it, in place of the first `change`\n' +
            'const queue = useRef({\n' +
            '  waiting: new Map(), busy: new Set(),\n' +
            '});\n' +
            '\n' +
            'async function change(id, value) {\n' +
            '  const { waiting, busy } = queue.current;\n' +
            '  show(id, { value, state: \'saving\' });\n' +
            '  turn = Math.max(turn + 1, Date.now());\n' +
            '  waiting.set(id, { value, turn });\n' +
            '  if (busy.has(id)) return;\n' +
            '  busy.add(id);\n' +
            '  let result;\n' +
            '  while (waiting.has(id)) {\n' +
            '    const newest = waiting.get(id);\n' +
            '    waiting.delete(id);\n' +
            '    result = await saveOrLoad(id, newest)\n' +
            '      .catch(() => ({ state: \'unknown\' }));\n' +
            '  }\n' +
            '  busy.delete(id);\n' +
            '  show(id, result);\n' +
            '}\n' +
            '\n' +
            'async function saveOrLoad(id, newest) {\n' +
            '  const state = await save(id, newest);\n' +
            '  if (state !== \'refused\') return { state };\n' +
            '  const answer = await send(id);\n' +
            '  if (!answer.ok) return { state: \'unknown\' };\n' +
            '  const { value } = await answer.json();\n' +
            '  return { state, value };\n' +
            '}\n```\n' +
            'The server now gets 5 and 7. After a refusal, `saveOrLoad` loads the real value, with ten seconds of its own. If this fails, the user finds "Try again". A short pause before sending (debounce) saves requests, but it does not replace the queue: one slow request is enough for the wrong order.',
          'An old request can still arrive late, after the time limit. Or the user opens another route and comes back: the ref is then empty. So each value has a `turn`, and the server refuses it with a 409 if a higher turn is there. The turn follows the clock, so a second tab does not begin with low numbers. For two devices with two clocks, the server must give out the turns.',
        ],
        commonMiss:
          'The page shows 8 and says "Saved", but the server has 3. Without a queue, each move goes out at once, and here the request with 3 arrived last.',
        resourceLabel: 'Why a late answer can overwrite a newer one (free)',
        resourcePath: '/javascript/trivia/js-async-race-conditions',
      },
      {
        id: 'lead-the-assistant',
        title: 'A React feature with an assistant beside you',
        statement:
          'Add a search field above a list of concerts. The page also has a button that adds a concert. You may use the AI assistant in the editor, and the interviewer watches you.',
        whatThisMeasures: 'Your judgement: the assistant can write the code, but you decide what goes in.',
        clarifyFirst: [
          'May I use the assistant for the whole feature, or only for small parts?',
          'Would you like to hear my plan before I ask it?',
        ],
        strongAnswer: [
          'Say your plan before the first prompt: "The text of the search goes into state. The list on the page follows from this text and from the concerts, so it gets no state of its own."',
          'Ask for one small step, and name the limits: "Add a search field to ConcertList. Ignore upper and lower case. No state for the filtered list, and no new package."',
          'Read each line of the answer. This one looks right, and it works while you type:\n```\n' +
            'const [query, setQuery] = useState(\'\');\n' +
            'const [shown, setShown] =\n' +
            '  useState(concerts);\n' +
            '\n' +
            'useEffect(() => {\n' +
            '  setShown(concerts.filter((c) =>\n' +
            '    c.title.toLowerCase()\n' +
            '      .includes(query.toLowerCase()),\n' +
            '  ));\n' +
            '}, [query]);\n```',
          'Find the weak place: `shown` is a copy of `concerts`, and the effect runs only when `query` changes. A new concert therefore stays invisible until somebody types. Run lint too: the rule `react-hooks/exhaustive-deps` reports the missing dependency.',
          'Reject it with a reason, and write the short version yourself:\n```\n' +
            'const text = query.trim().toLowerCase();\n' +
            'const shown = concerts.filter((c) =>\n' +
            '  c.title.toLowerCase().includes(text),\n' +
            ');\n```\n' +
            'You could also add `concerts` to the dependency array of the effect. But then React renders twice, and the first time with the old list.',
          'Run three checks while the interviewer watches: add a concert, search in capital letters, and search for a title that does not exist. The last one needs a text, such as "No concert found".',
          'At the end, say which lines came from the assistant, and be ready to explain them without it.',
        ],
        commonMiss:
          'You type "bach", the right concerts appear, and you accept the code. Then the interviewer clicks "Add concert", and nothing happens on the page.',
        resourceLabel: 'When state is a copy of something else (free)',
        resourcePath: '/react/trivia/react-derived-state-anti-pattern',
      },
      {
        id: 'what-may-run-twice',
        title: 'An API that fails sometimes: what to send again',
        statement:
          'You have one evening at home for the order page of a bakery, in React, and for its backend. The API sometimes needs ten seconds, sometimes answers with an error, and sometimes does not answer at all.',
        whatThisMeasures: 'Whether you know which requests are safe to repeat.',
        clarifyFirst: [
          'How many hours should I spend, and what may I leave out?',
          'What do you look at first: the page, the SQL or the tests?',
        ],
        strongAnswer: [
          'Begin with what hurts a customer most: a lost order comes before a slow list, and a slow list before an ugly button.',
          'Try again only when a second try can help: after no answer, half an answer, or one of the five statuses below. A 400 or a 404 will be the same next time.\n```\n' +
            'const again = [429, 500, 502, 503, 504];\n' +
            'const wait = (ms) =>\n' +
            '  new Promise((ok) => setTimeout(ok, ms));\n' +
            '\n' +
            'async function read(url, stop, tried = 0) {\n' +
            '  const signal = AbortSignal.any([\n' +
            '    stop, AbortSignal.timeout(15000),\n' +
            '  ]);\n' +
            '  const got = await fetch(url, { signal })\n' +
            '    .then(async (r) => ({\n' +
            '      ok: r.ok,\n' +
            '      status: r.status,\n' +
            '      after: Number(r.headers.get(\'Retry-After\')),\n' +
            '      data: r.ok ? await r.json() : null,\n' +
            '    }))\n' +
            '    .catch(() => null);\n' +
            '  if (got?.ok) return got.data;\n' +
            '  const hopeless = got &&\n' +
            '    (!again.includes(got.status) || got.after > 20);\n' +
            '  if (stop.aborted || hopeless || tried === 2) {\n' +
            '    throw new Error(\'Could not load\');\n' +
            '  }\n' +
            '  const pause = got?.after\n' +
            '    ? got.after * 1000 : 500 * 2 ** tried;\n' +
            '  await wait(pause);\n' +
            '  return read(url, stop, tried + 1);\n' +
            '}\n```',
          'One try has 15 seconds, because this API sometimes needs ten. The server can also name a pause in `Retry-After`. Above 20 seconds, the code gives up. `stop` is a signal from the page, after 50 seconds or when the user leaves. Then no new request goes out.',
          'Use this function only for reading. After an order without an answer, the server may have saved it, and a second try would bake a second cake. So the browser makes one id for all tries. In the database, it is the primary key:\n```\n' +
            'CREATE TABLE orders (\n' +
            '  request_id TEXT NOT NULL PRIMARY KEY,\n' +
            '  customer_id INTEGER NOT NULL,\n' +
            '  cake_id INTEGER NOT NULL,\n' +
            '  ordered_at TEXT NOT NULL\n' +
            ');\n' +
            '\n' +
            'INSERT INTO orders (request_id, customer_id,\n' +
            '  cake_id, ordered_at)\n' +
            'VALUES (?, ?, ?, ?)\n' +
            'ON CONFLICT (request_id) DO NOTHING;\n```\n' +
            'If the id is there already, nothing is added. The server answers with the stored order, or with a 409 if the new one has another cake.',
          'On the page, tell the truth: "We do not know yet whether your order has arrived." The button "Send again" sends the same order with the same id, so keep both in `sessionStorage`. Delete them only after a final answer: the order is saved, or refused with a 400. A timeout, a 401, a 429 or a 5xx is not final. Another order gets a new id.',
          'The page also shows the newest orders of a customer. Write one query for them, and the index that it needs:\n```\n' +
            'SELECT cakes.name, orders.ordered_at\n' +
            'FROM orders\n' +
            'JOIN cakes ON cakes.id = orders.cake_id\n' +
            'WHERE orders.customer_id = ?\n' +
            'ORDER BY orders.ordered_at DESC\n' +
            'LIMIT 20;\n' +
            '\n' +
            'CREATE INDEX orders_of_customer\n' +
            'ON orders (customer_id, ordered_at);\n```\n' +
            'Without the index, the database reads the orders of all customers, and then it sorts. With it, the 20 newest ones are already side by side. This is SQLite. SQL Server has `TOP (20)` in place of `LIMIT 20`. It has no `ON CONFLICT`, so catch the error of the primary key. `TEXT` cannot be in a key or an index there: take `NVARCHAR(64)` for the id and `DATETIME2` for the time.',
          'Give each state its own type, so nobody can read a list that is not there yet:\n```\n' +
            'type Orders =\n' +
            '  | { state: \'loading\' }\n' +
            '  | { state: \'failed\' }\n' +
            '  | {\n' +
            '      state: \'ready\' | \'old\';\n' +
            '      list: Order[];\n' +
            '      at: Date;\n' +
            '    };\n```\n' +
            'During a reload, keep the old list. If the reload fails, the state is `old`, and the page says: "This list is from 10:42. We could not get a newer one."',
        ],
        commonMiss:
          'A customer gets two cakes. The server saved the order after 16 seconds, but the page gave up after 15 and sent it again with a new id.',
        resourceLabel: 'What each HTTP status tells the page (free)',
        resourcePath: '/javascript/trivia/http-status-codes',
      },
      {
        id: 'a-thin-line-first',
        title: 'A small app with a server, planned for two hours',
        statement:
          'Two hours, with React in front and Node.js behind. People see the free hours of a tennis court today, and book one with their name.',
        whatThisMeasures: 'How early something runs, and whether the server checks what it gets.',
        clarifyFirst: [
          'Must the bookings survive a restart, or is the memory of the server enough?',
          'Do people have to log in?',
        ],
        strongAnswer: [
          'Minutes 1 to 10: sketch the page, and write down the two routes. `GET /api/bookings` returns the list, and `POST /api/bookings` adds one. A booking is `{ id, hour, name }`.',
          'Minutes 11 to 35: build one thin line through everything. The first route returns one fixed booking, and the page shows it. The development server of the page passes `/api` on to Node, so you need no CORS.',
          'Minutes 36 to 65: write the second route. The server checks everything itself, since anybody can send a request without your page:\n```\n' +
            'const hours = [16, 17, 18, 19, 20];\n' +
            'const bookings = [];\n' +
            '\n' +
            'app.post(\'/api/bookings\', (req, res) => {\n' +
            '  const { hour, name } = req.body ?? {};\n' +
            '  const text =\n' +
            '    typeof name === \'string\' ? name.trim() : \'\';\n' +
            '  const fits = text && text.length <= 40;\n' +
            '  if (!hours.includes(hour) || !fits) {\n' +
            '    return res.status(400).json({\n' +
            '      error: \'Choose an hour and a short name.\',\n' +
            '    });\n' +
            '  }\n' +
            '  if (bookings.some((b) => b.hour === hour)) {\n' +
            '    return res.status(409).json({\n' +
            '      error: \'This hour is taken.\',\n' +
            '    });\n' +
            '  }\n' +
            '  const id = crypto.randomUUID();\n' +
            '  const booking = { id, hour, name: text };\n' +
            '  bookings.push(booking);\n' +
            '  res.status(201).json(booking);\n' +
            '});\n```\n' +
            'Put `app.use(express.json())` above it, or `req.body` stays empty. The hour must be a number, but a `select` gives you the text "18".',
          'Minutes 66 to 95: connect the page. After each answer it loads the list again, because other people book too:\n```\n' +
            'async function book(hour) {\n' +
            '  setBusy(true);\n' +
            '  setMessage(\'\');\n' +
            '  try {\n' +
            '    const response = await fetch(\'/api/bookings\', {\n' +
            '      method: \'POST\',\n' +
            '      headers: {\n' +
            '        \'Content-Type\': \'application/json\',\n' +
            '      },\n' +
            '      body: JSON.stringify({ hour, name }),\n' +
            '    });\n' +
            '    const answer = await response.json();\n' +
            '    if (!response.ok) setMessage(answer.error);\n' +
            '    await loadBookings();\n' +
            '  } catch {\n' +
            '    setMessage(\'No answer. Reload and check.\');\n' +
            '  }\n' +
            '  setBusy(false);\n' +
            '}\n```\n' +
            'The buttons have `disabled={busy}`. Otherwise, a quick second click tells people that their own hour is taken.',
          'Minutes 96 to 120: start everything once more. Click twice quickly, book with an empty name, and stop the server while the page is open. Then write one test: book the same hour twice, and expect a 409.',
          'Say what you left out, such as a database and a login, and what you would add first.',
        ],
        commonMiss:
          'Two people get the court at 18 o\'clock. The bookings are now in a database, with an `await` between the check and the insert, so both checks said "free". Make the day and the hour unique together in the table. The second insert then throws an error: catch it, and answer 409.',
        resourceLabel: 'What each HTTP status tells the page (free)',
        resourcePath: '/javascript/trivia/http-status-codes',
      },
      {
        id: 'a-stack-beside-the-stack',
        title: 'A stack that knows its largest number',
        statement:
          'Write a stack with `push`, `pop` and `heaviest`. The numbers are the weights of boxes that a crane puts on a pile. `heaviest` returns the largest one, without a search.',
        whatThisMeasures: 'The moment when you notice that one variable is not enough.',
        clarifyFirst: [
          'What should the function return when the stack is empty?',
          'Can the same number come twice?',
        ],
        strongAnswer: [
          'Begin with one variable, and break this idea yourself. It knows the heaviest box while boxes arrive. When this box leaves, nobody knows the next one.',
          'Keep a second stack beside the first. It holds the largest numbers so far, and its top is the answer:\n```\n' +
            'class Pile {\n' +
            '  boxes = [];\n' +
            '  largest = [];\n' +
            '\n' +
            '  push(weight) {\n' +
            '    this.boxes.push(weight);\n' +
            '    const top = this.largest.at(-1);\n' +
            '    if (top === undefined || weight >= top) {\n' +
            '      this.largest.push(weight);\n' +
            '    }\n' +
            '  }\n' +
            '\n' +
            '  pop() {\n' +
            '    const weight = this.boxes.pop();\n' +
            '    if (weight === this.largest.at(-1)) {\n' +
            '      this.largest.pop();\n' +
            '    }\n' +
            '    return weight;\n' +
            '  }\n' +
            '\n' +
            '  heaviest() {\n' +
            '    return this.largest.at(-1);\n' +
            '  }\n' +
            '}\n```',
          'After `push` of 4, 9, 2 and 9, the second stack holds 4, 9, 9. One `pop` later, the answer is still 9. After two more, it is 4.',
          'Say why it works: "When a box leaves, the answer must be what it was before this box came. So I keep the old answers." Each step is O(1).',
        ],
        commonMiss:
          'The screen shows 4, while a box of 9 is still on the pile. The reason is `>` in place of `>=`. The second 9 is then missing in the second stack, but `pop` takes a 9 away from there.',
        resourceLabel: 'What a stack and a queue are good for (free)',
        resourcePath: '/javascript/trivia/js-queue-vs-stack',
      },
      {
        id: 'a-cache-that-can-be-wrong',
        title: 'A cache around any function',
        statement:
          'Write `remember(fn)`. It returns a function that gives the same results as `fn`, but keeps them for the next equal call. Try it with `cost(parcel, country)`, where `parcel` is an object.',
        whatThisMeasures: 'What you know about comparing objects, because the cache depends on it.',
        clarifyFirst: [
          'Are the arguments only text and numbers, or objects too?',
          'Can an object change after the first call?',
        ],
        strongAnswer: [
          'Keep a list of the earlier calls, and compare the arguments one by one:\n```\n' +
            'function remember(fn, limit = 100) {\n' +
            '  const calls = [];\n' +
            '  return function (...args) {\n' +
            '    const all = [this, ...args];\n' +
            '    let call = calls.find((old) =>\n' +
            '      old.all.length === all.length &&\n' +
            '      old.all.every((x, i) => Object.is(x, all[i])),\n' +
            '    );\n' +
            '    if (!call) {\n' +
            '      const result = fn.apply(this, args);\n' +
            '      call = { all, result };\n' +
            '      calls.push(call);\n' +
            '      if (calls.length > limit) calls.shift();\n' +
            '    }\n' +
            '    return call.result;\n' +
            '  };\n' +
            '}\n```\n' +
            '`all` begins with `this`. Otherwise, two objects with the same method would share their results. `Object.is` works almost like `===`, but it also finds `NaN` again.',
          'Say what this costs. Two new objects with the same content are not equal, so `cost({ weight: 5 }, \'NO\')` never finds its earlier call. The cure is to pass only what the result depends on, such as `cost(5, \'NO\')`. Comparing the texts of `JSON.stringify` is not safe, because it writes each `Set` as `{}`.',
          'If `fn` throws an error, nothing is stored. But a rejected promise would stay in the cache. Add this after `calls.push(call)`, and it leaves the cache when it fails:\n```\n' +
            'Promise.resolve(call.result).catch(() => {\n' +
            '  const place = calls.indexOf(call);\n' +
            '  if (place >= 0) calls.splice(place, 1);\n' +
            '});\n```\n' +
            'The caller must still handle the error itself.',
          'The real danger is an object that changes. After `parcel.weight = 9`, the cache still returns the cost of the lighter parcel. So make a new object: `{ ...parcel, weight: 9 }`.',
          'The limit removes the oldest call first. To keep a call that is used often, move it to the end. For thousands of calls, a `Map` for each argument is faster.',
        ],
        commonMiss:
          'Forgetting that all callers get the same result object. `stopsOf(\'north\')` returns a list from the cache, and one caller uses `sort()` on it. Now everybody gets the sorted list. Return a copy, or freeze the result.',
        resourceLabel: 'How to compare two objects (free)',
        resourcePath: '/javascript/trivia/js-compare-two-objects',
      },
      {
        id: 'bind-and-call-at-once',
        title: 'apply, built with bind',
        statement:
          'Write `applyTo(fn, self, list)`. It calls `fn` at once, with `self` as `this` and with the arguments from the list. Use `bind`, but neither `apply` nor `call`.',
        whatThisMeasures: 'The difference between calling a function now and keeping it for later.',
        clarifyFirst: [
          'May the list be missing?',
          'Should it also take an object that only looks like a list, such as `arguments`?',
        ],
        strongAnswer: [
          'Say the difference first: "`apply` calls the function now, and `bind` gives me a new one for later." So bind, and call the result at once:\n```\n' +
            'function applyTo(fn, self, list) {\n' +
            '  const args = Array.from(list ?? []);\n' +
            '  const ready = fn.bind(self, ...args);\n' +
            '  return ready();\n' +
            '}\n```',
          'The real `apply` accepts `null` or no list at all, and so do we, with `list ?? []`. Spread alone (`...list`) works only with an iterable, such as an array. `Array.from` also reads an object that has only numbers and a `length`, as `apply` does. One difference stays: for a plain text such as `\'19\'`, the real `apply` throws a `TypeError`.',
          'The real `apply` is a method of every function. This gives you the same form:\n```\n' +
            'Function.prototype.myApply =\n' +
            '  function (self, list) {\n' +
            '    return applyTo(this, self, list);\n' +
            '  };\n' +
            '\n' +
            '[].join.myApply([\'Oslo\', \'Rome\'], [\' to \']);\n' +
            '// \'Oslo to Rome\'\n```\n' +
            'An arrow function would not work here, because `this` must be the function before the dot.',
          'Today, `fn(...list)` is enough when `this` does not matter. Otherwise, use `Reflect.apply(fn, self, list)`.',
        ],
        commonMiss:
          'The short version `fn.bind(self, ...list)()`. It passes the first test. Then the interviewer calls it without a list, and it throws a `TypeError`, because `undefined` is not iterable.',
        resourceLabel: 'How call, apply and bind differ (free)',
        resourcePath: '/javascript/trivia/js-call-apply-bind',
      },
      {
        id: 'from-callback-to-promise',
        title: 'From a callback to a promise',
        statement:
          'Write `promiseOf(fn)`. The old function takes a callback as its last argument, for example `loadAnimal(name, callback)`, and calls it with `(error, animal)`. The new one returns a promise.',
        whatThisMeasures: 'Nothing may get lost on the way: the arguments, the error and `this` all have to arrive.',
        clarifyFirst: [
          'Is the callback always the last argument, and does the error come first?',
          'Can the callback run more than once?',
        ],
        strongAnswer: [
          'Return a function that takes all arguments and adds a callback of its own at the end:\n```\n' +
            'function promiseOf(fn) {\n' +
            '  return function (...args) {\n' +
            '    return new Promise((resolve, reject) => {\n' +
            '      fn.call(this, ...args, (error, value) => {\n' +
            '        if (error) reject(error);\n' +
            '        else resolve(value);\n' +
            '      });\n' +
            '    });\n' +
            '  };\n' +
            '}\n```',
          'The two inner functions are arrow functions, so they use the `this` of the call. The returned function must be a normal one.',
          'If `fn` itself throws an error before it calls back, `new Promise` catches it, and the promise is rejected.',
          'A promise takes only the first call of its callback. If the callback never runs, the promise waits forever. A race against a timer helps:\n```\n' +
            'async function within(ms, work) {\n' +
            '  let timer;\n' +
            '  const late = new Promise((_, reject) => {\n' +
            '    const error = new Error(\'Too late\');\n' +
            '    timer = setTimeout(() => reject(error), ms);\n' +
            '  });\n' +
            '  try {\n' +
            '    return await Promise.race([work, late]);\n' +
            '  } finally {\n' +
            '    clearTimeout(timer);\n' +
            '  }\n' +
            '}\n' +
            '\n' +
            'await within(3000, load(\'otter\'));\n```\n' +
            'Here, `load` is the new function. Without `clearTimeout`, a Node program stays open until the timer is over. The old work goes on, because a promise cannot stop it.',
          'In Node.js, `util.promisify` does the same.',
        ],
        commonMiss:
          'Taking a method away from its object. `promiseOf(zoo.loadAnimal)` looks right, but the method reads `this.url`. In ES modules, `this` is now `undefined`, and the promise is rejected. In CommonJS and old scripts, `promiseOf` passes on the global object, even to a method of a class. Then the address begins with "undefined". Pass `zoo.loadAnimal.bind(zoo)`.',
        resourceLabel: 'Why "this" is undefined in a callback (free)',
        resourcePath: '/javascript/trivia/js-this-keyword',
      },
      {
        id: 'cut-the-long-task',
        title: 'One thread: why the page freezes',
        statement:
          'A click on Check starts a loop over 400,000 ferry bookings in the browser, and this takes more than a second. The page should show "Checking…" at once, and the search field must still accept letters.',
        whatThisMeasures: 'The link between your JavaScript and what the user sees on the screen.',
        clarifyFirst: [
          'Must the work run in the browser, or can the server do it?',
          'May the results appear one by one, or only at the end?',
        ],
        strongAnswer: [
          'Say what one thread means: "JavaScript, the layout and the painting of the page take turns. While my function runs, the browser can neither paint nor react to a key." So "Checking…" is in the DOM at once, but the browser paints it only when your code has finished.',
          'Cut the work into short pieces, and let the browser take a turn after each one:\n```\n' +
            'async function checkAll(rows, check) {\n' +
            '  let start = performance.now();\n' +
            '  for (const row of rows) {\n' +
            '    check(row);\n' +
            '    if (performance.now() - start > 30) {\n' +
            '      await pause();\n' +
            '      start = performance.now();\n' +
            '    }\n' +
            '  }\n' +
            '}\n```',
          'A pause must really give the turn away:\n```\n' +
            'const pause = () =>\n' +
            '  globalThis.scheduler?.yield?.() ??\n' +
            '  new Promise((ok) => setTimeout(ok));\n```\n' +
            'With `scheduler.yield`, the browser gets a chance to paint and to handle clicks and keys. Then your work continues, before other tasks that wait.',
          'We ran both versions in Chromium. In one piece, the word appeared after 1,140 ms, and a letter waited 850 ms. With the pieces, it was 33 ms, and 8 to 30 ms for a letter.',
          'Now somebody can click Check again during the work, so switch the button off until the end.',
          'If the check needs only data, a Web Worker is better, because it has a thread of its own. Let the worker load the bookings itself: copying our 400,000 to it blocked the page for about 90 ms.',
        ],
        commonMiss:
          'Writing `await null` as the pause. The rest of the function then continues before the browser gets its turn.',
        resourceLabel: 'What a Web Worker can and cannot do (free)',
        resourcePath: '/javascript/trivia/js-web-workers-basics',
      },
      {
        id: 'four-steps-to-a-store',
        title: 'State: go one step further only when you must',
        statement:
          'A bicycle rental has a page with a search, a form in three steps, a basket with its sum, and the name of the customer. Say for each value where you would keep it.',
        whatThisMeasures: 'A reason for each tool. "We always use Redux" is not one.',
        clarifyFirst: [
          'How many components need this value, and are they near each other?',
          'How often does it change?',
        ],
        strongAnswer: [
          'Two values need no `useState`. The sum follows from the basket, so calculate it while you render. The text of the search belongs in the address, such as `?q=tandem`. Then it survives a reload, and somebody can send the link.',
          'Read the address with the router, for example with `useSearchParams`, because React does not notice a change there by itself. In React Router, set `replace: true` while somebody types. Otherwise, each letter becomes a step of the Back button. In Next.js, this hook only reads, and `router.replace` changes the address. Or write it only after a short pause, and let the field keep its own text until then.',
          'Step 1 is `useState`, in the component that uses the value, for example for an open menu. When a second component needs it too, move it up to the closest parent of both.',
          'Step 2 is `useReducer`. The sign: one click changes several values that must fit together, as in the form. If somebody takes another bicycle, the reducer also empties the days, because it may not be free then.',
          'Step 3 is context. The sign: you pass a value through components that do not need it. It fits a value that rarely changes, such as the name of the customer. Each change renders all its readers.',
          'Step 4 is a store. The sign: components far apart read different parts of the same data, and it changes often, as the basket does. With Zustand, a component names the part that it needs:\n```\n' +
            'const useBasket = create((set) => ({\n' +
            '  items: [],\n' +
            '  add: (bike) =>\n' +
            '    set((old) => ({\n' +
            '      items: [...old.items, bike],\n' +
            '    })),\n' +
            '}));\n' +
            '\n' +
            '// in the component at the top of the page\n' +
            'const count = useBasket(\n' +
            '  (basket) => basket.items.length,\n' +
            ');\n```\n' +
            'It renders again only when this number changes.',
          'Compare Redux and Zustand by the team. In Redux, today with Redux Toolkit, each change is an action with a name. This helps when many people write one app. Zustand needs less code and no provider, and its middleware `devtools` works with the Redux DevTools. Keep data from the server in neither: TanStack Query, for example, loads it again when it gets old.',
        ],
        commonMiss:
          'In Zustand 5, the page stops with "Maximum update depth exceeded". The selector builds a new object each time: `useBasket((b) => ({ n: b.items.length }))`. Return the number itself, or put `useShallow` around the selector.',
        resourceLabel: 'Why a context can make a page slow (free)',
        resourcePath: '/react/trivia/react-context-performance-issues',
      },
      {
        id: 'a-part-inside-a-part',
        title: 'Nested data: a component that renders itself',
        statement:
          'Show the parts list of a bookcase as a nested list. The bookcase has five shelves, and each shelf has four screws, so the data is nested too.',
        whatThisMeasures: 'Recursion in a component: where it stops, and what each level passes down.',
        clarifyFirst: [
          'How deep can the data be?',
          'Can the same part appear in two places?',
        ],
        strongAnswer: [
          'Look at the data first. Each part has a list of its own parts, and this list can be empty:\n```\n' +
            'const bookcase = {\n' +
            '  id: \'b\', name: \'bookcase\', amount: 1,\n' +
            '  parts: [{\n' +
            '    id: \'s\', name: \'shelf\', amount: 5,\n' +
            '    parts: [{\n' +
            '      id: \'c\', name: \'screw\', amount: 4,\n' +
            '      parts: [],\n' +
            '    }],\n' +
            '  }],\n' +
            '};\n```',
          'Say the rule: "A part shows itself, and then it renders the same component for each part inside it."\n```\n' +
            'function Part({ part }) {\n' +
            '  return (\n' +
            '    <li>\n' +
            '      {part.name}\n' +
            '      {part.parts.length > 0 && (\n' +
            '        <ul>\n' +
            '          {part.parts.map((kid) => (\n' +
            '            <Part key={kid.id} part={kid} />\n' +
            '          ))}\n' +
            '        </ul>\n' +
            '      )}\n' +
            '    </li>\n' +
            '  );\n' +
            '}\n```\n' +
            'Start it with `<Part part={bookcase} />` inside a `ul`. It stops at a part with an empty list.',
          'This solves the task. An extra step of ours: show how many of each part you need in all. Each level passes its own number down, so four lines change:\n```\n' +
            'function Part({ part, times = 1 }) {\n' +
            '  const amount = part.amount * times;\n' +
            '  // {amount} × {part.name}\n' +
            '  // <Part key={kid.id} part={kid} times={amount} />\n```\n' +
            'The page then shows 1 × bookcase, 5 × shelf and 20 × screw.',
          'A `key` must be unique only in its own list, so the same screw may be part of a shelf and of a door.',
          'Ask about cycles. If a shelf contains the bookcase by mistake, React never finishes. Pass the ids down as a prop `path`, and stop when `path.includes(part.id)`.',
        ],
        commonMiss:
          'The page says "screw0". This comes from `{part.parts.length && <ul>…</ul>}`. For a screw, the list is empty, so its length is 0, and React shows this number.',
        resourceLabel: 'When to use a loop, and when recursion (free)',
        resourcePath: '/javascript/trivia/js-iteration-vs-recursion',
      },
      {
        id: 'decide-for-each-page',
        title: 'Rendering in the browser or on the server',
        statement:
          'Two pages of one museum. Most visitors find the list of exhibitions through a search engine. The other page is for the staff, who move bookings all day. Choose for each page where its HTML is built.',
        whatThisMeasures: 'Whether your choice follows from the needs of each page.',
        clarifyFirst: [
          'Does every visitor see the same content?',
          'How often does it change?',
        ],
        strongAnswer: [
          'Explain both in two sentences. "In the browser: the first HTML is nearly empty, and a script loads the data and builds the rest. On the server: the HTML arrives with its content, and later a script connects the buttons to it, which is called hydration."',
          'The first number is the time until somebody can read. We assume 200 ms for the page and 600 ms for the script. The data needs 300 ms on a phone, but only 50 ms on the server:\n```\n' +
            'browser: 200 + 600 + 300 = 1,100 ms\n' +
            'server:   50 + 200       =   250 ms\n```\n' +
            'But a button of the server version works only after the script, at 850 ms. So the page looks ready before it is.',
          'The second number is how old the content may be. The exhibitions change once a day, so no request has to build the page. The build writes it as a file, and each change starts a new build. This is called static generation. People can read after 200 ms, and a search engine finds the text without a script.',
          'The staff page renders in the browser. People use it for hours, so the first second matters less, and no search engine should see it.',
          'Name what rendering on each request costs. Your server works for each visit, and when it is down, there is no page. One slow query holds back everything, unless you stream: the heading goes out at once and the slow part later. With Server Components, the code of a part stays on the server.',
          'For a principal job, go deeper. The server and the browser must render the same first HTML, so 1.50 on one side and 1,50 on the other break hydration. And a page with the visitor\'s name must stay out of a shared cache.',
        ],
        commonMiss:
          'The finished HTML holds only "Loading…". This happens when the exhibitions load in `useEffect`, because effects do not run on the server. Load the data first, and then render the page with it.',
        resourceLabel: 'How server rendering and hydration work in React (free)',
        resourcePath: '/react/trivia/react-ssr-hydration',
      },
      {
        id: 'build-ship-and-grow',
        title: 'A single page app: build it, ship it, let it grow',
        statement:
          'Our example: a web app for bus trips, with a timetable, tickets to buy, and a page "My tickets". Explain the build, the release and the API. Then ten times as many people come.',
        whatThisMeasures: 'How a change gets from your editor to the phone of a user, and how you undo it when it is wrong.',
        clarifyFirst: [
          'Must the app work without a network, for example in a tunnel?',
          'How many people come in the busiest hour?',
        ],
        strongAnswer: [
          'In a talk of 45 minutes, take 5 minutes for the build, 15 for the release, 5 for the API and 10 for growth. Keep 10 for questions.',
          'Not a senior yet? Go deep on the build and the cache. For the rest, say what you would ask a backend engineer.',
          'Build: each page is a file of its own that loads when somebody opens it. Its name has a hash of the content, such as `tickets.4f9c21.js`, so new content gets a new name.',
          'Ship: put the files on a CDN, with two different rules for the cache:\n```\n' +
            '/index.html\n' +
            'Cache-Control: no-cache\n' +
            '\n' +
            '/assets/tickets.4f9c21.js\n' +
            'Cache-Control: public, max-age=31536000,\n' +
            '  immutable\n```\n' +
            '`no-cache` means that the browser may keep the file, but asks each time whether it is still the newest one. Upload `index.html` last, and count the errors of each version. If the new one is wrong, publish the old `index.html` again.',
          'The address `/my-tickets` is not a file, so the server answers it with `index.html`. Unknown addresses in `/api` and `/assets` need a real 404, so both come first (Express 5):\n```\n' +
            'const notFound = (req, res) => res.sendStatus(404);\n' +
            'app.use(\'/api\', api, notFound); // api: your router\n' +
            'app.use(\'/assets\', express.static(\'dist/assets\', {\n' +
            '  maxAge: \'365d\', immutable: true,\n' +
            '}), notFound);\n' +
            'app.get(\'/{*page}\', (req, res) => {\n' +
            '  res.set(\'Cache-Control\', \'no-cache\');\n' +
            '  res.sendFile(\'index.html\', { root: \'dist\' });\n' +
            '});\n```',
          'API: begin with the screens. The timetable needs `GET /trips?from=oslo&day=2027-03-04`. `POST /tickets` carries an id from the browser, so a second try does not buy a second ticket. A 401 means "log in first", and a 403 "this is not yours".',
          'Growth, test first: send ten times the normal traffic to a test system, and see what breaks.',
          'Then fix it. A timetable is the same for everybody, so the CDN may keep it for a minute. For each timetable, each CDN location then asks your server about once a minute, however many people look. "My tickets" gets `private, no-store`. For a slow query, add an index. When the server is full, answer 503. A 429 is for one client that sends too much.',
        ],
        commonMiss:
          'A user clicks "My tickets", and the page stays empty. They opened the app in the morning, and at noon you published a new version and deleted `tickets.4f9c21.js`. Keep old files for some days, and reload the page once when an import fails.',
        resourceLabel: 'What a CDN keeps, and for how long (free)',
        resourcePath: '/javascript/trivia/content-delivery-caching-strategies-streaming',
      },
      {
        id: 'when-both-sides-have-a-value',
        title: 'Merge two nested objects, and let the caller decide',
        statement:
          'Merge the settings of all branches of a library with the changes of one branch. When both nested objects have a value for the same key, a function of the caller decides.',
        whatThisMeasures: 'Whether you keep three cases apart: one side has the key, both have an object, or both have something else.',
        clarifyFirst: [
          'What should happen with two lists?',
          'May the result share objects with the two inputs?',
        ],
        strongAnswer: [
          'Show why `{ ...all, ...branch }` is not enough. It takes the whole `font` of the branch, so the colour of the general settings is lost.',
          'Go through the keys of the second object, and keep the three cases apart:\n```\n' +
            'const isPlain = (x) =>\n' +
            '  x !== null && typeof x === \'object\' &&\n' +
            '  [Object.prototype, null].includes(\n' +
            '    Object.getPrototypeOf(x),\n' +
            '  );\n' +
            '\n' +
            'function merge(a, b, decide) {\n' +
            '  const result = { ...a };\n' +
            '  for (const key of Object.keys(b)) {\n' +
            '    if (key === \'__proto__\') continue;\n' +
            '    const x = a[key];\n' +
            '    const y = b[key];\n' +
            '    if (!Object.hasOwn(a, key)) {\n' +
            '      result[key] = y;\n' +
            '    } else if (isPlain(x) && isPlain(y)) {\n' +
            '      result[key] = merge(x, y, decide);\n' +
            '    } else {\n' +
            '      result[key] = decide(x, y, key);\n' +
            '    }\n' +
            '  }\n' +
            '  return result;\n' +
            '}\n```',
          'Show one call:\n```\n' +
            'const all = {\n' +
            '  font: { size: 12, colour: \'black\' },\n' +
            '};\n' +
            'const branch = { font: { size: 14 } };\n' +
            '\n' +
            'merge(all, branch, (x, y) => y);\n' +
            '// { font: { size: 14, colour: \'black\' } }\n```',
          '`isPlain` sends lists, dates and maps to `decide` as a whole. Without it, a date would lose its time and become an empty object. `decide` gets only the last key, so it cannot tell `font.size` from `page.size`. If this matters, hand the whole path down.',
          'The inputs do not change, but the result can share parts with them, for example a `logo` object that only the branch has. Say this, or use `structuredClone`.',
          'Data from outside can hold the key `__proto__`. Without the first line of the loop, `result[key] = y` would then change the prototype of the result.',
        ],
        commonMiss:
          'Testing with `if (a[key])` whether the first object has the key. The general settings say `copies: 0`, which means "do not print". Zero counts as missing, so the branch wins, and nobody asks `decide`.',
        resourceLabel: 'What a copy shares with the original (free)',
        resourcePath: '/javascript/trivia/js-shallow-vs-deep-copy',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Autodesk frontend interview preparation plan',
    intro: 'Plan two to three hours for a day. You need Premium for the locked questions and for the tasks marked with (Premium). Each day also has a free task or page.',
    days: [
      {
        day: 'Day 1',
        focus:
          'A list that saves by itself: read the answer guide of question 1, close it, and build the list. The practice task has rules of its own for a failure, so read them first. In its menu "Connection", choose "None", make a change, and check what the page says.',
        artifact: 'A list in which each row says whether it is saved.',
        practice: [
          { label: 'An autosave list over a weak connection', path: '/react/coding/react-save-every-change' },
          { label: 'Why a late answer can overwrite a newer one', path: '/javascript/trivia/js-async-race-conditions' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'The first call: record your answers to the eight short questions (11 to 16, 18 and 21), one minute for each. Repeat the three weakest. Then answer our seven follow-up questions without looking.',
        artifact: 'A recording of eight short answers.',
        practice: [
          { label: 'Loose and strict equality, with the surprising cases', path: '/javascript/trivia/js-equality-vs-strict-equality' },
          { label: 'Hoisting: predict what each snippet does', path: '/javascript/trivia/js-hoisting' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Three small tasks without a library: read the guides of the stack, the cache and "apply" (6, 7 and 9), close them, and write the code. Take out one line at a time, and say what breaks. For a job in India, or without Premium, do a stack and a tree from our free list instead.',
        artifact: 'Three short programs that you can explain.',
        practice: [
          { label: 'The other direction: write bind yourself', path: '/javascript/coding/js-implement-bind' },
          { label: 'Write memoize yourself (Premium)', path: '/javascript/coding/js-memoize-function' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'React with a helper, and state: finish the given app without AI. Then do one of its functions again with an assistant, and say why you accept each line. In the evening, say aloud when useState is not enough (question 23).',
        artifact: 'A finished app, and one sentence for each place where state can live.',
        practice: [
          { label: 'Finish the empty functions of a given React app', path: '/react/coding/react-finish-the-piano-guide' },
          { label: 'Three changes by an AI assistant: accept, fix or reject (Premium)', path: '/react/coding/react-ai-assistant-three-changes' },
          { label: 'When does a React app need Redux?', path: '/react/trivia/react-state-management-redux' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'A page and its server: build the small booking app of question 4 in two hours, with our plan by the minute. For a job in Israel, practise callbacks and promises, keys, and nested components instead (10, 22 and 24).',
        artifact: 'An app that somebody else can start with one command.',
        practice: [
          { label: 'What a REST API is, and how to design its addresses', path: '/javascript/trivia/http-rest-api' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'The bigger questions: explain aloud where the HTML of a page is built (25), and how a single page app gets to its users (26). Then explain why a long loop freezes the page (17).',
        artifact: 'One sketch: the way of a page from the build to the phone.',
        practice: [
          { label: 'Browser or server rendering, measured on one page', path: '/javascript/trivia/web-csr-vs-ssr' },
          { label: 'What "single-threaded" means, with numbers from a browser', path: '/javascript/trivia/js-single-threaded' },
          { label: 'Plan the parts of an app with a login (Premium)', path: '/system-design/authenticated-app-component-architecture' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'Your stories, and the first build again: prepare the three stories and the opinion from the section "Questions about you", and answer the questions there aloud. Then build the list of day 1 once more, faster. For a take-home, also write the second try after an error.',
        artifact: 'Three stories of two minutes, and the list of day 1 in half the time.',
        practice: [
          { label: 'How to tell a story about your work', path: '/guides/behavioral/stories' },
          { label: 'Send a failed request again after a pause', path: '/javascript/coding/js-retry-with-delay' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'How many interview rounds does Autodesk have for frontend engineers?',
        answer:
          'Three to five in most accounts. A web developer in Israel had four steps (2024), a full-stack candidate in Toronto three (2026), and a senior engineer in Pune five (2024). According to search extracts of the careers site, a recruiter and the hiring manager come first. A team of typically three or four people follows.',
      },
      {
        question: 'How long does the interview process at Autodesk take?',
        answer:
          'Three candidates give a length: two weeks in Krakow (2024), a month in Pune (2024) and three weeks in Bengaluru (2025). According to search extracts, the careers site of Autodesk names three weeks to three months for tech jobs.',
      },
      {
        question: 'What do I write in CoderPad at Autodesk?',
        answer:
          'CoderPad is an editor in the browser, shared with the interviewer. A senior engineer in Bengaluru solved algorithm tasks in it in 2025. Ask whether the code can run there.',
      },
      {
        question: 'Does Autodesk ask algorithm questions in frontend interviews?',
        answer:
          'Sometimes, and the ones in our list are short: a stack, two linked lists and a mirrored tree. General engineers in the United States had a cache of limited size, groups in a grid, and a Sudoku check (2023 and 2024). Question 27 and our free list near the end of the page have tasks of these kinds.',
      },
      {
        question: 'Will there be questions on SQL or the backend?',
        answer:
          'It can happen. One short review of a frontend interview in Tel Aviv (2024) mentions SQL and microservices. The take-home in Toronto also had SQL.',
      },
      {
        question: 'Do I need React, or is Angular fine?',
        answer:
          'Prepare React. Each build with a named library was in React, and the job adverts that we saw name React and TypeScript. One undated review mentions Angular.',
      },
      {
        question: 'Do I need to know WebGL or 3D?',
        answer:
          'We found no question on it. If the advert names graphics, ask the recruiter.',
      },
      {
        question: 'Is Autodesk hiring frontend engineers?',
        answer:
          'In December 2026, job boards showed frontend jobs in Toronto or Vancouver, in Portland and in Tel Aviv, all with React and TypeScript. Check whether they are still open.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'Take the newest answer and stop the older request',
        description: 'For "The answer comes too late" in the section on a React build.',
        path: '/javascript/coding/js-take-latest',
      },
      {
        label: 'Turn a flat list into a tree',
        description: 'A tree task like the folders in Bengaluru.',
        path: '/javascript/coding/js-build-tree-from-flat-list',
      },
      {
        label: 'Check whether all brackets are closed in the right order',
        description: 'A short first task on a stack.',
        path: '/javascript/coding/js-valid-parentheses',
      },
      {
        label: 'Count groups in a grid, and two more tasks on grids',
        description: 'One engineer had a task of this kind in 2024.',
        path: '/javascript/coding/js-grid-steps-groups-and-spread',
      },
      {
        label: 'A cache that forgets what nobody used for the longest time',
        description: 'Question 7, but harder.',
        path: '/javascript/coding/js-create-lru-cache',
      },
      {
        label: 'Check a Sudoku, and find the cells that do not fit',
        description: 'Another engineer had this one in 2023.',
        path: '/javascript/coding/js-valid-sudoku',
      },
      {
        label: 'Plan a file browser for very large shared folders',
        description: 'For a system design interview.',
        path: '/system-design/web-file-browser',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We read public accounts from 2020 to 2026, in English, Hebrew and Chinese.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Autodesk practice set',
    copy:
      'Premium opens every locked question with its answer guide, and the tasks behind them, such as the review of three changes by an AI assistant.',
    buttonLabel: 'Unlock the full Autodesk practice set',
    src: 'company_preview_autodesk',
  },
  about: [
    'Autodesk frontend interview preparation',
    'JavaScript questions in an Autodesk interview',
    'React coding interview at Autodesk',
    'Autodesk interview process for software engineers',
  ],
  indexAnchorLabel: 'Autodesk frontend interview questions',
};
