import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Palo Alto Networks frontend interview guide. The reported questions live with the process table (company-interview-processes.ts),
 * and the prompts here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names no
 * source (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the questions
 * were collected. The research record is docs/references/company-questions/palo-alto-networks.md. Open sections (decoders, FAQ, free
 * practice, plan focus up to its colon) name a locked row by its topic only and never link its Premium task. Nothing here is a
 * leaked, confirmed or official Palo Alto Networks question. No official page could be opened, so the guide quotes none.
 *
 * Each fact is told once. Who gets which interview and the work for tonight: hero. That one candidate from 2024 describes all five
 * rounds: search description, hero and the note above the first table, nowhere else. How many reports are behind the questions, and what nobody reported:
 * hero caveat. Which rows rest on extracts only: sourceBoundary. A doubt about one account: in its row (questions 5 and 10). Who had
 * an open theory row: only its tag line. Open jobs and CyberArk: FAQ. That the examples, times and plans are ours: the trust note.
 * The story of the workshop is told in the guide of question 1 and the story of the parcels in the guide of question 8; the decoders
 * and plans only point to them. The rule about `key` and state: decoder "State that survives". The first decoder (three to five
 * years) is our advice, because no account from such a job describes its rounds. The one on Israel has five follow-up questions that no
 * account names, except the function in a loop, where the account has two words only. All behavioural questions are in the process
 * entry; the drill has only questions of ours. The code blocks of the first answer guide are one app that runs. Code is between two lines of three backticks, its lines have at most 50 characters, and every block
 * was run. Numbers of rows in the text follow the order of the rows: builds 1, 3, 5, 7 and 10, design 8, code 9, 11 and 12, short questions on React 2, 4, 6 and 13, the other short questions 14 to 20.
 */
export const PALO_ALTO_NETWORKS_PREVIEW_TITLE = 'Palo Alto Networks Frontend Interview Questions: {#questions} Reported';
export const PALO_ALTO_NETWORKS_PREVIEW_H1 = 'Palo Alto Networks Frontend Interview Questions';
export const PALO_ALTO_NETWORKS_PREVIEW_DESCRIPTION =
  'Palo Alto Networks frontend interview guide: one candidate\'s senior UI day in 2024, web jobs in Israel, {#questions} reported questions, and a 7-day plan.';
export const PALO_ALTO_NETWORKS_PREVIEW_CANONICAL_PATH = '/companies/palo-alto-networks/preview';
export const PALO_ALTO_NETWORKS_PREVIEW_TRUST_NOTE =
  'People who had an interview at Palo Alto Networks reported these questions. The wording is ours, and so are the answers, examples and plans. This page has no connection with the company, and the company has not confirmed anything on it.';

export const PALO_ALTO_NETWORKS_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'palo-alto-networks',
  label: 'Palo Alto Networks',
  title: PALO_ALTO_NETWORKS_PREVIEW_TITLE,
  h1: PALO_ALTO_NETWORKS_PREVIEW_H1,
  description: PALO_ALTO_NETWORKS_PREVIEW_DESCRIPTION,
  canonicalPath: PALO_ALTO_NETWORKS_PREVIEW_CANONICAL_PATH,
  trustNote: PALO_ALTO_NETWORKS_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Palo Alto Networks frontend prep guide',
    subtitle:
      'One senior staff candidate, in 2024, had one round online and four on site: system design, a React build, a coding task and a behavioural talk. For web and full-stack jobs in Israel, expect short questions about Angular or React, and perhaps a task at home. For a job outside Israel with three to five years of React, no account describes the interview. Our own advice is in the section "React with three to five years". Tonight, build one small app with our free 45-minute plan: a side menu, and a clock that stops while you look at another page.',
    caveat:
      'The {#questions} questions come from nine of the {#reports} reports. The others describe only rounds, the test for graduates, or interviews for other jobs. Two of the nine people gave nine of the questions. Seven applied in Israel, and the other two name no place. Nobody reported a question about TypeScript, promises, accessibility or security in the browser.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2018–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'React with three to five years. Day 1: the app with the side menu (question 1) and the wizard (question 3), 45 minutes each. Day 2: the table from an API (question 5) with one failed request, then the trees from a list with parents. Day 3: the short questions on React, hoisting and closures aloud, and two stories from your work.',
      'Senior React job. Day 1: the app with the side menu (question 1) with our plan for 45 minutes, then the wizard (question 3). Day 2: the filters above a large table (question 8) on paper, with our plan for the design round. Then the nested list (question 9) without any help. Day 3: the table from an API (question 5), the short questions on React aloud, and two stories from your work.',
      'Web job in Israel. Day 1: the short questions on React (2, 4, 6 and 13) and then those from signals to closures, first aloud and then with the answers. Day 2: the quiz app (question 7) in your framework, with a note of half a page. Day 3: the priority queue (question 11), the trees from a list with parents, and the five short questions under "Web jobs in Israel".',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much we could read, and what to ask your recruiter',
    paragraphs: [
      'We read the accounts of seven of the nine people in full. Five questions rest on short extracts alone, so details can be missing there: the table from an API, the page from a design, the priority queue, controlled inputs and pure components.',
      'Four questions for your recruiter: Which framework may I use? How long is each round? Do I write the code in an online editor or on my own computer? Is there a task for home, and do we talk about the code afterwards?',
    ],
  },
  roundSpotlights: [
    {
      id: 'three-to-five-years',
      kicker: 'By level',
      title: 'React with three to five years: what to do and what to skip',
      lede: [
        'This section is our advice and not a report. The questions in it come from senior candidates and from Israel.',
      ],
      facts: [
        {
          label: 'Build these three first',
          value: 'An app with a side menu (question 1), a table from an API, and a form in several steps. Three free tasks fit: "A side menu with one clock for each page", "A table from an API that you can sort", and the quiz app. Its user goes forward and back, too.',
        },
        {
          label: 'How deep',
          value: 'Write each one from an empty file in 45 minutes, and say aloud who keeps the state. It should survive one failed request and one click too many.',
        },
        {
          label: 'One task without a page',
          value: 'Build trees from a list in which each record names its parent. Three people had this task, the last one in August 2026, and no other question has more reports. They applied for general software jobs, so it is not one of the 20. The free task for it is "Build a tree from a flat list".',
        },
        {
          label: 'Short questions',
          value: 'First the four about React: `useMemo` and `useCallback`, controlled inputs, pure components, and tools for tests. Then hoisting and closures. You can read all six answers on this page without Premium.',
        },
        {
          label: 'TypeScript',
          value:
            'The job adverts of 2026 name it, so give types to the props and to the objects in the state. For question 1:\n' +
            '```\n' +
            'type MenuProps = {\n' +
            '  open: string;\n' +
            '  onOpen: (id: string) => void;\n' +
            '};\n' +
            'type Times = Record<string, number>;\n' +
            '\n' +
            'const [saved, setSaved] = useState<Times>({});\n' +
            '```',
        },
        {
          label: 'Skip for now',
          value: 'The priority queue and the two Angular questions. Ask your recruiter whether there is a system design round. If there is none, skip the filters above a large table, too.',
        },
      ],
      practiceLink: { label: 'Practise: a table from an API that you can sort (free)', path: '/react/coding/react-sortable-api-table' },
    },
    {
      id: 'one-day-on-site',
      kicker: 'Round decoder',
      title: 'The React build: a plan for 45 minutes',
      lede: [
        'The menu lists the bikes of a workshop, and each bike has a page with a clock. Build it first, and compare it with the answer to question 1 afterwards.',
      ],
      facts: [
        {
          label: 'Minutes 1 to 5',
          value: 'Ask what must still be there when the user comes back to a page. Write down the data: the list of the bikes, the open page, and the times.',
        },
        {
          label: 'Minutes 6 to 15',
          value: 'Build the menu first, and let it change the page.',
        },
        {
          label: 'Minutes 16 to 30',
          value: 'Let the clock of the open page run. Put the times above the pages, and say why.',
        },
        {
          label: 'Minutes 31 to 40',
          value: 'Test the main path by hand: leave a page, wait ten seconds, and come back. The clock must go on where it stopped. Then click on the open page again, and use the menu with the keyboard only.',
        },
        {
          label: 'Minutes 41 to 45',
          value: 'Say what is missing, and how you would add it. First the address: links such as `#cargo` and the event `hashchange`, so that the Back button works. Then the reload: write the times into local storage when a clock stops, and on `visibilitychange` when the page is hidden.',
        },
      ],
      practiceLink: { label: 'Practise: a side menu with one clock for each page (free)', path: '/react/coding/react-side-menu-practice-clocks' },
      processLink: { label: 'See the React build in the reported process', fragment: 'palo-alto-networks-interview-process-1-stage-react-build' },
    },
    {
      id: 'the-design-round',
      kicker: 'Round decoder',
      title: 'The system design round: a plan for 45 minutes',
      lede: [
        'This plan fits most pages with a long list. Try it on the free task below.',
      ],
      facts: [
        {
          label: 'Questions, minutes 1 to 8',
          value: 'Ask who uses the page, how many rows there are, and what people do with a row. Then ask how long the longest list of options is. Write the numbers down. With 500 rows, the browser loads all of them and filters alone. With 50,000, the server should do it.',
        },
        {
          label: 'The data, minutes 9 to 16',
          value: 'Write down three things before you draw a box: the filter, the rows that are here, and the options of one dropdown. Say for each who keeps it: the address, the page or the server. Then write one request and its answer.',
        },
        {
          label: 'Rows in parts, minutes 17 to 22',
          value: 'Say how the page asks for the next part: with a page number, or with a mark behind the last row (a cursor). Say when it asks, that it renders only the rows in view, and where an error appears without hiding the rows.',
        },
        {
          label: 'One hard moment, minutes 23 to 33',
          value: 'Choose a moment in which two things happen at once, and tell it second by second. For example, the user changes the sort order while a part of the old order is on its way. After each click and each answer of the server, say what the table shows and what it ignores.',
        },
        {
          label: 'The longest dropdown, minutes 34 to 40',
          value: 'Describe it step by step: what the list shows before the first letter, what it shows after the second one, and how somebody chooses an option with the keyboard.',
        },
        {
          label: 'Drawbacks, minutes 41 to 45',
          value: 'Name two decisions and what each one costs. A filter on the server needs a request for each click. An empty table after a click is honest, but the page jumps. Old rows in grey do not jump, but somebody can still click on a wrong one.',
        },
      ],
      practiceLink: { label: 'Practise: plan a list that loads more while you scroll (free)', path: '/system-design/infinite-scroll-list' },
      processLink: { label: 'See the system design round in the reported process', fragment: 'palo-alto-networks-interview-process-1-stage-system-design' },
    },
    {
      id: 'state-that-survives',
      kicker: 'Round decoder',
      title: 'State that survives: who keeps it?',
      lede: [
        'The side menu, the wizard, the table from an API and the filters test one idea: what must still be there when the user comes back?',
      ],
      facts: [
        {
          label: 'The rule behind it',
          value: 'When the next page is another component or has another `key`, React removes the old one with its state. So state that must survive belongs to a component that stays, to the address, or to the server. If two pages share one component without a `key`, the second page gets the state of the first.',
        },
        {
          label: 'A step of a wizard',
          value: 'One object above all steps holds the answers. When the user goes back, the fields show them again.',
        },
        {
          label: 'A page of a table',
          value: 'The address keeps the number, for example `?page=3`. Then a reload, the Back button and a sent link all lead to the same rows.',
        },
        {
          label: 'A filter above a table',
          value: 'The address keeps the filter, too. The rows are only a copy from the server, so you can load them again.',
        },
      ],
      practiceLink: { label: 'Practise: move state up to a common parent (free)', path: '/react/trivia/react-lifting-state-up' },
      processLink: { label: 'See the first technical round in the reported process', fragment: 'palo-alto-networks-interview-process-1-stage-first-technical-round' },
    },
    {
      id: 'web-jobs-in-israel',
      kicker: 'Round decoder',
      title: 'Web jobs in Israel: five short questions that can come next',
      lede: [
        'We wrote these five questions ourselves. Four of them continue a reported topic. We added XSS because the company sells security. Cover each answer, and say your own aloud first.',
      ],
      facts: [
        {
          label: 'RxJS, although there are signals',
          value: 'A signal has a value at every moment, so it fits what the page shows. An observable is a stream of events over time. For a search field, RxJS can wait until the user stops typing (`debounceTime`) and drop an old request (`switchMap`). Then `toSignal` gives the result to the template.',
        },
        {
          label: 'Unused code that stays in the file',
          value: 'The bundler keeps a file that does something while it loads, such as adding a style. A library can promise that its files do no such thing, with `"sideEffects": false` in its `package.json`. Another reason is an old module with `exports.name = …` in place of `export`: some bundlers then keep all of it.',
        },
        {
          label: 'Where to keep the session token',
          value: 'Keep it in a cookie with `HttpOnly`, `Secure` and `SameSite`. With `HttpOnly`, a foreign script in your page cannot read it and send it away. In local storage, it could. The script can still send requests as the user, so you have to stop XSS as well. In a CSRF attack, another site starts a request to your server, and the browser adds your cookie by itself. With `SameSite=Lax`, it leaves the cookie out, except when the user follows a link to your site. So a link must never change data.',
        },
        {
          label: 'A function made in a loop',
          value:
            'The account from January 2026 has only the words "loop function", so this example is our guess:\n' +
            '```\n' +
            'const doors = [];\n' +
            'for (var i = 1; i <= 3; i++) {\n' +
            '  doors.push(() => `door ${i}`);\n' +
            '}\n' +
            'console.log(doors[0]());\n' +
            '```\n' +
            'It prints door 4. All three functions share one `i`, and the loop ended when it was 4. With `let`, each turn of the loop has its own `i`, and you see door 1.',
        },
        {
          label: 'XSS in one minute',
          value: 'XSS means that somebody gets their own script into your page, for example through the text of a comment. React and Angular show such a text as text, and nothing runs. In React, the danger begins with `dangerouslySetInnerHTML`, so clean the HTML first, for example with DOMPurify. A link from a user can begin with `javascript:`. React 19 blocks it, but older versions run it. Angular cleans `[innerHTML]` itself. There, the danger begins with `bypassSecurityTrustHtml`, or when you write to `nativeElement.innerHTML`. A Content Security Policy is the second line of defence, because it blocks scripts that you did not allow.',
        },
      ],
      practiceLink: { label: 'Practise: XSS and CSRF, and how to stop each one (free)', path: '/javascript/trivia/web-xss-vs-csrf' },
      processLink: { label: 'See the technical interviews in the reported process', fragment: 'palo-alto-networks-interview-process-2-stage-technical-interviews' },
    },
    {
      id: 'the-behavioural-round',
      kicker: 'Round decoder',
      title: 'The behavioural round: two stories and one opinion',
      lede: [
        'Prepare it even if nobody announces it. In December 2026, a C# developer was told to expect code and design. Instead, the talk was about working with AI.',
      ],
      facts: [
        {
          label: 'Two stories',
          value: 'Take one about a technical decision and one about a person who did not agree with you. Because of the company, choose a decision about security or user data if you have one. Write three lines for each: what the problem was, what you did, and what changed.',
        },
        {
          label: 'One number for each story',
          value: 'For example: "The page needed six seconds, and after my change it needed two." If you have no number, say who worked differently afterwards.',
        },
        {
          label: 'Our example for the question about AI',
          value: '"The tool wrote the tests for our date field. All of them used American dates, so I added three with the day first, and one of them failed. I had the idea and checked the result. The tool typed it."',
        },
      ],
      drill: {
        note: 'We wrote these four, on the same subjects as the reported ones above.',
        questions: [
          { id: 'a-bug-that-came-back', text: 'Tell us about a bug that came back after you had fixed it.', source: 'Our question' },
          { id: 'against-your-advice', text: 'Tell us about a time when your team decided against your advice.', source: 'Our question' },
          { id: 'code-you-cannot-explain', text: 'A colleague sends you code that works, but they cannot explain it. What do you do?', source: 'Our question', kind: 'approach' },
          { id: 'not-for-an-ai-tool', text: 'Which part of your work would you not give to an AI tool, and why?', source: 'Our question', kind: 'view' },
        ],
        checks: ['The story takes two minutes or less.', 'I say what I did, and what others did.'],
        viewChecks: ['I can say it in one minute.', 'I give one example from my own work.'],
      },
      practiceLink: { label: 'How to tell a story about your work (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the behavioural round in the reported process', fragment: 'palo-alto-networks-interview-process-1-stage-behavioural-round' },
    },
  ],
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro: 'The first question and the locked ones have a guide each: a task of our own, questions to ask, the steps of a good answer, and one mistake that is easy to make.',
    itemListName: 'Palo Alto Networks frontend interview answer guides',
    items: [
      {
        id: 'one-clock-per-page',
        title: 'A clock that stops while its page is closed',
        statement: 'Our example: a bicycle workshop has a small app, and its side menu lists the bikes on the stands. Each bike has a page with a clock. It shows how long somebody has worked on this bike. The clock stops when the mechanic opens the page of another bike, and it continues when they come back.',
        whatThisMeasures: 'Whether you put the state where it survives a change of page.',
        clarifyFirst: [
          'Should the clock also stop when I switch to another browser tab?',
          'Must the times survive a reload?',
          'What happens when I click on the page that is already open?',
        ],
        strongAnswer: [
          'A page cannot keep its own time, because its state goes when the page goes ("State that survives" has the exact rule). So the times belong in `App`, above all pages.',
          'Two values describe all clocks. `saved` holds the finished milliseconds for each bike, and `since` is the moment when the open page was opened. Leaving a page moves its time into `saved`:\n' +
            '```\n' +
            'function App() {\n' +
            '  const [open, setOpen] = useState(\'red\');\n' +
            '  const [saved, setSaved] = useState({});\n' +
            '  const [since, setSince] = useState(Date.now);\n' +
            '\n' +
            '  function timeAt(at) {\n' +
            '    return (saved[open] ?? 0) + at - since;\n' +
            '  }\n' +
            '\n' +
            '  function go(id) {\n' +
            '    if (id === open) return;\n' +
            '    const at = Date.now();\n' +
            '    setSaved({ ...saved, [open]: timeAt(at) });\n' +
            '    setSince(at);\n' +
            '    setOpen(id);\n' +
            '  }\n' +
            '\n' +
            '  return (\n' +
            '    <>\n' +
            '      <Menu open={open} onOpen={go} />\n' +
            '      <Bike key={open} timeAt={timeAt} />\n' +
            '    </>\n' +
            '  );\n' +
            '}\n' +
            '```\n' +
            'In the reported task, only one page has a clock. Then `saved` is one number. `go` adds time only when the user leaves this page, but it sets `since` at every change.',
          'The menu needs no router, because one string says which page is open. The entries are buttons, because the pages have no address yet:\n' +
            '```\n' +
            'const bikes = [\n' +
            '  { id: \'red\', name: \'Red city bike\' },\n' +
            '  { id: \'cargo\', name: \'Cargo bike\' },\n' +
            '];\n' +
            '\n' +
            'function Menu({ open, onOpen }) {\n' +
            '  const entry = ({ id, name }) => (\n' +
            '    <li key={id}>\n' +
            '      <button\n' +
            '        aria-current={\n' +
            '          id === open ? \'page\' : undefined\n' +
            '        }\n' +
            '        onClick={() => onOpen(id)}\n' +
            '      >\n' +
            '        {name}\n' +
            '      </button>\n' +
            '    </li>\n' +
            '  );\n' +
            '  return (\n' +
            '    <nav>\n' +
            '      <ul>{bikes.map(entry)}</ul>\n' +
            '    </nav>\n' +
            '  );\n' +
            '}\n' +
            '```',
          'The interval in the page counts nothing, because browsers slow down the timers of a hidden tab. It only asks React to render again, four times a second, and the time comes from `Date.now()`:\n' +
            '```\n' +
            'function Bike({ timeAt }) {\n' +
            '  const [now, setNow] = useState(Date.now);\n' +
            '\n' +
            '  useEffect(() => {\n' +
            '    const tick = () => setNow(Date.now());\n' +
            '    const id = setInterval(tick, 250);\n' +
            '    return () => clearInterval(id);\n' +
            '  }, []);\n' +
            '\n' +
            '  const seconds = Math.floor(timeAt(now) / 1000);\n' +
            '  return <p>{seconds} seconds</p>;\n' +
            '}\n' +
            '```',
          'Mention the `key`. Without it, the next bike gets the state of the last one. Here this is only `now`, an old tick, so the page would show -1 seconds for a moment. With a note on each page, the cargo bike would show the note of the red bike.',
          'Say it in one sentence: "The page only shows the time, and the app owns it."',
          'An extra to offer: the clock also stops in a hidden browser tab. Listen to `visibilitychange` in an effect without `[]`, because with `[]` the listener keeps the values of the first render. When the page is hidden, save the time as in `go`. When it is visible again, only set `since`. In `timeAt`, use `Math.max(0, at - since)` now. Right after the return, the last tick is older than `since`, and the time would jump back.',
        ],
        commonMiss: 'The clock is behind after many short visits, because the code adds 1 after each full second. Ten visits of 1.9 seconds then give 10 seconds instead of 19, and the rest is lost.',
        resourceLabel: 'A stopwatch with laps: the clock alone',
        resourcePath: '/react/coding/react-stopwatch-with-laps',
      },
      {
        id: 'the-steps-follow-from-the-answers',
        title: 'A form in steps: one object, and a list that follows from it',
        statement: 'Imagine a theatre group that looks for helpers. The form asks for a name, then for the free evenings, and shows everything at the end. People who can drive get one more step, for their driving licence. Back must not lose an answer.',
        whatThisMeasures: 'A list of steps that stays right when an answer changes.',
        clarifyFirst: [
          'Does an answer add or remove a step?',
          'May the user click on a step in the list, or only on Back and Next?',
          'When do you want the checks: after each step, or at the end?',
        ],
        strongAnswer: [
          'The steps are not state, because they follow from the answers:\n' +
            '```\n' +
            'const fields = {\n' +
            '  You: [\'name\'], Evenings: [\'days\', \'drives\'],\n' +
            '  Driving: [\'licence\'], Check: [],\n' +
            '};\n' +
            'const optional = [\'drives\'];\n' +
            'const stepsFor = (answers) => answers.drives\n' +
            '  ? [\'You\', \'Evenings\', \'Driving\', \'Check\']\n' +
            '  : [\'You\', \'Evenings\', \'Check\'];\n' +
            'const empty = (value) =>\n' +
            '  !value || String(value).trim() === \'\';\n' +
            '```',
          'One component owns all answers, so Back loses nothing. It keeps the name of the step and not its number, because a number can point to another step after a change:\n' +
            '```\n' +
            'function Wizard({ send }) {\n' +
            '  const [answers, setAnswers] = useState({});\n' +
            '  const [step, setStep] = useState(\'You\');\n' +
            '  const [missing, setMissing] = useState([]);\n' +
            '  const [status, setStatus] = useState(\'open\');\n' +
            '\n' +
            '  const steps = stepsFor(answers);\n' +
            '  const keys = steps.flatMap((s) => fields[s]);\n' +
            '  const at = steps.indexOf(step);\n' +
            '  const last = at === steps.length - 1;\n' +
            '\n' +
            '  function next(event) {\n' +
            '    event.preventDefault();\n' +
            '    const gaps = fields[step].filter((key) =>\n' +
            '      empty(answers[key]) &&\n' +
            '      !optional.includes(key));\n' +
            '    setMissing(gaps);\n' +
            '    if (gaps.length > 0) return;\n' +
            '    if (!last) {\n' +
            '      setStep(steps[at + 1]);\n' +
            '      return;\n' +
            '    }\n' +
            '    setStatus(\'sending\');\n' +
            '    const rows = keys.map((k) => [k, answers[k]]);\n' +
            '    send(Object.fromEntries(rows)).then(\n' +
            '      () => setStatus(\'sent\'),\n' +
            '      () => setStatus(\'failed\'),\n' +
            '    );\n' +
            '  }\n' +
            '\n' +
            '  // the form: steps, fields, buttons\n' +
            '}\n' +
            '```',
          '`keys` holds only the fields of the steps that are still in the list, and only these are sent.',
          'Next and Send are in the same place, but `key` makes them two elements. With one element, a held Enter key moves on and then sends a form that nobody has checked. The second click of a double click still hits Send. So ignore it, because `event.detail` counts quick clicks:\n' +
            '```\n' +
            'const busy = status === \'sending\';\n' +
            'const name = last ? \'Send\' : \'Next\';\n' +
            'const button = (\n' +
            '  <button key={name} disabled={busy}\n' +
            '    onClick={(event) => {\n' +
            '      if (event.detail > 1)\n' +
            '        event.preventDefault();\n' +
            '    }}>\n' +
            '    {name}\n' +
            '  </button>\n' +
            ');\n' +
            '```',
          'Each field has `value={answers.name ?? \'\'}`, because an input must not go from `undefined` to a value. The box needs `?? false`, too.',
          'The page is a `form` with `onSubmit={next}`, so Enter works. Back is `disabled`, too, while the form is on its way. It has `type="button"`, and it sets the status to `open`, so that an old error goes. After `sent`, show a short thank you in place of the form. Then nobody can send it twice.',
          'The steps are a list, and `aria-current` marks the open one for screen readers. In CSS, `[aria-current="step"]` makes it bold, too:\n' +
            '```\n' +
            '<ol>\n' +
            '  {steps.map((s) => (\n' +
            '    <li key={s}\n' +
            '      aria-current={s === step ? \'step\' : false}\n' +
            '    >{s}</li>\n' +
            '  ))}\n' +
            '</ol>\n' +
            '```',
          'Name what you would add: the focus on a new step or on the first wrong field, and `aria-describedby` from the field to its error.',
        ],
        commonMiss: 'The server gets a licence number, although the user cannot drive. The user ticks "I can drive", types the number, goes back and unticks the box. The step disappears, but the number stays in `answers`, and a request with the whole object sends it.',
        resourceLabel: 'Controlled and uncontrolled inputs',
        resourcePath: '/react/trivia/react-controlled-vs-uncontrolled',
      },
      {
        id: 'eight-rows-eight-requests',
        title: 'A table from an API, and a second request for each row',
        statement: 'Take a mountain club that shows its 120 huts in a table, eight on a page. The first address returns all huts. A second address returns the free beds of one hut, and the table shows this number in each row.',
        whatThisMeasures: 'Counting the requests before you write them.',
        clarifyFirst: [
          'Can the server return the beds of several huts in one request?',
          'Does the server cut the list into pages, or do I get all rows at once?',
          'What should a row show while its number is still missing?',
        ],
        strongAnswer: [
          'Count first. With all 120 rows on the page, this is 1 request for the list and 120 for the beds (the N+1 problem). With HTTP/1.1, a browser opens about six connections, so most of them would wait. Even with HTTP/2, the server does the work 120 times.',
          'Ask for a better address first. If the server takes eight ids at once, eight requests become one. The code below is for the answer no.',
          'With pages, only the eight rows on the screen load their beds. The number of the page is the only new state:\n' +
            '```\n' +
            'function Table({ huts }) {\n' +
            '  const [page, setPage] = useState(1);\n' +
            '  const end = page * 8;\n' +
            '  const rows = huts.slice(end - 8, end);\n' +
            '  const row = (hut) => (\n' +
            '    <tr key={hut.id}>\n' +
            '      <td>{hut.name}</td>\n' +
            '      <Beds id={hut.id} />\n' +
            '    </tr>\n' +
            '  );\n' +
            '  return (\n' +
            '    <>\n' +
            '      <table>\n' +
            '        <thead>\n' +
            '          <tr><th>Hut</th><th>Free beds</th></tr>\n' +
            '        </thead>\n' +
            '        <tbody>{rows.map(row)}</tbody>\n' +
            '      </table>\n' +
            '      <button disabled={page === 1}\n' +
            '        onClick={() => setPage(page - 1)}>\n' +
            '        Back\n' +
            '      </button>\n' +
            '      <button disabled={end >= huts.length}\n' +
            '        onClick={() => setPage(page + 1)}>\n' +
            '        Next\n' +
            '      </button>\n' +
            '    </>\n' +
            '  );\n' +
            '}\n' +
            '```',
          '`fetch` does not fail on a 404 or a 500, so one small function tests this for both addresses:\n' +
            '```\n' +
            'async function getJson(url, signal) {\n' +
            '  const response = await fetch(url, { signal });\n' +
            '  if (!response.ok) {\n' +
            '    throw new Error(`Status ${response.status}`);\n' +
            '  }\n' +
            '  return response.json();\n' +
            '}\n' +
            '```',
          'Above it, `Huts` has four states: loading, an error with a second try, an empty list, and the rows. A second try only changes `attempt`, and then the effect runs again:\n' +
            '```\n' +
            'function Huts() {\n' +
            '  const [attempt, setAttempt] = useState(1);\n' +
            '  const [state, setState] = useState({});\n' +
            '\n' +
            '  useEffect(() => {\n' +
            '    const stop = new AbortController();\n' +
            '    getJson(\'/api/huts\', stop.signal)\n' +
            '      .then((huts) => setState({ huts }))\n' +
            '      .catch(() => {\n' +
            '        if (stop.signal.aborted) return;\n' +
            '        setState({ failed: true });\n' +
            '      });\n' +
            '    return () => stop.abort();\n' +
            '  }, [attempt]);\n' +
            '\n' +
            '  function again() {\n' +
            '    setState({});\n' +
            '    setAttempt(attempt + 1);\n' +
            '  }\n' +
            '  if (state.failed) return (\n' +
            '    <p role="alert">\n' +
            '      The huts did not load.\n' +
            '      <button onClick={again}>Try again</button>\n' +
            '    </p>\n' +
            '  );\n' +
            '  if (!state.huts) return <p>Loading…</p>;\n' +
            '  if (!state.huts.length) return <p>No huts.</p>;\n' +
            '  return <Table huts={state.huts} />;\n' +
            '}\n' +
            '```',
          'Let each cell load its own number. The table is there at once, and one slow hut does not hold up the others:\n' +
            '```\n' +
            'function Beds({ id }) {\n' +
            '  const [text, setText] = useState(\'…\');\n' +
            '\n' +
            '  useEffect(() => {\n' +
            '    const stop = new AbortController();\n' +
            '    getJson(`/api/huts/${id}/beds`, stop.signal)\n' +
            '      .then((data) => setText(data.free))\n' +
            '      .catch(() => {\n' +
            '        if (stop.signal.aborted) return;\n' +
            '        setText(\'not known\');\n' +
            '      });\n' +
            '    return () => stop.abort();\n' +
            '  }, [id]);\n' +
            '\n' +
            '  return <td>{text}</td>;\n' +
            '}\n' +
            '```',
          'After a change of page, React removes the old rows, and the cleanup stops their requests. With the index as `key`, the cell stays, and the old number is beside the new name until the answer arrives.',
          'Name the drawback: a second visit to page 1 loads its numbers again, unless a `Map` above the table keeps them.',
        ],
        commonMiss: 'One of eight requests fails, and the user sees no hut at all. This happens with `Promise.all`, which rejects after the first error. `Promise.allSettled` gives you all eight results, but then the table still waits for the slowest one.',
        resourceLabel: 'When a late answer changes the wrong thing',
        resourcePath: '/javascript/trivia/js-async-race-conditions',
      },
      {
        id: 'one-map-of-answers',
        title: 'A quiz app: one object with the answers, and nothing twice',
        statement: 'Our quiz is for new lifeguards, and it asks one question at a time. The user can go back and change an answer. At the end, the page shows the number of right answers and lists the wrong ones.',
        whatThisMeasures: 'Storing only what the user did, and working out the rest.',
        clarifyFirst: [
          'May the user change an answer, or is the first one final?',
          'Do I say "right" or "wrong" at once, or only at the end?',
          'Which framework do you want, and how many hours do you plan for the task?',
        ],
        strongAnswer: [
          'Store two things: the place in the list, and one object with the answers, such as `{ q1: 0, q3: 2 }`. The key is the id of the question, and the value is the number of the option.',
          'Everything else follows from these two. In React, work it out while you render:\n' +
            '```\n' +
            'function resultOf(quiz, answers) {\n' +
            '  const open = quiz.filter(\n' +
            '    (q) => !(q.id in answers),\n' +
            '  );\n' +
            '  const wrong = quiz.filter(\n' +
            '    (q) => q.id in answers &&\n' +
            '      answers[q.id] !== q.right,\n' +
            '  );\n' +
            '  const right =\n' +
            '    quiz.length - open.length - wrong.length;\n' +
            '  return { open, wrong, right };\n' +
            '}\n' +
            '```',
          'In Angular, the same idea needs a signal for what the user did, and `computed` for the rest:\n' +
            '```\n' +
            'answers = signal<Record<string, number>>({});\n' +
            'result = computed(() =>\n' +
            '  resultOf(this.quiz, this.answers()),\n' +
            ');\n' +
            '\n' +
            'choose(id: string, option: number) {\n' +
            '  this.answers.update((all) => ({\n' +
            '    ...all, [id]: option,\n' +
            '  }));\n' +
            '}\n' +
            '```\n' +
            '`update` must return a new object (see question 15).',
          'Use radio buttons with one `name` for each question, inside a `fieldset` whose `legend` is the question. The arrow keys then work without extra code.',
          'A take-home is also read, so add half a page: how to start the app, two decisions with their reasons, and what you would do with one more day. Test `resultOf`, because the rules are there, and say what happens after a reload.',
        ],
        commonMiss: 'The test `if (answers[q.id])` looks right, but the first option has the number 0, and 0 counts as false. So a user chose something, and the page says that the question is still open. `in` asks for the key and not for the value.',
        resourceLabel: 'Why a stored copy of a value goes wrong',
        resourcePath: '/react/trivia/react-derived-state-anti-pattern',
      },
      {
        id: 'read-the-design-first',
        title: 'A page from a design: sizes first, then a grid',
        statement: 'The page is for a small railway museum of our own. The design is 1440 pixels wide. It shows a header, three cards with ticket prices, 24 pixels between the cards, and a content width of 1120 pixels.',
        whatThisMeasures: 'Does your page survive a longer text than the one in the design?',
        clarifyFirst: [
          'Is there a design for a phone, or do I decide?',
          'How exact must it be: the same to the pixel, or the same idea?',
          'Which texts can get longer, for example in another language?',
        ],
        strongAnswer: [
          'Read the design for two minutes before you type. Write down the content width, the sizes of the text, and the colours and distances that repeat. Those become variables, such as `--gap`.',
          'Type the HTML with one card first, and copy the card when it looks right:\n' +
            '```\n' +
            '<header class="page">\n' +
            '  <a href="/">Railway museum</a>\n' +
            '  <nav><a href="/visit">Visit</a></nav>\n' +
            '</header>\n' +
            '<main class="page">\n' +
            '  <h1>Tickets</h1>\n' +
            '  <div class="prices">\n' +
            '    <section class="card">\n' +
            '      <h2>Families</h2>\n' +
            '      <p>Two adults, three children</p>\n' +
            '      <p class="cost">28 euros</p>\n' +
            '    </section>\n' +
            '  </div>\n' +
            '</main>\n' +
            '```',
          '1440 pixels is only the width of the drawing. The content is 1120 pixels wide at most, and it leaves 20 pixels free on each side of a small screen:\n' +
            '```\n' +
            ':root { --gap: 24px; }\n' +
            'body { margin: 0; }\n' +
            '\n' +
            '.page {\n' +
            '  width: min(100% - 40px, 1120px);\n' +
            '  margin-inline: auto;\n' +
            '}\n' +
            '```',
          'Let the grid decide how many cards fit into a row:\n' +
            '```\n' +
            '.prices {\n' +
            '  display: grid;\n' +
            '  gap: var(--gap);\n' +
            '  grid-template-columns: repeat(\n' +
            '    auto-fit,\n' +
            '    minmax(min(100%, 240px), 1fr)\n' +
            '  );\n' +
            '}\n' +
            '```\n' +
            'This gives three cards at 1440 pixels, two at 600 and one at 375, without a media query. The inner `min` keeps a card from being wider than a very narrow screen.',
          'In the header, the menu goes below the name when there is no room. In a card, the price stays at the bottom, so all prices are at the same height:\n' +
            '```\n' +
            'header {\n' +
            '  display: flex;\n' +
            '  flex-wrap: wrap;\n' +
            '  justify-content: space-between;\n' +
            '}\n' +
            '.card {\n' +
            '  display: flex;\n' +
            '  flex-direction: column;\n' +
            '  padding: var(--gap);\n' +
            '  border: 1px solid #ccc;\n' +
            '}\n' +
            '.cost { margin-top: auto; }\n' +
            '```',
          'Write 16 pixels as `1rem`, so the page follows a user who has set a larger font. A line height of 24 pixels is then `line-height: 1.5`.',
          'Keep five minutes for a check: a title with three lines, a narrow window, and the page with the keyboard only.',
        ],
        commonMiss: '`height: 180px` for the cards comes straight from the design, and it looks right with the texts there. A longer title then pushes the price out of its card and over the text below. Use `min-height`, or no height at all.',
        resourceLabel: 'A gallery of cards, from two to four columns',
        resourcePath: '/css/coding/css-grid-card-gallery',
      },
      {
        id: 'rows-belong-to-a-filter',
        title: 'Filters above a large table: the filter owns the rows',
        statement: 'Our example: a parcel company has a page with parcels that are late. There are about 52,000 rows, and they arrive in parts of 200. The user can filter by week and by sender, and there are 300,000 senders. Somebody clicks on last week, and a second later on this week again, while old rows are still on their way. Plan the page, and say what happens.',
        whatThisMeasures: 'Knowing at each moment which rows belong to the filter.',
        clarifyFirst: [
          'How many rows does a normal filter leave, and does the user read them or only the first ones?',
          'Must a colleague see the same table when I send them the address?',
        ],
        strongAnswer: [
          'Begin with the whole answer: "The address holds the filter, and the rows belong to this filter. The server filters, sorts and counts, and it sends 200 rows at a time. A new filter starts an empty table. A part joins the table only if we still wait for it. The list of senders is too long to load, so it is a search field."',
          'Make the filter plain data with ids in it: `{ week: 36, sender: [\'s81\'] }`. The sort order belongs to it, too. The same data goes into the address and to the server, so a sent link works. A click adds an entry to the history. Typing replaces the last entry, or Back would go through single letters.',
          'Do not filter in the browser. It has only 200 of 52,000 rows, so it would say "3 parcels", although there may be 900.',
          'The state of the table holds the filter and its rows. `next` is a cursor: it names the last row, and the next part begins after it. At the start, it is `\'first\'`. `asked` is the cursor of the part on its way:\n' +
            '```\n' +
            'const start = (filter) => ({\n' +
            '  filter, rows: [], total: null,\n' +
            '  next: \'first\', asked: \'first\', failed: false,\n' +
            '});\n' +
            '\n' +
            'function table(state, action) {\n' +
            '  if (action.type === \'filter\') {\n' +
            '    return start(action.filter);\n' +
            '  }\n' +
            '  if (action.type === \'more\') {\n' +
            '    const asked = state.next;\n' +
            '    return { ...state, asked, failed: false };\n' +
            '  }\n' +
            '  if (\n' +
            '    action.filter !== state.filter ||\n' +
            '    action.asked !== state.asked\n' +
            '  ) return state;\n' +
            '  if (action.type === \'failed\') {\n' +
            '    const failed = true;\n' +
            '    return { ...state, asked: null, failed };\n' +
            '  }\n' +
            '  return {\n' +
            '    ...state, asked: null, next: action.next,\n' +
            '    total: action.total,\n' +
            '    rows: [...state.rows, ...action.rows],\n' +
            '  };\n' +
            '}\n' +
            '```\n' +
            'With page numbers, a new parcel at the top would move all rows, and one of them would come twice. A cursor needs a clear order, so the last sort key is the id.',
          'The long `if` in the middle drops every part that does not fit. This solves the problem of the two clicks.',
          'One effect loads one part. `filter` is the text from the address, and after the last part, `next` is `null`:\n' +
            '```\n' +
            'useEffect(() => {\n' +
            '  if (asked === null) return;\n' +
            '  const stop = new AbortController();\n' +
            '  getPart(filter, asked, stop.signal).then(\n' +
            '    (part) => dispatch({\n' +
            '      type: \'part\', filter, asked, ...part,\n' +
            '    }),\n' +
            '    () => {\n' +
            '      if (stop.signal.aborted) return;\n' +
            '      dispatch({ type: \'failed\', filter, asked });\n' +
            '    },\n' +
            '  );\n' +
            '  return () => stop.abort();\n' +
            '}, [filter, asked]);\n' +
            '```\n' +
            '`abort` saves requests, and it also silences the old ones. Without it, the first request for this week could fail late. The page would then ignore the good answer of the second one.',
          'After a click, your code writes the address and sends `filter`. After Back, a listener for `popstate` sends it. The server adds the names of the chosen ids to its answer, because a link holds only `s81`.',
          'Scrolling near the end sends `more`, but not after an error. Then the rows stay, and "Try again" below them sends `more`. Without rows, the table says "Loading", "No parcels found" or "Try again". Render only the rows in view (virtualization).',
          'Never load all senders: 300,000 names with their ids are about 15 MB. Let the server search after two letters, and wait 300 milliseconds after the last key (a debounce). Ignore old answers here, too, or the names for "ma" replace the ones for "mar". The field is a combobox: the arrow keys move through the first 50 names, and Enter chooses one.',
        ],
        commonMiss: 'The same 200 rows are in the table twice, because the code compares only the filter. It happens in three steps: (1) Request 1 for this week starts. (2) The user clicks on last week and back, so request 2 for this week starts. (3) Both answers have the right filter, and both are added, unless `abort` came in time. With our code, `asked` is `null` after the first answer, so the second one does not fit.',
        resourceLabel: 'Plan a list that loads more while you scroll',
        resourcePath: '/system-design/infinite-scroll-list',
      },
      {
        id: 'fill-the-line-on-the-way-back',
        title: 'A nested list with totals, in one walk',
        statement: 'Imagine the plan of a trade fair, with halls, rows in the halls, and booths. Print one line for each entry, with two spaces more for each level. A hall or a row also shows how many entries are inside, on all levels below. So the first line can be `Hall 1 (5)`.',
        whatThisMeasures: 'Do you see that the line of a parent comes first, while its number is known last?',
        clarifyFirst: [
          'What does a parent count: all entries below it, or only some of them?',
          'What should a parent without entries show?',
          'How deep can the list be?',
        ],
        strongAnswer: [
          'Say the difficulty first: "The hall is printed before its booths, but I know its number only after I have counted them."',
          'So keep an empty line for the parent, walk through the entries inside, and fill the line on the way back:\n' +
            '```\n' +
            'function planOf(halls) {\n' +
            '  const lines = [];\n' +
            '\n' +
            '  function walk(entries, depth) {\n' +
            '    let total = 0;\n' +
            '    for (const { name, inside } of entries) {\n' +
            '      const at = lines.push(\'\') - 1;\n' +
            '      const below = inside\n' +
            '        ? walk(inside, depth + 1)\n' +
            '        : 0;\n' +
            '      const note = inside ? ` (${below})` : \'\';\n' +
            '      const space = \'  \'.repeat(depth);\n' +
            '      lines[at] = space + name + note;\n' +
            '      total += 1 + below;\n' +
            '    }\n' +
            '    return total;\n' +
            '  }\n' +
            '\n' +
            '  walk(halls, 0);\n' +
            '  return lines;\n' +
            '}\n' +
            '```',
          'An entry counts itself and everything below it, so the sum grows by `1 + below`. An empty row has `inside: []`. Test with a small hall:\n' +
            '```\n' +
            'Hall 1 (5)\n' +
            '  Row A (2)\n' +
            '    Booth 1\n' +
            '    Booth 2\n' +
            '  Row B (0)\n' +
            '  Coffee bar\n' +
            '```',
          'Be ready for another count, such as only the free booths. Then a free booth gives 1, a taken one 0, and the sum grows by `below` alone.',
          'Recursion has a limit. In a fresh Node.js 22 process, 1,000 levels work, and 5,000 fail with "Maximum call stack size exceeded". For a deep list, use your own stack. Each parent goes on it twice: once for its line, and once below its entries for its number.',
        ],
        commonMiss: 'A second function counts the entries again for each parent. The result is right, but in a chain of 1,000 halls inside each other, the program visits 500,500 entries instead of 1,000.',
        resourceLabel: 'Filter a tree and print it with an indent',
        resourcePath: '/javascript/coding/js-filter-tree-render-indented',
      },
      {
        id: 'equal-ones-keep-their-order',
        title: 'A priority queue: a sorted list first, then a heap',
        statement: 'Take the waiting room of a vet. Each animal gets a number for how urgent it is. `add(name, urgency)` puts an animal into the queue, and `next()` returns the most urgent one. Two animals with the same number come out in the order in which they arrived.',
        whatThisMeasures: 'Knowing when your first solution becomes too slow.',
        clarifyFirst: [
          'Is a high number urgent, or a low one?',
          'What about two entries with the same number?',
          'What should `next()` return when the queue is empty?',
        ],
        strongAnswer: [
          'Begin with a sorted list, because you can test it after five minutes:\n' +
            '```\n' +
            'class WaitingRoom {\n' +
            '  #list = [];\n' +
            '\n' +
            '  add(name, urgency) {\n' +
            '    const at = this.#list.findIndex(\n' +
            '      (other) => other.urgency < urgency,\n' +
            '    );\n' +
            '    const entry = { name, urgency };\n' +
            '    if (at === -1) this.#list.push(entry);\n' +
            '    else this.#list.splice(at, 0, entry);\n' +
            '  }\n' +
            '\n' +
            '  next() {\n' +
            '    return this.#list.shift()?.name;\n' +
            '  }\n' +
            '}\n' +
            '```',
          'Name its cost. `add` looks through the list, and `shift` in `next` moves all the others. So each call is O(n), and for 50 animals nobody notices this.',
          'The next step is a heap, a list in which entry `i` comes before its two children, at `2 * i + 1` and `2 * i + 2`. It does not keep the order of equal entries by itself, so each entry gets a number when it arrives:\n' +
            '```\n' +
            'const before = (a, b) =>\n' +
            '  a.urgency > b.urgency ||\n' +
            '  (a.urgency === b.urgency && a.order < b.order);\n' +
            '\n' +
            'const swap = (list, i, j) => {\n' +
            '  [list[i], list[j]] = [list[j], list[i]];\n' +
            '};\n' +
            '\n' +
            'class Heap {\n' +
            '  #list = [];\n' +
            '  #count = 0;\n' +
            '\n' +
            '  add(name, urgency) {\n' +
            '    const list = this.#list;\n' +
            '    const order = this.#count++;\n' +
            '    list.push({ name, urgency, order });\n' +
            '    let i = list.length - 1;\n' +
            '    while (i > 0) {\n' +
            '      const up = Math.floor((i - 1) / 2);\n' +
            '      if (!before(list[i], list[up])) return;\n' +
            '      swap(list, i, up);\n' +
            '      i = up;\n' +
            '    }\n' +
            '  }\n' +
            '\n' +
            '  next() {\n' +
            '    const list = this.#list;\n' +
            '    const first = list[0];\n' +
            '    const last = list.pop();\n' +
            '    if (list.length > 0) list[0] = last;\n' +
            '    let i = 0;\n' +
            '    while (2 * i + 1 < list.length) {\n' +
            '      let kid = 2 * i + 1;\n' +
            '      const other = list[kid + 1];\n' +
            '      if (other && before(other, list[kid]))\n' +
            '        kid++;\n' +
            '      if (!before(list[kid], list[i])) break;\n' +
            '      swap(list, i, kid);\n' +
            '      i = kid;\n' +
            '    }\n' +
            '    return first?.name;\n' +
            '  }\n' +
            '}\n' +
            '```',
          'A new entry starts at the end and climbs. When the first one leaves, the last one takes its place and sinks. Both calls are O(log n).',
          'In our test, 50,000 animals had random numbers. On our computer, the sorted list needed about 7 seconds, and the heap 0.05.',
        ],
        commonMiss: 'With `<=` instead of `<` in the sorted list, the order of arrival is lost. A cat and a dog both have urgency 3, and the cat came first, but the dog comes out first. Each new animal with a 3 goes in front of the others.',
        resourceLabel: 'Algorithms for frontend interviews (free guide)',
        resourcePath: '/guides/interview-blueprint/dsa-for-fe',
      },
      {
        id: 'rules-in-a-list',
        title: 'Check a text file line by line, with the rules as data',
        statement: 'Our text file is the log of a lift. Each line has a time, a floor and a load. Write a small program that finds the lines with too much load, and the lines with a blocked door. It prints the number of the line, the name of the rule and the line itself.',
        whatThisMeasures: 'Writing a program that takes a new rule without other changes.',
        clarifyFirst: [
          'Can one line match two rules, and do you want both?',
          'How large can the file be?',
          'What should happen with a line that I cannot read?',
        ],
        strongAnswer: [
          'Look at the lines first. Each one needs a load, also a line with a blocked door:\n' +
            '```\n' +
            '07:41 floor=3 load=640\n' +
            '07:42 floor=3 load=0 door=blocked\n' +
            '```',
          'Put the rules into a list. Each one has a name and a function that says yes or no:\n' +
            '```\n' +
            'const load = / load=(\\d+)( |$)/;\n' +
            'const rules = [\n' +
            '  {\n' +
            '    name: \'too heavy\',\n' +
            '    test: (line) =>\n' +
            '      Number(line.match(load)?.[1]) > 600,\n' +
            '  },\n' +
            '  {\n' +
            '    name: \'door blocked\',\n' +
            '    test: (line) =>\n' +
            '      line.includes(\' door=blocked\'),\n' +
            '  },\n' +
            '  {\n' +
            '    name: \'not readable\',\n' +
            '    test: (line) =>\n' +
            '      line !== \'\' && !load.test(line),\n' +
            '  },\n' +
            '];\n' +
            '```\n' +
            'The third rule catches `load=1,200`. Without it, nobody hears about this line. An empty line is allowed.',
          'Read the file as a stream, so a file of 5 GB does not have to fit into memory. In Node.js, `readline` gives you one line after the other:\n' +
            '```\n' +
            'import { createReadStream } from \'node:fs\';\n' +
            'import { createInterface } from \'node:readline\';\n' +
            '\n' +
            'export async function* findings(path) {\n' +
            '  const lines = createInterface({\n' +
            '    input: createReadStream(path),\n' +
            '    crlfDelay: Infinity,\n' +
            '  });\n' +
            '  let number = 0;\n' +
            '  for await (const line of lines) {\n' +
            '    number++;\n' +
            '    for (const { name, test } of rules) {\n' +
            '      if (test(line))\n' +
            '        yield { number, name, line };\n' +
            '    }\n' +
            '  }\n' +
            '}\n' +
            '```',
          'Count the empty lines, too, so the number is the one that an editor shows.',
          '`findings` finds, and another function prints. So a test can read a small file and compare the results.',
          'If the file does not exist, print one clear sentence and end with exit code 1.',
        ],
        commonMiss: 'The program finds only every second blocked door. In four equal lines, the rule `/door=blocked/g` finds the first and the third. With the flag `g`, `test` goes on from the place of its last match, so leave the flag out.',
        resourceLabel: 'Take a text apart into names and values',
        resourcePath: '/javascript/coding/js-querystring-parse-1',
      },
      {
        id: 'count-the-checks',
        title: 'zone.js and signals: count the checks',
        statement: 'Imagine the page of a bakery. It has a price list, a list of orders, and the timer of the oven, which changes each second. How does Angular notice that the timer has changed, and how much work does it do?',
        whatThisMeasures: 'What does each of the two know about a change?',
        clarifyFirst: [
          'Is this an old app that you want to move, or a new one?',
          'Which version of Angular is it?',
          'Do your components use OnPush today?',
        ],
        strongAnswer: [
          'Begin with today: since Angular 21, a new app starts without zone.js. So the comparison matters most for older apps.',
          'zone.js wraps the functions of the browser that can start work later: timers, events, promises. When one of them is finished, Angular hears "something may have happened", but not what. So it checks from the top.',
          'A signal knows which templates have read it. In the component, the difference is small:\n' +
            '```\n' +
            '// a field, noticed through zone.js\n' +
            'left = 600;\n' +
            'tick() {\n' +
            '  this.left--;\n' +
            '}\n' +
            '\n' +
            '// a signal\n' +
            'left = signal(600);\n' +
            'tick() {\n' +
            '  this.left.update((n) => n - 1);\n' +
            '}\n' +
            '```',
          'Count the checks. The page has four templates: page, prices, orders and oven. If Angular checks all of them at each of 60 ticks, this makes 4 × 60 = 240. These are the numbers for a production build of Angular 21, with OnPush on all four components or on none:\n' +
            '```\n' +
            'with zone.js\n' +
            '240  a field\n' +
            '240  a signal\n' +
            '120  a field, OnPush and markForCheck\n' +
            ' 60  a signal and OnPush\n' +
            '\n' +
            'without zone.js\n' +
            ' 60  a signal, with or without OnPush\n' +
            '```\n' +
            'So a signal alone saves nothing in an old app, and OnPush on the oven alone saves nothing either: still 240.',
          'To move an old app, begin with components without children: signals and OnPush. It pays only when their parents have OnPush, too.',
          'At the end, take `provideZoneChangeDetection()` out of the providers and zone.js out of the polyfills. In Angular 20, you also have to add `provideZonelessChangeDetection()`, and since version 21 it is the default. A field that still changes in a timer or a promise now stays old on the page, so look for these first.',
          'A sentence to say aloud: "zone.js only says that something happened. A signal says what changed, and it also starts the check itself."',
        ],
        commonMiss: '`orders().push(x)` changes the same array, and the signal tells nobody. With OnPush or without zone.js, an order from a socket then does not appear. Write `orders.set([...orders(), x])`. The bug hides well, because a click on a button in the component shows the order.',
        resourceLabel: 'How zone.js tells Angular that something happened',
        resourcePath: '/angular/trivia/angular-zonejs-change-detection',
      },
      {
        id: 'find-the-longest-wait',
        title: 'A slow start: find the longest wait first',
        statement: 'The page of our campsite shows its large picture only after 6.4 seconds on a slow network. You have the page, its code and the tools of the browser. Where do you begin?',
        whatThisMeasures: 'Finding the longest wait first.',
        clarifyFirst: [
          'Is the start slow, or does the page react slowly later?',
          'Is it slow for everybody, or only on phones, in one country or on the first visit?',
          'Do we have numbers from real visits?',
        ],
        strongAnswer: [
          'First reproduce the slow load: empty the cache, and slow down the network and the processor in the developer tools. We used a network with 1.6 Mbit/s and 150 ms of delay, a processor four times slower, and the screen of a phone.',
          'Name the measure: LCP (Largest Contentful Paint) is the moment when the largest picture or text appears. Cut this time into its four parts, because each part has a different fix. These are the parts of our page:\n' +
            '```\n' +
            '0.15 s  the server sends the first byte\n' +
            '4.88 s  nobody has asked for the picture yet\n' +
            '1.35 s  the picture loads\n' +
            '0.02 s  the picture waits to be painted\n' +
            '```',
          'The longest part shows the cause. The picture was not in the HTML. A script of 900 KB had to load and run first. Then it asked the server for data, and only after the answer it put the picture into the page.',
          'Fix this one thing: put the picture into the HTML, and mark it as important. For this, the server has to know the address of the picture. It renders the page itself, or it writes only this tag into the HTML:\n' +
            '```\n' +
            '<img src="/lake.jpg" alt="The lake"\n' +
            '  width="1000" height="625"\n' +
            '  fetchpriority="high">\n' +
            '```',
          'Measure again, with the same settings. Our page went from 6.4 to 2.7 seconds, with the same script.',
          'Say what is still missing. A good LCP is 2.5 seconds or less for 75% of the visits, so 2.7 is not good yet. Now the picture itself is the longest part. With a picture of half the size, our page needed 1.5 seconds. `srcset` gives a phone such a smaller file.',
          'Other causes need other fixes, such as a cache for a slow server, or less code for a slow script.',
        ],
        commonMiss: 'Beginning with the list that everybody knows: smaller pictures, fewer libraries, more cache. But most of our 6.4 seconds passed before the browser asked for the picture.',
        resourceLabel: 'What LCP, INP and CLS measure, and how to improve each',
        resourcePath: '/javascript/trivia/web-core-web-vitals',
      },
      {
        id: 'one-map-then-the-cycle',
        title: 'Records that name their parent: one Map, and a check at the end',
        statement: 'Take a village that has a phone chain for storms. Each person in the list has an id, a name and `calledBy`, the id of the person who calls them. Some people start a chain, so nobody calls them. Print each chain, with two spaces more for each step.',
        whatThisMeasures: 'Noticing records that belong to no tree.',
        clarifyFirst: [
          'Can there be more than one root?',
          'What if somebody names a parent that is not in the list?',
          'Can the data contain a cycle, in which two people call each other?',
        ],
        strongAnswer: [
          'Copy each person into a `Map` first, with an empty list `calls`. After this, the order of the records does not matter:\n' +
            '```\n' +
            'function chains(people) {\n' +
            '  const byId = new Map(people.map((p) => [\n' +
            '    p.id, { ...p, calls: [] },\n' +
            '  ]));\n' +
            '  const starts = [];\n' +
            '  for (const person of byId.values()) {\n' +
            '    const caller = byId.get(person.calledBy);\n' +
            '    if (caller) caller.calls.push(person);\n' +
            '    else starts.push(person);\n' +
            '  }\n' +
            '  return starts;\n' +
            '}\n' +
            '```',
          'Without the `Map`, you would search the whole list for each person. With 10,000 people, this can be 100 million steps instead of 20,000.',
          'A person with an unknown caller becomes a start of their own. Say that you chose this.',
          'Printing is a short walk, and it returns the lines instead of printing them, so that you can test it:\n' +
            '```\n' +
            'const linesOf = (people, depth = 0) =>\n' +
            '  people.flatMap(({ name, calls }) => [\n' +
            '    \'  \'.repeat(depth) + name,\n' +
            '    ...linesOf(calls, depth + 1),\n' +
            '  ]);\n' +
            '```',
          'At the end, compare the number of lines with the number of people. If there are fewer lines, the data has a cycle or two records with the same id. Compare `byId.size` with the number of people to know which.',
        ],
        commonMiss: 'Ada is called by Ben, and Ben is called by Ada. Both have a caller, so neither of them is a start. The code runs without an error, and both are missing from the printed chains.',
        resourceLabel: 'A loop or recursion: which one for a tree?',
        resourcePath: '/javascript/trivia/js-iteration-vs-recursion',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Palo Alto Networks frontend interview preparation plan',
    intro: 'Senior React jobs: days 1 to 4 first. Web jobs in Israel: 4 to 6. React with three to five years: 1, 2, 5, 7, and the trees of day 4. Tasks marked with (Premium) and all locked questions need Premium.',
    days: [
      {
        day: 'Day 1',
        focus:
          'A menu and a clock: build the app with the side menu (question 1) with our plan for 45 minutes. Then read its answer guide and "State that survives".',
        artifact: 'The app of question 1, written by you and running.',
        practice: [
          { label: 'A side menu with one clock for each page', path: '/react/coding/react-side-menu-practice-clocks' },
          { label: 'A stopwatch with laps', path: '/react/coding/react-stopwatch-with-laps' },
          { label: 'A side menu and pages that depend on the role of the user (Premium)', path: '/react/coding/react-role-aware-routes' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'A wizard and a table: build three steps that keep their answers (question 3), or the free quiz app, in which the user also goes back. In the afternoon, load a table from an API (question 5, or the free table that you can sort). Let one request fail on purpose.',
        artifact: 'A wizard in which Back loses nothing, and a table that says what went wrong.',
        practice: [
          { label: 'A table from an API that you can sort', path: '/react/coding/react-sortable-api-table' },
          { label: 'A sign-up form in three steps, with checks (Premium)', path: '/react/coding/react-multi-step-signup' },
          { label: 'A table with pages (Premium)', path: '/react/coding/react-pagination-table' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'Design with a clock: plan the filters above a large table (question 8) on paper, with our plan for the design round. Without Premium, plan the free list that loads more while you scroll.',
        artifact: 'One page with the data of a filter, two decisions and their drawbacks.',
        practice: [
          { label: 'Plan a list that loads more while you scroll', path: '/system-design/infinite-scroll-list' },
          { label: 'Search and filters above a large table, worked out (Premium)', path: '/system-design/search-and-filters-large-table' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'Code without a library: begin with the trees from a list with parents, a free task. Then print a nested list with totals (question 9), and write a priority queue (question 11).',
        artifact: 'Three short programs that also work with an empty list.',
        practice: [
          { label: 'Filter a tree and print it with an indent', path: '/javascript/coding/js-filter-tree-render-indented' },
          { label: 'Build a tree from a flat list', path: '/javascript/coding/js-build-tree-from-flat-list' },
          { label: 'Print a nested list with indents and totals (Premium)', path: '/javascript/coding/js-nested-list-indent-and-totals' },
          { label: 'A priority queue class, and two tasks that need one (Premium)', path: '/javascript/coding/js-priority-queue-class' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'Short answers aloud: take the questions on React (2, 4, 6 and 13) and those from signals to closures, and give each answer in one minute. For the app that loads slowly, name the first thing that you would measure.',
        artifact: 'A recording of your answers, and a note on the two weakest ones.',
        practice: [
          { label: 'Signals in Angular, compared with zone.js', path: '/angular/trivia/angular-signals' },
          { label: 'How to make a page load faster, in the right order', path: '/javascript/trivia/web-performance-optimize-load-time' },
          { label: 'Four tests for a component that loads data', path: '/react/trivia/react-testing-loading-component' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'A task for home: build the quiz app in two hours, in the framework of the job advert (question 7). Finish with a note of half a page about two decisions. If you have an hour left, build a page from a design.',
        artifact: 'A quiz app that somebody else can start, with a note beside it.',
        practice: [
          { label: 'A quiz app with skipped questions and a second round', path: '/react/coding/react-quiz-app' },
          { label: 'A page is given: write the CSS until it meets eight conditions', path: '/css/coding/css-style-given-page' },
          { label: 'For Angular: a form in three steps (Premium)', path: '/angular/coding/angular-multi-step-form-starter' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'Two stories and one repeat: tell both stories aloud, and answer the question about AI with a real change. Then build the menu app once more from an empty file, faster than on day 1.',
        artifact: 'Two stories of two minutes, and an app that works by minute 40.',
        practice: [{ label: 'How to tell a story about your work', path: '/guides/behavioral/stories' }],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'How many interview rounds does Palo Alto Networks have for frontend engineers?',
        answer:
          'Five steps, in both accounts that seem complete: a senior staff job (first table) and a web job in Israel. The second table mixes six people.',
      },
      {
        question: 'Is there a take-home assignment?',
        answer:
          'For web jobs in Israel, it is possible: two of six accounts have one, from 2022 and 2025. The accounts of senior staff jobs name none.',
      },
      {
        question: 'Should I prepare React or Angular?',
        answer:
          'React for a senior staff job, because three accounts name it, and no other framework is named there. In Israel, look at the advert. One web developer had questions about Angular there, and two programmers had questions about React.',
      },
      {
        question: 'Do they ask algorithm questions?',
        answer:
          'Yes, but few of them. For frontend and full-stack jobs, we know a nested list, a priority queue, and one task with recursion that nobody describes. In general software interviews, three people built trees from a list with parents.',
      },
      {
        question: 'Is the interview at CyberArk the same?',
        answer:
          'We do not know, because no question on this page comes from there. CyberArk has belonged to Palo Alto Networks since February 2026, so ask the recruiter which process you will have.',
      },
      {
        question: 'Does Palo Alto Networks hire frontend engineers at the moment?',
        answer:
          'In December 2026, a search showed adverts from 2026 for Santa Clara, San Francisco and Tel Aviv. The ones in California name React, and the two in Tel Aviv name React or Angular. Check on the careers page whether the jobs are still open.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'Build a tree from a flat list',
        description: 'The task behind the trees from a list with parents.',
        path: '/javascript/coding/js-build-tree-from-flat-list',
      },
      {
        label: 'Show 10,000 rows with twenty nodes in the DOM',
        description: 'The next question after a large table is how you render it.',
        path: '/react/coding/react-virtualized-list-recycling',
      },
      {
        label: 'A search field with suggestions from a server',
        description: 'The same work as in a dropdown with too many options: wait, ask, and drop late answers.',
        path: '/react/coding/react-autocomplete-search-starter',
      },
      {
        label: 'A page of cameras with four filters',
        description: 'Here all rows are already in the browser. Compare it with question 8, where they are not.',
        path: '/react/coding/react-dashboard-with-filters',
      },
      {
        label: 'What TypeScript adds, and when to use an interface or a type',
        description: 'Read it before you give types to your props.',
        path: '/javascript/trivia/js-typescript-interface-vs-type',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We read public accounts from 2018 to 2026, those in Hebrew in our own translation. The tables and the questions show the year of each account.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Palo Alto Networks practice set',
    copy:
      'Premium opens every locked question with its answer guide. It also opens their Premium tasks, such as the priority queue.',
    buttonLabel: 'Unlock the full Palo Alto Networks practice set',
    src: 'company_preview_palo_alto_networks',
  },
  about: [
    'Palo Alto Networks frontend interview preparation',
    'Palo Alto Networks UI engineer interview rounds',
    'React and Angular questions in a Palo Alto Networks interview',
    'Frontend system design interview at Palo Alto Networks',
  ],
  indexAnchorLabel: 'Palo Alto Networks frontend interview questions',
};
