import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Atlassian: frontend interview guide, written from 48 public accounts (2022 to 2026). Research record:
 * docs/references/company-questions/atlassian.md.
 *
 * Where each fact is told once:
 * - the first interview changed in 2026: hero, then the process table;
 * - only one frontend report names the two new rounds, and without a task: caveat of the process;
 * - which tasks count, and what "about 2025" means: `sourceBoundary`;
 * - what nobody reports, and how many reports were only seen as search excerpts: `sourceBoundary`.
 *
 * The code in the guides and in the open rows was run on 1 January 2027: Node.js 22.24 (node:test, Express 5.1.0) and
 * Chromium 159 with React 19.3.1. The numbers in the text (26 cells, 19 seconds, 4.5 million
 * pairs, 2 pixels, 60 pixels, 997 of 1,000 runs, ten times as long as the filter) come from these runs.
 */
export const ATLASSIAN_PREVIEW_TITLE = 'Atlassian Frontend Interview Questions: {#questions} Reported';
export const ATLASSIAN_PREVIEW_H1 = 'Atlassian Frontend Interview Questions';
export const ATLASSIAN_PREVIEW_DESCRIPTION =
  'Atlassian frontend interview guide: what changed in 2026, the JavaScript and browser coding rounds, the board design, and {#questions} reported questions.';
export const ATLASSIAN_PREVIEW_CANONICAL_PATH = '/companies/atlassian/preview';
export const ATLASSIAN_PREVIEW_TRUST_NOTE =
  'People who had an interview at Atlassian reported these questions. The wording is ours, and so are the answer guides. This page has no connection with Atlassian, and the company confirmed none of it.';

