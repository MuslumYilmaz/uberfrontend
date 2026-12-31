import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Yahoo frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and the
 * prompts here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the source section says how many accounts there
 * are. The research record is docs/references/company-questions/yahoo.md. Open sections (roundSpotlights, lens titles, FAQ, free practice,
 * plan focus up to its colon) name a locked row by its topic only and never link its Premium task. Nothing here is a leaked,
 * confirmed or official Yahoo question. The only company text quoted is Yahoo's own article on an interview with an AI tool.
 *
 * Round sections are named by their title on the page, never as "decoder".
 * Each fact is told once. The limits: hero caveat, with the numbers in sourceBoundary. The doubt about the senior account of 2025: note of the
 * second process table; the section on the talks says that its questions are ours. The interview with an AI tool: FAQ. The open jobs with their date: FAQ. First answers
 * to the open theory rows: in the row itself; the third round section goes one step further. The faults of the page from October 2025 are
 * not told anywhere: the examples in the first round section and in the first answer guide are ours. Code stands between two lines of three backticks; every block was run.
 */
export const YAHOO_PREVIEW_TITLE = 'Yahoo Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const YAHOO_PREVIEW_H1 = 'Yahoo Frontend Interview Questions';
export const YAHOO_PREVIEW_DESCRIPTION =
  'Yahoo frontend interview guide: a broken page to repair, live values in plain JavaScript, short CSS questions, and {#questions} reported questions.';
export const YAHOO_PREVIEW_CANONICAL_PATH = '/companies/yahoo/preview';
export const YAHOO_PREVIEW_TRUST_NOTE =
  'People who had an interview at Yahoo reported these questions. The wording is ours, and so are the answer guides. This page has no connection with Yahoo, and the company has not confirmed anything on it.';

