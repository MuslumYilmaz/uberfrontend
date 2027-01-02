import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Wix frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and the
 * prompts here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the questions were
 * collected. The research record is docs/references/company-questions/wix.md. Open sections (decoders, FAQ, free
 * practice, plan focus up to its colon) name a locked row by its topic only and never link its Premium task. Nothing here is a
 * leaked, confirmed or official Wix question. Short quotes come only from official pages of Wix.
 *
 * Each fact is told once. The three parts of a web interview and the task for tonight (with its reason): hero. Which locked
 * questions have a doubt: hero caveat. The reason for each mark: in the mark itself. Visitors cannot see the marks of locked rows,
 * so the hero caveat names these rows. How many accounts were read in full: sourceBoundary. Tests by year: last decoder;
 * the third process table has only the general form. AI: what Wix writes stands in the hero and in the take-home decoder; the FAQ says who reports it. Who should begin with which day: intro of the plan. Short
 * answers to the open theory rows: in the row itself; the fifth decoder asks two other small questions. Breadth-first search is
 * explained in the open row on a path in a graph, and the guide on the walk only names it. That the examples, times and plans are
 * ours: method note. All behavioural questions stand in the process entry; the guide has no drill.
 * Two rows have no guide of their own and name the question whose guide covers them (23 names 22, "A short class that changes
 * twice" names 10). Code stands between two lines of three backticks, and its lines are short enough for a phone; every block was
 * run. The numbers of rows in the text (plan day 5, short plan, hero caveat, sourceBoundary, those two rows, third process table)
 * follow the order of the rows: theory 14 to 19, algorithms 20 to 27.
 */
export const WIX_PREVIEW_TITLE = 'Wix Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const WIX_PREVIEW_H1 = 'Wix Frontend Interview Questions';
export const WIX_PREVIEW_DESCRIPTION =
  'Wix frontend interview guide: the online spreadsheet, small tools by hand, a take-home with AI, and {#questions} reported questions.';
export const WIX_PREVIEW_CANONICAL_PATH = '/companies/wix/preview';
export const WIX_PREVIEW_TRUST_NOTE =
  'People who had an interview at Wix reported these questions. The wording is ours, and so are the answer guides. This page has no connection with Wix, and the company has not confirmed anything on it.';

export const WIX_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'wix',
  label: 'Wix',
  title: WIX_PREVIEW_TITLE,
  h1: WIX_PREVIEW_H1,
  description: WIX_PREVIEW_DESCRIPTION,
  canonicalPath: WIX_PREVIEW_CANONICAL_PATH,
  trustNote: WIX_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Wix frontend prep guide',
    subtitle: 'A Wix frontend interview has three main parts: a technical interview in JavaScript, a take-home and a design interview. For the design interview, prepare an online spreadsheet, the first question below. In October 2025, Wix wrote that its take-homes are now too large to finish without an AI tool. Tonight, write a function that lets another function run only three times. This is our own exercise, but seven accounts since 2024 name a small tool of the same kind (questions 4 to 8). The task and our code are open under "Write the tool yourself".',
    caveat: 'Of the {#reports} accounts, 35 are from people who applied for a web, frontend or full-stack job, 19 of them since 2022. All accounts since 2022 are from Israel. Nobody was asked about CSS, accessibility or TypeScript, and only one question is about React theory, from 2018. Ten questions are marked (uncertain), with the reason. Six of them are locked: 2, 3, 6, 20, 28 and "A short class that changes twice".',
    chips: [
      '{#questions} reported questions',
      '{#reports} public reports, 2017–2026',
      'Full practice set requires Premium',
    ],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'Web and frontend jobs:',
      'Day one: write memoize, the promise queue, the chain of calls, the four list helpers and one small class. In the evening, answer questions 14 to 19 aloud.',
      'Day two: build the menu or the test library with an AI tool, in three hours. Then explain each part to somebody.',
      'Day three: design the spreadsheet on paper, with our plan for the 90 minutes. Then solve one tree, one grid and one formula.',
      'Students and juniors:',
      'Day one: two grids and a formula. Day two: a small class, and then a new rule for it. Day three: four tasks in two hours, and one bug with an AI tool.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much we could read, and what to ask your recruiter',
    paragraphs: [
      'We read 61 of the {reports} accounts in full. For the other twelve we had only extracts, and questions 2, 3, 5 to 8, 14 and 23 stand on these alone. Two accounts can come from one person, so there may be fewer candidates than reports.',
      'Three questions for your recruiter: Is there a test before the first interview, and on which site? Is the design interview about a new system, or about my own work? Which language may I use for the algorithm tasks?',
    ],
  },
  roundSpotlights: [
    {
      id: 'the-spreadsheet-interview',
      kicker: 'Round decoder',
      title: 'The design interview: follow one change through a spreadsheet',
      lede: [
        'Wix writes that the design interview takes 90 minutes. This is how we would divide them.',
      ],
      facts: [
        { label: 'Minutes 1 to 10', value: 'Ask how many cells are filled, how many people work at the same time, and what you may leave out.' },
        {
          label: 'Minutes 11 to 30',
          value: 'Draw three cells, and tell one change aloud. Our example is an order for a bakery: `A1` is the price of a loaf, `B1` the number of loaves, and `C1` holds `=A1*B1`. Somebody types a new price.',
        },
        {
          label: 'What you could say',
          value: '"The new price is a plain number, so I store it in `A1`. I do not search the whole sheet for formulas that need it. Each cell has a list of the cells that read it, and for `A1`, this list holds only `C1`. So I work out `C1` again, with the new price and the old number of loaves. The list of `C1` is empty, so the work ends here. Each cell on the screen listens to its own value, so only `A1` and `C1` render again. At the same time, the browser sends one small message to the server: this cell, this new price. The server passes it on to the other people. Nobody sends the result, because each browser has the formula and works out `C1` itself."',
        },
        {
          label: 'Minutes 31 to 55',
          value: 'Go on to a large sheet: render only the cells on the screen, and work out a formula after all those that it needs.',
        },
        {
          label: 'Minutes 56 to 80',
          value: 'Go through what can go wrong: a formula that leads back to itself, a division by zero, a text in place of a number, and an old edit from a browser without a network.',
        },
        { label: 'Minutes 81 to 90', value: 'Name the limit: how many cells and people your design can take.' },
        { label: 'If they ask for undo', value: 'Keep the old content of the cell with each edit. Undo sends it as a new edit, so the others see it too.' },
      ],
      practiceLink: { label: 'Practise: design an online spreadsheet, with our own numbers (free)', path: '/system-design/online-spreadsheet' },
      processLink: { label: 'See the design interview in the reported process', fragment: 'wix-interview-process-1-stage-design-interview' },
    },
    {
      id: 'write-the-tool-yourself',
      kicker: 'Round decoder',
      title: 'Write the tool yourself: three questions before you type',
      lede: [
        'Most of us import a queue, a cache or a test library, but candidates at Wix had to write them. The accounts hardly name any rules, so ask for them first.',
      ],
      facts: [
        { label: 'Equal calls', value: 'Is `save(7)` the same call as `save(\'7\')`? This decides the key of a cache.' },
        { label: 'The end', value: 'Does it stop after a number of calls, after some time, or when nothing is left?' },
        { label: 'Errors', value: 'Does a failed call count, and does the caller see the error?' },
        {
          label: 'Our example',
          value: 
            'With `atMost(3, sendCode)`, you can send a code by text message three times. After that, each call returns the last result. A call that fails does not count.\n' +
            '```\n' +
            'function atMost(times, fn) {\n' +
            '  let used = 0;\n' +
            '  let last;\n' +
            '  return function (...args) {\n' +
            '    if (used >= times) return last;\n' +
            '    used++;\n' +
            '    try {\n' +
            '      last = fn.apply(this, args);\n' +
            '    } catch (error) {\n' +
            '      used--;\n' +
            '      throw error;\n' +
            '    }\n' +
            '    Promise.resolve(last)\n' +
            '      .catch(() => used--);\n' +
            '    return last;\n' +
            '  };\n' +
            '}\n' +
            '```',
        },
        {
          label: 'What to explain',
          value: 'Count first, because `fn` may call the limited function. If the call throws, `catch` gives the try back. If the promise fails later, the line with `Promise.resolve` does it. This line also marks the error as handled, so a caller who ignores the result gets no warning.',
        },
        {
          label: 'Its limits',
          value: 'While the service is down, nothing stops further calls. After a timeout, the message may still have gone out, so then count the try.',
        },
      ],
      practiceLink: { label: 'Practise: write debounce, with exact rules (free)', path: '/javascript/coding/js-debounce' },
      processLink: { label: 'See the technical interview in the reported process', fragment: 'wix-interview-process-1-stage-technical-interview' },
    },
    {
      id: 'the-take-home-with-an-ai-tool',
      kicker: 'Round decoder',
      title: 'The take-home with an AI tool: the code is still yours',
      lede: [
        'Wix writes that using AI in its take-homes "isn\'t optional", and that the new ones ask for more code in the same time. Our newest account of a web take-home is from 2024, so no candidate has described the new size yet.',
      ],
      facts: [
        {
          label: 'Before you start',
          value: 'Ask how many hours are planned, which tools you may use, and whether somebody will go through the code with you.',
        },
        { label: 'The first 30 minutes', value: 'Write one page without the tool: the parts, the data, and what you leave out.' },
        {
          label: 'The build',
          value: 'Give the tool one part at a time, and say what it must not touch. For example: "Write the function that sorts the bookings by night. Here are the types. Change no other file." Read and run each result.',
        },
        {
          label: 'The last hour',
          value: 'Rewrite or delete each line that you cannot explain. Wix gives the same advice: "never submit code you don\'t fully understand".',
        },
        {
          label: 'Three notes for the talk',
          value: 'Where was the tool wrong? Where did you choose another way, and why? What would you do with one more day?',
        },
      ],
      practiceLink: { label: 'Practise: finish a given React app (free)', path: '/react/coding/react-finish-the-piano-guide' },
      processLink: { label: 'See what Wix writes about this step', fragment: 'wix-interview-process-2-stage-take-home-code-test' },
    },
    {
      id: 'the-ninety-minutes-with-two-developers',
      kicker: 'Round decoder',
      title: '90 minutes with two developers: how to start, and two quick questions',
      lede: [
        'Cover each answer below, and say your own aloud first.',
      ],
      facts: [
        {
          label: 'The first two minutes',
          value: 'Say what you build now, who uses it, and one decision that was yours. Then let them choose where to go on.',
        },
        {
          label: 'Quick 1',
          value: 
            'What does it print?\n' +
            '```\n' +
            'console.log(typeof ring, typeof bell);\n' +
            'var ring = () => \'ring\';\n' +
            'function bell() {}\n' +
            '```\n' +
            'It prints undefined and function. The name `ring` exists from the start, but its value comes later. A function declaration is ready at once.',
        },
        {
          label: 'Quick 2',
          value: 
            'Does it print true twice?\n' +
            '```\n' +
            'const lamp = {\n' +
            '  isLamp() { return this === lamp; },\n' +
            '};\n' +
            'const { isLamp } = lamp;\n' +
            'console.log(lamp.isLamp(), isLamp());\n' +
            '```\n' +
            'No, it prints true and false. The call decides what `this` is, and in the second call, no object stands in front of the function. `isLamp.bind(lamp)` would keep it.',
        },
      ],
      practiceLink: { label: 'Practise: why "this" is undefined in a callback (free)', path: '/javascript/trivia/js-this-keyword' },
      processLink: { label: 'See the technical interview in the reported process', fragment: 'wix-interview-process-1-stage-technical-interview' },
    },
    {
      id: 'tests-for-juniors-and-students',
      kicker: 'Round decoder',
      title: 'Tests for students and juniors, year by year',
      lede: [
        'The test has changed often, so ask which form is used now.',
      ],
      facts: [
        {
          label: 'Enter, for students',
          value: '2023: four hours to finish a small site in React and Node. 2024: five algorithm tasks in three hours. 2025: four tasks in two hours.',
        },
        {
          label: 'Kickstart (2024) and Boost (2025)',
          value: 'Two hours in person, with four algorithm tasks. Kickstart was for people with up to two years of experience, and Boost for two to four.',
        },
        { label: 'KickstartX (2026)', value: 'Ten questions in two hours. In the last part, you had to fix bugs in an app with an AI tool.' },
        {
          label: 'How to use the time',
          value: 'Read all tasks first, and begin with the easiest. In June 2025, one student wrote that you do not have to solve all of them.',
        },
      ],
      practiceLink: { label: 'Practise: tasks on a grid (free)', path: '/javascript/coding/js-grid-steps-groups-and-spread' },
      processLink: { label: 'See the first test in the reported process', fragment: 'wix-interview-process-3-stage-first-test' },
    },
  ],
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro: 'The first question and the locked ones have a guide: a task, questions to ask, the steps of a good answer, and one case that breaks a common solution. Two locked questions share the guide of another one. We made up the tasks, the names and the data.',
    itemListName: 'Wix frontend interview answer guides',
    items: [
      {
        id: 'from-the-key-press-to-the-last-cell',
        title: 'An online spreadsheet: from the key press to the last cell',
        statement: 'Our example: a theatre group plans its tour in a sheet with 300 rows and 40 columns. Five people are online. `C5` holds `=B5*2`, and `D9` holds `=B5+C5`. Somebody types a new number into `B5`. Explain what follows.',
        whatThisMeasures: 'Can you follow one change through the whole app, and give a reason for each decision?',
        clarifyFirst: [
          'How many cells are filled, and how many people type at the same time?',
          'What should I go into: formulas, rendering, or working together?',
          'Must it work while the network is gone?',
        ],
        strongAnswer: [
          'Store only filled cells, in a `Map` from the id to `{ typed, value }`. The server gets what was typed, and each browser works out the value itself.',
          'Keep a list for each cell: which cells read it? We call it `usedBy`, and for `B5`, it holds `C5` and `D9`. A sum such as `=SUM(B1:B300)` reads 300 cells, so it stands in 300 lists, also in those of empty cells. When a formula changes, take it out of its old lists first.',
          'Work out only what depends on `B5`, and each cell after all those that it needs. So visit the readers first, note a cell when they are done, and turn the list round at the end. This is a topological sort, and `recalcOrder([\'B5\'], usedBy)` gives B5, C5, D9:\n' +
            '```\n' +
            'function recalcOrder(changed, usedBy) {\n' +
            '  const seen = new Set();\n' +
            '  const order = [];\n' +
            '\n' +
            '  function visit(cell) {\n' +
            '    if (seen.has(cell)) return;\n' +
            '    seen.add(cell);\n' +
            '    const next = usedBy.get(cell) ?? [];\n' +
            '    next.forEach(visit);\n' +
            '    order.push(cell);\n' +
            '  }\n' +
            '\n' +
            '  changed.forEach(visit);\n' +
            '  return order.reverse();\n' +
            '}\n' +
            '```',
          'A cycle is a formula that leads back to itself. Before you save `=D9` in `B5`, call the same function for `B5`. `D9` is in the result, so refuse the formula. The server checks again, in its own order: if one person types `=B1` into `A1` while another types `=A1` into `B1`, each browser finds no cycle, and the server refuses the second edit. That browser takes it back, and works out the cells again. A chain of several thousand cells needs a loop, or the stack overflows.',
          'Render only what is on the screen (virtualization): 30 rows and 12 columns are 360 cells in place of 12,000. Each visible cell listens to its own value, so this change renders at most three of them.',
          'Two people can change the same cell. If both are online, the last edit at the server wins. If one was offline, the waiting edit carries the version of the cell that this person saw. If the cell has changed since, the app shows both values and asks.',
        ],
        commonMiss: 'You work out the cells in the order in which you find them. If `D9` comes before `C5`, it uses the old `C5` and shows a wrong number.',
        resourceLabel: 'Show 10,000 rows with twenty nodes in the DOM (free)',
        resourcePath: '/react/coding/react-virtualized-list-recycling',
      },
      {
        id: 'the-same-tree-twice',
        title: 'A menu of any depth, in two versions',
        statement: 'Show the lines, the parts of lines and the stations of a railway as a menu. The data is nested, as `{ id, name, children }`. Write it first with a component that calls itself, and then without recursion.',
        whatThisMeasures: 'The same problem in two ways, and a clear view of when each one is better.',
        clarifyFirst: [
          'Can two entries have the same name?',
          'How many entries can there be: 50 or 50,000?',
        ],
        strongAnswer: [
          'The state is one `Set` in the parent, with the ids of the open branches. Change it with a copy, `new Set(open)`, or React sees no difference.',
          'The recursive version shows one level and calls itself for each open branch:\n' +
            '```\n' +
            'function Branch({ items, open, toggle }) {\n' +
            '  const entry = (item) => (\n' +
            '    <li key={item.id}>\n' +
            '      {item.children?.length ? (\n' +
            '        <button\n' +
            '          aria-expanded={open.has(item.id)}\n' +
            '          onClick={() => toggle(item.id)}\n' +
            '        >\n' +
            '          {item.name}\n' +
            '        </button>\n' +
            '      ) : item.name}\n' +
            '      {open.has(item.id) && (\n' +
            '        <Branch\n' +
            '          items={item.children ?? []}\n' +
            '          open={open}\n' +
            '          toggle={toggle}\n' +
            '        />\n' +
            '      )}\n' +
            '    </li>\n' +
            '  );\n' +
            '  return <ul>{items.map(entry)}</ul>;\n' +
            '}\n' +
            '```',
          'Without recursion, work out the visible rows first, with a stack of your own. The children go onto it in reverse, because the last one comes off first:\n' +
            '```\n' +
            'function visibleRows(items, open) {\n' +
            '  const rows = [];\n' +
            '  const stack = [];\n' +
            '  const add = (list, depth) => {\n' +
            '    const turned = [...list].reverse();\n' +
            '    for (const item of turned) {\n' +
            '      stack.push({ item, depth });\n' +
            '    }\n' +
            '  };\n' +
            '\n' +
            '  add(items, 0);\n' +
            '  while (stack.length > 0) {\n' +
            '    const { item, depth } = stack.pop();\n' +
            '    rows.push({ item, depth });\n' +
            '    if (open.has(item.id)) {\n' +
            '      add(item.children ?? [], depth + 1);\n' +
            '    }\n' +
            '  }\n' +
            '  return rows;\n' +
            '}\n' +
            '```',
          'One `map` then shows the rows, and `depth` sets the space on the left. With thousands of rows, you can render only those on the screen. The recursive version is shorter and gives real nested lists.',
          'For a screen reader, flat rows need the roles `tree` and `treeitem`, `aria-level`, `aria-expanded` on each branch, and the arrow keys. If some rows are not rendered, add `aria-setsize` and `aria-posinset`.',
        ],
        commonMiss: 'You keep the open branches by name. But two lines have a part called Central, so one click opens both.',
        resourceLabel: 'Build a tree from a flat list (free)',
        resourcePath: '/javascript/coding/js-build-tree-from-flat-list',
      },
      {
        id: 'collect-first-run-later',
        title: 'A small test library',
        statement: 'Write `describe`, `it` and `expect`, as in Jest, and a report that names each failed test.',
        whatThisMeasures: 'Do you know what happens between `it` and the green line in the report?',
        clarifyFirst: [
          'May a test be asynchronous?',
          'Should one failed test stop the others?',
        ],
        strongAnswer: [
          'There are three jobs: collecting the tests, running them, and comparing two values. The function in `describe` runs at once, but `it` only stores its function for later:\n' +
            '```\n' +
            'const tests = [];\n' +
            'const path = [];\n' +
            '\n' +
            'function describe(name, fn) {\n' +
            '  path.push(name);\n' +
            '  try { fn(); }\n' +
            '  finally { path.pop(); }\n' +
            '}\n' +
            '\n' +
            'function it(name, fn) {\n' +
            '  const full = [...path, name].join(\' > \');\n' +
            '  tests.push({ name: full, fn });\n' +
            '}\n' +
            '```',
          'Running goes through the list, one test after the other:\n' +
            '```\n' +
            'async function run() {\n' +
            '  const list = [];\n' +
            '  for (const { name, fn } of tests) {\n' +
            '    try {\n' +
            '      await fn();\n' +
            '      list.push({ name, ok: true });\n' +
            '    } catch (error) {\n' +
            '      list.push({ name, ok: false, error });\n' +
            '    }\n' +
            '  }\n' +
            '  return list;\n' +
            '}\n' +
            '```',
          'A test fails when it throws. So `expect` only has to throw, and `run` catches the error:\n' +
            '```\n' +
            'import { inspect } from \'node:util\';\n' +
            '\n' +
            'const expect = (value) => ({\n' +
            '  toBe(wanted) {\n' +
            '    if (Object.is(value, wanted)) return;\n' +
            '    throw new Error(\n' +
            '      `Expected ${inspect(wanted)}, ` +\n' +
            '      `got ${inspect(value)}`,\n' +
            '    );\n' +
            '  },\n' +
            '});\n' +
            '```',
          'With `inspect` from Node.js, the message tells 5 from "5", and `NaN` from `null`. Be ready to add `toEqual`, which compares two objects key by key, on all levels.',
          'Give each test a time limit with `Promise.race`. Otherwise, one promise that never settles can end Node.js without a report and with exit code 0, like success. So set `process.exitCode = 1` before the first test, and back to 0 when all have passed.',
          'Test your library too, with at least one test that must fail.',
        ],
        commonMiss: 'With `tests.forEach(async ({ fn }) => …)`, nobody waits for the asynchronous tests. The ones that fail are missing from the report, so everything looks green.',
        resourceLabel: 'Write a spy: a function that records its calls (free)',
        resourcePath: '/javascript/coding/js-create-spy-function',
      },
      {
        id: 'how-does-the-chain-end',
        title: 'Adding in a chain of calls',
        statement: '`weigh(4)(9)(6)` should give 19. Write `weigh`.',
        whatThisMeasures: 'Do you ask before you type, and can you explain a closure with your own code?',
        clarifyFirst: [
          'How does the chain end: after a fixed number of calls, with an empty call, or not at all?',
          'May one call have several numbers?',
        ],
        strongAnswer: [
          'For exactly two calls, one line is enough: `const weigh = (a) => (b) => a + b`.',
          'With an empty call at the end, as in `weigh(4)(9)(6)()`, each call returns a new function with its own total:\n' +
            '```\n' +
            'function weigh(total) {\n' +
            '  return (next) =>\n' +
            '    next === undefined\n' +
            '      ? total\n' +
            '      : weigh(total + next);\n' +
            '}\n' +
            '```',
          'Without it, the result has to be a function and a number at once. When JavaScript needs a simple value from an object, it looks for `Symbol.toPrimitive`:\n' +
            '```\n' +
            'function weigh(total) {\n' +
            '  const add = (x) => weigh(total + x);\n' +
            '  add[Symbol.toPrimitive] = () => total;\n' +
            '  return add;\n' +
            '}\n' +
            '\n' +
            'weigh(4)(9)(6) + 1; // 20\n' +
            '```',
          'Say the limits aloud: `console.log(weigh(4)(9))` prints a function, and `weigh(4)(9) === 13` is false, because neither of them converts anything. Write `Number(weigh(4)(9))`.',
        ],
        commonMiss: 'One `let total` is shared by all calls. After `const box = weigh(6)`, `box(1)()` gives 7. But `box(2)()` then gives 9 in place of 8.',
        resourceLabel: 'What a closure keeps (free)',
        resourcePath: '/javascript/trivia/js-closures',
      },
      {
        id: 'the-key-is-your-decision',
        title: 'memoize: when are two calls the same?',
        statement: '`route(from, to, avoid)` takes half a second, and `avoid` is a list of roads. The second equal call should answer at once.',
        whatThisMeasures: 'Do you know the cases in which your key fails?',
        clarifyFirst: [
          'Can arguments be objects, and are two equal objects the same call?',
          'Will it wrap a method that uses `this`?',
        ],
        strongAnswer: [
          'Only the key needs a decision, so give the caller a way to change it:\n' +
            '```\n' +
            'const asText = (...args) =>\n' +
            '  JSON.stringify(args);\n' +
            '\n' +
            'function memoize(fn, toKey = asText) {\n' +
            '  const cache = new Map();\n' +
            '  return function (...args) {\n' +
            '    const key = toKey(...args);\n' +
            '    if (cache.has(key)) {\n' +
            '      return cache.get(key);\n' +
            '    }\n' +
            '    const result = fn.apply(this, args);\n' +
            '    cache.set(key, result);\n' +
            '    return result;\n' +
            '  };\n' +
            '}\n' +
            '```',
          'Ask the cache with `has`, because a result can be 0 or `undefined`.',
          'Say where JSON fails as a key. `undefined`, `NaN` and `null` share one result, and so do a `Map`, a `Set` and `{}`. `{ a, b }` and `{ b, a }` get two keys, and a `BigInt` throws. The order of the roads does not matter here, so let `toKey` call `asText` with a sorted copy, `avoid.toSorted()`.',
          '`this` is not part of the key. So if you wrap a method, give each object its own cache, for example in a `WeakMap`.',
          'Set a limit, such as 500 results. If you delete a key and set it again at each hit, the first key of the `Map` is the one not used for longest. This is an LRU cache.',
          'If `fn` throws, nothing is stored. But a promise that fails would stay. So after `cache.set`, delete its key, unless a newer result is there:\n' +
            '```\n' +
            'if (result instanceof Promise) {\n' +
            '  result.catch(() => {\n' +
            '    if (cache.get(key) === result) {\n' +
            '      cache.delete(key);\n' +
            '    }\n' +
            '  });\n' +
            '}\n' +
            '```',
        ],
        commonMiss: '`args.join()` looks like a good key, but it writes lists without brackets. So `fn([1, 2], 3)` and `fn(1, [2, 3])` both get "1,2,3", and the second call receives the result of the first.',
        resourceLabel: 'An LRU cache, written by hand (free)',
        resourcePath: '/javascript/coding/js-create-lru-cache',
      },
      {
        id: 'ask-for-functions-not-promises',
        title: 'A queue for promises',
        statement: '`queue.add(job)` returns a promise for the result of this job. The jobs print labels, one at a time, and a label that fails must not stop the next one.',
        whatThisMeasures: 'Do you know when the work behind a promise starts, and what one error does to the rest?',
        clarifyFirst: [
          'Do I get promises, or functions that return a promise?',
          'How many jobs may run at the same time?',
        ],
        strongAnswer: [
          'The first question matters most. The work behind a promise has already started, so a queue cannot hold it back. Ask for functions:\n' +
            '```\n' +
            'class Queue {\n' +
            '  waiting = [];\n' +
            '  busy = 0;\n' +
            '\n' +
            '  constructor(limit = 1) {\n' +
            '    this.limit = limit;\n' +
            '  }\n' +
            '\n' +
            '  add(job) {\n' +
            '    return new Promise((done, fail) => {\n' +
            '      const entry = { job, done, fail };\n' +
            '      this.waiting.push(entry);\n' +
            '      this.next();\n' +
            '    });\n' +
            '  }\n' +
            '\n' +
            '  async next() {\n' +
            '    if (this.busy === this.limit) return;\n' +
            '    const entry = this.waiting.shift();\n' +
            '    if (!entry) return;\n' +
            '    this.busy++;\n' +
            '    try {\n' +
            '      entry.done(await entry.job());\n' +
            '    } catch (error) {\n' +
            '      entry.fail(error);\n' +
            '    }\n' +
            '    this.busy--;\n' +
            '    this.next();\n' +
            '  }\n' +
            '}\n' +
            '```',
          '`done` and `fail` are stored with the job, so each caller gets the right answer. `this.busy--` also runs after an error, so the next label is printed.',
          'With `new Queue(3)`, three jobs run side by side.',
        ],
        commonMiss: 'You write `queue.add(print(label))` and forget the `() =>`. All labels start at once, and the queue rejects with "entry.job is not a function".',
        resourceLabel: 'Promise chains and async/await (free)',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'three-helpers-from-one',
        title: 'List helpers: some, every, none and negate',
        statement: '`plants` is `[{ name: \'fern\', days: 9 }, { name: \'ivy\', days: 2 }]`, and the test `dry` is true after more than seven days without water. So `some(plants, dry)` is true and `every(plants, dry)` is false. Write all four helpers.',
        whatThisMeasures: 'Three details: the early stop, the empty list and `this`.',
        clarifyFirst: [
          'May the list also be an object, as in Lodash?',
          'Does the test get the index too?',
        ],
        strongAnswer: [
          'Write `some` as a loop, because it has to stop at the first hit. `none` and `every` follow from it:\n' +
            '```\n' +
            'function some(list, test) {\n' +
            '  for (let i = 0; i < list.length; i++) {\n' +
            '    const hit = test(list[i], i, list);\n' +
            '    if (hit) return true;\n' +
            '  }\n' +
            '  return false;\n' +
            '}\n' +
            '\n' +
            'function negate(test) {\n' +
            '  return function (...args) {\n' +
            '    return !test.apply(this, args);\n' +
            '  };\n' +
            '}\n' +
            '\n' +
            'const none = (list, test) =>\n' +
            '  !some(list, test);\n' +
            'const every = (list, test) =>\n' +
            '  none(list, negate(test));\n' +
            '```',
          '`negate` returns a normal function, not an arrow function. So `this` and all arguments reach the original test.',
          'For an empty list, `some` gives false, but `none` and `every` give true.',
        ],
        commonMiss: '`!every(list, test)` reads like "none". But the fern is dry and the ivy is not, so `every` is false, and this `none` claims that no plant is dry.',
        resourceLabel: 'Write includes, forEach, map and reduce by hand (free)',
        resourcePath: '/javascript/coding/js-includes-and-array-callbacks',
      },
      {
        id: 'three-that-belong-together',
        title: 'A matching game in React',
        statement: 'Nine cards lie in mixed order, such as `{ word: \'owl\', group: \'night\' }`, and three of them belong together. A right group turns grey. Three wrong cards stay marked until the next click.',
        whatThisMeasures: 'The choice of a state that is enough for all rules, without a flag for each new one.',
        clarifyFirst: [
          'May the player take back a card?',
          'Can a word stand on two cards?',
        ],
        strongAnswer: [
          'Store positions, not words, because the same word can stand on two cards. One function then answers every click:\n' +
            '```\n' +
            'function click(state, i) {\n' +
            '  const { cards, chosen, found } = state;\n' +
            '  if (found.includes(i)) return state;\n' +
            '\n' +
            '  const before =\n' +
            '    chosen.length === 3 ? [] : chosen;\n' +
            '  const next = before.includes(i)\n' +
            '    ? before.filter((c) => c !== i)\n' +
            '    : [...before, i];\n' +
            '  const { group } = cards[i];\n' +
            '  const right = next.length === 3 &&\n' +
            '    next.every(\n' +
            '      (c) => cards[c].group === group,\n' +
            '    );\n' +
            '\n' +
            '  if (!right) {\n' +
            '    return { ...state, chosen: next };\n' +
            '  }\n' +
            '  return {\n' +
            '    ...state,\n' +
            '    chosen: [],\n' +
            '    found: [...found, ...next],\n' +
            '  };\n' +
            '}\n' +
            '```',
          'In the component, `useState` holds this object, and each card is a `<button>` that calls `setState((old) => click(old, i))`. A chosen card gets `aria-pressed`, and a found one `aria-disabled`, because `disabled` would take the focus away.',
          'Mix the cards once, when you create the state, or they jump at each render.',
        ],
        commonMiss: 'You add a flag `wrong`, and forget to reset it in one place. You need none: if three cards are still chosen, they are wrong.',
        resourceLabel: 'Minesweeper: a game with states for each cell (free)',
        resourcePath: '/react/coding/react-minesweeper',
      },
      {
        id: 'one-place-decides',
        title: 'A class that survives the second question',
        statement: 'Our example is a café with stamp cards: each coffee brings a stamp, and ten stamps pay for a free coffee. Write a class with `stamp(card)` and `redeem(card)`. Then comes the second question: "Stamps run out after a year."',
        whatThisMeasures: 'Does each rule stand in one place, so that the second question changes one method and not three?',
        clarifyFirst: [
          'Which stamps go first when a card has more than ten?',
          'What should `redeem` return when there are too few?',
        ],
        strongAnswer: [
          'One private method decides which stamps count, and both public ones ask it:\n' +
            '```\n' +
            'class StampCards {\n' +
            '  #days = new Map();\n' +
            '\n' +
            '  constructor(today) {\n' +
            '    this.today = today;\n' +
            '  }\n' +
            '\n' +
            '  stamp(card) {\n' +
            '    const days = this.#valid(card);\n' +
            '    this.#days.set(\n' +
            '      card,\n' +
            '      [...days, this.today()],\n' +
            '    );\n' +
            '  }\n' +
            '\n' +
            '  redeem(card) {\n' +
            '    const days = this.#valid(card);\n' +
            '    if (days.length < 10) return false;\n' +
            '    this.#days.set(card, days.slice(10));\n' +
            '    return true;\n' +
            '  }\n' +
            '\n' +
            '  #valid(card) {\n' +
            '    return this.#days.get(card) ?? [];\n' +
            '  }\n' +
            '}\n' +
            '```',
          'The second question then changes only this method:\n' +
            '```\n' +
            '#valid(card) {\n' +
            '  const days = this.#days.get(card) ?? [];\n' +
            '  const today = this.today();\n' +
            '  return days\n' +
            '    .filter((day) => today - day < 365);\n' +
            '}\n' +
            '```',
          '`slice(10)` uses up the oldest stamps first, because they would run out first.',
          '`today` is a function that gives the number of the day. It comes from outside, so a test can jump a year ahead.',
        ],
        commonMiss: '`redeem` counts the stamps by itself. After the change, only `stamp` leaves out the old ones, so ten stamps from two years ago still pay for a coffee.',
        resourceLabel: 'A store whose entries run out (free)',
        resourcePath: '/javascript/coding/js-storage-ttl-cache',
      },
      {
        id: 'one-method-in-a-given-class',
        title: 'One more method in a given class',
        statement: 'Scales in a cheese cellar measure all the time, but the office wants to hear only of changes of more than 20 grams. You get a class `Office`, and its `send` posts a list of values and returns a promise. Add `report(scale, grams)`. Then somebody asks: "What happens with ten thousand scales?"',
        whatThisMeasures: 'Do you see what your method does to the server?',
        clarifyFirst: [
          'What do I compare with: the last value sent, or the last one measured?',
          'What happens to a value when the request fails?',
        ],
        strongAnswer: [
          'Compare with the last value that you passed on, and collect the new ones in a `Map`, which keeps only the newest value of each scale. Only `send` was given:\n' +
            '```\n' +
            'class Office {\n' +
            '  last = new Map();\n' +
            '  waiting = new Map();\n' +
            '  sending = false;\n' +
            '\n' +
            '  constructor(send) {\n' +
            '    this.send = send;\n' +
            '  }\n' +
            '\n' +
            '  report(scale, grams) {\n' +
            '    const before =\n' +
            '      this.last.get(scale) ?? Infinity;\n' +
            '    const step = Math.abs(grams - before);\n' +
            '    if (step <= 20) return;\n' +
            '    this.last.set(scale, grams);\n' +
            '    this.waiting.set(scale, grams);\n' +
            '  }\n' +
            '\n' +
            '  async flush() {\n' +
            '    if (this.sending) return;\n' +
            '    if (this.waiting.size === 0) return;\n' +
            '    this.sending = true;\n' +
            '    const group = this.waiting;\n' +
            '    this.waiting = new Map();\n' +
            '    try {\n' +
            '      await this.send([...group]);\n' +
            '    } catch {\n' +
            '      this.waiting = new Map([\n' +
            '        ...group,\n' +
            '        ...this.waiting,\n' +
            '      ]);\n' +
            '    }\n' +
            '    this.sending = false;\n' +
            '  }\n' +
            '}\n' +
            '```',
          'With `setInterval(() => office.flush(), 1000)`, ten thousand scales cost at most one request a second. This is called batching.',
          '`sending` lets only one request be on its way. Without it, an old value can arrive after a new one. But a request without an answer would stop everything, so a time limit must turn it into an error. The old request may still arrive, so number the groups, and let the server ignore older ones.',
          'After an error, the group goes back, and the timer tries again. Newer values win, because they come later in the new `Map`.',
        ],
        commonMiss: 'You compare with the last value measured. A cheese that dries loses five grams a day, so no step is larger than 20, and the office never hears of it.',
        resourceLabel: 'Try a request again, with a pause (free)',
        resourcePath: '/javascript/coding/js-retry-with-delay',
      },
      {
        id: 'five-boxes-and-one-request',
        title: 'Your own architecture, in five boxes',
        statement: 'Our example: last year, you rebuilt the booking page of a swimming school. The interviewer says: "Draw it, and tell me why it looks like this."',
        whatThisMeasures: 'Your own part in the decisions, and your view of the other choices.',
        clarifyFirst: [
          'Do you want the whole system, or mainly the frontend?',
          'May I leave out names?',
        ],
        strongAnswer: [
          'Draw five boxes: the app in the browser, the server that renders the page, its cache, the API, and the database. Write a real request on an arrow, such as `GET /courses?week=12`.',
          'Name one decision and its cost: "We render the list on the server, because parents find it with a search engine, and we keep the finished page for one minute. So the number of free places can be a minute old, and the booking checks it again."',
          'Name one number and how you measured it: "For three of four real visits, the LCP was at most 4.1 seconds, and 1.6 after the change." LCP is the time until the largest element shows.',
          'Prepare the next questions too. What if the API is down? "We go on showing the last finished page, with its time, and switch off the booking." And what would you change today?',
        ],
        commonMiss: 'You say only "we", and after ten minutes nobody knows what you did. Better: "The team chose React, and the cache was my idea."',
        resourceLabel: 'What you do first when you take over an old app (free)',
        resourcePath: '/javascript/trivia/web-take-over-legacy-app',
      },
      {
        id: 'now-soon-later',
        title: 'The order of asynchronous code',
        statement: 
          'In which order do the words appear?\n' +
          '```\n' +
          'console.log(\'door\');\n' +
          'setTimeout(() => console.log(\'lift\'), 0);\n' +
          '\n' +
          'async function climb() {\n' +
          '  console.log(\'stairs\');\n' +
          '  await null;\n' +
          '  console.log(\'roof\');\n' +
          '}\n' +
          '\n' +
          'climb();\n' +
          'Promise.resolve()\n' +
          '  .then(() => console.log(\'view\'));\n' +
          'console.log(\'street\');\n' +
          '```',
        whatThisMeasures: 'Do you have one rule that explains each line, or only a guess?',
        clarifyFirst: [
          'Do you want only the order, or the reason for each line?',
          'May I write down the waiting jobs while I think?',
        ],
        strongAnswer: [
          'The answer is door, stairs, street, roof, view, lift.',
          'First, the normal code runs to its end. That gives door, stairs and street, because an `async` function starts like any other. Only `await` stops it.',
          'The rest becomes a microtask, a small job that runs as soon as the current code has finished. All microtasks run in the order in which they were added: roof, then view.',
          'A timer comes after them, also with 0 milliseconds.',
        ],
        commonMiss: '"The function is `async`, so stairs comes after street." No: the word `async` delays nothing.',
        resourceLabel: 'Watch the event loop step by step (free)',
        resourcePath: '/javascript/trivia/js-event-loop',
      },
      {
        id: 'one-function-per-level',
        title: 'A formula in a string',
        statement: '`work(\'6 + 2*5 - 4/2\')` should give 14. Write `work` without `eval`.',
        whatThisMeasures: 'Can you turn a rule from school into code that is easy to change?',
        clarifyFirst: [
          'Are there brackets, or a minus in front of a number?',
          'Do the operators have the usual order?',
        ],
        strongAnswer: [
          'Cut the text into numbers and signs. Then write one function per level, and let the weak level ask the strong one for its values. This is a small recursive descent parser:\n' +
            '```\n' +
            'function work(text) {\n' +
            '  const parts =\n' +
            '    text.match(/\\d+(?:\\.\\d+)?|\\S/g) ?? [];\n' +
            '  let i = 0;\n' +
            '\n' +
            '  const level = (signs, next) => () => {\n' +
            '    let value = next();\n' +
            '    while (signs[parts[i]]) {\n' +
            '      const apply = signs[parts[i++]];\n' +
            '      value = apply(value, next());\n' +
            '    }\n' +
            '    return value;\n' +
            '  };\n' +
            '\n' +
            '  const number = () => {\n' +
            '    const part = parts[i++];\n' +
            '    if (!/^\\d/.test(part)) {\n' +
            '      throw new Error(`No number: ${part}`);\n' +
            '    }\n' +
            '    return Number(part);\n' +
            '  };\n' +
            '  const product = level({\n' +
            '    \'*\': (a, b) => a * b,\n' +
            '    \'/\': (a, b) => a / b,\n' +
            '  }, number);\n' +
            '  const sum = level({\n' +
            '    \'+\': (a, b) => a + b,\n' +
            '    \'-\': (a, b) => a - b,\n' +
            '  }, product);\n' +
            '\n' +
            '  const result = sum();\n' +
            '  if (i < parts.length) {\n' +
            '    throw new Error(`Left over: ${parts[i]}`);\n' +
            '  }\n' +
            '  return result;\n' +
            '}\n' +
            '```',
          'Brackets and a minus in front are two more cases in `number`. A `(` calls `sum`, and then the next part must be a `)`, or it throws. A `-` returns `-number()`.',
        ],
        commonMiss: 'You split the text at a minus and call the function again for the right side. Then `9-4-3` becomes 9 minus 1, which is 8. The right answer is 2, because operators of one level go from the left.',
        resourceLabel: 'Check the brackets of a text with a stack (free)',
        resourcePath: '/javascript/coding/js-valid-parentheses',
      },
      {
        id: 'with-and-without-a-parent',
        title: 'The closest shared ancestor, in two versions',
        statement: 'Take a hospital with departments inside departments. For two of them, find the smallest department that holds both. First each one knows its `parent`, and then only its `children`.',
        whatThisMeasures: 'Do you know what the link to the parent gave you, once it is taken away?',
        clarifyFirst: [
          'Can a node count as its own ancestor?',
          'Are both nodes surely in the tree?',
        ],
        strongAnswer: [
          'With a link to the parent, go up from the first node and remember the way. Then go up from the second node until you meet it:\n' +
            '```\n' +
            'function shared(a, b) {\n' +
            '  const above = new Set();\n' +
            '  for (let n = a; n; n = n.parent) {\n' +
            '    above.add(n);\n' +
            '  }\n' +
            '  for (let n = b; n; n = n.parent) {\n' +
            '    if (above.has(n)) return n;\n' +
            '  }\n' +
            '  return null;\n' +
            '}\n' +
            '```',
          'Without this link, start at the top, and let each child report what it has found:\n' +
            '```\n' +
            'function shared(node, a, b) {\n' +
            '  if ([a, b].includes(node)) return node;\n' +
            '  const hits = node.children\n' +
            '    .map((child) => shared(child, a, b))\n' +
            '    .filter(Boolean);\n' +
            '  if (hits.length > 1) return node;\n' +
            '  return hits[0] ?? null;\n' +
            '}\n' +
            '```',
          'If two children report something, the nodes are in different branches, and the current one is the answer. If only one child does, pass it on.',
          'The first version reads only the way up, so time and memory are O(depth). The second one may read the whole tree, which is O(n). It also returns the wrong node if one of the two is not in the tree.',
        ],
        commonMiss: 'The search starts one step too high, with `a.parent`. If the first node is itself the ancestor of the second one, you get the department above it.',
        resourceLabel: 'Walk through a tree level by level (free)',
        resourcePath: '/javascript/coding/js-tree-right-view-and-deepest-leaves',
      },
      {
        id: 'one-walk-for-mazes-and-graphs',
        title: 'One walk for a graph and for a grid',
        statement: 'Each chapter of a book names the ones that may come next: `{ fog: [\'tide\', \'reef\'], tide: [], reef: [\'fog\'], wreck: [\'tide\'] }`. Which chapters can a reader reach from `fog`?',
        whatThisMeasures: 'Do you see the graph behind a story, and can you use the same search for a grid?',
        clarifyFirst: [
          'Is yes or no enough, or do you want the shortest way?',
          'Can a link lead to a place that does not exist?',
        ],
        strongAnswer: [
          'Write the walk once. It only has to know the neighbours of a place:\n' +
            '```\n' +
            'function walk(start, next) {\n' +
            '  const from = new Map([[start, null]]);\n' +
            '  const queue = [start];\n' +
            '  for (const place of queue) {\n' +
            '    for (const n of next(place)) {\n' +
            '      if (from.has(n)) continue;\n' +
            '      from.set(n, place);\n' +
            '      queue.push(n);\n' +
            '    }\n' +
            '  }\n' +
            '  return from;\n' +
            '}\n' +
            '```',
          'For the book, call `walk(\'fog\', (name) => book[name] ?? [])`. The result has three chapters, because no way leads to `wreck`.',
          '`from.has(goal)` answers yes or no. For the shortest way, follow `from` back from the goal. It is the shortest, because this is a breadth-first search. Each place and each link is read once, so the time is O(places + links).',
          'The second step is a grid, such as the garden `[\'..#\', \'#..\', \'...\']`, in which `#` is a hedge. Give each cell a number, row by row. Then only the neighbours are new:\n' +
            '```\n' +
            'const width = garden[0].length;\n' +
            '\n' +
            'function near(cell) {\n' +
            '  const row = Math.floor(cell / width);\n' +
            '  const col = cell % width;\n' +
            '  const around = [\n' +
            '    [row - 1, col], [row + 1, col],\n' +
            '    [row, col - 1], [row, col + 1],\n' +
            '  ];\n' +
            '  const free = ([r, c]) =>\n' +
            '    garden[r]?.[c] === \'.\';\n' +
            '  return around\n' +
            '    .filter(free)\n' +
            '    .map(([r, c]) => r * width + c);\n' +
            '}\n' +
            '```',
          'Call `walk(0, near)` for the top left corner. With a plain `cell - 1`, the first cell of a row would lead to the end of the row above.',
        ],
        commonMiss: 'Marking a place only when it leaves the queue is too late. Until then, each neighbour adds it again. Without a second check, 12 by 12 open cells already make 2.7 million entries.',
        resourceLabel: 'Queue and stack in JavaScript (free)',
        resourcePath: '/javascript/trivia/js-queue-vs-stack',
      },
      {
        id: 'one-feature-through-all-parts',
        title: 'One feature through all parts of a site',
        statement: 'A table shows the telescopes of a club with their free nights. What is missing is the booking: a click on a free night takes it.',
        whatThisMeasures: 'Do you follow the pattern of the given code, or build your own beside it?',
        clarifyFirst: [
          'Which part matters most if my time runs out?',
          'May I install a package?',
        ],
        strongAnswer: [
          'First follow the table that works, from the component to the request, the route and the data. Then build one thin line through the same parts, without styling.',
          'The booking is the hardest step, because it can fail. The route in Express answers 201, or 409 if the night is gone, both with the nights that are still free.',
          'On the page, each telescope is a component with its `id` and three states: `nights`, `busy` and `note`. A click calls `book(night)`, and its first line stops a second one. The buttons get `aria-disabled={busy}`, because `disabled` would take the focus away:\n' +
            '```\n' +
            'async function book(night) {\n' +
            '  if (busy) return;\n' +
            '  const options = {\n' +
            '    method: \'POST\',\n' +
            '    headers: {\n' +
            '      \'Content-Type\': \'application/json\',\n' +
            '    },\n' +
            '    body: JSON.stringify({ night }),\n' +
            '  };\n' +
            '  setBusy(true);\n' +
            '  try {\n' +
            '    const response = await fetch(\n' +
            '      `/api/telescopes/${id}/bookings`,\n' +
            '      options,\n' +
            '    );\n' +
            '    const { ok, status } = response;\n' +
            '    if (!ok && status !== 409) {\n' +
            '      throw new Error(status);\n' +
            '    }\n' +
            '    const data = await response.json();\n' +
            '    setNights(data.freeNights);\n' +
            '    setNote(ok ? \'Booked\' : \'Gone\');\n' +
            '  } catch {\n' +
            '    setNote(\'Please try again\');\n' +
            '  } finally {\n' +
            '    setBusy(false);\n' +
            '  }\n' +
            '}\n' +
            '```',
          '`fetch` rejects neither for a 409 nor for a 500. But only a 409 means that the night is gone, and brings the new list. All other errors go to `catch`. After a booking, the button of this night is gone, so move the focus to the note.',
        ],
        commonMiss: 'In the route, you look for `t.id === req.params.id`. But a part of an address is text, so 7 is compared with "7", and no telescope is found.',
        resourceLabel: 'Load a list, with all its states (free)',
        resourcePath: '/react/coding/react-fetch-list-states',
      },
      {
        id: 'one-key-for-all-orders',
        title: 'Words with the same letters',
        statement: '`box.put(\'stone\')` and `box.put(\'notes\')` store two words, and `box.alike(\'onset\')` returns both.',
        whatThisMeasures: 'The choice of a key that makes the search one step long.',
        clarifyFirst: [
          'Should `alike` also return the word itself?',
          'Do capital letters and spaces count?',
        ],
        strongAnswer: [
          'Find a key that is the same for all orders of the letters. The sorted letters are the simplest one:\n' +
            '```\n' +
            'const keyOf = (word) =>\n' +
            '  [...word].sort().join(\'\');\n' +
            '\n' +
            'class WordBox {\n' +
            '  #groups = new Map();\n' +
            '\n' +
            '  put(word) {\n' +
            '    const key = keyOf(word);\n' +
            '    const group =\n' +
            '      this.#groups.get(key) ?? new Set();\n' +
            '    group.add(word);\n' +
            '    this.#groups.set(key, group);\n' +
            '  }\n' +
            '\n' +
            '  alike(word) {\n' +
            '    const key = keyOf(word);\n' +
            '    const group = this.#groups.get(key);\n' +
            '    return group ? [...group] : [];\n' +
            '  }\n' +
            '}\n' +
            '```',
          '`put` sorts the letters of one word, and `alike` then needs a single look into the `Map`. For k letters, the key costs O(k log k), or O(k) if you count the letters.',
          'To compare only two words, compare their keys, but check the lengths first.',
        ],
        commonMiss: 'You only check whether each letter of one word also occurs in the other. For "noon" and "only", this says yes, because nobody counts that "noon" needs two of each.',
        resourceLabel: 'A store with insert, remove and a random value (free)',
        resourcePath: '/javascript/coding/js-randomized-set',
      },
      {
        id: 'write-down-the-empty-places',
        title: 'A tree as a string',
        statement: '`load(save(tree))` should give back the same binary tree of numbers, with each node on its old side.',
        whatThisMeasures: 'Do you notice that a plain list of values loses the form of the tree?',
        clarifyFirst: [
          'Are the values numbers, or any text?',
          'Can a branch be very long?',
        ],
        strongAnswer: [
          'Write the node, then its left side, then its right side, and a sign for each missing child. So 5 with −2 on its left becomes `5 -2 - - -`. Read it back in the same order:\n' +
            '```\n' +
            'function save(tree) {\n' +
            '  const parts = [];\n' +
            '  const write = (node) => {\n' +
            '    parts.push(node ? node.value : \'-\');\n' +
            '    if (!node) return;\n' +
            '    write(node.left);\n' +
            '    write(node.right);\n' +
            '  };\n' +
            '  write(tree);\n' +
            '  return parts.join(\' \');\n' +
            '}\n' +
            '\n' +
            'function load(text) {\n' +
            '  const parts = text.split(\' \');\n' +
            '  let i = 0;\n' +
            '  const read = () => {\n' +
            '    const part = parts[i++];\n' +
            '    if (part === \'-\') return null;\n' +
            '    return {\n' +
            '      value: Number(part),\n' +
            '      left: read(),\n' +
            '      right: read(),\n' +
            '    };\n' +
            '  };\n' +
            '  return read();\n' +
            '}\n' +
            '```',
          'If the values can be any text, a space or a `-` breaks this. Then save the parts as a list with `JSON.stringify`, with `null` for a missing child.',
          'Each node is written and read once, so both functions take O(n) time. A very long branch can overflow the stack.',
        ],
        commonMiss: 'Without the signs, a 2 on the left of 5 and a 2 on the right of 5 give the same text.',
        resourceLabel: 'Unpack nested text into its parts (free)',
        resourcePath: '/javascript/coding/js-string-to-integer-and-nested-decode',
      },
      {
        id: 'one-cause-then-one-change',
        title: 'Fix a bug with an AI tool',
        statement: 'A gym shows its classes by day. You move the yoga class from Monday to Tuesday, and now it stands on both days.',
        whatThisMeasures: 'Do you understand the cause yourself, and can you explain it without the tool?',
        clarifyFirst: [
          'Will there be questions about my changes?',
          'Which tool do I get, or may I use my own?',
        ],
        strongAnswer: [
          'Repeat the bug yourself. Then ask the tool for the cause, not for a repair: "After a class moves from Monday to Tuesday, the Monday list still shows it. Which lines decide what Monday shows? Change nothing yet."',
          'Check its answer with one `console.log`. Here, the code calls `filter` for Monday, but nobody uses the list that it returns. Then take the smallest change:\n' +
            '```\n' +
            '- days[from].filter((c) => c.id !== id);\n' +
            '+ days[from] =\n' +
            '+   days[from].filter((c) => c.id !== id);\n' +
            '```',
          'Repeat your steps, and also move the class back. Note the cause and the change, because the questions may come when the code is closed.',
        ],
        commonMiss: 'You only hide the bug: the page filters out double names and keeps the last one. Monday looks right, but the class is still in its list. Move it back, and the page still shows it on Tuesday.',
        resourceLabel: 'Why a change in the copy also changes the original (free)',
        resourcePath: '/javascript/trivia/js-mutability-vs-immutability',
      },
      {
        id: 'keep-the-plan-between-calls',
        title: 'A function that is called again and again',
        statement: 'A game has a secret number between 1 and 500 and calls your function many times. Each call returns your next guess. The first call brings nothing, and each later one brings `\'higher\'` or `\'lower\'`.',
        whatThisMeasures: 'A plan that survives from one call to the next, although the game decides when your code runs.',
        clarifyFirst: [
          'May I keep a variable between two calls?',
          'Does the number of calls count?',
        ],
        strongAnswer: [
          'First return any allowed value, and print what comes in. The plan here is two borders. They stand outside the inner function, so they are still there in the next call:\n' +
            '```\n' +
            'function makePlayer(low, high) {\n' +
            '  let guess;\n' +
            '  return (answer) => {\n' +
            '    if (answer === \'higher\') {\n' +
            '      low = guess + 1;\n' +
            '    }\n' +
            '    if (answer === \'lower\') {\n' +
            '      high = guess - 1;\n' +
            '    }\n' +
            '    guess = Math.floor((low + high) / 2);\n' +
            '    return guess;\n' +
            '  };\n' +
            '}\n' +
            '```',
          'Each guess halves what is left, so nine calls are enough for 500 numbers.',
          'Each game gets a player of its own, `makePlayer(1, 500)`. With the borders at the top of the file, the second game would begin with those of the first.',
        ],
        commonMiss: 'The borders are set again in each call. After `\'higher\'`, the guess is 375. Then comes `\'lower\'`, the lower border is 1 again, and the next guess is 187, although the number is larger than 250.',
        resourceLabel: 'Binary search in three versions (free)',
        resourcePath: '/javascript/coding/js-binary-search-toolkit',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Wix frontend interview preparation plan',
    intro: 'Plan two hours a day, and three for the take-home on day 3. For a job in Ukraine, days 3, 4 and 7 matter most. Students and juniors begin with day 6, and then take days 1 and 2.',
    days: [
      {
        day: 'Day 1',
        focus: 'Small tools with exact rules: write memoize, the chain of calls and the four list helpers. Start each one with our three questions.',
        artifact: 'Six small functions with three tests each.',
        practice: [
          { label: 'The list helpers, with exact rules', path: '/javascript/coding/js-some-every-none-negate' },
          { label: 'Write memoize yourself (Premium)', path: '/javascript/coding/js-memoize-function' },
          { label: 'Write curry (Premium)', path: '/javascript/coding/js-curry-function' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'Promises, and classes that change: write a queue that runs one job at a time, then let it run three. After that, write a small class, and ask a friend for one new rule.',
        artifact: 'A queue that goes on after an error, and a class with a new rule.',
        practice: [
          { label: 'A promise that you settle from outside', path: '/javascript/coding/js-create-deferred-promise' },
          { label: 'A list with at most N jobs at a time (Premium)', path: '/javascript/coding/js-concurrency-map-limit' },
          { label: 'A repair desk whose rules change (Premium)', path: '/javascript/coding/js-repair-desk-class' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'A take-home with an AI tool: choose one build, and set a limit of three hours. Then let somebody point at ten lines, and explain each one.',
        artifact: 'A build that runs, and three notes for the talk about it.',
        practice: [
          { label: 'Finish a given React app', path: '/react/coding/react-finish-the-piano-guide' },
          { label: 'A nested menu and its breadcrumb (Premium)', path: '/react/coding/react-nested-menu-and-breadcrumb' },
          { label: 'A tiny test library (Premium)', path: '/javascript/coding/js-tiny-test-library' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'The design interview: take paper, follow our plan for 90 minutes, and say each decision aloud with its drawback. In the afternoon, work out a few cells in code.',
        artifact: 'One page with the data, the links between the cells, and three decisions.',
        practice: [
          { label: 'Design an online spreadsheet, with our own numbers', path: '/system-design/online-spreadsheet' },
          { label: 'Work out the cells of a small spreadsheet in code (Premium)', path: '/javascript/coding/js-spreadsheet-evaluation' },
        ],
      },
      {
        day: 'Day 5',
        focus: 'JavaScript aloud: take questions 14 to 19 and the two quick ones, and record yourself.',
        artifact: 'A recording of eight answers, each under a minute.',
        practice: [
          { label: 'Watch the event loop step by step', path: '/javascript/trivia/js-event-loop' },
          { label: 'Predict the output: a promise inside a promise', path: '/javascript/trivia/js-event-loop-nested-microtask-output' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'Grids, trees and text: solve one of each, in 25 to 35 minutes. For a student test, do two more on the same day.',
        artifact: 'Three solutions, each with its awkward case.',
        practice: [
          { label: 'Tasks on a grid: steps, groups and spreading', path: '/javascript/coding/js-grid-steps-groups-and-spread' },
          { label: 'Work out a formula in a string', path: '/javascript/coding/js-evaluate-formula-string' },
          { label: 'The shared ancestor, and the path between two nodes (Premium)', path: '/javascript/coding/js-tree-path-between-nodes' },
        ],
      },
      {
        day: 'Day 7',
        focus: 'Your own work, and a full rehearsal: draw one system of yours in five boxes and explain it in five minutes. Then let a friend interview you for 90 minutes, with your drawing, two tools and one algorithm. In the evening, write down two stories about your work.',
        artifact: 'One drawing, and two written stories.',
        practice: [
          { label: 'A design with two drawings, as a model for your own', path: '/system-design/help-center-publishing' },
          { label: 'How to tell a story about your work', path: '/guides/behavioral/stories' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'How many interviews does a frontend candidate have at Wix, and how long does it take?',
        answer: 'In Israel, candidates had two or three interviews and a take-home after the first call. For Ukraine, Wix lists four interviews and a take-home, because there is also a short meeting about the projects. One candidate in Tel Aviv had an offer after about four weeks in 2024. Wix writes that it tries to finish within one month.',
      },
      {
        question: 'How long is the Wix take-home?',
        answer: 'About three hours in 2024, and Wix now expects more code in the same time. Between 2017 and 2021, some took one or two weeks, such as a form builder.',
      },
      {
        question: 'May I use AI in a Wix interview or in the take-home?',
        answer: 'In the take-home, yes, you are expected to. Wix says that it also wants to see how you work with AI in live interviews, but no web candidate has reported that, so ask before the call. At least three students and juniors had a task with an AI tool, in 2025 and 2026.',
      },
      {
        question: 'How hard are the algorithm tasks?',
        answer: 'The accounts differ. One web candidate calls them simple (2024), one had two of medium level (2023), and one had a hard and a medium one (2025). Seven of the 14 algorithm questions in the list are about a grid, a tree or a graph.',
      },
      {
        question: 'Which framework do I need, and do I need TypeScript?',
        answer: 'React: four questions name it, and none names Angular or Vue. Write your take-home in TypeScript if you may choose: Wix\'s article on frontend hiring names it among the skills.',
      },
      {
        question: 'Do I need a degree, and how good must my English be?',
        answer: 'Wix writes: "We\'re not looking for degrees or titles". But it asks for "a high level of written and spoken English".',
      },
      {
        question: 'Can I apply for two jobs at Wix at the same time?',
        answer: 'You can apply for more than one, but you can interview for only one at a time.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      { label: 'Iteration and recursion, compared', description: 'For the menu and the trees.', path: '/javascript/trivia/js-iteration-vs-recursion' },
      {
        label: 'How many ways lead up a staircase?',
        description: 'Dynamic programming, which one web candidate names in 2025.',
        path: '/javascript/coding/js-ways-to-climb-stairs',
      },
      { label: 'What a REST API is', description: 'In December 2025, the coding task could be to build an API.', path: '/javascript/trivia/http-rest-api' },
      { label: 'Mock, stub and spy', description: 'Words for explaining a test library.', path: '/javascript/trivia/js-mock-vs-stub-vs-spy' },
      {
        label: 'Which edge cases to test first',
        description: 'For the tests in your take-home.',
        path: '/javascript/trivia/js-testing-edge-cases-strategy',
      },
      {
        label: 'Server-Sent Events and WebSocket',
        description: 'For several people in one spreadsheet.',
        path: '/javascript/trivia/sse-vs-websocket-real-time',
      },
      {
        label: 'Interface or type in TypeScript',
        description: 'For a take-home in TypeScript.',
        path: '/javascript/trivia/js-typescript-interface-vs-type',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We read public accounts, most of them in Hebrew, and the four Wix pages that this guide lists. The question list shows years and leaves out the sources. The examples, times and plans are ours.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Wix practice set',
    copy: 'Premium opens every locked question, the answer guides and the tasks behind them, such as the test library and the menu of any depth.',
    buttonLabel: 'Unlock the full Wix practice set',
    src: 'company_preview_wix',
  },
  about: [
    'Wix frontend interview preparation',
    'Wix take-home assignment',
    'JavaScript questions in a Wix interview',
    'Spreadsheet system design interview',
  ],
  indexAnchorLabel: 'Wix frontend interview questions',
};