export const ATLASSIAN_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'atlassian',
  label: 'Atlassian',
  title: ATLASSIAN_PREVIEW_TITLE,
  h1: ATLASSIAN_PREVIEW_H1,
  description: ATLASSIAN_PREVIEW_DESCRIPTION,
  canonicalPath: ATLASSIAN_PREVIEW_CANONICAL_PATH,
  trustNote: ATLASSIAN_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Atlassian frontend prep guide',
    subtitle: 'Since October 2026, candidates report a technical screening with an Atlassian engineer first, and a new hour of coding with an AI assistant. Expect two coding interviews and a design task as well, most often a board with columns and cards. The newest concrete question for a frontend job is from August 2025. Tonight, draw the board (question 1) for one person, and say what changes when a second person joins. Then build a tree that opens and closes (question 3). Does your invitation name Karat? This outside company held the first interview until early 2026, and questions 15 to 26 come from there.',
    caveat: 'Of the {#reports} reports, we saw 15 only as excerpts in a web search. Questions 2, 8, 14 and 18 to 23 rest on these alone.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2022–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'Day 1: do the rehearsal in the section on the technical screening. In the evening, design the board of question 1.',
      'Day 2: build the tree of question 3 and the free line game. In the evening, answer the first three behavioural questions.',
      'Day 3: open a project that you do not know, and add one small feature with an AI assistant. In the evening, answer the other three questions.',
      'Is Karat in your invitation? Then start with questions 15 and 17 and the free list task.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked January 2027',
    title: 'What we could read, and what nobody reports',
    paragraphs: [
      'We used {reports} public reports: posts, comments and reviews by candidates.',
      'We count every task from a frontend interview. From other interviews, we count a task only if it has to do with the web. So the two word tasks at the end of the list do not count. Six of the reports have no date. The threads around them point to 2024 or 2025, so we write "about 2025". Where nothing shows the year, we left the report out.',
      'We found no frontend question on TypeScript, accessibility, tests or the theory of CSS.',
    ],
  },
  roundSpotlights: [
    {
      id: 'the-technical-screening',
      kicker: 'Round decoder',
      title: 'The technical screening: first the code, then the design',
      lede: [
        'A backend candidate describes it like this: 20 to 25 minutes of code, and then a talk about the same thing for many users.',
        'Our rehearsal has the same two parts. In 25 minutes, write a small helper that asks the server which features are on. All callers share one request, and after ten minutes the answer counts as old. The task below has tests for it. Leave out its last two parts, the values set by hand and "forget". Then explain the four points here aloud. The short answers are ours.',
      ],
      facts: [
        {
          label: 'Where the flags are stored',
          value: 'In a table with one row for each flag and customer. Each server also keeps a copy in its memory, because flags change rarely and are read all the time.',
        },
        {
          label: 'How a change reaches an open page',
          value: 'The simple way: give the helper a timer of ten minutes, and let it tell the page about a change. But the copies on the way can be old too. With one minute on the server and one in the CDN (copies near the users), a broken feature stays on for up to twelve minutes. If that is too long, the server sends changes over an open connection.',
        },
        {
          label: 'When the server is down',
          value: 'Open pages go on with the flags that they have. A new visitor gets none, so "off" has to mean the old page that worked.',
        },
        {
          label: 'With a million open pages',
          value: 'If each one asks every ten minutes, that is about 1,700 requests a second. A CDN can answer them when many people get the same file. A release to 5 percent of the users breaks that. Then the page itself has to work out from the user id who belongs to them.',
        },
      ],
      practiceLink: { label: 'A flag client that shares one request', path: '/javascript/coding/js-feature-flag-client' },
      processLink: { label: 'See the technical screening in the process', fragment: 'atlassian-interview-process-1-stage-technical-screening' },
    },
    {
      id: 'javascript-or-browser-coding',
      kicker: 'Round decoder',
      title: 'JavaScript coding or browser coding?',
      lede: ['These are two different hours, and four candidates describe both.'],
      facts: [
        {
          label: 'JavaScript coding',
          value: 'You write a helper that other code calls, and no page. Examples are feature flags (2022, 2025), measured time and events in groups (both 2025).',
        },
        {
          label: 'Browser coding',
          value: 'You build something that a user clicks on, and React was fine. Examples are a tree (2023, 2025), a game and tabs (both 2025).',
        },
        {
          label: 'A start (our advice)',
          value: 'For a helper, write two calls and their results first, and ask about the cases that they leave open. For a piece of UI, say aloud what you keep in state, and what follows from it.',
        },
      ],
      practiceLink: { label: 'A tree that loads its branches', path: '/react/coding/react-tree-load-on-demand' },
      processLink: { label: 'See browser coding in the process', fragment: 'atlassian-interview-process-1-stage-browser-coding' },
    },
    {
      id: 'the-ai-round',
      kicker: 'Round decoder',
      title: 'The hour with an AI assistant',
      lede: [
        'Six candidates describe a task from this round, between September and November 2026. There seems to be a version for frontend jobs, because one invitation has "Frontend" in the name of the round.',
      ],
      facts: [
        {
          label: 'The place',
          value: 'HackerRank, in four reports. The project is already there, and the assistant can answer, plan or edit. Two candidates call it slow.',
        },
        { label: 'The language', value: 'Java with Spring Boot, or Node. One candidate says that you cannot choose the language.' },
        {
          label: 'First half',
          value: 'A small change in code that exists: a check for data that comes in, a new API route, or a feature from a written description.',
        },
        { label: 'Second half', value: 'More rules, missing tests, or many users at the same time.' },
        {
          label: 'What went wrong',
          value: 'One candidate could not explain some changes that they had accepted. They also began the second half before they had written tests.',
        },
        {
          label: 'What to ask the recruiter',
          value: '"Which language does the project use? May I also write code by hand? Is there a version for frontend jobs?"',
        },
      ],
      practiceLink: { label: 'Finish an app that somebody else wrote', path: '/react/coding/react-finish-the-piano-guide' },
      processLink: { label: 'See AI-enabled coding in the process', fragment: 'atlassian-interview-process-1-stage-ai-enabled-coding' },
    },
    {
      id: 'values-and-management',
      kicker: 'Round decoder',
      title: 'Values and management: two interviews about you',
      lede: [
        "After one rejection (December 2026), the recruiter named the values interview as one of two weak rounds. In 2025, another candidate had answered with technical details and missed the interviewer's signals.",
      ],
      facts: [
        {
          label: 'Management',
          value: 'It asks what you led and what came out of it. A P60 candidate heard that their project was too small for this level (2025). So choose your largest one.',
        },
        {
          label: 'Values',
          value: 'It asks how you work with others. Prepare one story for each of the five values, for example these (our advice).',
        },
        { label: '"Open company, no bullshit"', value: 'You told bad news early.' },
        { label: '"Build with heart and balance"', value: 'You did good work and did not burn out.' },
        { label: '"Don\'t #@!% the customer"', value: 'Your own team wanted something that would have hurt the users, and you said no.' },
        { label: '"Play, as a team"', value: 'You helped a colleague, and it cost you time.' },
        { label: '"Be the change you seek"', value: 'You changed a habit of the team, and nobody had asked you to.' },
        {
          label: 'How a story sounds (our example)',
          value: '"Our release broke the search for an hour, and I had approved it. I told all teams what had happened, and that I had missed it. Then we added a test that stops such a release."',
        },
      ],
      practiceLink: { label: 'How to tell a story about your work (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the values interview in the process', fragment: 'atlassian-interview-process-1-stage-values-interview' },
      drill: {
        note: 'These three also come from the reports, in our words.',
        questions: [
          {
            id: 'unclear-requirements',
            text: 'Tell us about a project in which the requirements were unclear or kept changing.',
            source: 'Senior engineer, January 2025; P40, August 2024',
          },
          {
            id: 'conflict-with-a-manager',
            text: 'When did you and your manager not agree, and how did it end?',
            source: 'Senior engineer, January 2025',
          },
          { id: 'too-many-tasks', text: 'How do you decide when several tasks compete for your time?', source: 'P60, June 2025', kind: 'approach' },
        ],
        checks: [
          'The story takes two minutes or less.',
        ],
        viewChecks: ['I can say it in one minute.', 'It has one example from my own work.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What P40, P50 and P60 candidates had',
    intro: 'Four engineers name their years of work, but none of them for a frontend job. For P40, it was three, five and more than seven years, and for P50 about six. So with four years, P40 is nearer. Ask the recruiter which level your interviews are for: one P50 candidate was rated P40 in two of them and rejected (February 2026).',
    items: [
      {
        title: 'P40 and P50, frontend',
        description: 'One P50 candidate had the game and the events in groups. P40 candidates had the tree, the board and the game (all 2025).',
        practiceFocus: 'Days 1 to 5 of the plan.',
      },
      {
        title: 'P60, frontend',
        description: 'One candidate in Bengaluru (2025) had tabs, a function that measures time, and the design of an editor for several people.',
        practiceFocus: 'Everything above, and then day 5 for edits that collide.',
      },
      {
        title: 'Full stack',
        description: 'These jobs add a login, a craft interview without code, and short tasks with words.',
        practiceFocus: 'Day 5 of the plan, then question 11 and the free task of question 13.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro: 'The first question and each locked one has a guide. The tasks, names and data in them are ours, and we ran the code.',
    itemListName: 'Atlassian frontend interview answer guides',
    items: [
      {
        id: 'one-person-then-a-team',
        title: 'The board: first for one person, then for a team',
        statement: 'Our example: a bike workshop has a board with the columns "Waiting", "In work" and "Done". Each bike is a card. Design the frontend for one mechanic. Then several mechanics use the board at the same time.',
        whatThisMeasures: 'Can your first design grow, or does the second user break it?',
        clarifyFirst: ['How many cards and how many people can one board have?', 'Do the cards have a fixed order inside a column?'],
        strongAnswer: [
          '**One person: the data.** Keep all cards in one `Map` by id. For one person, each column could hold a list of ids. We put the column and the position on the card at once, because a move then changes one card and nothing else:\n' +
            '```\n' +
            'type Card = {\n' +
            '  id: string;\n' +
            '  title: string;\n' +
            '  column: \'waiting\' | \'work\' | \'done\';\n' +
            '  position: number;\n' +
            '  version: number;\n' +
            '};\n' +
            '```',
          '**The order.** The page sends only "before card b12", or `null` for the end, and shows the card there. The server\'s answer brings the `position`: between 1000 and 2000 comes 1500. After ten moves to the same spot, the gap is smaller than 1, and the server numbers the column again.',
          '**Components.** `Board`, `Column` and `Card`. Use the same `Card` on every page that shows a bike. For a big change, add a second variant beside the old one, so that the other pages can follow later.',
          '**Now the team.** Each card also needs a version. A move sends only what has changed, and the version that you saw:\n' +
            '```\n' +
            'POST /cards/b17/moves\n' +
            '{ "id": "m81", "to": "work", "before": "b12", "seen": 4 }\n' +
            '```\n' +
            'Mira and Tom both saw version 4. Mira is first and moves the bike to "Done", so the card gets version 5. For each card, the server also stores in which version the column last changed. Here this is 5, and Tom saw only 4. So it refuses his move with status 409. His page shows the card in "Done" and asks: "Mira has moved this bike. Move it to In work?" If Mira had chosen "In work" too, or only another place in the column, the last move would win without a question.',
          '**Your own second move.** A page shows a move before the server has answered. If Tom moves a card twice in a second, both requests carry version 4, and the second one gets a 409. So the moves of one card wait for each other:\n' +
            '```\n' +
            'const last = new Map();\n' +
            '\n' +
            'function move({ id, version }, to) {\n' +
            '  const before = last.get(id) ?? Promise.resolve(version);\n' +
            '  const now = before.then((seen) => send(id, to, seen));\n' +
            '  last.set(id, now);\n' +
            '  now.then(() => {\n' +
            '    if (last.get(id) === now) last.delete(id);\n' +
            '  });\n' +
            '}\n' +
            '```\n' +
            '`send` returns the version from the answer, and the next move sends this one. After a refusal, it returns `seen` again. A newer version from Mira does not count, because Tom had not seen her move. Without an answer, `send` tries again with the same `id`, and the server takes each id only once. It must never throw, or the later moves of this card would wait for ever.',
          '**Changes by others** arrive over an open connection, such as server-sent events. A message can come late or twice, so a page takes a card only if its version is newer. After a lost connection, the simplest way is to load the board again.',
          '**With 5,000 cards,** load each column in parts, render only the cards on the screen, and wrap `Card` in `memo`.',
          '**Without a mouse.** Each card has a menu "Move to…", and a line with `role="status"` names the new column.',
        ],
        commonMiss: 'Each column holds an array with its cards, and a move saves two whole columns. When Mira and Tom move two different bikes at the same time, the second save wipes out the first one.',
        resourceLabel: 'Design a team board',
        resourcePath: '/system-design/team-task-board',
      },
      {
        id: 'one-request-for-every-flag',
        title: 'One request for all the flags',
        statement: "Our example: the website of a swimming pool tries out a new ticket page. Three parts of the page ask `flag('new-tickets')` at the same moment. The server sends all flags in one answer, and after ten minutes they count as old.",
        whatThisMeasures: 'Several callers share one request. What does each of them get when it fails?',
        clarifyFirst: [
          'May the page show an old value while a new one loads?',
          'What should the helper answer when the server is down?',
        ],
        strongAnswer: [
          '**The request** has a time limit, and a status such as 500 counts as a failure:\n' +
            '```\n' +
            'async function loadFlags() {\n' +
            '  const res = await fetch(\'/api/flags\', {\n' +
            '    signal: AbortSignal.timeout(3000),\n' +
            '  });\n' +
            '  if (!res.ok) throw new Error(`status ${res.status}`);\n' +
            '  return res.json();\n' +
            '}\n' +
            '```',
          '**Share the promise.** The first caller starts the request and saves its promise in `running`. The other two find it there and wait for the same answer:\n' +
            '```\n' +
            'let flags = null;\n' +
            'let nextLoad = 0;\n' +
            'let running = null;\n' +
            '\n' +
            'function allFlags() {\n' +
            '  if (performance.now() >= nextLoad) {\n' +
            '    running ??= refresh();\n' +
            '  }\n' +
            '  return flags ?? running ?? {};\n' +
            '}\n' +
            '\n' +
            'async function refresh() {\n' +
            '  const start = performance.now();\n' +
            '  let wait = 10 * 60 * 1000;\n' +
            '  try {\n' +
            '    flags = await loadFlags();\n' +
            '  } catch {\n' +
            '    wait = 30 * 1000;\n' +
            '  }\n' +
            '  nextLoad = start + wait;\n' +
            '  running = null;\n' +
            '  return flags ?? {};\n' +
            '}\n' +
            '```',
          '**Old flags are better than waiting.** After ten minutes, a caller gets the old flags at once, and the new ones load in the background. When somebody signs in or out, drop the flags, and also an answer that is still on its way. If the team prefers to wait for new flags, write `return running ?? flags ?? {}`.',
          '**When the server is down,** the last good flags stay, and the next try comes after 30 seconds. Only calls before the first answer wait, for three seconds at most.',
          '**The answer for one name.** A flag that the server does not know is different from a flag that is off:\n' +
            '```\n' +
            'async function flag(name, otherwise = false) {\n' +
            '  const own = ownValue(name);\n' +
            '  if (own) return own === \'on\';\n' +
            '  const all = await allFlags();\n' +
            '  return Object.hasOwn(all, name)\n' +
            '    ? all[name]\n' +
            '    : otherwise;\n' +
            '}\n' +
            '```',
          '**A value by hand.** A developer sets `flag:new-tickets` to `on` or `off` in `localStorage`. The browser can block the storage, and then reading throws:\n' +
            '```\n' +
            'function ownValue(name) {\n' +
            '  try {\n' +
            '    return localStorage.getItem(`flag:${name}`);\n' +
            '  } catch {\n' +
            '    return null;\n' +
            '  }\n' +
            '}\n' +
            '```\n' +
            'Every visitor can do the same. So a flag protects nothing, and the server has to check the rights itself.',
          "**Why does it return a promise?** The first call waits for the network, and the later ones do not. With a promise each time, all callers write the same line: `await flag('new-tickets')`.",
          '**Test it** with a fake `fetch` and a fake `performance.now()`. Three calls at once send one request. Eleven minutes later, a call gets the old value and sends one more.',
        ],
        commonMiss: 'You save only the finished answer. Three calls in the same moment then find nothing, and they send three requests.',
        resourceLabel: 'A flag client that shares one request',
        resourcePath: '/javascript/coding/js-feature-flag-client',
      },
      {
        id: 'you-decide-it-types',
        title: 'Sixty minutes with an assistant: you decide, it types',
        statement: 'Our example: the pool has an app in Node and React that shows its lanes. A visitor chooses a lane, and the page shows how many swimmers each lane has.',
        whatThisMeasures: 'You can say why each change is there, and how you know that it works.',
        clarifyFirst: [
          'May I also write code by hand?',
          'What is more important to you: a second feature, or tests for the first one?',
        ],
        strongAnswer: [
          '**Minutes 1 to 10: read.** Start the app, and follow one request from the button to the data. Ask the assistant which files take part in it, and open each one yourself.',
          '**Minutes 11 to 15: plan.** Say the plan aloud: "One route, one button and one number for each lane, six tests." Then give the assistant one step at a time: "Write only the route. No new packages. Change no other file."',
          '**Minutes 16 to 40: small changes.** Suppose the assistant gives you this route:\n' +
            '```\n' +
            'app.post(\'/lanes/:id/swimmers\', async (req, res) => {\n' +
            '  const lane = await db.find(req.params.id);\n' +
            '  lane.swimmers += Number(req.body.add);\n' +
            '  await db.save(lane);\n' +
            '  res.json(lane);\n' +
            '});\n' +
            '```\n' +
            'It works on the page, but it needs no login. An unknown id gives a 500. The caller chooses the number, and `"two"` turns the count into `NaN`. Somebody who clicks twice, or in two lanes, counts twice. And when two requests arrive at the same moment, both read 4, and both save 5.',
          '**Fix all five: store who is where, and count.** Here `lanes` is the list of the app, and the login has already set `req.user`:\n' +
            '```\n' +
            'const laneOf = new Map(); // one lane for each user\n' +
            'const list = () => lanes.map((lane) => ({\n' +
            '  ...lane,\n' +
            '  count: [...laneOf.values()]\n' +
            '    .filter((id) => id === lane.id).length,\n' +
            '}));\n' +
            '\n' +
            'app.post(\'/lanes/:id/swimmers\', (req, res) => {\n' +
            '  if (!req.user) return res.status(401).end();\n' +
            '  const lane = lanes.find((l) => l.id === req.params.id);\n' +
            '  if (!lane) return res.status(404).end();\n' +
            '  laneOf.set(req.user.id, lane.id);\n' +
            '  res.json(list());\n' +
            '});\n' +
            '```\n' +
            'In a database, this is a table in which each user can stand only once.',
          '**The page** gets the lanes from the app as `start`:\n' +
            '```\n' +
            'function Lanes({ start }) {\n' +
            '  const [lanes, setLanes] = useState(start);\n' +
            '  const [note, setNote] = useState(\'\');\n' +
            '\n' +
            '  async function swim(id) {\n' +
            '    if (note === \'Saving…\') return; // one at a time\n' +
            '    setNote(\'Saving…\');\n' +
            '    try {\n' +
            '      const res = await fetch(`/lanes/${id}/swimmers`, {\n' +
            '        method: \'POST\',\n' +
            '        signal: AbortSignal.timeout(8000),\n' +
            '      });\n' +
            '      if (!res.ok) throw new Error(\'not saved\');\n' +
            '      setLanes(await res.json());\n' +
            '      setNote(\'Saved.\');\n' +
            '    } catch {\n' +
            '      setNote(\'Not saved. Please try again.\');\n' +
            '    }\n' +
            '  }\n' +
            '\n' +
            '  return (\n' +
            '    <>\n' +
            '      <p role="status">{note}</p>\n' +
            '      {lanes.map((lane) => (\n' +
            '        <button\n' +
            '          key={lane.id}\n' +
            '          onClick={() => swim(lane.id)}\n' +
            '        >\n' +
            '          Swim in {lane.name} ({lane.count} now)\n' +
            '        </button>\n' +
            '      ))}\n' +
            '    </>\n' +
            '  );\n' +
            '}\n' +
            '```\n' +
            'All numbers come from the answer. If the page added 1 by itself, the lane that you left would keep its old number. Nobody can leave the water yet, so name this as your next step.',
          '**Write the tests before you go on:** the normal case, an unknown id, and a visitor without a login. Then one person twice in a lane, one person in two lanes, and two people at the same moment.',
          '**Have one sentence for each change that you accept:** "I keep the `Map`, because people change their lane."',
          '**Minutes 41 to 60:** do the second feature in the same small steps. Keep five minutes for a demo.',
        ],
        commonMiss: 'You accept a large change because the page works. Then the interviewer points at a line that you have never read.',
        resourceLabel: 'Finish an app that somebody else wrote',
        resourcePath: '/react/coding/react-finish-the-piano-guide',
      },
      {
        id: 'the-first-event-starts-the-clock',
        title: 'The first event starts the clock',
        statement: 'Our example: a page calls `add(event)` for each click on a swimming course. A group leaves when it has 20 events, or five seconds after its first event.',
        whatThisMeasures: 'An event must not wait for ever, get lost, or count twice.',
        clarifyFirst: [
          'Which events are so important that none may get lost?',
          'What happens to waiting events when the user closes the page?',
        ],
        strongAnswer: [
          '**The plan.** Each event keeps the time at which it came, so its five seconds also count during a slow request:\n' +
            '```\n' +
            'function createSender({ size, wait, send }) {\n' +
            '  const waiting = [];\n' +
            '  let timer = null;\n' +
            '  let busy = false;\n' +
            '  let pause = wait;\n' +
            '\n' +
            '  function add(event) {\n' +
            '    waiting.push({ event, at: performance.now() });\n' +
            '    plan();\n' +
            '  }\n' +
            '\n' +
            '  function plan() {\n' +
            '    if (busy || waiting.length === 0) return;\n' +
            '    const age = performance.now() - waiting[0].at;\n' +
            '    if (waiting.length >= size || age >= wait) flush();\n' +
            '    else timer ??= setTimeout(flush, wait - age);\n' +
            '  }\n' +
            '  // flush comes next\n' +
            '```',
          '**Sending.** A group stays in the list until the server has answered. Only one group is on its way, so the order stays. After a failure, each pause is twice as long as the one before, up to five minutes:\n' +
            '```\n' +
            '  async function flush() {\n' +
            '    clearTimeout(timer);\n' +
            '    timer = null;\n' +
            '    busy = true;\n' +
            '    const group = waiting.slice(0, size);\n' +
            '    const again = await send(group.map((e) => e.event));\n' +
            '    if (again) {\n' +
            '      await new Promise((go) => setTimeout(go, pause));\n' +
            '      pause = Math.min(pause * 2, 5 * 60 * 1000);\n' +
            '    } else {\n' +
            '      waiting.splice(0, group.length);\n' +
            '      pause = wait;\n' +
            '    }\n' +
            '    busy = false;\n' +
            '    plan();\n' +
            '  }\n' +
            '\n' +
            '  const rest = () => waiting.map((e) => e.event);\n' +
            '  return { add, rest };\n' +
            '}\n' +
            '```',
          '**When does `send` ask for another try?** It returns `true` without a network, after a time limit of 8 seconds, and for the statuses 429 and 5xx. A 400 does not get better, and one bad event would block the list for ever. So `send` returns `false`, and you count the lost group. It catches every error itself, because one throw would stop the sender for good.',
          '**Twice is possible.** The server saves a group, its answer gets lost, and the code sends the group again. Give each event an `id`, and let the server skip an id that it knows.',
          '**When the server stays down,** the list gets longer. Above 1,000 events, let `add` refuse new ones, and count them.',
          '**When the page closes,** timers stop. So when `visibilitychange` says that the page is hidden, send `JSON.stringify(sender.rest())` with `navigator.sendBeacon`. The group on its way is still in this list, and the ids remove doubles. All beacons on their way share 64 KB, so parts do not help. Send the most important events first, check the return value, and keep the rest in `localStorage` for the next visit.',
          '**Test it** with fake timers and a fake `performance.now()`. One event leaves after 5 seconds, 45 events leave in three groups, and a failed group comes again in the same order. The linked task has simpler rules: its tests move `Date.now()`, and it tries each group only twice.',
        ],
        commonMiss: 'The clock starts again with each event. With one click every second, the first event then waited 19 seconds in our test, until the group was full.',
        resourceLabel: 'Send entries in groups',
        resourcePath: '/javascript/coding/js-batch-by-size-or-time',
      },
      {
        id: 'the-column-is-the-button',
        title: 'A bar chart in which the whole column is the button',
        statement: 'Our example: the bike workshop shows its repairs for seven days. Each bar gives its number in a tooltip, and the chart also fits a phone.',
        whatThisMeasures: 'The chart has to survive a zero, a missing value, a narrow screen and a user without a mouse.',
        clarifyFirst: ['Can a value be zero or missing?', 'What should a tap on a phone do?'],
        strongAnswer: [
          '**One share for each bar.** One missing value would turn the whole maximum into `NaN`, and then no bar shows. In a week with only zeros, `0 / 0` is `NaN` too:\n' +
            '```\n' +
            'const count = (d) => d.repairs ?? 0;\n' +
            'const max = Math.max(1, ...days.map(count));\n' +
            'const share = (d) => `${(count(d) / max) * 100}%`;\n' +
            '```',
          '**The markup is a list,** so a screen reader says how many bars there are. Safari needs `role="list"` for a list without dots. The tooltip is the name of the button:\n' +
            '```\n' +
            '<ol className="chart" role="list">\n' +
            '  {days.map((d) => (\n' +
            '    <li key={d.date}>\n' +
            '      <button style={{ \'--share\': share(d) }}>\n' +
            '        <span className="tip">\n' +
            '          {d.day}: {d.repairs ?? \'no data\'}\n' +
            '        </span>\n' +
            '      </button>\n' +
            '      <span aria-hidden="true">\n' +
            '        {d.day}<br />{d.repairs ?? \'–\'}\n' +
            '      </span>\n' +
            '    </li>\n' +
            '  ))}\n' +
            '</ol>\n' +
            '```',
          '**The layout.** All columns share the width:\n' +
            '```\n' +
            '.chart {\n' +
            '  display: grid;\n' +
            '  grid-auto-flow: column;\n' +
            '  grid-auto-columns: minmax(0, 1fr);\n' +
            '  gap: 6px;\n' +
            '  height: 240px;\n' +
            '  margin: 2em 0 0;\n' +
            '  padding: 0;\n' +
            '  list-style: none;\n' +
            '  text-align: center;\n' +
            '}\n' +
            '.chart li {\n' +
            '  display: grid;\n' +
            '  grid-template-rows: 1fr auto;\n' +
            '}\n' +
            '```',
          '**The bar is only the background.** Beside 212 repairs, a day with two gets a bar of 2 pixels, and no finger hits that. So the button fills the column:\n' +
            '```\n' +
            '.chart button {\n' +
            '  position: relative;\n' +
            '  border: 0;\n' +
            '  background: linear-gradient(\n' +
            '    to top, #2456b3 var(--share), #eef2f9 0\n' +
            '  );\n' +
            '  forced-color-adjust: none;\n' +
            '}\n' +
            '```\n' +
            'The last line is for users who set their own high-contrast colours. Without it, the browser removes the gradient, and with it every bar.\n\n' +
            'Expect the question why the bar is a button. So far, a click only shows the number. On a real page, it would open the list of that day.',
          '**The tooltip** shows for the mouse, for a tap and for the keyboard. Hide it with `opacity`, because `visibility: hidden` also takes the name away from the button:\n' +
            '```\n' +
            '.tip {\n' +
            '  position: absolute;\n' +
            '  bottom: 100%;\n' +
            '  left: 50%;\n' +
            '  translate: -50%;\n' +
            '  white-space: nowrap;\n' +
            '  opacity: 0;\n' +
            '}\n' +
            'button:is(:hover, :focus) .tip { opacity: 1; }\n' +
            'li:first-child .tip { left: 0; translate: none; }\n' +
            'li:last-child .tip {\n' +
            '  left: auto;\n' +
            '  right: 0;\n' +
            '  translate: none;\n' +
            '}\n' +
            '```\n' +
            'The last two rules keep the outer tooltips on a narrow screen. The linked task has no tooltips: it prints each number at its bar, so its chart takes no focus.',
        ],
        commonMiss: 'The tooltip opens only on `mouseenter`. Then the keyboard has no way to it, and a screen reader reads seven buttons without names.',
        resourceLabel: 'A bar chart in plain JavaScript',
        resourcePath: '/react/coding/react-vanilla-bar-chart',
      },
      {
        id: 'where-does-the-search-run',
        title: 'Filter while you type: in the browser or on the server?',
        statement: 'Our example: the bike workshop has a table of its 400 customers, with name and town. A field above the table filters the rows with each letter.',
        whatThisMeasures: 'The table and the word in the field must never disagree, not even for a second.',
        clarifyFirst: ['Are all rows in the browser, or does the server search?', 'How many rows can there be?'],
        strongAnswer: [
          '**All rows are in the browser.** Then the rows and the word are state, and the visible rows follow from them in each render:\n' +
            '```\n' +
            'const words = plain(text).split(/\\s+/).filter(Boolean);\n' +
            'const shown = customers.filter((customer) => {\n' +
            '  const line = plain(`${customer.name} ${customer.town}`);\n' +
            '  return words.every((word) => line.includes(word));\n' +
            '});\n' +
            '```',
          '**Accents and capital letters** should not matter:\n' +
            '```\n' +
            'const plain = (text) =>\n' +
            '  text\n' +
            '    .normalize(\'NFD\')\n' +
            '    .replace(/\\p{M}/gu, \'\')\n' +
            '    .toLowerCase();\n' +
            '```\n' +
            'Now `zurich` finds "Zürich". But `lodz` does not find "Łódź", because `Ł` is a letter of its own.',
          '**The server searches.** Wait until the typing stops, and cancel the old request. Save the word together with its answer:\n' +
            '```\n' +
            'const [text, setText] = useState(\'\');\n' +
            'const [tries, setTries] = useState(0);\n' +
            'const [view, setView] = useState({ text: null });\n' +
            '\n' +
            'useEffect(() => {\n' +
            '  const old = new AbortController();\n' +
            '  const timer = setTimeout(async () => {\n' +
            '    let next = { text, state: \'failed\' };\n' +
            '    try {\n' +
            '      const rows = await search(text, old.signal);\n' +
            '      next = { text, state: \'ready\', rows };\n' +
            '    } catch {}\n' +
            '    if (!old.signal.aborted) setView(next);\n' +
            '  }, 250);\n' +
            '  return () => {\n' +
            '    clearTimeout(timer);\n' +
            '    old.abort();\n' +
            '  };\n' +
            '}, [text, tries]);\n' +
            '\n' +
            'function retry() {\n' +
            '  setView({ text: null });\n' +
            '  setTries(tries + 1);\n' +
            '}\n' +
            '\n' +
            'const state = view.text === text ? view.state : \'loading\';\n' +
            '```\n' +
            'The empty `catch` is enough here, because `next` already says "failed". In a real project, also report the error, so that a bug of your own does not look like a bad connection. With the first new letter, the old rows no longer belong to the word in the field, so the page shows "Loading" at once. The button "Try again" calls `retry`.',
          '**`search` sends the request.** `AbortSignal.any` joins its time limit of 8 seconds with the signal from the effect. A status such as 500 has to throw, because `fetch` does not.',
          '**Four views, one at a time:** loading, failed, nobody found, and the table. A line with `role="status"` says "12 of 400 customers".',
          '**With 10,000 rows,** putting them into the page took more than ten times as long as the filter in our tests. So show them in pages.',
        ],
        commonMiss: 'The filtered rows are a second state, which changes only with the word. After the next load, the table still shows the old rows until somebody types.',
        resourceLabel: 'A dashboard with four filters that work together',
        resourcePath: '/react/coding/react-dashboard-with-filters',
      },
      {
        id: 'two-edits-at-one-moment',
        title: 'A shared editor: explain the merge with one small example',
        statement: 'Our example: a shared note says `boat`. At the same moment, Ann writes an `s` after the last letter, and Ben writes `big` and a space before the first one. Both pages must end with `big boats`.',
        whatThisMeasures: 'Whether you can make a hard idea clear in two minutes, and then go on with the rest.',
        clarifyFirst: ['Must people be able to write without a connection?', 'Does every change go through one server?'],
        strongAnswer: [
          '**Typing.** A letter shows at once and goes into a queue. The page sends one edit at a time, with the version of the note on which it was written. Each edit also has an `id`. If the answer gets lost, the page sends the edit again, and the server skips the id that it knows.',
          '**The problem.** Ann says "insert `s` at place 4, I saw version 0". Ben\'s edit arrives first and makes version 1. Now place 4 is in front of `boat`, and the text would become `big sboat`.',
          '**Way 1: operational transformation (OT).** The server moves an edit past all edits that its writer had not seen yet:\n' +
            '```\n' +
            'function accept(edit, log) {\n' +
            '  let moved = edit;\n' +
            '  for (const other of log.slice(edit.version)) {\n' +
            '    moved = shift(moved, other);\n' +
            '  }\n' +
            '  log.push(moved);\n' +
            '  return { ...moved, version: log.length };\n' +
            '}\n' +
            '\n' +
            'function shift(edit, other) {\n' +
            '  const otherIsFirst =\n' +
            '    other.at < edit.at ||\n' +
            '    (other.at === edit.at && other.by < edit.by);\n' +
            '  if (!otherIsFirst) return edit;\n' +
            '  return { ...edit, at: edit.at + other.text.length };\n' +
            '}\n' +
            '```\n' +
            'Ann\'s 4 becomes an 8, because Ben added three letters and a space. When both write at the same place, `by` decides who comes first. It is the name of the open page, not of the user. So two words that begin at the same place both stay whole.',
          "**The page has to do the same.** Ben's edit reaches Ann while her `s` is still waiting for its answer. So her page moves Ben's edit past her `s` before it shows it, and her `s` past Ben's edit. Here, nothing goes wrong without this step, because Ben writes in front of her. But if Ann writes `big` with its space, and Ben writes the `s`, her page shows `big sboat`.",
          '**Way 2: a CRDT,** a data type whose copies can be merged in any order. Each letter has its own id, such as `ann-7`, and knows after which letter it stands. So no edit has to move. A deleted letter stays as a hidden mark.',
          '**Which way? We would choose OT here.** One server already puts all edits into one order, so the rules stay few, even with the cases for deleting, and the note stays plain text. We would choose a CRDT, with a tested library such as Yjs, if people write for hours without a connection. Its price is the data beside the text: the ids, and the marks of deleted letters. Yjs saves space here and stores them for whole runs of letters.',
          '**Saving and coming back.** The server saves each edit, and sometimes a full copy, so that a new reader does not load a year of edits. After a lost connection, the page says "I have version 41" and gets the edits since then.',
          "**Also say this.** Deleting needs more cases: if Ann deletes a word while Ben writes inside it, we would keep Ben's letters. Undo takes back only your own last edit. And for each edit, the server checks whether this person may still write.",
        ],
        commonMiss: 'The page saves the whole text, and the last save wins. Ben saves after Ann, and the `s` is gone.',
        resourceLabel: 'Design a shared text editor',
        resourcePath: '/system-design/shared-text-editor',
      },
      {
        id: 'a-stack-of-names',
        title: 'Where are you after these moves?',
        statement: 'The account gives only the name of the task. The rules, the input and the questions here are ours, so the real task can be different. The workshop keeps its photos in folders. You are in `/bikes/2026/june`, and the next move is `../../prices/./old`. Where are you now?',
        whatThisMeasures: 'You ask about the unusual moves before you write code.',
        clarifyFirst: ['What should `..` do at the top: nothing, or give an error?', 'Must each folder on the way exist?'],
        strongAnswer: [
          '**Say the idea first.** The place where you are is a list of names. A name goes onto the end of the list, `..` takes the last one away, and `.` changes nothing. So the answer above is `/bikes/prices/old`.',
          '**The code.** The archive is a `Map` of maps, and the list holds the folders together with their names:\n' +
            '```\n' +
            'const split = (path) => path.split(\'/\').filter(Boolean);\n' +
            '\n' +
            'function move(root, from, path) {\n' +
            '  const start = path.startsWith(\'/\') ? [] : split(from);\n' +
            '  const place = [{ name: \'\', folder: root }];\n' +
            '  for (const name of [...start, ...split(path)]) {\n' +
            '    if (name === \'.\') continue;\n' +
            '    if (name === \'..\') {\n' +
            '      if (place.length > 1) place.pop();\n' +
            '      continue;\n' +
            '    }\n' +
            '    const folder = place.at(-1).folder.get(name);\n' +
            '    if (!(folder instanceof Map)) {\n' +
            '      throw new Error(`no folder "${name}"`);\n' +
            '    }\n' +
            '    place.push({ name, folder });\n' +
            '  }\n' +
            '  return place.map((p) => p.name).join(\'/\') || \'/\';\n' +
            '}\n' +
            '```',
          '**Why is the check inside the loop?** `june/../prices` goes through `june`, and the finished path no longer shows that. So the error can name the folder that is missing.',
          '**Unusual moves to test:** `..` at the top stays at `/`. In `june//old`, the empty name does nothing.',
        ],
        commonMiss: 'You cut the path at its last `/`. This works for one `..`, and it breaks for `../..` and at the top.',
        resourceLabel: 'Another stack task: matching brackets',
        resourcePath: '/javascript/coding/js-valid-parentheses',
      },
      {
        id: 'a-list-without-react',
        title: 'A list without React: one function for each row',
        statement: 'Our example: the workshop shows which bikes wait for a repair. The address `/api/repairs` returns them, each with an `id` and a `name`. The staff can take a bike off the list.',
        whatThisMeasures: 'What does React do for you? Here you do it by hand: create elements, show each state, clean up.',
        clarifyFirst: ['Does the API send all entries at once, or in pages?', 'What should the page say when the list is empty?'],
        strongAnswer: [
          '**The HTML** is small, and the message is there from the start:\n' +
            '```\n' +
            '<p id="message" role="status" tabindex="-1"></p>\n' +
            '<ul id="list"></ul>\n' +
            '```',
          '**One function makes one row.** `textContent` keeps every name as text, also `Ann & Tom <old>`:\n' +
            '```\n' +
            'const message = document.querySelector(\'#message\');\n' +
            'const list = document.querySelector(\'#list\');\n' +
            '\n' +
            'function row(repair) {\n' +
            '  const li = document.createElement(\'li\');\n' +
            '  li.dataset.id = repair.id;\n' +
            '  const button = document.createElement(\'button\');\n' +
            '  button.textContent = `Remove ${repair.name}`;\n' +
            '  li.append(repair.name, \' \', button);\n' +
            '  return li;\n' +
            '}\n' +
            '\n' +
            'function count() {\n' +
            '  const n = list.children.length;\n' +
            '  message.textContent = n\n' +
            '    ? `Bikes waiting: ${n}`\n' +
            '    : \'No bike is waiting.\';\n' +
            '}\n' +
            '```',
          '**Loading, empty and failed** each have their own text:\n' +
            '```\n' +
            'async function ask(path, method = \'GET\') {\n' +
            '  const res = await fetch(path, {\n' +
            '    method,\n' +
            '    signal: AbortSignal.timeout(8000),\n' +
            '  });\n' +
            '  const gone = method === \'DELETE\' && res.status === 404;\n' +
            '  if (!res.ok && !gone) {\n' +
            '    throw new Error(`status ${res.status}`);\n' +
            '  }\n' +
            '  return res;\n' +
            '}\n' +
            '\n' +
            'async function show() {\n' +
            '  message.textContent = \'Loading…\';\n' +
            '  try {\n' +
            '    const res = await ask(\'/api/repairs\');\n' +
            '    const repairs = await res.json();\n' +
            '    list.replaceChildren(...repairs.map(row));\n' +
            '    count();\n' +
            '  } catch {\n' +
            '    message.textContent = \'The list did not load.\';\n' +
            '  }\n' +
            '}\n' +
            '\n' +
            'show();\n' +
            '```\n' +
            'A 404 after a delete means that the bike is already gone, so it counts as done.',
          '**One listener for all rows** also works for rows that come later:\n' +
            '```\n' +
            'list.addEventListener(\'click\', async (event) => {\n' +
            '  const button = event.target.closest(\'button\');\n' +
            '  if (!button || button.ariaDisabled === \'true\') return;\n' +
            '  const li = button.closest(\'li\');\n' +
            '  button.ariaDisabled = \'true\';\n' +
            '  try {\n' +
            '    await ask(`/api/repairs/${li.dataset.id}`, \'DELETE\');\n' +
            '    const next = li.nextSibling ?? li.previousSibling;\n' +
            '    const here = li.contains(document.activeElement);\n' +
            '    li.remove();\n' +
            '    const to = next?.querySelector(\'button\') ?? message;\n' +
            '    if (here) to.focus();\n' +
            '    count();\n' +
            '  } catch {\n' +
            '    button.ariaDisabled = \'false\';\n' +
            '    message.textContent = \'Not removed. Try again.\';\n' +
            '  }\n' +
            '});\n' +
            '```\n' +
            'Think of the focus: `disabled` would throw it away, and a keyboard user would lose their place. If the focus is still in the deleted row, it moves to the next button.',
          '**A button for more entries:** ask for the entries after the last id, and append them. If you ask for "page 2", each deleted row makes you skip one.',
          '**Edit and save:** keep the old name until the server has answered. If saving fails, keep what the user typed and show an error.',
        ],
        commonMiss: 'A loop with `list.innerHTML += …`. Each time, the browser builds all earlier rows again, and a name with a `<` in it breaks the page.',
        resourceLabel: 'Fix a list in plain JavaScript',
        resourcePath: '/react/coding/react-vanilla-repair-a-list',
      },
      {
        id: 'four-bugs-in-one-form',
        title: 'A form that refuses a valid address',
        statement: 'Our example: the form for a swimming course asks for a name, an age and an e-mail address. A visitor writes: "My address is correct, but the form does not take it."',
        whatThisMeasures: 'Do you find the cause before you change a line, and do you then look for its neighbours?',
        clarifyFirst: ['Which address did the visitor type, and what did the page say?', 'Which values are allowed in each field?'],
        strongAnswer: [
          '**Read the check.** All values are strings from the fields:\n' +
            '```\n' +
            'function check({ name, age, mail }) {\n' +
            '  const errors = {};\n' +
            '  if (!name) errors.name = \'Enter your name.\';\n' +
            '  if (age < 16) errors.age = \'You must be 16.\';\n' +
            '  if (mail.indexOf(\'@\')) {\n' +
            '    errors.mail = \'Enter your e-mail address.\';\n' +
            '  }\n' +
            '  return errors;\n' +
            '}\n' +
            '\n' +
            'if (check(values)) showErrors();\n' +
            '```',
          '**Make it happen, and say the cause.** For `ida@example.org`, `check` returns an error. `indexOf` gives the position of the sign, here 3. Every position except 0 counts as true, also the -1 for "not found". So the form refuses all addresses, except one that begins with `@`.',
          "**Try unusual values on the lines beside it.** A name of three spaces gets through. The age `abc` gets through too, because `'abc' < 16` is false.",
          '**Look at the last line.** An empty object counts as true, so the page shows errors even when there are none.',
          '**Fix all four:**\n' +
            '```\n' +
            'function check({ name, age, mail }) {\n' +
            '  const errors = {};\n' +
            '  const years = /^\\d+$/.test(age.trim()) ? +age : 0;\n' +
            '  if (!name.trim()) errors.name = \'Enter your name.\';\n' +
            '  if (years < 16) errors.age = \'You must be 16.\';\n' +
            '  if (!/^[^\\s@]+@[^\\s@]+$/.test(mail.trim())) {\n' +
            '    errors.mail = \'Enter your e-mail address.\';\n' +
            '  }\n' +
            '  return errors;\n' +
            '}\n' +
            '\n' +
            'const errors = check(values);\n' +
            'if (Object.keys(errors).length > 0) showErrors(errors);\n' +
            '```',
          '**Keep these cases as tests:** a form without errors, an address without `@`, a name of three spaces, and the ages `abc`, `15` and `16`.',
          '**What can the browser do alone?** `type="email"` checks the address. But `required` accepts three spaces, and the server has to check everything again.',
        ],
        commonMiss: 'You fix the line from the report and stop. The age `abc` still gets through.',
        resourceLabel: 'A sign-up form that checks its fields',
        resourcePath: '/react/coding/react-signup-form-validation',
      },
      {
        id: 'text-stays-text',
        title: 'How a comment becomes code, and how to stop it',
        statement: 'Our example: visitors of the pool write comments. The page loads them from an API, and `box.innerHTML = note.text` shows each one. What can go wrong, and how do you fix it?',
        whatThisMeasures: 'Whether you can show an attack, and not only name it.',
        clarifyFirst: ['Who writes this text: every user, or only editors?', 'Does a comment need bold text or links?'],
        strongAnswer: [
          '**Show the attack.** Somebody writes this comment:\n' +
            '```\n' +
            '<img src="x" onerror="alert(\'hello\')">\n' +
            '```\n' +
            'There is no such picture, so the browser runs `onerror`. Now a stranger\'s code runs in the page of every reader, with the rights of this reader. This is cross-site scripting (XSS).',
          '**Name the kind.** Ours is stored XSS, because the server keeps the comment. It is DOM-based too, because a script writes it into the page. In reflected XSS, the text stands in a link, and the server sends it back at once.',
          '**Know the trap in the test.** A `<script>` that comes in through `innerHTML` does not run. So a test with it looks safe, although the page is open.',
          '**The fix for plain text** is one line:\n' +
            '```\n' +
            'box.textContent = note.text;\n' +
            '```',
          '**A link needs its own check,** because an address such as `javascript:alert(1)` is plain text too:\n' +
            '```\n' +
            'function safeLink(address) {\n' +
            '  try {\n' +
            '    const url = new URL(address, location.origin);\n' +
            '    const isWeb = /^https?:$/.test(url.protocol);\n' +
            '    return isWeb ? url.href : null;\n' +
            '  } catch {\n' +
            '    return null;\n' +
            '  }\n' +
            '}\n' +
            '```',
          '**If a comment needs bold text,** clean the HTML first, with a library such as DOMPurify, or with `box.setHTML(note.text)` in browsers that have it.',
          '**In React,** `{note.text}` is safe, and `dangerouslySetInnerHTML` opens the same hole.',
          "**A second protection:** with the header `Content-Security-Policy` set to `script-src 'self'`, the browser did not run our `onerror`.",
        ],
        commonMiss: 'You remove `<script>` with a regular expression. The picture above has no `<script>` in it, so it still works.',
        resourceLabel: 'How text becomes code in the DOM',
        resourcePath: '/javascript/trivia/js-xss-dom-sinks',
      },
      {
        id: 'a-page-with-a-missing-part',
        title: 'Show the rest, and say how old it is',
        statement: 'Our example: the page of the pool shows the opening hours, the water temperature and the next buses. The service with the buses fails several times a week.',
        whatThisMeasures: 'One weak service must not take the whole page down.',
        clarifyFirst: ['Without which part is the page useless?', 'How old may a value be before it does harm?'],
        strongAnswer: [
          '**Each part loads alone** and has its own time limit. When it fails, it shows the last good value, but only up to a largest age:\n' +
            '```\n' +
            'async function loadPart(load, last, maxAge) {\n' +
            '  try {\n' +
            '    const value = await load(AbortSignal.timeout(3000));\n' +
            '    return { state: \'fresh\', value, at: Date.now() };\n' +
            '  } catch {\n' +
            '    const age = Date.now() - (last?.at ?? 0);\n' +
            '    return age < maxAge\n' +
            '      ? { ...last, state: \'old\' }\n' +
            '      : { state: \'missing\' };\n' +
            '  }\n' +
            '}\n' +
            '```',
          '**Do not wait for all three.** With `Promise.all`, one failure hides the whole page. With `Promise.allSettled`, the page waits for the slowest answer. So show each part as soon as it is there.',
          '**Tell the user:** "Buses, as of 08:40". Yesterday\'s bus times are worse than none, so the age has a limit.',
          '**Try again only once,** and only after a network error, the time limit, a 429 or a 5xx. A 404 stays a 404. Wait about a second and a small random time first. Otherwise all browsers come back at the same moment.',
          '**Better on our own server:** it asks each service once for all users and keeps the last good value.',
          '**There, a circuit breaker helps.** After five failures in a row, the service gets a rest of 30 seconds, and everybody sees the last good value at once. Then one single call tests whether the service is back.',
        ],
        commonMiss: 'One loading sign for the whole page. The opening hours are there after 200 milliseconds, but nobody sees them before the buses have answered.',
        resourceLabel: 'Design a payment that survives a lost answer',
        resourcePath: '/system-design/resilient-checkout-payment-flow',
      },
      {
        id: 'start-in-the-middle',
        title: 'Mirrored text: start in the middle',
        statement: 'Our example: find the longest part of `ten deeds` that reads the same in both directions. The answer is `deed`.',
        whatThisMeasures: 'You find both kinds of middle, and you can say how much work your code does.',
        clarifyFirst: ['Do spaces and capital letters count?', 'Which part should I return when two are equally long?'],
        strongAnswer: [
          '**Start at each middle and go outward** as long as both sides are equal:\n' +
            '```\n' +
            'function longestMirror(text) {\n' +
            '  let best = \'\';\n' +
            '  for (let i = 0; i < text.length; i += 1) {\n' +
            '    for (const start of [i, i + 1]) {\n' +
            '      let left = i;\n' +
            '      let right = start;\n' +
            '      while (\n' +
            '        left >= 0 &&\n' +
            '        right < text.length &&\n' +
            '        text[left] === text[right]\n' +
            '      ) {\n' +
            '        left -= 1;\n' +
            '        right += 1;\n' +
            '      }\n' +
            '      if (right - left - 1 > best.length) {\n' +
            '        best = text.slice(left + 1, right);\n' +
            '      }\n' +
            '    }\n' +
            '  }\n' +
            '  return best;\n' +
            '}\n' +
            '```',
          '**There are two kinds of middle.** In `eve`, the middle is a letter. In `deed`, it is between two letters. So the inner loop begins once at `i` and once at `i + 1`.',
          "**Count the work.** The worst case is a string of equal letters. With 3,000 of them, this code compared 4.5 million pairs, and trying each part would need 2.25 billion. Our code needs O(n²) time and O(1) extra memory. Trying each part needs O(n³). Manacher's algorithm needs only O(n).",
          '**Test the edges:** an empty string and a single letter return themselves. `text[i]` cuts an emoji in two, and `Intl.Segmenter` keeps it whole.',
        ],
        commonMiss: 'You start only at letters. For `deed`, the code then returns one letter.',
        resourceLabel: 'The longest mirrored piece in a row of beads',
        resourcePath: '/javascript/coding/js-longest-palindromic-substring',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Atlassian frontend interview preparation plan',
    intro: 'Tasks marked with (Premium) and all locked questions need Premium. Plan about two hours for each day. From day 2 to day 6, also tell one story each evening, one for each value. If your invitation names Karat, do day 6 first.',
    days: [
      {
        day: 'Day 1',
        focus: 'The board: design question 1 in 20 minutes, first for one person and then for a team. Compare it with the linked design, and try once more.',
        artifact: 'One drawing, and the answer to "What if two people move the same card?"',
        practice: [
          { label: 'Design a team board', path: '/system-design/team-task-board' },
          { label: 'Move cards by dragging and with buttons, in React (Premium)', path: '/react/coding/react-drag-drop-board' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'JavaScript coding: write the flag helper and the events in groups. Test both without waiting: replace the clock that they read.',
        artifact: 'Two helpers with tests, and a story about bad news.',
        practice: [
          { label: 'A flag client that shares one request', path: '/javascript/coding/js-feature-flag-client' },
          { label: 'Send entries in groups', path: '/javascript/coding/js-batch-by-size-or-time' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'Browser coding: build the tree in 45 minutes and the game on a board in 50.',
        artifact: 'Two apps that work without a mouse, and a story about good work without burning out.',
        practice: [
          { label: 'A tree that loads its branches', path: '/react/coding/react-tree-load-on-demand' },
          { label: 'A line game on any board, in plain JavaScript', path: '/react/coding/react-vanilla-line-game' },
          { label: 'Switch between views with tabs in React (Premium)', path: '/react/coding/react-tabs-switcher' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'Code that somebody else wrote: fill in the missing functions, and explain each change aloud. Use an assistant for one of them, and check every line.',
        artifact: 'A finished app, and a story in which you protected the users.',
        practice: [
          { label: 'Finish an app that somebody else wrote', path: '/react/coding/react-finish-the-piano-guide' },
          { label: 'Judge three changes by an assistant (Premium)', path: '/react/coding/react-ai-assistant-three-changes' },
        ],
      },
      {
        day: 'Day 5',
        focus: 'One day for your job: for P40 and P50, build the game or the tree again from an empty file. Take the one that went worse. For full stack, build the chart, explain the login of question 24, and write the task "Words from a set of letters". For P60, study how the edits of two people are merged.',
        artifact: 'One app or one page of notes, and a story about help for a colleague.',
        practice: [
          { label: 'A larger board in React, with wins in every direction (Premium)', path: '/react/coding/react-connect-four' },
          { label: 'A bar chart in plain JavaScript', path: '/react/coding/react-vanilla-bar-chart' },
          { label: 'Count how often each entry occurs, and sort by it', path: '/javascript/coding/js-sort-by-frequency' },
          { label: 'Design a shared text editor (Premium)', path: '/system-design/shared-text-editor' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'The web without a framework: fix the list in plain JavaScript, and style the given page. Then answer questions 15, 18 and 23 aloud.',
        artifact: 'A list and a page without React, and a story about a habit that you changed.',
        practice: [
          { label: 'Fix a list in plain JavaScript', path: '/react/coding/react-vanilla-repair-a-list' },
          { label: 'Style a given page until it meets eight conditions', path: '/css/coding/css-style-given-page' },
        ],
      },
      {
        day: 'Day 7',
        focus: 'A rehearsal: do the rehearsal from the technical screening section. Then tell your five stories, and record yourself once.',
        artifact: 'A list of the two things to repeat.',
        practice: [{ label: 'How to tell a story about your work', path: '/guides/behavioral/stories' }],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'Is the first interview at Atlassian still with Karat?',
        answer: 'Probably not. The last reports that name Karat are from January and February 2026, and none of the newer ones does. But no frontend candidate says it directly, so check your invitation.',
      },
      {
        question: 'How many interviews does a frontend candidate have?',
        answer: 'A P50 frontend candidate (August 2025) was told to expect six: Karat, two coding interviews, one system design and two "managerial" ones. We think that the last two are the interviews on management and values. Five other engineers (late 2026) also had six interviews, and one of the six was the AI round.',
      },
      {
        question: 'May I use an AI assistant?',
        answer: 'In the AI round, you get one. For the other rounds, we found no rule, so ask before the interview.',
      },
      {
        question: 'Do frontend candidates get algorithms?',
        answer: 'We found only one: a senior candidate had a task with mirrored text in a phone screen (2023).',
      },
      {
        question: 'How long does it take until I hear back?',
        answer: 'Two engineers had waited about two months when they posted (January and December 2026), and no team had chosen them yet. One of them waited almost a month for the hiring committee.',
      },
      {
        question: 'Can I apply again after a rejection?',
        answer: 'One candidate had to wait six months (October 2026). Another one heard that their feedback stays valid for six months, in case a position opens (December 2026).',
      },
      {
        question: 'Is Atlassian hiring frontend engineers now?',
        answer: 'We could not confirm an open frontend job. Posts from 2026 speak of a pause in hiring, but interviews took place from September to December. Ask in the first call whether the position is open.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'A flag client that shares one request',
        description: 'For JavaScript coding and the technical screening.',
        path: '/javascript/coding/js-feature-flag-client',
      },
      { label: 'A line game on any board, in plain JavaScript', description: 'For browser coding.', path: '/react/coding/react-vanilla-line-game' },
      { label: 'Send entries in groups', description: 'For JavaScript coding.', path: '/javascript/coding/js-batch-by-size-or-time' },
      { label: 'A bar chart in plain JavaScript', description: 'For full-stack interviews.', path: '/react/coding/react-vanilla-bar-chart' },
      { label: 'Finish an app that somebody else wrote', description: 'For the AI round.', path: '/react/coding/react-finish-the-piano-guide' },
      { label: 'Fix a list in plain JavaScript', description: 'For the old first interview.', path: '/react/coding/react-vanilla-repair-a-list' },
      { label: 'How text becomes code in the DOM', description: 'For the security question.', path: '/javascript/trivia/js-xss-dom-sinks' },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'Two reports share a question when they describe the same type of task. We ran the code in Chromium 159 or Node.js 22, with React 19 and Express 5.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Atlassian practice set',
    copy: 'Premium opens every locked question with its answer guide, and the Premium tasks beside them.',
    buttonLabel: 'Unlock the full Atlassian practice set',
    src: 'company_preview_atlassian',
  },
  about: [
    'Atlassian frontend interview preparation',
    'Atlassian browser coding and JavaScript coding interviews',
    'Atlassian frontend system design interview',
    'Atlassian AI-enabled coding interview',
  ],
  indexAnchorLabel: 'Atlassian frontend interview questions',
};
