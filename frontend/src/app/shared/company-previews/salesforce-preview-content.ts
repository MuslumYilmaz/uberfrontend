import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Salesforce: frontend interview guide, written from 36 public accounts (2022 to 2026). Research record:
 * docs/references/company-questions/salesforce.md. The reported questions live with the process tables
 * (company-interview-processes.ts). The prompts here are the answer guides of the first row and of the locked rows, in the order of the
 * rows; the two rows on time ranges share one guide.
 *
 * Where each fact is told once:
 * - which job this page is for, and what to do tonight (the review in question 1, the theatre aloud): hero; the titles and the "Salesforce developer" jobs: first decoder;
 * - how few people stand behind the questions, and what nobody reports: hero caveat;
 * - how many accounts were read in full: `sourceBoundary`;
 * - what the company's page for candidates says (AI tools, last step): FAQ, from a search extract. So there is no official table.
 * - the four questions for the recruiter: `caveat` in the process tables; the online test: its two rows there, so it has no decoder.
 * Three decoders: which job, an hour of design, the culture round with a drill. No roleLenses, because the first one does their work.
 *
 * Open sections (decoders, FAQ, free practice, plan focus) name a locked row by its topic only and never link its Premium task.
 * The guides use seven settings of ours, each for three questions at most: a theatre, a ferry company, trees and plants, a radio station, mountain huts, a pool and a museum. Each guide
 * introduces its setting with "a", because a reader may open only one. Every block was run on 1 January 2027 with Node.js 22 and Chromium with React 19.3.1;
 * the numbers in the text (1, 360, 200 and less than 40 ms; one request instead of five) come from these runs.
 */
export const SALESFORCE_PREVIEW_TITLE = 'Salesforce Frontend Interview Questions: {#questions} Reported + Guide';
export const SALESFORCE_PREVIEW_H1 = 'Salesforce Frontend Interview Questions';
export const SALESFORCE_PREVIEW_DESCRIPTION =
  'Salesforce frontend interview guide: two design rounds, code review, the HackerRank test, {#questions} reported questions with answers, and a 7-day plan.';
export const SALESFORCE_PREVIEW_CANONICAL_PATH = '/companies/salesforce/preview';
export const SALESFORCE_PREVIEW_TRUST_NOTE =
  'People who had an interview at Salesforce reported these questions. The wording is ours, and so are the answers, examples and plans. This page has no connection with Salesforce, and the company has not confirmed anything on it.';

