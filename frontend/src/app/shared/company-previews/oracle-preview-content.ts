import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Oracle frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and the prompts
 * here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give. The research record is
 * docs/references/company-questions/oracle.md. Open sections (decoders, FAQ, free practice, plan focus up to its colon) name a locked row
 * by its topic only and never link its Premium task. Nothing here is a leaked, confirmed or official Oracle question.
 *
 * Each fact is told once. What the frontend interviews are made of and what to do tonight: hero. How many reports name a frontend job and
 * how much we could read: hero caveat. What nobody reports: sourceBoundary. Which title gets which interview, and the three questions for
 * the recruiter: first decoder. The eight topics are those with four or more reports (second decoder; count again when a row changes).
 * Number of steps, algorithms, JET, AI and length of the process: FAQ. The page takes the three lines on Oracle's own pages
 * from search extracts, so there is no official table. There are no roleLenses, because the first decoder does their work.
 * Tasks, names, data and measurements in the guides are ours (pool, harbour and radio for two or three guides each, and a place of its own for the others); every block was run. The SQL is for
 * Oracle Database, but it was run in PostgreSQL.
 */
export const ORACLE_PREVIEW_TITLE = 'Oracle Frontend Interview Questions: {#questions} Reported + Guide';
export const ORACLE_PREVIEW_H1 = 'Oracle Frontend Interview Questions';
export const ORACLE_PREVIEW_DESCRIPTION =
  'Oracle frontend interview guide: short questions on JavaScript and React, a small live build, and {#questions} reported questions with answers and a 7-day plan.';
export const ORACLE_PREVIEW_CANONICAL_PATH = '/companies/oracle/preview';
export const ORACLE_PREVIEW_TRUST_NOTE =
  'People who had an interview at Oracle reported these questions. The wording is ours, and so are the answer guides. This page has no connection with Oracle, and the company has not confirmed anything on it.';

