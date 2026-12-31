import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * D. E. Shaw frontend interview guide. The reported questions live with the process table (company-interview-processes.ts),
 * and the prompts here are the answer guides of its open first row and its locked rows, in the order the rows appear. The guide
 * names no source (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give. The research record is
 * docs/references/company-questions/de-shaw.md. Open sections (decoders, plan by job, FAQ, free practice, plan focus up to its
 * colon) name a locked row by its topic only and never link its Premium task. Nothing here is a leaked, confirmed or official
 * D. E. Shaw question.
 *
 * The company's terms of use forbid commercial use of its content without permission. So this page quotes nothing from the
 * company's sites. It uses two plain facts from the India site, in our own words: the system design subject of one department and
 * the open frontend job. All advice on behavioural questions is ours.
 *
 * The cheapest common value and "no equal neighbours" are still in use at the company. So their rows name the kind of a task only,
 * and our own example of the first one turns the rule around on purpose (raise or replace). An example of ours starts with "Our example:".
 *
 * Row order: questions from frontend, full-stack and application jobs first (the online test, then account by account), then the
 * algorithm tasks from other jobs and the TypeScript question. Each fact is told once: the full count of the cheapest common value
 * is in its row, and the estimated year of the candidate with four interviews is in the hero caveat. Open rows carry their short
 * answer behind the question, in the process entry. Five open rows have a longer answer in a decoder here: the to-do app, the table,
 * the printed order, the centred block and the cheapest common value. When a row moves or changes, change the numbers there too.
 * The behavioural questions are in the process entry only, so there is no drill.
 */
export const DE_SHAW_PREVIEW_TITLE = 'D. E. Shaw Frontend Interview Questions: {#questions} Reported + Guide';
export const DE_SHAW_PREVIEW_H1 = 'D. E. Shaw Frontend Interview Questions';
export const DE_SHAW_PREVIEW_DESCRIPTION =
  'D. E. Shaw frontend interview: the online test with a small React build, the interviews after it, and {#questions} reported questions with examples.';
export const DE_SHAW_PREVIEW_CANONICAL_PATH = '/companies/de-shaw/preview';
export const DE_SHAW_PREVIEW_TRUST_NOTE =
  'These questions come from people who had an interview at D. E. Shaw and wrote about it. We put them into new words, and we wrote the answer guides. The company has no connection with this site and has not confirmed any of it.';

export const DE_SHAW_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'de-shaw',
  label: 'D. E. Shaw',
  title: DE_SHAW_PREVIEW_TITLE,
  h1: DE_SHAW_PREVIEW_H1,
  description: DE_SHAW_PREVIEW_DESCRIPTION,
  canonicalPath: DE_SHAW_PREVIEW_CANONICAL_PATH,
  trustNote: DE_SHAW_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'D. E. Shaw frontend prep guide',
    subtitle:
      'At D. E. Shaw (often written DE Shaw), a job with frontend work can begin with an online test, often with a small React build. Only two accounts name the builds: a view of folders and a to-do app in one, a table with data from an API in the other. So build one of them tonight, against the clock. Ask the recruiter whether your test has a React task. Across all software jobs, making all numbers in a list equal was the most reported first-interview task of 2026, so practise it too.',
    caveat:
      'Only three accounts come from a job with frontend in its title, and none of these goes as far as an offer. Questions 7 to 12 rest on one of these three accounts, by the frontend candidate with four interviews. We could read only extracts of this account, and its year, 2024, is our estimate. All places that the accounts name are in India. Nobody names a question on writing tests or on accessibility.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2019–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'By job',
    title: 'What to practise for your kind of job',
    paragraphs: [
      'Frontend and Senior Frontend: start with questions 1 to 6. Then take questions 7 to 12. Do questions 21 and 22 too, because two of the three candidates also had algorithm tasks.',
      'Full stack and Application Engineering: questions 3 and 13 to 20 come from these jobs. Candidates also spoke about databases, containers and releases, so prepare to draw one app of yours with all three.',
      'Internships and first jobs: take the early-career questions below the main list, and two of your own projects. Be ready to say why a project uses React, and how React works.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'What we read, and how much of it',
    paragraphs: [
      'We read all but three of the {reports} accounts in full. We know these three only from extracts, and one of them is behind questions 7 to 12. Only five of the {#questions} questions come from more than one candidate. The official pages that we link belong to the company.',
    ],
  },
  roundSpotlights: [
    {
      id: 'three-days',
      kicker: 'Short of time',
      title: 'Only three days left: two short plans',
      lede: ['The first plan is for a test with a React task, or a job with frontend work.'],
      facts: [
        {
          label: 'With a React task, day 1',
          value: 'Build a to-do list in 30 minutes, and then a view of folders that opens and closes (questions 2 and 1).',
        },
        {
          label: 'With a React task, day 2',
          value: 'Build a table from an API (question 3). In the evening, try question 21 on paper first, and read our steps after that.',
        },
        {
          label: 'With a React task, day 3',
          value: 'Write a form hook that two forms can use (question 5). Then hide the short answers in the question list, and say them aloud.',
        },
        {
          label: 'Without a React task, day 1',
          value: 'Solve questions 21 and 22, first on paper and then in code. Repeat binary search.',
        },
        {
          label: 'Without a React task, day 2',
          value: 'Take "Buy and sell for profit" and "A set with a random pick". Both are under "General engineering loops", near the end of the question list.',
        },
        {
          label: 'Without a React task, day 3',
          value:
            'Write the history of a browser. Then draw the classes of a car park on paper. Start with four: the car park, a level, a place and a ticket. Say which one finds a free place, and which one knows the price. In the evening, repeat the basics of your language: candidates also had questions on Java, C++ and Python.',
        },
      ],
      practiceLink: { label: 'Three kinds of binary search (free, runs checks)', path: '/javascript/coding/js-binary-search-toolkit' },
    },
    {
      id: 'the-online-test',
      kicker: 'Round decoder',
      title: 'The online test: what it holds, and a plan for 90 minutes',
      lede: [
        'Two candidates (October 2025 and May 2026) say that their invitation listed the parts of the test. If yours does not, ask the recruiter one thing: is there a React task? The job title is no sure sign, because a "Software Developer" got one in October 2025.',
      ],
      facts: [
        {
          label: 'The builds that two accounts name',
          value:
            'A view of folders and a to-do app (questions 1 and 2), or a table in React (question 3).',
        },
        {
          label: 'Minutes 1 to 5',
          value: 'This is our plan for one build and one algorithm task. Read both, and start with the one that you understand better.',
        },
        {
          label: 'Minutes 6 to 45',
          value: 'The build. First show fixed data from an array. Then add the request, a loading line and an error line. Filters come last.',
        },
        {
          label: 'Minutes 46 to 80',
          value: 'The algorithm task. First a slow solution that is right, then a faster one.',
        },
        {
          label: 'Minutes 81 to 90',
          value:
            'Test the algorithm with an empty list, equal entries and a very long list. Test the build with an empty answer, a failed request and a quick second click.',
        },
        {
          label: 'If there are two builds and no algorithm task',
          value:
            'The Frontend Engineer had this. Take the to-do app first, because it is smaller, and stop after a third of the time. Give half of the time to the folders, and keep the rest for tests.',
        },
        {
          label: 'If each task has its own clock',
          value:
            'Some tests, mostly for graduates, gave each task its own time and no way back. Then do the tasks in the order of the test, and leave out minutes 1 to 5.',
        },
        {
          label: 'If one half goes wrong',
          value:
            'Submit the half that works before you go back to the other one.',
        },
      ],
      practiceLink: { label: 'Build a to-do list, in 30 minutes (free, runs checks)', path: '/react/coding/react-todo-list' },
      processLink: { label: 'See the online test in the reported process', fragment: 'de-shaw-interview-process-1-stage-online-test' },
    },
    {
      id: 'the-first-interview',
      kicker: 'Round decoder',
      title: 'What the first interview can look like',
      lede: ['You cannot know which kind you get, but you can ask: "Will I write code for the browser, solve algorithm tasks, or both?"'],
      facts: [
        {
          label: 'Algorithms first',
          value: 'Question 4 and two algorithm tasks, probably 21 and 22, for the Frontend Engineer in March 2026.',
        },
        {
          label: 'Two small builds',
          value:
            'Questions 6 and 5, for a Senior Frontend candidate in May 2024. It took 30 to 35 minutes, and the candidate was rejected: they had prepared algorithms and theory, but no build.',
        },
        {
          label: 'A build and JavaScript by hand',
          value: 'Questions 7 and 10, for the frontend candidate with four interviews.',
        },
        {
          label: 'The others',
          value:
            'Two were mostly a talk about past projects. One, for Application Engineering, names no round: a small shop, an algorithm task and many short questions.',
        },
      ],
      practiceLink: { label: 'A reusable form hook (free, runs checks)', path: '/react/coding/react-reusable-form-hook' },
      processLink: {
        label: 'See the first interview in the reported process',
        fragment: 'de-shaw-interview-process-1-stage-first-interview',
      },
    },
    {
      id: 'a-small-to-do-app',
      kicker: 'Worked example',
      title: 'Question 2 in steps: a small to-do app',
      lede: [
        'Our example: a group packs for a camping trip. People add an item, tick it off, or delete it. The account names no framework, and we take React.',
      ],
      facts: [
        { label: 'Say this first', value: '"I keep one list. Each entry has an id, a name, and `done`."' },
        {
          label: 'The whole app',
          value:
            '```\nfunction Packing() {\n  const [items, setItems] = useState([]);\n  const [text, setText] = useState(\'\');\n\n  const add = (event) => {\n    event.preventDefault();\n    const name = text.trim();\n    if (!name) return;\n    const id = crypto.randomUUID();\n    setItems((old) => [...old, { id, name, done: false }]);\n    setText(\'\');\n  };\n  const tick = (id) =>\n    setItems((old) => old.map((item) => (\n      item.id === id ? { ...item, done: !item.done } : item\n    )));\n  const remove = (id) =>\n    setItems((old) => old.filter((item) => item.id !== id));\n\n  return (\n    <>\n      <form onSubmit={add}>\n        <label>\n          New item{\' \'}\n          <input value={text}\n            onChange={(e) => setText(e.target.value)} />\n        </label>\n        <button>Add</button>\n      </form>\n      {items.length === 0 && <p>Nothing here yet.</p>}\n      <ul>\n        {items.map((item) => (\n          <li key={item.id}>\n            <label>\n              <input type="checkbox" checked={item.done}\n                onChange={() => tick(item.id)} />\n              {item.name}\n            </label>\n            <button aria-label={\'Delete \' + item.name}\n              onClick={() => remove(item.id)}>\n              Delete\n            </button>\n          </li>\n        ))}\n      </ul>\n    </>\n  );\n}\n```\nWith the `<form>`, Enter works. An empty text adds nothing. Two entries can have the same name, so each one gets an id. `map` and `filter` make a new list, because React does not render again for the same one.',
        },
        {
          label: 'What stays out of the state',
          value: 'The number of open items, and a view of only the open ones. Calculate both in each render.',
        },
        {
          label: 'What the interviewer can ask next',
          value:
            '"Must the list survive a reload?" Save it to `localStorage` in an effect, and read it in `useState(() => …)`, inside `try`. "What changes with a server?" Show the new item at once, and take it out again if the request fails. "Where is the focus after a delete?" The button is gone, so move the focus to the field.',
        },
      ],
      practiceLink: { label: 'The next step: save values in the browser, with an end time (free, runs checks)', path: '/javascript/coding/js-storage-ttl-cache' },
    },
    {
      id: 'a-table-from-an-api',
      kicker: 'Worked example',
      title: 'Question 3 in steps: a table from an API',
      lede: ['Our example: a page loads the mountain huts of a region. People can show only huts with free beds, and sort them by height.'],
      facts: [
        { label: 'Say this first', value: '"The page has four states: loading, failed, empty, and the table."' },
        {
          label: 'What you store',
          value:
            'The huts as the server sent them, the status, the checkbox, the direction of the sorting, and a number for "Try again". The visible rows are calculated, so do not store them.',
        },
        {
          label: 'The request',
          value:
            '```\nuseEffect(() => {\n  let old = false;\n  setStatus(\'loading\');\n  fetch(\'/api/huts\')\n    .then((r) => {\n      if (!r.ok) throw new Error(r.status);\n      return r.json();\n    })\n    .then((list) => {\n      if (old) return;\n      setHuts(list);\n      setStatus(\'ready\');\n    })\n    .catch(() => { if (!old) setStatus(\'failed\'); });\n  return () => { old = true; };\n}, [attempt]);\n```\n`fetch` does not fail for an answer like 500, so test `r.ok`. "Try again" adds 1 to `attempt`, and the effect runs again. The flag `old` keeps out an answer that comes too late.',
        },
        {
          label: 'The visible rows',
          value:
            '```\nconst shown = huts\n  .filter((hut) => !onlyFree || hut.beds > 0)\n  .toSorted((a, b) => dir * (a.height - b.height));\n```\n`dir` is 1 or −1. `toSorted` returns a new list, so it is safe without the filter too. `huts.sort(…)` would change the list in the state.',
        },
        {
          label: 'An empty table',
          value: '"No hut has a free bed" and "There are no huts yet" are two messages. The first one needs a button that clears the filter.',
        },
        { label: 'The heading of a column', value: 'A `<button>` inside a `<th>` with `aria-sort`, so that the keyboard and a screen reader can use it.' },
        {
          label: 'With 10,000 huts',
          value:
            'Filtering and sorting take a few milliseconds. The rows on the page are the slow part, so render only the visible ones, or use pages. If the list is too large to send, the server filters and sorts, but then each change is a request.',
        },
      ],
      practiceLink: { label: 'Several filters at once, and what to show when nothing fits (free, runs checks)', path: '/react/coding/react-dashboard-with-filters' },
    },
    {
      id: 'short-answers',
      kicker: 'Worked examples',
      title: 'Questions 4 and 6: what is printed, and a centred block',
      lede: ['Two short answers with code. Answer aloud first, and then compare.'],
      facts: [
        {
          label: 'The output (question 4)',
          value:
            'Our example:\n```\nconsole.log(\'A\');\nsetTimeout(() => console.log(\'B\'));\nPromise.resolve()\n  .then(() => {\n    console.log(\'C\');\n    setTimeout(() => console.log(\'D\'));\n  })\n  .then(() => console.log(\'E\'));\nconsole.log(\'F\');\n```\nIt prints A F C E B D. The running code ends first: A and F. Then all promise callbacks run, also new ones: C and E. Timers come last, one by one: B and D.',
        },
        {
          label: 'The centred block (question 6)',
          value:
            '```\nbody { margin: 0; }\n.page {\n  min-height: 100dvh;\n  display: grid;\n  place-items: center;\n}\n```\nWithout a height, the block stays at the top. Without `margin: 0`, the page scrolls a little. On phones, `100vh` can be higher than the visible part, and `100dvh` is not.',
        },
        {
          label: 'Another way, for a small dialog',
          value:
            '`position: fixed; inset: 0; margin: auto`, with `fit-content` for both sizes. If this dialog is higher than the window, people cannot reach its top.',
        },
      ],
    },
    {
      id: 'the-cheapest-common-value',
      kicker: 'Worked example',
      title: 'Question 21 in steps: the cheapest common value',
      lede: [
        'Our example: a choir stands on wooden boxes of 3, 5, 5, 6 and 12 centimetres. All must be equally high. Making a box higher costs 1 euro for each centimetre. A box that is too high is replaced by a new one for 6 euros. For a box that is too low, this is not allowed. Which height is the cheapest?',
      ],
      facts: [
        {
          label: 'Ask first',
          value:
            'Which moves are allowed, and what does each one cost? This decides the whole solution. Do you want only the lowest cost, or the height too? Can the list be empty?',
        },
        {
          label: 'Which heights to test',
          value:
            'Only heights that are in the list. A height of 3 costs 24 euros, 5 costs 14, and 12 costs 29. The best one is 6: raise three boxes for 3 + 1 + 1, and replace the 12 for 6. That is 11.',
        },
        {
          label: 'Why not 7? Say it aloud',
          value: '"If I go down from 7 to 6, I replace the same box, and I raise the others by less." So 7 costs 15.',
        },
        {
          label: 'The whole function',
          value:
            '```\nfunction cheapest(boxes) {\n  const h = [...boxes].sort((a, b) => a - b);\n  let best = h.length ? Infinity : 0;\n  let before = 0;\n  for (let i = 0; i < h.length; i++) {\n    const raise = h[i] * i - before;\n    const replace = 6 * (h.length - 1 - i);\n    best = Math.min(best, raise + replace);\n    before += h[i];\n  }\n  return best;\n}\n```\nAfter sorting, one running sum is enough: `before` is the sum of all boxes before place `i`. The sorting makes it O(n log n). Of two equal boxes, the last one gives the right cost.',
        },
        {
          label: 'Another rule',
          value:
            'If each step up costs one amount and each step down another one, the best value is again in the list. If both amounts are equal, take the middle value.',
        },
        {
          label: 'Two traps',
          value:
            'Sort with `(a, b) => a - b`. Without it, JavaScript compares the numbers as text, and 12 comes before 3. And do not take the highest box only because it needs no new ones: here it costs 29 euros.',
        },
        {
          label: 'Say it in words',
          value: 'One of the six explained this task in words, without code. Another one did the same with question 22. So practise the steps and the cost aloud.',
        },
      ],
      practiceLink: {
        label: 'The cheapest common level, and no two neighbours the same: first part (free, runs checks)',
        path: '/javascript/coding/js-cheapest-level-and-no-two-adjacent',
      },
    },
  ],
  prompts: {
    kicker: 'Answer guides',
    title: 'How to answer the reported questions',
    intro: 'Each guide uses an example of our own. We ran the code in it before we published it.',
    itemListName: 'D. E. Shaw frontend interview answer guides',
    items: [
      {
        id: 'folders-in-folders',
        title: 'Folders inside folders',
        statement:
          'Our example: a museum keeps its things in rooms, on shelves and in boxes. Show them as a list that people can open and close, level by level.',
        whatThisMeasures: 'A component that uses itself, and a good place for the open state.',
        clarifyFirst: [
          'Is all data there from the start? If not, each folder needs a loading line and an error.',
          'Should an inner folder still be open after I close its parent and open it again?',
        ],
        strongAnswer: [
          'One component shows a name and, if it is open, a `Place` for each entry inside:\n```\nfunction Place({ item, open, toggle }) {\n  if (!item.inside) return <li>{item.name}</li>;\n  const isOpen = open.has(item.id);\n  return (\n    <li>\n      <button aria-expanded={isOpen}\n        onClick={() => toggle(item.id)}>\n        {item.name}\n      </button>\n      {isOpen && (\n        <ul>\n          {item.inside.map((x) => (\n            <Place key={x.id} item={x}\n              open={open} toggle={toggle} />\n          ))}\n        </ul>\n      )}\n    </li>\n  );\n}\n```',
          'Keep the ids of all open folders in one `Set` above the list:\n```\nconst toggle = (id) =>\n  setOpen((old) => {\n    const next = new Set(old);\n    if (!next.delete(id)) next.add(id);\n    return next;\n  });\n```\nMake a new `Set` at each click, because React does not render again for the same object.',
          'Use ids, because two rooms can both have a "Shelf 1".',
          'The `<button>` makes the keyboard work. With `role="tree"`, the arrow keys must work too.',
          'Say what it costs: each click renders the whole open tree. With 1,110 places on the page, closing one shelf rendered 1,100 again.',
          'The way out: a flat list of the visible rows, each with its depth and `isOpen`. With `memo` for the row and `useCallback` for `toggle`, the same click rendered one.',
        ],
        commonMiss:
          'The open state is inside each `Place`. A closed parent removes its children from the page, and then they forget what was open.',
        resourceLabel: 'Plan a whole file browser for large folders (free)',
        resourcePath: '/system-design/web-file-browser',
      },
      {
        id: 'reusable-form',
        title: 'A form for many screens',
        statement:
          'Our example: a library has a form for new books and one for room bookings. Both check their fields and show errors. Write the shared part once.',
        whatThisMeasures: 'Whether you draw a clear line between the shared code and one screen.',
        clarifyFirst: [
          'When should an error appear: while I type, when I leave the field, or after sending?',
        ],
        strongAnswer: [
          'Divide the work first. The hook knows values, rules and errors. The field component knows a label, an input and an error text. The screen knows its fields.',
          'Begin with the code that a screen will write. A rule gives back a message, or nothing:\n```\nconst form = useFields({ title: \'\', year: \'\' }, {\n  title: (text) => !text.trim() && \'Which book?\',\n  year: (text) => !(text > 1400) && \'A year after 1400.\',\n});\n\n<form onSubmit={form.submit(saveBook)}>\n  <Field label="Title" {...form.bind(\'title\')} />\n  <Field label="Year" {...form.bind(\'year\')} />\n  <button>Save</button>\n</form>\n```',
          'Then write the hook:\n```\nfunction useFields(start, rules) {\n  const [values, setValues] = useState(start);\n  const [left, setLeft] = useState({});\n\n  const errors = {};\n  for (const name in rules) {\n    const message = rules[name](values[name], values);\n    if (message) errors[name] = message;\n  }\n\n  const bind = (name) => ({\n    name,\n    value: values[name],\n    error: left[name] && errors[name],\n    onChange: (event) => {\n      const { value } = event.target;\n      setValues((old) => ({ ...old, [name]: value }));\n    },\n    onBlur: () =>\n      setLeft((old) => ({ ...old, [name]: true })),\n  });\n\n  const submit = (save) => (event) => {\n    event.preventDefault();\n    const names = Object.keys(start);\n    const wrong = names.find((name) => errors[name]);\n    if (!wrong) return save(values);\n    const all = names.map((name) => [name, true]);\n    setLeft(Object.fromEntries(all));\n    event.currentTarget.elements[wrong].focus();\n  };\n\n  return { bind, submit };\n}\n```',
          'The errors are calculated in each render. A field shows its error after the user has left it. After a submit with errors, all fields show theirs, and the focus goes to the first wrong one.',
          '`Field` gives its input the `name`, or the focus fails. An id from `useId` connects label and input. A wrong field gets `aria-invalid`, and an `aria-describedby` for its error text.',
          'Say what is still missing. Disable the button while the request runs. If the server refuses, keep the values and show its message. A checkbox needs `checked` in place of `value`.',
        ],
        commonMiss: 'The hook knows "title" and "year". Then the second screen still cannot use it.',
        resourceLabel: 'A login form: one request at a time, and a clear error (free)',
        resourcePath: '/react/coding/react-login-form',
      },
      {
        id: 'list-that-loads-on-scroll',
        title: 'A list that loads on scroll',
        statement:
          'Our example: an app shows photos of birds, 30 at a time. Near the end of the list, the next 30 load. The code that watches the scrolling should run at most five times in a second.',
        whatThisMeasures: 'A timer that survives a render, and a list that stays right when a request fails.',
        clarifyFirst: [
          'May I use an `IntersectionObserver`, or do you want to see a scroll listener?',
        ],
        strongAnswer: [
          'The hook for the scroll listener, with a `wait` of 200 milliseconds:\n```\nfunction useAtMostEvery(fn, wait) {\n  const timer = useRef(null);\n  const newest = useRef(fn);\n  useEffect(() => { newest.current = fn; });\n  useEffect(() => () => {\n    clearTimeout(timer.current);\n    timer.current = null;\n  }, []);\n  return useCallback(() => {\n    if (timer.current !== null) return;\n    timer.current = setTimeout(() => {\n      timer.current = null;\n      newest.current();\n    }, wait);\n  }, [wait]);\n}\n```',
          'The first call starts the timer, and calls during the wait do nothing. At the end, the newest `fn` reads the present position. With 20 events in one second, it ran at most five times.',
          'A render does not lose a ref. The cleanup sets it to `null`, or later calls think that a timer runs.',
          'Then the function that this hook calls. Near the end means 300 pixels or less:\n```\nconst check = async () => {\n  const { scrollHeight, scrollTop, clientHeight } =\n    box.current;\n  const rest = scrollHeight - scrollTop - clientHeight;\n  if (busy.current || rest > 300) return;\n  busy.current = true;\n  try {\n    const next = await getPhotos(count.current);\n    count.current += next.length;\n    setPhotos((old) => [...old, ...next]);\n    busy.current = next.length < 30;\n  } catch {\n    setFailed(true);\n  }\n};\n```',
          '`busy` is a ref, like `box` and `count`, because the listener can see an old state. It stays `true` after the last photo and after an error. A button "Try again" calls `setFailed(false)`, sets `busy` to `false`, and calls `check`.',
          'Call `check` in an effect when `photos` changes, too. If 30 photos do not fill the window, there is no scroll event.',
          'An `IntersectionObserver` on an element near the end is simpler. It reports only changes, so call `unobserve` and then `observe` after each load.',
          'After 100 loads, 3,000 photos are in the page. Offer to render only the visible ones.',
        ],
        commonMiss: 'The code runs at the first event only. If the user stops during the wait, nobody notices that the end is near.',
        resourceLabel: 'Load pictures only when they come into view (free)',
        resourcePath: '/javascript/trivia/js-lazy-loading-intersection-observer',
      },
      {
        id: 'search-box-with-too-many-requests',
        title: 'Search with too many requests',
        statement:
          'Our example: people look for a harbour by its name, and each letter sends a request to a slow server. Send fewer requests, and do not show an old answer.',
        whatThisMeasures: 'Whether you see both problems: too many requests, and answers that no longer fit the text.',
        clarifyFirst: [
          'How long may people wait? I would begin with 300 milliseconds.',
        ],
        strongAnswer: [
          'The whole hook:\n```\nfunction useSearch(text, find) {\n  const [late, setLate] = useState(\'\');\n  const [found, setFound] = useState({ for: \'\', list: [] });\n\n  useEffect(() => {\n    const id = setTimeout(() => setLate(text), 300);\n    return () => clearTimeout(id);\n  }, [text]);\n\n  useEffect(() => {\n    if (!late) return;\n    let old = false;\n    find(late).then((list) => {\n      if (!old) setFound({ for: late, list });\n    });\n    return () => { old = true; };\n  }, [late, find]);\n\n  return found.for === text ? found.list : [];\n}\n```',
          'The first effect waits until the text is quiet. The field shows `text`, so typing stays fast. We typed "harbour" with short pauses, and one request went out, not seven.',
          'The flag `old` in the second effect keeps out answers in the wrong order. If `find` takes a signal, call `abort()` in the same cleanup, and ignore the error of a cancelled request.',
          'The flag changes only after the pause. Until then, a slow answer for "har" could still appear under "harb". So save each list with its text, and show it only while the field has this text. That is the last line.',
          'Define `find` outside the component. A new function in each render starts the second effect again and again.',
          'While a new answer is on its way, the list is empty. If you do not want this flicker, show the old list in grey. Still missing: a line for a failed request, and a `Map` that keeps earlier answers.',
        ],
        commonMiss: 'The pause alone. The answer for "har" can still come after the one for "harb".',
        resourceLabel: 'Old answers that come late: why it happens, and what helps (free)',
        resourcePath: '/javascript/trivia/js-async-race-conditions',
      },
      {
        id: 'promise-by-hand',
        title: 'A promise written by hand',
        statement:
          'Our example: write a class `Ticket` that works like a promise. `new Ticket((ok) => setTimeout(() => ok(3), 100)).then((n) => n * 2)` gives a new `Ticket`, and its value is 6.',
        whatThisMeasures: 'Three rules: a promise changes once, wakes up all who wait, and makes chains.',
        clarifyFirst: ['Is `then` enough, or do you also want `catch` and `finally`?'],
        strongAnswer: [
          'Is time short? Write only this class. It has chains and errors, and our example works:\n```\nclass Ticket {\n  state = \'waiting\';\n  jobs = [];\n\n  constructor(start) {\n    const ok = (v) => this.settle(\'done\', v);\n    const fail = (e) => this.settle(\'failed\', e);\n    try { start(ok, fail); } catch (e) { fail(e); }\n  }\n\n  settle(state, value) {\n    if (this.state !== \'waiting\') return;\n    this.state = state;\n    this.value = value;\n    this.jobs.forEach((job) => queueMicrotask(job));\n  }\n\n  then(onDone, onFail) {\n    return new Ticket((ok, fail) => {\n      const job = () => {\n        const done = this.state === \'done\';\n        const fn = done ? onDone : onFail;\n        try {\n          if (typeof fn === \'function\') ok(fn(this.value));\n          else (done ? ok : fail)(this.value);\n        } catch (e) { fail(e); }\n      };\n      if (this.state === \'waiting\') this.jobs.push(job);\n      else queueMicrotask(job);\n    });\n  }\n}\n```',
          '`settle` changes the state only once. `jobs` is a list, because `then` can be called twice on one `Ticket`.',
          '`then` returns a new `Ticket`, and this makes chains. If the callback is not a function, the value or the error goes on.',
          'One thing is missing: a `Ticket` that waits for another promise, such as one from `fetch`. If there is time, put this in place of the constructor:\n```\nconstructor(start) { this.run(start); }\n\nrun(start) {\n  let called = false;\n  const once = (fn) => (x) => {\n    if (called) return;\n    called = true;\n    try { fn(x); } catch (e) { this.settle(\'failed\', e); }\n  };\n  const ok = once((v) => this.open(v));\n  const fail = once((e) => this.settle(\'failed\', e));\n  try { start(ok, fail); } catch (e) { fail(e); }\n}\n\nopen(v) {\n  if (v === this) {\n    this.settle(\'failed\', new TypeError(\'cycle\'));\n  } else if (typeof v?.then === \'function\') {\n    this.run((ok, fail) => v.then(ok, fail));\n  } else {\n    this.settle(\'done\', v);\n  }\n}\n```',
          'In `run`, only the first call of `ok` or `fail` counts. The state cannot tell you this, because it is still "waiting" while the `Ticket` waits for the other promise. A `Ticket` that gets itself would wait for ever, so we let it fail.',
          '`catch(fn)` is only `then(null, fn)`.',
        ],
        commonMiss: 'If the value is already there, the callback runs before the next line of the code. A real promise waits, and `queueMicrotask` does the same here.',
        resourceLabel: 'Chains, await, and why a then gets undefined (free)',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'all-promises-at-once',
        title: 'Promise.all written by hand',
        statement:
          'Our example: a page for sailors needs the tide and the wind from two servers. `allOf([tide, wind, 7])` waits for both and gives three results in the same order. If one request fails, `allOf` fails at once.',
        whatThisMeasures: 'The order, the counting, and the empty list.',
        clarifyFirst: ['Can the list hold values that are not promises? Can it be a `Set`?'],
        strongAnswer: [
          'The whole function:\n```\nconst allOf = (list) =>\n  new Promise((resolve, reject) => {\n    const results = [];\n    let i = 0;\n    let open = 0;\n    for (const item of list) {\n      const at = i++;\n      open++;\n      Promise.resolve(item).then((value) => {\n        results[at] = value;\n        if (--open === 0) resolve(results);\n      }, reject);\n    }\n    if (open === 0) resolve(results);\n  });\n```',
          'A `Set` has no index, so count yourself, and fix the number for each entry in `at`.',
          'Save each result at its own place. With `push`, the faster wind would come before the tide.',
          'Count what still waits, and do not test `results.length`. After `results[1] = value`, it is 2, and place 0 is still empty.',
          '`Promise.resolve(item)` makes the 7 work too. `reject` is the second function of `then`, so the first failure decides.',
          'The last `if` is for an empty list. Without it, the promise waits for ever.',
        ],
        commonMiss:
          'An `await` for one entry after the other. If the last request fails quickly, you notice it only after all the slow ones before it. In Node, a promise that fails before anything waits for it can stop the program.',
        resourceLabel: 'All, any, race and allSettled compared (free)',
        resourcePath: '/javascript/trivia/js-promise-combinators-all-allsettled-race-any',
      },
      {
        id: 'best-of-the-window-minimums',
        title: 'The best of the window minimums',
        statement:
          'Our example: a river has five parts, one after the other, with depths of 3, 6, 5, 2 and 8 metres. A boat trip of length 2 uses two neighbours, and the shallowest part decides. How deep is the best trip, for each length from 1 to 5?',
        whatThisMeasures: 'Whether you can turn the question around.',
        clarifyFirst: ['How long is the list? For a short one, three loops are enough.', 'Can values be negative? Then I fill `best` with `-Infinity`.'],
        strongAnswer: [
          'The simple way: for each length, take the smallest value of each trip, and keep the largest. The answers are 8, 5, 3, 2 and 2, at a cost of O(n³).',
          'Then ask for each part: how long can a trip be if this part is the shallowest one? For the 5, it is 2: the 6 and the 5.',
          'A stack finds all these lengths in one pass, O(n). It holds places with rising depths:\n```\nconst n = depth.length;\nconst best = Array(n + 1).fill(0);\nconst stack = [];\nfor (let i = 0; i <= n; i++) {\n  while (stack.length &&\n      (i === n || depth[stack.at(-1)] >= depth[i])) {\n    const d = depth[stack.pop()];\n    const left = stack.length ? stack.at(-1) : -1;\n    const size = i - left - 1;\n    best[size] = Math.max(best[size], d);\n  }\n  stack.push(i);\n}\nfor (let k = n - 1; k >= 1; k--) {\n  best[k] = Math.max(best[k], best[k + 1]);\n}\n```',
          'When a smaller depth comes, the deeper parts leave the stack. Now you know the smaller depth on both sides, and so the length of the trip.',
          'If two parts are equally deep, the first one leaves the stack too early, with a length that is too small. The last one gets the full length, so the result is right.',
          'The first loop goes on to `n`, because the 2 and the 8 are still on the stack. The last loop fills empty lengths: a trip of 5 holds a trip of 4.',
        ],
        commonMiss: 'The last parts stay on the stack. For our river, the answers are then 6, 5, 3, 0 and 0.',
        resourceLabel: 'A first exercise with a stack: matching brackets (free)',
        resourcePath: '/javascript/coding/js-valid-parentheses',
      },
      {
        id: 'slow-web-app',
        title: 'A slow web app',
        statement:
          'Our example: a page shows 2,000 boats in a list, and above it is a field for a note. People say that the page is slow. What do you do first?',
        whatThisMeasures: 'Whether you go in order: a number, then a cause, then one fix.',
        clarifyFirst: [
          'What is slow: opening the page, or working with it?',
          'Is it slow for everybody, or only on old phones? Only measurements from real users answer this.',
        ],
        strongAnswer: [
          'For opening the page, measure Largest Contentful Paint (LCP): the time until the largest part is visible. Good is up to 2.5 seconds for 75% of the visits.',
          'For working with it, measure Interaction to Next Paint (INP): the time from a click or a key until the screen changes. It shows roughly the slowest interaction of a visit. Good is up to 200 milliseconds.',
          'If opening is slow, check first how long the first byte takes. If the server is late, look for a slow query, or add a cache.',
          'If the server is fast, load the code of a page only when it opens. Give the largest picture the right size, and start requests side by side.',
          'If typing is slow, find the work that runs at each key. The Performance panel of the browser shows long tasks, also from other scripts. The Profiler of React shows which component rendered (and why, with a setting).',
          'We built this page. The text of the note was state of the whole page, so five letters rendered the 2,000 boats five times.',
          'The small fix comes first: move this state into a component for the field. After that, five letters rendered no boat.',
          '`memo` around the list helps only if its props stay the same. With `items={boats.filter(…)}`, the list is new each time, and all rows render again.',
          'Change one thing, measure again, and finish with both numbers.',
        ],
        commonMiss: 'Ten methods from memory, without an order or a reason.',
        resourceLabel: 'A list of 10,000 rows with only twenty on the page (free)',
        resourcePath: '/react/coding/react-virtualized-list-recycling',
      },
      {
        id: 'compose-functions',
        title: 'Many functions joined into one',
        statement:
          "Our example: `compose(dash, lower, trim)` returns one function. It turns `'  Old Harbour '` into `'old-harbour'`. Write `compose` for any number of functions.",
        whatThisMeasures: 'Functions as values, and a direction that you agree on before you write.',
        clarifyFirst: [
          'Which function runs first, the last one or the first one?',
          'Can the first call have more than one argument?',
        ],
        strongAnswer: [
          'Here, the last function runs first: `trim`, then `lower`, then `dash`.\n```\nconst compose = (...fns) => (x) =>\n  fns.reduceRight((v, fn) => fn(v), x);\n```',
          'Without any function, this gives `x` back. If you leave out the start value, `reduceRight` throws a `TypeError` for an empty list.',
          'If the first call can have several arguments, call the last function with all of them, and the others with its result. Answer the empty list first, because `fns.at(-1)` is `undefined` then.',
          'If a function returns a promise, chain them: `fns.reduceRight((p, fn) => p.then(fn), Promise.resolve(x))`.',
        ],
        commonMiss: '`compose` runs the functions itself. It must only return a function.',
        resourceLabel: 'A smaller wrapper: let a function run only once (free)',
        resourcePath: '/javascript/coding/js-once',
      },
      {
        id: 'react-or-angular',
        title: 'React or Angular?',
        statement:
          'Our example: a team of four builds an office tool with many forms. Two of the four know Angular well, and one knows React. Which one do you take, and what do you lose with it?',
        whatThisMeasures: 'A real decision, with reasons from the team and the product.',
        clarifyFirst: ['Is there already code in one of them?', 'Who will look after the app in three years?'],
        strongAnswer: [
          'Decide first: "Here I take Angular, because we have many forms, and two of us know it."',
          'Then say what it costs: "Two people have to learn it, and we have to follow its way to build an app."',
          'Give the difference in two sentences: "Angular brings routing, forms and requests with it. React brings the components, and we choose the rest."',
          'Have one technical point ready. When a state changes, React runs the component function again, and its children too, unless `memo` or the React Compiler stops this. With signals and `OnPush`, Angular can skip the components that do not use the value.',
          'Take likes and dislikes from your own work: "In my React projects, each team handled forms differently."',
        ],
        commonMiss: 'A list of ten differences, and no decision.',
        resourceLabel: 'How Angular decides what to update (free)',
        resourcePath: '/angular/trivia/angular-change-detection-strategies',
      },
      {
        id: 'small-shop-with-a-cart',
        title: 'A small shop with a cart',
        statement:
          'Our example: a shop sells kites. Each kite has a card with a minus, a number and a plus. A summary shows the chosen kites, how many of each, and the total.',
        whatThisMeasures: 'One state for both views, so that they cannot disagree.',
        clarifyFirst: [
          'Does a server keep the cart, or only this browser? Must it still be there after a reload?',
        ],
        strongAnswer: [
          'Decide first where the cart lives: above both views, and above the router if the summary has its own page.',
          'Store only ids and numbers, such as `{ k1: 2, k2: 1 }`. Names and prices come from the product list.',
          'One function serves both buttons, and at zero the kite leaves the cart:\n```\nconst change = (id, by) =>\n  setCart((old) => {\n    const { [id]: count = 0, ...rest } = old;\n    const next = count + by;\n    return next > 0 ? { ...rest, [id]: next } : rest;\n  });\n```',
          'Start from the old value, as here. Without it, two changes in the same handler count as one.',
          'The summary only reads this state:\n```\nconst chosen = kites.filter((k) => cart[k.id]);\nconst total = chosen.reduce(\n  (sum, k) => sum + k.cents * cart[k.id], 0);\n\nreturn (\n  <>\n    <ul>\n      {chosen.map((k) => (\n        <li key={k.id}>{k.name} × {cart[k.id]}</li>\n      ))}\n    </ul>\n    <p>Total: {(total / 100).toFixed(2)}</p>\n  </>\n);\n```',
          'A changed kite moves to the end of the object, so the code takes the order from the product list.',
          'Prices are in cents. In JavaScript, `19.9 * 3` gives 59.699999999999996.',
          'For a reload, save the cart to `localStorage` in an effect. Read it inside `try`, because the saved text can be broken.',
        ],
        commonMiss: 'Each click adds an entry to an array. Then the same kite fills three lines.',
        resourceLabel: 'Which values should not be state? (free)',
        resourcePath: '/react/trivia/react-derived-state-anti-pattern',
      },
      {
        id: 'smallest-start',
        title: 'The smallest possible start',
        statement:
          'Our example: a class goes on a trip with a cash box. These amounts go out and come in, in this order: −4, +9, −12, +3, −5, +6 euros. There must be at least 5 euros in the box at any time. How much must be in it at the start?',
        whatThisMeasures: 'Whether you see that only the lowest moment counts.',
        clarifyFirst: ['Is the limit also valid before the first step?', 'May the box hold exactly the limit, or must it hold more?'],
        strongAnswer: [
          'Add the steps up, starting from zero: −4, 5, −7, −4, −9, −3. The lowest point is −9.',
          'A higher start lifts the whole line. So lift it until the lowest point touches the limit: 5 − (−9) = 14.',
          'Two numbers and one loop are enough: `sum += step; low = Math.min(low, sum);`. The answer is `limit - low`.',
          'Begin with `low = 0`, because the moment before the first step counts too. With the steps 6 and 2, the answer is 5. If you begin with the first sum, you get −1.',
        ],
        commonMiss:
          'Looking only at the end. A start of 8 ends with 5, but on the way the box falls to −1.',
        resourceLabel: 'The lowest value so far, in another story: buy once and sell once (free)',
        resourcePath: '/javascript/coding/js-best-time-to-buy-and-sell-stock',
      },
      {
        id: 'no-equal-neighbours',
        title: 'No equal neighbours',
        statement:
          'Our example: a string of lights has 4 red lamps, 2 blue ones and 1 white one. Two lamps of one colour must not hang side by side. Give one possible order, or say that there is none.',
        whatThisMeasures: 'The impossible case first, and a reason for each pick.',
        clarifyFirst: [
          'What should I return when there is no order: an empty text, `null` or an error?',
          'How many different entries can there be? With many, I use a priority queue.',
        ],
        strongAnswer: [
          'Count each colour, and test whether an order exists. The most common colour may have at most `Math.ceil(n / 2)` lamps: 4 of 7 is possible, 5 of 8 is not.',
          'Then pick, again and again, the colour with the most lamps left, but not the one that you used last:\n```\nfunction hang(lamps) {\n  const left = new Map();\n  for (const c of lamps) {\n    left.set(c, (left.get(c) ?? 0) + 1);\n  }\n  const most = Math.max(0, ...left.values());\n  if (most > Math.ceil(lamps.length / 2)) return null;\n\n  const row = [];\n  while (row.length < lamps.length) {\n    let pick = null;\n    for (const [c, n] of left) {\n      if (n === 0 || c === row.at(-1)) continue;\n      if (pick === null || n > left.get(pick)) pick = c;\n    }\n    row.push(pick);\n    left.set(pick, left.get(pick) - 1);\n  }\n  return row;\n}\n```',
          'For our lamps, this gives red, blue, red, blue, red, white, red. For a text, call `hang([...text])`.',
          'Each pick looks through all `k` colours, so the cost is O(n · k). That is fine for 26 letters. With a priority queue, it is O(n log k).',
          'In the queue, the colour that you used last has to wait for one turn. So take out the next colour first, and only then put the last one back.',
        ],
        commonMiss: 'One lamp of each colour in turn looks fair, but it ends with two red lamps side by side.',
        resourceLabel: 'Count first, then sort: order a list by how often each entry comes (free)',
        resourcePath: '/javascript/coding/js-sort-by-frequency',
      },
      {
        id: 'login-runs-out-with-unsaved-work',
        title: 'The session expires before saving',
        statement:
          'Our example: a vet writes a long report about a horse. They click "Save", but the server answers 401, because the session has expired. How do you save the report?',
        whatThisMeasures: 'Whether you think of the work of the user first, and of security right after it.',
        clarifyFirst: ['Can the page refresh the session, or must the user sign in again?', 'May the text be stored on this computer, or is it private?'],
        strongAnswer: [
          'Say the order first: "Keep the text on the screen. Refresh the session once, and send again. If that fails, ask the user to sign in, and then save."',
          'Save a draft to the server every few seconds. If a draft gets 401, refresh the session at once, and send the draft again.',
          'Several requests can get 401 together. Let them share one refresh, `refreshing ??= refresh()`, and set it back to `null` afterwards. Count the refreshes too: if the number has grown since a request left, the session is already new. Send each request again only once, or this never ends.',
          'If two tabs refresh together, one can fail. The Web Locks API lets only one tab do it at a time.',
          'If the refresh fails, keep the text and show a button, "Sign in again". It opens a new window, which the browser may block without a click. Check that it is the same person, get a new CSRF token, and save.',
          'Give each report an id in the browser, and save it with `PUT /reports/:id`. Then a second "Save" updates the same report.',
          'A copy in `localStorage` helps after a crash, but the next person at this computer can find it. Store it with the id of the user and an end time.',
        ],
        commonMiss: '"I would make the session longer." It still expires at some moment, and then the text is gone.',
        resourceLabel: 'Where a page should keep its tokens (free)',
        resourcePath: '/javascript/trivia/js-spa-oauth-token-storage',
      },
      {
        id: 'history-of-a-browser',
        title: 'The history of a browser',
        statement:
          'Our example has two parts. In a browser, people go some steps back or forward. A radio keeps the songs that it has played: you can take one out, and ask for all songs of one singer.',
        whatThisMeasures: 'Whether you ask for the operations first, and choose the structure for them.',
        clarifyFirst: [
          'Which operations do you need, and which of them must be fast?',
          'Do you mean the buttons for back and forward, or the list of all visited pages?',
        ],
        strongAnswer: [
          'For the list with delete and search, give each entry its own id, because a song can play twice. One map holds the entries, and one holds the ids for each singer:\n```\nclass Played {\n  all = new Map(); // id -> { singer, title }\n  bySinger = new Map(); // singer -> ids\n\n  add(id, song) {\n    this.all.set(id, song);\n    const ids = this.bySinger.get(song.singer);\n    if (ids) ids.add(id);\n    else this.bySinger.set(song.singer, new Set([id]));\n  }\n\n  remove(id) {\n    const song = this.all.get(id);\n    if (!song) return;\n    this.all.delete(id);\n    this.bySinger.get(song.singer).delete(id);\n  }\n\n  from(singer) {\n    const ids = this.bySinger.get(singer) ?? [];\n    return [...ids].map((id) => this.all.get(id));\n  }\n}\n```',
          'Adding and deleting are O(1). A search costs only as much as it finds.',
          'A `Map` also keeps the order in which things came. In Java or C++, say "a linked list and a hash map".',
          'The weak point: a `Map` cannot walk from the end, so for the newest 20 songs you must walk past all the others. A linked list can start at the newest entry.',
          'For back and forward, one array and a position are enough. A new page cuts off everything after the position.',
        ],
        commonMiss: 'Back and forward from memory, when the interviewer wanted to delete and search.',
        resourceLabel: 'A linked list with delete (free)',
        resourcePath: '/javascript/coding/js-linked-list-toolkit',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day D. E. Shaw frontend interview preparation plan',
    intro: 'This plan is for a job with frontend work.',
    days: [
      {
        day: 'Day 1',
        focus:
          'The builds of the online test: build a to-do list in 30 minutes, and then a tree in React that opens and closes.',
        artifact: 'Two builds that run, and a note on where you lost time.',
        practice: [
          { label: 'A to-do list', path: '/react/coding/react-todo-list' },
          { label: 'A file explorer in React', path: '/react/coding/react-file-explorer' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'A table and a cart: build a table that loads its rows and sorts them, in 40 minutes. Then add one filter. In the evening, build the small shop.',
        artifact: 'A table with four states, and a cart that survives a reload.',
        practice: [
          { label: 'A table that loads and sorts', path: '/react/coding/react-sortable-api-table' },
          { label: 'A shopping cart in React', path: '/react/coding/react-shopping-cart' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'An editor without help: open an empty text file. Centre a block, and write a form with a hook that a second form can use. In the evening, hide the short answers in the question list, and say them aloud.',
        artifact: 'A form hook that two screens use.',
        practice: [
          { label: 'Centre a block of unknown size', path: '/css/coding/css-center-div-unknown-size' },
          { label: 'A reusable form hook', path: '/react/coding/react-reusable-form-hook' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'Two common algorithm tasks of 2026: try question 21 on paper first, and read our steps after that. Write it in code. In the evening, try question 22 (its steps are Premium), and repeat binary search.',
        artifact: 'Two solutions, each with one sentence on why it is right.',
        practice: [
          { label: 'The cheapest common level, and no two neighbours the same', path: '/javascript/coding/js-cheapest-level-and-no-two-adjacent' },
          { label: 'A priority queue, and two tasks that need it', path: '/javascript/coding/js-priority-queue-class' },
          { label: 'Three kinds of binary search', path: '/javascript/coding/js-binary-search-toolkit' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'JavaScript by hand: say what a piece of code with promises prints. Then write two tools that JavaScript normally gives you, a small one first.',
        artifact: 'Two functions that pass their checks.',
        practice: [
          { label: 'Promises inside promises: what is printed?', path: '/javascript/trivia/js-event-loop-nested-microtask-output' },
          { label: 'Write Promise.any', path: '/javascript/coding/js-promise-any' },
          { label: 'Write Promise.all', path: '/javascript/coding/js-promise-all' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'Questions from managers: answer questions 13, 15 and 16 aloud, one minute for each. Then prepare three of the behavioural questions.',
        artifact: 'Three answers and three stories, each of them timed.',
        practice: [
          { label: 'Make a page load faster', path: '/javascript/trivia/web-performance-optimize-load-time' },
          { label: 'Stories for behavioural questions', path: '/guides/behavioral/stories' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'A rehearsal of 90 minutes: take one build and one algorithm task that you have not solved yet, and follow the plan for the online test.',
        artifact: 'One finished build, one solved task, and the two things that cost you the most time.',
        practice: [
          { label: 'A search box with suggestions', path: '/react/coding/react-autocomplete-search-starter' },
          { label: 'The next greater value, with a stack', path: '/javascript/coding/js-next-greater-and-daily-temperatures' },
          { label: 'A running sum with two limits, and the calmest window of every size', path: '/javascript/coding/js-running-balance-and-calm-windows' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'FAQ',
    title: 'D. E. Shaw frontend interview FAQ',
    items: [
      {
        question: 'Which tools and languages does D. E. Shaw use for the test and the interviews?',
        answer:
          'Where accounts name a tool, it is HackerRank for the test, and its shared editor, CodePair, for the interviews. Some tests were supervised by webcam. One candidate of March 2026 could choose the language. For a Java job, the recruiter confirmed the language before the interview. No account says whether you may use AI tools or search the web, so ask before you start.',
      },
      {
        question: 'How hard are the algorithm tasks?',
        answer:
          'From easy to hard. The candidate with question 18 called that task easy. Five accounts from 2024 and 2026 rate their test tasks medium to hard. Questions 21 and 22 need sorting, counting and a good reason, but no rare method.',
      },
      {
        question: 'Is there a frontend system design interview at D. E. Shaw?',
        answer:
          'No frontend account has one. In other software jobs, candidates design the classes of a small system, and one candidate for a team lead job also planned a large one. The company names system design as a subject for one department in India, Front Office Technology.',
      },
      {
        question: 'How long does the D. E. Shaw interview process take?',
        answer:
          'The first contact came one or two months after the application. The first interview came between one week and two months after the test. If a recruiter writes to you, it can be only two weeks. Few accounts give dates.',
      },
      {
        question: 'Do I need to know finance?',
        answer: 'No account has a question about finance, but some open adverts in India name it as a plus.',
      },
      {
        question: 'Which frontend job is open at D. E. Shaw?',
        answer:
          'On 30 December 2026, we saw one with frontend in its title in India: Senior Member, Tech, in the Comply Tech team. It is in Gurugram, Hyderabad or Bengaluru, for people with two to four years of experience. TypeScript and React help, so prepare question 23 as well.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'Write a debounce function',
        description: 'The pause of a search box, without React.',
        path: '/javascript/coding/js-debounce',
      },
      {
        label: 'Only the latest call may answer',
        description: 'The other half of a search box: old answers stay out.',
        path: '/javascript/coding/js-take-latest',
      },
      {
        label: 'Keys in lists',
        description: 'Each list in these builds needs a good key.',
        path: '/react/trivia/react-keys-in-lists',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'Questions from frontend jobs come first, together with those from full-stack and Application Engineering jobs. The last three are mostly from other software jobs. Where an account gives just a topic, the question is our wording. The list shows years and leaves out the sources.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full practice set for this guide',
    copy:
      'Premium opens every locked question with its answer guide. It also opens the premium tasks, such as the file explorer and the shopping cart.',
    buttonLabel: 'Unlock the full practice set for this guide',
    src: 'company_preview_de-shaw',
  },
  about: [
    'D. E. Shaw frontend interview preparation',
    'Online tests with React and algorithm tasks',
    'React builds with custom hooks in an interview',
    'Algorithm interviews for frontend engineers',
  ],
  indexAnchorLabel: 'D. E. Shaw frontend interview questions',
};
