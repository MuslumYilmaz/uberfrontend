import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * IBM frontend interview guide. The reported questions live with the process stages (company-interview-processes.ts), and
 * the prompts here are the answer guides of its open first row and of its locked rows, in the order the rows appear: first
 * the lead rows, then those of the general group. The guide names no source (`sourceDisplay: 'year'`): rows and rounds show
 * the years their reports give, and the method note says how the questions were collected. The research record is
 * docs/references/company-questions/ibm.md. Open sections (decoders, lens titles, FAQ, free practice, plan focus up to its
 * colon) name a locked row by its topic only and never link its Premium task. Nothing here is a leaked, confirmed or
 * official IBM question.
 *
 * IBM may still use the tasks of its tests, and a locked guide stands in the HTML of the page. So the guides of test tasks
 * (the page, the lead coding tasks and the last two) work with tasks of our own and never give the reported rule. "Clarify
 * first" is a fixed label: in these guides its points say what to look for in the text of the task, because nobody answers
 * during a test. Rows whose free item gives the full answer are open and have no guide.
 *
 * Each fact is told once: what to do tonight in the hero, which part is for which job, the length of the test and the numbers
 * of reports in the process stages, the split of the time in the first decoder, the order of work and its CSS in the open
 * first answer guide, ten short answers in the second decoder, the framework question in the third, what IBM asks of an answer
 * in the fourth. The rules of the test (seven days, AI, a result that counts twice), the scores and the waiting times are in
 * the FAQ. Why a row on a test names only the type of its task is said under "Limits of these accounts". The report of November
 * 2025 was written by a friend of the candidate: the source boundary says so, once. One fact stands twice on purpose, how many
 * reports were read in full: under "Limits of these accounts" and in the source boundary.
 *
 * The practice item of a row is often the item at the end of its guide too. So the link in the guide has words of its own.
 */
export const IBM_PREVIEW_TITLE = 'IBM Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const IBM_PREVIEW_H1 = 'IBM Frontend Interview Questions';
export const IBM_PREVIEW_DESCRIPTION =
  'IBM frontend interview: a HackerRank test with a page to style and a coding task, then JavaScript and React or Angular. {#questions} reported questions.';
export const IBM_PREVIEW_CANONICAL_PATH = '/companies/ibm/preview';
export const IBM_PREVIEW_TRUST_NOTE =
  'These questions come from people who took tests and interviews at IBM and wrote about them. The wording and the answer guides are ours. IBM has not confirmed any of it.';

