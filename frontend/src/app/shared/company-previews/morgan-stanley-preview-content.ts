import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Morgan Stanley frontend interview guide. The reported questions live with the process table (company-interview-processes.ts), and the
 * prompts here are the answer guides of its first row and its locked rows, in the order the rows appear. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the questions were
 * collected. The research record is docs/references/company-questions/morgan-stanley.md. Open sections (decoders, lens titles, FAQ,
 * free practice, plan focus up to its colon) name a locked row by its topic only and never link its Premium task. Nothing here is a
 * leaked, confirmed or official Morgan Stanley question. No official page of the company is quoted.
 *
 * Each fact is told once. The choice of the framework, by job and year: first decoder. The feedback on
 * accessibility: second decoder. Full-stack jobs without a frontend question: third decoder. How many rows are old, and that only two
 * frontend accounts could be read in full: hero caveat. What came up most in the 14 frontend accounts: the counts are in the FAQ on algorithms.
 * How many reports of the stock and the cache are from other jobs: FAQ and free list. React hooks, which nobody reports: React lens and day 2 of the plan. What we could read, and the
 * other subjects that nobody reports: sourceBoundary. Number of interviews, length, test platforms, offers and answers that did not
 * come: FAQ. The missing check of `answer.ok`: common miss of the guide on the list. Tasks, names and data in
 * the guides are made up by us, and the intro above them says so. Code is between two lines of three backticks; every block was run
 * (Angular 21.2.25 and 22.3.4 without zone.js, React 19.3.1, Redux Toolkit 2.17.0, Chromium 159, Node.js). The first eight rows are for
 * Angular and for React, and seven of them are from 2025 or 2026 (hero caveat). The row numbers in the texts follow the order of the rows in
 * the process entry, and the guides are in the same order: check both after every change of that order.
 */
export const MORGAN_STANLEY_PREVIEW_TITLE = 'Morgan Stanley Frontend Interview Questions: {#questions} Reported';
export const MORGAN_STANLEY_PREVIEW_H1 = 'Morgan Stanley Frontend Interview Questions';
export const MORGAN_STANLEY_PREVIEW_DESCRIPTION =
  'Morgan Stanley frontend interview guide: Angular or React, small live builds, JavaScript output, full-stack jobs, and {#questions} reported questions.';
export const MORGAN_STANLEY_PREVIEW_CANONICAL_PATH = '/companies/morgan-stanley/preview';
export const MORGAN_STANLEY_PREVIEW_TRUST_NOTE =
  'People who had an interview at Morgan Stanley reported these questions. The wording is ours, and so are the answer guides. This page has no connection with Morgan Stanley, and the company has not confirmed anything on it.';