export const YAHOO_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'yahoo',
  label: 'Yahoo',
  title: YAHOO_PREVIEW_TITLE,
  h1: YAHOO_PREVIEW_H1,
  description: YAHOO_PREVIEW_DESCRIPTION,
  canonicalPath: YAHOO_PREVIEW_CANONICAL_PATH,
  trustNote: YAHOO_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Yahoo frontend prep guide',
    subtitle: 'Two things stand out in the accounts from Yahoo: code that you have to repair, and tasks in plain JavaScript without React. We could read three of the {#reports} accounts in full and only parts of the others in a web search, so your interview can look different. Tonight, find the five faults in "The debugging hour" below, which is open to everybody. Then find your job in the three tables, or in "What to prepare for your job" (Premium).',
    caveat: 'The three accounts that we read in full are one from 2025 and two from 2018. Of the 31 questions, 20 are from 2022 or later, and one candidate in Taipei gave 7 of those. One candidate for a contract job in 2018 gave nine. The year is often the year of the review, and not of the interview.',
    chips: [
      '{#questions} reported questions',
      '{#reports} public reports, 2013–2025',
      'Full practice set requires Premium',
    ],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'Taiwan, day 1: answer the ten questions of Day 5 aloud. Day 2: do the eight short questions, and build the layout of question 25.',
      'Taiwan, day 3: write bubble sort from an empty file, and build a to-do list. In the evening, prepare a reason and a drawback for each tool on your CV.',
      'Senior job, days 1 and 2: find the five faults in "The debugging hour", and repair the page of question 1. Then build the plant list from "An hour without a framework".',
      'Senior job, day 3: build the table with an API in React, and read three chains of promises. In the evening, explain one of your projects in two minutes, and tell how you made a slow page faster.',
      'Another job in the United States: one day each for the eight short questions, the k smallest values, and the table with an API in React.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Where these candidates interviewed',
    paragraphs: [
      'Of the {reports} accounts, eleven are from candidates in Taiwan and six from the United States. Five do not name a place. Questions 21 to 28 all come from Taiwan. No frontend account is from 2026.',
      'Three accounts from 2016 and earlier, one of them from New York, are not in the tables, because they say too little about the stages. For two of them, we worked out the year from the age of the review.',
    ],
  },
  roundSpotlights: [
    {
      id: 'the-debugging-hour',
      kicker: 'Round decoder',
      title: 'The debugging hour: five faults in one function, and a sixth',
      lede: [
        'One senior candidate, in an account from 2025, spent an hour on code with faults. Three others had to read, repair or change given code, in 2024, 2022 and 2019.',
        'Read the function aloud, and write down what goes wrong before you read the answers.',
      ],
      facts: [
        {
          label: 'Our example',
          value: 'One function shows the next rides of a bus stop. `board` is a list with old rows in it, and `more` is a button that is disabled at first. The server sends three rides: N4 in 12 minutes, N1 in 8 minutes and N9 in 3 minutes. N1 has a `delay` of 5, and for the other two, `delay` is 0. All these times are numbers.\n' +
            '```\n' +
            'async function showRides(stop) {\n' +
            '  const url = `/rides/${stop}`;\n' +
            '  const response = await fetch(url);\n' +
            '  const rides = response.json();\n' +
            '  for (const row of board.children) {\n' +
            '    row.remove();\n' +
            '  }\n' +
            '  rides.sort((a, b) =>\n' +
            '    a.minutes > b.minutes);\n' +
            '  for (const ride of rides) {\n' +
            '    const row =\n' +
            '      document.createElement(\'li\');\n' +
            '    row.textContent =\n' +
            '      ride.line + \' in \' +\n' +
            '      ride.minutes + ride.delay +\n' +
            '      \' min\';\n' +
            '    board.append(row);\n' +
            '  }\n' +
            '  more.disabled = \'false\';\n' +
            '}\n' +
            '```',
        },
        {
          label: 'Fault 1: an error in the console',
          value: '"rides.sort is not a function". `json()` returns a promise, and nobody waits for it, so `rides` is not an array yet. Fix: `await response.json()`.',
        },
        {
          label: 'Fault 2: old rows stay',
          value: 'Every second old row is still there. `board.children` changes while the loop runs: when a row goes away, the next one moves into its place and is skipped. Fix: `board.replaceChildren();`',
        },
        {
          label: 'Fault 3: in Chrome, the order does not change',
          value: '`a.minutes > b.minutes` is true or false, but `sort` needs a number that is negative, zero or positive. Fix: `a.minutes - b.minutes`.',
        },
        {
          label: 'Fault 4: "N4 in 120 min"',
          value: 'The line begins with text, so each `+` adds more text: "12" and then "0". Fix: put `ride.minutes + ride.delay` into brackets.',
        },
        {
          label: 'Fault 5: the button stays grey',
          value: 'The text `\'false\'` is not empty, so it counts as true. Fix: `more.disabled = false;`',
        },
        {
          label: 'The sixth comes with a fix',
          value: 'After five fixes, the page shows 3, 13 and 12 minutes. Each row now shows the time with the delay, but the sort still uses the time without it. So look at the whole page after each fix, and not only at the line that you changed. Then say what is still missing: the function does not look at errors, and an old response can arrive last. The guide of question 1 adds both.',
        },
      ],
      practiceLink: {
        label: 'Practise: repair a page from the complaints of its users (free)',
        path: '/react/coding/react-vanilla-repair-a-list',
      },
      processLink: {
        label: 'See the debugging round in the reported process',
        fragment: 'yahoo-interview-process-2-stage-debugging-or-code-review',
      },
    },
    {
      id: 'an-hour-without-a-framework',
      kicker: 'Round decoder',
      title: 'An hour without a framework: an order for a small app',
      lede: [
        'Three of the tasks in plain JavaScript were a page with live values, a page with faults, and an interactive component for a US team. In React, you change the state and the page follows. Without React, you write this step yourself, so write it first.',
      ],
      facts: [
        {
          label: 'Minutes 1 to 5: agree',
          value: 'Say what you build and what you leave out: "First I show the list, and then a button on each row works. Is saving part of the task?"',
        },
        {
          label: 'Minutes 6 to 10: the data',
          value: 'Write the state as one array before you write any HTML. Our example is a list of plants that need water: `let plants = [{ id: 1, name: \'Fern\', wet: false }];`',
        },
        {
          label: 'Minutes 11 to 25: one function that renders',
          value: 'To render means to turn the data into the page. Put this into one function:\n' +
            '```\n' +
            'function render() {\n' +
            '  const rows = plants.map((plant) => {\n' +
            '    const { id, name, wet } = plant;\n' +
            '    const row =\n' +
            '      document.createElement(\'li\');\n' +
            '    const button =\n' +
            '      document.createElement(\'button\');\n' +
            '    button.dataset.id = id;\n' +
            '    const state =\n' +
            '      wet ? \'watered\' : \'dry\';\n' +
            '    button.textContent =\n' +
            '      `${name}: ${state}`;\n' +
            '    row.append(button);\n' +
            '    return row;\n' +
            '  });\n' +
            '  list.replaceChildren(...rows);\n' +
            '}\n' +
            '```',
        },
        {
          label: 'Minutes 26 to 35: change the data, then render',
          value: 'One listener on the list is enough for all buttons:\n' +
            '```\n' +
            'list.addEventListener(\'click\', (e) => {\n' +
            '  const button =\n' +
            '    e.target.closest(\'button\');\n' +
            '  if (!button) return;\n' +
            '  const id = Number(button.dataset.id);\n' +
            '  plants = plants.map((p) => p.id === id\n' +
            '    ? { ...p, wet: !p.wet }\n' +
            '    : p);\n' +
            '  render();\n' +
            '});\n' +
            '```',
        },
        {
          label: 'Minutes 36 to 45: use only the keyboard',
          value: 'After a click, `render` replaces the button, so the focus is lost. If your app deletes rows, move the focus to the next row after a delete. Here, put the focus back at the end of the listener:\n' +
            '```\n' +
            'render();\n' +
            'const same = `[data-id="${id}"]`;\n' +
            'list.querySelector(same).focus();\n' +
            '```',
        },
        {
          label: 'Minutes 46 to 55: three odd cases',
          value: 'Try an empty list, a very long name, and the name `<b>Ivy</b>`. `textContent` shows it as plain text, but `innerHTML` would turn it into bold HTML.',
        },
        {
          label: 'Minutes 56 to 60: say what comes next',
          value: '"With 5,000 plants, I would not render the whole list for one click. I would keep each row in a `Map`, and change only that one."',
        },
      ],
      practiceLink: {
        label: 'Practise: a dropdown in plain JavaScript, then in React (free)',
        path: '/react/coding/react-vanilla-dropdown-port',
      },
      processLink: {
        label: 'See the coding project in the reported process',
        fragment: 'yahoo-interview-process-2-stage-coding-project',
      },
    },
    {
      id: 'eight-short-questions',
      kicker: 'Round decoder',
      title: 'Eight short questions for the technical interview',
      lede: [
        'These eight are our own, and they go one step further than the list above. Cover the answer, say yours, and then compare.',
      ],
      facts: [
        {
          label: '1. Hoisting',
          value: '"What happens here: `wave(); var wave = () => {};`?" A TypeError, "wave is not a function". JavaScript already knows the name, but its value is still `undefined`. With `function wave() {}`, the call works.',
        },
        {
          label: '2. Blocks',
          value: '"Take `if (open) { var door = \'red\'; let key = \'blue\'; }`. What exists after it, when `open` is true?" Only `door`. A `var` ignores the block, and reading `key` throws a ReferenceError.',
        },
        {
          label: '3. Phases',
          value: '"A `section` has two click listeners, one of them with `{ capture: true }`. The link inside has one too. In which order do they run?" The capturing one on the section, then the link, then the other one on the section.',
        },
        {
          label: '4. The link still opens',
          value: '"You call `event.stopPropagation()` on a link. Does it still open?" Yes. The event does not travel on, but the link does its work. `event.preventDefault()` is what stops it.',
        },
        {
          label: '5. The id is missing',
          value: '"You click the icon in a button, and `event.target.dataset.id` is `undefined`. Why?" The target is the icon, but the id is on the button. `event.target.closest(\'button\')` finds it.',
        },
        {
          label: '6. IIFE today',
          value: '"Do you still need one?" Rarely, because modules and blocks keep names apart. The most common case left is `await` where you cannot use it directly, in a classic script or in `useEffect`. There you wrap it in an `async` function that runs at once.',
        },
        {
          label: '7. Two async scripts',
          value: '"The second script uses a function from the first. Both are `async`. What can go wrong?" The second file can arrive first, and then the function does not exist yet. With `defer` on both, the order is safe.',
        },
        {
          label: '8. A gap from nowhere',
          value: '"Two `inline-block` boxes have no margin, but there is a gap between them. Where does it come from?" The line break between the two tags counts as a space in the text. `display: flex` on the parent removes it.',
        },
      ],
      practiceLink: {
        label: 'Practise: why can a user not click this button? (free)',
        path: '/javascript/trivia/js-button-cannot-be-clicked',
      },
      processLink: {
        label: 'See the technical interview in the reported process',
        fragment: 'yahoo-interview-process-1-stage-technical-interview',
      },
    },
    {
      id: 'the-manager-talks',
      kicker: 'Round decoder',
      title: 'The technical discussion and the two manager talks',
      lede: [
        'All of this comes from one senior account from 2025. The topics are from the account, and the advice is ours.',
      ],
      facts: [
        {
          label: 'Technical discussion: one hour about your projects',
          value: 'Prepare one page of your own that was slow. Say what you measured, what you changed, and the number before and after. Then draw the modules of the same app, and say which one you would split today. Be ready to explain how it loads its data, and what the user sees when a request fails.',
        },
        {
          label: 'First manager talk: how you work',
          value: 'The account names three topics, but not whether they were asked: disagreement in a team, a wrong estimate, and the kind of team that you like. Our questions: "When did you and a colleague want different solutions?" "What did you finish later than you had promised?" "In which team did you like working best, and why?" Tell the first two as situation, task, action and result.',
        },
        {
          label: 'Second manager talk: where you want to go',
          value: 'The topics are your career and the culture of the company. Our question: "What do you want to be able to do in two years that you cannot do today?" Open one Yahoo page in the browser tools before the call, and find one thing in its frontend that you would like to change.',
        },
      ],
      practiceLink: {
        label: 'Situation, task, action, result: how to tell a story (free guide)',
        path: '/guides/behavioral/stories',
      },
      processLink: {
        label: 'See the two manager talks in the reported process',
        fragment: 'yahoo-interview-process-2-stage-two-manager-talks',
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your job',
    intro: 'Our advice, not Yahoo\'s.',
    items: [
      {
        title: 'Frontend jobs in Taiwan',
        description: 'Many topics come in one talk, so stop after four sentences. Do not skip CSS: a candidate from 2018 had more of it here than at the other companies on their list. When this candidate gave a wrong answer, the interviewer explained the right one.',
        practiceFocus: 'Days 5 and 6 of the plan, and then the older questions 21 to 27. For a team in the United States, add days 2 and 4.',
      },
      {
        title: 'Senior jobs, and jobs in the United States',
        description: 'An unfinished task is not the end: two candidates, in 2023 and 2024, did not finish and still got an offer. Agree on an order at the beginning. When half of the time is over, say what you leave out, so it does not look like something that you forgot.',
        practiceFocus: 'Questions 1 to 5, 9 and 14, then days 1 to 4 and day 7. For a job in the United States that is not senior, begin with day 6, and then take questions 29 and 30.',
      },
      {
        title: 'First jobs and internships',
        description: 'The two accounts from the United States are mostly about algorithms. In Taipei in 2019, the task was a small React component in an online editor. So practise two easy algorithms, and then one small component.',
        practiceFocus: 'Questions 13 and 28 to 30, then days 2 and 6.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro: 'The first question and each locked one has a guide. "Our example" means that we made up the task, the names and the data.',
    itemListName: 'Yahoo frontend interview answer guides',
    items: [
      {
        id: 'three-readings-before-a-repair',
        title: 'Three complaints, and two hidden faults',
        statement: 'Our example: the page of a bus stop shows the next rides on a `board`. `picker` is a list of stops, and `order` is a button. The server sends the rides in the order of their time. People complain about three things. They choose another stop, and the rides stay. They press `order`, and nothing seems to change. And the minutes never go down. Two more faults hide behind these three:\n' +
          '```\n' +
          'let rides = [];\n' +
          'let byLine = false;\n' +
          '\n' +
          'async function load() {\n' +
          '  const url =\n' +
          '    `/rides/${picker.value}`;\n' +
          '  const response = await fetch(url);\n' +
          '  rides = await response.json();\n' +
          '  show();\n' +
          '  setInterval(tick, 60_000);\n' +
          '}\n' +
          '\n' +
          'function show() {\n' +
          '  const shown = rides;\n' +
          '  if (byLine) {\n' +
          '    shown.sort((a, b) =>\n' +
          '      a.line.localeCompare(b.line));\n' +
          '  }\n' +
          '  const rows = shown.map((ride) => {\n' +
          '    const { line, minutes } = ride;\n' +
          '    const row =\n' +
          '      document.createElement(\'li\');\n' +
          '    row.textContent =\n' +
          '      `${line}: ${minutes} min`;\n' +
          '    return row;\n' +
          '  });\n' +
          '  board.replaceChildren(...rows);\n' +
          '}\n' +
          '\n' +
          'function tick() {\n' +
          '  for (let { minutes } of rides) {\n' +
          '    minutes -= 1;\n' +
          '  }\n' +
          '  show();\n' +
          '}\n' +
          '\n' +
          'order.addEventListener(\n' +
          '  \'click\', () => {\n' +
          '    byLine = !byLine;\n' +
          '  });\n' +
          'picker.addEventListener(\n' +
          '  \'change\', load());\n' +
          'load();\n' +
          '```',
        whatThisMeasures: 'How you search in code that you do not know.',
        clarifyFirst: [
          'Which complaint is the most important one?',
          'May I run the page while I read?',
          'Should I only fix the faults, or may I also change the structure?',
        ],
        strongAnswer: [
          'Cause each complaint yourself. Then follow the data and say it aloud: "`load` fills `rides`, `tick` changes it, and `show` turns it into rows." A breakpoint in each function shows which one does not run.',
          '"Another stop, but the same rides." The brackets in `load()` call the function at once. So the listener is the promise that it returns, and Chrome shows no error for this. Fix: write `load` without brackets.',
          '"The button does nothing." The data changes, but nothing renders it before the next minute. Fix: call `show()` in the listener. Now a hidden fault comes out, because a second click does not bring the old order back. `shown` is the same array as `rides`, so the sort changed both. Fix: `const shown = [...rides];`.',
          '"The minutes stand still." In `tick`, `minutes` is only a copy of the number. Fix: `for (const ride of rides) ride.minutes -= 1;`. Now the other hidden fault comes out. After three changes of the stop, the minutes fall by four at once, because each `load` starts one more timer. Fix: keep its id in a variable, `timer`, and call `clearInterval(timer)` before you start the next one. So new rides also get a full first minute.',
          'Before each fix, name the reason and a test: "I expect that the second click fails too, because there is only one array. Let me click twice."',
          'Nobody complained about errors or a slow network, but the page is not ready for them. `message` is an empty line above the list. This is the whole `load`, with one timer:\n' +
            '```\n' +
            'let newest = 0;\n' +
            'let timer;\n' +
            'async function load() {\n' +
            '  const mine = ++newest;\n' +
            '  message.textContent =\n' +
            '    \'Loading…\';\n' +
            '  rides = [];\n' +
            '  show();\n' +
            '  try {\n' +
            '    const url =\n' +
            '      `/rides/${picker.value}`;\n' +
            '    const response =\n' +
            '      await fetch(url);\n' +
            '    if (!response.ok) {\n' +
            '      throw new Error(\n' +
            '        response.status);\n' +
            '    }\n' +
            '    const loaded =\n' +
            '      await response.json();\n' +
            '    if (mine !== newest) return;\n' +
            '    rides = loaded;\n' +
            '    show();\n' +
            '    clearInterval(timer);\n' +
            '    timer =\n' +
            '      setInterval(tick, 60_000);\n' +
            '    message.textContent =\n' +
            '      rides.length ? \'\'\n' +
            '        : \'No rides now.\';\n' +
            '  } catch (error) {\n' +
            '    if (mine !== newest) return;\n' +
            '    message.textContent =\n' +
            '      \'Could not load the rides.\';\n' +
            '    console.error(error);\n' +
            '  }\n' +
            '}\n' +
            '```',
          '`fetch` does not throw when the server answers with 500, so look at `response.ok`. "Why `mine`?" If somebody changes the stop quickly, the old response can arrive last, and the number stops it.',
          'Stop ten minutes before the end. Say what works again and what is still open, for example that a ride that has left shows "-1 min".',
        ],
        commonMiss: 'The page is rewritten in the first ten minutes. Old and new faults then mix, and nobody can say which change helped.',
        resourceLabel: 'Repair a page from the complaints of its users',
        resourcePath: '/react/coding/react-vanilla-repair-a-list',
      },
      {
        id: 'one-map-one-frame',
        title: 'A live board in 20 minutes: one map, one frame, one reconnect',
        statement: 'Our example: a bicycle rental shows how many bikes are free at each of its stations, and the numbers change all the time. Build the small version in plain JavaScript, in 20 minutes.',
        whatThisMeasures: 'The order of your work when time is short.',
        clarifyFirst: [
          'Does a message bring the whole list, or only one station?',
          'What should the page show while the connection is lost?',
          'How many stations are there, and how many messages in a second?',
        ],
        strongAnswer: [
          'Minutes 1 to 10: let a timer send random numbers, and show them. `rows` is a `Map` with one row for each station, so you change only its text. A second `Map`, `waiting`, holds the new numbers:\n' +
            '```\n' +
            'function show() {\n' +
            '  frame = 0;\n' +
            '  for (const one of waiting.values()) {\n' +
            '    let row = rows.get(one.id);\n' +
            '    if (!row) {\n' +
            '      row = document.createElement(\'li\');\n' +
            '      rows.set(one.id, row);\n' +
            '      list.append(row);\n' +
            '    }\n' +
            '    row.textContent =\n' +
            '      `${one.name}: ${one.free} free`;\n' +
            '  }\n' +
            '  waiting.clear();\n' +
            '}\n' +
            '```',
          '"Why `waiting`?" Ten messages can arrive before the browser paints once. This map keeps the last number of each station, and `requestAnimationFrame` writes them together. While `frame` is not 0, a call of `show` is already planned.',
          'Minutes 11 to 15: put a WebSocket, a connection that stays open, in the place of the timer. In our example, the server sends one message for each station after you connect, and later one for each change. When the connection is lost, try again after two seconds:\n' +
            '```\n' +
            'function openBoard() {\n' +
            '  const socket = new WebSocket(server);\n' +
            '  socket.onopen = () => {\n' +
            '    note.textContent = \'\';\n' +
            '  };\n' +
            '  socket.onmessage = ({ data }) => {\n' +
            '    const one = JSON.parse(data);\n' +
            '    waiting.set(one.id, one);\n' +
            '    frame ||=\n' +
            '      requestAnimationFrame(show);\n' +
            '  };\n' +
            '  socket.onclose = () => {\n' +
            '    note.textContent = \'Trying again…\';\n' +
            '    setTimeout(openBoard, 2000);\n' +
            '  };\n' +
            '}\n' +
            '```',
          'Minutes 16 to 20: stop the server for a moment, and start it again. The numbers have to come back alone. The offline switch in the browser tools does not test this, because Chrome keeps the open socket.',
          'Then say what you left out: "A real board waits longer after each try, with a random part, so that not all boards come back at the same moment. A button that closes the board must also stop the next try. And a station that shuts has to leave the page."',
          '"What if the connection goes silent, but does not close?" The server sends a short message every few seconds. When none comes for ten seconds, set `onclose` of the old socket to `null`, close it, and connect again. Its own `onclose` would open one more connection.',
        ],
        commonMiss: 'The whole list is written with `innerHTML` at each message. The focus and the selected text are lost each time, and a name from the server can bring HTML into your page.',
        resourceLabel: 'A live board without a framework',
        resourcePath: '/react/coding/react-vanilla-price-board',
      },
      {
        id: 'works-after-each-step',
        title: 'A React project: something that works after each step',
        statement: 'Our example: a React page lists hiking trails from an API. With a click, a person marks a trail as a favourite, and the header shows how many favourites there are. At the end, the favourites move into Redux.',
        whatThisMeasures: 'Does something work after each step, even when you do not finish?',
        clarifyFirst: [
          'If I do not finish, which part matters most to you?',
          'May I use Redux Toolkit, or should I write the reducer by hand?',
          'Should the favourites still be there after a reload?',
        ],
        strongAnswer: [
          'Say your order first: "The list, then the star on each trail, then the number in the header. Redux comes last."',
          'Load the trails, and keep one object with three possible states. It begins with `useState({ state: \'loading\' })`:\n' +
            '```\n' +
            'useEffect(() => {\n' +
            '  const request = new AbortController();\n' +
            '  const { signal } = request;\n' +
            '  fetch(\'/trails\', { signal })\n' +
            '    .then((r) => r.ok\n' +
            '      ? r.json()\n' +
            '      : Promise.reject(r.status))\n' +
            '    .then((items) =>\n' +
            '      setTrails({ state: \'ready\', items }))\n' +
            '    .catch(() => {\n' +
            '      if (signal.aborted) return;\n' +
            '      setTrails({ state: \'failed\' });\n' +
            '    });\n' +
            '  return () => request.abort();\n' +
            '}, []);\n' +
            '```',
          'In development, `StrictMode` runs the effect twice, and `abort` ends the first request without a wrong error.',
          'The star: keep only the ids. Make a new `Set` at each click, because React does not notice a change in the old one:\n' +
            '```\n' +
            'function toggle(id) {\n' +
            '  setFavourites((old) => {\n' +
            '    const next = new Set(old);\n' +
            '    if (!next.delete(id)) next.add(id);\n' +
            '    return next;\n' +
            '  });\n' +
            '}\n' +
            '```',
          'The header: now the header and the list both need the favourites, so move this state up to the component that contains both. Do not store the number, because `favourites.size` already gives it.',
          'Redux helps when these two are far apart. Only the favourites move, and the trails with their loading state stay in the list. Use an object, because a `Set` does not belong in the store:\n' +
            '```\n' +
            'const favourites = createSlice({\n' +
            '  name: \'favourites\',\n' +
            '  initialState: {},\n' +
            '  reducers: {\n' +
            '    toggled(state, { payload: id }) {\n' +
            '      if (state[id]) delete state[id];\n' +
            '      else state[id] = true;\n' +
            '    },\n' +
            '  },\n' +
            '});\n' +
            '```',
          'With Redux, the header still needs only the number, so `useSelector((s) => Object.keys(s.favourites).length)` is right. Do not return the array itself. Each call builds a new one, so the header would render after any change in the store.',
          'Style each part as soon as it works, and take the style from the state. Give the star button `aria-pressed={favourites.has(id)}`, and write one rule for `[aria-pressed="true"]`. So the colour and the screen reader say the same.',
        ],
        commonMiss: 'The work begins with Redux, because it sounds like the hardest part. After half an hour, there is a store, but nothing on the page.',
        resourceLabel: 'A table that loads its rows and sorts them',
        resourcePath: '/react/coding/react-sortable-api-table',
      },
      {
        id: 'text-first-number-later',
        title: 'A React form: keep the number as text',
        statement: 'Our example: a mountain hut takes bookings. Write a React form with a name and a number of beds. It says what is wrong next to each field, and it sends the booking only when both are right.',
        whatThisMeasures: 'Your eye for what a person really types.',
        clarifyFirst: [
          'When should a message appear: while I type, or after the click?',
          'Which rules does the server check too?',
          'What should happen after the booking is sent?',
        ],
        strongAnswer: [
          'Keep both fields as text in the state, also the number. `Number(\'\')` is 0, so an empty field would look like "0 beds".',
          'Write the rules as one plain function, so that you can test them without React:\n' +
            '```\n' +
            'function check({ name, beds }) {\n' +
            '  const wrong = {};\n' +
            '  const n = Number(beds);\n' +
            '  const digits = /^\\d+$/.test(beds.trim());\n' +
            '  if (!name.trim()) {\n' +
            '    wrong.name = \'Enter a name.\';\n' +
            '  }\n' +
            '  if (!digits || n < 1 || n > 20) {\n' +
            '    wrong.beds =\n' +
            '      \'Enter a number from 1 to 20.\';\n' +
            '  }\n' +
            '  return wrong;\n' +
            '}\n' +
            '```',
          'Do not store `wrong`. Work it out in each render, so it cannot be older than the fields. The state needs the two texts, `tried`, and `status`: idle, sending, sent or failed.',
          'Show no message before the first try to send. After it, `tried` is true, and each message goes away as soon as its field is right.',
          'Connect the message with its field, so that a screen reader says both:\n' +
            '```\n' +
            '<label htmlFor="beds">Beds</label>\n' +
            '<input\n' +
            '  id="beds"\n' +
            '  inputMode="numeric"\n' +
            '  value={form.beds}\n' +
            '  onChange={(e) => setForm({\n' +
            '    ...form, beds: e.target.value,\n' +
            '  })}\n' +
            '  aria-invalid={\n' +
            '    tried && Boolean(wrong.beds)\n' +
            '  }\n' +
            '  aria-describedby="beds-note"\n' +
            '/>\n' +
            '<p id="beds-note">\n' +
            '  {tried && wrong.beds}\n' +
            '</p>\n' +
            '```',
          '"Why not `type="number"`?" When somebody types "3-", `value` is an empty string, the same as for an empty field. With `inputMode="numeric"`, a phone still shows the number keys.',
          'Give this function to `onSubmit` of the form, because the Enter key sends it too:\n' +
            '```\n' +
            'async function submit(event) {\n' +
            '  event.preventDefault();\n' +
            '  setTried(true);\n' +
            '  if (Object.keys(wrong).length) return;\n' +
            '  if (status === \'sending\') return;\n' +
            '  setStatus(\'sending\');\n' +
            '  const request = {\n' +
            '    method: \'POST\',\n' +
            '    headers: {\n' +
            '      \'content-type\': \'application/json\',\n' +
            '    },\n' +
            '    body: JSON.stringify({\n' +
            '      ...form, beds: Number(form.beds),\n' +
            '    }),\n' +
            '  };\n' +
            '  try {\n' +
            '    const { ok } =\n' +
            '      await fetch(\'/bookings\', request);\n' +
            '    setStatus(ok ? \'sent\' : \'failed\');\n' +
            '  } catch {\n' +
            '    setStatus(\'failed\');\n' +
            '  }\n' +
            '}\n' +
            '```',
          'With mistakes, move the focus to the first wrong field. When the booking failed, keep the texts and say so. When it is sent, show the booking in place of the form. Send an id with each booking too. Without it, a lost response can lead to two bookings.',
        ],
        commonMiss: 'The text becomes a number at each key. Then nobody can empty the field, because an empty text is 0 at once.',
        resourceLabel: 'A login form that says what is wrong, field by field',
        resourcePath: '/react/coding/react-login-form',
      },
      {
        id: 'one-task-then-all-small-jobs',
        title: 'The event loop: one task, then all microtasks',
        statement: 'Our example: in which order does this code log its five words, and why?\n' +
          '```\n' +
          'setTimeout(() => console.log(\'bell\'));\n' +
          'const cook = async () => {\n' +
          '  console.log(\'chop\');\n' +
          '  await null;\n' +
          '  console.log(\'serve\');\n' +
          '};\n' +
          'cook();\n' +
          'Promise.resolve()\n' +
          '  .then(() => console.log(\'wipe\'));\n' +
          'console.log(\'greet\');\n' +
          '```',
        whatThisMeasures: 'Whether you know a rule that also works for new code.',
        clarifyFirst: [
          'Do you mean the browser, or Node.js?',
          'Shall I begin with the rule, or with this code?',
        ],
        strongAnswer: [
          'Give the rule first: "JavaScript runs one task at a time, for example a script, a click or a timer. Each time when no code is running any more, all waiting microtasks run, for example the callbacks of promises and of `queueMicrotask`. Only then can the browser paint."',
          'The first task logs `chop` and `greet`. An `async` function runs like any other function until its first `await`.',
          'Then come the microtasks, in the order in which they were added: `serve` and `wipe`. The timer is a new task, so `bell` is last. Node.js gives the same order here.',
          '"How does `setTimeout` work?" The browser measures the time. When it is over, the callback gets in line, and it waits until the running code has finished. So `setTimeout(fn, 0)` does not mean "now".',
          '"A button has two click listeners, and each one adds a microtask. What is the order?" After a real click: listener 1, its microtask, listener 2, its microtask, because no code is running between the two. With `button.click()` in your code, both listeners run first.',
          '"Can promises block the page?" Yes. If each callback adds a new microtask, the browser gets no chance to paint. Even `requestAnimationFrame` has to wait, because it runs just before the paint.',
          '"What do you do with long work?" Cut it into parts, and write `await scheduler.yield()` between them, so that clicks get their turn. For a browser without it, `setTimeout` does a similar job. Or move the work into a web worker.',
        ],
        commonMiss: '"Code after `await` runs in the background." No, it runs on the same thread, only later, and a slow loop there blocks the page as well.',
        resourceLabel: 'Predict the order, then watch the event loop',
        resourcePath: '/javascript/trivia/js-event-loop',
      },
      {
        id: 'names-before-the-first-line',
        title: 'Hoisting: which value has a name above its line?',
        statement: 'Our example: what does this code log, and where does it stop?\n' +
          '```\n' +
          'let bread = \'rye\';\n' +
          'function shop() {\n' +
          '  console.log(count);\n' +
          '  pack();\n' +
          '  console.log(bread);\n' +
          '  var count = 2;\n' +
          '  let bread = \'oat\';\n' +
          '  function pack() {\n' +
          '    console.log(\'packed\');\n' +
          '  }\n' +
          '}\n' +
          'shop();\n' +
          '```',
        whatThisMeasures: 'Whether one rule helps you with every kind of name.',
        clarifyFirst: [
          'Shall I stop at the first error, or also explain the lines after it?',
          'Should I talk about classes and modules too?',
        ],
        strongAnswer: [
          'Give the rule first: "Before the code of a file, a function or a block runs, JavaScript registers all names that are declared in it. They differ in the value that they have until their line has run."',
          'The first log shows `undefined`. A `var` is registered with this value, and the 2 comes later. Then `pack()` logs `packed`, because a function declaration is ready as a whole.',
          'Then comes the surprise: a ReferenceError, and not `rye`. The inner `bread` belongs to the whole function, so it hides the outer one from the first line on. But until its own line has run, nobody may read it. This time is called the temporal dead zone.',
          '"So is `let` hoisted?" Yes, and this code shows it. Without hoisting, you would see `rye`.',
          '"Can a function use a `let` that stands below it?" Yes, because the time of the call counts, and not the place in the file:\n' +
            '```\n' +
            'const greet = () => `Hi ${guest}`;\n' +
            'let guest = \'Ada\';\n' +
            'greet(); // \'Hi Ada\'\n' +
            '```',
          'Know the other kinds: a `class` behaves like `let`. An `import` is ready before the first line, also when it stands at the end of the file.',
          'Show where you meet this at work. Two files import each other, and the console says "Cannot access \'price\' before initialization". The first file to run reads a name of the other one, whose line has not run yet. Move the shared part into a third file.',
        ],
        commonMiss: '"JavaScript moves the declarations to the top." Nothing moves, and with this picture you expect `rye` or `undefined` in the third log.',
        resourceLabel: 'Hoisting with var, let and functions',
        resourcePath: '/javascript/trivia/js-hoisting',
      },
      {
        id: 'what-does-this-step-return',
        title: 'A chain of promises: what does this step return?',
        statement: 'Our example: somebody makes tea. `boil(x)` returns a promise that gives back `x`, and `log` writes to the console. What does this code log?\n' +
          '```\n' +
          'boil(\'tea\')\n' +
          '  .then((x) => {\n' +
          '    log(1, x);\n' +
          '    boil(\'milk\');\n' +
          '  })\n' +
          '  .then((x) => {\n' +
          '    log(2, x);\n' +
          '    throw new Error(\'cold\');\n' +
          '  })\n' +
          '  .catch((e) => {\n' +
          '    log(3, e.message);\n' +
          '    return \'new pot\';\n' +
          '  })\n' +
          '  .finally(() => \'cake\')\n' +
          '  .then((x) => log(4, x));\n' +
          '```',
        whatThisMeasures: 'You can follow one value through the chain, and you know where an error goes.',
        clarifyFirst: [
          'Do you want only the output, or also the reason for each line?',
          'May I write the value next to each step?',
          'Should I fix the chain too?',
        ],
        strongAnswer: [
          'Ask the same question at each step: "What does this function return?" This is the value that the next step gets.',
          'The output is `1 tea`, `2 undefined`, `3 cold`, `4 new pot`. Give it first, and then the reasons.',
          '"Why undefined?" The first function has braces but no `return`. The milk does start to boil, but the chain does not know this promise. So it does not wait, and an error of the milk also misses the `catch`.',
          '"Where does the error go?" It skips each `then` until a `catch`, or a `then` with a second function. This `catch` returns a value, so the chain is fine again after it.',
          '"And the cake?" `finally` gets no value, and the value that it returns is ignored. But the chain waits for a promise that it returns, and an error in it changes the result.',
          'Be ready for a step like `.then(boil(\'milk\'))`. This passes a promise and not a function, so the chain ignores it, and the tea goes on to the next step.',
          'Then offer a version with `await`, where a forgotten value is easier to see:\n' +
            '```\n' +
            'try {\n' +
            '  const tea = await boil(\'tea\');\n' +
            '  const milk = await boil(\'milk\');\n' +
            '  log(tea, milk);\n' +
            '} catch (error) {\n' +
            '  log(error.message);\n' +
            '}\n' +
            '```',
          '"Can both boil at the same time?" Yes, with `const [tea, milk] = await Promise.all([boil(\'tea\'), boil(\'milk\')])`. If one of them fails, you land in the same `catch`.',
        ],
        commonMiss: '"The chain ends at `catch`." It does not, because the steps after it still run with the value that it returns.',
        resourceLabel: 'Why a step in a chain gets undefined',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'fourteen-lines-and-three-numbers',
        title: 'Bubble sort: stop early, and count the comparisons',
        statement: 'Our example: sort `[3, 1, 2, 4, 5]` with your own bubble sort. Then say what it costs, and what you would use in real code.',
        whatThisMeasures: 'Whether your loops stop at the right place.',
        clarifyFirst: [
          'May I change the array, or should I return a new one?',
          'Are there only numbers in it, or objects with a key too?',
          'Do equal values have to keep their order?',
        ],
        strongAnswer: [
          'Write it with an early stop from the beginning:\n' +
            '```\n' +
            'function bubble(list) {\n' +
            '  const a = [...list];\n' +
            '  let end = a.length - 1;\n' +
            '  while (end > 0) {\n' +
            '    let last = 0;\n' +
            '    for (let i = 0; i < end; i++) {\n' +
            '      if (a[i] <= a[i + 1]) continue;\n' +
            '      [a[i], a[i + 1]] =\n' +
            '        [a[i + 1], a[i]];\n' +
            '      last = i;\n' +
            '    }\n' +
            '    end = last;\n' +
            '  }\n' +
            '  return a;\n' +
            '}\n' +
            '```',
          'Explain `last`: behind the last swap, everything is in order already. So the next round can stop there.',
          'Count the comparisons for five values: five in our example, four when they are sorted already, and ten when they stand in the opposite order.',
          'In general, it needs about n²/2 comparisons, so the cost is O(n²), and O(n) for a sorted list. For 10,000 random numbers, ours needed 50 million comparisons, and the built-in sort about 120,000.',
          'Explain the `<=`: equal values stay where they are, so the sort is stable. With `<`, two players with the same score would change places.',
          'End with real code: "I would use `list.toSorted((a, b) => a - b)`. It is faster, it is stable too, and nobody has to test it."',
        ],
        commonMiss: 'With `end = a.length`, the last number is compared with `undefined` and changes places with it. Our example then returns `[undefined, 1, 2, 3, 4, 5]`.',
        resourceLabel: 'Write a faster sort yourself: quicksort',
        resourcePath: '/javascript/coding/js-quicksort-ranks-and-k-smallest',
      },
      {
        id: 'whose-page-sends-it',
        title: 'XSS and CSRF on one small site',
        statement: 'Our example: on the page of a town library, members write book reviews and cancel reservations. Explain one attack of each kind here, and how you stop it.',
        whatThisMeasures: 'Do you know where each attack begins? The two need different protection.',
        clarifyFirst: [
          'Does the site use a cookie for the login?',
          'May a review contain HTML, or only text?',
        ],
        strongAnswer: [
          '"With XSS, an attacker\'s code runs in my page. With CSRF, another site makes the browser send a request to my server, with my user\'s cookie."',
          'XSS in the library: a review contains HTML with code in an attribute, for example `onerror`. The server stores it, so this kind is called stored XSS. If the page writes the review with `innerHTML`, or with `dangerouslySetInnerHTML` in React, the code runs for each reader. With `textContent`, or as normal text in React, it stays text. If a review may contain HTML, clean it first with a library such as DOMPurify.',
          'The code can then do everything that the member can do on this page. An `HttpOnly` cookie cannot be read, but the browser still sends it. Your second line is a Content Security Policy, a header that says which scripts may run. With `script-src \'self\'`, the `onerror` does not run.',
          'CSRF in the library: a page with a prize contains a form that posts to `/cancel`. The other site cannot read the response, but the reservation is gone.',
          'Against CSRF, set `SameSite=Lax` on the cookie. Chrome then sends no cookie with a POST form from another site. But it does with a link and with a GET form, so a GET must not change anything.',
          'Add a second protection: `forum.library.example` counts as the same site as `library.example`, so a form there still sends the cookie. Put a secret token into each form, or check the `Origin` header on the server.',
          '"Does CORS stop CSRF?" Not for a request that a form can send, because this one reaches the server at once. For `application/json` or `DELETE`, the browser asks first, and a refusal stops the request. But JSON sent as `text/plain` gets through, so do not rely on it.',
          '"Does the token help after XSS?" No, because the attacker\'s code is in your page and can read the token.',
        ],
        commonMiss: 'You explain what the letters stand for, but show no attack.',
        resourceLabel: 'XSS and CSRF: one small site attacked in both ways',
        resourcePath: '/javascript/trivia/web-xss-vs-csrf',
      },
      {
        id: 'three-numbers-three-causes',
        title: 'Web vitals: three numbers, and a cause for each',
        statement: 'Our example: a newspaper page has a large photo, a search field over a long list, and a notice that appears late above the text. Name the three numbers, and say which part of the page can spoil which one.',
        whatThisMeasures: 'Whether you can link each name to a real page.',
        clarifyFirst: [
          'Do you want only the three Core Web Vitals, or other numbers too?',
          'Shall I also say how to measure them?',
        ],
        strongAnswer: [
          'LCP, Largest Contentful Paint: when is the largest picture or text there? Up to 2.5 seconds is good. Here, the photo decides.',
          'INP, Interaction to Next Paint: how long after a click or a key does the page show a reaction? Up to 200 milliseconds is good. Here, the search filters the long list at each key.',
          'CLS, Cumulative Layout Shift: how much do things jump? This is a score without a unit, and up to 0.1 is good. Here, the late notice pushes the text down.',
          '"Until March 2024, the second number was FID. It measured only the first input, and only the wait before its code starts. INP also counts this code and the time until the next paint, and it takes about the slowest input of the visit."',
          'Give one fix for each. Load the photo early with `fetchpriority="high"`, and without `loading="lazy"`. Show the typed letter first, and filter the list after it. Keep space for the notice.',
          'At least three of four real visits must stay within each limit. You can measure them with the `web-vitals` library. Lighthouse loads the page once and nobody clicks, so it shows Total Blocking Time in place of INP.',
          '"Our page is slow. What do you look at first?" The LCP of real visits. Split it into four parts: the wait for the server, the delay before the photo starts to load, the download, and the rendering. Begin with the longest one.',
        ],
        commonMiss: 'You know the three limits by heart, but you cannot say which part of a page makes a number bad.',
        resourceLabel: 'LCP, INP and CLS, and how to improve each one',
        resourcePath: '/javascript/trivia/web-core-web-vitals',
      },
      {
        id: 'read-the-network-tab-first',
        title: 'CORS: read the network tab before you change anything',
        statement: 'Our example: the page at `shop.example` asks `api.example` for prices, and the console shows a CORS error. What do you do?',
        whatThisMeasures: 'Who blocks what, and where do you look first?',
        clarifyFirst: [
          'Does the API belong to us?',
          'Does the request send cookies or a token?',
          'Does it fail everywhere, or only on my machine?',
        ],
        strongAnswer: [
          '"The browser blocks this, and not the server. A simple GET reaches the server, and the server answers it. But my code may not read the response without the right header."',
          'Look at the network tab first. A server that crashed with status 500 shows the same CORS error, if its error page has no such header. Then the crash is the problem.',
          'Look for an `OPTIONS` request before yours. The browser asks first when you post JSON as `application/json`, or when you send a header such as `Authorization`. If this gets a 404, your POST is not sent at all.',
          'Fix it on the server: `Access-Control-Allow-Origin: https://shop.example`. If you allow several origins, compare the origin with a list, and add `Vary: Origin` for the caches. If the error comes only on your machine, `http://localhost:3000` is probably missing in this list. Add it for development, or use the proxy of your dev server.',
          'The response to `OPTIONS` needs more: a status such as 204, and `Access-Control-Allow-Headers: content-type, authorization`. For a method such as `DELETE`, add `Access-Control-Allow-Methods`.',
          'With cookies, `*` is not allowed. The server names the origin, sends `Access-Control-Allow-Credentials: true`, and your `fetch` needs `credentials: \'include\'`. These two addresses are different sites, so the cookie also needs `SameSite=None; Secure`, and Safari does not send it even then. So I would move the API to `api.shop.example`, where `Lax` is enough.',
          'If the API is not yours, let your own server ask it. The rule exists only in browsers, so the request from server to server works.',
        ],
        commonMiss: '`mode: \'no-cors\'` makes the error go away, but your code gets an empty response: the status is 0.',
        resourceLabel: 'CORS: what the server has to send',
        resourcePath: '/javascript/trivia/js-secure-cors-handling',
      },
      {
        id: 'centre-a-box-that-is-too-tall',
        title: 'Centre a box, also when it is too tall',
        statement: 'Our example: a museum page has a header, a side column, and a picture with a short text in its middle. Build the frame first. Then centre the text in more than one way.',
        whatThisMeasures: 'A reason for each layout that you choose, also when the content does not fit.',
        clarifyFirst: [
          'Is the size of the text known?',
          'Should it be in the middle in both directions, or only across?',
          'What happens to the side column on a phone?',
        ],
        strongAnswer: [
          'Build the frame with grid, because it has rows and columns. On a phone, the parts stand below each other:\n' +
            '```\n' +
            '.page {\n' +
            '  display: grid;\n' +
            '  grid-template-columns: 14rem 1fr;\n' +
            '  grid-template-rows: auto 1fr;\n' +
            '  min-height: 100dvh;\n' +
            '}\n' +
            '.header { grid-column: 1 / -1; }\n' +
            '.page img { max-width: 100%; }\n' +
            '@media (width < 40rem) {\n' +
            '  .page { display: block; }\n' +
            '}\n' +
            '```',
          'First way: the parent gets `display: flex; justify-content: center; align-items: center;`. It is good for one or more things in a row.',
          'Second way: the parent gets `display: grid; place-items: center;`. It is short, and good for a single box.',
          'Third way, for a text on a picture: the parent is a grid, and the text and the picture both get `grid-area: 1 / 1`. So they share one place, and the text also gets `place-self: center`.',
          'Only across: `margin-inline: auto` for a box with a width, or `text-align: center` for the words in a box.',
          'Then test a text that is too tall, for example a box of 200px in a parent of 100px. With flex, 50px of the text end up above the top edge, where nobody can scroll. With the second and third way, the text starts at the top edge, because the row grows with it. In a row with a fixed height, grid cuts it off too.',
          'Fix the first way with `align-items: safe center`, or with `margin: auto` on the child in place of the two `center` rules.',
        ],
        commonMiss: 'You show several ways, but give no reason for any of them. Say which one you would use here, and what would change your mind.',
        resourceLabel: 'Centre a box when its size is unknown',
        resourcePath: '/css/coding/css-center-div-unknown-size',
      },
      {
        id: 'place-click-focus-voice',
        title: 'Hide an element: place, click, focus, screen reader',
        statement: 'Our example: a page has a menu that opens and closes. Hide it in six ways. For each one, say what the mouse, the Tab key and a screen reader still find.',
        whatThisMeasures: 'Whether you think of all users, and not only of those with a mouse.',
        clarifyFirst: [
          'Should the rest of the page move up when the menu is hidden?',
          'Should the menu fade, or disappear at once?',
          'Is the text meant for screen readers?',
        ],
        strongAnswer: [
          '`display: none` hides it from everybody. Its place is gone, so the browser has to work out the layout of the page again.',
          '`visibility: hidden` also hides it from the mouse, the Tab key and the screen reader. But its place stays empty, so the browser paints again and does not work out the layout.',
          '`opacity: 0` hides it only from the eye. A click still hits the button, and Tab still reaches it. It is cheap to animate, because the layout does not change. With the attribute `inert` on the menu, the mouse, Tab and the screen reader do not find it either.',
          'The `hidden` attribute is `display: none` from the browser itself. A rule of your own, such as `.menu { display: flex; }`, is stronger, and the menu stays on the page. Fix: `.menu[hidden] { display: none; }`.',
          '`content-visibility: hidden` hides only the content, also from the mouse, the Tab key and the screen reader. The box stays, but it shrinks as if it were empty.',
          'For text that only a screen reader should read, make a box of 1px with `position: absolute`, `overflow: hidden` and `clip-path: inset(50%)`. Do not put a button into it, because the Tab key still reaches it.',
          'End with your rule: "For a closed menu, I use `display: none`. For a fade, I animate `opacity`, and I set `visibility: hidden` at the end. The button has `aria-expanded`, and it gets the focus back when the menu closes."',
        ],
        commonMiss: 'A menu is closed only with `opacity: 0`. It still covers the page, and it catches the clicks for everything below it.',
        resourceLabel: 'visibility and display, for the layout, the keyboard and screen readers',
        resourcePath: '/css/trivia/css-visibility-vs-display',
      },
      {
        id: 'count-up-then-count-down',
        title: 'Anagrams: count up, then count down',
        statement: 'Our example: `night` and `thing` have the same letters, so the answer is yes. For `aab` and `abb`, it is no, although both contain only a and b.',
        whatThisMeasures: 'How you improve a simple answer.',
        clarifyFirst: [
          'Do capital letters and spaces count?',
          'Which letters can occur: only a to z, or also é and emoji?',
          'How long are the strings?',
        ],
        strongAnswer: [
          'The simple answer: sort the letters of both strings, and compare. This is two lines, and sorting is the slow part.',
          'Then count, which needs only one pass over each string:\n' +
            '```\n' +
            'function sameLetters(a, b) {\n' +
            '  if (a.length !== b.length) {\n' +
            '    return false;\n' +
            '  }\n' +
            '  const left = new Map();\n' +
            '  for (const c of a) {\n' +
            '    left.set(c, (left.get(c) ?? 0) + 1);\n' +
            '  }\n' +
            '  for (const c of b) {\n' +
            '    const n = left.get(c);\n' +
            '    if (!n) return false;\n' +
            '    left.set(c, n - 1);\n' +
            '  }\n' +
            '  return true;\n' +
            '}\n' +
            '```',
          'Explain why nothing is left at the end: both strings are equally long, and each letter of `b` has used up one letter of `a`.',
          'The time grows with the length of the strings, and the map holds one entry for each different letter.',
          '"Why a `Map`, and not an object?" Both work here, because each key is one character. A map is the safer habit: with whole words as keys, an object already has `constructor`.',
          'Name the cases that fail. An é can be one character, or an e with a separate accent, until you call `normalize()` on both strings. And a flag has two parts, so the flags of Sweden (SE) and Spain (ES) have "the same letters".',
        ],
        commonMiss: 'Two sets of letters are not enough: `aab` and `abb` have the same set, so the answer is wrong.',
        resourceLabel: 'Check two strings for the same letters',
        resourcePath: '/javascript/coding/js-valid-anagram',
      },
      {
        id: 'fill-the-gap-with-the-last-one',
        title: 'A random pick: fill the gap with the last ticket',
        statement: 'Our example: a raffle has a bowl with tickets. `put(name)` adds a ticket, `take(name)` removes one, and `draw()` picks one at random and leaves it in the bowl. In the second part, Ana may have three tickets.',
        whatThisMeasures: 'How you keep two collections in step when a new rule breaks your first solution.',
        clarifyFirst: [
          'Should a person with three tickets win three times as often?',
          'What should `take` return when the name is not in the bowl?',
          'Must all three be fast with a million tickets?',
        ],
        strongAnswer: [
          'You need two collections. A random pick needs an array, because it needs an index. Removing by name needs a `Map`, or you have to search.',
          'For the second part, the map holds an array of places for each name. Each ticket also knows its index in that array:\n' +
            '```\n' +
            'put(name) {\n' +
            '  if (!this.places.has(name)) {\n' +
            '    this.places.set(name, []);\n' +
            '  }\n' +
            '  const own = this.places.get(name);\n' +
            '  const at = own.length;\n' +
            '  this.items.push({ name, at });\n' +
            '  own.push(this.items.length - 1);\n' +
            '}\n' +
            'draw() {\n' +
            '  const size = this.items.length;\n' +
            '  const i =\n' +
            '    Math.floor(this.random() * size);\n' +
            '  return this.items[i]?.name;\n' +
            '}\n' +
            '```',
          'Do not use `splice`, because all later tickets would move. Put the last ticket into the gap, and forget a name without tickets:\n' +
            '```\n' +
            'take(name) {\n' +
            '  const own = this.places.get(name);\n' +
            '  if (!own) return false;\n' +
            '  const gap = own.pop();\n' +
            '  const last = this.items.pop();\n' +
            '  if (gap !== this.items.length) {\n' +
            '    this.items[gap] = last;\n' +
            '    const moved =\n' +
            '      this.places.get(last.name);\n' +
            '    moved[last.at] = gap;\n' +
            '  }\n' +
            '  if (!own.length) {\n' +
            '    this.places.delete(name);\n' +
            '  }\n' +
            '  return true;\n' +
            '}\n' +
            '```',
          'Try a hard case: the bowl holds Ana, Ben, Ana, Ben, and you take Ana twice. Now the places of Ben are 1 and 0, so the last place of a name is not always the last ticket.',
          'All three methods take the same time for ten tickets or for a million, also when every ticket has the same name.',
          '"How do you test `draw`?" The bowl gets `random` from outside, normally `Math.random`. Then a test decides which number comes.',
        ],
        commonMiss: 'The map keeps one place for each name. This works in the first part, but then the second ticket overwrites the place of the first.',
        resourceLabel: 'The first part: a set without repeated values',
        resourcePath: '/javascript/coding/js-randomized-set',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Yahoo frontend interview preparation plan',
    intro: 'Tasks marked with (Premium) and all locked questions need Premium.',
    days: [
      {
        day: 'Day 1',
        focus: 'Code that somebody else wrote: find the five faults in "The debugging hour", and then repair a whole page from the complaints of its users.',
        artifact: 'A page that works again, and a list with a cause and a fix for each fault.',
        practice: [
          {
            label: 'Repair a page from the complaints of its users',
            path: '/react/coding/react-vanilla-repair-a-list',
          },
          {
            label: 'Fix the mistakes in the HTML of a page',
            path: '/html/coding/html-fix-broken-page',
          },
          {
            label: 'A notes app with failing tests (Premium)',
            path: '/javascript/debug/js-debug-notes-app-repo',
          },
        ],
      },
      {
        day: 'Day 2',
        focus: 'A small app without a framework: build the plant list from "An hour without a framework", from an empty file. Then build a dropdown in plain JavaScript, and the same one in React.',
        artifact: 'Two small apps without a framework that also work with the keyboard.',
        practice: [
          {
            label: 'A dropdown in plain JavaScript, then in React',
            path: '/react/coding/react-vanilla-dropdown-port',
          },
          {
            label: 'Shapes that move, in plain JavaScript',
            path: '/react/coding/react-vanilla-moving-shapes',
          },
          {
            label: 'A live board without a framework (Premium)',
            path: '/react/coding/react-vanilla-price-board',
          },
        ],
      },
      {
        day: 'Day 3',
        focus: 'React with data from an API: build the table that loads and sorts, and then the to-do list. In the evening, answer question 14 aloud, and explain in one minute when an app needs Redux.',
        artifact: 'A table with loading, error and sorting, and a to-do list.',
        practice: [
          {
            label: 'A table that loads its rows and sorts them',
            path: '/react/coding/react-sortable-api-table',
          },
          {
            label: 'A to-do list in React',
            path: '/react/coding/react-todo-list',
          },
          {
            label: 'When an app needs Redux',
            path: '/react/trivia/react-state-management-redux',
          },
          {
            label: 'A React app that grows level by level (Premium)',
            path: '/react/coding/react-star-catalogue-four-levels',
          },
        ],
      },
      {
        day: 'Day 4',
        focus: 'A form, and promises: build the login form, and check it with an empty field and with a slow server. Then read three chains of promises, and write the value next to each step.',
        artifact: 'A form that says what is wrong, and three chains with their values.',
        practice: [
          {
            label: 'A login form that says what is wrong, field by field',
            path: '/react/coding/react-login-form',
          },
          {
            label: 'Why a step in a chain gets undefined',
            path: '/javascript/trivia/js-promises-async-await',
          },
          {
            label: 'A booking form with a table (Premium)',
            path: '/react/coding/react-form-and-table',
          },
        ],
      },
      {
        day: 'Day 5',
        focus: 'Short answers aloud: answer ten questions, each in one or two minutes: 6 to 8, 10 to 12, 15, 16, 18 and 19. They come from technical interviews since 2022. Record yourself, and repeat the answers where you stopped.',
        artifact: 'A recording of about a quarter of an hour, and a list of the answers that you want to improve.',
        practice: [
          {
            label: 'Predict the order, then watch the event loop',
            path: '/javascript/trivia/js-event-loop',
          },
          {
            label: 'What an IIFE is, and where you still meet one',
            path: '/javascript/trivia/js-iife',
          },
          {
            label: 'XSS and CSRF: one small site attacked in both ways',
            path: '/javascript/trivia/web-xss-vs-csrf',
          },
          {
            label: 'LCP, INP and CLS',
            path: '/javascript/trivia/web-core-web-vitals',
          },
        ],
      },
      {
        day: 'Day 6',
        focus: 'Easy algorithms: begin with the eight short questions. Then write bubble sort and the k smallest values without help. Last, do the set with a random pick, and explain its cost.',
        artifact: 'Three functions, and one sentence on the cost of each.',
        practice: [
          {
            label: 'Quicksort, and the k smallest values',
            path: '/javascript/coding/js-quicksort-ranks-and-k-smallest',
          },
          {
            label: 'Prime numbers up to n',
            path: '/javascript/coding/js-primes-and-multiplication',
          },
          {
            label: 'A set with a random pick',
            path: '/javascript/coding/js-randomized-set',
          },
          {
            label: 'Check two strings for the same letters (Premium)',
            path: '/javascript/coding/js-valid-anagram',
          },
        ],
      },
      {
        day: 'Day 7',
        focus: 'Your CV and your stories: write one reason and one drawback for each tool on your CV. Tell two stories aloud. For a senior job, also tell how you made a slow page faster. If your team may be in another country, practise your introduction in English.',
        artifact: 'One page with your tools, and two stories of about two minutes.',
        practice: [
          {
            label: 'How to tell a story as situation, task, action and result',
            path: '/guides/behavioral/stories',
          },
          {
            label: 'Tailwind: advantages and drawbacks',
            path: '/css/trivia/css-tailwind-pros-and-cons',
          },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'How many interviews does a frontend candidate have at Yahoo?',
        answer: 'Between one and four in the accounts that say it. In Taiwan, one candidate had a single technical interview in 2024, and another had three rounds in 2022. One senior account from 2025 lists four interviews after a task at home.',
      },
      {
        question: 'I have four years of experience. Am I senior at Yahoo?',
        answer: 'Go by the title in the advert, because the accounts name titles and no years. In 2026, one advert for a Frontend Software Engineer II asked for three to five years, and one for a senior full-stack engineer asked for seven or more. We saw both only in a search. For a job without "senior" in the United States, the newest account is from 2021: basics, and one medium problem on arrays. For the arrays, take the k smallest values in the free list below.',
      },
      {
        question: 'Do I need React, or plain JavaScript?',
        answer: 'Both. Of the five senior candidates in the second table, two had a task in React, two had one in plain JavaScript, and for one we do not know. In Taiwan, we found no technical question on React since 2022, but in 2018 and 2019 there were some.',
      },
      {
        question: 'Are there hard algorithm tasks?',
        answer: 'The frontend candidates who name a level say easy or medium. For the US team in 2023, there were one easy and two medium tasks.',
      },
      {
        question: 'Which editor will I use?',
        answer: 'Two candidates worked in CodePen, in 2023 and 2024. CoderPad comes up in accounts from 2018 and 2021. Open both once before the interview, and find the console.',
      },
      {
        question: 'Is there an interview with an AI tool?',
        answer: 'Perhaps. Yahoo has published an article on how one of its teams does this, but it has no date and names no job. You get "a deliberately impossible assignment": a messaging app for companies, in less time than one person would need. You may give it all to the tool, and the interviewers keep changing the task until it loses its way. They want you to ask the tool for the cause, and not to fix the code by hand. No frontend candidate describes this interview.',
      },
      {
        question: 'Is the interview in English if I live in Taiwan?',
        answer: 'At least a part of it can be. The candidate for a US team in 2023 had to introduce themselves in English. One job advert from May 2026, for a US commerce team with an office in Taiwan, asks for English and Mandarin.',
      },
      {
        question: 'Do I need TypeScript, tests or accessibility?',
        answer: 'We found no question on TypeScript or tests, but one task in 2023 had to work with the keyboard. The two adverts in the next answer both name TypeScript, and the one in the United States also names the accessibility rules (WCAG).',
      },
      {
        question: 'Does Yahoo hire frontend engineers at the moment?',
        answer: 'On 31 December 2026, a search still showed two jobs with "Frontend" in the title. One is Frontend Software Engineer II for media, remote in the United States (posted in July 2026). The other is Frontend Engineer for US commerce, in Taiwan (posted in May 2026). Both ask for React and Next.js. We could not open them, so they may be closed.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'How to find out why a page is slow',
        description: 'For the technical discussion: measure first, and then change one thing.',
        path: '/javascript/trivia/js-performance-profiling-workflow',
      },
      {
        label: 'Server-sent events and WebSocket, compared',
        description: 'For any page that shows new numbers while it is open.',
        path: '/javascript/trivia/sse-vs-websocket-real-time',
      },
      {
        label: 'What "this" is in a function',
        description: 'For the technical interview: its value depends on how the function is called.',
        path: '/javascript/trivia/js-this-keyword',
      },
      {
        label: 'Quicksort, and the k smallest values',
        description: 'A medium task on arrays.',
        path: '/javascript/coding/js-quicksort-ranks-and-k-smallest',
      },
      {
        label: 'Finish a React and TypeScript app',
        description: 'In this small app, some functions are empty, and the types are given.',
        path: '/react/coding/react-finish-the-piano-guide',
      },
      {
        label: 'Content Security Policy',
        description: 'The next step after XSS.',
        path: '/javascript/trivia/web-content-security-policy',
      },
      {
        label: 'The Anduril guide',
        description: 'For more tasks without a framework.',
        path: '/companies/anduril/preview',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We collected public accounts of frontend interviews at Yahoo, and put questions together when two candidates described the same one. The list shows the years, but not the sources. Two of the accounts are for jobs called Software Engineer, but their interviews were about frontend work. We ran the code on this page in Chrome or Node.js.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Yahoo practice set',
    copy: 'Premium opens every locked question with its answer guide. It also opens the tasks behind them, such as the live board without a framework, the notes app with failing tests, and the React app that grows level by level.',
    buttonLabel: 'Unlock the full Yahoo practice set',
    src: 'company_preview_yahoo',
  },
  about: [
    'Yahoo frontend interview preparation',
    'Yahoo frontend engineer interview in Taiwan and the United States',
    'Debugging and plain JavaScript in a Yahoo interview',
    'JavaScript, CSS and React questions in a Yahoo interview',
  ],
  indexAnchorLabel: 'Yahoo frontend interview questions',
};
