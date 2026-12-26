import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Expedia frontend interview guide. The reported questions live with the process table (company-interview-processes.ts),
 * and the prompts here are the answer guides of its open first row and its 21 locked rows, in the order the rows appear.
 * The guide names no source (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method
 * note says how the questions were collected. The research record is docs/references/company-questions/expedia.md. Open
 * sections (decoders, lens titles, FAQ, free practice, plan focus up to its colon) name a locked row by its topic only and
 * never link its Premium task. "Expedia" stands for Expedia Group on the whole page. Nothing here is a leaked, confirmed
 * or official Expedia question.
 *
 * The candidates in the United States go by their level, SDE 3 (January 2026) and SDE 2 (October 2025); the others go by
 * place and date: August 2026 (SDE 2, no place), Gurgaon in July 2021 (SDE 2) and March 2023 (SDE 3), both with an offer,
 * Gurgaon in December 2023 (SDE 2, online test only) and August 2023 (SDE 2, city not named; the month of the post). Each
 * fact is told once: the final round of January 2026 in the first decoder, the endpoint that was down in the second, who had
 * algorithm tasks in the fourth. The third decoder holds our short answers to ten of the open questions; the page behind each
 * question has the full one. The questions for the recruiter stand in one FAQ and nowhere else.
 */
export const EXPEDIA_PREVIEW_TITLE = 'Expedia Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const EXPEDIA_PREVIEW_H1 = 'Expedia Frontend Interview Questions';
export const EXPEDIA_PREVIEW_DESCRIPTION =
  'Expedia frontend interview: a React app with REST and GraphQL, a TypeScript component, algorithm rounds in India, and {#questions} reported questions.';
export const EXPEDIA_PREVIEW_CANONICAL_PATH = '/companies/expedia/preview';
export const EXPEDIA_PREVIEW_TRUST_NOTE =
  'Candidates wrote about these questions after interviews at Expedia. We retold them in our words and added the answer guides. Expedia has confirmed none of it.';

export const EXPEDIA_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'expedia',
  label: 'Expedia',
  title: EXPEDIA_PREVIEW_TITLE,
  h1: EXPEDIA_PREVIEW_H1,
  description: EXPEDIA_PREVIEW_DESCRIPTION,
  canonicalPath: EXPEDIA_PREVIEW_CANONICAL_PATH,
  trustNote: EXPEDIA_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Expedia frontend prep guide',
    subtitle:
      'Prepare to build in React first. The two candidates who wrote about mostly frontend roles in the United States since October 2025 got React tasks and no algorithm tasks. In Gurgaon, India, the first round had algorithm tasks in 2021 and 2023. Anywhere else, ask your recruiter whether "coding" means React or algorithms. Nineteen of the {#questions} questions are free to read; begin with the first, a React app with missing parts. Most of the list is older: two candidates, from 2021 and 2023, named twenty-nine of the {#questions}.',
    caveat:
      'Nine of the questions were reported by two or three candidates, all the others by one. Most accounts name the topic and leave out the exact task. Nobody wrote about a take-home.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2018–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'First React against the clock, then answers without notes, then the design of a page',
    paragraphs: [
      'Both candidates in the United States since October 2025 had React code, and a third one was told to expect it. So it comes first. Short questions on JavaScript and React came up in the United States, in Gurgaon and in Geneva, often next to a small function to write. Practise those answers aloud.',
      'Page design comes last. Take the search results of a travel site. That exercise helps with three tasks on this page: a page to design, an autocomplete, and an app for places nearby. If you have only one evening, do day 1 of the plan.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Where these questions come from',
    paragraphs: [
      'We read ten of the {reports} accounts in full and saw only part of the other six, so some rows are short.',
      'The two that name most of the questions are from Gurgaon, July 2021, and from a candidate who posted in August 2023 without naming a city. This second one lists the thirteen topics of a round in a few words each, such as "Debounce" and "Flex vs grid", and we turned them into questions. Another account from Gurgaon, March 2023, repeats the topics of July 2021 almost word for word and adds three. We count the repeated ones once.',
      'The post about reviewing a React component also recommends a practice site, so part of it may be advertising. In December 2026 the only open role with "Front End" in its title was in Shenzhen, China, and no account comes from there.',
    ],
  },
  roundSpotlights: [
    {
      id: 'final-round',
      kicker: 'Round decoder',
      title: 'The Expedia final round: four interviews, two of them React coding',
      lede: [
        'One candidate wrote down how each part of this round went in January 2026.',
        'Another one, in October 2025, had a shorter round: behavioural questions, a system design and a React exercise.',
      ],
      facts: [
        {
          label: 'First, the React app',
          value: 'Missing parts to fill in, with data over REST and over GraphQL. Some time was left for a talk at the end, so bring two questions of your own.',
        },
        {
          label: 'Second, React and JavaScript',
          value:
            'Short questions on React and JavaScript, a web page to design, and the array method reduce to write. The recruiter had announced algorithm tasks. So prepare short answers too, whatever you were told.',
        },
        {
          label: 'Third, the system design',
          value: 'A back-end design, although the role was mostly frontend. The account names no system.',
        },
        {
          label: 'How to practise that design',
          value:
            'Design a hotel booking, the only back-end task from Expedia that we know of. Four points belong in it. Count the free rooms for each room type and night. Reserve in one database transaction: lower the count of each night, but never below zero. If one of the nights has no free room, undo the whole booking. Give each booking a key, so that a second click does no harm. Check the price again before payment.',
        },
        {
          label: 'Fourth, the TypeScript component',
          value:
            'Another React component, this time in TypeScript only. The type errors were the hard part, and the interviewer helped with them. Practise two things: fix the error, and say what it means.',
        },
        {
          label: 'Three types we would practise',
          value:
            'The props of a component. A list in state that starts empty: tell useState the type of its items, or TypeScript infers never[] and refuses the first item. The change event of an input: ChangeEvent, with HTMLInputElement as its type argument.',
        },
        {
          label: 'Three errors we would practise',
          value:
            "The method find may return undefined, so check the result before you read a field. With TypeScript's strict option, the error in a catch block has the type unknown until you test it, for example with instanceof Error. With a value of several possible types, check which one you have before you use a field that only one of them has.",
        },
        { label: 'After the task', value: 'Three of the four interviews ended with a conversation, so have one question ready for each person you meet.' },
      ],
      practiceLink: { label: 'Practise for the second interview: which hooks you have used, and when (free)', path: '/react/trivia/react-hooks-youve-used' },
      processLink: { label: 'See the second interview in the reported process', fragment: 'expedia-interview-process-1-stage-final-round-react-and-javascript' },
    },
    {
      id: 'react-app-with-missing-parts',
      kicker: 'Round decoder',
      title: 'The React app with missing parts: REST, GraphQL and how to split the time',
      lede: [
        'You get an unfinished React app and write the missing parts.',
        'The account does not say how much code was already there or what the data was.',
      ],
      facts: [
        {
          label: 'If you get 45 minutes',
          value:
            'No account gives the length. Our suggestion: 10 to read the app and send both requests once, 5 to write the type that both replies share, 10 for REST, 10 for GraphQL, and 10 for the messages (loading, failed, empty).',
        },
        {
          label: 'If an endpoint is down',
          value:
            'In this interview the GraphQL one did not work. Show the failed request, say what you expected from it, and go on with mock data.',
        },
        { label: 'Besides the code', value: 'Explain in React terms what you do: what stands in state, when a request starts, and what makes the list draw again.' },
        { label: 'How much GraphQL', value: 'One query with variables, sent with fetch, is enough to begin. The account names no GraphQL library.' },
      ],
      practiceLink: { label: 'Read the answer guide: one list, two APIs', fragment: 'one-list-two-apis' },
      processLink: { label: 'See this interview in the reported process', fragment: 'expedia-interview-process-1-stage-final-round-react-app' },
    },
    {
      id: 'javascript-and-react-round',
      kicker: 'Round decoder',
      title: 'JavaScript and React questions at Expedia: ten short answers to say aloud',
      lede: [
        'One round in August 2023 went through thirteen short topics, and six of them also came up in Gurgaon. It had a task too, but there was only time to explain the approach, and the candidate passed.',
        'These are our answers to ten of the questions above, in two to four sentences. Add an example from your own code to each. The full answers are free, behind the links in the list.',
      ],
      facts: [
        {
          label: 'Closures',
          value:
            'A function can read and change the variables around the place where it was written, even after the outer function has returned. A debounce function keeps its timer this way.',
        },
        {
          label: 'Hooks',
          value:
            'Functions that give a component state, effects and other React features. Name three, each with a case: useState for data that changes the screen, useEffect to synchronise with something outside React, useRef for a value whose changes should not cause a render.',
        },
        {
          label: 'Keys in a list',
          value:
            'A key tells React which item is which from one render to the next, so take an id from the data. With the index as the key, delete the first row, and the text typed into its field stays on the screen, now beside the data of the second row.',
        },
        {
          label: 'Function and class components',
          value:
            'Both can have state. A function gets it from hooks, and a hook of your own can share that logic. A class has this.state and lifecycle methods. New code uses functions, but an error boundary still has to be a class.',
        },
        {
          label: 'Promises and async/await',
          value:
            'A promise stands for a result that comes later, and it ends as fulfilled or rejected. A chain of promises replaces callbacks inside callbacks, with one catch for all the steps. With await, the same steps read like normal lines inside try and catch.',
        },
        {
          label: 'var, let and const',
          value:
            'var belongs to the whole function, let and const to the block. Before its declaration, a var reads as undefined, but reading a let or const throws an error. const forbids a new assignment, but the object in it can still change.',
        },
        {
          label: 'Currying and partial application',
          value:
            'Currying turns f(a, b, c) into f(a)(b)(c), with one argument in each call. Partial application fixes some arguments now and takes the others together in one later call, as bind does.',
        },
        {
          label: 'The keyword this',
          value:
            'In a normal function, the call decides what this is. In user.save() it is user. With const save = user.save, the call save() has undefined as its this in strict mode. An arrow function has no this of its own and uses this from the code around it.',
        },
        {
          label: 'Debounce',
          value:
            'It waits until the calls have stopped, for example for 300 milliseconds, and then runs once. That suits a search field. Throttle runs at most once in each period, which suits scrolling.',
        },
        {
          label: 'Flexbox and grid',
          value:
            'Flexbox lays items out in one direction, as a row or a column. Grid controls rows and columns together. Use flexbox for a toolbar and grid for a gallery of cards.',
        },
      ],
      practiceLink: { label: 'Then say what code prints: logs, promises and a timer (free)', path: '/javascript/trivia/js-event-loop-nested-microtask-output' },
      processLink: { label: 'See this round in the reported process', fragment: 'expedia-interview-process-2-stage-javascript-and-react-round' },
    },
    {
      id: 'algorithm-round',
      kicker: 'Round decoder',
      title: 'Algorithm questions at Expedia: five candidates had them, two did not',
      lede: [
        'Between 2021 and 2023, five candidates for frontend or full-stack roles had algorithm tasks.',
        'The two in the United States since October 2025 had none. One of them gives a reason: the job was mostly frontend work. No other account says what decides it, so ask your recruiter.',
      ],
      facts: [
        { label: 'How many', value: 'Two in an hour, two in an online test, or a single one in 45 minutes.' },
        { label: 'What kind', value: 'Tasks on arrays, strings, whole numbers and trees. The ten reported tasks are in the list above.' },
      ],
      practiceLink: { label: 'Begin with the best day to buy and sell a stock (free)', path: '/javascript/coding/js-best-time-to-buy-and-sell-stock' },
      processLink: { label: 'See the algorithm round in the reported process', fragment: 'expedia-interview-process-2-stage-algorithm-round' },
    },
    {
      id: 'manager-and-behaviours',
      kicker: 'Round decoder',
      title: 'Managers, directors and the five Behaviors',
      lede: [
        "Behaviors are Expedia's five principles for how its people work. Its interview guide announces behavioural questions and describes the STAR form for the answers: situation, task, action, result.",
      ],
      facts: [
        { label: 'The five Behaviors', value: 'Traveler First, Think Big, Operate with Excellence, Ownership Mindset and Succeed Together.' },
        {
          label: 'For the question on conflict',
          value:
            'Succeed Together fits. Expedia describes it as "challenging directly, debating hard, disagreeing when necessary, then committing fully".',
        },
        {
          label: 'How you use AI at work',
          value:
            'Some interviews ask about this, says Expedia. Bring one example that saved you time, and one time when you did not trust the answer.',
        },
        {
          label: 'Why you want to work there',
          value:
            "Expedia's page for technology jobs tells you to ask yourself this. Have two sentences ready: one on a product of theirs that you would improve, and one on a line in the job ad that fits your work.",
        },
      ],
      practiceLink: { label: 'How to tell a STAR story, with an example for each step (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the manager rounds in the reported process', fragment: 'expedia-interview-process-2-stage-hiring-manager-and-director' },
      drill: {
        note: "Six questions that candidates reported, in our words, and two from Expedia's own pages. A \"general role\" is a software engineering role without a frontend part.",
        questions: [
          { id: 'conflict-in-the-team', text: 'Tell us about a conflict in your team, and how you dealt with it.', source: 'Gurgaon, 2021, and a general role, 2025' },
          { id: 'improve-a-past-project', text: 'Take a project from your resume. What would you do better today?', source: 'Gurgaon, March 2023' },
          { id: 'example-of-leading', text: 'Give an example of a time when you led.', source: 'Gurgaon, March 2023' },
          { id: 'a-risk-you-took', text: 'Tell us about a risk you took, and whether it paid off.', source: 'General role, United States, 2021' },
          {
            id: 'architecture-of-your-project',
            text: 'How is the system you work on now built, and what gave you trouble in it?',
            source: 'Gurgaon, July 2021',
            kind: 'view',
          },
          { id: 'learned-recently', text: 'What have you learned recently, and how do you keep up to date?', source: 'Gurgaon, 2021 and 2023', kind: 'view' },
          { id: 'why-expedia', text: 'Why do you want to work with us?', source: "Expedia's page for technology jobs, 2026", kind: 'view' },
          { id: 'ai-in-your-work', text: 'How do you use AI in your own work?', source: "Expedia's page on AI in hiring, 2026", kind: 'view' },
        ],
        checks: ['A story takes about two minutes, a "why" question less than one.', 'I can name the Behavior it shows, without saying its name in the story.'],
        viewChecks: ['It takes less than a minute out loud.', 'I give one example from my own work.'],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your role at Expedia',
    intro: "Our advice, not Expedia's.",
    items: [
      {
        title: 'Mostly frontend roles in the United States',
        description:
          'The four interviews of the final round ask for different things. Train each one by itself, and give the short answers as much time as the code.',
        practiceFocus: 'Days 1, 2, 4 and 5 of the plan.',
      },
      {
        title: 'Frontend work in India',
        description:
          'The questions on JavaScript and React came right after the algorithms and took up to an hour, in 2021 with three small tasks in between. For SDE 3, the higher of the two reported levels, choose one system you know in every detail: it serves the talk about architecture and the one about leading.',
        practiceFocus: 'Days 6 and 4 of the plan, and one project told in two, five and ten minutes.',
      },
      {
        title: 'Graduates and interns',
        description:
          'Expedia names your steps itself, in the third table above. In 2018 an intern in India had tasks on a linked list, a hash map and trees, and had to explain lines of the resume in all three interviews. So know each line of yours.',
        practiceFocus: 'A binary tree, a linked list and a hash map by hand, talking all the time, and the to-do list in React.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the reported questions',
    intro:
      'One guide for each locked row and for the open first one: a short version of the task, what to ask first, an outline of a strong answer and one common miss. We wrote them, and Expedia has seen none.',
    itemListName: 'Expedia frontend interview answer guides',
    items: [
      {
        id: 'one-list-two-apis',
        title: 'One list, two APIs, and the first ten minutes',
        statement: 'Finish a small React app, so that it loads one list over REST and over GraphQL.',
        whatThisMeasures: 'Whether you find your way in code that somebody else began.',
        clarifyFirst: ['Do both requests return the same data?', 'What should the screen show while it waits, when it fails and when the list is empty?'],
        strongAnswer: [
          'Read for ten minutes first. Start the app, go through it from the top component down, and send each request once with the network tab open. Then say in which order you will close the gaps.',
          'Write down what the screen needs as one type, for example `type Stay = { id: string; name: string; price: number }`. Both APIs have to end up in this shape. TypeScript does not check a reply while the app runs, so say where you would check it.',
          'For both requests, look at `res.ok` before you call `res.json()`. A 404 or a 503 does not make `fetch` reject.',
          'A GraphQL request is usually a `POST` with `JSON.stringify({ query, variables })` as its body and `Content-Type: application/json` as a header. A failed query often arrives with status 200, so read `errors` before you touch `data`. Both can come together: ask whether to show the part that arrived or a message.',
          'Give each API its own function, `loadOverRest(signal)` and `loadOverGraphql(signal)`, and let both return a `Promise<Stay[]>`. The component cannot tell which one it got.',
          'Keep one status for the screen: loading, ready or failed, with its own message for an empty list. Abort the request in the cleanup of the effect, and begin the `catch` with `if (signal.aborted) return`, or an aborted request shows up as failed.',
          'Have an answer to "REST or GraphQL, and why?" GraphQL fits a screen that needs fields from several places in one request. REST fits data that many people read, because browsers and a CDN cache a `GET` by its URL. With GraphQL that takes extra work.',
        ],
        commonMiss: 'The component gets copied for the second API, and from then on each fix has to be made twice.',
        resourceLabel: 'Load one list over REST and over GraphQL (free)',
        resourcePath: '/react/coding/react-rest-and-graphql-list',
      },
      {
        id: 'reduce-from-an-empty-file',
        title: 'Reduce by hand: one loop and four awkward inputs',
        statement: 'Rebuild the `reduce` of JavaScript arrays, so that it gives the same results as the built-in one.',
        whatThisMeasures: 'Whether you know the contract of a method you use each week.',
        clarifyFirst: ['A function that takes the array, or a polyfill on `Array.prototype`?', 'Should an empty array behave as it does in the built-in version?'],
        strongAnswer: [
          'Say the contract first: the callback gets `(acc, value, index, array)`, and what it returns is the next `acc`. If the callback is not a function, the built-in method throws a `TypeError`, even for an empty array.',
          'If they want TypeScript, the result has a type of its own: `reduce<T, U>(list: T[], callback: (acc: U, value: T, index: number, array: T[]) => U, start: U): U`. A call without `start` needs a second signature, in which the result is a `T`.',
          'Begin with the easy half, where a start value comes in: a loop from 0 and one line, `acc = callback(acc, list[i], i, list)`.',
          'Read `list.length` once, before the loop, and pass over gaps with `if (i in list)`. The built-in method does both. An element that holds `undefined` is not a gap.',
          'Without a start value, the first element that exists becomes `acc`, and the loop goes on right after it. For `[5]` the callback does not run at all.',
          'Count the arguments to see whether a start value came in: `function myReduce(list, callback, ...rest)` and `rest.length > 0`.',
          'As a polyfill it is a normal `function (callback, ...rest)` that reads the array from `this`. An arrow function has no `this` of its own. Add a new method with `Object.defineProperty`, `writable: true` and `configurable: true`. After a plain assignment it would turn up in each `for...in` loop over an array.',
          'Then try the four inputs. `[]` without a start value throws a `TypeError`, and `[, ,]` does too, because it holds only gaps. `[, 1, 2]` adds up to 3. With `undefined` as the start value, the callback runs for the first element as well.',
        ],
        commonMiss: 'A start value of 0 when none is given. The sum still works, and each product is 0.',
        resourceLabel: 'Write reduce (Premium)',
        resourcePath: '/javascript/coding/js-array-prototype-reduce',
      },
      {
        id: 'page-into-parts',
        title: 'From a page on the screen to parts, state and requests',
        statement: 'Open the web page of the company. How would you build it?',
        whatThisMeasures: 'Where you keep each piece of data once the page is cut into parts.',
        clarifyFirst: ['The whole page, or the part you find hardest?', 'Shall I talk and draw, or write code for one part?'],
        strongAnswer: [
          'Scroll through the page once and name what you see. If you may choose, take the search form with its results.',
          'Draw one box for each thing that changes on its own: the place field, the calendar, the number of guests, one card in the list.',
          'Sort the state. Place, dates, guests and filters go into the URL, so that a link shows somebody else the same search. Half-typed text stays in its field.',
          'Replies from the server go into a cache. Say how long it keeps a price, for example one minute, and that the page asks for the price again before somebody books.',
          'Write the request next to each box, with the fields that come back. A card needs an id, a name, a price with its currency, and an image with its width and height, so that the page does not jump.',
          'Then show two bad moments: a search that fails, and the reply to an old search that arrives after the new one.',
          'Plan 15 minutes for all of it. The same interview had two more subjects.',
        ],
        commonMiss: 'Ten minutes on colours, grid and framework, and no word about data.',
        resourceLabel: 'From a picture to components and state (Premium)',
        resourcePath: '/system-design/ui-component-state-from-mock',
      },
      {
        id: 'component-as-a-pull-request',
        title: "Five things to check in somebody else's component",
        statement: 'A colleague wants to merge this React component. Go through it aloud: what is wrong, why, and what would you write instead?',
        whatThisMeasures: 'Whether you can tell a bug from a matter of taste.',
        clarifyFirst: ['Shall I list everything first, or fix things as I find them?', 'Which version of React is it, and is React Compiler on?'],
        strongAnswer: [
          'Read the whole file first, and ask what the component is for. Then check five things in this order: state, effects, lists, renders, markup.',
          'State: can a value be worked out while rendering? A filtered list with a `useState` of its own, filled by an effect, shows the old result for one render. One line replaces both: `const visible = items.filter((x) => x.city === city)`. And `items.push(item); setItems(items)` hands React the same array, so the new item stays hidden until something else renders the list.',
          'Effects: compare the dependencies with what the code reads, then look for the cleanup. Without it, an old, slow reply can win over a new one.',
          'Lists: "If I delete the first row, the note typed there shows up in the next row, because the key is the index. Take `item.id`." A missing key does the same.',
          'Renders: a new function on each render matters only if something compares it, such as a child in `memo`. Ask for a measurement before you ask for `useCallback`.',
          'Markup: a `div` with `onClick` where a `button` belongs, a field without a label, an error shown by colour alone.',
          'Abstraction: offer one by name, such as a hook `useStays(city)` for data, loading and error.',
          'Word every comment like the one on lists: effect, cause, proposal. Block the merge for lost input, wrong data or a control the keyboard cannot reach. The rest are suggestions.',
        ],
        commonMiss: 'You name ten small things and never say which one has to be fixed before the merge.',
        resourceLabel: 'Four pull requests to review (Premium)',
        resourcePath: '/react/coding/react-four-pull-requests-review',
      },
      {
        id: 'autocomplete-on-a-whiteboard',
        title: 'The path of one letter, from the field to the list',
        statement: 'Design an autocomplete for places: somebody types "par" and chooses Paris.',
        whatThisMeasures: 'Whether you see the hard parts behind a small field.',
        clarifyFirst: ['Do the options come from a server, and how many can there be?', 'Must the person choose from the list, or is free text fine?'],
        strongAnswer: [
          'Draw five boxes: field, cache, pause, request, list. Then follow one letter through them.',
          'On each change of the text, clear the waiting timer and abort the running request. Only then look into the cache.',
          'Say why. Somebody types "pari" and deletes the "i". The list for "par" comes out of the cache at once, and then the old reply for "pari" overwrites it.',
          'Cache: a `Map` from the trimmed, lower-case text to its list, with a limit such as 50 entries.',
          'Pause: about 250 ms after the last letter, and no request for a single letter. Put the text into the URL with `encodeURIComponent`.',
          'Five states to draw: nothing typed, waiting, options, nothing found, failed. An aborted request is none of them, so begin the `catch` with `if (signal.aborted) return`.',
          'For other teams it takes three props: `loadOptions(text, signal)`, `getText(option)` for the text of a choice, and `onSelect(option)`.',
          'Keyboard and screen reader: the focus stays in the `input`, which has `role="combobox"`. `aria-expanded` says whether the list is open, and `aria-controls` points to it (`role="listbox"`). Each `role="option"` needs an id, so that `aria-activedescendant` can name the one the arrow keys have reached. That one also gets `aria-selected="true"`, and Enter takes it. With none reached, Enter leaves the typed text as it is.',
        ],
        commonMiss: 'Only a pause. It makes requests rarer, but an old reply can still replace a newer one.',
        resourceLabel: 'Build the field in React (free)',
        resourcePath: '/react/coding/react-autocomplete-search-starter',
      },
      {
        id: 'state-in-numbered-slots',
        title: 'A list of slots, a queue, and a value that belongs to one render',
        statement: 'How does `useState` work under the hood?',
        whatThisMeasures: 'Whether you know the reason behind the rules of hooks.',
        clarifyFirst: ['Do you want the idea, or the names React uses inside?', 'Shall I write a tiny version of it?'],
        strongAnswer: [
          'The state is not in your function. React keeps a record for each component on the screen, a fiber, with a list of its hooks in the order of their calls.',
          '`useState(0)` adds a slot to that list on the first render. On later renders the first call reads the first slot, the second call the second. The slots have no names, so a hook inside an `if` shifts all the ones after it.',
          'The setter puts an update into the queue of its slot and asks React for a render. Two calls of `setCount(count + 1)` in one click both say the same number, so you get one more. Two of `setCount((c) => c + 1)` give two more.',
          '`count` is a constant of the render that created it. The line after `setCount(5)` still sees the old number.',
          'Several setters in one event lead to one render. With `createRoot`, since React 18, that is also true in a timer. Setters before and after an `await` usually make two renders. If the new value is the same (`Object.is`), React can skip the render.',
          'If they want code, a dozen lines will do: an array `slots`, an `index` that goes back to 0 before each render, and `const i = index++` in `useState`. The start value goes into `slots[i]` only while that slot is new. The setter takes a value or a function of the old value, writes the result into `slots[i]` and renders again. Say what your version leaves out: it has no queue, so each call renders at once.',
        ],
        commonMiss: 'Only "it is asynchronous", with no word on the queue or on the value that belongs to one render.',
        resourceLabel: 'Read why hooks depend on their order (free)',
        resourcePath: '/react/trivia/react-why-hooks-have-rules',
      },
      {
        id: 'one-slow-page-with-numbers',
        title: 'One slow page, with a number before and after',
        statement: 'How would you make an app of yours faster?',
        whatThisMeasures: 'Whether you measure before you change something.',
        clarifyFirst: ['Slow to load, or slow to react to a click?', 'An app I have worked on, or one you have in mind?'],
        strongAnswer: [
          'Open with one minute on an app you worked on: what was slow, how you saw it, what you changed, which number moved. Without a number, say how you would get it.',
          'Match the measure to the complaint. Loading: LCP (Largest Contentful Paint), the time until the largest element shows, good up to 2.5 seconds. A click: INP (Interaction to Next Paint), the wait until the page answers, good up to 200 milliseconds. Content that jumps: CLS (Cumulative Layout Shift), good up to 0.1.',
          'For loading, open the network panel first. Images larger than their place need `srcset` with `sizes`, code for other pages needs `lazy` with a dynamic `import()` inside `Suspense`, and requests that wait for each other without a reason need `Promise.all`. If the first reply is already late, look at the server, and send ready HTML from a cache or a CDN. For later visits, give a long cache time to files whose name changes with their content.',
          'For a slow click, record it in the Performance panel of the browser. If React takes the time, the React Profiler names the components that rendered.',
          'Move the state down to the part that uses it. `memo` comes after that, and React Compiler can add much of it for you. In a long list, draw only the rows in view.',
          'Finish with what keeps it fast: a limit on the size of the bundle in the build, and the same measure from real visits a week later.',
        ],
        commonMiss: 'You list `memo`, `useMemo` and lazy loading in one breath, and cannot say which of them helped and by how much.',
        resourceLabel: 'From a slow page to its bottleneck (free)',
        resourcePath: '/javascript/trivia/js-performance-profiling-workflow',
      },
      {
        id: 'what-counts-as-a-duplicate',
        title: 'One line with Set, and what it does not catch',
        statement: 'Remove the duplicates from an array such as `[3, 1, 3, "1"]`.',
        whatThisMeasures: 'Whether you ask what "the same" means before you give the short answer.',
        clarifyFirst: ['What is in the array: numbers, strings or objects?', 'Does the order have to stay, and which copy wins, the first or the last?'],
        strongAnswer: [
          'For numbers and strings: `[...new Set(list)]`. One pass, and each value stays where it came first.',
          'A `Set` keeps one `NaN`, which is what you want. It keeps both 1 and "1", and also two objects with the same content.',
          'For objects, agree on a key: `const seen = new Set()` and `list.filter((x) => !seen.has(x.id) && seen.add(x.id))`. The first copy wins.',
          'If the last copy should win, put them into a `Map` by id and take its values. Each one keeps the place of its first copy.',
          'Without `Set`: `list.filter((x, i) => list.indexOf(x) === i)`. Each element is searched from the start, which makes n² steps, and `NaN` disappears completely.',
          'Be careful with `JSON.stringify` as a key. `{ a: 1, b: 2 }` and `{ b: 2, a: 1 }` give different strings.',
        ],
        commonMiss: '`new Set` on objects from an API. Nothing is removed, and no error tells you.',
        resourceLabel: 'Remove duplicates (Premium)',
        resourcePath: '/javascript/coding/js-unique-array',
      },
      {
        id: 'pair-in-one-pass',
        title: 'Look for the partner before you store the number',
        statement: 'Find the pair with a given sum and say where the two numbers stand: for `[4, 1, 4]` and 8, the positions are 0 and 2.',
        whatThisMeasures: 'How you get from two loops to one.',
        clarifyFirst: ['Positions, or the numbers themselves?', 'May one element be used twice?'],
        strongAnswer: [
          'The slow version has two loops and n² steps. Its inner loop looks for one number that you already know, `target - value`.',
          'So remember what you have seen, in a `Map` from number to position. One pass, up to n entries: you pay with memory for time.',
          'Look for the partner first and store the number afterwards. With the target 8, `[4, 1, 5]` has no pair, because the 4 cannot find itself.',
          'Ask the `Map` with `has`. Position 0 counts as false, so `if (seen.get(partner))` misses the pair in `[4, 1, 4]`.',
          'If the array is sorted, two pointers from both ends need no `Map`. Sum too small: move the left one. Too large: move the right one.',
          'Run negative numbers, a target of 0, and a list without a pair.',
        ],
        commonMiss: 'If you fill the whole `Map` first and search afterwards, the 4 finds itself.',
        resourceLabel: 'Write it with tests, the first of four number tasks (Premium)',
        resourcePath: '/javascript/coding/js-number-warm-ups',
      },
      {
        id: 'palindrome-from-its-middle',
        title: 'Every palindrome has a middle',
        statement: 'Find the longest palindrome inside a string: in "levels" it is "level".',
        whatThisMeasures: 'Whether you can say what makes a working idea slow.',
        clarifyFirst: ['One connected substring, or may I skip characters?', 'If two are equally long, which one?'],
        strongAnswer: [
          'Name the slow version first: check every substring. That is n³ steps, and you can test against it.',
          'Then use the middle. A string of n characters has 2n - 1 of them: each character, and each gap between two characters for even ones such as "abba".',
          'From a middle, step left and right while both places are inside the string and hold the same character. When the loop ends, both ends stand one step too far out, so the result is `s.slice(left + 1, right)`. Keep the longest.',
          'The cost is n² steps at worst and almost no memory. An algorithm by Manacher needs only about n steps: name it, and do not write it.',
          'Plain recursion drops a character on one side or the other and tries again: over a million calls for 20 different letters. If you begin with it, say this number, and then change to the middles.',
          'Run an empty string, one character, "abba", and one letter repeated.',
        ],
        commonMiss: 'Only middles on a character. "abba" then gives a single letter.',
        resourceLabel: 'Longest palindrome in a string (Premium)',
        resourcePath: '/javascript/coding/js-longest-palindromic-substring',
      },
      {
        id: 'square-and-halve',
        title: 'Twenty rounds instead of a million, with exact digits',
        statement: 'Compute a to the power of b, modulo c, for large whole numbers: for 3, 50 and 7 it is 2.',
        whatThisMeasures: 'Whether you know where numbers in JavaScript stop being exact.',
        clarifyFirst: ['How large can the three numbers get, and do they arrive as numbers or as strings?', 'Can `b` be 0, or `a` be negative?'],
        strongAnswer: [
          'Show why the short way fails: `3 ** 50 % 7` gives 0, because the power is rounded before the remainder is taken.',
          'Take the remainder after each multiplication, and the numbers stay small. If `b` is a million, that is a million rounds.',
          'Halve `b` instead. If `b` is odd, multiply the result by the base. Then square the base and halve `b`, rounding down. A million needs 20 rounds.',
          'Start with `result = 1 % c` and `a = a % c`. If `c` is 1, the answer is then 0. If `b` is 0, it is 1 for each larger `c`.',
          'The trap is the square. Once the base can be larger than about 94 million, `a * a` leaves the exact range, and you get wrong digits without an error. So calculate with `BigInt`, and turn the result back into a number only if `c` is no larger than `Number.MAX_SAFE_INTEGER`.',
          'An input of 20 digits has to come in as a string or `BigInt`. A plain number has already lost its last digits.',
          'If `a` is negative, the remainder can be negative too: `-7 % 3` is -1. For a result from 0 up, add `c`, but only to a negative remainder.',
        ],
        commonMiss: 'Tests with small numbers only. 2 to the power of 10 is right in each version, also in the wrong ones.',
        resourceLabel: 'Remainder of a very large power (Premium)',
        resourcePath: '/javascript/coding/js-modular-power',
      },
      {
        id: 'negatives-first-in-order',
        title: 'Two passes that keep the order',
        statement: 'Put the numbers below zero first, and keep the order inside both groups: `[4, -2, 7, -5, 1]` becomes `[-2, -5, 4, 7, 1]`.',
        whatThisMeasures: 'How closely you read the example. That the order stays is only visible there.',
        clarifyFirst: [
          'You cannot ask anybody in an online test. Read the example instead: does it keep the order?',
          'Does the function return a new array, or change the one it gets?',
        ],
        strongAnswer: [
          'The safe answer is one line: `[...list.filter((n) => n < 0), ...list.filter((n) => n >= 0)]`. The order stays, and 0 goes with the positive ones.',
          'If the array itself has to change, copy the result back into it.',
          'Or sort it, `list.sort((a, b) => Number(a >= 0) - Number(b >= 0))`: equal elements keep their order since ES2019. That costs n log n.',
          'The well-known version with one pass swaps each negative number with the first positive one. It needs no memory and loses the order: our example then ends in 7, 4, 1.',
          'Can you keep the order without a second array? Moving the numbers one place at a time takes n² steps. Rotating whole blocks, half by half, takes n log n.',
          'Run an empty array, one kind of number only, and a 0 in the middle.',
        ],
        commonMiss: 'If you compare your output with the example by eye, 4, 7, 1 and 7, 4, 1 look alike. The test tells them apart.',
        resourceLabel: 'Write it with tests, the second of four number tasks (Premium)',
        resourcePath: '/javascript/coding/js-number-warm-ups',
      },
      {
        id: 'sum-tree-in-one-walk',
        title: 'Each node reports its sum, or that something is wrong below',
        statement: 'Return true if each inner node of a binary tree equals the sum of all nodes below it.',
        whatThisMeasures: 'Whether one recursive function can carry two answers.',
        clarifyFirst: ['Look on the page first: is an empty tree a sum tree, and is a single leaf?', 'Two children, or everything below? The example decides.'],
        strongAnswer: [
          'Check an example by hand. Our tree has 19 at the root, 7 and 5 below it, and 3 and 4 below the 7. The two children make 12, the whole subtrees make 14 and 5. So the 19 is right only if everything below counts.',
          'The simple version returns only true or false, and adds up the same nodes again on each level. Let the function return the sum of the subtree instead, and `null` if something below is wrong. Then it visits each node once.',
          'An empty place returns 0, and a leaf returns its value.',
          'An inner node asks both sides first. If one of them is `null`, or if its own value is not `left + right`, it returns `null`. Otherwise it returns its value plus both sums.',
          'The answer is `total(root) !== null`. With `Boolean(total(root))`, a correct tree full of zeros would count as wrong.',
          'Test an empty tree, one leaf, a node with one child, and a mistake far down on the right side.',
        ],
        commonMiss: 'You compare a node with its two children only, and refuse our tree.',
        resourceLabel: 'Walk through a binary tree: right view and deepest leaves (free)',
        resourcePath: '/javascript/coding/js-tree-right-view-and-deepest-leaves',
      },
      {
        id: 'counter-as-class-and-function',
        title: 'The class version first, while there is time',
        statement: 'Build a counter in React, once as a class and once as a function. Write both as if they went live tomorrow.',
        whatThisMeasures: 'What "production-ready" means to you in a tiny task.',
        clarifyFirst: ['Is there a lowest and a highest value?', 'What do you count as production-ready: tests, accessibility, limits?'],
        strongAnswer: [
          'State in the class, as a field and without a constructor: `state = { count: this.props.start ?? 0 };`',
          'Its handler as an arrow function: `add = (step) => this.setState((s) => ({ count: Math.max(0, s.count + step) }));`. An ordinary method loses `this` when you pass it on.',
          'Call it in the button, `onClick={() => this.add(1)}`. With `onClick={this.add}` the click event arrives as the step, and the number turns into `NaN`.',
          'The function version is two lines: `const [count, setCount] = useState(start ?? 0)` and `const add = (step) => setCount((c) => Math.max(0, c + step))`.',
          'Two differences: `this.setState` merges your object into the state, while the setter from `useState` replaces it. A class reads `this.props` when the line runs, while a function keeps the props it was called with.',
          'Ready for production: real `button` elements with a label such as "One more guest", limits that come in as props, and the number in an `output`, so that a screen reader announces it.',
          'At the limit, set `aria-disabled="true"` and let the click do nothing. A `disabled` button would lose the focus. Then write one test that clicks up three times and down four.',
        ],
        commonMiss: 'The function version gets all the polish, and no time is left for the class.',
        resourceLabel: 'Build the counter (free; then write the class)',
        resourcePath: '/react/coding/react-counter',
      },
      {
        id: 'promise-by-hand',
        title: 'A promise by hand: settle once, call back later',
        statement: 'Write your own promise, with a `then` that can be chained.',
        whatThisMeasures: 'Whether you know what `then` gives back.',
        clarifyFirst: ['How far should I go: `then` and `catch`, or the static methods as well?', 'May I use `queueMicrotask`?'],
        strongAnswer: [
          'Three fields: a state (pending, fulfilled or rejected), a value and a list of waiting callbacks. The function that comes in runs at once, inside a `try`, so that an error in it rejects the promise.',
          'The first call of `resolve` or `reject` wins, so both share one flag. After `resolve(slowPromise)`, a `reject` does nothing, although no result is there yet.',
          '`resolve` has a second job: if it gets a promise, it waits for that one. The same goes for any object with a `then` method. Call that `then` in a microtask, with a new pair of `resolve` and `reject`, and reject if it throws. A promise that is resolved with itself rejects with a `TypeError`.',
          '`then` returns a new promise. What the callback returns goes into its `resolve`, so a returned promise is waited for. What the callback throws goes into its `reject`.',
          'Callbacks run later, even if the result is already there. `queueMicrotask` puts them before any timer, as in the built-in version.',
          'A missing callback hands the result on. A value passes through `catch`, and an error skips each `then` until one handles it. So `catch(fn)` is `then(undefined, fn)`.',
          'Test a value after a timer, an error caught two steps later, and a callback that returns a promise.',
        ],
        commonMiss: 'If `then` returns `this`, the second step in the chain gets the first value again.',
        resourceLabel: 'Write a promise from scratch (Premium)',
        resourcePath: '/javascript/coding/js-promise-polyfill',
      },
      {
        id: 'flatten-to-the-last-level',
        title: 'All levels, in order, and what happens when there are too many',
        statement: 'Flatten a nested array and keep the order: `[1, [2, [3]]]` becomes `[1, 2, 3]`.',
        whatThisMeasures: 'Whether you can write a recursion that keeps the order.',
        clarifyFirst: ['All levels, or only the first?', 'May I use `flat`, or shall I write it by hand?'],
        strongAnswer: [
          'Name the built-in answer, `list.flat(Infinity)`, then offer to write it. Without an argument, `flat` removes one level.',
          'By hand, use one result array for all calls. Walk through the list. For `Array.isArray(item)` the function calls itself, and everything else is pushed.',
          'Passing that one array down matters. `result = result.concat(flatten(item))` copies the whole result again at each step.',
          'A depth is one more argument: go deeper only while `depth > 0`, and pass on `depth - 1`.',
          'Recursion has a limit: an array many thousands of levels deep ends in a `RangeError`, in `flat(Infinity)` too. A stack of your own, with each array and its next index, goes on.',
          'Gaps: `flat` leaves them out, while a `for...of` loop sees `undefined`. Decide which one you want.',
        ],
        commonMiss: 'The shortcut `String(list).split(",")` turns numbers into strings and cuts "a,b" in two.',
        resourceLabel: 'Flatten one level (free), then all of them',
        resourcePath: '/javascript/coding/js-flatten-once',
      },
      {
        id: 'places-on-a-list-and-a-map',
        title: 'One kind of place, one result, two views',
        statement: 'Design an app for places nearby: people find them, narrow the list down and save the ones they like.',
        whatThisMeasures: 'Whether your thinking starts with the person.',
        clarifyFirst: [
          'Is the person already in the city, or planning at home?',
          'What do people do with a place: rate it, sort it, or save it in a list?',
        ],
        strongAnswer: [
          'Fix the scope in one sentence, for example: "Somebody in a city finds a place within walking distance, compares three and saves one."',
          'Use one type for every kind of place: `Place` with `id`, `kind`, `name`, `lat`, `lng`, `rating`, and a `details` field that differs by `kind`.',
          'List and map are two views of the same result. They share the places and one `selectedId`: a tap on a pin scrolls the list, and a tap on a card moves the map.',
          'Filters, order and the visible part of the map go into the URL. The request carries the same values and gets one page of places back, with a total.',
          'Moving the map must not send a request for each step. We would show a button, "Search this area".',
          'Pins that lie close together become a group that opens on zoom. It counts only the places on the loaded page, so say that on the map, or let the server do the grouping.',
          'Saving: show the place as saved at once, send the request, and take it back with a message if that fails.',
        ],
        commonMiss: 'Three apps in one, with a page, a filter bar and a request each for hotels, restaurants and activities.',
        resourceLabel: 'Design a hotel search page (Premium; add the map yourself)',
        resourcePath: '/system-design/hotel-search-page-frontend',
      },
      {
        id: 'comments-on-somebody-elses-code',
        title: 'Three inputs that show what is wrong',
        statement:
          'Here is a short piece of plain JavaScript. What do you think of it? An example of ours: `function show(names, limit) { names.sort(); box.innerHTML = names.slice(0, limit || 10).join("<br>"); }`',
        whatThisMeasures: 'Whether you can criticise code in a way a colleague would accept.',
        clarifyFirst: ['What should this code do, and where does it run?', 'Is it already in use?'],
        strongAnswer: [
          'Start with what happens when the code runs: it sorts the names, takes the first ones and writes them into the page.',
          'Run three inputs through it in your head: an empty list, `null`, and a limit of 0. The first leaves an empty box, the second throws, and the third shows ten names, because `0 || 10` is 10. `limit ?? 10` keeps the 0.',
          '`sort()` has two faults here. It puts "Zoe" before "adam" and "Émile" at the end, so names need `localeCompare`. It also reorders the array of the caller, while `toSorted()` returns a new one.',
          'A name that a user typed becomes markup through `innerHTML`, and an `onerror` attribute in it runs code. With `textContent` the `<br>` would show as text, so create one element per name.',
          '`box` is a hidden global. Pass it in as an argument.',
          'In other code, look for timers in a `var` loop, which all see the last value, and for a forgotten `await`.',
          'Make two groups: what breaks for somebody, and what you would only write in another way. Bring a proposal for each point in the first group, and say what you would keep.',
        ],
        commonMiss: 'Arrow functions and `const` everywhere make the code look newer, and it still reorders the array of the caller.',
        resourceLabel: "Review a colleague's code, then rewrite it (Premium)",
        resourcePath: '/javascript/debug/js-debug-spoken-prefix-review',
      },
      {
        id: 'window-that-grows-and-shrinks',
        title: 'Grow on the right, shrink on the left',
        statement:
          'Cut out the shortest piece of a string in which every character of a second string appears: for "a sea view room" and "sew" it is "sea view".',
        whatThisMeasures: 'Whether you can keep both ends of a range right.',
        clarifyFirst: ['If a character is needed twice, does it have to be in there twice?', 'What do I return if there is no such substring?'],
        strongAnswer: [
          'Name the naive version, a check of each substring, and its cost. Then write the fast one.',
          'Count the characters you need in a `Map`, and keep one number, `missing`, for how many are still to be found.',
          'Move `right` one step at a time and lower the count of its character. If that character was still needed, `missing` goes down too. A negative count means one too many.',
          'When `missing` is 0, the window is complete. Now move `left`: note the window if it is the shortest so far, give the character back, and stop when something is missing again.',
          'Each end only moves forward. That makes about 2n steps, although one loop sits inside the other.',
          'Production-ready, in this task: return early if the second string is empty or longer than the first. Use names like `windowStart` instead of `i`. Remember the best window as two numbers, not as a new string each time.',
          'Run two equal strings, "aa" in "aba" (the answer is "aba"), and a case where the last character completes the window.',
        ],
        commonMiss: 'A `Set` of needed characters forgets how many there are: for "aa" in "aba" it gives "a".',
        resourceLabel: 'Smallest window, second function (Premium)',
        resourcePath: '/javascript/coding/js-common-substring-and-minimum-window',
      },
      {
        id: 'next-number-in-three-steps',
        title: 'Three steps from the right end',
        statement: 'Return the next larger number with exactly the same digits: 5286 becomes 5628.',
        whatThisMeasures: 'Whether you can find a rule from small examples.',
        clarifyFirst: ['What comes back when there is no larger number, as for 8652?', 'Is there an upper limit, such as 32 bits?'],
        strongAnswer: [
          'Name the naive way and its price: ten different digits have 3,628,800 orders.',
          'Write the digits as a list, `[...String(n)]`, and look at 5286. The 86 at the end is as large as it can be, so the change has to happen at the 2.',
          'Step one: from the right, find the first digit that is smaller than the one after it, here the 2. If there is none, as in 8652, no larger number exists.',
          'Step two: from the right again, find the first digit larger than that 2. Here it is the 6. Swap them: 5682.',
          'Step three: reverse what stands after that place. The 82 becomes 28, and the answer is 5628. Those digits were falling, so turned round they are as small as possible.',
          'The cost is linear in the number of digits.',
          'Check equal digits with 1322, which becomes 2123, and 2321, which becomes 3122. And mind the limit: 1888888888 fits into 32 bits, its answer 8188888888 does not.',
        ],
        commonMiss: 'You swap two neighbours and stop. 5286 then becomes 5826, which is larger but not the next one.',
        resourceLabel: 'Write it with tests, the third of four number tasks (Premium)',
        resourcePath: '/javascript/coding/js-number-warm-ups',
      },
      {
        id: 'running-products-and-zero',
        title: 'Divide two running products, and start again at a zero',
        statement: 'Numbers arrive one by one. `record(n)` takes one in, and `productOfLast(k)` multiplies the last k of them.',
        whatThisMeasures: 'Whether you find the input that breaks the trick.',
        clarifyFirst: ['Is k fixed, or can it change with each call?', 'Can a number be 0?'],
        strongAnswer: [
          'Version one keeps all numbers and multiplies the last k. `record` costs one step, `productOfLast` costs k.',
          'If k is fixed, keep the last k numbers, one running product of those that are not 0, and a count of the zeros. Divide by the number that goes out first, then multiply by the one that comes in: that keeps the product small and exact.',
          'If k can change, store running products. Start with `[1]`, and for each number push the last product times that number. The answer is the last product divided by the one k places earlier.',
          'Zero breaks it: after a 0, every running product is 0, and you would divide 0 by 0. So when a 0 arrives, begin a new list, `[1]`.',
          'If k reaches back beyond the start of that list, the last k numbers include the 0, and the answer is 0. Count all numbers as well, so that you can refuse a k that is too large.',
          'Walk through `record(6)`, `record(7)`, `record(0)`, `record(5)`: `productOfLast(1)` is 5 and `productOfLast(2)` is 0.',
          'Running products above `Number.MAX_SAFE_INTEGER` lose digits, so even a small answer can be wrong: after 19 sevens, `productOfLast(1)` is 7.000000000000001. After 1,100 twos, `productOfLast(5)` is `NaN`. `BigInt` stays exact and gets slower as it grows.',
        ],
        commonMiss: 'Tests with positive numbers only. The first 0 turns some of the next answers into `NaN`.',
        resourceLabel: 'Write the class with tests, the last of four number tasks (Premium)',
        resourcePath: '/javascript/coding/js-number-warm-ups',
      },
      {
        id: 'build-the-tree-then-print',
        title: 'First the tree, then the lines',
        statement:
          'Print dotted names as a tree, each part two spaces further in than its parent. `shop.cart.Item` and `mail.inbox.Message` give six lines.',
        whatThisMeasures: 'Whether you keep building and printing apart.',
        clarifyFirst: ['In which order do children come: as they appear in the list, or sorted?', 'Can one name be the start of another, such as `shop.cart`?'],
        strongAnswer: [
          'Announce two functions: one puts a name into the tree, one prints the tree from a given depth.',
          'A node is a `Map` from a part to the next node. For each name, `split(".")` and walk down. Where a part is missing, set a new `Map`.',
          'A `Map` keeps the parts in the order in which they came.',
          'Print in depth: the line of a part, then all of its children one step further in. A line is `"  ".repeat(depth) + part`.',
          'The candidate calls it a breadth-first task. The output is not: breadth-first would print `shop` and `mail` first, and only then what lies below them.',
          'Try a name that comes twice. The second copy must not add a line.',
          'The cost is linear: each part is read once, and each line is printed once.',
        ],
        commonMiss: 'Comparing each name with the line before works only if the list is sorted.',
        resourceLabel: 'Print a tree with indents (free; build yours first)',
        resourcePath: '/javascript/coding/js-filter-tree-render-indented',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Expedia frontend interview preparation plan',
    intro:
      'If you have only three days, do days 1, 2 and 4. If your recruiter confirms an algorithm round, go from day 2 straight to day 6, which has the algorithms.',
    days: [
      {
        day: 'Day 1',
        focus: 'React app with two APIs: finish the list that loads over REST and over GraphQL in 45 minutes, and say aloud what you do. Then try a sample test on HackerRank, to get used to its editor.',
        artifact: 'One component that works with both APIs, with its messages for loading, failed and empty.',
        practice: [
          { label: 'One list over REST and over GraphQL in React', path: '/react/coding/react-rest-and-graphql-list' },
          { label: 'HTTP status codes, and why GraphQL is different', path: '/javascript/trivia/http-status-codes' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'Component in TypeScript: load the team list, and give the result of res.json() a type, because it comes as any. Then find the four bugs in the product search, and name each cause before the fix.',
        artifact: 'A component without the type any, and one sentence for each bug.',
        practice: [
          { label: 'Team list in React and TypeScript', path: '/react/coding/react-fetch-list-states' },
          { label: 'Debug a product search', path: '/react/coding/react-debug-api-misuse' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'Review other people\'s code: decide on four pull requests in 55 minutes. Then explain an array polyfill aloud, line by line.',
        artifact: 'Four decisions with a reason each.',
        practice: [
          { label: 'Four React pull requests to review', path: '/react/coding/react-four-pull-requests-review' },
          { label: 'Read an array polyfill and explain it', path: '/javascript/trivia/js-array-polyfill-read-and-explain' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'JavaScript and React without notes: write reduce and a promise from an empty file. Then give each open question on JavaScript, React and CSS on this page one minute, with a line from your own code.',
        artifact: 'Two files that pass their tests, and a list of the answers that took too long.',
        practice: [
          { label: 'Write reduce without the built-in one', path: '/javascript/coding/js-array-prototype-reduce' },
          { label: 'Write a promise from scratch', path: '/javascript/coding/js-promise-polyfill' },
          { label: 'Predict the order of logs, promises and a timer', path: '/javascript/trivia/js-event-loop-nested-microtask-output' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'Design a page on paper: open a results page of Expedia and draw its parts, its state and its requests. Then design an app from the screens to the API. The exercise stops there, so add the services and the database yourself.',
        artifact: 'One drawing with parts and requests, and one with the services behind them.',
        practice: [
          { label: 'From the picture of a screen to components and state', path: '/system-design/ui-component-state-from-mock' },
          { label: 'Design an app from the screens to the API', path: '/system-design/pet-adoption-app-front-to-back' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'Two algorithms against the clock: 25 minutes each in JavaScript, with the edge cases written down before the code. No algorithm round for you? Design a car rental booking instead.',
        artifact: 'Two solutions, each with its cost in one line and a test for its smallest input.',
        practice: [
          { label: 'Number warm-ups in JavaScript', path: '/javascript/coding/js-number-warm-ups' },
          { label: 'Longest palindrome inside a string', path: '/javascript/coding/js-longest-palindromic-substring' },
          { label: 'Longest common substring and smallest window', path: '/javascript/coding/js-common-substring-and-minimum-window' },
          { label: 'Design the frontend of a car rental booking', path: '/system-design/car-rental-booking-frontend' },
        ],
      },
      {
        day: 'Day 7',
        focus: 'Stories, and day 1 again: tell four stories in two minutes each, and tie each one to a Behavior. Then build the list of day 1 again in half the time.',
        artifact: 'Four stories, two sentences on why Expedia, and one example of how you use AI.',
        practice: [
          { label: 'How to tell a STAR story', path: '/guides/behavioral/stories' },
          { label: 'One list over REST and over GraphQL, second run', path: '/react/coding/react-rest-and-graphql-list' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Expedia frontend interview preparation questions',
    items: [
      {
        question: 'How many rounds does an Expedia frontend interview have?',
        answer:
          'There is no fixed number in the accounts. In the United States, a candidate for SDE 2 had a talk with the manager and a final round after the recruiter call. One for SDE 3 had a talk with the manager, a coding test and four final interviews. Both offers in Gurgaon, in 2021 and 2023, came after four rounds.',
      },
      {
        question: 'Does Expedia ask about HTML and CSS?',
        answer:
          'Yes, but far less than about JavaScript and React. The August 2023 candidate had one round on HTML, CSS, JavaScript and React. Of its thirteen topics, one was on CSS ("Flex vs grid") and none on HTML. A review without a date names pseudo-selectors, and an intern was asked about basic HTML tags in 2018. Know flexbox, grid, pseudo-classes and labelled form fields without looking them up.',
      },
      {
        question: 'What should I ask my recruiter before the interview?',
        answer:
          'What is each round about, and does "coding" mean React or algorithms? May I write JavaScript or TypeScript? Is the system design about the front end or the back end? May I open the documentation while I code? Will you ask for a work sample? Expedia\'s guide says that certain roles have one. And how many office days does the team have? The careers FAQ asks full-time employees for at least three a week.',
      },
      {
        question: 'Is the system design round about the front end or the back end?',
        answer:
          'In January 2026, in the United States, it was the back end, although the role was mostly frontend. The only back-end task we know of is a hotel booking website, from a general software role in 2021. Four points for that task stand above, in the part on the final round. Frontend design came up inside other rounds.',
      },
      {
        question: 'May I use AI in an Expedia interview?',
        answer:
          'You may use AI to look things up and to practise. In an assessment it must not answer for you or write your code, except where the instructions allow it. In some tests AI looks for copied answers, and a person checks the result. A program that reads the screen to you is fine.',
      },
      {
        question: 'How long does it take to hear back?',
        answer:
          'Expedia says only that the time varies. In Gurgaon in 2021 the call came on the day of the interviews, and the offer letter within two days. For the whole process we know two numbers: three to four weeks in the United States in October 2025, and three weeks for a front end developer in Montreal in 2021.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for the topics behind the questions',
    intro: 'These pages are free and need no account.',
    items: [
      {
        label: 'One list over REST and over GraphQL in React',
        description: 'The free task closest to the newest final round. If you open one page tonight, open this one.',
        path: '/react/coding/react-rest-and-graphql-list',
      },
      {
        label: 'A dashboard with four filters in React',
        description: 'One more exercise against the clock, planned for 30 minutes.',
        path: '/react/coding/react-dashboard-with-filters',
      },
      {
        label: 'Late replies, and how to drop them',
        description: 'A common bug in search fields: an old reply overwrites a newer one.',
        path: '/javascript/trivia/js-async-race-conditions',
      },
      {
        label: 'HTTP status codes for the frontend',
        description: 'What to show for a 404 or a 503, and why a failed GraphQL query can arrive with status 200.',
        path: '/javascript/trivia/http-status-codes',
      },
      {
        label: 'What TypeScript adds, and when to use an interface or a type',
        description: 'For the interview in TypeScript only.',
        path: '/javascript/trivia/js-typescript-interface-vs-type',
      },
      {
        label: 'Pseudo-classes and pseudo-elements in CSS',
        description: 'Next to flexbox and grid, the only CSS topic that an account names.',
        path: '/css/trivia/css-pseudo-classes-elements',
      },
      {
        label: 'Stale state in React closures',
        description: 'One example for two of the reported topics, closures and hooks.',
        path: '/react/trivia/react-stale-state-closures',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      "This guide rests on {reports} public accounts of interviews at Expedia from 2018 to 2026: forum posts and interview reviews. In December 2026 we also read Expedia's own pages for candidates and four open roles. For each question you see its years, not its source. Accounts without a date and tasks from back-end interviews are not in the list.",
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Expedia practice set',
    copy:
      'Premium opens every locked question, each with its answer guide and a page to practise on.',
    buttonLabel: 'Unlock the full Expedia practice set',
    src: 'company_preview_expedia',
  },
  about: [
    'Expedia frontend interview preparation',
    'Expedia Group final round for frontend engineers',
    'React coding with REST and GraphQL in an interview',
    'Reviewing a React component in an interview',
  ],
  indexAnchorLabel: 'Expedia frontend interview questions',
};