export const IBM_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'ibm',
  label: 'IBM',
  title: IBM_PREVIEW_TITLE,
  h1: IBM_PREVIEW_H1,
  description: IBM_PREVIEW_DESCRIPTION,
  canonicalPath: IBM_PREVIEW_CANONICAL_PATH,
  trustNote: IBM_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'IBM frontend prep guide',
    subtitle:
      'An IBM frontend interview usually starts with a HackerRank test, often with a web page to style and a coding task. After it come questions to answer aloud, on JavaScript and on React or Angular. Tonight, do question 1, the page to style, and then the ten short answers under "JavaScript questions at IBM". The {#questions} questions were reported for front end jobs and internships, and twelve of them are open for free. Questions for students and for other developer jobs stand below them. Nobody who gave their experience had more than two years of work.',
    caveat:
      'Ten of the {#questions} subjects came up in two reports or more, the others in one. We read 21 of the {#reports} reports in full, seven of them on the front end test. All we know about the front end interviews after the test comes from short extracts. Nine reports are about internships. We know the country or region of 35 reports, and 19 of them are from India. IBM may still use the tasks of its tests. So this page names only their type, and the examples in the answer guides are ours.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2020–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'What to practise for IBM, in this order',
    paragraphs: [
      'Start with the page, because it is easy to forget while you train algorithms. Automated checks test it, so a condition that is almost met still fails.',
      'Counting comes second. Most of the reported coding tasks go through a list or a text once and keep a count or a sum. So practise that loop until you can write it without thinking about the index.',
      'Answers aloud come third: first the ten short ones on JavaScript, then the framework of the team.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Where these questions come from',
    paragraphs: [
      'We read 21 of the {reports} reports in full, among them all tests from June to August 2026. Of the other 30 we know the date, the job, the topics and often the result, but not the whole text. The newest front end interview among them was in September 2025.',
      'One report, from November 2025, was written by a friend of the candidate and names no job title. Four questions near the end of the list rest on it alone: reordering an array, Angular or React, the REST API and the API key.',
      'Some things only your recruiter can tell you. Is there a web page to style, or are there two coding tasks? Will somebody watch while you write code?',
    ],
  },
  roundSpotlights: [
    {
      id: 'online-test',
      kicker: 'Round decoder',
      title: 'The IBM online test: one coding task and one page to style',
      lede: [
        'If you train only algorithms, you are ready for one half of it.',
        'Our advice comes first, then what candidates saw.',
      ],
      facts: [
        {
          label: 'Our split of 45 minutes',
          value:
            'Three to read both tasks, 20 for the page, 17 for the code, and five to check the page, wide and narrow. If one condition takes more than five minutes, leave it and come back.',
        },
        {
          label: 'Learn by heart',
          value:
            'box-sizing, flex, grid with minmax(), gap, a sticky header, scroll-margin-top, a media query, :hover and :focus-visible. One candidate, in March 2024, kept looking up CSS for the page.',
        },
        {
          label: 'What you see during the test',
          value:
            'One intern could run the checks for the page, in October 2025. Another, in October 2024, saw how many checks the code passed, and could change it until the time ran out. If you can run checks, do it after each condition. A wrong class name then shows at once.',
        },
        {
          label: 'Which language',
          value:
            'In July 2026 the coding task allowed several languages, and the candidate took Java. An intern in October 2024 had JavaScript. To be safe, practise in JavaScript, even if you prefer another language. None of the nine reports with a page task names a framework for it.',
        },
        {
          label: 'What went wrong',
          value: 'In one test, two of five checks for the page and three for the code failed, and the time ran out.',
        },
        {
          label: 'Besides the two tasks',
          value: 'An intern in Washington, DC, first had a personality-style test, in October 2024. Another, in November 2024, notes that no camera was used.',
        },
      ],
      practiceLink: { label: 'Read the answer guide for the page', fragment: 'page-from-a-list-of-conditions' },
      processLink: { label: 'See the test in the reported process', fragment: 'ibm-interview-process-1-stage-online-test-page-task' },
    },
    {
      id: 'javascript-interview',
      kicker: 'Round decoder',
      title: 'JavaScript questions at IBM: ten answers of half a minute',
      lede: [
        'The most reported topics come first.',
        "Say each answer aloud in half a minute, and add a case from your own work. If you do not know an answer, say what you do understand and how you would learn the rest. That is IBM's advice to entry-level developers.",
      ],
      facts: [
        {
          label: 'Callbacks and promises',
          value:
            'With a callback, you pass in a function, and it is called when the result is there. A promise is an object for a result that comes later. It settles once, with a value or an error.',
        },
        {
          label: 'Hoisting',
          value:
            'JavaScript knows the names of a scope before it runs the first line. So you can call a function declaration above its line. A var is still undefined there, even if it gets a function later. A let throws a ReferenceError until its line has run (the temporal dead zone).',
        },
        {
          label: 'Closures',
          value:
            'A closure is a function together with the variables around it. A function that returns a counter can keep the number in a variable of its own: the counter still reaches it later, and no other code does. In the same way, a search field that waits 300 ms keeps its timer.',
        },
        {
          label: 'The event loop',
          value:
            'JavaScript runs one piece of code at a time, on the call stack. The browser or Node.js does the waiting. When the stack is empty, all microtasks run, such as the callbacks of promises. Then comes one task, for example the callback of a setTimeout. In Node.js, process.nextTick usually goes before the promises.',
        },
        {
          label: 'Bubbling and capturing',
          value:
            'A click first travels from the page down to the button (capturing), then back up (bubbling). Listeners react on the way up, unless you add them with { capture: true }. Bubbling makes delegation possible: one listener on a list hears each button in it, and event.target.closest(\'button\') finds the right one. Capturing helps with focus, which does not bubble: a capturing listener on the form still hears it.',
        },
        {
          label: 'var, let and const',
          value:
            'A var is visible in its whole function, a let or const only between its braces. In a loop, let makes a new variable for each round. So three timeouts print 0 1 2 with let, and 3 3 3 with var. You cannot give a const a new value, but you can change an object that it holds.',
        },
        {
          label: 'Rest and spread',
          value: 'In function sum(...numbers) the dots collect arguments: rest. In Math.max(...numbers) the dots turn the list into single values: spread. [...numbers] copies the list.',
        },
        {
          label: 'Prototypes',
          value: 'When an object does not have a property, JavaScript looks in its prototype, then in the prototype of that one. So [1, 2] can use map, although the method belongs to Array.prototype.',
        },
        { label: 'slice and splice', value: 'slice(1, 3) copies two entries and leaves the array alone. splice(1, 3) takes three out of the array itself, and it can also put new ones in. The second number is an end in slice and a count in splice.' },
        { label: 'Higher-order functions', value: 'They take a function or give one back. You use them each day: map, filter, addEventListener.' },
      ],
      practiceLink: { label: 'Say what three logs print, and why (free)', path: '/javascript/trivia/js-var-hoisting-shadowing-output' },
      processLink: { label: 'See this interview in the reported process', fragment: 'ibm-interview-process-1-stage-technical-interview-javascript' },
    },
    {
      id: 'react-or-angular',
      kicker: 'Round decoder',
      title: 'React or Angular at IBM: it depends on the team',
      lede: [
        'Nine reports since 2022 describe a framework interview for a front end job.',
        'Seven are about React, one is about Angular, and in Milan the candidate could talk about either.',
      ],
      facts: [
        {
          label: 'How to find out',
          value: 'Look for the name in the job ad. If it is not there, ask the recruiter: "Which framework does the team use today, and how much of the work is frontend?"',
        },
        {
          label: 'If you know the other one',
          value: 'Name what is the same in both: components, data from parent to child, routes, tests. Then name the one thing you would learn first.',
        },
        {
          label: 'Next.js and unit tests',
          value:
            'A team in Bengaluru wanted experience with both, in March 2025, and ended the interview early. If the ad names a tool you have not used, build something small with it before the interview. Then prepare one honest sentence about what you have used instead.',
        },
        {
          label: 'A component in both',
          value: 'In React it is a function that returns JSX. In Angular it is a class with @Component, which adds a selector and a template. Both get data from their parent. The way back: a React parent passes a function, and the child calls it. An Angular child has an output, and the parent listens to it.',
        },
        {
          label: 'useEffect, a topic in Dublin',
          value:
            'It connects a component with something outside React, such as a timer, a request or a listener. It runs after React has updated the page. What only follows from a click belongs in the click handler.',
        },
        {
          label: 'useEffect: the list',
          value:
            'Without a list of dependencies, the effect runs after each render. With an empty list, it runs once. With values in the list, it runs again when one of them changes. Each value of the component that it uses belongs in the list, or it goes on with the old one. An object made during the render is new each time. If it stands in the list, the effect runs after each render.',
        },
        {
          label: 'useEffect: the clean-up',
          value:
            'The effect can return a function that stops what it began: it clears the timer, removes the listener or aborts the request. React calls it before the next run, and when the component goes away. In development, StrictMode runs the effect, cleans up and runs it again. So a missing clean-up shows early.',
        },
        {
          label: 'useReducer',
          value:
            "It keeps values that change together in one state. A component calls dispatch({ type: 'retry' }), and a function outside the component returns the next state.",
        },
        {
          label: 'With or without code',
          value:
            'New York, 2023: no coding at all. United States, 2022: something small to build. Bengaluru, 2025: two tasks, and the candidate who solved one was turned down.',
        },
      ],
      practiceLink: { label: 'Load a list in React, with loading, error and empty states (free)', path: '/react/coding/react-fetch-list-states' },
      processLink: { label: 'See this interview in the reported process', fragment: 'ibm-interview-process-1-stage-technical-interview-react-or-angular' },
    },
    {
      id: 'manager-and-hr',
      kicker: 'Round decoder',
      title: 'The talk with the manager, and what IBM wants to hear',
      lede: [
        'IBM calls the last interview for entry-level developers a behavioural one, "about learning who you are as a person".',
        'Its pages also say what belongs in an answer.',
      ],
      facts: [
        {
          label: 'Outcomes first',
          value: 'IBM\'s application page asks: "What did you achieve? How did you measure your success? What role did you play in making that happen?"',
        },
        {
          label: 'Then the way there',
          value: 'The page "Your Journey to IBM" wants you to explain "the context, your actions, your reasoning, the outcome, and what you learned".',
        },
        { label: 'Your plans', value: 'IBM might ask about your goals for the near and the far future. Have one sentence for the next year and one for five years.' },
        {
          label: 'Your own questions',
          value: 'The page for entry-level developers suggests three: Will I meet customers? What does the career of a developer look like here? How can I go on learning?',
        },
        {
          label: 'Before you stop looking',
          value: 'Our advice: keep your other applications open until you have a written offer. One candidate had passed four stages when the job was put on hold.',
        },
      ],
      practiceLink: { label: 'Tell a story in four steps: situation, task, action, result (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the manager round in the reported process', fragment: 'ibm-interview-process-1-stage-manager-and-hr' },
      drill: {
        note: 'Three of the ten questions that candidates reported: a story, a "what would you do" and a view. The other seven are in the question list, each with a tip.',
        questions: [
          { id: 'problem-you-solved-at-work', text: 'Describe a problem at work that you solved.', source: 'Video assessment, 2025' },
          {
            id: 'teammate-who-disagrees',
            text: 'Somebody in your team disagrees with you. What do you do?',
            source: 'Site reliability intern, 2025',
            kind: 'approach',
          },
          { id: 'why-ibm', text: 'Why do you want to work at IBM?', source: 'Application Developer, 2024', kind: 'view' },
        ],
        checks: ['I say how I measured the result.', 'I give my reasons, not only my steps.'],
        viewChecks: ['It takes less than a minute.', 'It names a task from the job ad that I want to do.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your kind of job at IBM',
    intro: "Our advice, not IBM's.",
    items: [
      {
        title: 'Front end in the job title',
        description:
          'Write a page without a framework until it is easy for you. Then be ready for JavaScript and for one framework, the one that the team uses.',
        practiceFocus: 'Days 1 to 5 of the plan.',
      },
      {
        title: 'Full stack or cloud in the job title',
        description:
          'Train coding tasks, and leave the page out. In reports on several developer jobs, the interview starts with the resume. JavaScript, Node.js or general computer science comes next.',
        practiceFocus: 'Day 2 and a priority queue, then two coding tasks in 60 minutes, then days 4 and 6.',
      },
      {
        title: 'Graduates and interns',
        description:
          'IBM names the usual order for entry-level developers: resume, online test, a talk with the recruiter, a technical interview, and a talk with a manager. It writes that the technical one usually has three or four questions, and that in most cases you may use your strongest language.',
        practiceFocus: 'Day 1, one easy task on a list, and one sentence for each line of your resume.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'The open first question has a guide, and so has each locked one. You get the task in short, points to settle first, the steps of a strong answer and a common miss. We wrote them, not IBM.',
    itemListName: 'IBM frontend interview answer guides',
    items: [
      {
        id: 'page-from-a-list-of-conditions',
        title: 'Style a given page: an order of work for the conditions',
        statement:
          'Three conditions of our own: "The header is 72px high and stays in view while the page scrolls." "From a width of 800px, three equal cards are next to each other." "Each link gets an outline when the keyboard reaches it."',
        whatThisMeasures: 'Can you write CSS without a framework, exactly as asked?',
        clarifyFirst: [
          'Nobody answers during the test, so look in the task: may you change the HTML, and which class names are given? The checks may look for them.',
          'Does the HTML have `<meta name="viewport" content="width=device-width, initial-scale=1">`? Without it, a phone shows the wide layout.',
        ],
        strongAnswer: [
          'Read all conditions first. Write the page in one column, then the wide layout in one `@media (min-width: 800px)` block.',
          'Set `box-sizing: border-box` for all elements, or padding makes a box too wide.',
          'Three equal cards: `display: grid; gap: 20px; grid-template-columns: repeat(3, minmax(0, 1fr))`. With plain `1fr`, one long word makes its card wider. Break such a word with `overflow-wrap: anywhere`. A wide picture needs `max-width: 100%; height: auto`.',
          'The header: `height: 72px; position: sticky; top: 0`. It sticks only inside its parent, and a wrapper with `overflow: hidden` or `auto` stops it. If cards cover the header, give it a `z-index`.',
          'The target of a menu link needs `scroll-margin-top`, or the header covers it.',
          'The outline: `:focus-visible`. Press Tab through the page once.',
          'Test at 799 and at 800 pixels.',
        ],
        commonMiss: 'Colours and fonts first. Half of the time is gone before the layout is right.',
        resourceLabel: 'Use this order on a page with eight conditions (free)',
        resourcePath: '/css/coding/css-style-given-page',
      },
      {
        id: 'groups-up-to-a-limit',
        title: 'Groups in a list: a window that counts at its right end',
        statement: 'Our own task: count the groups of neighbouring numbers (subarrays) with a sum of at most 5. In `[3, 1, 4]` there are five: 3, 1, 4, 3 + 1 and 1 + 4.',
        whatThisMeasures: 'Can you count all groups in a single pass?',
        clarifyFirst: [
          'Look at the limits: can a number be negative?',
          'How long can the list be? With 100,000 numbers, trying each start with each end is too slow.',
          'Look at the examples: do equal groups in different places count separately?',
        ],
        strongAnswer: [
          'Keep a sliding window with `left`, `right` and `sum`. Add `list[right]`. While `sum > limit`, subtract `list[left]` and move `left` on. Each number comes in once and leaves at most once: O(n) time, O(1) memory.',
          'The window is now the longest fitting group that ends at `right`. Each shorter one that ends there fits too. So add `right - left + 1`: here 1, then 2, then 2.',
          'Does a task want a sum of exactly 5? With whole numbers, count the groups with at most 5 and subtract those with at most 4. For a limit below 0, return 0.',
          'A negative number breaks the window, because the sum can get smaller again. For an exact sum, a `Map` with the sums from the start still works.',
        ],
        commonMiss: 'You count only the longest group at each right end. In the example that gives three instead of five.',
        resourceLabel: 'Write such counts yourself, with tests (Premium)',
        resourcePath: '/javascript/coding/js-count-subarrays-substrings',
      },
      {
        id: 'two-letters-at-most',
        title: 'Parts of a text: count the letters inside a window',
        statement: 'Our own task: count the parts of a text that have at most two different letters. In `level` there are ten.',
        whatThisMeasures: 'Can you count the parts without building them?',
        clarifyFirst: [
          'Look at the examples: do two equal parts, such as the two `l`, count as two?',
          'Does the task treat `L` and `l` as the same letter?',
        ],
        strongAnswer: [
          'At each letter, count the fitting parts that end there. If the longest one has three letters, there are three: this one and two shorter ones.',
          'You need `left`, where that longest part begins, and a `Map` called `counts` with the number of each letter in it.',
          'Add the new letter. While `counts.size > 2`, take out the letter at `left` and move `left` on.',
          'When the number of a letter falls to 0, delete it from the map. Otherwise `counts.size` stays too high, and the loop does not stop where it should.',
          'Then add `right - left + 1`. For `level` that is 1, 2, 2, 3 and 2, together ten.',
          'Each letter comes in once and goes out at most once: O(n) time. The map never holds more than three letters: O(1) memory.',
        ],
        commonMiss: 'You return how long the longest part is. For `level` that is 3.',
        resourceLabel: 'Write such counts yourself, with tests (Premium)',
        resourcePath: '/javascript/coding/js-count-subarrays-substrings',
      },
      {
        id: 'group-first-then-answer',
        title: 'Grouping a list: one pass for the groups, one for the answer',
        statement:
          "Our own task: a list has visits such as `{ shop: 'Bakery', day: 'Mon' }`. Return each shop where you were on at least two different days.",
        whatThisMeasures: 'Do you build the groups first, and look for the answer only then?',
        clarifyFirst: [
          'Which entries belong together? `Bakery` and `bakery` are two different names for a `Map`.',
          'Can the same entry occur twice? Here it can: two visits on one day.',
          'What should an empty list return, and does the task fix the order of the answer?',
        ],
        strongAnswer: [
          'First pass: a `Map` that holds a `Set` of days for each shop. `days.set(shop, (days.get(shop) ?? new Set()).add(day))`.',
          'Second pass: keep the shops whose set has a `size` of 2 or more.',
          'An example to test with: Bakery Mon, Cinema Tue, Bakery Mon, Cinema Fri. Only Cinema is in the answer, because both visits to the bakery were on Monday.',
          'With the `Map`: O(n) time and memory. Searching the whole list again for each shop can take O(n²).',
          'Another kind of task: entries belong together because they overlap. Sort them by start, O(n log n), and compare each start with the latest end so far. The bookings `[8, 12], [9, 10], [11, 13], [14, 15]` make two groups, because 11 comes before 12.',
        ],
        commonMiss: 'You count the visits. Bakery has two, so it is in your answer too.',
        resourceLabel: 'Write the grouping yourself, with tests (free)',
        resourcePath: '/javascript/coding/js-highest-average-per-name',
      },
      {
        id: 'binary-digits-beyond-32-bits',
        title: 'Binary digits: a way that also works above 32 bits',
        statement: 'Our own example: write a whole number in binary. How often do two neighbouring digits differ? For 475, which is `111011011`, it is 4.',
        whatThisMeasures: 'Do you know what the bit operators of JavaScript do to a large number?',
        clarifyFirst: [
          'Look at the limits: how large can the number get? From `2 ** 31` on, `n >> 1` gives a wrong result.',
          'Can it be negative? `(-6).toString(2)` is `-110`, with a minus sign in the text. Then begin with `n = Math.abs(n)`.',
        ],
        strongAnswer: [
          'The short version is also the safe one: turn the number into text with `n.toString(2)`, and compare each digit with the one before it.',
          'As a loop: `n % 2` is the last binary digit, and `n = Math.floor(n / 2)` drops it. Store the previous digit in a variable. One step for each digit: O(log n).',
          'The usual loop with `n & 1` and `n >> 1` is shorter, but both operators first cut the number to 32 bits. For `2 ** 40 + 1` the answer is 2, and that loop returns 0.',
          'Test 0, 1, a number with only ones, and `2 ** 40 + 1`.',
        ],
        commonMiss: 'All your tests use small numbers. There, both loops agree.',
        resourceLabel: 'Write short number tasks yourself, with tests (Premium)',
        resourcePath: '/javascript/coding/js-digit-and-bit-warm-ups',
      },
      {
        id: 'one-total-for-all-cuts',
        title: 'One cut through a list: one total for all cuts',
        statement: 'Our own example: cut `[4, 2, 6, 1, 5]` once, so that the left part adds up to twice the right part. Where? After the third number: the left part adds up to 12, the right part to 6.',
        whatThisMeasures: 'Do you see that adding up both parts again for each cut is wasted work?',
        clarifyFirst: [
          'May a part be empty? Here each part has at least one number.',
          'Can there be zeros or negative numbers? Then more than one cut can fit.',
          'What should the function return when no cut fits?',
        ],
        strongAnswer: [
          'Add up the whole list once: `total`.',
          'Go from left to right with `left += list[i]`. The right part is `total - left`. That is O(n) time and O(1) memory.',
          'Now each cut is one question: `left === 2 * (total - left)`. In the example the left part is 4, then 6, then 12, and 12 is twice 6.',
          'Stop before the last number, `i < list.length - 1`, or the right part is empty.',
          'If a task wants the best cut and not an exact one, keep the best value so far and go on to the end.',
        ],
        commonMiss: 'Two calls of `slice` and `reduce` inside the loop. They read well, but each cut goes through the whole list again: O(n²).',
        resourceLabel: 'Write such loops yourself, with tests (Premium)',
        resourcePath: '/javascript/coding/js-count-subarrays-substrings',
      },
      {
        id: 'rows-stay-as-they-arrived',
        title: 'Sortable table: keep the rows, sort a copy',
        statement: 'The rows come from an API. A click on the head of a column sorts them.',
        whatThisMeasures: 'What do you keep in state, and what do you work out while rendering?',
        clarifyFirst: [
          'Does the server send pages? Then it has to sort.',
          'What does a second click on the same column do?',
          'Where do rows without a value belong?',
        ],
        strongAnswer: [
          "Keep in state: `status`, the `rows` as they arrived, and `sort`, for example `{ key: 'price', direction: 'asc' }`.",
          'Sort a copy while rendering: `[...rows].sort(compare)`. A plain `rows.sort()` changes the array in state, and the original order is lost.',
          'Each render sorts again. With ten thousand rows and a search field in the same component, that can get slow. Then keep the copy with `useMemo` and `[rows, sort]`. Drawing so many rows costs even more, so show them page by page.',
          'Compare numbers with `x - y`, and texts with `x.localeCompare(y)`.',
          'A price of `null` comes first, because `null - 10` is -10. Send it to the end before you compare: `if (x == null || y == null) return Number(x == null) - Number(y == null)`.',
          'For the other direction, multiply only the comparison after that line by -1. With `.reverse()`, the empty rows move to the top.',
          'Check `response.ok` before you read the JSON: after a 404 or a 500, `fetch` does not throw. Then show an error with a button to try again, not an empty table. Abort the request in the clean-up of the effect, and leave `catch` early for an `AbortError`.',
          'Put a `button` into each `th` for the keyboard. The active `th` gets `aria-sort`: `ascending` or `descending`.',
        ],
        commonMiss: 'A second state for the sorted rows. After the next load it still shows the old ones.',
        resourceLabel: 'Build such a table in 35 minutes (free)',
        resourcePath: '/react/coding/react-sortable-api-table',
      },
      {
        id: 'one-function-in-three-forms',
        title: 'Callbacks, promises, async/await: one function in three forms',
        statement: 'Explain callbacks, promises and async/await with one function that waits and then gives back a value.',
        whatThisMeasures: 'Where does an error go in each of the three forms?',
        clarifyFirst: [
          'Should the callback get the error as its first argument, as in Node.js?',
          'Can two steps run at the same time? Then start both and use `Promise.all`.',
        ],
        strongAnswer: [
          'Take one example for all three: `loadCity(id, done)` calls `done(error)` or `done(null, city)`.',
          'With callbacks, the next step is inside the call. Three steps make three levels, and each one needs `if (error) return done(error)`.',
          'Wrap it once in a promise: `const loadCityLater = (id) => new Promise((resolve, reject) => loadCity(id, (error, city) => (error ? reject(error) : resolve(city))));`',
          'Now chain the steps with `.then()`. If each one returns the next promise, one `.catch()` at the end is enough. Without `return`, the next step gets `undefined`, and `.catch()` does not hear of the error.',
          '`await loadCityLater(4)` waits for the promise and gives you the city. A failed step throws there, so one `try` and `catch` around all steps is enough. An `async` function always returns a promise, even if you write `return 5`.',
          'The awkward case: after a payment, the callback runs twice. In the first form, the next step then runs twice too. A promise keeps its first result and ignores the second.',
        ],
        commonMiss: 'You say that `await` makes the code synchronous. It pauses one function, not the thread.',
        resourceLabel: 'Write your own promisify (Premium)',
        resourcePath: '/javascript/coding/js-promisify',
      },
      {
        id: 'five-calls-before-the-loop',
        title: 'Your own reduce: settle five calls first',
        statement: 'Write `reduce` yourself, as `fold(list, step, start)`. It should give the same results as the method you know.',
        whatThisMeasures: 'Do you know what the method does in the cases that nobody uses on purpose?',
        clarifyFirst: ['Shall it throw where the original throws?', 'Can the list have gaps?'],
        strongAnswer: [
          'Write five calls and their results as comments first.',
          'One and two: with `add` and 10, `[2, 5]` gives 17. Without the 10 it gives 7, and `add` runs only once.',
          'Three and four: `fold([], add, 10)` is 10 and does not call `add`. `fold([], add)` throws a `TypeError`.',
          'The fifth is the nasty one. `fold([2, 5], add, undefined)` is `NaN`, because somebody did pass a start value. So ask `arguments.length < 3`, and not `start === undefined`. As a method on arrays, the list is `this`, and you ask `arguments.length < 2`.',
          'An arrow function has no `arguments` of its own, so write `function fold(list, step, start)`.',
          'The loop is one line: `result = step(result, list[i], i, list)`. Skip a gap with `if (!(i in list)) continue`.',
          'A gap can also be at the beginning: `[, 2, 5].reduce(add)` is 7. So start with the first entry that exists. If there is none, as in `[, ,]`, throw.',
          'The original also throws when `step` is not a function.',
        ],
        commonMiss: 'A step with braces and no `return`. From the second round on, the result so far is `undefined`.',
        resourceLabel: 'Test your own reduce (Premium)',
        resourcePath: '/javascript/coding/js-array-prototype-reduce',
      },
      {
        id: 'skip-a-render-or-a-calculation',
        title: 'React.memo and useMemo: a skipped render or a skipped calculation',
        statement: 'What do `React.memo` and `useMemo` do, and when does each of them help?',
        whatThisMeasures: 'What does React compare, and when is that comparison wasted?',
        clarifyFirst: ['Is it a slow calculation, or a component that renders too often?', 'Does the project use React Compiler? It adds most of this for you.'],
        strongAnswer: [
          '`memo(Row)` wraps a component. If all props are the same as last time, React skips its render. The comparison is shallow: `Object.is` for each prop.',
          'A second argument of `memo` can compare instead: `(before, after) => before.row === after.row`. True means skip. A prop that it forgets can stay old on the screen.',
          '`useMemo(() => sortRows(rows), [rows])` is inside a component and keeps a value while `rows` is the same array. React may still throw it away and calculate it again, so use it only for speed.',
          '`<Row style={{ padding: 8 }} />` gets a new object on each render, so `memo` finds a difference each time and saves nothing. Move the object out of the component, or keep it with `useMemo`.',
          'The same happens with a function written in the JSX, unless `useCallback` keeps it, and with children such as `<Row><b>New</b></Row>`.',
          'Even with `memo`, a component renders when its own state changes, or a context that it reads.',
          'First measure with the React Profiler. If only the search field uses a state, move that state into it. Then the slow list next to it does not render again.',
        ],
        commonMiss: '`useMemo` around `price * 2`. The bookkeeping costs more than the multiplication.',
        resourceLabel: 'Find a render that nobody needs (Premium)',
        resourcePath: '/react/coding/react-debug-double-render',
      },
      {
        id: 'one-minute-and-one-example',
        title: 'React and Redux: one minute with your own example',
        statement: 'What are React and Redux for, and what did you do with them?',
        whatThisMeasures: 'Have you used both, or only read about them?',
        clarifyFirst: ['Shall I take one minute or five?', 'Does the team use Redux, or another library for shared state?'],
        strongAnswer: [
          'React in two sentences: "I describe the screen for each state. When the state changes, React works out what has to change on the page."',
          'Redux in two: "It keeps shared state in one store. A component sends an action, a reducer returns the next state, and whoever reads that part renders again."',
          'Then your example: "The basket was needed in the header, on the product page and at the checkout. With props it went through five components that did not use it."',
          'Say what you would not put there by hand: the text in an open form, and data from the server. RTK Query or TanStack Query loads, caches and reloads that data.',
          'With Redux Toolkit, `state.items.push(item)` is fine in `createSlice`, because Immer makes the copy.',
          'Expect "Why not Context?" All readers of a context render when its value changes. With `useSelector`, an action renders only the components whose selected value changes.',
          'One trap: `state.items.filter(...)` in the selector gives a new list each time. Select `state.items` and filter in the component, or use `createSelector`.',
        ],
        commonMiss: 'Store, action and reducer explained well, and no word on why your app needed them.',
        resourceLabel: 'Decide between local state and a store (free)',
        resourcePath: '/react/trivia/react-state-management-redux',
      },
      {
        id: 'pattern-with-its-place',
        title: 'Component patterns: the problem, the place and the price',
        statement: 'Name the patterns in your React or Angular code, and give a reason for each.',
        whatThisMeasures: 'Do you choose a pattern for a reason, or because you know its name?',
        clarifyFirst: ['Do you mean patterns for components, for state, or for the whole project?', 'Which framework does your team use?'],
        strongAnswer: [
          'Prepare three patterns, and tell each in four steps: the problem, the pattern, the place in your project, the price.',
          'Custom hook: "Four screens loaded a list in the same way. Now `useList(url)` returns `{ rows, status, retry }`." The price: each screen has its own data and sends its own request.',
          'Composition: `<Dialog footer={<SaveButton />}>` instead of props such as `showFooter` and `footerText`. The price: each page builds its own footer, and they drift apart.',
          'Compound components: `<Tabs>`, `<Tabs.List>` and `<Tabs.Panel>` share their state through a context. The price: `<Tabs.Panel>` outside of `<Tabs>` fails, and you see it only when it runs.',
          'Higher-order component: `withPermission(Page)` returns a new component around the old one. The price: two wrappers can overwrite the same prop, so a hook is simpler.',
          'In Angular, name a service that you get with `inject()`, or a directive for behaviour that several elements share. A pair is good too: one component loads the data, the other only shows it.',
        ],
        commonMiss: 'Seven names in a row. The next question is "Where did you use that?"',
        resourceLabel: 'One more pattern: render props (free)',
        resourcePath: '/react/trivia/react-render-props-vs-hocs',
      },
      {
        id: 'split-by-team-not-by-size',
        title: 'Micro-frontends: cut where a team ends',
        statement: 'Where do you cut the app, how do the parts load, and what happens if one is missing?',
        whatThisMeasures: 'Can you say when micro-frontends are not worth it?',
        clarifyFirst: [
          'How many teams work on it, and do they release separately?',
          'Does each part have its own pages, or do several share one screen?',
        ],
        strongAnswer: [
          "Begin with the reason: teams that release on their own. For a single team, `lazy(() => import('./Reports'))` is enough.",
          'Cut along pages or business areas.',
          'Parts with their own pages can be separate apps with links. Parts on one screen can come in an iframe, from the server, as npm packages, or at run time with Module Federation. With packages, each change needs a new build of the app around them, the shell.',
          "With Module Federation, share `react` and `react-dom` with `singleton: true`, because hooks fail with two copies. The first file of the shell contains only `import('./bootstrap')`, so webpack settles the versions before React starts.",
          'Load the entry file of a part yourself when the part is opened, with a time limit. The `remotes` setting loads it at the start instead. Then a server that hangs, or a part with a newer React, can leave the whole page blank.',
          'Loaded this way, the parts run on the React of the shell, so update the shell first.',
          'An error boundary shows a text when a part cannot load or crashes while rendering. It does not catch errors in click handlers and timers.',
          'Exchange data through the URL or an event, not through a shared store.',
        ],
        commonMiss: 'Micro-frontends as a cure for a slow page. They usually add code to it.',
        resourceLabel: 'When one build is enough (free)',
        resourcePath: '/react/trivia/react-code-splitting-module-federation',
      },
      {
        id: 'count-first-then-order',
        title: 'Sort by frequency: count, sort the pairs, write them out',
        statement: "Reorder `['tea', 'cola', 'tea', 'water', 'cola', 'tea']` so that the most frequent entries come first: tea three times, cola twice, water.",
        whatThisMeasures: 'Can you explain two simple steps calmly while you type them?',
        clarifyFirst: [
          'Do you want the whole list again, or each entry once with its number?',
          'Which entry comes first when two occur equally often?',
        ],
        strongAnswer: [
          'One sentence before the code: "I count in a `Map`, sort the pairs by their number, and write the list out again."',
          '`for (const item of list) counts.set(item, (counts.get(item) ?? 0) + 1)`.',
          '`const pairs = [...counts].sort((a, b) => b[1] - a[1])`. The sort is stable: equal numbers stay in the order in which they first appeared. Counting is O(n), and sorting u different entries is O(u log u).',
          '`pairs.flatMap(([item, n]) => Array(n).fill(item))` writes the list out.',
          'Do not sort the list itself by the counts. With tea, cola, tea, cola nothing moves, because both occur twice.',
        ],
        commonMiss: 'You type in silence for five minutes. The interviewer sees a result, and not how you got there.',
        resourceLabel: 'Write this sort, with tests (free)',
        resourcePath: '/javascript/coding/js-sort-by-frequency',
      },
      {
        id: 'something-works-after-five-minutes',
        title: 'To-do list in React: something to show after five minutes',
        statement: 'The user adds entries, ticks them off and removes them.',
        whatThisMeasures: 'In which order do you work, and do you talk while you type?',
        clarifyFirst: ['What is the smallest version you want to see?', 'Do I write it in an editor or on a whiteboard?'],
        strongAnswer: [
          'Say your order first: a fixed list, then add, tick and remove, then extras.',
          "Begin with data and a `ul`: `useState([{ id: 'a', text: 'Call the bank', done: false }])`.",
          'Add with `<form onSubmit={add}>`, so that Enter works. In `add`, call `event.preventDefault()`, and leave when `text.trim()` is empty.',
          'Do not take `items.length + 1` as the id: after a removal, two entries can have the same id. Take a counter in a `useRef`.',
          'Tick: `items.map((item) => (item.id === id ? { ...item, done: !item.done } : item))`. Remove: `items.filter((item) => item.id !== id)`.',
          'Use a real checkbox with a `label`, and give each remove button a name, such as `Remove Call the bank`. After a removal, move the focus to the input field, or it is lost.',
          'On a whiteboard, draw the list, write down the state, and say what each click changes.',
        ],
        commonMiss: 'Ten minutes on folders, types and styles, and an empty page when they ask to see it.',
        resourceLabel: 'Build this list, with tests (free)',
        resourcePath: '/react/coding/react-todo-list',
      },
      {
        id: 'most-urgent-first',
        title: 'Most urgent first: a heap that fills up while you work',
        statement:
          'Our own task: in which order does a help desk answer its messages? Each message has a level, and each answer takes ten minutes. The help desk picks the open message with the highest level. If two have the same level, the older one comes first.',
        whatThisMeasures: 'Does your order stay right while new values arrive?',
        clarifyFirst: [
          'Look at the limits: with only ten levels, ten queues are enough.',
          'Are the messages sorted by arrival? If not, sort them first.',
        ],
        strongAnswer: [
          'An example: A (level 2) and B (level 5) arrive at minute 0, C (level 9) at minute 5. The order is B, C, A.',
          'Before each answer, push all messages that have arrived by now into a max-heap, then pop one. If the heap is empty, jump to the next arrival. O(n log n) time, O(n) memory.',
          'JavaScript has no heap. Push: add the entry at the end, and swap it with its parent, `(i - 1) >> 1`, while it is more urgent. Pop: take the first and put the last in its place. Then swap it with its more urgent child, `2 * i + 1` or `2 * i + 2`, while the child is more urgent.',
          'Compare by level, then by arrival, then by place in the input. A heap does not keep equal entries in order.',
          'Plan B: an array that you keep sorted, with a binary search, `splice` and `pop()`. Or another language, if the test allows it: `heapq` in Python, `PriorityQueue` in Java.',
        ],
        commonMiss: 'You sort all messages once. That puts C before B, although C arrives later.',
        resourceLabel: 'Write this queue, then use it twice (Premium)',
        resourcePath: '/javascript/coding/js-priority-queue-class',
      },
      {
        id: 'only-the-last-digit',
        title: 'Short number tasks: carry only what the answer needs',
        statement: 'Our own example: multiply 7, 8, 3 and 9. What is the last digit of the result?',
        whatThisMeasures: 'Do you see that you never need the large number?',
        clarifyFirst: [
          'Look at the limits: how large can the numbers get?',
          'Can they be negative? `-13 % 10` is -3 in JavaScript, so take `Math.abs(x)` first.',
        ],
        strongAnswer: [
          'The direct way works here: 56, 168, 1512. Above `2 ** 53`, a `Number` cannot hold every whole number, and you get no warning: `7 ** 20 % 10` gives 0 instead of 1.',
          'Only the last digits of two numbers decide the last digit of their product. So cut after each step: `digit = (digit * (x % 10)) % 10`. In the example: 7, 6, 8, 2. O(n) time, O(1) memory.',
          'With a divisor such as 1,000,000,007, one product is too large for a `Number`. Take `BigInt`, and still cut after each step: `r = r * BigInt(x) % 1000000007n`.',
          'How often does 7 divide the product of all numbers from 1 to 100? Of them, 14 contain the factor 7, and 49 and 98 contain it twice: 14 + 2 = 16.',
        ],
        commonMiss: '`BigInt` for the whole calculation. It is correct, but it gets slower with each step.',
        resourceLabel: 'Write short number tasks yourself, with tests (Premium)',
        resourcePath: '/javascript/coding/js-digit-and-bit-warm-ups',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day IBM frontend interview preparation plan',
    intro:
      'With three days left, do days 1, 2 and 4. With "full stack" or "cloud" in your job title, practise a priority queue (question 39) instead of the page on days 1, 3 and 7. If your test is behind you, start with day 4.',
    days: [
      {
        day: 'Day 1',
        focus:
          'A page against the clock: style the given page until all eight conditions are met, in 30 minutes. Then build a navigation bar and look at it in a narrow window.',
        artifact: 'A page that meets its eight conditions, and a list of the CSS you had to look up.',
        practice: [
          { label: 'Style a given page until it meets eight conditions', path: '/css/coding/css-style-given-page' },
          { label: 'Responsive navigation bar with flexbox', path: '/css/coding/css-flexbox-navbar' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          'Counting in lists and texts: write the three counting tasks, 15 minutes each, and say the slow version before the fast one. If your invitation names the tool, try one of its practice tasks too.',
        artifact: 'Three solutions. Under each, note what it costs and one input that breaks the obvious answer.',
        practice: [
          { label: 'Three counting tasks on lists and texts', path: '/javascript/coding/js-count-subarrays-substrings' },
          { label: 'Count pairs and find the longest run', path: '/javascript/coding/js-k-diff-pairs-and-longest-run' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'A full test at home: "Highest average per name" and the card gallery together in 45 minutes. Write down how many minutes each half took, and decide on your order for the real test. Do the digits and bits last.',
        artifact: 'Your own split of the time, on one line.',
        practice: [
          { label: 'Highest average per name', path: '/javascript/coding/js-highest-average-per-name' },
          { label: 'Card gallery with two to four columns', path: '/css/coding/css-grid-card-gallery' },
          { label: 'Four short tasks on digits and bits', path: '/javascript/coding/js-digit-and-bit-warm-ups' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'JavaScript aloud: record the ten answers on this page, half a minute each, and listen to them once. Then write reduce, and sort a list by frequency, while you explain each step.',
        artifact: 'Ten recordings, and two functions that pass their tests.',
        practice: [
          { label: 'Predict what the event loop runs next', path: '/javascript/trivia/js-event-loop' },
          { label: 'Write reduce as a method on arrays', path: '/javascript/coding/js-array-prototype-reduce' },
          { label: 'Sort an array by how often each item occurs', path: '/javascript/coding/js-sort-by-frequency' },
          { label: 'Turn callback functions into promises', path: '/javascript/coding/js-promisify' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'The framework of the team: for React, build a table that loads its rows and sorts them, in 35 minutes. Then answer questions 17 to 20 aloud: memo, components, Redux, patterns. For Angular, build the to-do list and say what belongs in a service.',
        artifact: 'One working component, and three patterns with the place where you used them.',
        practice: [
          { label: 'Sortable table in React, with rows from an API', path: '/react/coding/react-sortable-api-table' },
          { label: 'Booking form and table in React', path: '/react/coding/react-form-and-table' },
          { label: 'To-do list as an Angular component', path: '/angular/coding/angular-todo-list-starter' },
          { label: 'What belongs in an Angular component and what in a service', path: '/angular/trivia/angular-component-vs-service-responsibilities' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'Your resume, line by line: write the problem, your decision and one number for each project. Then explain aloud how your app signs people in, and where its keys are.',
        artifact: 'One page with your projects, and a drawing of the way from browser to server.',
        practice: [
          { label: 'JWT and session cookies compared', path: '/javascript/trivia/js-jwt-vs-session-cookies' },
          { label: 'How to hide an API key in a frontend app', path: '/javascript/trivia/js-hide-api-key-frontend' },
          { label: 'What a REST API is', path: '/javascript/trivia/http-rest-api' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          'Stories, and the page again: answer five of the ten behavioural questions aloud, two minutes each at most. Then do the page of day 1 in 20 minutes, without looking anything up.',
        artifact: 'Five answers with an outcome in each, and the page in less time than on day 1.',
        practice: [
          { label: 'How to tell a story in four steps', path: '/guides/behavioral/stories' },
          { label: 'Style a given page, second run', path: '/css/coding/css-style-given-page' },
          { label: 'Landing page from a written design, in React', path: '/react/coding/react-landing-page-design-spec' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common questions about the IBM frontend interview',
    items: [
      {
        question: 'Is the IBM coding assessment on HackerRank?',
        answer:
          'In the reports that name a tool, yes. That was so for the tests of January, June, July and August 2026. The invitation tells you which tool you will use.',
      },
      {
        question: 'How many days do I have for the IBM online test?',
        answer:
          'IBM writes that a link generally expires after seven days and that the date in your invitation counts. If you cannot make it, ask the support chat, Start@IBM, before that date. An extension is possible but not guaranteed.',
      },
      {
        question: 'May I use AI in the IBM test or interview?',
        answer:
          'Not in the test, unless its instructions allow it, and not in a live interview. A platform can flag unusual activity, and then a person looks at it. For your preparation IBM allows AI, for example for practice questions and mock interviews.',
      },
      {
        question: 'Does an IBM frontend interview have algorithm or system design questions?',
        answer:
          'Algorithms: yes, above all in the online test, where most reported tasks are easy to medium. In the interviews after it, front end candidates mostly answered questions and wrote short pieces of JavaScript. One student who applied as Application Developer had four algorithm tasks in one interview, in December 2024. System design: we found no such round for a front end job.',
      },
      {
        question: 'Will I have to record video answers?',
        answer:
          'We found no dated report of that for a front end job since 2023. IBM lists a video assessment among the possible ones. One candidate, who does not name the job, had it in January 2025, after the coding test. It had five questions.',
      },
      {
        question: 'How long does it take until IBM answers?',
        answer:
          'IBM\'s page "Your Journey to IBM" says two to three weeks for most people who complete all stages. In the reports, the whole process took five days in Hyderabad, three weeks in Dublin and two months for an intern in Toronto. One candidate still saw "assessment in progress" ten days after the test.',
      },
      {
        question: 'I solved everything in the test. Can IBM still reject me?',
        answer:
          'Yes. Two people wrote that they had solved everything and were turned down, in February and in August 2026. Neither names a reason, and IBM generally does not share scores. The rejection counts only for that one job, so you can apply for others.',
      },
      {
        question: 'Can one test result count for two IBM jobs?',
        answer:
          'It can. IBM may use a result again when the other job needs the same assessment and you took it within the last six months. If a new invitation comes, do that test, unless your recruiter says that the old result counts.',
      },
      {
        question: 'Which IBM job titles lead to a frontend interview?',
        answer:
          'The reports name Front End Developer, Frontend Developer, React Developer, UI Developer, and Application Developer with "Experience Front End" behind it. Most reports do not say whether the job was at IBM Consulting or at IBM Software, so ask.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for the test and the interviews',
    intro: 'These pages are free, and you need no account for them.',
    items: [
      {
        label: 'Style a given page to eight conditions',
        description: 'Closest to the page in the tests of 2024 and 2026.',
        path: '/css/coding/css-style-given-page',
      },
      {
        label: 'Responsive navigation bar with flexbox',
        description: 'For the page task that asks for a bar and not for a whole page.',
        path: '/css/coding/css-flexbox-navbar',
      },
      {
        label: 'Count pairs, and find the longest run in a list',
        description: 'Two counting tasks that also have to be fast on a long list, like those in the test.',
        path: '/javascript/coding/js-k-diff-pairs-and-longest-run',
      },
      {
        label: 'The event loop, step by step',
        description: 'You predict what runs next, and then you can explain it.',
        path: '/javascript/trivia/js-event-loop',
      },
      {
        label: 'A list in React with loading, error and empty states',
        description: 'A warm-up for each live task that loads data.',
        path: '/react/coding/react-fetch-list-states',
      },
      {
        label: 'Which hooks you have used, and when',
        description: 'The report from Dublin names functional components and useEffect.',
        path: '/react/trivia/react-hooks-youve-used',
      },
      {
        label: 'What a REST API is',
        description: 'Reported in November 2025. Practise to explain it without jargon.',
        path: '/javascript/trivia/http-rest-api',
      },
      {
        label: 'Selectors and text, a CSS warm-up',
        description: 'For the question on CSS selectors, and as a short first step before the page.',
        path: '/css/coding/css-selectors-text-basics',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      "This guide is based on {reports} public reports of tests and interviews at IBM from 2020 to 2026: forum posts, comments and reviews. We also read {official} of IBM's own pages for candidates in December 2026. Questions show their years and not their source. We left out reports without a date, and questions on back-end subjects such as databases and operating systems.",
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full IBM practice set',
    copy:
      'Premium shows all locked questions in full, with the steps of a strong answer to each. It also opens our own coding tasks for the online test and the practice links of the seven days.',
    buttonLabel: 'Unlock the full IBM practice set',
    src: 'company_preview_ibm',
  },
  about: [
    'IBM frontend interview preparation',
    'IBM HackerRank test for front end jobs',
    'Styling a given HTML page in an online test',
    'JavaScript and React questions in an IBM interview',
  ],
  indexAnchorLabel: 'IBM frontend interview questions',
};
