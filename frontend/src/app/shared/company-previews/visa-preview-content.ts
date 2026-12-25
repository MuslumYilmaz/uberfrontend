import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Visa frontend interview guide. The reported questions live with the process table (company-interview-processes.ts),
 * and the prompts here are the answer guides of its open first row and its seven locked rows, in the order the rows
 * appear. The guide names no source (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and
 * the method note says how the questions were collected. The research record is
 * docs/references/company-questions/visa.md. Open sections (decoders, lens titles, FAQ, free practice, plan focus up to
 * its colon) name a locked row by its topic only and never link its practice task. Nothing here is a leaked, confirmed
 * or official Visa question.
 */
export const VISA_PREVIEW_TITLE = 'Visa Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const VISA_PREVIEW_H1 = 'Visa Frontend Interview Questions';
export const VISA_PREVIEW_DESCRIPTION =
  'Visa frontend interview: a React assessment built in steps or a take-home, coding and design rounds, and {#questions} reported questions.';
export const VISA_PREVIEW_CANONICAL_PATH = '/companies/visa/preview';
export const VISA_PREVIEW_TRUST_NOTE =
  "The questions come from candidates who described their own Visa interviews, and from take-home projects that candidates published. We retell them in our own words. Visa has confirmed none of them. The answer guides are FrontendAtlas's own work.";

export const VISA_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'visa',
  label: 'Visa',
  title: VISA_PREVIEW_TITLE,
  h1: VISA_PREVIEW_H1,
  description: VISA_PREVIEW_DESCRIPTION,
  canonicalPath: VISA_PREVIEW_CANONICAL_PATH,
  trustNote: VISA_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Visa frontend prep guide',
    subtitle:
      'Most frontend accounts from 2023 to 2026 start with an online React assessment or with a take-home. The three that describe the assessment in detail had candidates build one small app in steps. Rounds on React coding, concepts, design and behaviour follow. Seven of the {#questions} reported questions below are open to everyone.',
    caveat:
      "Some candidates get an online assessment, others a take-home. No account says how that is decided, so ask your recruiter. What comes back is the format of the assessment. The task changes: two candidates worked on employee records, about 18 months apart, and a third built a task board. Visa's own pages describe its hiring steps for all roles. They do not mention frontend. Four of the {#questions} questions rest on one candidate each, and two more on take-home projects alone. Three candidates stand behind 11 of the {#questions}. The last accounts that follow a whole loop are from 2024.",
    chips: ['{#questions} reported questions', '{#reports} public reports, 2017–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'First the app in steps, then small React builds, then one admin screen',
    paragraphs: [
      'Five accounts from 2023 to 2026 start with the React assessment, so put most of your time there. Practise on a clock. Read every step before the first line, keep one list in state, and leave the app running after each step. A polished first step with no API behind it leaves most of the task undone.',
      'Next, build small things while you talk: a card, a calculator, a provider with two components that read it. Each time, take one more requirement and add it without starting over. Visa asks candidates to explain the solution before they write it, so practise that explanation too.',
      'Then talk through one admin screen. The 2024 design question put users, roles and security on one screen; the 2023 round asked about sign-in and about rendering on the server or in the browser. So spend fifty minutes on one admin console, then go through one sign-in. The free pages on server rendering and on TypeScript cover two more topics of the 2023 round.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'What the accounts leave open, and what only your recruiter can say',
    paragraphs: [
      'Most of the {reports} public reports are a few lines long and cover one or two rounds. A question whose newest account is older than 2023 is left out, and so is a question that only a list gives, with no candidate behind it. Where a row names two or three candidates, they described the same task or the same topic, not the same words.',
      "Visa's own side comes from {official} pages read for this guide, all written for every role: the five hiring steps, an online test with your camera on, two to four interviews, and the rule against AI in them. None of them says what a technical round asks, and none mentions frontend work or take-homes. Three things only your recruiter can settle: whether you get an assessment or a take-home, how long it is, and whether your interviews include a design round.",
    ],
  },
  roundSpotlights: [
    {
      id: 'react-assessment',
      kicker: 'Round decoder',
      title: 'The Visa React assessment: one app, step by step',
      lede: [
        'Five candidates from 2023 to 2026 started with one. Two of them, about 18 months apart, worked on employee records; a third built a task board. The one account with a time limit had 90 minutes for four levels.',
        "Visa's page asks you to keep your camera on, to leave phones and other devices alone unless your instructions allow them, and to check the invitation for the resources you may use.",
      ],
      facts: [
        { label: 'Platform', value: "HackerRank on Visa's own page, CodeSignal in one 2026 account. The invitation tells you which one you have." },
        { label: 'How it is scored', value: "Visa's candidate privacy notice says a tool scores coding exercises and recruiters weigh that score with the rest." },
        {
          label: 'What to practise',
          value: 'Visa recommends at least one or two practice tests. The topics it names are data structures and algorithms, while these accounts describe React.',
        },
        {
          label: 'A project on HackerRank',
          value:
            'An editor built on VS Code, with nothing to install. It can take two minutes to start. Run opens your app in a preview with a console and a network tab, and Run Tests runs the checks. Leave the given ids and classes as they are, because the tests look for them.',
        },
        {
          label: 'When the time is up',
          value:
            'HackerRank takes the last saved version. On CodeSignal each question has its own Submit button, the clock cannot be paused, and at the end your work goes in as you left it.',
        },
        {
          label: 'Before the day',
          value: 'HackerRank has a sample test. CodeSignal has a practice mode with the question types of your own assessment, and the company does not see it.',
        },
        {
          label: 'Rules a company can switch on',
          value:
            'On HackerRank: full screen, one monitor, a warning when you leave the tab, no pasting from outside. No account says which of these Visa uses, so do not count on pasting your own snippets.',
        },
        { label: 'AI', value: 'Both platforms show an assistant only if the company allows it. Use only what your invitation allows.' },
        {
          label: 'Where this comes from',
          value:
            "Five accounts by candidates, Visa's pages on assessments and on candidate privacy, and the two platforms' help pages, read in December 2026. The help pages describe the platforms, not Visa's settings, and no account names the question type.",
        },
      ],
      practiceLink: { label: 'Read the answer guide for the app in steps', fragment: 'app-in-steps-pacing' },
      processLink: { label: 'See the assessment in the reported process', fragment: 'visa-interview-process-1-stage-online-assessment-in-react' },
    },
    {
      id: 'react-coding-round',
      kicker: 'Round decoder',
      title: 'The Visa React coding round: small builds, out loud',
      lede: [
        'Three candidates from 2024 to 2026 wrote React in an interview: a card, a calculator, a Context provider, or the task from the assessment again.',
        'Visa asks candidates to talk the solution through before they write it and to run the code early.',
      ],
      facts: [
        { label: 'Length', value: '60 minutes. Only one account says.' },
        { label: 'In the same round', value: 'The round with the Context question also had a tree algorithm.' },
        { label: 'AI', value: 'Visa prohibits AI tools in interviews.' },
        { label: 'Where this comes from', value: "Three accounts by candidates, from 2024 and 2026, and Visa's page on interviews." },
      ],
      practiceLink: { label: 'Warm up on a list that loads, fails and recovers (free)', path: '/react/coding/react-fetch-list-states' },
      processLink: { label: 'See the coding round in the reported process', fragment: 'visa-interview-process-1-stage-react-coding-round' },
    },
    {
      id: 'design-round',
      kicker: 'Round decoder',
      title: 'The Visa design round: two accounts, two different rounds',
      lede: [
        'In 2024 a Staff candidate designed an admin dashboard for managing users. In 2023 a candidate had 50 minutes on rendering on the server or in the browser, sign-in and TypeScript, plus a short coding task and an algorithm with ten minutes left.',
      ],
      facts: [
        { label: 'Length', value: '50 minutes in the 2023 account. The 2024 account gives none.' },
        {
          label: 'Is it still part of the loop?',
          value: 'No frontend account from 2025 or 2026 reaches a design round, so find out from your recruiter if yours includes one.',
        },
        { label: 'Where this comes from', value: "Two accounts by candidates. Visa's pages do not say what a technical round asks." },
      ],
      practiceLink: { label: 'How server rendering and hydration work in React (free)', path: '/react/trivia/react-ssr-hydration' },
      processLink: { label: 'See the design round in the reported process', fragment: 'visa-interview-process-1-stage-design-round' },
    },
    {
      id: 'behavioural-round',
      kicker: 'Round decoder',
      title: 'The Visa behavioural round: twelve principles, four groups',
      lede: [
        'One 2023 candidate got eight questions in 50 minutes; another had a round with HR. Visa suggests the STAR method and examples of about three to five minutes.',
      ],
      facts: [
        {
          label: 'The principles',
          value:
            'Twelve leadership principles in four groups: "Lead courageously", "Obsess about customers", "Collaborate as one Visa" and "Execute with excellence". Visa says they help shape the conversations in the hiring process.',
        },
        {
          label: 'Length of a story',
          value: 'Visa suggests about three to five minutes. The stories guide linked here keeps a story under two, so use the rest for what you decided and why.',
        },
        { label: 'Where this comes from', value: "Two accounts by candidates, from 2023, and Visa's pages on interviews and on its principles." },
      ],
      practiceLink: { label: 'The STAR stories guide, with an example for each step', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the behavioural round in the reported process', fragment: 'visa-interview-process-1-stage-behavioural-round' },
      drill: {
        note:
          'These are the eight behavioural questions on this page. The length hint under your answer is ours and stops at three minutes; for Visa you can go on to five.',
        questions: [
          { id: 'project-on-your-resume', text: 'Walk me through a project on your resume.', source: 'First call and a technical round, 2025' },
          { id: 'why-visa', text: 'Why Visa?', source: 'Behavioural and HR rounds, 2023', kind: 'view' },
          { id: 'conflict-with-a-colleague', text: 'Tell me about a conflict with a colleague.', source: 'Behavioural and HR rounds, 2023' },
          {
            id: 'most-complex-task',
            text: 'What was the most complex task you had, and how did you get through a topic that was hard for you?',
            source: 'Behavioural round, 2023',
          },
          { id: 'values-and-goals', text: 'What do you value at work, and what are your goals?', source: 'Behavioural round, 2023', kind: 'view' },
          { id: 'collecting-feedback', text: 'How do you collect feedback?', source: 'Behavioural round, 2023' },
          { id: 'more-than-you-had-to', text: 'How do you stand out, and when did you do more than you had to?', source: 'HR round, 2023' },
          { id: 'in-your-managers-place', text: "What would you do in your manager's place?", source: 'HR round, 2023', kind: 'view' },
        ],
        checks: ['It gives the situation, the task, what I did and the result, in three to five minutes.', "I can say which of Visa's leadership principles it shows."],
        viewChecks: ["I can say which of Visa's leadership principles it shows."],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'Which Visa accounts match your level',
    intro: 'Candidates name their level in their own words. Three groups come out of the accounts.',
    items: [
      {
        title: 'Senior and Staff frontend engineers',
        description:
          'Four accounts from 2024 to 2026 name the level. In 2024 a Senior candidate had the four-level assessment, a calculator, and a round with a tree algorithm and React questions. A Staff candidate that year had three technical rounds back to back: the task board twice and the admin dashboard once. A Senior candidate in 2025 describes one round on project setup, webpack, performance, async code and an output question. The 2026 Staff report stops at the assessment. Visa does not publish what it expects per level. Our advice for both: say what a choice costs before you are asked, bring up errors, tests and the next change yourself, and in a design talk get to the server and its checks in the first fifteen minutes.',
        practiceFocus: 'The app in steps on a clock, then the admin console out loud. Add project setup if your round is like the 2025 one.',
      },
      {
        title: 'Design-system engineers',
        description:
          "Two candidates published the same 2025 take-home. Both wrote down their assumptions and shortcuts, what they would add, and how they used AI. No account describes the interview after it. Visa's design system is public: read its component list and its accessibility pages before you start.",
        practiceFocus: 'Component APIs, tokens, and how you check what a model suggests.',
      },
      {
        title: 'New graduates',
        description:
          'Two 2025 accounts, both general software loops: a to-do list or a dashboard in React next to algorithms. None of the questions counted above comes from these two loops.',
        practiceFocus: 'The to-do list, the dashboard, and an algorithm a day.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the Visa questions',
    intro:
      'The open first question and each locked one come with an answer guide by FrontendAtlas; Visa wrote none of them. A guide says what the round looks for, which questions to ask first, and which parts of the reported question its practice task leaves out.',
    itemListName: 'Visa frontend interview answer guides',
    items: [
      {
        id: 'app-in-steps-pacing',
        title: 'Leave a working app at the end of every step',
        statement:
          'Build a small React app on employee records in four steps and 90 minutes: show the records, add one through a form, take the list from an API, then move one between departments.',
        whatThisMeasures: 'Whether each step works before you start the next, and whether your state survives the move from local data to an API.',
        clarifyFirst: [
          'How long do I have, and which resources does the invitation allow?',
          'What does the starter give me: a template, a mock API, names that the checks look for?',
          'What should the page show while a request runs, and when it fails?',
        ],
        strongAnswer: [
          'Read all the steps before you write anything. The data has to carry the last one: each employee keeps one department id.',
          'Put the list in state in step 1, even though it comes from a constant. In step 3 only the code that fills it changes.',
          'Split the 90 minutes: 15 for the card, 20 for the form, 30 for the API, 15 for the move and 10 to run through it all again. The card then shows by minute 15, the form works by 35, the API list by 65 and the move by 80. The pace is ours; Visa publishes none.',
          "Keep the form's values apart from the list, check them on submit, and give a new employee an id that cannot clash with one from the API.",
          'Load the departments first, then ask for all their employees together with `Promise.all`. Show one loading and one error state for the pair.',
          'Moving an employee changes one department id. Both lists on the screen follow from it, so nobody can stand in two departments.',
          'For previous and next, keep one page number in state and work out from it whether a button is disabled.',
          'After each step, run the app and leave it working. If you fall behind, skip the styling, not a step. When the time runs out, you keep everything that runs.',
        ],
        commonMiss: 'Spending 40 minutes on the look of the card and starting the API with ten minutes left.',
        resourceLabel: 'Build the inventory table in four levels (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-inventory-table-four-levels',
      },
      {
        id: 'task-board-two-requests',
        title: 'A task board where a second request adds the names',
        statement:
          "Show tasks as cards in columns by status, add a task with a form, load the tasks from an API and show each user's name from a second endpoint. Then plan for a very long list.",
        whatThisMeasures: 'Whether you keep one list of tasks and derive the rest, and how you join two requests without holding up the board.',
        clarifyFirst: [
          'Are the statuses fixed, or do they come with the data?',
          'Does the second endpoint take one user id or many?',
          'What should a card show while its name is loading, or when the task has no user?',
          'Does a new task have to survive a reload?',
        ],
        strongAnswer: [
          "Keep one array of tasks and work out the columns from each task's status while rendering. A task cannot end up in two columns that way.",
          'The form adds one task with the first status. Trim the title, refuse an empty one, and put the focus back in the field.',
          'Show the tasks as soon as they arrive. Then ask once for each distinct user, all at the same time: twenty cards of one person need one request.',
          'Keep the users in a map by id and read the name while rendering, instead of copying names into the tasks.',
          'If a name fails, keep the board and show the id in its place. `Promise.allSettled` keeps the names that did arrive. If the tasks fail, offer a retry.',
          'For a very long list, ask the API for one column and one page at a time, show the total the server gives, and draw only the cards in view. Use `memo` once you have measured a slow render.',
          'If the board comes back in a later round, start with what you would change in your first version.',
        ],
        commonMiss: 'A request inside every card: fifty cards send fifty requests, and the names pop in one by one.',
        resourceLabel: 'Build an issue board with columns and cards (Premium; the form and the two requests are yours to add)',
        resourcePath: '/react/coding/react-drag-drop-board',
      },
      {
        id: 'card-and-calculator',
        title: 'Two small builds, and the change that comes next',
        statement: 'Build a card that gets its data through props, or a calculator that is easy to extend, and explain what you do while you do it.',
        whatThisMeasures: 'Whether your component says clearly what it needs, and whether the next requirement is a small change.',
        clarifyFirst: [
          'Which data does the card get, and which of it can be missing?',
          'Does the whole card open something, or only a button on it?',
          'Which operations does the calculator need today, and which could come next?',
          'Does it work from left to right, like a pocket calculator, or by precedence?',
        ],
        strongAnswer: [
          "Give your plan in two sentences before you type: the parts, what each one gets as props, and what lives in state. Then ask whether that makes sense. Visa's advice for coding interviews asks for both.",
          'Card: pass plain values such as `name`, `department` and `photoUrl`. The parent loads the data, so the same card works with a constant, an API or a test.',
          'Card: plan for real people. A long name wraps, a missing photo shows initials, and an optional line takes no space when it is absent.',
          "Card: use a heading for the name and a real `button` for an action, so the keyboard and a screen reader get it for free. In a list, the key is the employee's id.",
          'Calculator: keep four things in one reducer: the text on the display, the number that waits, the operation that waits, and whether the next digit starts a new number. A reducer is a plain function, so you can test a run of keys without a screen.',
          'Calculator: keep the operations in one object, from symbol to function, and let the keypad read the same object. Adding a power key is then one new line.',
          'Calculator: say what the awkward keys do before someone tries them: a second operator, equals pressed twice, a second decimal point, a division by zero. Round 0.1 + 0.2 on the display, not in the stored number.',
          'Then expect the next request: a grid of cards, a loading card, one more operation. Make it by adding, and say which line you did not have to touch.',
        ],
        commonMiss: 'Fetching inside the card, or writing one `if` per key. Both work until the first new requirement, and then you start over.',
        resourceLabel: 'Build a calculator with chained operations (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-calculator',
      },
      {
        id: 'context-who-renders',
        title: 'Who renders when the context changes',
        statement: 'Share state through a Context provider, keep the children from rendering again when it changes, and write a hook that forces a render.',
        whatThisMeasures: 'Whether you can say which component renders, why it does, and how you would prove it.',
        clarifyFirst: [
          'Which children read the context, and which only sit below the provider?',
          'Is there a slow screen behind this, or is it about the rules of rendering?',
          'Which version of React is this, and does the project use React Compiler?',
        ],
        strongAnswer: [
          'Begin with the rule. When the value of a provider changes, each component that reads it renders again. `memo` does not prevent that; it only skips a render that comes from the parent.',
          'A child that does not read the context has no reason to render. Keep the state in a provider component of its own and pass the rest of the app through as `children`; React then skips what did not change.',
          'Keep the value the same between renders. An object written inline is a new object each time, and React compares by identity, so wrap it in `useMemo`. React Compiler can do this step for you.',
          'Split the context: the state in one, the functions that change it in the other. A button that only needs `dispatch` then stays still, because `dispatch` keeps its identity.',
          'If one field changes much more often than the rest, give it its own context, or a store that components read with `useSyncExternalStore`, so each one follows only the part it shows.',
          'Prove it. Count the renders in each child, or record them in the React DevTools Profiler, and change the state: only the readers should move. Strict Mode renders an extra time in development, so your counts may be double.',
          "The forced render is a counter nobody reads: a `useReducer` that adds one, with its `dispatch` returned from the hook. React's older documentation calls it an escape hatch and advises against it. Say what you would do instead: put the value that changed into state.",
        ],
        commonMiss: 'One context for everything, then `memo` around each child. The children that read it render all the same.',
        resourceLabel: 'Write useMemo and a Context data provider (Premium; the hook that forces a render is yours to add)',
        resourcePath: '/react/coding/react-implement-usememo-context',
      },
      {
        id: 'admin-screen-in-fifty-minutes',
        title: 'Fifty minutes for one admin screen',
        statement:
          'Design an admin dashboard for managing users: roles, a list of 10,000 to 20,000 people with search and pages, adding a user, and how it stays secure as it grows.',
        whatThisMeasures: 'Whether you settle who may do what before you draw a screen, and leave the long list on the server.',
        clarifyFirst: [
          'Who works with this screen, and what does each role have to get done?',
          'What do they search by: a name, an email, an id?',
          'Can two people change the same user at the same time?',
          'Is there an API, or do I propose it?',
        ],
        strongAnswer: [
          'Split 50 minutes: 5 for questions, 10 for roles, 15 for the list, 8 for adding a user, 7 for security and 5 for growth. The length comes from the 2023 design round; the 2024 account gives none, and the split is ours.',
          'Roles: write a small table with the roles on one side and the actions on the other. Hide what a role cannot do, and say straight away that the server refuses it as well.',
          'List: the server searches, sorts and pages, and the browser shows one page. Put the search, the filters and the page in the URL, so the back button works and a colleague can open the same view.',
          'List: wait for a pause in the typing, cancel the request before it, and ignore a reply that no longer fits the search. Say how many users were found.',
          'Adding a user: check the form in the browser for speed and on the server for truth. Then cover an email that is taken, a second click on Save, and a form left half finished.',
          'Security: mask personal data until someone needs it, keep full emails out of the URL, record who changed what, and ask again before a risky step such as a new administrator.',
          'Growth: name what gets slow at ten times the users. Far pages and exact totals cost the database more, so move to a cursor and an approximate total.',
          'Draw little: the screen, the API and the database, with one request for one page of users written on the arrow.',
        ],
        commonMiss: 'Forty minutes on components and colours, and not a word about the server checking the role.',
        resourceLabel: 'Read the design of an admin console for 20,000 users (Premium)',
        resourcePath: '/system-design/admin-user-management-console',
      },
      {
        id: 'session-through-the-browser',
        title: 'Who you are, and what you may do',
        statement: 'Design sign-in with an email and a password, say what separates authentication from authorisation, and protect both.',
        whatThisMeasures: 'Whether you can follow one session through the browser, from the first page to sign-out, and leave the checks to the server.',
        clarifyFirst: [
          'Is the first page rendered on the server or in the browser?',
          'Do we check the passwords, or does an identity provider?',
          'How long may a session last, and what has to end it?',
          'Which parts need a role, and who gives out the roles?',
        ],
        strongAnswer: [
          'Authentication says who you are; authorisation says what you may do. Without a valid session the server answers 401, and you offer sign-in. With a session but without the right it answers 403, and signing in again changes nothing.',
          'Keep the server part short: the form posts over HTTPS, the password is compared with a salted, slow hash, and a new session starts in a cookie with `HttpOnly`, `Secure` and `SameSite`. Use one message for a wrong email or password, and limit failed tries.',
          'The same round asked about rendering, so join the two. When the server renders, the cookie arrives with the first request, so it can send the private page or a redirect. Mark that page `Cache-Control: private`, so no shared cache hands it to the next visitor.',
          'When the browser renders, ask once who is signed in, and show a placeholder until the reply. A token kept in memory leaves you here too: the rendering server never sees it, and a reload loses it.',
          'Route guards and hidden menu items keep the screen tidy. The protection is on the server, which checks the session and the right on each request.',
          'A session can end over a half-filled form, and Save gets a 401. Keep the text, ask for sign-in in a dialog, and send the save again if the same person comes back. If somebody else does, send nothing and reload.',
          'Sign-out ends the session on the server. A second tab still shows the data, so tell it with a `BroadcastChannel` to clear the screen. Check again on `pageshow`: the Back button can restore a private page.',
          'Name two attacks. Against injected scripts: escape what people typed, and set a content security policy. Against forged requests: `SameSite` helps, but add a token to each request that changes something.',
        ],
        commonMiss: 'Sending people to the sign-in page on each 401. The form they had half filled is gone.',
        resourceLabel: 'Read the component architecture of an authenticated web app (Premium)',
        resourcePath: '/system-design/authenticated-app-component-architecture',
      },
      {
        id: 'records-app-small-and-finished',
        title: 'Small enough to finish, written down enough to defend',
        statement: 'Build a small app on your own: a list of records that people can add, view, edit and delete, with a confirm step before a delete.',
        whatThisMeasures: 'Whether the small version is complete, and whether you can explain what you left out.',
        clarifyFirst: [
          'How many hours do you expect, and when is it due?',
          'Is a framework or a component library preferred?',
          'Is a server part of the task, or is mock data enough?',
          'May I use AI tools, and should I write down how?',
        ],
        strongAnswer: [
          'Build in this order: list, add, edit, delete, then checks and empty states. Commit after each, so the history shows how you worked.',
          'Use one form for adding and editing. The only difference is the values it starts with.',
          'Make the confirm step a real dialog. It names the record, takes the focus and closes on Escape; the `dialog` element with `showModal()` gives you most of that.',
          'Cover what a reviewer tries first: an empty list, an empty field, a very long name, a request that fails. After a delete, say what happened.',
          'Write three tests: a valid record is added, an invalid one is refused, and a delete happens only after the confirm step.',
          'Keep the README to one screen: how to run it, what you assumed, what you left out and why, what comes next, and how you used AI. Two published 2025 take-homes name each AI tool and the job it did.',
          'An example: "Assumed: one user, no sign-in. Left out: pages, because the list stays under 100 records. Next: undo after a delete. AI: wrote the sample data and a first draft of the tests; I checked and changed both."',
          'Prepare answers for the team: what you would change first, what breaks at 10,000 records, how you would add sorting, and why you chose that library.',
        ],
        commonMiss: 'A second feature in place of a finished first one. The missing error message is found before the extra chart is.',
        resourceLabel: 'Build a bookings form and table (Premium; editing and the confirm step are yours to add)',
        resourcePath: '/react/coding/react-form-and-table',
      },
      {
        id: 'component-finder-rules-first',
        title: 'Match with rules before you call a model',
        statement: 'Build a page where a developer describes a component in plain words and gets components from a design system, with a live preview and the code.',
        whatThisMeasures: 'Whether you cut an open task down to something reliable, and check what a model suggests.',
        clarifyFirst: [
          'Which design system, and may I install its published packages?',
          'Is a language model expected, or only allowed? Where may its key live?',
          'Does the preview have to react to changes, or is it enough to show it?',
          'How many hours do you expect?',
        ],
        strongAnswer: [
          "Read the design system first. Both 2025 candidates used Visa's own, which is public, with its component list, its patterns and a React library.",
          'Cut the page into three parts: the description, the suggestions, and the chosen component with its preview and code.',
          'Write the components down as data: the name, what it is for, other words for it, its props and one example. Ten entries done well are enough.',
          'Match with rules first. Split the description into words, compare them with the names and the other words, add up a score and sort. One of the two candidates used fixed rules and no server at all.',
          'If you add a model, call it from your own server, so the key stays out of the browser. The other candidate did, and showed sample components when that service did not answer.',
          'Ask the model for names and props as JSON, and drop each name that is not on your list. Models do suggest components that do not exist.',
          'Make the preview and the code from the same checked props, so they cannot disagree. Do not run code that came back as text.',
          'Your own page is part of the work for a design-system team: labels, visible focus, contrast, and a line that says how many components were found.',
        ],
        commonMiss: 'A chat box that returns unchecked code. It looks finished until it suggests a component that the design system does not have.',
        resourceLabel: 'Read how a component-driven design system is put together (Premium)',
        resourcePath: '/system-design/component-design-system-architecture',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Visa frontend interview preparation plan',
    intro:
      'Seven days in the order most accounts run: the assessment first, then the small builds, the design talk and your stories. If your first step is a take-home, start with day 5 and go back to day 1 once it is handed in. If you do not know yet, do days 1 and 5 first: the assessment and the take-home both often ask for a small app with a list and a form.',
    days: [
      {
        day: 'Day 1',
        focus:
          "The app in steps: one app in four levels, 90 minutes on a clock, and each level works before you start the next. Write down the minute at which each one did. A fair pace, ours and not Visa's: local data by 10, the API load by 30, create, update and delete by 65, the join by 80.",
        artifact: 'A finished app, and four times: the minute at which each level worked.',
        practice: [
          {
            label: 'Inventory table in four levels: local data, an API load, create, update and delete, and a join',
            path: '/react/coding/react-inventory-table-four-levels',
          },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'JavaScript basics: explain promises aloud, write debounce and memoize from memory, read one snippet line by line, and turn a nested object into dotted keys.',
        artifact: 'Debounce and memoize with a test for each, and a two-minute answer on promises, out loud.',
        practice: [
          { label: 'Promise chains, async/await and callback hell', path: '/javascript/trivia/js-promises-async-await' },
          { label: 'Debounce function', path: '/javascript/coding/js-debounce' },
          { label: 'Memoization', path: '/javascript/coding/js-memoize-function' },
          { label: 'What is type coercion in JavaScript?', path: '/javascript/trivia/js-type-coercion' },
          { label: 'Flatten a nested object into dot-separated keys', path: '/javascript/coding/js-flatten-object-keys' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'Small React builds: cards from given data in 20 minutes and a calculator in 40. Then add one more operation while you explain what you change.',
        artifact: 'Both builds, and one line on what the extra operation changed.',
        practice: [
          { label: 'Feed card grid: local data first, then an API', path: '/react/coding/react-feed-card-grid' },
          { label: 'Calculator widget: chained operations and a nine-digit display', path: '/react/coding/react-calculator' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'Context and performance: a Context provider with a render count in each child, then your own answer to how you would make a site faster. For a senior role, add how you would set up a project from scratch.',
        artifact: 'A render count for each child, before and after your change, and your performance answer in five sentences.',
        practice: [
          { label: 'useMemo by hand and a Context data provider', path: '/react/coding/react-implement-usememo-context' },
          { label: 'How to make a web page respond or load faster', path: '/javascript/trivia/web-performance-optimize-load-time' },
          { label: 'Structure a repository for a project you start from scratch', path: '/javascript/trivia/js-structure-new-repository' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'The board and the take-home: a task board on a clock, then a list that loads from an API and recovers when a request fails. After them, a form with a table under it, handed in like a take-home: finished, with a README of one page.',
        artifact: 'Three small apps, and a README that says what you left out and why.',
        practice: [
          { label: 'Issue board with drag and drop between columns', path: '/react/coding/react-drag-drop-board' },
          { label: 'Live task list over a mock API', path: '/react/coding/react-live-task-list' },
          { label: 'Bookings form and table: validation, sorting and removal', path: '/react/coding/react-form-and-table' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'Design, out loud: an admin screen for managing users, 50 minutes by the clock, then sign-in and who may do what. Compare both with the written pages.',
        artifact: 'A page of notes for each talk: what you asked first, what you drew, and what you had no time for.',
        practice: [
          { label: 'Admin console for managing 20,000 users', path: '/system-design/admin-user-management-console' },
          { label: 'Component architecture of an authenticated web app', path: '/system-design/authenticated-app-component-architecture' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'A second app and your stories: another app in four levels, this time in 75 minutes; look first at the level where day 1 went slowly. Then one story for each of the four groups of leadership principles.',
        artifact: 'Four stories in note form, and your questions for the recruiter: the tool, the length and what you may use.',
        practice: [
          { label: 'Star catalogue in four levels: local data, a form, chained calls and inline editing', path: '/react/coding/react-star-catalogue-four-levels' },
          { label: 'STAR stories guide', path: '/guides/behavioral/stories' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Visa frontend interview preparation questions',
    items: [
      {
        question: 'What are the stages of a Visa frontend interview?',
        answer:
          'Visa lists five steps for all roles: application review, a recruiter call, an assessment where the role needs one, interviews and an offer. In frontend accounts the middle is an online React assessment or a take-home, then rounds on React coding, concepts, design and behaviour. No single account has all of these rounds.',
      },
      {
        question: 'What does the online assessment ask, and how long is it?',
        answer:
          'Candidates built a small React app: employee records in 2024 and 2026, a task board in 2024. One account gives the time, 90 minutes for four levels with a proctor. The 2026 candidate had four questions on CodeSignal. Your invitation gives the length and the resources you may use.',
      },
      {
        question: 'Will I get an assessment or a take-home?',
        answer:
          'The accounts do not say how it is decided. Five candidates from 2023 to 2026 started with an assessment; two candidates and four published projects from 2021 to 2025 show a take-home. Ask your recruiter: Visa says the first call covers the next steps, assessments among them.',
      },
      {
        question: 'Does Visa ask about React or Angular?',
        answer:
          "React, in every interview account from 2023 on that names a framework. One 2024 take-home project is in Angular, and a 2022 candidate in Bengaluru got Angular questions. Visa's public design system has libraries for both.",
      },
      {
        question: 'What happens in the design round?',
        answer:
          'It differs. In 2024 a Staff candidate designed an admin dashboard for managing users. In 2023 a candidate had 50 minutes on rendering, sign-in and TypeScript, with a short coding task. No frontend account from 2025 or 2026 gets that far.',
      },
      {
        question: 'How many rounds are there, and how long does it take?',
        answer:
          'Visa says most candidates can expect two to four interview rounds, usually of 30 to 60 minutes. Frontend candidates from 2022 to 2024 who give a total for the whole process say two weeks, three weeks or two months.',
      },
      {
        question: 'Is the new graduate loop different?',
        answer:
          'The two 2025 accounts describe general software loops. One lists a phone screen, an online test, a hiring manager, two technical rounds and a team match over three months. Both mix a small React build with algorithms.',
      },
      {
        question: 'Can I use AI in a Visa interview?',
        answer:
          'No. Visa prohibits AI during interviews and says it can end both the interview and the application. In the assessment, use only what the invitation allows. We found no official rule for take-homes; two 2025 candidates wrote down how they used AI in theirs.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for the Visa rounds',
    intro:
      'Seven free pages to start with: the API step of the assessment, two small tasks the accounts name, and four topics of the technical rounds. None of them comes from Visa.',
    items: [
      {
        label: 'Fetch and render a list with loading, error and empty states',
        description: 'The API step of the assessment, on its own.',
        path: '/react/coding/react-fetch-list-states',
      },
      {
        label: 'Todo list with local state',
        description: 'A form that adds to a list. A new graduate built a to-do list in 2025.',
        path: '/react/coding/react-todo-list',
      },
      { label: 'Debounce function', description: 'Two candidates were asked about debounce in 2023.', path: '/javascript/coding/js-debounce' },
      {
        label: 'Flatten a nested object into dot-separated keys',
        description: 'The short coding task of the 2023 design round.',
        path: '/javascript/coding/js-flatten-object-keys',
      },
      {
        label: 'HTTP caching: Cache-Control, ETag and 304',
        description: 'A 2023 technical round compared browser caching with HTTP caching.',
        path: '/javascript/trivia/http-caching-basics',
      },
      {
        label: 'How server rendering and hydration work in React',
        description: 'The 2023 design round asked when to render on the server and when in the browser.',
        path: '/react/trivia/react-ssr-hydration',
      },
      {
        label: 'DOM XSS: dangerous sinks, safe APIs and Trusted Types',
        description: 'A 2024 candidate was asked which security practices matter in the frontend.',
        path: '/javascript/trivia/js-xss-dom-sinks',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How we collected these questions',
    paragraphs: [
      "This guide rests on public interview reports, forum posts and articles by candidates, on four take-home projects that candidates published, and on Visa's own hiring pages, read in December 2026. The candidate sources are from 2017 to 2026.",
      'We retell every question in our own words and give only its years.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Visa practice set',
    copy:
      'Premium opens every locked Visa question: the answer guide, two React apps in four levels on a clock, the small builds, and a written design for managing users.',
    buttonLabel: 'Unlock the full Visa practice set',
    src: 'company_preview_visa',
  },
  about: [
    'Visa frontend interview preparation',
    'Visa online assessment in React',
    'Visa frontend take-home assignments',
    'Frontend system design for an admin dashboard',
  ],
  indexAnchorLabel: 'Visa frontend interview questions',
};