export const SALESFORCE_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'salesforce',
  label: 'Salesforce',
  title: SALESFORCE_PREVIEW_TITLE,
  h1: SALESFORCE_PREVIEW_H1,
  description: SALESFORCE_PREVIEW_DESCRIPTION,
  canonicalPath: SALESFORCE_PREVIEW_CANONICAL_PATH,
  trustNote: SALESFORCE_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Salesforce frontend prep guide',
    subtitle:
      'This page is for engineers who build the product at Salesforce itself, with a title such as MTS (Member of Technical Staff) or SMTS (senior). The fullest frontend account (Bangalore, 2025) has an online test, a talk with the manager, an hour on JavaScript, CSS and React, two design rounds and a culture round. Tonight, review a small React component with six bugs (question 1). Then design the page on which 300 people choose theatre seats at the same time, with our plan for an hour of frontend design. If your title does not say frontend, begin with question 8 instead, because algorithms have more weight there.',
    caveat:
      'The {#questions} questions come from 16 people, and only five of them applied for a job with frontend in the title. Two of the five, both in India, are behind 25 of the questions. Nobody reported a question on TypeScript.',
    chips: ['{#questions} reported questions from 16 people', '{#reports} public reports, 2022–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'Day 1, design: follow our plan for an hour of design. Then say the answers on the frame rate, canvas and smooth animation aloud (questions 2, 4 and 17).',
      'Day 2, code: review the component in question 1. Then write bind, the steps that repeat, and a page in CSS grid, without looking anything up.',
      'Day 3, the hour on JavaScript, CSS and React: read the open answers, and say each one in your own words. Then prepare your three stories.',
      'If the online test is still ahead of you, begin with the two tasks of the candidate in Hyderabad: the smallest gap (question 8) and the groups in a network (question 14).',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked January 2027',
    title: 'How much we could read',
    paragraphs: ['We read 31 of the {reports} accounts in full, and only short extracts of the other five.'],
  },
  roundSpotlights: [
    {
      id: 'which-salesforce-job',
      kicker: 'Before you start',
      title: 'Which Salesforce job are you applying for?',
      lede: ['Look at the company in your job ad first, and then at the title.'],
      facts: [
        {
          label: 'An engineer at Salesforce',
          value:
            'The ad is on Salesforce\'s careers site, and the title contains AMTS, MTS, SMTS or LMTS. Nobody reported a question about Lightning Web Components here.',
        },
        {
          label: 'A "Salesforce developer" elsewhere',
          value:
            'A company uses Salesforce and wants somebody who adapts it. The interview is about Apex, Lightning Web Components and admin settings.',
        },
        {
          label: 'Years of experience',
          value:
            'Job ads that people shared in 2024 asked for up to 2 years of work for AMTS, 2 to 5 for MTS and 6 or more for SMTS. Newer ads differ: one frontend SMTS job asked for only 4 years, and one LMTS job for 10.',
        },
        { label: 'Slack, Tableau and MuleSoft', value: 'They belong to Salesforce, but their interviews are not on this page.' },
      ],
    },
    {
      id: 'the-design-hour',
      kicker: 'Round decoder',
      title: 'An hour of frontend design',
      lede: ['This plan is ours. Its example is a page on which many people choose seats in a theatre at the same time.'],
      facts: [
        {
          label: 'Minutes 1 to 8: questions',
          value:
            'Who uses it, and on which device? End with numbers: 1,200 seats, 300 people at the same moment, most of them on a phone.',
        },
        {
          label: 'Minutes 9 to 15: the data',
          value:
            'What does the browser keep? The seats with their price and state, the visible part of the plan, and the chosen seats.',
        },
        {
          label: 'Minutes 16 to 30: one tap',
          value:
            'Follow a tap to the server and back. At once, the seat says "checking", and not "yours". Then the server holds it for eight minutes, and the page shows the time. Or somebody else was faster, and the page says so.',
        },
        {
          label: 'Minutes 31 to 45: the hard part',
          value:
            'Choose one and go deep. Here, it is the seats that other people hold. One connection sends only the seats that change, also when a hold ends without a booking. After a break, the page loads all seats again.',
        },
        {
          label: 'Minutes 46 to 55: what goes wrong',
          value:
            'A lost connection, a slow phone, a person who uses only the keyboard. Offer the seats as a list, too, by row and price.',
        },
        { label: 'Minutes 56 to 60: your questions', value: 'Ask what the team\'s hardest page is, and how they test it.' },
        {
          label: 'Three sentences to say on the way',
          value:
            '"1,200 seats are few enough for SVG, so each seat can react to a tap and have a name." "The server decides who gets a seat, and the page only shows it." "With 50,000 seats, I would load and render only the part that is visible."',
        },
      ],
      practiceLink: { label: 'Design task: two people in one spreadsheet (free)', path: '/system-design/online-spreadsheet' },
      processLink: {
        label: 'See the design rounds in the reported process',
        fragment: 'salesforce-interview-process-1-stage-frontend-design',
      },
    },
    {
      id: 'the-behavioural-round',
      kicker: 'Round decoder',
      title: 'The culture round and the manager, with a drill',
      lede: ['Prepare three true stories: a bug, a conflict, and your work with AI.'],
      facts: [
        {
          label: 'The order',
          value: 'The situation in one sentence, then what you did yourself, and then the result with a number. Two minutes are enough.',
        },
        {
          label: 'After the fix',
          value:
            'In Bangalore, the talk about the bug went on with the analysis of its cause and with new end-to-end tests. So say what has changed since then.',
        },
      ],
      drill: {
        note: 'These five were reported, too, but are not in the question list.',
        questions: [
          {
            id: 'hard-to-work-with',
            text: 'Tell us about somebody who was very hard to work with, and how you dealt with it.',
            source: 'SMTS, 2025',
          },
          {
            id: 'criticism-of-your-code',
            text: 'A reviewer criticises your pull request. What do you do next?',
            source: 'MTS, 2025',
            kind: 'approach',
          },
          { id: 'a-good-review-comment', text: 'Which good comment did you leave in a code review lately?', source: 'MTS, 2023' },
          {
            id: 'conflict-with-your-manager',
            text: 'How do you handle a conflict with your manager?',
            source: 'MTS, 2023, and SMTS, 2026',
            kind: 'approach',
          },
          {
            id: 'help-a-new-colleague',
            text: 'How do you help a junior or a new colleague?',
            source: 'MTS, 2023',
            kind: 'approach',
          },
        ],
        checks: ['The story takes two minutes or less.', 'I say what I did myself, and what I do differently today.'],
        viewChecks: ['I can say it in one minute.', 'I give one example from my own work.'],
      },
      practiceLink: { label: 'How to tell a story about your work (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the culture round in the reported process', fragment: 'salesforce-interview-process-1-stage-culture-round' },
    },
  ],
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'The first question and the locked ones have a guide each: a task of our own, questions to ask, the steps of a good answer, and one mistake that is easy to make.',
    itemListName: 'Salesforce frontend interview answer guides',
    items: [
      {
        id: 'a-change-to-review',
        title: 'Review a small change with six bugs',
        statement:
          'A theatre sells tickets in the browser. A colleague adds a button that books a seat and asks for your review. Visiting groups write the `note` of their shows. For a sold-out show, the server answers 409 and gives the reason as JSON.\n' +
          '```\n' +
          'function BookSeat({ show }) {\n' +
          '  const [html, setHtml] = useState(\'\');\n' +
          '\n' +
          '  async function book() {\n' +
          '    const price = show.price || 25;\n' +
          '    const answer = await fetch(\'/api/bookings\', {\n' +
          '      method: \'POST\',\n' +
          '      headers: { \'Content-Type\': \'application/json\' },\n' +
          '      body: JSON.stringify({ id: show.id, price }),\n' +
          '    });\n' +
          '    const booking = await answer.json();\n' +
          '    setHtml(`Booked! ${booking.note}`);\n' +
          '  }\n' +
          '\n' +
          '  return (\n' +
          '    <>\n' +
          '      <div className="button" onClick={book}>Book</div>\n' +
          '      <p dangerouslySetInnerHTML={{ __html: html }} />\n' +
          '    </>\n' +
          '  );\n' +
          '}\n' +
          '```',
        whatThisMeasures: 'Do you find the bugs that cost money or trust, and say which one comes first?',
        clarifyFirst: ['Does the server check the price and the seat again?'],
        strongAnswer: [
          'Use it before you read it: book a free show and a sold-out one, click twice, then use only the keyboard. That shows four of the bugs.',
          '**1. Untrusted code runs in the page (XSS).** With `dangerouslySetInnerHTML`, the note becomes HTML. So `<img src="x" onerror="…">` in a note runs a script in the customer\'s browser. Render `<p>{message}</p>` instead.',
          '**2. The price comes from the browser.** Anybody can change the number before it is sent. Send only the id, and let the server look up the price.',
          '**3. A free show costs 25.** `0 || 25` is 25. With `??`, the 0 stays 0.',
          '**4. Two clicks are two bookings.** Ignore clicks while a request is running. But if the answer gets lost, the user clicks again. So make one key for each booking with `crypto.randomUUID()`, send it along, and keep it until an answer arrives. The server books each key only once.',
          '**5. A false "Booked!".** The code does not check `answer.ok`, so after a 409 the page says "Booked! undefined". If the connection fails, it says nothing.',
          '**6. The button is a div.** The keyboard cannot reach it. Use a `<button>`.',
          'The first comment in full: "This blocks the merge. The note of a group becomes HTML here, so it can run a script in the customer\'s browser. Could we render it as text?"',
          'Here, all six block the merge, because safety, money or the keyboard depends on them. A better name for a function does not.',
        ],
        commonMiss:
          'You ask for a check of `answer.ok`, and accept `if (!answer.ok) return;`. Now a click on a sold-out show does nothing at all. The page has to say "Sold out".',
        resourceLabel: 'How a page lets foreign code run (XSS), and how to stop it',
        resourcePath: '/javascript/trivia/js-xss-dom-sinks',
      },
      {
        id: 'map-in-the-browser',
        title: 'Design a map that people drag and zoom',
        statement: 'A city shows its 90,000 trees on a map. People use it mostly on a phone. Plan the frontend.',
        whatThisMeasures: 'Can you say what to load, and what only to move?',
        clarifyFirst: ['Does a server already deliver the map in small images?'],
        strongAnswer: [
          'A map comes in square images of 256 pixels, called tiles. A phone with 390 × 700 pixels shows at most 12 of them, and loads 30 with one more ring around. On a weak line, leave the ring out.',
          'The state is the zoom level, and `x` and `y` of the top left corner in map pixels. The tiles follow from it. At level 3, the map has 2³ = 8 tiles in each direction, so load nothing outside 0 to 7:\n' +
            '```\n' +
            'function tilesFor({ x, y, zoom }, width, height, ring) {\n' +
            '  const end = 2 ** zoom - 1;\n' +
            '  const range = (from, size) => {\n' +
            '    const first = Math.floor(from / 256) - ring;\n' +
            '    const last = Math.floor((from + size) / 256) + ring;\n' +
            '    return [Math.max(first, 0), Math.min(last, end)];\n' +
            '  };\n' +
            '  const cols = range(x, width); // the first and the last\n' +
            '  const rows = range(y, height);\n' +
            '  return { cols, rows };\n' +
            '}\n' +
            '```',
          'A drag moves one layer with `transform`, and loads new tiles only when these numbers change.',
          'During a pinch, scale the tiles that are there. Afterwards, go to the nearest whole level, with a factor of 2 for each level. The point under the finger must not move:\n' +
            '```\n' +
            'function zoomAt({ x, y }, finger, factor) {\n' +
            '  return {\n' +
            '    x: (x + finger.x) * factor - finger.x,\n' +
            '    y: (y + finger.y) * factor - finger.y,\n' +
            '  };\n' +
            '}\n' +
            '```',
          'Load the tiles on the screen first, only a few at a time. Until one arrives, enlarge the tile from the level above. A new view cancels the requests that it does not need, if no byte has arrived yet.',
          'As JSON, 90,000 trees are about 5 MB, so load them in parts, with the same tile numbers. From far away, the server sends only one number for each district.',
          'Draw the trees on a canvas over the map. A tap hits no element there, so look for the nearest tree in the loaded tiles, at most 20 pixels from the finger.',
          'Arrow keys move the map, + and − zoom it. For a screen reader, offer the trees as a list.',
        ],
        commonMiss:
          'The code zooms in around the top left corner and not around the finger. So the user\'s own street slides off the screen: one level deeper, the point at (300, 500) is at (600, 1000).',
        resourceLabel: 'Canvas, SVG or HTML elements',
        resourcePath: '/javascript/trivia/web-canvas-vs-svg-vs-dom',
      },
      {
        id: 'bars-without-a-library',
        title: 'Draw a bar chart in 20 minutes',
        statement:
          'An outdoor pool\'s page shows how many days it rained in each month. The data comes as `{ month: \'Jan\', days: 17 }`. Draw the bars in plain JavaScript.',
        whatThisMeasures: 'How do you turn numbers into sizes with one clear rule?',
        clarifyFirst: ['Can a value be missing, or below 0?'],
        strongAnswer: [
          'Twelve bars need no canvas, so use HTML elements. With horizontal bars, long names fit on a phone.',
          'Minutes 1 to 5, the scale. Here, 17 days give steps of 5 and an end at 20:\n' +
            '```\n' +
            'function scaleFor(values, parts = 4) {\n' +
            '  const max = Math.max(0, ...values);\n' +
            '  if (max === 0) return { step: 1, end: 1 };\n' +
            '  const power = 10 ** Math.floor(Math.log10(max / parts));\n' +
            '  const step = [1, 2, 5, 10]\n' +
            '    .map((n) => n * power)\n' +
            '    .find((size) => size * parts >= max);\n' +
            '  return { step, end: Math.ceil(max / step) * step };\n' +
            '}\n' +
            '```',
          'Minutes 6 to 12, the bars:\n' +
            '```\n' +
            'function draw(list, rows) {\n' +
            '  const sizes = rows.map(({ days }) =>\n' +
            '    Math.max(days ?? 0, 0));\n' +
            '  const { end } = scaleFor(sizes);\n' +
            '  const bars = rows.map(({ month, days }, i) => {\n' +
            '    const bar = document.createElement(\'li\');\n' +
            '    bar.textContent = `${month}: ${days ?? \'no data\'}`;\n' +
            '    const size = `${(sizes[i] / end) * 100}%`;\n' +
            '    bar.style.setProperty(\'--size\', size);\n' +
            '    return bar;\n' +
            '  });\n' +
            '  list.replaceChildren(...bars);\n' +
            '}\n' +
            '```',
          'In CSS, the text gets a fixed column, so all bars begin at the same line:\n' +
            '```\n' +
            'li { display: grid; grid-template-columns: 8rem 1fr; }\n' +
            'li::after {\n' +
            '  content: \'\';\n' +
            '  width: var(--size);\n' +
            '  background: steelblue;\n' +
            '}\n' +
            '```',
          'Minutes 13 to 20: a line for each step, a heading, and "No data for this year" when the list is empty.',
          'Below 0, this code draws no bar, because −4 rainy days are an error in the data.',
        ],
        commonMiss:
          'A missing month counts as 0. August arrives as `null`, and in JavaScript, `null / 20` is 0. So the chart shows a month without rain. An empty bar needs the words "no data".',
        resourceLabel: 'Canvas, SVG or HTML elements',
        resourcePath: '/javascript/trivia/web-canvas-vs-svg-vs-dom',
      },
      {
        id: 'chat-in-the-browser',
        title: 'Design a chat app, beginning with its data',
        statement:
          'The keepers of twelve mountain huts write to each other in the browser, in groups and in pairs. Plan the app, beginning with its data.',
        whatThisMeasures: 'Does your data keep every message once, and in the right place?',
        clarifyFirst: ['How long does a chat get?'],
        strongAnswer: [
          'Keep each message in one place. A chat is only a set of keys, and it is sorted when you show it:\n' +
            '```\n' +
            'const messages = new Map(); // key -> message\n' +
            'const chats = new Map(); // chat -> set of keys\n' +
            '\n' +
            'function put(news) {\n' +
            '  const { key } = news;\n' +
            '  const message = { ...messages.get(key), ...news };\n' +
            '  messages.set(key, message);\n' +
            '  const keys = chats.get(message.chat) ?? new Set();\n' +
            '  chats.set(message.chat, keys.add(key));\n' +
            '}\n' +
            '\n' +
            'function inOrder(chat) {\n' +
            '  const place = ({ number = Infinity }) => number;\n' +
            '  return [...(chats.get(chat) ?? [])]\n' +
            '    .map((key) => messages.get(key))\n' +
            '    .sort((a, b) => place(a) - place(b) || 0);\n' +
            '}\n' +
            '```',
          'The browser makes the `key` before it sends. After Enter, `put` adds the message with the state "sending", so it appears at once. The server answers with the same key, a number and the state "sent", and `put` changes the same message.',
          'The server numbers the messages of each chat, because the clock of a phone can be wrong. A message without a number is still on its way, so it stays at the end.',
          'Connection: send with a POST, and receive over Server-Sent Events. One person has many chats, so each event for this person also gets a number, in its `id` line. After a break, the browser sends the last `id` by itself (`Last-Event-ID`), and gets what it missed in every chat.',
          'Long chats: load 50 messages, and the next 50 when somebody scrolls up. The message on the screen must not jump, so keep the distance to the bottom:\n' +
            '```\n' +
            'const below = box.scrollHeight - box.scrollTop;\n' +
            'showOlder();\n' +
            'box.scrollTop = box.scrollHeight - below;\n' +
            '```',
        ],
        commonMiss:
          'The second try gets a new key. If only the answer got lost, the whole group now reads the message twice. Send the old key again. The server then saves nothing new, but it answers with the saved message and its number.',
        resourceLabel: 'A chat over Server-Sent Events or a WebSocket?',
        resourcePath: '/javascript/trivia/sse-vs-websocket-real-time',
      },
      {
        id: 'bind-by-hand',
        title: 'How call, apply and bind differ, and bind by hand',
        statement:
          'Here, `sail` reads the ferry\'s name from `this`. Say how `call`, `apply` and `bind` differ. Then write your own `bind`, as a method of all functions.\n' +
          '```\n' +
          'const ferry = { name: \'Freya\' };\n' +
          'function sail(port, hour) {\n' +
          '  return `${this.name}: ${port}, ${hour}`;\n' +
          '}\n' +
          '```',
        whatThisMeasures: 'Who decides what `this` is: the function or the call?',
        clarifyFirst: ['Must it work with `new` as well?'],
        strongAnswer: [
          '`sail.call(ferry, \'Oslo\', 9)` runs at once. `sail.apply(ferry, [\'Oslo\', 9])` does, too, but it gets a list. `sail.bind(ferry)` runs nothing and returns a new function.',
          'We call ours `tieTo`, because a new `bind` would change the whole page:\n' +
            '```\n' +
            'Function.prototype.tieTo = function (self, ...first) {\n' +
            '  const fn = this;\n' +
            '  return function tied(...rest) {\n' +
            '    const all = [...first, ...rest];\n' +
            '    if (new.target) return Reflect.construct(fn, all);\n' +
            '    return fn.apply(self, all);\n' +
            '  };\n' +
            '};\n' +
            '```',
          'Explain `const fn = this`: only in the outer function, `this` is `sail`. The arguments can come in two parts: `sail.tieTo(ferry, \'Oslo\')(9)`.',
          'With `new`, the tied `this` does not count, because `new` makes a fresh object.',
          'A second `bind` can add arguments, but it cannot change `this` again. An arrow function ignores the new `this`, because it has none of its own.',
          'Say what is missing: the built-in version sets a `name` and a `length`, and `new tied() instanceof tied` is true there.',
        ],
        commonMiss:
          '`fn.apply(self || window, all)` looks careful. But with `show.tieTo(0)`, the 0 turns into `window`. Pass `self` as it is: `apply` has its own rule for a missing `this`.',
        resourceLabel: 'call, apply and bind, compared',
        resourcePath: '/javascript/trivia/js-call-apply-bind',
      },
      {
        id: 'steps-in-a-loop',
        title: 'An endless loop, first with a timer, then with await',
        statement:
          'The sign at a radio studio\'s door shows "On air" for four seconds, "Please wait" for two and "Quiet" for three, again and again. Write it with `setTimeout`, then with promises.',
        whatThisMeasures: 'Does your async code leave the page free, and can somebody stop it?',
        clarifyFirst: ['Does somebody need to stop it?'],
        strongAnswer: [
          'Keep the steps in a list, such as `{ text: \'Quiet\', ms: 3000 }`. In the first version, a timer calls `next` again, and the caller gets a function that stops it:\n' +
            '```\n' +
            'function repeat(steps, show) {\n' +
            '  let timer;\n' +
            '  const next = (i) => {\n' +
            '    const { text, ms } = steps[i % steps.length];\n' +
            '    timer = setTimeout(next, ms, i + 1);\n' +
            '    show(text);\n' +
            '  };\n' +
            '  if (steps.length > 0) next(0);\n' +
            '  return () => clearTimeout(timer);\n' +
            '}\n' +
            '```',
          'The timer starts before `show`, so from the second step on, `show` itself can stop the loop, too.',
          'The second version reads like the task:\n' +
            '```\n' +
            'async function run(steps, show, signal) {\n' +
            '  while (steps.length > 0) {\n' +
            '    for (const { text, ms } of steps) {\n' +
            '      if (signal.aborted) return;\n' +
            '      show(text);\n' +
            '      await wait(ms, signal);\n' +
            '    }\n' +
            '  }\n' +
            '}\n' +
            '```',
          'The `signal` comes from an `AbortController`. After `abort()`, `wait` clears its timer and also ends its promise. Otherwise, `run` would hang at the `await`:\n' +
            '```\n' +
            'const wait = (ms, signal) => new Promise((done) => {\n' +
            '  if (signal.aborted) return done();\n' +
            '  const finish = () => {\n' +
            '    clearTimeout(timer);\n' +
            '    signal.removeEventListener(\'abort\', finish);\n' +
            '    done();\n' +
            '  };\n' +
            '  const timer = setTimeout(finish, ms);\n' +
            '  signal.addEventListener(\'abort\', finish);\n' +
            '});\n' +
            '```',
          'Timers are often late, and the delays add up. To stay on time, plan each step from the start with `performance.now()`, and wait only for the rest.',
        ],
        commonMiss:
          'The loop says `while (true)`, and nobody checks for an empty list. Then it never reaches an `await`, and the tab hangs. The check `steps.length > 0` prevents it.',
        resourceLabel: 'Promise chains and async/await',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'time-ranges',
        title: 'Sort first: two questions about time ranges',
        statement:
          'Three ferries wait in a harbour, from 9 to 11, from 14 to 15 and from 10 to 12. So the list is `[[9, 11], [14, 15], [10, 12]]`. First: at which times is a ferry in the harbour? Second: how many piers do they need?',
        whatThisMeasures: 'Do you see that sorting makes both questions easy?',
        clarifyFirst: ['If one stay ends at 11 and the next begins at 11, do they belong together?'],
        strongAnswer: [
          'Say the idea first: "Sorted by start, a stay can only touch the last range that I have kept."\n' +
            '```\n' +
            'function join(stays) {\n' +
            '  const sorted = stays\n' +
            '    .map((stay) => [...stay])\n' +
            '    .sort((a, b) => a[0] - b[0]);\n' +
            '  const joined = [];\n' +
            '  for (const [start, end] of sorted) {\n' +
            '    const last = joined.at(-1);\n' +
            '    if (last && start <= last[1]) {\n' +
            '      last[1] = Math.max(last[1], end);\n' +
            '    } else {\n' +
            '      joined.push([start, end]);\n' +
            '    }\n' +
            '  }\n' +
            '  return joined; // [[9, 12], [14, 15]]\n' +
            '}\n' +
            '```',
          '`<=` joins `[9, 11]` and `[11, 12]`, and `<` keeps them apart.',
          'For the piers, count how many ferries arrive and leave:\n' +
            '```\n' +
            'function piersNeeded(stays) {\n' +
            '  const moves = stays\n' +
            '    .flatMap(([start, end]) => [[start, 1], [end, -1]])\n' +
            '    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);\n' +
            '  let now = 0;\n' +
            '  let most = 0;\n' +
            '  for (const [, change] of moves) {\n' +
            '    now += change;\n' +
            '    most = Math.max(most, now);\n' +
            '  }\n' +
            '  return most; // 2\n' +
            '}\n' +
            '```',
          'At the same hour, the −1 comes before the +1. So a ferry that leaves at 11 makes room for the next one.',
          'Both functions cost O(n log n), because of the sort. A heap, the other common answer, is not faster.',
        ],
        commonMiss:
          'You write `last[1] = end` and forget `Math.max`. With `[9, 15]` and `[10, 11]`, the long stay suddenly ends at 11.',
        resourceLabel: 'Algorithms for frontend interviews (free guide)',
        resourcePath: '/guides/interview-blueprint/dsa-for-fe',
      },
      {
        id: 'later-with-finally',
        title: 'Write a small Promise: "then" first, the rest follows',
        statement:
          'Write `Later`, a small Promise of your own. It is used like the real one: `new Later((resolve, reject) => …)`, and then `then`, `catch` and `finally`.',
        whatThisMeasures: 'What does `then` return, and what does it wait for?',
        clarifyFirst: ['May a callback return another promise, and should the chain wait for it?'],
        strongAnswer: [
          'A `Later` gives one answer, once. Whoever asks too early goes on a list:\n' +
            '```\n' +
            'class Later {\n' +
            '  #answer; // { ok, value }\n' +
            '  #early = [];\n' +
            '\n' +
            '  constructor(start) {\n' +
            '    const give = (ok) => (value) => {\n' +
            '      if (this.#answer) return;\n' +
            '      this.#answer = { ok, value };\n' +
            '      this.#early.forEach((ask) => this.#ask(ask));\n' +
            '    };\n' +
            '    const fail = give(false);\n' +
            '    try {\n' +
            '      start(give(true), fail);\n' +
            '    } catch (error) {\n' +
            '      fail(error);\n' +
            '    }\n' +
            '  }\n' +
            '\n' +
            '  #ask(callback) {\n' +
            '    if (!this.#answer) this.#early.push(callback);\n' +
            '    else queueMicrotask(() => callback(this.#answer));\n' +
            '  }\n' +
            '```',
          '`then` returns a new `Later`, and the result of your callback becomes its answer:\n' +
            '```\n' +
            '  then(onDone, onFail) {\n' +
            '    return new Later((resolve, reject) => {\n' +
            '      this.#ask(({ ok, value }) => {\n' +
            '        const pass = ok ? resolve : reject;\n' +
            '        const step = ok ? onDone : onFail;\n' +
            '        if (typeof step !== \'function\') {\n' +
            '          return pass(value);\n' +
            '        }\n' +
            '        try {\n' +
            '          const next = step(value);\n' +
            '          if (typeof next?.then === \'function\') {\n' +
            '            next.then(resolve, reject);\n' +
            '          } else resolve(next);\n' +
            '        } catch (error) {\n' +
            '          reject(error);\n' +
            '        }\n' +
            '      });\n' +
            '    });\n' +
            '  }\n' +
            '```',
          'The check for `next.then` also finds a built-in promise, so the chain waits for `fetch`, too. Without a callback, `pass` hands the value or the error on. Now the rest is short:\n' +
            '```\n' +
            '  catch(onFail) {\n' +
            '    return this.then(undefined, onFail);\n' +
            '  }\n' +
            '  finally(tidy) {\n' +
            '    return this.then(\n' +
            '      (value) => { tidy(); return value; },\n' +
            '      (error) => { tidy(); throw error; },\n' +
            '    );\n' +
            '  }\n' +
            '}\n' +
            '```',
          'Say what is missing: `resolve` with another promise, `finally` without a function or with one that returns a promise, and a warning for an error that nobody catches.',
        ],
        commonMiss:
          'A short `finally` only returns `this.then(tidy, tidy)`. Then the value is lost, and a failed request looks like a success in the next `then`.',
        resourceLabel: 'Write Promise.any',
        resourcePath: '/javascript/coding/js-promise-any',
      },
      {
        id: 'message-box-with-tags',
        title: 'Design a message box in which people tag each other',
        statement:
          'The crew of a radio station writes in one chat. After an `@`, the box offers names. Plan the box: its parts, its data, and the way to the server and back.',
        whatThisMeasures: 'Do you keep apart what the user sees and what the server needs?',
        clarifyFirst: ['Can two people have the same name?'],
        strongAnswer: [
          'First decide what the box is. Take a `textarea`: the cursor, pasting, Japanese input and screen readers work without your code. It holds only letters, so a second list says which of them are a tag. You need `contenteditable` only if a tag has to look like a chip and disappear as one piece.',
          'A menu of names opens after an `@` in the word before the cursor:\n' +
            '```\n' +
            'function tagAt(text, cursor) {\n' +
            '  const before = text.slice(0, cursor);\n' +
            '  const found = /(?:^|\\s)@(\\S*)$/.exec(before);\n' +
            '  if (!found) return null;\n' +
            '  const name = found[1];\n' +
            '  return { from: cursor - name.length - 1, name };\n' +
            '}\n' +
            '```',
          'Ask the server for names after a pause of 200 ms, and ignore late answers. Then send this:\n' +
            '```\n' +
            '{\n' +
            '  "key": "m-31",\n' +
            '  "text": "@Ida, can you read the news?",\n' +
            '  "tags": [{ "user": "u7", "from": 0, "to": 4 }]\n' +
            '}\n' +
            '```',
          'The user sees a name, and the server gets an id, which stays the same when Ida\'s name changes. After each input, the tags have to move with their letters:\n' +
            '```\n' +
            'function keepTags(tags, old, text, cursor) {\n' +
            '  const more = text.length - old.length;\n' +
            '  const end = cursor - more; // behind it: no change\n' +
            '  let start = 0;\n' +
            '  while (start < Math.min(cursor, end)\n' +
            '    && old[start] === text[start]) start++;\n' +
            '  return tags.flatMap((tag) => {\n' +
            '    const { from, to } = tag;\n' +
            '    if (to <= start) return [tag];\n' +
            '    if (from < end) return []; // now it is plain text\n' +
            '    return [{ ...tag, from: from + more, to: to + more }];\n' +
            '  });\n' +
            '}\n' +
            '```',
          'Send with a POST, because its status says whether it worked. Receive over Server-Sent Events, because one direction is enough. After an error, the message stays with the button "Try again", which sends the same key.',
          'Keys: with the menu open, the arrows choose and Enter inserts the name. Otherwise, Enter sends. Check `event.isComposing`, because in Japanese, Enter also finishes a word.',
        ],
        commonMiss:
          'The code opens the menu after every `@`, so it also opens in the middle of `ida@radio.example`. `tagAt` wants a space or the start of the text before the `@`.',
        resourceLabel: 'A chat over Server-Sent Events or a WebSocket?',
        resourcePath: '/javascript/trivia/sse-vs-websocket-real-time',
      },
      {
        id: 'search-bar-tests',
        title: 'Plan a search bar from six tests',
        statement:
          'A garden shop has 40,000 articles and a search bar at the top of every page. Write down six tests first. Then derive the design from them.',
        whatThisMeasures: 'How early do you think of slow, empty and failed searches?',
        clarifyFirst: ['Do we know which articles sell best?'],
        strongAnswer: [
          '**Test 1: type "tom" quickly.** One request goes out, not three. 250 ms after the last key, a debounced function reads the field and calls `suggest`. An empty field also does this at once, or a late answer opens the list.',
          '**Test 2: the answer for "to" comes after the one for "tom".** The list still shows "tom".',
          '**Test 3: delete a letter and type it again.** No new request, even if the first answer is still on its way. So the cache holds promises:\n' +
            '```\n' +
            'const cache = new Map(); // word -> promise\n' +
            'let latest = 0;\n' +
            '\n' +
            'async function suggest(text, show) {\n' +
            '  const turn = ++latest;\n' +
            '  const key = text.trim().toLowerCase();\n' +
            '  if (!key) return show(\'closed\');\n' +
            '  show(\'searching\');\n' +
            '  if (!cache.has(key)) {\n' +
            '    const answer = load(key);\n' +
            '    cache.set(key, answer);\n' +
            '    answer.catch(() => cache.delete(key));\n' +
            '  }\n' +
            '  try {\n' +
            '    const list = await cache.get(key);\n' +
            '    if (turn === latest) show(\'open\', list);\n' +
            '  } catch {\n' +
            '    if (turn === latest) show(\'failed\');\n' +
            '  }\n' +
            '}\n' +
            '```',
          'A failed request leaves the cache, and `load` has its own time limit:\n' +
            '```\n' +
            'async function load(key) {\n' +
            '  const word = encodeURIComponent(key);\n' +
            '  const answer = await fetch(`/api/shop?q=${word}`, {\n' +
            '    signal: AbortSignal.timeout(4000),\n' +
            '  });\n' +
            '  if (!answer.ok) throw Error(`HTTP ${answer.status}`);\n' +
            '  return answer.json();\n' +
            '}\n' +
            '```',
          '**Test 4: no text, no answer yet, no results, no connection.** The list closes, the old list stays under "Searching…", or a message says "Nothing found" or "Search does not work at the moment".',
          '**Test 5: keyboard only.** Arrows choose, Enter opens, Escape closes. A screen reader says how many suggestions there are.',
          '**Test 6: "tom" fits 3,000 articles.** The list shows eight. First come names that begin with "tom", then names in which a later word does, such as "Cherry tomatoes". In both groups, what sells best comes first. The server sorts, because only it knows all articles.',
        ],
        commonMiss: 'You forget to encode the search word. Then "black & white" becomes "black ", because the `&` ends the value.',
        resourceLabel: 'Write debounce',
        resourcePath: '/javascript/coding/js-debounce',
      },
      {
        id: 'two-people-one-text',
        title: 'Design a text editor in which two people type at once',
        statement:
          'Two cooks write one shopping list, `flour, apples`. At the same moment, Ana adds the word `rye` and a space at position 0, and Ben adds `6` and a space at position 7. Plan the editor, and bring these changes together by hand.',
        whatThisMeasures: 'Can you explain a conflict between two people with a small example?',
        clarifyFirst: ['Must it work without a connection, and for how long?'],
        strongAnswer: [
          'The browser keeps a list of blocks and no HTML. Each block has a text and styles, such as "bold from 4 to 9".',
          'People type into an element with `contenteditable`. Stop each `beforeinput` event, change your data, render the block, and put the cursor back. Only while somebody composes a word, for example in Japanese, let the browser write, and read the block at the end.',
          'Send small changes and not the whole document, or the last one to save deletes the other person\'s words. Ana\'s change arrives first. If the server uses Ben\'s as it is, the list says `rye flo6 ur, apples`. Ben\'s position has to move by four characters, because Ana typed three letters and a space:\n' +
            '```\n' +
            'function shift(change, other) { // by: who typed it\n' +
            '  const isBefore = other.at < change.at\n' +
            '    || (other.at === change.at && other.by < change.by);\n' +
            '  if (!isBefore) return change;\n' +
            '  return { ...change, at: change.at + other.text.length };\n' +
            '}\n' +
            '```',
          'That is right only if Ben had not seen Ana\'s change. So each change says how many changes its author had `seen`:\n' +
            '```\n' +
            'const history = []; // all changes, in sequence\n' +
            '\n' +
            'function receive({ seen, ...change }) {\n' +
            '  const moved = history.slice(seen).reduce(shift, change);\n' +
            '  history.push(moved);\n' +
            '  return moved; // for all screens\n' +
            '}\n' +
            '```',
          'With `seen: 0`, Ben\'s change moves to 11, and the list says `rye flour, 6 apples`. With `seen: 1`, it stays at 7. If both type at the same place, `by` decides, so both words stay whole.',
          'Ben\'s screen shows each typed letter at once, but it sends one change at a time and waits for the answer. If Ana\'s change arrives meanwhile, `shift` moves it over Ben\'s waiting changes, one by one, and each of them over it.',
          '"Undo" sends the opposite of your own last change, shifted in the same way. Deletions can overlap, so they need rules of their own.',
          'This is operational transformation (OT), and one server puts the changes in sequence. A CRDT merges without a server, because each character has its own id. Choose it when people often write offline for hours. In a real project, use a library, such as ProseMirror with one server, or Yjs for a CRDT.',
        ],
        commonMiss: 'The editor saves `innerHTML`. So a paragraph pasted from an email brings its fonts and sizes into your data.',
        resourceLabel: 'Design task: a team that works on one board',
        resourcePath: '/system-design/team-task-board',
      },
      {
        id: 'questions-by-dragging',
        title: 'Design a query tool: a tree behind drag and drop',
        statement:
          'A theatre wants to find costumes, such as "made before 1950, and of wool or silk". The staff drag rules together and write no code. Plan the tool.',
        whatThisMeasures: 'Do you see the tree behind the boxes that people drag?',
        clarifyFirst: ['Can a group contain another group?'],
        strongAnswer: [
          '**Data.** A rule has a field, an operator and a value. A group has `join` (all or any) and `items`, which may be groups, too. So the query is a tree, and a drag moves a node from one list to another.',
          '**Screen.** On the left are the fields, such as "year" and "material". In the middle, each group is a box, with a button "all" or "any" at the top. Below, the page shows how many costumes fit, and the first ten.',
          '**A new rule.** Drag a field into a group, and two inputs appear. The type of the field decides which ones: a year gets "before", "after" or "is" and a number, and a material gets a list from the server. A rule without a value is marked, and the page leaves it out of the search.',
          '**The drop.** It goes into the group under the pointer. A line shows the place, which depends on the middle of each part:\n' +
            '```\n' +
            'function placeFor(y, list, dragged) { // list: only parts\n' +
            '  const parts = [...list.children]\n' +
            '    .filter((part) => part !== dragged);\n' +
            '  const next = parts.findIndex((part) => {\n' +
            '    const { top, height } = part.getBoundingClientRect();\n' +
            '    return y < top + height / 2;\n' +
            '  });\n' +
            '  return next < 0 ? parts.length : next;\n' +
            '}\n' +
            '```',
          'Without the `filter`, a part lands one place too low in its own group. Nobody may drop a group into itself or into a group inside it. For people who cannot drag, each part has a menu with "Move to group …".',
          '**The search.** One function tests a costume against the tree. A missing year must not count, and `null < 1950` is true:\n' +
            '```\n' +
            'const ops = {\n' +
            '  before: (a, b) => a < b,\n' +
            '  after: (a, b) => a > b,\n' +
            '  is: (a, b) => a === b,\n' +
            '};\n' +
            '\n' +
            'function matches(node, costume) {\n' +
            '  if (node.items) {\n' +
            '    if (node.items.length === 0) return true;\n' +
            '    const fits = (item) => matches(item, costume);\n' +
            '    return node.join === \'all\'\n' +
            '      ? node.items.every(fits)\n' +
            '      : node.items.some(fits);\n' +
            '  }\n' +
            '  const value = costume[node.field];\n' +
            '  if (value == null) return false;\n' +
            '  return ops[node.op](value, node.value);\n' +
            '}\n' +
            '```',
          'An empty group fits everything, so a new query shows all costumes. When another group becomes empty, delete it, and its parent if that is empty, too.',
          'The page sends the tree as JSON and never as SQL. The server checks the person\'s rights, and each `field` and `join`, because a typing error there gives a wrong list. A wrong operator throws an error.',
        ],
        commonMiss:
          '`matches` has no line for an empty group. `[].some(…)` is false, so the tool finds nothing after somebody deletes the last rule of an "any" group.',
        resourceLabel: 'Design task: a dashboard with widgets to drag',
        resourcePath: '/system-design/dashboard-widgets-draggable-resizable',
      },
      {
        id: 'untrusted-code-with-a-limit',
        title: 'Design a site for coding tasks, and its Run button',
        statement:
          'On our example site, people open a task, write `double(n)`, press Run and see which tests pass. Plan the page first, and then this button.',
        whatThisMeasures: 'Why is the Run button dangerous, and does your plan cover the whole page?',
        clarifyFirst: ['Does the result count for something, such as a job?'],
        strongAnswer: [
          'The page has three parts: the task, the editor and the tests. On a phone, they are three tabs. The task comes as HTML. The editor is a large script, so load it afterwards, and show a `textarea` until then.',
          'The data: a draft for each task, and a state for each test, such as running, passed, failed or too slow. Compare lists and objects by their content, not with `===`. Save the draft on the device while the user types, and in the account when they pause.',
          'The Run button: with `eval` on the page, the code could read what the user sees, and one endless loop would freeze the tab. So use a worker, and end it after two seconds. `code` is the string from the editor:\n' +
            '```\n' +
            'const ours = `\n' +
            'onmessage = async ({ data }) => {\n' +
            '  try {\n' +
            '    const value = await double(data);\n' +
            '    postMessage({ answer: { value } });\n' +
            '  } catch (error) {\n' +
            '    postMessage({ answer: { error: String(error) } });\n' +
            '  }\n' +
            '};`;\n' +
            '\n' +
            'function runCode(code, input, limit = 2000) {\n' +
            '  const url = URL.createObjectURL(new Blob([code, ours]));\n' +
            '  const worker = new Worker(url);\n' +
            '  return new Promise((resolve) => {\n' +
            '    setTimeout(resolve, limit, { error: \'Too slow\' });\n' +
            '    worker.onerror = ({ message }) =>\n' +
            '      resolve({ error: message });\n' +
            '    worker.onmessage = ({ data }) => {\n' +
            '      if (data?.answer) resolve(data.answer);\n' +
            '    };\n' +
            '    worker.postMessage(input);\n' +
            '  }).finally(() => {\n' +
            '    worker.terminate();\n' +
            '    URL.revokeObjectURL(url);\n' +
            '  });\n' +
            '}\n' +
            '```',
          'In a worker, the code can still call your server with the user\'s cookies. So put `runCode` into an `iframe` with `sandbox="allow-scripts"`, which cannot read cookies or touch the page. The page sends it the code with `postMessage`, and accepts an answer only if `event.source` is this frame.',
          'The frame\'s Content Security Policy forbids all requests with `default-src \'none\'`. It needs two exceptions: your own script, and `worker-src blob:` for the worker.',
          'If the result counts, run hidden tests on the server, because users can change everything in their own browser.',
        ],
        commonMiss:
          'The timer runs in the same thread as the code. During `while (true) {}`, it never gets its turn, and the page hangs. Only another thread can stop the loop.',
        resourceLabel: 'How a page and its iframe talk to each other',
        resourcePath: '/javascript/trivia/js-page-iframe-communication',
      },
      {
        id: 'one-page-in-grid',
        title: 'Choose between flexbox and grid, then write a page in grid',
        statement:
          'A radio station\'s page has a header, a list of shows on the left, the open show on the right and a player at the bottom. What do you build with flexbox, and what with grid? Then write the grid.',
        whatThisMeasures: 'When is grid the better choice, and can you write it from memory?',
        clarifyFirst: ['What should happen on a phone?'],
        strongAnswer: [
          '"Flexbox puts things in one direction, and they share the space. Grid has rows and columns at the same time, and my layout says where each thing goes."',
          'So the page is a grid, and the header with its logo and buttons is a flexbox:\n' +
            '```\n' +
            '.page {\n' +
            '  display: grid;\n' +
            '  min-height: 100dvh;\n' +
            '  gap: 1rem;\n' +
            '  grid-template-columns: 14rem minmax(0, 1fr);\n' +
            '  grid-template-rows: auto 1fr auto;\n' +
            '  grid-template-areas:\n' +
            '    \'head   head\'\n' +
            '    \'shows  open\'\n' +
            '    \'player player\';\n' +
            '}\n' +
            'header { grid-area: head; }\n' +
            'nav { grid-area: shows; }\n' +
            'main { grid-area: open; }\n' +
            'footer {\n' +
            '  grid-area: player;\n' +
            '  position: sticky;\n' +
            '  bottom: 0;\n' +
            '  background: white;\n' +
            '}\n' +
            '```',
          '`auto 1fr auto` gives the middle row all the free height. So the player is at the bottom, even if the show has only one line. With a long show, `sticky` keeps it on the screen.',
          'On a phone, use one column:\n' +
            '```\n' +
            '@media (max-width: 40rem) {\n' +
            '  .page {\n' +
            '    grid-template-columns: minmax(0, 1fr);\n' +
            '    grid-template-rows: auto auto 1fr auto;\n' +
            '    grid-template-areas: \'head\' \'shows\' \'open\' \'player\';\n' +
            '  }\n' +
            '}\n' +
            '```',
          'Keep the HTML in the order in which people read. Grid can show another order, but the Tab key follows the HTML.',
        ],
        commonMiss:
          'The column is `1fr` and not `minmax(0, 1fr)`. Then a wide table widens the whole page, even in a box with `overflow-x: auto`.',
        resourceLabel: 'A gallery of cards in CSS grid',
        resourcePath: '/css/coding/css-grid-card-gallery',
      },
      {
        id: 'where-the-click-went',
        title: 'Find out why a click takes 600 ms, then make it fast',
        statement:
          'On a museum\'s page, a button sorts a table of 6,000 objects by name, "Vase 9" before "Vase 10". After a click, the new order appears in almost 600 ms. Where did the time go, and what do you change first?',
        whatThisMeasures: 'Do you measure the parts of a click before you change the code?',
        clarifyFirst: ['Do we have numbers from real users, and is it slow for all of them?'],
        strongAnswer: [
          'Interaction to Next Paint (INP) is one number for a whole visit: usually the slowest time from a click, a tap or a key to the next frame. A page is good when at least three of four visits stay at 200 ms or less (the 75th percentile). Above 500 ms, it is poor.',
          'One click gives several entries with the same `interactionId`, such as `pointerup` and `click`. Keep the longest. `duration` is rounded to 8 ms, so if two are about equal, keep the one with more work:\n' +
            '```\n' +
            'const work = (e) => e.processingEnd - e.processingStart;\n' +
            'const slowest = new Map(); // interactionId -> entry\n' +
            '\n' +
            'new PerformanceObserver((list) => {\n' +
            '  for (const e of list.getEntries()) {\n' +
            '    if (!e.interactionId) continue;\n' +
            '    const old = slowest.get(e.interactionId);\n' +
            '    const more = e.duration - (old?.duration ?? 0);\n' +
            '    if (more > 8 || (more >= -8 && work(e) > work(old))) {\n' +
            '      slowest.set(e.interactionId, e);\n' +
            '    }\n' +
            '  }\n' +
            '}).observe({\n' +
            '  type: \'event\', durationThreshold: 40, buffered: true,\n' +
            '});\n' +
            '```',
          'Each entry has three parts. The wait goes from `startTime` to `processingStart`, and the work to `processingEnd`. The paint is the rest of the `duration`. In our test, the click waited for 1 ms, worked for about 360 ms and painted for about 200 ms. The entry for `pointerup` was just as long, but with 0 ms of work it looked like a slow paint.',
          'Why does the work take so long? `localeCompare` with the option `numeric` starts from zero for every pair of names, and the page gets 6,000 new rows. Use one `Intl.Collator`, and show 50 rows at a time:\n' +
            '```\n' +
            'const { compare } = new Intl.Collator(\'en\',\n' +
            '  { numeric: true });\n' +
            'let page = 0;\n' +
            'const showPage = () =>\n' +
            '  render(objects.slice(page * 50, page * 50 + 50));\n' +
            '\n' +
            'sortButton.onclick = () => {\n' +
            '  objects.sort((a, b) => compare(a.name, b.name));\n' +
            '  page = 0;\n' +
            '  showPage();\n' +
            '};\n' +
            '```',
          '"Next" adds 1 to `page` and calls `showPage`. The browser\'s own search finds only these 50 rows, so offer a search field.',
          'In our test, the whole click then took less than 40 ms. If the work has to stay long, move it to a worker.',
        ],
        commonMiss:
          'You write `async` before the handler, or `await null` before the sorting. The click stays as slow as before, because a promise does not start a new task, and the browser paints only between two tasks. `setTimeout` or `scheduler.yield()` starts one.',
        resourceLabel: '10,000 rows, and only twenty of them in the page',
        resourcePath: '/react/coding/react-virtualized-list-recycling',
      },
      {
        id: 'follow-the-data',
        title: 'Find out why a table is empty, then make it faster',
        statement:
          'A ferry company\'s page shows today\'s ferries. Last night, some people saw an empty table and no message. Find the cause. Then make the table faster.',
        whatThisMeasures: 'Can you look for a cause step by step, without guessing?',
        clarifyFirst: ['Who saw it empty, at what time, and is it still empty?'],
        strongAnswer: [
          'Look at the console first, because an error while rendering also leaves the table empty.',
          'Count the `tbody tr` elements. If there are 40, their cells are empty, or the CSS hides them.',
          'If there are none, open the network panel. No request: an effect did not run. Blocked by CORS: the API does not allow this page. A 401: the person is signed out. A 500: read the server\'s log.',
          'A 200 with ferries in it: the code expects another shape. This version says so:\n' +
            '```\n' +
            'async function loadFerries(day) {\n' +
            '  const answer = await fetch(`/api/ferries?day=${day}`, {\n' +
            '    signal: AbortSignal.timeout(8000),\n' +
            '  });\n' +
            '  if (!answer.ok) {\n' +
            '    throw Error(\'HTTP error\', { cause: answer.status });\n' +
            '  }\n' +
            '  const { ferries } = await answer.json();\n' +
            '  if (!Array.isArray(ferries)) {\n' +
            '    throw Error(\'The answer has no list of ferries\');\n' +
            '  }\n' +
            '  return ferries;\n' +
            '}\n' +
            '```',
          'A 200 with an empty list: look at the question. `new Date().toISOString()` gives the day in UTC. In Oslo, it still says yesterday until one or two o\'clock at night, and yesterday\'s ferries have left. Ask for the day at the harbour:\n' +
            '```\n' +
            'const day = new Date().toLocaleDateString(\'sv-SE\',\n' +
            '  { timeZone: \'Europe/Oslo\' }); // 2027-01-01\n' +
            '```',
          'Show three different messages: "No ferries today" for an empty list, "Please sign in" if `error.cause` is 401, and otherwise "The list did not load".',
          'Now faster. First see in the network panel where the time goes. Often, requests wait for each other without a reason. Send them together:\n' +
            '```\n' +
            'const [user, ferries] = await Promise.all([\n' +
            '  loadUser(),\n' +
            '  loadFerries(day),\n' +
            ']);\n' +
            '```',
          'If the server itself is slow, show the rows of the last visit at once, with their time, and then the new ones. If the answer is large, send fewer columns, or 50 rows at a time.',
        ],
        commonMiss:
          '`setRows(data.ferries ?? [])` looks safe. After the server renames the field to `departures`, the page says "No ferries today", and the harbour is full.',
        resourceLabel: 'How to make a page load faster',
        resourcePath: '/javascript/trivia/web-performance-optimize-load-time',
      },
      {
        id: 'one-list-one-render',
        title: 'Add, rename and delete in plain JavaScript',
        statement:
          'A city\'s gardeners keep a list of their plants. They add a plant, rename it and delete it. Write it in plain JavaScript, in one hour.',
        whatThisMeasures: 'How do the page and the data stay in agreement without a framework?',
        clarifyFirst: ['Must the list survive a reload?'],
        strongAnswer: [
          'One rule for the whole app: change the data, then call `render`. No handler changes the page itself:\n' +
            '```\n' +
            'let plants = []; // { id, name }\n' +
            'let draft = null; // the new name: { id, text }\n' +
            '\n' +
            'function render() {\n' +
            '  list.replaceChildren(...plants.map(({ id, name }) => {\n' +
            '    const row = document.createElement(\'li\');\n' +
            '    row.dataset.id = id;\n' +
            '    row.append(\n' +
            '      draft?.id === id ? field(draft.text) : name,\n' +
            '      button(\'Rename\'),\n' +
            '      button(\'Delete\'),\n' +
            '    );\n' +
            '    return row;\n' +
            '  }));\n' +
            '  list.querySelector(\'input\')?.focus();\n' +
            '}\n' +
            '```',
          'One exception: while somebody types a new name, only store the text. A `render` after each key would replace the input, and the focus would be gone after the first letter:\n' +
            '```\n' +
            'function field(text) {\n' +
            '  const input = document.createElement(\'input\');\n' +
            '  input.value = text;\n' +
            '  input.oninput = () => { draft.text = input.value; };\n' +
            '  return input;\n' +
            '}\n' +
            '\n' +
            'function button(action) {\n' +
            '  const made = document.createElement(\'button\');\n' +
            '  made.textContent = action;\n' +
            '  made.dataset.action = action;\n' +
            '  return made;\n' +
            '}\n' +
            '```',
          'The list listens for all its buttons. `closest` finds the button when somebody clicks on an icon in it:\n' +
            '```\n' +
            'list.addEventListener(\'click\', ({ target }) => {\n' +
            '  const id = target.closest(\'li\')?.dataset.id;\n' +
            '  const action = target.closest(\'button\')?.dataset.action;\n' +
            '  if (action === \'Delete\') {\n' +
            '    plants = plants.filter((plant) => plant.id !== id);\n' +
            '  } else if (action === \'Rename\' && draft?.id !== id) {\n' +
            '    const { name } = plants.find((p) => p.id === id);\n' +
            '    draft = { id, text: name };\n' +
            '  } else return;\n' +
            '  render();\n' +
            '});\n' +
            '```',
          'Enter and Escape in the input end the renaming. Enter also saves the text, if it is not empty. Then set `draft` to `null`, call `render`, and put the focus on "Rename" again. Call `preventDefault()` first, or the same Enter also presses this button.',
          'Add: listen to `submit` of the form, so that Enter works. Use `crypto.randomUUID()` for the id.',
          'After a delete, the pressed button is gone, and the focus with it. Move it to the next row or the last one, or to the form when the list is empty. With an `aria-label`, call the button "Delete Ivy" and the input "New name".',
        ],
        commonMiss:
          'New plants get `plants.length + 1` as their id. Then no button works, because `dataset.id` is the string \'3\', and the id is the number 3. With `String(…)`, it works until somebody deletes the first of three plants and adds one. Now two have the id 3, and one click deletes both.',
        resourceLabel: 'Event delegation: one listener for a whole list',
        resourcePath: '/javascript/trivia/js-event-delegation',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Salesforce frontend interview preparation plan',
    intro:
      'Plan for about two hours a day. For a frontend job, days 1 to 4 matter most. For a full-stack or MTS job, begin with day 5. Tasks with the mark (Premium) and all locked questions need Premium.',
    days: [
      {
        day: 'Day 1',
        focus:
          'Design aloud: plan the theatre with 1,200 seats in one hour, with our plan. Then do the same with an online map or a chat app (questions 3 and 7).',
        artifact: 'One page with the data, one tap followed to the server, and three sentences.',
        practice: [
          { label: 'Design task: two people in one spreadsheet', path: '/system-design/online-spreadsheet' },
          { label: 'Design task: a map to drag and zoom (Premium)', path: '/system-design/zoomable-map-in-the-browser' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'Read other people\'s code: review the component in question 1, and compare your comments with the answer guide. Then find the causes of six bug reports.',
        artifact: 'Six comments, sorted by damage, each with a proposal.',
        practice: [
          { label: 'Six bug reports: find each cause', path: '/react/coding/react-vanilla-repair-a-list' },
          { label: 'Four pull requests to review (Premium)', path: '/react/coding/react-four-pull-requests-review' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Charts and speed: draw the bar chart in 20 minutes. Then record a slow page in the browser, and name the part that takes the time.',
        artifact: 'A chart with round steps, and a recording that you can explain.',
        practice: [
          { label: 'A bar chart in plain JavaScript', path: '/react/coding/react-vanilla-bar-chart' },
          { label: 'Why a page stutters, and how to find the cause', path: '/javascript/trivia/web-low-frame-rate' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'JavaScript by hand: write bind, a debounced function and the steps that repeat. Finish with your own Promise (Premium).',
        artifact: 'Three short functions that you can explain line by line.',
        practice: [
          { label: 'Write bind yourself', path: '/javascript/coding/js-implement-bind' },
          { label: 'Steps that repeat, each for its own time', path: '/javascript/coding/js-repeating-signal-sequence' },
          { label: 'The whole Promise, with tests (Premium)', path: '/javascript/coding/js-promise-polyfill' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'The online test: solve two tasks in 60 minutes, without help. Write a slow solution that works, hand it in, and then make it faster.',
        artifact: 'Two solutions that also work with an empty list.',
        practice: [
          {
            label: 'Pairs with a given difference, and the longest run',
            path: '/javascript/coding/js-k-diff-pairs-and-longest-run',
          },
          { label: 'Overlaps, and how many rooms you need (Premium)', path: '/javascript/coding/js-interval-toolkit' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'CSS and React: write the gallery of cards in grid. Then build the sign-up form, and read the open answers on React.',
        artifact: 'A layout that works at 320 pixels, and a form that keeps what the user typed.',
        practice: [
          { label: 'A gallery of cards in CSS grid', path: '/css/coding/css-grid-card-gallery' },
          { label: 'A sign-up form that checks each field', path: '/react/coding/react-signup-form-validation' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'Stories and one repeat: tell your three stories aloud, and answer "Why Salesforce?" in one minute. Then plan one more design in 45 minutes.',
        artifact: 'Three stories of two minutes, and a second plan.',
        practice: [
          { label: 'How to tell a story about your work', path: '/guides/behavioral/stories' },
          { label: 'A search field with suggestions from a server', path: '/react/coding/react-autocomplete-search-starter' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'How many interview rounds does Salesforce have for frontend engineers?',
        answer:
          'The fullest frontend account has six, beginning with the online test. The candidate in Hyderabad had the test and four interviews. One MTS candidate had seven in 2026. Then the job was closed, and one more interview followed for another team.',
      },
      {
        question: 'Does the live interview for a frontend job have algorithms?',
        answer:
          'In Bangalore in 2025, only the online test had them. In Hyderabad in 2024, they were also a part of two interviews.',
      },
      {
        question: 'Which platform does Salesforce use for coding interviews?',
        answer:
          'HackerRank, both for the test at home and for code that you write with an interviewer. At offices in India, people also wrote on a whiteboard.',
      },
      {
        question: 'May I use AI in the Salesforce interview?',
        answer:
          'Ask your recruiter, because we found two different answers. Salesforce\'s interview guides on Trailhead, its learning site, say: not in the HackerRank test, and in an interview only if the interviewer asks for it. We could read only short previews of these guides. But in December 2026, one test had a built-in AI agent that the candidate could use.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'A bar chart in plain JavaScript',
        description: 'One function, a scale with round steps, and no library.',
        path: '/react/coding/react-vanilla-bar-chart',
      },
      {
        label: 'A chat over Server-Sent Events or a WebSocket?',
        description: 'Read it before you plan a chat app.',
        path: '/javascript/trivia/sse-vs-websocket-real-time',
      },
      {
        label: 'The three Core Web Vitals',
        description: 'With the number for slow clicks (question 28).',
        path: '/javascript/trivia/web-core-web-vitals',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We collected public accounts from 2022 to 2026 and left out older ones. A person who wrote in two places about one interview counts once.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Salesforce practice set',
    copy:
      'Premium opens every locked question with its answer guide. It also opens the Premium tasks, such as the map and the four pull requests.',
    buttonLabel: 'Unlock the full Salesforce practice set',
    src: 'company_preview_salesforce',
  },
  about: [
    'Salesforce frontend interview preparation',
    'Salesforce SMTS and LMTS frontend interview rounds',
    'Frontend system design interview at Salesforce',
    'JavaScript, CSS and React questions in a Salesforce interview',
  ],
  indexAnchorLabel: 'Salesforce frontend interview questions',
};