export const ORACLE_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'oracle',
  label: 'Oracle',
  title: ORACLE_PREVIEW_TITLE,
  h1: ORACLE_PREVIEW_H1,
  description: ORACLE_PREVIEW_DESCRIPTION,
  canonicalPath: ORACLE_PREVIEW_CANONICAL_PATH,
  trustNote: ORACLE_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Oracle frontend prep guide',
    subtitle: 'If your job title says frontend or UI, expect short questions on JavaScript and React, a small build while somebody watches, and algorithms. Our newest three frontend reports (2024 and 2025) all have an algorithm task, and two also have questions about the API behind the page. Tonight, build the form of question 1, write a debounce, and say in one minute whether you would take React or Angular. You can practise all three for free.',
    caveat: 'Thirteen of the {#reports} reports are for a frontend or UI job. We could read four of these in full: "the newest three" from 2024 and 2025, and one from 2022. Of the other nine, we saw only search extracts, so a detail can be missing. No frontend report is from 2026.',
    chips: [
      '{#questions} reported questions',
      '{#reports} public reports, 2021–2026 (13 frontend)',
      'Full practice set requires Premium',
    ],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'Day 1: the build. Build the free practice tasks of questions 1 and 4, the form and the accordion. For the accordion, keep our order for 45 minutes beside you.',
      'Day 2: the basics, and one algorithm. Write the promise of question 2 and a debounce without help, and answer our quiz aloud. Then take 45 minutes for questions 16 and 17: the pair, and the new node in a linked list.',
      'Day 3: the back end and you. For your form and for a long list, say one sentence about the server. Then tell your two stories, give your reason for Oracle, and write your three questions to the recruiter.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked January 2027',
    title: 'Who these people are, and what is missing',
    paragraphs: [
      'Thirteen people had an interview for a frontend or UI job, 24 for a full-stack or general job, and seven came from a university. Most of the places that they name are in India.',
      'Nobody reported a question on TypeScript, although three adverts on job boards (December 2026) ask for it. Accessibility and browser tests are missing too.',
      'We left out questions on Java, Python, SQL and servers, and algorithms from general interviews that have nothing to do with a screen.',
    ],
  },
  roundSpotlights: [
    {
      id: 'which-interview-will-you-get',
      kicker: 'Round decoder',
      title: 'Which interview will you get?',
      lede: ['Some of these lines rest on one or two people, so check yours with your recruiter.'],
      facts: [
        {
          label: 'Frontend or UI engineer',
          value: 'A first call or an online test, and then two to four interviews. Begin with questions 1 to 10, and add 16 and 17 for the algorithm task.',
        },
        {
          label: 'Staff engineer',
          value: 'One report, from 2022: two talks of an hour, a take-home with many small commits, 45 minutes to extend it, and a meeting with the team.',
        },
        {
          label: 'Full-stack engineer',
          value: 'Algorithms and the back end, and then one or two interviews with JavaScript and React. In 2022, one of them began with a broken page to debug.',
        },
        {
          label: 'Oracle Health',
          value: 'This part of Oracle makes software for hospitals. Expect about five general interviews. In 2023, the first one was a web page in React.',
        },
        { label: 'Graduate or intern', value: 'Often a test on HackerRank, and then one to four talks on computer science and projects.' },
        {
          label: 'Three questions for the recruiter',
          value: '"In which editor do I write code, and in which language? Is there an algorithm task? Who interviews me: frontend or back-end engineers?"',
        },
      ],
      practiceLink: { label: 'A small build before any of these interviews: the registration form (free)', path: '/react/coding/react-signup-form-validation' },
      processLink: { label: 'See the steps of the frontend and UI jobs', fragment: 'oracle-interview-process-1-stage-first-technical-call' },
    },
    {
      id: 'eight-basics',
      kicker: 'Round decoder',
      title: 'The eight basics, and a quiz',
      lede: [
        'The quiz is ours. In brackets, you see how many people reported the topic, and how many of them wanted a frontend or UI job.',
      ],
      facts: [
        {
          label: 'Promises (8 reports, 3 frontend)',
          value: 'You save five notes, and "Saved" appears too early. Why?\n```\n' +
            'notes.forEach(async (note) => {\n' +
            '  await save(note);\n' +
            '});\n' +
            'show(\'Saved\');\n```\n' +
            '`forEach` does not wait for a promise. Use `map` with `(note) => save(note)`, and `await Promise.all(…)` around it.',
        },
        {
          label: 'The event loop (7 reports, 4 frontend)',
          value: 'Can the function in `setTimeout(fn, 100)` start after 600 milliseconds? Yes. The timer only puts it into the queue, and it has to wait there until the running code has finished.',
        },
        {
          label: 'React hooks (7 reports, 3 frontend)',
          value: 'Why can you not call a hook inside an `if`? React only counts the calls, so the first `useState` gets the first stored value. If one call is missing, the next ones get the wrong values. React often stops with "Rendered fewer hooks than expected", but you can also see another error, or none. The only exception is `use`.',
        },
        {
          label: 'A faster app (7 reports, 3 frontend)',
          value: 'The page opens fast, but each letter in a field appears late. Does lazy loading help? No, it only makes the start lighter. Here, each key causes too much work, so record it in the React Profiler.',
        },
        {
          label: 'Why React (5 reports, 1 frontend)',
          value: 'Why does a list need a `key`? React uses it to find the same item again after a change. If the key is the index and somebody sorts the list, a half-written comment ends up beside the wrong item.',
        },
        {
          label: 'From the URL to the page (5 reports, 0 frontend)',
          value: 'You publish a new version, but a user still sees the old one. Why? The browser has kept the old files. Give each file a name with a hash, and let the browser ask for the HTML each time.',
        },
        {
          label: 'Closures (4 reports, 2 frontend)',
          value: 'A click runs this code in a React component. Then the count goes up from 2 to 5. What does it show after three seconds?\n```\n' +
            'setTimeout(() => alert(count), 3000);\n```\n' +
            'It shows 2, because the function belongs to the render in which it was made. A ref gives you the newest value.',
        },
        {
          label: 'React or Angular (4 reports, 2 frontend)',
          value: 'One minute, for example: "React is a library for the screen. Angular is a whole framework, with a router and forms. I would take Angular for many similar forms and several teams. I would take React for a part inside an existing page. But first I would ask what the team uses today."',
        },
      ],
      practiceLink: { label: 'Practise: write a debounce function (free)', path: '/javascript/coding/js-debounce' },
      processLink: { label: 'See the first call in the reported process', fragment: 'oracle-interview-process-1-stage-first-technical-call' },
    },
    {
      id: 'the-live-build',
      kicker: 'Round decoder',
      title: 'A plan for 45 minutes of live coding',
      lede: ['A general order for a small build. The guides of question 1 and of the styling task have their own times.'],
      facts: [
        { label: 'Minutes 1 to 5: ask and repeat', value: 'Say the task in your own words. Ask for one example, and whether you may look things up.' },
        {
          label: 'Minutes 6 to 10: data first',
          value: 'Write down what can change, as one object. Everything that follows from it is calculated and not stored.',
        },
        {
          label: 'Minutes 11 to 20: the smallest version',
          value: 'Make one thing work from the start to the end, such as one field with its message, or one row from the API.',
        },
        { label: 'Minutes 21 to 35: the rest', value: 'Add one thing at a time, and run the page after each.' },
        { label: 'Minutes 36 to 40: break it yourself', value: 'Try an empty field, a double click, a slow answer and a very long word.' },
        { label: 'Minutes 41 to 45: say what is missing', value: '"With one more hour, I would add the arrow keys and a test for the rules."' },
        { label: 'The editor', value: 'The reports name HackerRank most often. Try its free practice page once.' },
      ],
      practiceLink: { label: 'Practise: accordions in plain JavaScript (free)', path: '/react/coding/react-vanilla-accordion' },
      processLink: { label: 'See the live build in the reported process', fragment: 'oracle-interview-process-1-stage-live-build' },
    },
    {
      id: 'an-interviewer-from-the-back-end',
      kicker: 'Round decoder',
      title: 'When the interviewer works on the back end',
      lede: [
        'For a frontend job in 2024, two of the five interviewers came from the back end, and the team wanted somebody who knows it too. Add one sentence about the server to each thing that you build.',
      ],
      facts: [
        {
          label: 'You say: "The form checks each field"',
          value: 'Add: "The server checks them again and answers 400 with the name of the field, because anybody can send a request without my page."',
        },
        {
          label: 'You say: "The list loads 20 rows"',
          value: 'Add: "The server sends them in a fixed order, and continues after my last row. So no row appears twice, and an index keeps this fast."',
        },
        {
          label: 'You say: "The user is logged in"',
          value: 'Add: "The cookie is `HttpOnly`, and the server checks the rights for each request. Hiding a button protects nothing."',
        },
      ],
      practiceLink: { label: 'Practise: what a REST API is, and how to design its addresses (free)', path: '/javascript/trivia/http-rest-api' },
      processLink: { label: 'See the technical interviews in the reported process', fragment: 'oracle-interview-process-1-stage-technical-interviews' },
    },
    {
      id: 'questions-about-your-work',
      kicker: 'Round decoder',
      title: 'Two stories, and your reason for Oracle',
      lede: [
        'For a back-end job in 2026, the interviewer wanted answers in the STAR order: situation, task, action, result.',
      ],
      facts: [
        {
          label: 'Story 1: a conflict',
          value: 'Take one about the work, such as a date or a design. It also fits the question on a disagreement with a manager.',
        },
        { label: 'Story 2: a serious bug', value: 'Take one that your users noticed. It also fits the question on your hardest work.' },
        {
          label: 'Why Oracle (we made this answer up)',
          value: '"At my last company, I built the screens for a team that plans train repairs. They worked in one table all day, so each click that we removed helped them. Accountants use Oracle Fusion in the same way, and this is why your team interests me."',
        },
      ],
      drill: {
        note: 'Three of the eight reported questions, in our words. The other five are at the end of the question list, each with a tip.',
        questions: [
          { id: 'conflict-in-the-team', text: 'Tell us about a conflict in your team. What did you do?', source: 'UI engineer, 2025, and three others' },
          { id: 'a-serious-bug', text: 'Tell us about a serious bug that you prevented or solved.', source: 'UI engineer, 2025, and two others' },
          { id: 'why-oracle', text: 'Why Oracle?', source: 'Oracle Health, 2024, and three others', kind: 'view' },
        ],
        checks: ['The answer takes two minutes or less.', 'I say which part was mine.'],
        viewChecks: ['I can say it in one minute.', 'I name one product and the people who use it.'],
      },
      practiceLink: { label: 'How to tell a story about your work (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the talk with somebody from another team', fragment: 'oracle-interview-process-2-stage-bar-raiser-bartender-round' },
    },
  ],
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro: 'The first question and each locked one has a guide. We made up the situations, and we ran the code.',
    itemListName: 'Oracle frontend interview answer guides',
    items: [
      {
        id: 'rules-first-then-the-form',
        title: 'How to build a React form with validation',
        statement: 'A swimming pool offers courses for children. Its form asks for the child\'s name, and how many metres the child can swim. Each wrong field shows a message, and a double click must not book the child twice.',
        whatThisMeasures: 'Rules in one place, and a plan for answers that go wrong.',
        clarifyFirst: [
          'When should a message appear: while I type, when I leave the field, or after the click?',
          'May I use the browser\'s own checks, such as `required`?',
          'What does the server answer when it refuses a field?',
        ],
        strongAnswer: [
          'Minutes 1 to 5: the two rules, and one field that can show its message.\n```\n' +
            'const check = ({ name, metres }) => ({\n' +
            '  ...(!name && { name: \'Enter the child\\\'s name.\' }),\n' +
            '  ...(!/^\\d{1,4}$/.test(metres)\n' +
            '    && { metres: \'Enter a whole number, or 0.\' }),\n' +
            '});\n\n' +
            'const Field = ({ name, label, error }) => (\n' +
            '  <p>\n' +
            '    <label htmlFor={name}>{label}</label>\n' +
            '    <input\n' +
            '      id={name}\n' +
            '      name={name}\n' +
            '      aria-invalid={Boolean(error)}\n' +
            '      aria-describedby={`${name}-error`}\n' +
            '    />\n' +
            '    <span id={`${name}-error`}>{error}</span>\n' +
            '  </p>\n' +
            ');\n\n```',
          'Minutes 6 to 25: the form. Build it up to `check` first and look at the messages. Then add `send` and the answers of the server: `{ errors: { name: \'…\' } }`, or nothing.\n```\n' +
            'const NOTES = {\n' +
            '  sending: \'Sending…\',\n' +
            '  sent: \'Thank you!\',\n' +
            '  lost: \'No answer. Please click Send again.\',\n' +
            '};\n\n' +
            'function CourseForm({ send }) {\n' +
            '  const [errors, setErrors] = useState({});\n' +
            '  const [state, setState] = useState(\'ready\');\n' +
            '  const id = useRef(null);\n\n' +
            '  async function submit(event) {\n' +
            '    event.preventDefault();\n' +
            '    if (state === \'sending\') return;\n' +
            '    const form = event.currentTarget;\n' +
            '    const data = {\n' +
            '      name: form.elements.name.value.trim(),\n' +
            '      metres: form.elements.metres.value.trim(),\n' +
            '    };\n' +
            '    function show(found = {}) {\n' +
            '      const [first] = Object.keys(found);\n' +
            '      setErrors(found);\n' +
            '      form.elements[first]?.focus();\n' +
            '      return Boolean(first);\n' +
            '    }\n' +
            '    if (show(check(data))) return setState(\'ready\');\n' +
            '    setState(\'sending\');\n' +
            '    id.current ??= crypto.randomUUID();\n' +
            '    try {\n' +
            '      const answer = await send({ ...data, id: id.current });\n' +
            '      id.current = null;\n' +
            '      if (show(answer?.errors)) return setState(\'ready\');\n' +
            '      form.reset();\n' +
            '      setState(\'sent\');\n' +
            '    } catch {\n' +
            '      setState(\'lost\');\n' +
            '    }\n' +
            '  }\n\n' +
            '  return (\n' +
            '    <form onSubmit={submit} noValidate>\n' +
            '      <Field name="name" label="Name" error={errors.name} />\n' +
            '      <Field name="metres" label="Metres" error={errors.metres} />\n' +
            '      <button>Send</button>\n' +
            '      <p role="status">{errors.form ?? NOTES[state]}</p>\n' +
            '    </form>\n' +
            '  );\n' +
            '}\n\n```',
          'The browser keeps the text, because nothing else needs it. For controlled fields, move it into the state. A problem without a field of its own, such as a full course, comes as `errors.form` and appears in the last line.',
          'Explain the `id`: "If the answer gets lost, the child may be booked. My next click sends the same `id`, and the server keeps one booking for each `id`. If the name was corrected in between, the new text replaces the old one. After an answer, I take a new `id`, for the next child."',
          'Say what is missing: "`send` needs a time limit. And the fields should be `readOnly` while it runs, or a late change is lost."',
          'Minutes 26 to 30: test empty fields, spaces, 7.5, a double click, a name that the server refuses, and a lost answer.',
        ],
        commonMiss: 'The field is empty, and the pool books a beginners\' course for a child who can swim. The code checked only `Number(value) >= 0`, and `Number(\'\')` is 0.',
        resourceLabel: 'When React controls an input, and when it does not (free)',
        resourcePath: '/react/trivia/react-controlled-vs-uncontrolled',
      },
      {
        id: 'from-the-button-to-its-text',
        title: 'How to build an accordion in plain JavaScript',
        statement: 'A night train has a page with questions and answers for its passengers. The script must also serve a second accordion on the page.',
        whatThisMeasures: 'The way from the clicked element to the right one, without a library.',
        clarifyFirst: [
          'May two answers be open at the same time?',
          'Can questions be added after the page has loaded?',
          'May I use `details` and `summary`?',
        ],
        strongAnswer: [
          'Write the HTML first. The question is a real button inside a heading, so the keyboard works at once:\n```\n' +
            '<section class="accordion">\n' +
            '  <h3>\n' +
            '    <button type="button" aria-expanded="false">\n' +
            '      May I bring my bike?\n' +
            '    </button>\n' +
            '  </h3>\n' +
            '  <p hidden>Yes, for 9 euros.</p>\n' +
            '</section>\n```',
          'One listener on the document also serves questions that arrive later. The answer is the element after the heading:\n```\n' +
            'function setOpen(button, open) {\n' +
            '  button.setAttribute(\'aria-expanded\', open);\n' +
            '  const heading = button.closest(\'h3\');\n' +
            '  heading.nextElementSibling.hidden = !open;\n' +
            '}\n\n' +
            'const isOpen = (button) =>\n' +
            '  button.getAttribute(\'aria-expanded\') === \'true\';\n\n' +
            'document.addEventListener(\'click\', (event) => {\n' +
            '  const button = event.target.closest(\n' +
            '    \'.accordion h3 button\',\n' +
            '  );\n' +
            '  if (button) setOpen(button, !isOpen(button));\n' +
            '});\n```',
          'Explain `closest`. If the button holds a small icon, `event.target` is the icon, and `closest` finds the button.',
          'If only one answer may be open, replace the last line. Read the new state first, or a click on an open question opens it again:\n```\n' +
            '  if (!button) return;\n' +
            '  const open = !isOpen(button);\n' +
            '  button.closest(\'.accordion\')\n' +
            '    .querySelectorAll(\'h3 button\')\n' +
            '    .forEach((other) => setOpen(other, false));\n' +
            '  setOpen(button, open);\n```',
          'Say aloud: "The attribute `aria-expanded` is my state. The screen reader and my script read the same value."',
          'Name the short way too: `details` elements with the same `name` close each other without a script.',
          'For a full version, add the arrow keys, and `aria-controls` with an id for each answer. Our free task has both.',
        ],
        commonMiss: 'All answers are visible from the start, although the HTML says `hidden`. Your own CSS has `p { display: flex }`, and this wins over `hidden`. So add a rule for `[hidden]` with `display: none !important`.',
        resourceLabel: 'What ARIA roles are, and when you need them (free)',
        resourcePath: '/html/trivia/html-aria-roles',
      },
      {
        id: 'read-the-stairs',
        title: 'Why does this React app load so slowly?',
        statement: 'A harbour office has a React app with today\'s arrivals. On a slow phone, the list appears after seven seconds.',
        whatThisMeasures: 'Finding the cause before the fix.',
        clarifyFirst: ['Is the first visit slow, or also each click later?', 'May I change the API too?'],
        strongAnswer: [
          'Measure the production build with an empty cache. Slow down the network and the processor in DevTools, as on a slow phone.',
          'Open the Network panel, and look for a waterfall: requests that start only when the one before has ended. Our app had four of them:\n```\n' +
            'app.js, 934 KB   |=============|\n' +
            '/api/me                        |==|\n' +
            '/api/harbour                      |==|\n' +
            '/api/arrivals                        |==|\n```',
          'Start the three requests together, and outside the component, so they do not wait for a render. The server can read the harbour from the login:\n```\n' +
            'const all = Promise.all([\n' +
            '  load(\'/api/me\'),\n' +
            '  load(\'/api/harbour\'),\n' +
            '  load(\'/api/arrivals\'),\n' +
            ']);\n\n' +
            'function Arrivals() {\n' +
            '  const [me, harbour, list] = use(all);\n' +
            '  // …\n' +
            '}\n```\n' +
            'A `Suspense` around `Arrivals` shows "Loading…" until the three are there. If one fails, you lose all three. Give each optional part its own `catch` and its own error message.',
          'The Coverage tab shows code that the first screen does not use. Here, more than half of the script is a yearly report. Load it on demand (lazy loading):\n```\n' +
            'const Report = lazy(() => import(\'./Report.jsx\'));\n\n' +
            'function ReportBox({ open }) {\n' +
            '  return open && (\n' +
            '    <Suspense fallback={<p>Loading the report…</p>}>\n' +
            '      <Report />\n' +
            '    </Suspense>\n' +
            '  );\n' +
            '}\n```\n' +
            'Add an error boundary in case the file does not arrive.',
          'Measure after each step, and say the numbers. These are ours, the median of five loads in Chromium:\n```\n' +
            '7.1 s   as it was\n' +
            '6.1 s   three requests at the same time\n' +
            '3.8 s   the report in a file of its own\n' +
            '3.3 s   the data starts with the HTML\n```\n' +
            'In the last step, a `link` with `rel="preload"`, `as="fetch"` and `crossorigin` starts each request before the script has arrived. This needs a login in a cookie.',
          'If they only want a list, add smaller images, compression, cache headers and HTML from the server. Name LCP for the first screen and INP for clicks.',
        ],
        commonMiss: '`memo` and `useMemo` everywhere, and the list still needs seven seconds. They save work in later renders, but this user waits for the first one.',
        resourceLabel: 'How to work with the Performance panel (free)',
        resourcePath: '/javascript/trivia/js-performance-profiling-workflow',
      },
      {
        id: 'first-the-job-then-the-name',
        title: 'React or Angular: how to choose for a team',
        statement: 'A town hall has forty paper forms, and wants to put them online. Two of the developers know React, and three know Angular. Which one do you take?',
        whatThisMeasures: 'A choice that follows from the job and the team.',
        clarifyFirst: ['Is there an older app, and what is it written in?', 'Who will look after the code in five years?'],
        strongAnswer: [
          'Begin with the differences that change your daily work:\n```\n' +
            '               React             Angular\n' +
            'language       JS or TypeScript  TypeScript\n' +
            'router, forms  you choose them   they come with it\n' +
            'markup         JSX               templates\n' +
            'new value      setCount(3)       count.set(3)\n' +
            'shared things  context, a store  injected services\n```',
          'After a change, React calls your function again, and its children too, unless `memo` skips them. Then it compares the results. Angular compares only the values that the template names. Since version 22 (2026), it also skips a child when its inputs and signals did not change and no event happened inside it. Before, this needed `OnPush`.',
          'Decide for the town hall: Angular. The framework gives forty similar forms one way of doing things, and three of the five developers know it already.',
          'Say what would change your mind: "For one small part inside an existing React page, I would take React."',
        ],
        commonMiss: '"Data goes one way in React and two ways in Angular." This is wrong. In Angular, `[street]` passes a value down, and `(saved)` reports an event up. `[(street)]` is only a short form of such a pair.',
        resourceLabel: 'React interview preparation path (free guide)',
        resourcePath: '/guides/framework-prep/react-prep-path',
      },
      {
        id: 'four-follow-ups-to-a-debounce',
        title: 'Write a debounce, and answer five follow-ups',
        statement: 'A paint shop shows a room in the colour that you choose with a slider. The picture is slow to draw, so it should change only after the slider has rested for 300 milliseconds.',
        whatThisMeasures: 'Can you explain your own short function, and change it while somebody asks?',
        clarifyFirst: [
          'Should the picture also change while the slider keeps moving?',
          'May the last call be lost when the user leaves the page?',
        ],
        strongAnswer: [
          'Write the usual version first. Each call stops the previous call\'s timer:\n```\n' +
            'function debounce(fn, wait) {\n' +
            '  let timer;\n' +
            '  return function (...args) {\n' +
            '    clearTimeout(timer);\n' +
            '    timer = setTimeout(\n' +
            '      () => fn.apply(this, args), wait,\n' +
            '    );\n' +
            '  };\n' +
            '}\n```',
          '"What if the user never stops, or leaves the page?" Add a maximum wait. `cancel` throws the last call away, and `flush` runs it at once:\n```\n' +
            'function debounce(fn, wait, maxWait = Infinity) {\n' +
            '  let timer;\n' +
            '  let first;\n' +
            '  let run;\n' +
            '  function later(...args) {\n' +
            '    first ??= Date.now();\n' +
            '    const rest = first + maxWait - Date.now();\n' +
            '    run = () => {\n' +
            '      later.cancel();\n' +
            '      fn.apply(this, args);\n' +
            '    };\n' +
            '    clearTimeout(timer);\n' +
            '    timer = setTimeout(\n' +
            '      run, Math.max(0, Math.min(wait, rest)),\n' +
            '    );\n' +
            '  }\n' +
            '  later.cancel = () => {\n' +
            '    clearTimeout(timer);\n' +
            '    first = undefined;\n' +
            '    run = undefined;\n' +
            '  };\n' +
            '  later.flush = () => run?.();\n' +
            '  return later;\n' +
            '}\n```',
          '"Now use it in React." Make the debounced function once, and let a ref hold the newest `fn`:\n```\n' +
            'function useDebounced(fn, wait) {\n' +
            '  const newest = useRef(fn);\n' +
            '  const [later] = useState(() => debounce(\n' +
            '    (...args) => newest.current(...args), wait,\n' +
            '  ));\n' +
            '  useEffect(() => { newest.current = fn; });\n' +
            '  useEffect(() => () => later.cancel(), [later]);\n' +
            '  return later;\n' +
            '}\n```',
          '"How is this different from throttle?" Debounce waits for silence. Throttle runs at most once in each period, also during the movement.',
          '"How do you test it without waiting?" Use the test runner\'s fake timers, here in Node.js:\n```\n' +
            'import { mock } from \'node:test\';\n' +
            'import assert from \'node:assert/strict\';\n\n' +
            'mock.timers.enable({ apis: [\'setTimeout\', \'Date\'] });\n' +
            'const seen = [];\n' +
            'const draw = debounce((x) => seen.push(x), 300);\n' +
            'draw(10);\n' +
            'draw(20);\n' +
            'mock.timers.tick(299);\n' +
            'assert.deepEqual(seen, []);\n' +
            'mock.timers.tick(1);\n' +
            'assert.deepEqual(seen, [20]);\n```',
          '"Why is my event empty?" After the pause, `event.currentTarget` is `null`. Read the value at once, and pass only this.',
        ],
        commonMiss: 'Every movement draws the picture, only later. Somebody called `debounce(draw, 300)` inside the event handler, or in the body of a React component. Each call makes a new function with its own timer.',
        resourceLabel: 'Debounce or throttle for a search field (free)',
        resourcePath: '/javascript/trivia/debounce-vs-throttle-search-input',
      },
      {
        id: 'a-short-address-on-the-radio',
        title: 'How to design a link shortener (URL shortener)',
        statement: 'A radio station reads short web addresses aloud, and listeners type them in. Design the page where the editors make such an address, and everything behind it.',
        whatThisMeasures: 'One click, followed from the screen to the database and back.',
        clarifyFirst: ['How many addresses a day, and how many listeners for each one?', 'May an editor change the target later?'],
        strongAnswer: [
          'Write down the two requests first:\n```\n' +
            'POST /links       { "target": "https://…" }\n' +
            '201               { "code": "lemon-tiger-boat" }\n\n' +
            'GET /lemon-tiger-boat\n' +
            '302               Location: https://…\n' +
            '404               for an unknown code\n```\n' +
            'Only logged-in editors may send the first one.',
          'The screen: one field and one button. Check the address here and on the server. Then show the short address with a button to copy it.',
          'The function draws random parts from a list:\n```\n' +
            'function newCode(parts, count, glue = \'\') {\n' +
            '  const picks = crypto.getRandomValues(\n' +
            '    new Uint16Array(count),\n' +
            '  );\n' +
            '  return Array.from(\n' +
            '    picks, (n) => parts[n % parts.length],\n' +
            '  ).join(glue);\n' +
            '}\n\n' +
            'const chars = \'23456789abcdefghjkmnopqrstuvwxyz\';\n' +
            'newCode(chars, 6);       // \'k7mwp3\'\n' +
            'newCode(words, 3, \'-\');  // \'lemon-tiger-boat\'\n```\n' +
            'Six characters are the usual answer. But on the radio, b, d and p sound alike, so take three of 1,024 words. Both ways give about a billion codes. Accept "Lemon Tiger Boat" too.',
          'The code is the primary key of the table. An insert fails if it exists, and the server draws another one.',
          '"Why do you not count 1, 2, 3?" That has no clashes, but everybody can guess the next address.',
          'Explain the 302. A browser may keep a 301 for a long time, and then a changed target never reaches the listener.',
          'Send it with `Cache-Control: no-store`, so your server counts each visit. Keep the links in memory, so most visits need no database. For more visits, let a CDN keep the 302 for a minute, and count in its logs.',
        ],
        commonMiss: 'The editor types `example.com`, and the page breaks: `new URL` throws, because `https://` is missing. It also accepts `javascript:alert(1)`, so allow only `http:` and `https:`.',
        resourceLabel: 'What each HTTP status tells the page (free)',
        resourcePath: '/javascript/trivia/http-status-codes',
      },
      {
        id: 'one-object-for-the-whole-page',
        title: 'How to write a singleton in JavaScript',
        statement: 'The page of a radio station lists forty episodes, each with a Play button. Only one may be heard at a time, so all buttons must share one player.',
        whatThisMeasures: 'What a module already does for you, and what "only one" costs.',
        clarifyFirst: ['Shall I use modules, or write it in one file?', 'Does this code also run on a server?'],
        strongAnswer: [
          'With modules, you are nearly done. A file\'s code runs once, and every import gets the same `player`:\n```\n' +
            '// player.js\n' +
            'let player;\n\n' +
            'export function getPlayer() {\n' +
            '  player ??= new Audio();\n' +
            '  return player;\n' +
            '}\n```\n' +
            'This breaks when the code is loaded twice, for example from a package that is installed twice. In one file, hide `player` in a closure.',
          'If they want a class, keep the object in a private static field. A second `new Player()` then throws an error:\n```\n' +
            'class Player {\n' +
            '  static #only;\n\n' +
            '  constructor() {\n' +
            '    if (Player.#only) {\n' +
            '      throw new Error(\'Use Player.get()\');\n' +
            '    }\n' +
            '    this.audio = new Audio();\n' +
            '    Player.#only = this;\n' +
            '  }\n\n' +
            '  static get() {\n' +
            '    return Player.#only ?? new Player();\n' +
            '  }\n' +
            '}\n```\n' +
            'If `new Player()` should return the first one, write `return Player.#only` instead.',
          'The hard question: "What if it takes time to create the object?" Two callers can come before it is ready. So keep the promise instead of the result:\n```\n' +
            'let opening;\n\n' +
            'function openArchive() {\n' +
            '  opening ??= loadArchive().catch((error) => {\n' +
            '    opening = undefined;\n' +
            '    throw error;\n' +
            '  });\n' +
            '  return opening;\n' +
            '}\n```\n' +
            'After an error, the next caller may try again. Without a time limit in `loadArchive`, one lost answer stops everybody.',
          'Name the cost: "Everybody can change this object, so a test can fail because of the test before it."',
        ],
        commonMiss: 'A visitor sees a stranger\'s name. The module ran on a server and kept the user in it, and one process there serves all visitors.',
        resourceLabel: 'Closures, with the bugs they cause (free)',
        resourcePath: '/javascript/trivia/js-closures',
      },
      {
        id: 'do-you-need-page-40',
        title: 'Pagination: page number or last row?',
        statement: 'A harbour\'s list has a million arrivals, with the newest first. Design the request for the next 20 rows, and the query behind it.',
        whatThisMeasures: 'Changing your design when the screen does not need what you planned.',
        clarifyFirst: [
          'Does anybody have to jump to page 40, or only to go on and back?',
          'Must the screen say how many pages there are?',
        ],
        strongAnswer: [
          'If people jump, take page numbers. But with the newest first, each new ship moves all rows down by one. Then page 2 begins with a row from page 1.',
          'If people only go on, the page sends back the last row that it has. Nothing moves. This is the query for Oracle Database, and the first page has no `WHERE`:\n```\n' +
            'GET /arrivals?after=2026-05-12T09:30:00Z,81204\n\n' +
            'SELECT id, arrived_at, ship\n' +
            'FROM arrivals\n' +
            'WHERE arrived_at <= :t\n' +
            '  AND (arrived_at < :t OR id < :id)\n' +
            'ORDER BY arrived_at DESC, id DESC\n' +
            'FETCH FIRST 21 ROWS ONLY;\n\n' +
            'CREATE INDEX arrivals_by_time\n' +
            'ON arrivals (arrived_at, id);\n```\n' +
            'PostgreSQL and MySQL have a shorter form, `(arrived_at, id) < (:t, :id)`.',
          'Two ships can arrive in the same minute, so the `id` decides. Row 21 only tells you that there is a next page.',
          'Make the time `NOT NULL`. Empty times come first here, and after such a row, the next page is empty.',
          'It is also faster. Around row 500,000, our PostgreSQL needed less than a millisecond, and over 40 with the page number.',
          '"And how do you go back?" The page remembers the starting points that it has used:\n```\n' +
            'const [starts, setStarts] = useState([null]);\n' +
            'const start = starts.at(-1);\n\n' +
            'const next = (lastRow) =>\n' +
            '  setStarts([...starts, lastRow]);\n' +
            'const back = () =>\n' +
            '  setStarts(starts.slice(0, -1));\n```\n' +
            'With one entry, switch the back button off. Put `starts` into the address, so a reload keeps the way back.',
          'If the interviewer says that the number is not shown, say: "Then I do not need it. I send the last row."',
        ],
        commonMiss: 'One ship never appears. The query compared only `arrived_at`, and the page ended between two ships of the same minute.',
        resourceLabel: 'What a REST API is, and how to design its addresses (free)',
        resourcePath: '/javascript/trivia/http-rest-api',
      },
      {
        id: 'what-renders-after-this-click',
        title: 'When does a React component render again?',
        statement: 'This is the page of a climbing hall. Somebody clicks the button. Which of the three components does React call again?\n```\n' +
          'const Walls = memo(function Walls({ names }) {\n' +
          '  return <p>{names.join(\', \')}</p>;\n' +
          '});\n' +
          'const Address = () => <p>12 Mill Lane</p>;\n\n' +
          'function Page() {\n' +
          '  const [open, setOpen] = useState(false);\n' +
          '  return (\n' +
          '    <>\n' +
          '      <button onClick={() => setOpen(!open)}>\n' +
          '        Hours\n' +
          '      </button>\n' +
          '      {open && <p>9 to 17</p>}\n' +
          '      <Walls names={[\'easy\', \'steep\']} />\n' +
          '      <Address />\n' +
          '    </>\n' +
          '  );\n' +
          '}\n```',
        whatThisMeasures: 'Can you predict what React does, beyond the names of its hooks?',
        clarifyFirst: ['Do you mean the function call, or a change on the page?', 'Does this project use the React Compiler?'],
        strongAnswer: [
          'Without the compiler, React calls all three. `Page` renders because its state changed, and `Address` because its parent did.',
          '`Walls` has `memo`, but this does not help here. The brackets make a new array in each render, so `memo` sees a changed prop.',
          'The quick fix is one array that stays the same. Write it above the component:\n```\n' +
            'const NAMES = [\'easy\', \'steep\'];\n' +
            '// in Page: <Walls names={NAMES} />\n```',
          'The better fix moves the state down. Put the button, `open` and the hours into a component `Hours`. With `<Hours />` in `Page`, the click renders none of the other three.',
          'With the React Compiler, only `Page` renders, because the compiler keeps what did not change.',
          'Name the last reason too: a component renders again when a context that it reads gets a new value. `memo` does not stop this.',
          'Say what a render is: "React calls my function and compares the result. If nothing differs, the page does not change."',
        ],
        commonMiss: '`memo` around every component. It compares all props in each render, and one new object or arrow function in the props makes it useless.',
        resourceLabel: 'useMemo and useCallback, and when they make it slower (free)',
        resourcePath: '/react/trivia/react-usememo-vs-usecallback',
      },
      {
        id: 'a-table-of-runs',
        title: 'Longest common substring with one small table',
        statement: 'The words `plum` and `lump` share the substring `lum`. Write a function that finds the longest one for any two strings.',
        whatThisMeasures: 'Turning a slow idea into a table, and explaining one cell of it.',
        clarifyFirst: [
          'Are capital and small letters different?',
          'If two substrings have the same length, which one do you want?',
        ],
        strongAnswer: [
          'Say the slow way first: compare each start in one string with each start in the other. This repeats work. If two characters are equal, the run is one longer than the run before them. Write the lengths into a table:\n```\n' +
            '     l  u  m  p\n' +
            'p    0  0  0  1\n' +
            'l    1  0  0  0\n' +
            'u    0  2  0  0\n' +
            'm    0  0  3  0\n```\n' +
            'The substring ends at the 3.',
          'Each row needs only the one above it, so keep two rows:\n```\n' +
            'function longestShared(a, b) {\n' +
            '  let best = 0;\n' +
            '  let end = 0;\n' +
            '  let above = new Array(b.length + 1).fill(0);\n' +
            '  for (let i = 1; i <= a.length; i++) {\n' +
            '    const row = new Array(b.length + 1).fill(0);\n' +
            '    for (let j = 1; j <= b.length; j++) {\n' +
            '      if (a[i - 1] !== b[j - 1]) continue;\n' +
            '      row[j] = above[j - 1] + 1;\n' +
            '      if (row[j] > best) {\n' +
            '        best = row[j];\n' +
            '        end = i;\n' +
            '      }\n' +
            '    }\n' +
            '    above = row;\n' +
            '  }\n' +
            '  return a.slice(end - best, end);\n' +
            '}\n```',
          'Say the cost: O(n × m) time, and O(m) memory for the two rows. Two strings of 1,000 characters need a million steps.',
        ],
        commonMiss: 'The cell copies the larger neighbour when two characters differ. That solves another task, in which gaps are allowed. Here, a different character ends the run, so the cell stays 0.',
        resourceLabel: 'Algorithms for frontend interviews (free guide)',
        resourcePath: '/guides/interview-blueprint/dsa-for-fe',
      },
      {
        id: 'ask-which-part-matters',
        title: 'How to release a search bar step by step',
        statement: 'A film studio keeps 900 cameras, lamps and cables in its halls. The staff scroll through one long list. Design a search bar for them, and say how you release it.',
        whatThisMeasures: 'Finding out which part they want to hear, and a release in small steps.',
        clarifyFirst: [
          'Do you want to hear about the field, the search on the server, or the release?',
          'Who uses the list today, and who tells me when something is wrong?',
        ],
        strongAnswer: [
          'Ask the first question above, and wait for the answer. For a release, keep the search short: "900 names are about 40 KB, so I search in the browser."',
          'Who gets it first: one hall, for a week. Ask its 30 people, who are too few for numbers. Then 10 per cent of all users, then 50, then 100.',
          'How the choice is stored: in a feature flag, a row in your database. You can change it without a new build:\n```\n' +
            'import { createHash } from \'node:crypto\';\n\n' +
            'const flag = {\n' +
            '  name: \'search-bar\', on: true,\n' +
            '  halls: [\'north\'], percent: 10,\n' +
            '};\n\n' +
            'function hasFeature(flag, user) {\n' +
            '  if (!flag.on) return false;\n' +
            '  if (flag.halls.includes(user.hall)) return true;\n' +
            '  const hash = createHash(\'sha256\')\n' +
            '    .update(`${flag.name}:${user.id}`).digest();\n' +
            '  return hash.readUInt32BE(0) % 100 < flag.percent;\n' +
            '}\n```\n' +
            'The same person gets the same page tomorrow. With the flag\'s name in the hash, each release begins with other people.',
          'Which two numbers you watch: the visits with a JavaScript error, and the time that people need to find a lamp. Compare them with the people who still have the list.',
          'When you switch it off: write a limit down before you start, for example twice as many errors as with the list, after 1,000 visits. Open pages ask for the flag again every five minutes.',
          'When you delete the flag and the old list: two weeks after the last step.',
          'If they ask for the field, show what you search and what the keys do:\n```\n' +
            'const wanted = text.trim().toLowerCase();\n' +
            'const found = names.filter((name) =>\n' +
            '  wanted && name.toLowerCase().includes(wanted),\n' +
            ').slice(0, 8);\n\n' +
            'function onKeyDown(event) {\n' +
            '  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];\n' +
            '  if (step) event.preventDefault();\n' +
            '  if (step && found[at + step]) setAt(at + step);\n' +
            '  if (event.key === \'Enter\' && found[at]) pick(found[at]);\n' +
            '  if (event.key === \'Escape\') setText(\'\');\n' +
            '}\n```\n' +
            'Each new letter sets `at` back to 0. The field has the role `combobox`, and `aria-activedescendant` names the chosen line. With a million names, search on the server, and add a debounce.',
        ],
        commonMiss: '"Eighty per cent of the staff use the new field!" Everybody tries a new thing in the first week. Ask whether they found their lamp.',
        resourceLabel: 'Take the newest answer, and stop the older request (free)',
        resourcePath: '/javascript/coding/js-take-latest',
      },
      {
        id: 'waiting-is-not-working',
        title: 'Keep a React page usable during a slow request',
        statement: 'An archive has the passenger lists of old ships. A search takes 20 seconds on the server, and it can find 20,000 names. The page should stay usable before and after the answer.',
        whatThisMeasures: 'The difference between work that blocks the page and work that does not.',
        clarifyFirst: [
          'May the user start a second search before the first one has ended?',
          'Can the server send the first names earlier?',
        ],
        strongAnswer: [
          'Say first: "The request does not block the page, so the user can type and scroll."',
          'Show an honest message, such as "This can take half a minute", and a button "Stop". Each search also stops the one before:\n```\n' +
            'const [view, setView] = useState({ step: \'ready\' });\n' +
            'const running = useRef(null);\n\n' +
            'async function start(name) {\n' +
            '  running.current?.abort();\n' +
            '  const control = new AbortController();\n' +
            '  running.current = control;\n' +
            '  setView({ step: \'waiting\' });\n' +
            '  try {\n' +
            '    const list = await find(name, control.signal);\n' +
            '    if (control.signal.aborted) return;\n' +
            '    setView({ step: \'done\', list });\n' +
            '  } catch {\n' +
            '    if (control.signal.aborted) return;\n' +
            '    setView({ step: \'failed\' });\n' +
            '  }\n' +
            '}\n\n' +
            'function cancel() {\n' +
            '  running.current?.abort();\n' +
            '  setView({ step: \'ready\' });\n' +
            '}\n\n' +
            'useEffect(() => () => running.current?.abort(), []);\n```\n' +
            'The last line stops the search when the user leaves. `find` adds a time limit of 60 seconds with `AbortSignal.any`.',
          '`abort` stops only the browser, and the server may work on. If this takes minutes, let it answer 202 with a job number, and ask again later.',
          'The danger comes with the answer. We rendered 20,000 short rows in Chromium, and the page was frozen for about a second.',
          '`startTransition` did not fix this, because the browser still has to add all rows at once. Show the first 50 names, or only the rows near the screen.',
        ],
        commonMiss: 'A Web Worker for the request. It helps with a long calculation, but `fetch` already runs beside your code.',
        resourceLabel: 'What concurrent rendering in React can and cannot do (free)',
        resourcePath: '/react/trivia/react-concurrent-rendering',
      },
      {
        id: 'nobody-reads-two-million-rows',
        title: 'How to show two million rows in a browser',
        statement: 'A university has a collection of two million dried plants, and a database with one row for each. The interviewer says: "Show all of them on one page." What do you plan?',
        whatThisMeasures: 'Questioning the task, and knowing what a browser can show.',
        clarifyFirst: ['Does somebody look for one plant here, or for a trend?', 'May I filter on the server?'],
        strongAnswer: [
          'Begin with the person: "Nobody reads two million rows." The page opens with a search and a filter. For a trend, offer a chart from the server.',
          'All rows are about 200 MB, so load blocks of 200. This is how lazy loading works inside: the scroll position gives the row, and the row gives the block.\n```\n' +
            'const ROW = 32;\n' +
            'const BLOCK = 200;\n' +
            'let blocks = new Map(); // a new filter: a new Map\n\n' +
            'async function load(n) {\n' +
            '  const mine = blocks;\n' +
            '  if (mine.has(n)) return;\n' +
            '  mine.set(n, []);\n' +
            '  try {\n' +
            '    mine.set(n, await getRows(n * BLOCK, BLOCK));\n' +
            '    if (mine === blocks) draw();\n' +
            '  } catch {\n' +
            '    mine.delete(n); // the next scroll tries again\n' +
            '  }\n' +
            '}\n\n' +
            'function draw() {\n' +
            '  const first = Math.floor(box.scrollTop / ROW);\n' +
            '  const seen = Math.ceil(box.clientHeight / ROW) + 1;\n' +
            '  const end = Math.min(first + seen, total);\n' +
            '  const rows = [];\n' +
            '  for (let i = first; i < end; i++) {\n' +
            '    const n = Math.floor(i / BLOCK);\n' +
            '    load(n);\n' +
            '    const row = document.createElement(\'div\');\n' +
            '    row.style.top = `${i * ROW}px`;\n' +
            '    row.textContent =\n' +
            '      blocks.get(n)[i % BLOCK]?.name ?? \'Loading…\';\n' +
            '    rows.push(row);\n' +
            '  }\n' +
            '  list.replaceChildren(...rows);\n' +
            '}\n\n' +
            'box.addEventListener(\'scroll\', draw);\n```\n' +
            '`list` is `total * ROW` pixels high, and each row in it is `position: absolute`. One thing is still missing: while somebody drags the scrollbar, this code asks for each block on the way. So call `load` only when the box has stood still for 100 milliseconds.',
          '"What does block 5,000 cost?" Sorted by name, a million skipped rows took our PostgreSQL a second. The last row, as in question 15, does not help, because people can drag the scrollbar anywhere. Show at most 10,000 hits, and then ask for a stricter filter.',
          'Without this limit, the box gets too high: our Chromium stops at 33,554,428 pixels, or about a million rows.',
          'If they really need all rows, let the server write a file, and show a link when it is ready.',
        ],
        commonMiss: 'Ctrl+F finds nothing. The browser searches only the rows that are in the page, and a screen reader counts only these. Give the list the role `table` with `aria-rowcount`, and each row `aria-rowindex`.',
        resourceLabel: 'Write lazy loading yourself, with an observer (free)',
        resourcePath: '/javascript/trivia/js-lazy-loading-intersection-observer',
      },
      {
        id: 'store-the-end-not-a-timer',
        title: 'How to let session storage expire',
        statement: 'Visitors of an ice rink use a shared computer to hire skates. Its form keeps the chosen language and a half-written address in session storage. Ten minutes after the last change, both must be gone.',
        whatThisMeasures: 'A solution that survives a reload, and a clear no to stored secrets.',
        clarifyFirst: ['Is the data secret?', 'Must the values also disappear from the screen?'],
        strongAnswer: [
          'Store the end beside the value, and check it when you read:\n```\n' +
            'const keep = (key, value, ms) => {\n' +
            '  const until = Date.now() + ms;\n' +
            '  sessionStorage.setItem(\n' +
            '    key, JSON.stringify({ value, until }),\n' +
            '  );\n' +
            '};\n\n' +
            'const read = (key) => {\n' +
            '  const json = sessionStorage.getItem(key);\n' +
            '  if (json === null) return null;\n' +
            '  const { value, until } = JSON.parse(json);\n' +
            '  if (Date.now() < until) return value;\n' +
            '  sessionStorage.removeItem(key);\n' +
            '  return null;\n' +
            '};\n```',
          'Each change stores both values again. Nobody deletes them on time, so a timer looks every 30 seconds (and can be that late):\n```\n' +
            'form.addEventListener(\'input\', () => {\n' +
            '  const fields = new FormData(form);\n' +
            '  const values = Object.fromEntries(fields);\n' +
            '  keep(\'visit\', values, 10 * 60 * 1000);\n' +
            '});\n\n' +
            'const kept = Object.entries(read(\'visit\') ?? {});\n' +
            'kept.forEach(([key, value]) => {\n' +
            '  form.elements[key].value = value;\n' +
            '});\n\n' +
            'const check = () => {\n' +
            '  if (read(\'visit\') === null) form.reset();\n' +
            '};\n' +
            'setInterval(check, 30000);\n' +
            'document.addEventListener(\'visibilitychange\', check);\n```\n' +
            'The middle part is for a reload, and the last line for hidden tabs. After sending, remove `visit`.',
          'Session storage is gone when the tab closes, but a reopened tab can bring it back. `localStorage` would stay for the next visitor.',
          'If they ask you to store a login, use made-up values, and say: "In a real app, I would use a cookie with `HttpOnly`, because every script on the page can read this storage."',
        ],
        commonMiss: 'After a reload, the address stays until the tab is closed. The page had only `setTimeout(clear, 600000)`, and the reload removed this timer.',
        resourceLabel: 'Cookies, local storage and session storage, compared (free)',
        resourcePath: '/javascript/trivia/js-cookie-sessionstorage-localstorage',
      },
      {
        id: 'the-same-five-places',
        title: 'How to debug a web page with DevTools',
        statement: 'A swimming pool\'s page lists its courses, and a click should mark a course. Nothing happens. This is the script:\n```\n' +
          'const list = document.querySelector(\'#courses\');\n\n' +
          'for (const row of list.children) {\n' +
          '  row.onclick = () => row.classList.toggle(\'chosen\');\n' +
          '}\n' +
          'for (const course of await loadCourses()) {\n' +
          '  const row = document.createElement(\'li\');\n' +
          '  row.textContent = course.name;\n' +
          '  list.append(row);\n' +
          '}\n```',
        whatThisMeasures: 'Following the clues to the cause, and testing again after the fix.',
        clarifyFirst: ['What should happen, and what happens now?', 'Did it work before, and what has changed since then?'],
        strongAnswer: [
          'Repeat the bug. First look at the Console: here, it shows no error. Second, the Network panel shows that the data has arrived.',
          'Third, select a course in the Elements panel and open its tab "Event Listeners". No listener is there, so the script did not reach this element.',
          'Fourth, set a breakpoint in the Sources panel on the first loop. `list.children.length` is 0, because the loop runs before the courses exist.',
          'Fix the cause with one listener on the list:\n```\n' +
            'list.addEventListener(\'click\', (event) => {\n' +
            '  const row = event.target.closest(\'li\');\n' +
            '  row?.classList.toggle(\'chosen\');\n' +
            '});\n```',
          'Now click again, because our page has a second bug. The class `chosen` appears, but the course looks the same. Fifth, look into the Styles tab: no rule uses `chosen`. The CSS file says `.is-chosen`.',
          'Then name two more problems: "The keyboard cannot reach a list item, so I would put a button with `aria-pressed` into it. And if `loadCourses` fails, the page needs a message."',
          'Our Console was empty. With another clue, begin somewhere else:\n```\n' +
            'red error       first line in the list that is your file\n' +
            'failed request  status: 401 login, 404 address, 500 server\n' +
            'no status       CORS, or no connection\n' +
            'white page      Console: a script has failed\n' +
            'no page at all  the first request: its status, or none\n```',
        ],
        commonMiss: 'Stopping after the first fix. The page looks as broken as before, and nobody has clicked again.',
        resourceLabel: 'How one listener can serve a whole list (free)',
        resourcePath: '/javascript/trivia/js-event-delegation',
      },
      {
        id: 'measure-before-you-write',
        title: 'Build a page from a screenshot with HTML and CSS',
        statement: 'The screenshot shows a card for a guided walk, with a photo, a name, three facts and a button. Write the HTML and the CSS.',
        whatThisMeasures: 'An eye for boxes and distances, and an order for the work.',
        clarifyFirst: ['How close must it be: to the pixel, or the same structure?', 'What should it look like on a phone?'],
        strongAnswer: [
          'Minutes 1 to 5: draw boxes around everything that belongs together, and write the distances on paper. They often repeat, for example 8, 16 and 24.',
          'Minutes 6 to 15: write only the HTML, with a heading, a list for the facts, a real button, and an `alt` text for the photo.',
          'Minutes 16 to 35: first the layout, and then the colours. Without `border-box`, the padding makes the card 392 pixels wide:\n```\n' +
            '* { box-sizing: border-box; margin: 0; }\n\n' +
            '.card {\n' +
            '  --gap: 16px;\n' +
            '  display: grid;\n' +
            '  gap: var(--gap);\n' +
            '  max-width: 360px;\n' +
            '  padding: var(--gap);\n' +
            '  overflow-wrap: anywhere;\n' +
            '}\n' +
            '.photo {\n' +
            '  width: 100%;\n' +
            '  aspect-ratio: 3 / 2;\n' +
            '  object-fit: cover;\n' +
            '}\n' +
            '.facts {\n' +
            '  display: flex;\n' +
            '  flex-wrap: wrap;\n' +
            '  gap: 8px var(--gap);\n' +
            '  padding: 0;\n' +
            '  list-style: none;\n' +
            '}\n```',
          'Lay the screenshot over your page, in a window of the same width. Differences show as a shadow:\n```\n' +
            'body { position: relative; }\n' +
            'body::after {\n' +
            '  content: \'\';\n' +
            '  position: absolute;\n' +
            '  inset: 0 0 -100vh;\n' +
            '  background: url(\'shot.png\') 0 0 / 800px no-repeat;\n' +
            '  opacity: 0.5;\n' +
            '  pointer-events: none;\n' +
            '}\n```',
          'Last, try what the screenshot does not show: a small window, a missing photo, and a very long name. `overflow-wrap` keeps the name inside the card.',
        ],
        commonMiss: 'Everything comes out twice as large. The screenshot comes from a screen with two pixels for each CSS pixel, so 1,600 pixels in the file are 800 in your CSS.',
        resourceLabel: 'How the box model works, with border-box (free)',
        resourcePath: '/css/trivia/css-box-model',
      },
      {
        id: 'a-list-of-moves',
        title: 'How to build a two-player board game with undo',
        statement: 'Two players take turns and put a stone on a board of 5 × 5 squares. Four stones in a line win, in any direction. Build the game in 50 minutes.',
        whatThisMeasures: 'Rules that know nothing about the screen, so you can test them alone.',
        clarifyFirst: ['Does a line of five stones also win?', 'Do you want an undo button?'],
        strongAnswer: [
          'Minutes 1 to 10: choose the state. Keep only the list of moves, since the board and the next player follow from it:\n```\n' +
            'const SIZE = 5;\n' +
            'const NEED = 4;\n\n' +
            'function boardOf(moves) {\n' +
            '  const board = Array.from(\n' +
            '    { length: SIZE }, () => Array(SIZE).fill(null),\n' +
            '  );\n' +
            '  moves.forEach(([row, col], turn) => {\n' +
            '    board[row][col] = turn % 2 ? \'B\' : \'A\';\n' +
            '  });\n' +
            '  return board;\n' +
            '}\n```',
          'Minutes 11 to 25: the winner. Look only at the lines through the last stone, and count to both sides of it:\n```\n' +
            'const lines = [[0, 1], [1, 0], [1, 1], [1, -1]];\n\n' +
            'function wins(board, last) {\n' +
            '  if (!last) return false;\n' +
            '  const [row, col] = last;\n' +
            '  const who = board[row][col];\n' +
            '  const count = (dr, dc) => {\n' +
            '    let n = 0;\n' +
            '    while (board[row + dr * (n + 1)]\n' +
            '      ?.[col + dc * (n + 1)] === who) n++;\n' +
            '    return n;\n' +
            '  };\n' +
            '  return lines.some(([dr, dc]) =>\n' +
            '    count(dr, dc) + 1 + count(-dr, -dc) >= NEED);\n' +
            '}\n```\n' +
            'The hard case is a stone that closes a gap: columns 0, 1 and 3 are taken, and the last stone goes into column 2.',
          'Minutes 26 to 40: the screen, here in React. Each square is a button:\n```\n' +
            'const [moves, setMoves] = useState([]);\n' +
            'const board = boardOf(moves);\n' +
            'const won = wins(board, moves.at(-1));\n\n' +
            'const square = (row, col) => (\n' +
            '  <button\n' +
            '    key={col}\n' +
            '    aria-label={`${row + 1}, ${col + 1}: ${\n' +
            '      board[row][col] ?? \'empty\'}`}\n' +
            '    onClick={() => {\n' +
            '      if (won || board[row][col]) return;\n' +
            '      setMoves([...moves, [row, col]]);\n' +
            '    }}\n' +
            '  >\n' +
            '    {board[row][col]}\n' +
            '  </button>\n' +
            ');\n```',
          'Minutes 41 to 50: an undo is one line, `setMoves(moves.slice(0, -1))`. Then add a line with "A is next", "B wins" or "Draw". Check for the winner first, because the last stone can win.',
        ],
        commonMiss: 'One stone appears in all five rows. The board was filled with `fill(Array(5).fill(null))`, and this is one row, used five times.',
        resourceLabel: 'What a copy shares with the original (free)',
        resourcePath: '/javascript/trivia/js-shallow-vs-deep-copy',
      },
      {
        id: 'count-what-the-shuffle-does',
        title: 'How to shuffle an array fairly, and prove it',
        statement: 'The app of a driving school has 40 practice questions, and shows them in a random order. Write the shuffle, and then improve it.',
        whatThisMeasures: 'Do you test a random function, or do you only trust it?',
        clarifyFirst: ['May a question come twice before all have been asked?', 'What does "better" mean for you?'],
        strongAnswer: [
          'Write the fair version. Go from the end, and swap each question with a random one from the places up to and including its own:\n```\n' +
            'function shuffle(questions) {\n' +
            '  const list = [...questions];\n' +
            '  for (let i = list.length - 1; i > 0; i--) {\n' +
            '    const j = Math.floor(Math.random() * (i + 1));\n' +
            '    [list[i], list[j]] = [list[j], list[i]];\n' +
            '  }\n' +
            '  return list;\n' +
            '}\n```',
          'Say why the short way, `sort(() => Math.random() - 0.5)`, is not fair. Each comparison is a coin toss, so an order has a chance such as 1/8 or 3/8, and never 1/6. We let both run 600,000 times in Node.js:\n```\n' +
            '        sort       shuffle\n' +
            'ABC     224,930     99,400\n' +
            'CBA     187,234    100,238\n' +
            'BAC      74,952    100,313\n' +
            'CAB      37,714     99,974\n' +
            'ACB      37,610     99,898\n' +
            'BCA      37,560    100,177\n```',
          'The account does not name the improvement, so ask. Here is one: a new round can start with the last question of the old round. One more swap prevents this:\n```\n' +
            'function nextRound(questions, last) {\n' +
            '  const list = shuffle(questions);\n' +
            '  if (list.length > 1 && list[0] === last) {\n' +
            '    const j = 1 + Math.floor(\n' +
            '      Math.random() * (list.length - 1),\n' +
            '    );\n' +
            '    [list[0], list[j]] = [list[j], list[0]];\n' +
            '  }\n' +
            '  return list;\n' +
            '}\n```',
        ],
        commonMiss: '`Math.random() * list.length` in each step. Our loop then has 3 × 3 = 9 equally likely ways for three questions. Nine cannot be divided evenly among 6 orders.',
        resourceLabel: 'What goes wrong with sort (free)',
        resourcePath: '/javascript/trivia/js-array-sort-pitfalls',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Oracle frontend interview preparation plan',
    intro: 'Plan about two hours for a day. Only the tasks marked with (Premium) need Premium.',
    days: [
      {
        day: 'Day 1',
        focus: 'A form that checks its fields: read the answer guide of question 1, close it, and build the form in 30 minutes. Then do the practice task.',
        artifact: 'A form that sends only checked values, also after a double click.',
        practice: [
          { label: 'A registration form with messages and a refusal by the server', path: '/react/coding/react-signup-form-validation' },
          { label: 'Bookings form and table: check, sort and remove rows (Premium)', path: '/react/coding/react-form-and-table' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'Promises, timers and closures: write the promise of question 2, a debounce and the function "once" without help. Explain the event loop, closures and hoisting aloud, one minute for each.',
        artifact: 'Three short functions, and a recording of three answers.',
        practice: [
          { label: 'Promises and async/await, explained together', path: '/javascript/trivia/js-promises-async-await' },
          { label: 'Write a debounce function', path: '/javascript/coding/js-debounce' },
          { label: 'The event loop, step by step', path: '/javascript/trivia/js-event-loop' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'React, and why: explain hooks, rendering and the virtual DOM. Then say "React or Angular?" in one minute, first for a big team and then for a small page.',
        artifact: 'A page with four answers in your own words.',
        practice: [
          { label: 'When React renders a component, and when it does not', path: '/react/trivia/react-rerender-decision-and-render' },
          { label: 'Angular, React and Vue, compared for an interview', path: '/javascript/trivia/js-angular-vs-react-vs-vue' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'Plain JavaScript in 45 minutes: build the accordion with our order for the live build. Then fix the broken page, and say each time what you expect to see.',
        artifact: 'An accordion that works twice on one page.',
        practice: [
          { label: 'Accordions in plain JavaScript, also for parts that come later', path: '/react/coding/react-vanilla-accordion' },
          { label: 'Fix a page from its users\' complaints', path: '/react/coding/react-vanilla-repair-a-list' },
        ],
      },
      {
        day: 'Day 5',
        focus: 'From the screen to the table: draw a long list and a link shortener, 20 minutes for each. Write the two requests and the index. Without Premium, plan the list only.',
        artifact: 'Two drawings with a request and a table.',
        practice: [
          { label: 'Plan a list that loads more while you scroll', path: '/system-design/infinite-scroll-list' },
          { label: 'What a REST API is, and how to design its addresses', path: '/javascript/trivia/http-rest-api' },
          { label: 'A link shortener for addresses on paper: form, redirect and counts (Premium)', path: '/system-design/link-shortener-front-to-back' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'Algorithms and one slow page: solve the pair and the linked list in 45 minutes, and then the tree. Then record how one of your own pages loads, and name its longest step.',
        artifact: 'Three solved tasks, and one number for your page.',
        practice: [
          { label: 'Count pairs with a given difference', path: '/javascript/coding/js-k-diff-pairs-and-longest-run' },
          { label: 'Linked list: build, delete a node, remove duplicates', path: '/javascript/coding/js-linked-list-toolkit' },
          { label: 'A binary tree: its right side, and its deepest leaves', path: '/javascript/coding/js-tree-right-view-and-deepest-leaves' },
          { label: 'How to make a page load faster, in the right order', path: '/javascript/trivia/web-performance-optimize-load-time' },
        ],
      },
      {
        day: 'Day 7',
        focus: 'Your stories, and a full rehearsal: tell your two stories and your reason for Oracle. Then build a small game in 50 minutes, and talk while you work.',
        artifact: 'Two stories of two minutes, and a game that finds its winner.',
        practice: [
          { label: 'How to tell a story about your work', path: '/guides/behavioral/stories' },
          { label: 'A line game for two, with any board size', path: '/react/coding/react-vanilla-line-game' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'How many interview rounds does Oracle have for frontend jobs?',
        answer: 'Five interviews or tasks for a UI engineer (2025), a principal frontend engineer (2024), a staff engineer (2022) and a UI developer (2022). Two other candidates had three (2022 and 2024).',
      },
      {
        question: 'Does Oracle ask algorithm questions in frontend interviews?',
        answer: 'Yes, in each of the newest three. The tasks were a pair of numbers, a linked list, a search tree and the longest common substring (questions 16, 17 and 20). General interviews have more of them.',
      },
      {
        question: 'Should I prepare React or Angular?',
        answer: 'Prepare React. One candidate (2025) had worked mostly with Angular, and three interviewers still asked about React. Nobody reported a question on Vue.',
      },
      {
        question: 'Does Oracle ask about its own UI library, Oracle JET?',
        answer: 'Nobody reported a question on JET or on the Redwood design system. If your job advert names one of them, ask the recruiter.',
      },
      {
        question: 'Can I use AI in an Oracle interview?',
        answer: 'No report describes an interview with an AI tool. According to a search extract of Oracle\'s blog (2026), an interviewer may tell you to use one. So ask first, and switch off the assistant in your own editor.',
      },
      {
        question: 'How long does the process take?',
        answer: 'From one week to two months, in the reports that give a length. A UI developer was done in a week (2022), and an offer at Oracle Health took two months (2023). In 2025, three to four weeks passed before the first call.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'Check whether all brackets are closed in the right order',
        description: 'A candidate wrote this in JavaScript in 2024.',
        path: '/javascript/coding/js-valid-parentheses',
      },
      {
        label: 'Read an Array polyfill and explain it',
        description: 'One frontend candidate had to write polyfills (2025), but names none of them.',
        path: '/javascript/trivia/js-array-polyfill-read-and-explain',
      },
      {
        label: 'How objects inherit from each other',
        description: 'For questions on prototypes, as in Hyderabad in 2022.',
        path: '/javascript/trivia/js-prototypal-inheritance',
      },
      {
        label: 'Why a click handler fires twice',
        description: 'Two candidates were asked how an event travels through the DOM (2021 and 2022).',
        path: '/javascript/trivia/js-event-delegation',
      },
      {
        label: 'Handling CORS in a frontend app',
        description: 'Two candidates were asked about HTTP methods, headers or OPTIONS (2022 and 2025).',
        path: '/javascript/trivia/js-secure-cors-handling',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We read public accounts from 2021 to 2026, some only as search extracts. Accounts without a date are left out.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Oracle practice set',
    copy: 'Premium opens every locked question with its answer guide, and the larger tasks that belong to them.',
    buttonLabel: 'Unlock the full Oracle practice set',
    src: 'company_preview_oracle',
  },
  about: [
    'Oracle frontend interview preparation',
    'JavaScript and React questions in an Oracle interview',
    'Oracle UI developer interview process',
    'Oracle full-stack interview questions on the browser',
  ],
  indexAnchorLabel: 'Oracle frontend interview questions',
};