export const MORGAN_STANLEY_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'morgan-stanley',
  label: 'Morgan Stanley',
  title: MORGAN_STANLEY_PREVIEW_TITLE,
  h1: MORGAN_STANLEY_PREVIEW_H1,
  description: MORGAN_STANLEY_PREVIEW_DESCRIPTION,
  canonicalPath: MORGAN_STANLEY_PREVIEW_CANONICAL_PATH,
  trustNote: MORGAN_STANLEY_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Morgan Stanley frontend prep guide',
    subtitle: 'Some frontend jobs at Morgan Stanley are for Angular and some for React, so find out first which one yours is. Only 14 of our {#reports} reports are from frontend jobs. The first eight questions fit both frameworks: an image carousel, a list from an API, promises, the DOM, what JavaScript prints, and brackets. Without Premium, four of them are locked, but each of these has a free page under "What you can practise for free". Then go on with data between components and directives for Angular, or with the Redux store and the virtual DOM for React. Tonight, open an empty file and build the carousel with your own photos: first the row of small photos, then the large one, and then the keyboard.',
    caveat: 'Only two of the 14 frontend accounts could be read in full. Of the others, we saw what a web search shows. Each question has its year, and the numbers at the algorithms also count other jobs. Fifteen questions are from 2020 or 2021, and nine of those come only from one senior candidate. If your time is short, do the first eight: seven of them are from 2025 or 2026.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2018–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'The short plan',
    title: 'Only three days left',
    paragraphs: [
      'Day 1: build the carousel, once with the guide and once without it. Then write the brackets, which a frontend candidate had in 2025. The stock comes last: it has the most reports, but none of them is from a frontend job.',
      'Day 2 for both: build the list from an API. Then learn promises, call and bind, and the long number. All of these are from 2025 or 2026.',
      'Day 2 for Angular: learn directives, new features and ngOnInit.',
      'Day 2 for React: explain the hooks that you used, and when an app needs a store.',
      'Day 3: do the plan for 45 minutes in "Your first version works. What comes next?". Then explain one project in five minutes, and answer aloud the four questions under "The talk with a manager or a director".',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'What we could read, and what nobody reports',
    paragraphs: [
      'We used {reports} public accounts: 14 for frontend jobs, seven for full-stack jobs, and 17 for others, such as Java and summer jobs. Questions from those 17 are only on algorithms, web basics and behaviour.',
      'Nobody reports a concrete question on TypeScript, tests, Flexbox or Grid, or security. The frontend accounts are from India, Hungary and Canada, as far as they name a place.',
    ],
  },
  roundSpotlights: [
    {
      id: 'angular-or-react',
      kicker: 'Round decoder',
      title: 'Angular or React? Ask before you prepare',
      lede: ['If you get no answer in time, build the list from an API in both.'],
      facts: [
        {
          label: 'Where it was Angular',
          value: 'Two jobs with Angular in the title (2021 and 2026), frontend jobs in Bengaluru (2021) and Budapest (2023), and full-stack jobs in Mumbai (2021 and 2022).',
        },
        {
          label: 'Where it was React',
          value: 'Two frontend jobs in India, in April and July 2025. In 2020, the to-do app of the test could be in Angular or in React. Montreal (2024) was probably React, because the app used Redux.',
        },
        { label: 'What to ask in the first call', value: '"Which framework does this team use, and which version? Will I write code in it during the interview?"' },
      ],
      practiceLink: { label: 'Angular, React and Vue, compared for an interview', path: '/javascript/trivia/js-angular-vs-react-vs-vue' },
      processLink: { label: 'See the first call in the process', fragment: 'morgan-stanley-interview-process-1-stage-first-call' },
    },
    {
      id: 'a-finished-part-that-grows',
      kicker: 'Round decoder',
      title: 'Your first version works. What comes next?',
      lede: [
        'In April 2025, a candidate built a carousel. Later, the feedback said that they had not thought of accessibility, although nobody had mentioned it during the interview. So bring it up yourself, before you say that you are done.',
        'Our plan for 45 minutes: a list of restaurants with three buttons, "All", "Open now" and "Garden".',
      ],
      facts: [
        { label: 'Minutes 1 to 5 (ask)', value: 'Write down what a click does, what the user sees, and what you leave out.' },
        {
          label: 'Minutes 6 to 20 (the smallest version)',
          value:
            'One state is enough, and the list follows from it:\n```\n' +
              'const tests = {\n' +
              '  all: () => true,\n' +
              '  open: (place) => place.openNow,\n' +
              '  garden: (place) => place.garden,\n' +
              '};\n' +
              'const [filter, setFilter] = useState(\'all\');\n' +
              'const shown = places.filter(tests[filter]);\n' +
              '```',
        },
        {
          label: 'Minutes 21 to 27 (without a mouse)',
          value:
            'Use real buttons, say which one is on, and announce the new number:\n```\n' +
              '<button\n' +
              '  aria-pressed={filter === \'open\'}\n' +
              '  onClick={() => setFilter(\'open\')}\n' +
              '>\n' +
              '  Open now\n' +
              '</button>\n' +
              '<p role="status">{shown.length} places</p>\n' +
              '```\nA screen reader then says how many restaurants match.',
        },
        {
          label: 'Minutes 28 to 33 (what can go wrong)',
          value: 'A list that is still loading, a very long name, and no result. With no result, show a sentence and a button that removes the filter.',
        },
        {
          label: 'Minutes 34 to 45 (the next request)',
          value: 'It can be a second filter, 5,000 places, or a link that keeps the filter. Say which line has to change before you write it. For the link, the filter moves from the state into the URL. The line that computes `shown` stays the same, but check the value first: an unknown one becomes `all`.',
        },
        { label: 'With only 20 minutes', value: 'Take 3 minutes to ask, 12 for the smallest version and 5 for the keyboard. Only talk about the rest.' },
      ],
      practiceLink: { label: 'A table in React that loads its rows from an API', path: '/react/coding/react-sortable-api-table' },
      processLink: { label: 'See the technical interviews in the process', fragment: 'morgan-stanley-interview-process-1-stage-technical-interviews' },
    },
    {
      id: 'full-stack-title',
      kicker: 'Round decoder',
      title: 'A full-stack job: how much of it is frontend?',
      lede: ['Of five full-stack accounts that describe their interviews, two name no frontend question at all.'],
      facts: [
        {
          label: 'No frontend question',
          value: 'Mumbai in April 2026: five interviews, on algorithms, SQL, system design, Spring Boot and Kafka. India in January 2024: algorithms and class design.',
        },
        {
          label: 'One part of it',
          value: 'Budapest in December 2025, for about 40 minutes of a two-hour interview. Mumbai in October 2021, in one interview of several. Montreal in December 2024, with a Redux app and hoisting.',
        },
        {
          label: 'Three questions for the recruiter',
          value: '"Is there an interview on frontend? May I solve the algorithms in JavaScript? Is there an online test, and which parts does it have?"',
        },
      ],
      practiceLink: { label: 'The best day to buy and the best day to sell', path: '/javascript/coding/js-best-time-to-buy-and-sell-stock' },
      processLink: { label: 'See three interviewers in a row in the process', fragment: 'morgan-stanley-interview-process-2-stage-three-interviewers-in-a-row' },
    },
    {
      id: 'the-talk-with-a-director',
      kicker: 'Round decoder',
      title: 'The talk with a manager or a director',
      lede: [
        'It comes near the end. No frontend account gives a question from it, so the questions here were asked in interviews for backend, Java and summer jobs at the bank.',
      ],
      facts: [
        {
          label: 'Your project, as a drawing',
          value: 'In Mumbai in 2026, a full-stack candidate explained the architecture of their project. Draw yours with five boxes, and explain it in five minutes.',
        },
        {
          label: 'Why this bank',
          value: 'Ask the recruiter whom your team works for: traders, private clients or fund managers. Then say what you would like to build for these people. Look up the price of the share on the evening before.',
        },
        { label: 'Why you leave', value: 'Say what the new job has that no team in your company can offer.' },
      ],
      practiceLink: { label: 'How to tell a story about your work (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the director and HR in the process', fragment: 'morgan-stanley-interview-process-1-stage-director-and-hr' },
      drill: {
        note: 'These four are not in the question list above. They also come from the accounts, in our words.',
        questions: [
          { id: 'why-this-bank', text: 'Why Morgan Stanley, and what do you know about the bank and its share?', source: 'Backend, November 2025', kind: 'view' },
          { id: 'why-leave', text: 'Why do you want to leave, and why not change to another team in your company?', source: 'Java, April 2024', kind: 'view' },
          { id: 'uncomfortable-at-work', text: 'Tell us about a situation at work that made you uncomfortable.', source: 'Summer analyst, November 2022' },
          { id: 'your-way-is-better', text: 'Your manager wants one way, and you think that yours is better. What do you do?', source: 'Summer intern, November 2020', kind: 'approach' },
        ],
        checks: ['The story takes two minutes or less.', 'It names no customer and no confidential number.'],
        viewChecks: ['I can say it in one minute.', 'It has one reason that is true only for this job.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your job',
    intro: 'The advice is ours, not Morgan Stanley\'s.',
    items: [
      {
        title: 'Angular jobs',
        description: 'In four accounts, from 2021 to 2026, the framework was Angular. Two candidates built something small: a list from an API, or two directives. The other two had questions on Angular and JavaScript, and then algorithms.',
        practiceFocus: 'The carousel, the list from an API, directives, ngOnInit, promises, call and bind, and the brackets. Days 1 to 5 of the plan.',
      },
      {
        title: 'React and general frontend jobs',
        description: 'Ten accounts. JavaScript is in six of them, an algorithm in four, and a build in two: the carousel (2025) and the to-do app (2020). Nobody reports a question on React hooks, but we would prepare them: a free page is on day 2 of the plan. Unless you are senior, do the design questions last.',
        practiceFocus: 'The carousel, the list from an API, promises, call and bind, and then the brackets. Days 1 to 6 of the plan.',
      },
      {
        title: 'Full-stack jobs',
        description: 'Seven accounts. Five name algorithms or short coding problems, and four name some frontend work.',
        practiceFocus: 'The stock, the small cache, the linked list and XOR, then the list from an API. Days 2 and 5 of the plan.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro: 'The first question and each locked one has a guide. The tasks, names and data in them are ours, and we ran the code.',
    itemListName: 'Morgan Stanley frontend interview answer guides',
    items: [
      {
        id: 'the-picture-that-comes-late',
        title: 'A carousel is one number',
        statement: 'An advert for a flat has eight photos. They are in a row as small buttons, and a click on one of them shows this photo large.',
        whatThisMeasures: 'A good answer has very little state. It also works on a slow network, without a mouse, and for somebody who cannot see the photos.',
        clarifyFirst: ['Is there a small file and a large file for each photo?', 'Can photos be added or removed while the page is open?'],
        strongAnswer: [
          'Decide on the state first. In an advert, the photos stay the same, so one number is enough: `index`. Only a list that changes needs the `id` of the photo. The large photo and its title both come from `photos[index]`.',
          'Write the small photos as buttons, so that the keyboard works. The `alt` text is the name of the button, and `aria-current` tells a screen reader which one is chosen:\n```\n' +
              '{photos.map((photo, i) => (\n' +
              '  <button\n' +
              '    key={photo.id}\n' +
              '    aria-current={i === index}\n' +
              '    onClick={() => setIndex(i)}\n' +
              '  >\n' +
              '    <img src={photo.small} alt={photo.title} />\n' +
              '  </button>\n' +
              '))}\n' +
              '```',
          'For two more buttons, Next and Back, use `(index + 1) % n` and `(index - 1 + n) % n`, where `n` is `photos.length`.',
          'On a slow connection, the title changes at once, but the browser keeps the old picture until the new file has arrived. In our test, "Balcony" stood under the photo of the kitchen for 0.7 seconds.',
          'So give the large photo a `key`: React then creates a new `img` for each photo. Until the large file is there, the small one is its background. The browser already has this file, so it does not matter which photo the user jumps to:\n```\n' +
              'const shown = photos[index];\n' +
              '\n' +
              '<img\n' +
              '  key={shown.id}\n' +
              '  src={shown.large}\n' +
              '  alt={shown.title}\n' +
              '  width="800"\n' +
              '  height="600"\n' +
              '  style={{\n' +
              '    background: `url("${shown.small}") center / cover`,\n' +
              '  }}\n' +
              '/>\n' +
              '<p role="status">\n' +
              '  Photo {index + 1} of {photos.length}: {shown.title}\n' +
              '</p>\n' +
              '```\n`width` and `height` keep the space, so the page does not jump.',
          'The line with `role="status"` is on the page from the start, and only its text changes. So a screen reader says "Photo 3 of 8: Balcony" after a click. If a large file is missing, save its number in `onError`, and show a sentence in its place.',
          'In Angular, the rest is the same, and `track` does the work of the `key`. This loop has one entry:\n```\n' +
              'index = signal(0);\n' +
              '\n' +
              '@for (shown of [photos[index()]]; track shown.id) {\n' +
              '  <img [src]="shown.large" [alt]="shown.title" />\n' +
              '}\n' +
              '```',
        ],
        commonMiss: 'It works with the mouse, and you stop there. Then a small photo without `alt` is a button without a name, and a user who cannot see the page does not learn that the large photo has changed.',
        resourceLabel: 'What a key does for React (free)',
        resourcePath: '/react/trivia/react-keys-in-lists',
      },
      {
        id: 'one-list-two-frameworks',
        title: 'One small list, in Angular and in React',
        statement: 'An evening school shows its courses, with the free places in each one. The address `/api/courses` returns the list. Write one component that loads it and shows it.',
        whatThisMeasures: 'The hard part is a server that is slow or fails. The list itself is easy.',
        clarifyFirst: ['Which version of Angular or React does the team use?', 'How many courses are there: twenty, or twenty thousand?'],
        strongAnswer: [
          '**For both.** Begin with the states, before the markup. One value holds exactly one of them, so the page never shows two of them together:\n```\n' +
              'type View =\n' +
              '  | { state: \'loading\' }\n' +
              '  | { state: \'failed\' }\n' +
              '  | { state: \'ready\'; courses: Course[] };\n' +
              '```\nThe line with `role="status"` stays on the page, and only its text changes. If it came in together with its text, many screen readers would not read it. An empty list is a good answer and not an error, so the line then says "Courses this week: none". Now read only your half: three points for Angular, or two for React.',
          '**Angular, the template.** It has one branch for each state:\n```\n' +
              '@Component({\n' +
              '  selector: \'app-courses\',\n' +
              '  template: `\n' +
              '    @let view = list();\n' +
              '    <h2 #title tabindex="-1">Courses</h2>\n' +
              '    <p role="status">\n' +
              '      @if (view.state === \'loading\') {\n' +
              '        Loading courses…\n' +
              '      } @else if (view.state === \'ready\') {\n' +
              '        Courses this week: {{ view.courses.length || \'none\' }}\n' +
              '      }\n' +
              '    </p>\n' +
              '    @if (view.state === \'failed\') {\n' +
              '      <p role="alert">The list did not load.</p>\n' +
              '      <button (click)="load(); title.focus()">\n' +
              '        Try again\n' +
              '      </button>\n' +
              '    } @else if (view.state === \'ready\' && view.courses.length) {\n' +
              '      <ul>\n' +
              '        @for (c of view.courses; track c.id) {\n' +
              '          <li>{{ c.name }}: {{ c.free }} places</li>\n' +
              '        }\n' +
              '      </ul>\n' +
              '    }\n' +
              '  `,\n' +
              '})\n' +
              '```',
          '**Angular, the class.** `takeUntilDestroyed` cancels the request when the user leaves the page. It needs the `DestroyRef` here, because `load` also runs after a click:\n```\n' +
              'export class Courses {\n' +
              '  private http = inject(HttpClient);\n' +
              '  private destroyRef = inject(DestroyRef);\n' +
              '  private request?: Subscription;\n' +
              '  list = signal<View>({ state: \'loading\' });\n' +
              '\n' +
              '  constructor() {\n' +
              '    this.load();\n' +
              '  }\n' +
              '\n' +
              '  load() {\n' +
              '    this.request?.unsubscribe();\n' +
              '    this.list.set({ state: \'loading\' });\n' +
              '    this.request = this.http\n' +
              '      .get<Course[]>(\'/api/courses\')\n' +
              '      .pipe(takeUntilDestroyed(this.destroyRef))\n' +
              '      .subscribe({\n' +
              '        next: (courses) =>\n' +
              '          this.list.set({ state: \'ready\', courses }),\n' +
              '        error: () => this.list.set({ state: \'failed\' }),\n' +
              '      });\n' +
              '  }\n' +
              '}\n' +
              '```\nIn an older project, the app config must also call `provideHttpClient()`. Since version 22, `httpResource` is stable and can replace most of this class.',
          '**Angular, with 5,000 courses.** The server sends 20 at a time, and also the number of all courses, `total`:\n```\n' +
              'page = signal(1);\n' +
              'pages = signal(1);\n' +
              '\n' +
              'goTo(page: number) {\n' +
              '  this.page.set(page);\n' +
              '  this.load();\n' +
              '}\n' +
              '\n' +
              '// In load(), change the call of get() and next():\n' +
              '.get<{ total: number; courses: Course[] }>(\n' +
              '  \'/api/courses\', { params: { page: this.page() } })\n' +
              '\n' +
              'next: ({ total, courses }) => {\n' +
              '  this.pages.set(Math.ceil(total / 20));\n' +
              '  this.list.set({ state: \'ready\', courses });\n' +
              '},\n' +
              '```\nThe first line of `load` is important now. Without it, a slow page 2 arrived after page 3 in our test and replaced it.',
          '**React.** An effect loads the data, and `AbortController` cancels the old request:\n```\n' +
              'const [view, setView] = useState({ state: \'loading\' });\n' +
              'const [attempt, setAttempt] = useState(1);\n' +
              'const title = useRef(null);\n' +
              '\n' +
              'useEffect(() => {\n' +
              '  const stop = new AbortController();\n' +
              '  fetch(\'/api/courses\', { signal: stop.signal })\n' +
              '    .then((answer) => {\n' +
              '      if (!answer.ok) throw new Error(\'failed\');\n' +
              '      return answer.json();\n' +
              '    })\n' +
              '    .then((courses) => {\n' +
              '      setView({ state: \'ready\', courses });\n' +
              '    })\n' +
              '    .catch(() => {\n' +
              '      if (stop.signal.aborted) return;\n' +
              '      setView({ state: \'failed\' });\n' +
              '    });\n' +
              '  return () => stop.abort();\n' +
              '}, [attempt]);\n' +
              '\n' +
              'function tryAgain() {\n' +
              '  title.current.focus();\n' +
              '  setView({ state: \'loading\' });\n' +
              '  setAttempt(attempt + 1);\n' +
              '}\n' +
              '```\nThe markup shows one state at a time:\n```\n' +
              'const { state, courses } = view;\n' +
              '\n' +
              'return (\n' +
              '  <>\n' +
              '    <h2 ref={title} tabIndex={-1}>Courses</h2>\n' +
              '    <p role="status">\n' +
              '      {state === \'loading\' && \'Loading courses…\'}\n' +
              '      {state === \'ready\' &&\n' +
              '        `Courses this week: ${courses.length || \'none\'}`}\n' +
              '    </p>\n' +
              '    {state === \'failed\' && (\n' +
              '      <div role="alert">\n' +
              '        <p>The list did not load.</p>\n' +
              '        <button onClick={tryAgain}>Try again</button>\n' +
              '      </div>\n' +
              '    )}\n' +
              '    {state === \'ready\' && courses.length > 0 && (\n' +
              '      <ul>\n' +
              '        {courses.map(({ id, name, free }) => (\n' +
              '          <li key={id}>{name}: {free} places</li>\n' +
              '        ))}\n' +
              '      </ul>\n' +
              '    )}\n' +
              '  </>\n' +
              ');\n' +
              '```',
          '**React, with 5,000 courses.** The server sends 20 at a time, and also `total`. `goTo` shows the loading text, or the old rows stay under the new page number:\n```\n' +
              'const [page, setPage] = useState(1);\n' +
              '\n' +
              'function goTo(next) {\n' +
              '  setView({ state: \'loading\' });\n' +
              '  setPage(next);\n' +
              '}\n' +
              '```\nIn the effect, add `?page=${page}` to the address and `page` to the list at the end. Read `{ total, courses }` from the answer, and save `Math.ceil(total / 20)`.',
          '**For both.** With pages, the status line says "Page 2 of 250", and two buttons call `goTo`. Disable Back on the first page and Next on the last. After a click on Try again, the button is gone, and the focus with it. So the code moves the focus to the heading, which needs `tabindex="-1"` for this.',
        ],
        commonMiss: 'The page goes blank after a 500. `fetch` does not reject here, so without `if (!answer.ok)` the error object of the server arrives as if it were the list.',
        resourceLabel: 'What really cancels a request in Angular (free)',
        resourcePath: '/angular/trivia/angular-http-what-actually-cancels-request',
      },
      {
        id: 'three-cities-four-methods',
        title: 'Three promises, four methods: a quiz',
        statement: 'A page asks for the weather in three cities. Oslo answers after 30 ms, Rome after 20 ms, and Lima fails after 10 ms. Write down what `all`, `allSettled`, `race` and `any` give you, and when. Then compare.',
        whatThisMeasures: 'Many people know the four names. Fewer know what happens to the other requests when one of them fails.',
        clarifyFirst: ['May the page show two cities when the third one fails?'],
        strongAnswer: [
          '`Promise.all` rejects after 10 ms with the error of Lima. The other two requests continue, but you do not get their results from it.',
          '`Promise.allSettled` waits for 30 ms and gives one object for each city, in the order of your list. It fits a page that can show two cities and say which one is missing:\n```\n' +
              'const names = [\'Oslo\', \'Rome\', \'Lima\'];\n' +
              'const answers = await Promise.allSettled(\n' +
              '  names.map((name) => getWeather(name)),\n' +
              ');\n' +
              'const good = answers\n' +
              '  .filter((answer) => answer.status === \'fulfilled\')\n' +
              '  .map((answer) => answer.value);\n' +
              'const failed = names\n' +
              '  .filter((_, i) => answers[i].status === \'rejected\');\n' +
              '```\n`getWeather` has to throw when `ok` is false. Otherwise a 500 counts as fulfilled.',
          '`Promise.race` takes the first one that finishes, good or bad. Here, this is the error after 10 ms.',
          '`Promise.any` takes the first good answer, which is Rome after 20 ms. It rejects only when all of them fail, with an `AggregateError`.',
          'With an empty list, `all` and `allSettled` give `[]`, `any` rejects at once, and `race` never finishes.',
          'In a chain of `then`, a `catch` at the end gets an error from any step before it. After it, the chain goes on as normal, so throw again if the caller must know.',
          'None of the four stops a request. To cancel one, give `fetch` a signal, for example `AbortSignal.timeout(3000)`.',
        ],
        commonMiss: 'The code has an `await` inside a loop, so each city waits for the one before it. Start all requests first, and then wait for them together.',
        resourceLabel: 'Promises, and async and await (free)',
        resourcePath: '/javascript/trivia/js-promises-async-await',
      },
      {
        id: 'the-kettle-and-the-cup',
        title: 'call, bind and an arrow function: four lines, four answers',
        statement:
          'What does each of the four numbered lines return? Write down your answers before you read on:\n```\n' +
            'const kettle = {\n' +
            '  label: \'kettle\',\n' +
            '  show() { return this.label; },\n' +
            '  later() { return () => this.label; },\n' +
            '};\n' +
            'const cup = { label: \'cup\' };\n' +
            '\n' +
            'kettle.show.call(cup);              // 1\n' +
            'kettle.later.call(cup)();           // 2\n' +
            'kettle.later().call(cup);           // 3\n' +
            'kettle.show.bind(kettle).call(cup); // 4\n' +
            '```',
        whatThisMeasures: 'Your answers show whether you have a rule for `this` or only guess.',
        clarifyFirst: ['Does this code run in strict mode, for example in a module?'],
        strongAnswer: [
          'Line 1 gives "cup". `call` sets `this` for this one call.',
          'Line 2 gives "cup" too. An arrow function has no `this` of its own. It takes the one from the function around it, and there `call` has set it to `cup`.',
          'Line 3 gives "kettle". `later()` runs on the kettle, and the arrow function keeps this value. A `call` on the arrow function changes nothing.',
          'Line 4 gives "kettle". `bind` returns a new function with a fixed `this`, and a later `call` cannot replace it.',
          'Expect a follow-up: `const show = kettle.show; show()`. Now no object is in front of the call. In strict mode, `this` is `undefined`, so reading `label` throws a TypeError. Without strict mode, `this` is the global object, and the result is `undefined`.',
          'The rule behind all of this: for a normal function, look at the call. For an arrow function, look at the function around it, and at how that one was called.',
        ],
        commonMiss: 'You answer "kettle" for line 1, because `show` was written inside `kettle`.',
        resourceLabel: 'What "this" is in a function (free)',
        resourcePath: '/javascript/trivia/js-this-keyword',
      },
      {
        id: 'two-rules-for-long-numbers',
        title: 'What JavaScript does to a long number',
        statement:
          'What do these four lines print, and why?\n```\n' +
            'console.log(0725);\n' +
            'console.log(0795);\n' +
            'console.log(4000000000000000123);\n' +
            'console.log(0777777777777777777777);\n' +
            '```',
        whatThisMeasures: 'Nobody expects the exact digits. You need the rules by which JavaScript reads, stores and prints a number.',
        clarifyFirst: ['Is this a classic script or a module?'],
        strongAnswer: [
          'The first line prints 469. The number begins with a zero and has only digits from 0 to 7, so JavaScript reads it in base 8: 7 × 64 + 2 × 8 + 5.',
          'The second line prints 795. The digit 9 does not exist in base 8, so JavaScript ignores the zero and reads a normal number.',
          'The third line prints 4000000000000000000. A number has 53 bits for its digits, so whole numbers are exact only up to 9007199254740991. This is `Number.MAX_SAFE_INTEGER`, and above it, the last digits are rounded.',
          'The last line needs both rules, and one more. In base 8, it is 2^63 − 1. This is too long for 53 bits, so JavaScript stores 9223372036854775808. It prints only as many digits as it needs to find this number again, and fills up with zeros: 9223372036854776000. From 10^21 on, it prints an exponent.',
          'In strict mode, and so in every module, this code does not run at all. A number like `0725` is a SyntaxError there.',
          'In real work, `JSON.parse` rounds a long id in the same way, so a server should send ids as text. To calculate with one, use `BigInt`.',
        ],
        commonMiss: '`parseInt(id, 10)` does not repair a long id. The result is a normal number again, so the last digits are lost in the same way.',
        resourceLabel: 'What BigInt is for (free)',
        resourcePath: '/javascript/trivia/js-bigint-data-type',
      },
      {
        id: 'three-facts-about-the-reader',
        title: 'Numbered pages or infinite scroll: decide, then explain how',
        statement: 'A library shows 40,000 books, with the newest first. One reader wants to find the book that they saw yesterday, and another one just wants to look around. Which kind of list do you build for each of them?',
        whatThisMeasures: 'Your choice should come from what the user wants to do. A strong answer also says what new entries do to a list.',
        clarifyFirst: ['How often do new entries arrive?'],
        strongAnswer: [
          'The first reader needs a search field before anything else. Below it, take numbered pages, so that they can jump and come back. For the second reader, take infinite scroll.',
          'Numbered pages are links, so write them as links. A link with only `?page=2` would lose the words of the search, so `linkTo` changes only the page:\n```\n' +
              'function linkTo(n) {\n' +
              '  const query = new URLSearchParams(location.search);\n' +
              '  query.set(\'page\', n);\n' +
              '  return `?${query}`;\n' +
              '}\n' +
              '\n' +
              '<nav aria-label="Pages">\n' +
              '  {pages.map((n) => (\n' +
              '    <a\n' +
              '      key={n}\n' +
              '      href={linkTo(n)}\n' +
              '      aria-current={n === page ? \'page\' : undefined}\n' +
              '    >\n' +
              '      {n}\n' +
              '    </a>\n' +
              '  ))}\n' +
              '</nav>\n' +
              '```',
          'For infinite scroll, put a button "Load more" at the end, and let an `IntersectionObserver` press it. It reports only changes, so call `unobserve` and `observe` after each load.',
          'After a few thousand books, the page gets slow. Then keep only the rows near the screen in the DOM (a virtual list). But the search of the browser does not find the other rows.',
          'With pages, the request to the API says "skip three, then give me three". If a new book arrives between two requests, all the others move down by one place:\n```\n' +
              'page 1               9 8 7\n' +
              'book 10 arrives\n' +
              'page 2               7 6 5\n' +
              '```\nBook 7 comes twice.',
          'With a cursor, the request says "three books after number 7", and the answer is 6 5 4. A new book at the top changes nothing. The order must have no ties, so sort by date and then by id.',
          'But the server cannot jump to page 40 with it. So a cursor fits infinite scroll, or a list with only next and back, but not numbered pages.',
          'A reader who comes back from a book expects the same place. With infinite scroll, save the loaded books and the scroll position.',
        ],
        commonMiss: 'Nobody can reach the footer below a list that never ends, so put its links in another place.',
        resourceLabel: 'Write lazy loading yourself, with an observer (free)',
        resourcePath: '/javascript/trivia/js-lazy-loading-intersection-observer',
      },
      {
        id: 'the-lowest-common-parent',
        title: 'Three distances between two components',
        statement: 'A parcel service has one page. A list on the left shows the parcels, and a map on the right shows the chosen one. The header shows how many you have picked. How does each part get its data?',
        whatThisMeasures: 'A good answer takes the smallest tool that works, and says when it is no longer enough.',
        clarifyFirst: ['Should the choice still be there after a reload?'],
        strongAnswer: [
          'Parent and child: the parent passes data down with `input()`, and the child reports a click with `output()`. In an older project, these are `@Input()` and `@Output()`.',
          'If both may change a value, such as the zoom of the map, use `model()`, and the parent writes `[(zoom)]="zoom"`.',
          'The list and the map are siblings, so their closest common parent keeps the chosen parcel. The list reports a click, the parent sets a signal, and the map gets a new input.',
          'The list and the header are far apart. Here, a service holds the value, and only the service can change it:\n```\n' +
              '@Injectable({ providedIn: \'root\' })\n' +
              'export class Picked {\n' +
              '  private readonly ids = signal<number[]>([]);\n' +
              '  readonly count = computed(() => this.ids().length);\n' +
              '\n' +
              '  add(id: number) {\n' +
              '    this.ids.update((old) =>\n' +
              '      old.includes(id) ? old : [...old, id]);\n' +
              '  }\n' +
              '}\n' +
              '```\nThe list calls `add`, and the header reads `count()`. This is only worth it when the data would have to pass through components that do not use it. In an older project, the service has a `BehaviorSubject`, and the template reads it with the `async` pipe.',
          'Why a new array? With `this.ids().push(id)`, the header stayed at 0 after two calls. `push` changes the old array, so the signal does not notice.',
          'If the choice must survive a reload, put the id into the URL.',
        ],
        commonMiss: 'The header stays at 0 while the list counts up, and no error appears. The cause is `providers: [Picked]` in one of the two components, which gives this component a service of its own.',
        resourceLabel: 'Two instances of one service: a real bug (free)',
        resourcePath: '/angular/trivia/angular-hierarchical-dependency-injection-real-bug',
      },
      {
        id: 'one-adds-one-changes',
        title: 'Show and hide, and a percentage: two directives',
        statement: 'The page of a sports club shows an offer only to members, with `*appForMembers`. A table on the same page shows how the prices have changed, and `appPercent` turns 0.034 into 3.4%.',
        whatThisMeasures: 'You show that you know the two kinds of directive, and what Angular gives to each one.',
        clarifyFirst: ['Is the percentage a text, or does the user type it into a field?'],
        strongAnswer: [
          'Say the difference first: a structural directive decides if, and how often, a template becomes DOM. An attribute directive gets an element that is already there.',
          'The first one asks for `TemplateRef`, which is the piece of HTML, and `ViewContainerRef`, which is its place on the page:\n```\n' +
              '@Directive({ selector: \'[appForMembers]\' })\n' +
              'export class ForMembers {\n' +
              '  appForMembers = input.required<boolean>();\n' +
              '  private view = inject(TemplateRef);\n' +
              '  private place = inject(ViewContainerRef);\n' +
              '\n' +
              '  constructor() {\n' +
              '    effect(() => {\n' +
              '      this.place.clear();\n' +
              '      if (this.appForMembers()) {\n' +
              '        this.place.createEmbeddedView(this.view);\n' +
              '      }\n' +
              '    });\n' +
              '  }\n' +
              '}\n' +
              '```\nUse it as `*appForMembers="isMember()"`. The star is a short form: Angular puts the element into an `ng-template` and passes it to the directive.',
          'With `display: none`, the element would keep its state. Here, Angular destroys it.',
          'If the percentage is only text, say that Angular has a pipe for it: `0.034 | percent:\'1.0-1\'`. The directive needs no template. It sets the text and a class on its element:\n```\n' +
              'const percent = new Intl.NumberFormat(\'en\', {\n' +
              '  style: \'percent\',\n' +
              '  maximumFractionDigits: 1,\n' +
              '});\n' +
              '\n' +
              '@Directive({\n' +
              '  selector: \'[appPercent]\',\n' +
              '  host: {\n' +
              '    \'[textContent]\': \'text()\',\n' +
              '    \'[class.below]\': \'appPercent() < 0\',\n' +
              '  },\n' +
              '})\n' +
              'export class Percent {\n' +
              '  appPercent = input.required<number>();\n' +
              '  text = computed(() =>\n' +
              '    percent.format(this.appPercent()));\n' +
              '}\n' +
              '```\nIn the template, this is `<td [appPercent]="0.034"></td>`.',
          'If the user types the percentage, the form should keep 0.034 while the field shows 3.4. This is a job for `ControlValueAccessor`.',
          'A possible next step: show the element five times. The `if` becomes a loop. To pass the number to the template, give `createEmbeddedView` an object as its second argument: `{ $implicit: i }`.',
        ],
        commonMiss: 'The list grows by itself. In our loop version without `clear()`, the number went from 3 to 4, and the page showed 7 lines: the 3 old ones and 4 new ones.',
        resourceLabel: 'What changes the tree, and what does not (free)',
        resourcePath: '/angular/trivia/angular-structural-vs-attribute-directives',
      },
      {
        id: 'one-request-one-slice',
        title: 'A Redux store with one request in it',
        statement: 'This is a page for city tours. The tours come from `/api/tours`, and the header shows how many there are. Keep them in a Redux store.',
        whatThisMeasures: 'The task shows what you put into a store, what you leave out, and how many requests one visit sends.',
        clarifyFirst: ['May I use Redux Toolkit, or do you want plain Redux?'],
        strongAnswer: [
          'The tours belong in the store, because the list and the header read them. The text in a search field does not belong there.',
          'The request is a thunk, which is a function that sends actions while it works:\n```\n' +
              'const loadTours = createAsyncThunk(\n' +
              '  \'tours/load\',\n' +
              '  async () => {\n' +
              '    const answer = await fetch(\'/api/tours\');\n' +
              '    if (!answer.ok) throw new Error(\'failed\');\n' +
              '    return answer.json();\n' +
              '  },\n' +
              '  {\n' +
              '    condition: (_, { getState }) =>\n' +
              '      getState().tours.status !== \'loading\',\n' +
              '  },\n' +
              ');\n' +
              '```',
          'The slice holds the list and one word for the state of the request. You may write `state.status = \'ready\'`, because Redux Toolkit uses Immer, which makes a new object from it:\n```\n' +
              'const tours = createSlice({\n' +
              '  name: \'tours\',\n' +
              '  initialState: { status: \'idle\', items: [] },\n' +
              '  reducers: {},\n' +
              '  extraReducers: (builder) => {\n' +
              '    builder\n' +
              '      .addCase(loadTours.pending, (state) => {\n' +
              '        state.status = \'loading\';\n' +
              '      })\n' +
              '      .addCase(loadTours.fulfilled, (state, action) => {\n' +
              '        state.status = \'ready\';\n' +
              '        state.items = action.payload;\n' +
              '      })\n' +
              '      .addCase(loadTours.rejected, (state) => {\n' +
              '        state.status = \'failed\';\n' +
              '      });\n' +
              '  },\n' +
              '});\n' +
              'const store = configureStore({\n' +
              '  reducer: { tours: tours.reducer },\n' +
              '});\n' +
              '```',
          'The component reads its part of the store and starts the request:\n```\n' +
              'const { status, items } =\n' +
              '  useSelector((state) => state.tours);\n' +
              'const dispatch = useDispatch();\n' +
              '\n' +
              'useEffect(() => {\n' +
              '  dispatch(loadTours());\n' +
              '}, [dispatch]);\n' +
              '```\n`Provider` around the app passes the store on.',
          'Explain `condition`. In development, `StrictMode` runs each effect twice. Without `condition`, our page sent two requests, and with it only one.',
          'Show `idle` in the same way as `loading`, or the page says "No tours" for a moment before the effect runs. After an error, a button calls `dispatch(loadTours())` again.',
        ],
        commonMiss: 'The header says 12 tours, and the list shows 11. This happens when a component copies the tours from the store into its own `useState`, because the copy does not hear about the next change.',
        resourceLabel: 'How a component gets its data from a Redux store (free)',
        resourcePath: '/react/trivia/react-redux-connect-how-it-works',
      },
      {
        id: 'who-owns-this-text',
        title: 'One price cell, without a render',
        statement: 'A table shows 200 shares. The price of one share changes ten times in a second, and nothing else on the page changes. How do you update only this cell?',
        whatThisMeasures: 'This question is about one thing: who may write into an element, React or your own code.',
        clarifyFirst: ['Does another part of the page need the price, for example for a sum?', 'Have you measured that the page is slow?'],
        strongAnswer: [
          'Name the normal way first: if each cell has its own state, React renders one cell and not the whole table.',
          'To do it without React, take a ref and write the text yourself:\n```\n' +
              'function Price({ feed }) {\n' +
              '  const cell = useRef(null);\n' +
              '  useEffect(\n' +
              '    () =>\n' +
              '      feed.subscribe((price) => {\n' +
              '        cell.current.textContent = price;\n' +
              '      }),\n' +
              '    [feed],\n' +
              '  );\n' +
              '  return <td ref={cell} />;\n' +
              '}\n' +
              '```\nAfter ten prices, the page showed the last one, and React had rendered the cell once. The cell is empty until the first price comes, so the feed should send its last price to each new subscriber.',
          '`<td ref={cell} />` has no children in React, so React never writes into it. We also tried `<td ref={cell}>{price} €</td>`, where both write. After our own code had written "99 €", React rendered 11 and 12, but the page still showed "99 €". React had updated its old text nodes, which were no longer on the page.',
          'There is also a way in which React stays in charge. Each cell reads its own price from a store outside React:\n```\n' +
              'function Price({ store, id }) {\n' +
              '  const price = useSyncExternalStore(\n' +
              '    store.subscribe,\n' +
              '    () => store.get(id),\n' +
              '  );\n' +
              '  return <td>{price}</td>;\n' +
              '}\n' +
              '```',
          'If another part of the page needs the value, take the store. For one text in one place, the ref is enough.',
        ],
        commonMiss: 'The first render stops with "Cannot set properties of null". The code wrote to `cell.current` while the component was rendering, and at that moment the ref is still empty. Write to it in an effect.',
        resourceLabel: 'Why a component renders although its props are the same (free)',
        resourcePath: '/react/trivia/react-rerender-decision-and-render',
      },
      {
        id: 'the-answer-from-last-time',
        title: 'A dialog that remembers the last answer',
        statement: 'In a photo album, a dialog asks the user before a photo is deleted. Only one of its two buttons deletes the photo.',
        whatThisMeasures: 'The interviewer sees how much work you leave to the browser, and whether you test the rest.',
        clarifyFirst: ['Does a click outside the dialog mean "no"?'],
        strongAnswer: [
          'Use the `dialog` element. `showModal()` moves the focus into it, makes the page behind it inert, and closes it with Escape:\n```\n' +
              '<dialog id="sure" aria-labelledby="question">\n' +
              '  <form method="dialog">\n' +
              '    <h2 id="question">Delete this photo?</h2>\n' +
              '    <button value="no" autofocus>Keep it</button>\n' +
              '    <button value="yes">Delete it</button>\n' +
              '  </form>\n' +
              '</dialog>\n' +
              '```',
          '`method="dialog"` closes it without a request, and the `value` of the button becomes `dialog.returnValue`. `autofocus` is on the safe button, because some people press Enter at once.',
          'Put it into a promise, so that the calling code is one line:\n```\n' +
              'const sure = document.querySelector(\'#sure\');\n' +
              '\n' +
              'function ask(dialog) {\n' +
              '  dialog.returnValue = \'no\';\n' +
              '  dialog.showModal();\n' +
              '  return new Promise((resolve) => {\n' +
              '    dialog.addEventListener(\'close\', () => {\n' +
              '      resolve(dialog.returnValue === \'yes\');\n' +
              '    }, { once: true });\n' +
              '  });\n' +
              '}\n' +
              '\n' +
              'sure.addEventListener(\'click\', (event) => {\n' +
              '  if (event.target === sure) sure.close();\n' +
              '});\n' +
              '```\nThe caller then writes:\n```\n' +
              'if (await ask(sure)) deletePhoto(id);\n' +
              '```',
          'Explain the first line of `ask`. `returnValue` is still there from the last time. We left the line out, answered "yes" once, opened the dialog again and clicked outside. The second photo was deleted too.',
          'The browser gives a dialog a padding and a border, and a click on them counts as a click outside. So take both away, and give the padding to the form:\n```\n' +
              '#sure { padding: 0; border: 0; }\n' +
              '#sure form { padding: 1.5rem; }\n' +
              '```',
          'After the dialog closes, the browser moves the focus back to where it was. If the button there has disappeared with the photo, set the focus on the heading, as in question 2.',
        ],
        commonMiss: 'With the `open` attribute, the dialog appears, but it is not modal. The user can still click on the page behind it, or reach it with the Tab key.',
        resourceLabel: 'How to make a page accessible (free)',
        resourcePath: '/html/trivia/web-accessibility-make-page-accessible',
      },
      {
        id: 'open-and-close-ten-times',
        title: 'Find a leak: open, close, compare',
        statement: 'A user opens and closes a list of prices all day long, and the tab gets slower every hour. Find the leak.',
        whatThisMeasures: 'You need a method that also works in code that you have never seen.',
        clarifyFirst: ['Does it happen after one certain click?', 'What does the page subscribe to?'],
        strongAnswer: [
          'Open and close the list ten times. One lost list is hard to see, but ten equal ones are easy to find.',
          'In the Memory panel of Chrome, take a heap snapshot, do the ten rounds, and take a second one. Compare the two, and search for "Detached": these elements are no longer on the page, but something still holds them.',
          'The number has to grow with each round. In our test, ten rounds left 510 more nodes, and twenty rounds 1,020.',
          'Select one of these elements and read its retainers, which is the chain of objects that holds it. Here, the chain ends at a function in the `Set` of the price feed. So each new price still writes into every lost list, and this makes the tab slow.',
          '`subscribe` returns a function that ends the subscription, and whoever removes the list has to call it:\n```\n' +
              'function openList(page, feed) {\n' +
              '  const list = document.createElement(\'ul\');\n' +
              '  for (let i = 0; i < 50; i++) {\n' +
              '    list.append(document.createElement(\'li\'));\n' +
              '  }\n' +
              '  page.append(list);\n' +
              '  const stop = feed.subscribe((price) => {\n' +
              '    list.firstChild.textContent = price;\n' +
              '  });\n' +
              '  return function close() {\n' +
              '    list.remove();\n' +
              '    stop();\n' +
              '  };\n' +
              '}\n' +
              '```',
          'Measure again. With `stop()`, the number of nodes was the same after ten and after twenty rounds.',
          'In React, `stop` belongs in the cleanup of `useEffect`. In Angular, `takeUntilDestroyed` does the same for an observable.',
        ],
        commonMiss: 'The task manager of the browser is not enough. Only the growth from round to round counts.',
        resourceLabel: 'Unsubscribe in Angular, pattern by pattern (free)',
        resourcePath: '/angular/trivia/angular-prevent-memory-leaks-unsubscribe-patterns',
      },
      {
        id: 'an-old-price-says-so',
        title: 'A live price: an old number must look old',
        statement:
          'The page of one share shows its price and a field, "Tell me when it reaches 100". Design the path from the server to the screen, and say what the user sees when something breaks. Draw this first:\n```\n' +
            'server: sees every trade\n' +
            '  |\n' +
            '  |-- limit reached? --> notice, once\n' +
            '  v\n' +
            'connection: live or lost; market: open or closed\n' +
            '  |\n' +
            '  v\n' +
            'store: only the newest price\n' +
            '  |\n' +
            '  |-- 4 times a second\n' +
            '  v\n' +
            'price on the page, grey when lost\n' +
            '```',
        whatThisMeasures: 'The user must see at every moment how old the price is. A good design begins with this.',
        clarifyFirst: ['How fast must a new price be on the screen: in one second, or in a tenth of a second?', 'Must the notice also come when the page is closed?'],
        strongAnswer: [
          'Our plan has 45 minutes, and the first 5 are for the questions above.',
          'Minutes 6 to 15, the data and its states: each message has a price, the time of the trade, and whether the market is open. One function decides what the page says:\n```\n' +
              'function lineState(lastArrival, now, marketOpen) {\n' +
              '  if (now - lastArrival > 10_000) return \'lost\';\n' +
              '  return marketOpen ? \'live\' : \'closed\';\n' +
              '}\n' +
              '```\nCall it once a second with a timer, because a dead connection sends nothing that could start it. `lastArrival` is the time on this computer when the last message came in. The time of the trade does not help, because the clock of a laptop can be wrong.',
          'Minutes 16 to 35, the path: only the server sends prices, so Server-Sent Events are enough (question 19).',
          'Nobody can read 50 prices in a second. So the store keeps only the newest one, and the page writes it about four times a second.',
          'The notice: the browser sends the limit to the server with a POST. The server sees every trade, also when the page is closed, and compares it with the trade before:\n```\n' +
              'const reached = (before, now, limit) =>\n' +
              '  before < limit ? now >= limit : now <= limit;\n' +
              '```\nWith `now === limit`, a jump from 99.80 to 100.40 would bring no notice. Send the notice once, and then delete the limit. If the price already stands on the limit when the user sets it, send the notice at once. An open page shows the notice. A closed one needs an email, or a web push if the user has allowed it.',
          'Minutes 36 to 45, what can break: a quiet share looks like a lost connection. So the server sends a short message every few seconds, also at night.',
          'After a break, `EventSource` connects again. But it gives up after an error such as 503, so open a new one when its `readyState` is 2. Then ask for the last price with a normal request. If two prices arrive, keep the one with the later time.',
        ],
        commonMiss: 'The price looks normal, although the page has had no connection for ten minutes.',
        resourceLabel: 'Server-Sent Events and WebSocket, compared (free)',
        resourcePath: '/javascript/trivia/sse-vs-websocket-real-time',
      },
      {
        id: 'a-template-has-a-version',
        title: 'Forms from templates: the template is data',
        statement: 'A city office has 60 forms, such as "new address" or "new dog". The people in the office change them, without a developer and without a release. Design the system.',
        whatThisMeasures: 'The hard part is the day when somebody changes a form that a user is filling in. Your design has to survive it.',
        clarifyFirst: ['Can one field depend on another one?', 'Does a user need two minutes for a form, or two days?'],
        strongAnswer: [
          'A template is JSON, and it holds no code:\n```\n' +
              'const template = {\n' +
              '  id: \'new-address\',\n' +
              '  version: 3,\n' +
              '  fields: [\n' +
              '    {\n' +
              '      name: \'street\',\n' +
              '      label: \'Street\',\n' +
              '      type: \'text\',\n' +
              '      rules: { required: true, longest: 60 },\n' +
              '    },\n' +
              '  ],\n' +
              '};\n' +
              '```',
          'In the browser, each `type` has its component: text, date, choice. A new form needs no release, but a new type does.',
          'The browser knows the rules by their names, and the server checks everything again. A server in JavaScript uses the same small module. In Java, write the rules again, and test both with the same examples:\n```\n' +
              'const rules = {\n' +
              '  required: (text, on) =>\n' +
              '    !on || text.trim() ? \'\' : \'Please fill this in.\',\n' +
              '  longest: (text, most) =>\n' +
              '    text.length <= most ? \'\' : `At most ${most} letters.`,\n' +
              '};\n' +
              '\n' +
              'function check(field, text) {\n' +
              '  for (const name of Object.keys(field.rules)) {\n' +
              '    if (!rules[name]) return \'Please reload this page.\';\n' +
              '    const problem = rules[name](text, field.rules[name]);\n' +
              '    if (problem) return problem;\n' +
              '  }\n' +
              '  return \'\';\n' +
              '}\n' +
              '```\nThe first line in the loop is for an old tab that gets a rule which it does not know.',
          'If one field depends on another one, this is data as well: a `showIf` with the name of the other field and the value that it needs. The server works out by itself which fields were hidden, and drops their values.',
          'Now the hard case. A user opens version 3, and the office publishes version 4. The draft keeps `version: 3`, and the server checks it with the rules of version 3. If the law needs version 4, load it, keep the answers with the same `name`, and show which fields are new.',
        ],
        commonMiss: 'A template holds code, such as `"check": "value > 18"`, and the page runs it with `eval`. Everybody who edits a template can then run code in the browser of every user.',
        resourceLabel: 'What a Content Security Policy blocks (free)',
        resourcePath: '/javascript/trivia/web-content-security-policy',
      },
      {
        id: 'one-pass-with-the-lowest-price',
        title: 'Buy low, sell high: one pass',
        statement: 'The prices of five days are 8, 3, 6, 2 and 4. Find the best day to buy and a later day to sell.',
        whatThisMeasures: 'One pass through the list is enough, if you see it.',
        clarifyFirst: ['What should I return if the price only falls?'],
        strongAnswer: [
          'Keep the day with the lowest price so far. For each day, ask what you would earn if you sold now:\n```\n' +
              'function oneTrade(prices) {\n' +
              '  let low = 0;\n' +
              '  let best = { buy: null, sell: null, profit: 0 };\n' +
              '  prices.forEach((price, day) => {\n' +
              '    const profit = price - prices[low];\n' +
              '    if (profit > best.profit) {\n' +
              '      best = { buy: low, sell: day, profit };\n' +
              '    }\n' +
              '    if (price < prices[low]) low = day;\n' +
              '  });\n' +
              '  return best;\n' +
              '}\n' +
              '```\nHere, you buy on day 1 and sell on day 2 (days count from 0), with a profit of 3.',
          'If the price only falls, `profit` stays 0 and both days stay `null`.',
          'If more trades are allowed, keep two numbers for each trade. `sold` is the best result after the sale, and `hold` is the best one while you own the share:\n```\n' +
              'const sold = Array(trades + 1).fill(0);\n' +
              'const hold = Array(trades + 1).fill(-Infinity);\n' +
              'for (const price of prices) {\n' +
              '  for (let t = 1; t <= trades; t++) {\n' +
              '    sold[t] = Math.max(sold[t], hold[t] + price);\n' +
              '    hold[t] = Math.max(hold[t], sold[t - 1] - price);\n' +
              '  }\n' +
              '}\n' +
              '```\nThe answer is `sold[trades]`. With two trades, our list gives 5: from 3 to 6, and from 2 to 4. The work is days times trades. With no limit, add up every rise from one day to the next.',
        ],
        commonMiss: 'You take the highest price minus the lowest one. In our list, this is 8 − 2 = 6, but the 8 comes before the 2.',
        resourceLabel: 'The next warmer day, for each day of a list (free)',
        resourcePath: '/javascript/coding/js-next-greater-and-daily-temperatures',
      },
      {
        id: 'a-map-remembers-the-order',
        title: 'A small cache in one Map',
        statement: 'A page keeps the charts that a user opened last, at most two. The user opens gold, then oil, then gold again, and then tin. Which chart has to go?',
        whatThisMeasures: 'A simple solution searches for the oldest entry. A better one already knows where it is.',
        clarifyFirst: ['What should `get` return for a key that is not there?'],
        strongAnswer: [
          'In a `Map`, a new key always goes to the end. So the first key is the oldest one, and you need no second list:\n```\n' +
              'function createCache(limit) {\n' +
              '  const entries = new Map();\n' +
              '  return {\n' +
              '    get(key) {\n' +
              '      if (!entries.has(key)) return undefined;\n' +
              '      const value = entries.get(key);\n' +
              '      entries.delete(key);\n' +
              '      entries.set(key, value);\n' +
              '      return value;\n' +
              '    },\n' +
              '    set(key, value) {\n' +
              '      entries.delete(key);\n' +
              '      entries.set(key, value);\n' +
              '      if (entries.size > limit) {\n' +
              '        entries.delete(entries.keys().next().value);\n' +
              '      }\n' +
              '    },\n' +
              '  };\n' +
              '}\n' +
              '```',
          '`get` takes the entry out and adds it again, so it is then the last one in the `Map`.',
          'After gold and oil, reading gold gives the order oil, gold. Then tin comes in, the cache has three entries, and oil goes out.',
          'If you may not use the order of `Map`, take an object to find an entry, and a doubly linked list for the order.',
        ],
        commonMiss: 'The chart that the user has just saved disappears first. A plain `set` on an old key changes the value but not its place, so `set` has to delete the key before.',
        resourceLabel: 'Map or plain object, compared (free)',
        resourcePath: '/javascript/trivia/js-map-vs-object',
      },
      {
        id: 'a-running-total-of-xor',
        title: 'XOR: a running total that you can undo',
        statement: 'The list is [6, 3, 5, 5, 1], and the value is 3. The answer is 3, because the run 3, 5, 5 has this XOR, and no longer run has it.',
        whatThisMeasures: 'The interviewer wants to see one pass, and not a search over all runs.',
        clarifyFirst: ['Do you want the length, or the run itself?'],
        strongAnswer: [
          'XOR (`^`) gives 0 where two bits are equal, and 1 where they differ. So `5 ^ 5` is 0, and you can undo a part of a total.',
          'Go from left to right with a running total. Here, the totals are 6, 5, 0, 5 and 4.',
          'The XOR of a run is the total at its end, combined with the total before its start. So the earlier total that you need is `total ^ target`.',
          'Save only the first place of each total in a `Map`, because the earliest start gives the longest run:\n```\n' +
              'function longestRun(numbers, target) {\n' +
              '  const firstPlace = new Map([[0, 0]]);\n' +
              '  let total = 0;\n' +
              '  let best = 0;\n' +
              '  numbers.forEach((number, i) => {\n' +
              '    total ^= number;\n' +
              '    const start = firstPlace.get(total ^ target);\n' +
              '    if (start !== undefined) {\n' +
              '      best = Math.max(best, i + 1 - start);\n' +
              '    }\n' +
              '    if (!firstPlace.has(total)) {\n' +
              '      firstPlace.set(total, i + 1);\n' +
              '    }\n' +
              '  });\n' +
              '  return best;\n' +
              '}\n' +
              '```\n`[0, 0]` means "nothing taken yet". Without it, you miss each run that begins with the first number.',
          '`^` works with 32 bits. For numbers from 2^32 on, take `BigInt`, with `0n` as first total and first key.',
        ],
        commonMiss: 'A window that grows and shrinks does not work here. A new number can make the XOR larger or smaller, so you do not know which end to move.',
        resourceLabel: 'Map and Set, compared (free)',
        resourcePath: '/javascript/trivia/js-map-set-get',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Morgan Stanley frontend interview preparation plan',
    intro: 'Tasks marked with (Premium) and all locked questions need Premium. Plan about two hours for each day.',
    days: [
      {
        day: 'Day 1',
        focus: 'An image carousel: build question 1 in the framework of your job. Then use it without a mouse, and on a slow connection.',
        artifact: 'A carousel that passes both tests.',
        practice: [
          { label: 'How to make a page accessible', path: '/html/trivia/web-accessibility-make-page-accessible' },
          { label: 'A carousel in React that starts again after the last picture (Premium)', path: '/react/coding/react-looping-image-carousel' },
          { label: 'An image slider in Angular (Premium)', path: '/angular/coding/angular-image-slider-starter' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'A list, and the basics of your framework: build the list from an API, with loading, error and empty. For Angular, explain directives, new features and ngOnInit aloud. For React, explain the virtual DOM, the store and the hooks that you use.',
        artifact: 'A small app that also works when the server fails.',
        practice: [
          { label: 'A list with loading, error and empty states, in React', path: '/react/coding/react-fetch-list-states' },
          { label: 'How to write a directive, with examples that run', path: '/angular/trivia/angular-custom-directive' },
          { label: 'What is new in Angular, version by version', path: '/angular/trivia/angular-latest-features' },
          { label: 'React hooks: which ones, and when', path: '/react/trivia/react-hooks-youve-used' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'A build against the clock, and CSS: do the 45-minute plan for the restaurants. Then explain CSS position aloud, and build a gallery that fits a phone.',
        artifact: 'One small app, and one page for all screens.',
        practice: [
          { label: 'A badge on the corner of a card, with position', path: '/css/coding/css-positioning-badge' },
          { label: 'A gallery with two to four columns', path: '/css/coding/css-grid-card-gallery' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'JavaScript output and promises: do promises, call and bind, the long number, hoisting, closures and capturing. Write your answers first, and then run the code.',
        artifact: 'One page with your rules.',
        practice: [
          { label: 'call, apply and bind, compared', path: '/javascript/trivia/js-call-apply-bind' },
          { label: 'Promise.all and its relatives, compared', path: '/javascript/trivia/js-promise-combinators-all-allsettled-race-any' },
          { label: 'Write Promise.all by hand (Premium)', path: '/javascript/coding/js-promise-all' },
        ],
      },
      {
        day: 'Day 5',
        focus: 'Algorithms in JavaScript: write the brackets first. Then write the stock and the small cache, which come from other jobs. For a full-stack job, add the linked list and XOR. For an online test, add the best value under a limit and the water between walls.',
        artifact: 'One function that works for each task.',
        practice: [
          { label: 'Brackets that open and close in the right order', path: '/javascript/coding/js-valid-parentheses' },
          { label: 'The best day to buy and the best day to sell', path: '/javascript/coding/js-best-time-to-buy-and-sell-stock' },
          { label: 'A cache that forgets the oldest entry', path: '/javascript/coding/js-create-lru-cache' },
          { label: 'The water that stays between columns after the rain (Premium)', path: '/javascript/coding/js-trapping-rain-water' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'One design in 45 minutes: choose the live price for a senior job, or a long list for other jobs. Draw it, and explain it aloud.',
        artifact: 'One drawing, with a list of what can break.',
        practice: [
          { label: 'Plan a list that loads more while you scroll', path: '/system-design/infinite-scroll-list' },
          { label: 'Plan a chart that gets many values in a second (Premium)', path: '/system-design/live-chart-high-frequency-updates' },
        ],
      },
      {
        day: 'Day 7',
        focus: 'Your project and your reasons: draw your project. Then answer aloud the four behavioural questions from the question list, and the four under "The talk with a manager or a director".',
        artifact: 'A drawing with five boxes, and two stories of about two minutes.',
        practice: [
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
        question: 'How many interviews does a frontend candidate have at Morgan Stanley?',
        answer: 'In India in April 2025, one candidate had two interviews. In Budapest in 2023, there were four parts, and two of them were technical. The senior candidate from 2020 had a test and four interviews.',
      },
      { question: 'How long does the whole process take?', answer: 'In Budapest, a frontend candidate needed three weeks (April 2025), and a full-stack candidate three months (December 2025).' },
      {
        question: 'Which platform is used for the online test?',
        answer: 'The older frontend tests were on HackerRank. A test for interns in September 2026 was on SHL, with code to debug, aptitude questions and two coding problems.',
      },
      {
        question: 'Do I need algorithms for a frontend job?',
        answer: 'Yes, prepare a few. Of the 14 frontend accounts, eight name JavaScript, six an algorithm and four a small build. Budapest had a task with a stack in 2021, live algorithms in 2023 and the brackets in 2025. A candidate in Navi Mumbai in 2025 had algorithms too. The stock and the small cache have the most reports (seven and six). Only one of each is from a full-stack job, and none from a frontend job. Both have a free task below.',
      },
      {
        question: 'Is there a system design interview?',
        answer: 'For frontend jobs, only the account from 2020 names one. In 2021 and 2025, a design question came in a technical interview: the live stock price, and pages or infinite scroll. For full-stack jobs, there was one in Budapest in 2025 and one in Mumbai in 2026.',
      },
      {
        question: 'Will I hear back, and does anybody get an offer?',
        answer: 'Three of the 14 frontend accounts name an offer (2020, 2023 and 2025). But candidates from November 2021, January 2022 and April 2026 got no answer. So ask at the end of each interview when you will hear from them.',
      },
      {
        question: 'I got a verbal offer. Is it safe?',
        answer: 'Wait for the written one before you leave your job. A Java candidate got a verbal offer in March 2026. Weeks later, they heard that it was on hold.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'What you can practise for free',
    intro: 'You can open these without Premium and without signing in.',
    items: [
      { label: 'Promise.all and its relatives, compared', description: 'For the promises of 2025.', path: '/javascript/trivia/js-promise-combinators-all-allsettled-race-any' },
      { label: 'call, apply and bind, compared', description: 'For the JavaScript output of 2025.', path: '/javascript/trivia/js-call-apply-bind' },
      { label: 'Numbers: precision, long ids and strange literals', description: 'For the long number with a zero.', path: '/javascript/trivia/js-number-literals-and-precision' },
      { label: 'The best day to buy and the best day to sell', description: 'Seven reports, none from a frontend job.', path: '/javascript/coding/js-best-time-to-buy-and-sell-stock' },
      { label: 'A cache that forgets the oldest entry', description: 'Six reports, none from a frontend job.', path: '/javascript/coding/js-create-lru-cache' },
      { label: 'A list with loading, error and empty states, in React', description: 'For the list from an API.', path: '/react/coding/react-fetch-list-states' },
      { label: 'Observables in Angular', description: 'HttpClient returns one, so know how a subscription ends.', path: '/angular/trivia/angular-observables-rxjs' },
      { label: 'The to-do app in React', description: 'The last task of the test in 2020.', path: '/react/coding/react-todo-list' },
      { label: 'The Goldman Sachs guide', description: 'More frontend questions from a bank.', path: '/companies/goldman-sachs/preview' },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      'Two accounts share a question when they describe the same type of task. The list shows the years, but not the sources. We ran the code in Chromium or Node.js, with Angular 21 and 22, React 19 and Redux Toolkit 2.',
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Morgan Stanley practice set',
    copy: 'Premium opens every locked question with its answer guide.',
    buttonLabel: 'Unlock the full Morgan Stanley practice set',
    src: 'company_preview_morgan_stanley',
  },
  about: [
    'Morgan Stanley frontend interview preparation',
    'Morgan Stanley Angular developer interview',
    'Morgan Stanley React and UI developer interview',
    'Morgan Stanley full-stack interview with a frontend part',
  ],
  indexAnchorLabel: 'Morgan Stanley frontend interview questions',
};
