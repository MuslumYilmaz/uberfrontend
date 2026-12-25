import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * Deel frontend interview guide. The reported questions live with the process table (company-interview-processes.ts),
 * and the prompts here are the answer guides of its open first row and its six locked rows, in the order the rows
 * appear. The guide names no source (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and
 * the method note says how the questions were collected. The research record is
 * docs/references/company-questions/deel.md. Open sections (decoders, lens titles, FAQ, free practice, plan focus up to
 * its colon) name a locked row by its topic only and never link its Premium task. Nothing here is a leaked, confirmed
 * or official Deel question.
 */
export const DEEL_PREVIEW_TITLE = 'Deel Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const DEEL_PREVIEW_H1 = 'Deel Frontend Interview Questions';
export const DEEL_PREVIEW_DESCRIPTION =
  'Deel frontend interview: the React and TypeScript autocomplete take-home, the technical interview after it, and {#questions} reported questions from 2022 to 2026.';
export const DEEL_PREVIEW_CANONICAL_PATH = '/companies/deel/preview';
export const DEEL_PREVIEW_TRUST_NOTE =
  'Each question was reported by somebody who interviewed at Deel, or stands in a take-home that candidates put online. The wording is ours, FrontendAtlas wrote the answer guides, and Deel has confirmed nothing on this page.';

export const DEEL_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'deel',
  label: 'Deel',
  title: DEEL_PREVIEW_TITLE,
  h1: DEEL_PREVIEW_H1,
  description: DEEL_PREVIEW_DESCRIPTION,
  canonicalPath: DEEL_PREVIEW_CANONICAL_PATH,
  trustNote: DEEL_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Deel frontend prep guide',
    subtitle:
      'Eight candidates and four published projects describe the same take-home: an autocomplete in React and TypeScript, without other libraries. A technical interview of about an hour follows, then a manager or director and a talk about culture. Ten of the {#questions} questions below are free to read.',
    caveat:
      'The newest account that names the autocomplete is from August 2025. Two candidates in 2026 had a home task and do not say what it was. The take-home also had a written part. The newest project that shows it dates from July 2025, and the newest candidate who mentions it interviewed in April 2024. Six of the 17 candidates who describe the technical interview talked about their take-home in it. Since May 2025 it is one of six. Deel publishes no stages for engineers, so the process below rests on candidates alone. For seven of the {#questions} questions, a single candidate is all we have.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2022–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'What to do with one evening, three evenings or a week',
    paragraphs: [
      'One evening: build the autocomplete with a 90-minute clock, or take the one you have already sent. Then run the eight checks of the written answer, "Defend and extend an autocomplete take-home", and fix the first two that fail. We would not start a second exercise instead. This is the code you hand in and may have to explain.',
      'Three evenings: keep the first as it is. On the second, take "Debug a product search" with a 30-minute clock, and say what you expect before each look. On the third, explain effects, the event loop, memoization and promises, two minutes each, aloud and without notes. Read afterwards, and only about the ones that went badly.',
      'A week: follow the plan above. If you lose a day, skip day 3 when your brief has no written part, or leave the algorithm out of day 6. Keep day 2. It is the day on which you find the mistakes before a reviewer does.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Who stands behind these questions, and what nobody has reported',
    paragraphs: [
      'Several candidates on one row means one shared task or topic, in their own words. The twelve on the autocomplete include four projects that candidates published. A person can stand behind a project and a review at once, so there may be fewer than twelve. Thirteen of the 30 interview reviews we read come from people who accepted an offer. Question lists that name no candidate were left out.',
      'No account gives the points a take-home is scored on, and none says who gets an online assessment instead. Both are good questions for your recruiter, together with a third: does the brief still have its written part?',
    ],
  },
  roundSpotlights: [
    {
      id: 'take-home',
      kicker: 'Round decoder',
      title: 'The Deel autocomplete take-home: a small brief, read as production code',
      lede: [
        'Eight candidates and four published projects from 2022 to 2025 describe the same task: an autocomplete in React and TypeScript, built without other libraries. The brief is short, and it leaves the edge cases to you.',
        'One 2025 candidate says that the code is read as production code and decides your level. In 2024 a candidate was turned down over a take-home for missing error handling, although the brief had not asked for it.',
      ],
      facts: [
        { label: 'Working time', value: 'Up to 90 minutes in the brief. One candidate was told two hours, and another brief set a limit of three.' },
        {
          label: 'Time to send it back',
          value: '48 hours, two days and seven days in three accounts. One recruiter said three days on the phone, and then the brief said 48 hours.',
        },
        { label: 'What you hand in', value: 'The project as a zip file, with a README that says how to run it.' },
        { label: 'Shortcuts', value: 'Allowed, if a comment says what you did there and why.' },
        {
          label: 'The written part',
          value: 'Eleven short questions, answered from memory. They last show up in a project from July 2025, so read your own brief to the end.',
        },
        {
          label: 'Where to practise',
          value:
            'The autocomplete exercise on this site is free. What a reviewer told one candidate, point by point, is in the answer guide on defending and extending your take-home.',
        },
      ],
      practiceLink: { label: 'Read the answer guide for the 90 minutes', fragment: 'autocomplete-in-ninety-minutes' },
      processLink: { label: 'See the take-home in the reported process', fragment: 'deel-interview-process-1-stage-take-home' },
    },
    {
      id: 'technical-interview',
      kicker: 'Round decoder',
      title: 'The Deel technical interview: one hour, four shapes',
      lede: [
        'Seventeen candidates from 2022 to 2026 describe it. Some met two engineers, others the hiring manager with an engineer, or a small team.',
        'Most hours are questions on React and JavaScript. In six the talk went through the take-home. One had React questions, a component to build and an algorithm. Two were a live challenge in parts, with React debugging in it.',
      ],
      facts: [
        { label: 'Documentation and AI', value: 'One 2026 candidate had to write code from memory, without either. We found no rule from Deel, so ask before the call.' },
        { label: 'Algorithms', value: 'Two accounts mention one. In 2022 it was the best day to buy and sell a stock, with five minutes left.' },
        { label: 'Software engineers', value: 'The September 2026 account comes from a software engineer. It adds a system design exercise and a database migration.' },
      ],
      practiceLink: { label: 'Start with the event loop: predict the order, then watch it run (free)', path: '/javascript/trivia/js-event-loop' },
      processLink: { label: 'See the technical interview in the reported process', fragment: 'deel-interview-process-1-stage-technical-interview' },
    },
    {
      id: 'manager-and-culture',
      kicker: 'Round decoder',
      title: 'Manager, director and culture at Deel: one call or three',
      lede: [
        'A manager or director asks about past work, motivation and pace. In four accounts this is the culture talk as well. In three the culture talk stands alone.',
      ],
      facts: [
        { label: 'Length', value: 'About 30 minutes, in the two accounts that give one.' },
        {
          label: 'Two culture talks',
          value: 'One 2025 candidate had two: "Elevate", on how you would act in a situation, and "Culture fit", on the team and the values.',
        },
        {
          label: 'The six values',
          value:
            'Deel\'s post on hiring names "Genuine Care", "Deel Speed", "Default Optimism", "Thoughtful Frugality", "Exceed Expectations" and "Together Everywhere". The careers page has "Work Smart" where the post has "Thoughtful Frugality".',
        },
      ],
      practiceLink: { label: 'How to tell a STAR story, with an example for each step (free guide)', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the manager call in the reported process', fragment: 'deel-interview-process-1-stage-engineering-manager-or-director' },
      drill: {
        note: 'The six behavioural questions candidates reported, in our words.',
        questions: [
          { id: 'project-you-liked-least', text: 'Which project did you like least, and why?', source: 'Stage not named, 2026' },
          { id: 'working-at-high-speed', text: 'How do you feel about working at high speed?', source: 'Stage not named, 2025', kind: 'view' },
          {
            id: 'why-deel',
            text: 'What have you heard about Deel, and why do you want to work here?',
            source: 'Recruiter call or final round, 2023 and 2024',
            kind: 'view',
          },
          { id: 'career-in-a-few-years', text: 'What would your ideal career look like in a few years?', source: 'Second talk with a manager, 2024', kind: 'view' },
          { id: 'proud-of-earlier-work', text: 'Tell us about something you are proud of from an earlier job.', source: 'Culture talk, 2023' },
          { id: 'why-a-developer', text: 'Why did you become a developer?', source: 'First call, 2023', kind: 'view' },
        ],
        checks: ['It takes about two minutes out loud.', "I can say which of Deel's six values it shows."],
        viewChecks: ["I can say which of Deel's six values it shows."],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'What to prepare for your role at Deel',
    intro: "Our advice, not Deel's. The first two groups follow the titles candidates give, the third the roles that were open in December 2026.",
    items: [
      {
        title: 'Frontend engineers',
        description:
          'Hand in a small field that is finished: its own words for waiting, failed and nothing found, full use by keyboard, and a README with two commands. Then take the field into the hour with engineers. It holds an example for four topics from 2026: the event loop in the pause before a request, promises in the reply, effects in the request itself, and memoization in a reply you keep. Point at the line first, then give the definition.',
        practiceFocus: 'The autocomplete against the clock, then four answers that each start from a line of it.',
      },
      {
        title: 'Senior frontend engineers',
        description:
          'Deel publishes no levels, and one 2025 candidate says the take-home decides yours. So raise these points before they do. The list is ours: who owns the value, and why the typed text stays inside the field; what people see and can do after a failed request; what changes at 5,000 options, and what that costs; how another team would use the field; what you left out, and why. Put two into your two-minute tour and one into the README, and keep the rest for their questions.',
        practiceFocus: 'The tour with two of these points in it, one debugging session aloud, and an honest answer to where you want to be in a few years.',
      },
      {
        title: 'Full-stack and design engineers',
        description:
          'In December 2026 three open roles were for full-stack engineers, one for a senior design engineer, and none had frontend in its title. One software engineer that year had a system design exercise and a database migration next to the React questions. For the first, take "Design a Pet Adoption App from Front End to Back End" on this site. For the second, change one column of a live table in steps: add the new one, write to both, copy the old rows, switch the reads, drop the old one. For a design role, show the look of the field: contrast, focus, a long name on a narrow screen.',
        practiceFocus: 'The React rows here, one design from the screen to the API, and one change to a live table.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the take-home and the hour after it',
    intro:
      'FrontendAtlas wrote these guides, not Deel. The first one is open. The last four take their examples from the autocomplete of the take-home, so build that first.',
    itemListName: 'Deel frontend interview answer guides',
    items: [
      {
        id: 'autocomplete-in-ninety-minutes',
        title: 'Ninety minutes: the states first, the looks last',
        statement:
          'Build an autocomplete in React and TypeScript with no other library: an asynchronous filter, highlighted matches, basic CSS, the edge cases, and a README.',
        whatThisMeasures: 'Whether the field stays right when a reply is late, fails or finds nothing, and whether a stranger can run and read your code.',
        clarifyFirst: [
          'When is it due, and how many hours do you expect me to spend?',
          'What does choosing an option do: fill the field, or hand a record to the page?',
          'Does "no libraries" cover test tools too?',
          'Is there a written part, and may I look things up for it?',
        ],
        strongAnswer: [
          'Write the states down before any code: nothing typed, waiting, options, nothing found, failed. The field and the list follow from these five.',
          "Split the 90 minutes: 10 for the types and a fake search, 25 for the field and the list, 20 for late and failed replies, 15 for the keyboard and the labels, 10 for the look, and 10 for the README and a last run. The split is ours, not Deel's.",
          'Let the fake search answer after a random delay, and fail now and then. You meet the late replies yourself, and a real API later changes one file.',
          'Wait for a short pause in the typing before you ask. Drop each reply that no longer fits the text in the field.',
          'For the highlight, cut the label into pieces and put the match in a `mark`. If you use a regular expression, escape the typed text first; a single `(` breaks it otherwise.',
          'Follow the combobox pattern: the focus stays in the field, the arrow keys move through the options, Enter chooses and Escape closes.',
          'Comment each shortcut where you take it, and say why. The brief allows shortcuts on that condition.',
          'Keep the README to half a page: the command that starts it, your assumptions, and what is missing on purpose. Then try to break your own field: no network, a very long name, a narrow window, only the keyboard.',
        ],
        commonMiss: 'Half an hour on the look of the list, while the field still shows the reply for "li" under the word "lisbon".',
        resourceLabel: 'Build the autocomplete (free; its timed mode is Premium)',
        resourcePath: '/react/coding/react-autocomplete-search-starter',
      },
      {
        id: 'take-home-talk',
        title: 'Seven points one candidate was told, and what comes after them',
        statement: 'Walk the interviewers through your autocomplete, say what you would improve with more time, and extend it.',
        whatThisMeasures: 'Whether you found the soft spots of your code before they did, and can add to it without starting over.',
        clarifyFirst: [
          'Shall I give you a two-minute tour, or do you have questions ready?',
          'Should I change the code now, or describe the change?',
          'Who would use this field: one page, or several teams?',
        ],
        strongAnswer: [
          'Read your code again the day before, as if somebody else had written it. Note three weak spots, and what each would cost to fix.',
          'Then hold it against the feedback one candidate got in 2023: a value that the parent can set; typed text that is cleaned and debounced; arrow keys that take the list along; an error state; a list that closes after a choice and on blur; strong contrast and more than basic CSS; a message when nothing matches.',
          'Open with the tour: what a person can do, who owns the value, what happens to a late reply, what you left out. Then stop, and let them choose.',
          'For "what would you improve?", give an order and a reason. First what keeps others from using the field, such as a value they cannot set. Then a run with a screen reader. Then the test for late replies.',
          'When they ask for a change, say which prop and which state it touches before you type. If it touches everything, say that too.',
          'Prepare a sentence on four extensions: several choices, thousands of options, fewer requests, and the field in every form of the product. The written answer linked here gives the first move and the price of each, and a finished project to compare yours with.',
          'If they find a bug, show it once more, name the cause in one sentence, and fix it. An explanation does more for you than a defense.',
          'This talk is not certain: since May 2025, one of six accounts has it. The seven points also help before you hand the project in, and that happens earlier.',
        ],
        commonMiss: 'Answering "what would you improve?" with "more tests" and nothing else. Name the weak spot first, then the test that would have caught it.',
        resourceLabel: 'Read how to defend and extend the autocomplete, with a finished project (Premium)',
        resourcePath: '/react/trivia/react-take-home-autocomplete-review-questions',
      },
      {
        id: 'written-part-answers',
        title: 'Eleven questions, a few sentences each',
        statement: 'Answer the written part of the take-home from memory: ten questions on React and one on errors in asynchronous code.',
        whatThisMeasures: 'Whether you can explain React in your own words, and give an example that fits.',
        clarifyFirst: [
          'Does your brief have this part? If not, use the questions to test your basics.',
          'May you look things up? One 2025 project notes that the answers had to come from memory.',
          'How much time is there? With 45 minutes for eleven answers, each one gets about four.',
        ],
        strongAnswer: [
          '`Component` or `PureComponent`? A `Component` renders each time its parent does. A `PureComponent` first compares props and state, one level deep, and skips if they are equal. It breaks an app that pushes into an array: same array, old screen.',
          'Why can context with `shouldComponentUpdate` be dangerous? In the old context API, a component that skipped its update also cut off everything below it. `createContext` goes past that. Today the risk is the other way round: the method cannot stop a component that reads the context, so a provider value that is new on each render updates all of them.',
          'Three ways to pass information to the parent: a function that came as a prop, a function or `dispatch` from context, and a ref that the child fills with `useImperativeHandle`. The first is the normal one.',
          'Two ways to prevent a re-render: wrap the component in `memo` and keep its props the same, or move the state so far down that the slow part no longer sits below it.',
          'What is a fragment, and where does it break an app? It groups elements without a node of its own. It breaks what relied on that node: a grid that now gets three children instead of one, or a parent that adds a class name with `cloneElement`.',
          'Three higher-order components: `memo`, `connect` from React Redux, and one of your own, such as `withPermission(Page)`, which checks the role before it renders the page.',
          'Errors: a callback gets the error as an argument, and a `throw` inside an asynchronous one misses the `try` around the call. A promise hands a rejection to the next `catch`. With `async` functions you use `try` and `catch`, and that works only for calls you `await`.',
          '`setState` takes two arguments: the next state, or a function that makes it from the last one, and a callback for after the update. React collects several calls and renders once, so `this.state` is still old on the next line.',
          'From class to function: `render` becomes the body, state fields become `useState`, instance fields `useRef`, and lifecycle methods become effects, sorted by what they keep in sync. A function sees the props of its own render; a class reads whatever `this.props` holds now. An error boundary stays a class.',
          'Ways to style: a stylesheet with class names, CSS Modules, a CSS-in-JS library, utility classes, or the `style` prop for values that change while the page runs. That prop cannot do `:hover` or media queries.',
          'An HTML string from the server: clean it with a sanitizer such as DOMPurify, then pass it to `dangerouslySetInnerHTML`. In braces, React shows it as text. A `script` tag added this way stays quiet, but an `onerror` attribute runs.',
        ],
        commonMiss: 'Definitions without a case. Three of the eleven ask for examples, two of them for one that breaks an app.',
        resourceLabel: 'Read why a component re-renders although its props stayed the same (free)',
        resourcePath: '/react/trivia/react-rerender-decision-and-render',
      },
      {
        id: 'react-bug-hunt',
        title: 'Make it fail, name the cause, change one thing',
        statement: 'A React component misbehaves. Find out why, and fix it while the interviewers watch.',
        whatThisMeasures: 'Whether you search with a plan, and whether others can follow you without asking.',
        clarifyFirst: [
          'What should happen, and what happens instead?',
          'Can I run it, open the browser tools and add logs?',
          'Is there one bug, or are there several?',
          'May I change the structure, or only the line that is wrong?',
        ],
        strongAnswer: [
          'Make it fail twice, and say the steps aloud. Then read from the screen inwards: which value is wrong, which state or prop it comes from, and who sets that.',
          'The screen does not follow a change? Look for a copy, or for a list that was changed in place. In an autocomplete: the page sets the country back to `null`, but the field still says Portugal, because its text is state that once started from `value`.',
          'An old value wins? Look for a slow request, or for a handler that still holds the first render. The field says "lit", and the list under it belongs to "li", with Australia in it.',
          'It never stops? An effect depends on something that is made while rendering. With a search function written inside the field, the same text goes out again and again.',
          'The wrong row reacts? It was remembered by its place and not by its id. Portugal was highlighted, the text changed, and Enter now chooses Finland. An index as `key` does the same to rows that hold state.',
          'Practise on the autocomplete you built for the take-home. Each of these four is a change of one to three lines. Make one, leave it for a day, and find your way back from the symptom.',
          'Change one thing, run it again, and say why it works. Take back what did not help. Then name the test that would have caught it.',
          'Keep talking. The 2025 candidate was turned down for needing guidance in the React part. Say where you are stuck and what you will try next before somebody asks.',
        ],
        commonMiss: 'Adding `useCallback`, `memo` and a timeout until the symptom is gone. You then cannot say what the cause was.',
        resourceLabel: 'Repair a product search from its bug reports (Premium)',
        resourcePath: '/react/coding/react-debug-api-misuse',
      },
      {
        id: 'effects-from-memory',
        title: 'What an effect is for, and five ways it goes wrong',
        statement: 'Explain hooks such as `useEffect` from memory, and say which problems an effect can cause.',
        whatThisMeasures: 'Whether you know what belongs in an effect, and can trace each typical bug to its line.',
        clarifyFirst: [
          'Do you want the idea first, or an example from a component I built?',
          'Shall I write one down while I explain?',
          'Which version of React do you use? Since 18, Strict Mode runs each effect an extra time in development.',
        ],
        strongAnswer: [
          'In one sentence: an effect keeps something outside React in step with your props and state, such as a timer, a subscription or the title of the page. In your take-home it is the request that follows the text.',
          'Write that one down from memory, with a `load` that lives outside the component. It starts a timer, `const timer = setTimeout(() => load(query), 250)`, and returns the cleanup, `() => clearTimeout(timer)`.',
          'The list at the end says when to do both again. Without one, after each render. With an empty one, never. With `[query]`, whenever the text is a different one.',
          'Now break it in five ways. The loop: move `load` into the component and into the list. It is new on each render, so each answer that changes state sends the next request.',
          'The stale value: empty the list. One request goes out, for the empty text of the first render, and no letter is ever searched.',
          'The leak: drop the cleanup, and three quick letters send three requests. Strict Mode shows it before you type: it starts the effect twice, and two requests go out for nothing.',
          'The race: the cleanup stops the timer, but not a request that is already out. Abort that one as well, or ignore its answer.',
          'The effect nobody needs: filtering a list that is already there. In an effect, each letter renders the field twice; while rendering, once. The answer to a click belongs in the click handler.',
        ],
        commonMiss: 'Switching off the lint rule for dependencies. Its warning finds the stale value before a user does.',
        resourceLabel: 'Write one effect with its cleanup, for Strict Mode (Premium)',
        resourcePath: '/react/coding/react-use-effect-once',
      },
      {
        id: 'memoization-out-loud',
        title: 'Remember a result, and ask who compares it',
        statement: 'Explain memoization, and say where you would use `useCallback`.',
        whatThisMeasures: 'Whether you know what remembering costs, and who gains from it.',
        clarifyFirst: ['Memoization in general, or in React?', 'Is there a slow screen behind the question?', 'Does the project use React Compiler?'],
        strongAnswer: [
          'The idea: keep the result of a function under its argument, and give it back when the same argument comes again. In plain JavaScript, a function returns another one that shares a `Map` with it: `if (!seen.has(key)) seen.set(key, fn(key)); return seen.get(key);`.',
          'Your autocomplete has a place for it: around the search, but without the abort signal. The cleaned text is the key, so the second "po" sends nothing. Two equal objects would count as two keys.',
          'Then name the price. The `Map` only grows, and answers get old. A stored promise keeps its failure as well: after one lost connection, "po" fails until you delete the entry. An aborted search would do the same, which is why the signal stays out.',
          '`useMemo` remembers a value, `useCallback` a function. Each keeps the last one only, for one component on the screen. `useCallback(fn, deps)` is short for `useMemo(() => fn, deps)`.',
          'A remembered function helps where somebody compares it. A list of dependencies does: if the page writes `search` inline, each render of the page sends the request again. Define it outside, or use `useCallback`.',
          'So does a child in `memo`. Of 500 options, an arrow key renders two, the old highlight and the new one. Give them a new `onChoose` each time, and it renders all 500. On a plain `button` a remembered function changes nothing.',
          'Keep the dependencies few. `setChosen(old => ...)` needs none. If one of them is new on each render, `useCallback` remembers nothing.',
          'Measure with the Profiler in React DevTools before and after, and say both numbers. React Compiler can do much of this for you; then the question is which component is slow, and why.',
        ],
        commonMiss: '`useCallback` around every function. Each one adds a comparison and a list to keep right, and most of them save nothing.',
        resourceLabel: 'Write useMemo, then a Context provider that uses it (Premium)',
        resourcePath: '/react/coding/react-implement-usememo-context',
      },
      {
        id: 'slow-table-answer',
        title: 'Three kinds of slow, three different fixes',
        statement: 'A table is slow. Make it faster, and say how you would handle a large amount of data from the backend.',
        whatThisMeasures: 'Whether you find out what is slow before you name a tool.',
        clarifyFirst: [
          'What is slow: the first load, typing in the filter, or scrolling?',
          'How many rows and columns are there, and how many does a person need?',
          'Can I change the API?',
          'Do people search the page with the browser, print it or copy from it?',
        ],
        strongAnswer: [
          'Measure first. The network panel shows the wait, the React Profiler the rendering, and a performance recording the layout and the paint.',
          'Slow first load: ask for less. One page of rows, only the columns on the screen, sorted and filtered by the server.',
          'Pages or a cursor? Page numbers let people jump. A cursor does not repeat or skip rows when new ones arrive, but nobody can jump to page 40.',
          'Slow typing: 5,000 rows of eight cells are 40,000 cells to render for each letter. Wrap the row in `memo`, so that unchanged rows are skipped, and give the table a copy of the text from `useDeferredValue`, so that the field answers first.',
          'Slow scrolling: draw only the rows in view and a few around them. That has a price: the search of the browser no longer finds the others, and a screen reader needs `aria-rowcount` and `aria-rowindex`.',
          'Large answers from the backend: cancel the old request when the filter changes, keep loaded pages in a cache, and move heavy parsing to a worker.',
          'No table at hand? Give your autocomplete 5,000 options. The reply is quick, but drawing the list blocks the field: about a quarter of a second on our laptop with the processor slowed down four times, against about 10 ms for 50 options. So show the first 50, and say how many are left.',
          'End with a number: what it was, what it is now, and what you would watch once it is live.',
        ],
        commonMiss: 'Opening with "I would virtualize it". If the wait is a four-second request, the table is just as slow afterwards.',
        resourceLabel: 'Build a list that draws only the rows in view (free)',
        resourcePath: '/react/coding/react-virtualized-list-recycling',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day Deel frontend interview preparation plan',
    intro:
      'Seven days in the order most accounts give: the take-home, your own code, the hour with engineers, the manager. Take-home already handed in? Start with day 2. A brief that asks for something other than an autocomplete? Build that on day 1. Day 2 still fits: any screen that loads data can be late, fail or come back empty. An online assessment first, or still waiting to hear? Take days 1 and 4 before the others. No account says what the assessment asks; these two days cover a React build and plain JavaScript.',
    days: [
      {
        day: 'Day 1',
        focus:
          'The take-home against the clock: build an autocomplete in 90 minutes with React and nothing else. Then write the README, and list what you did not get to.',
        artifact: 'A project that a stranger can start from its README, and a list of what is still missing.',
        practice: [
          { label: 'Autocomplete search field', path: '/react/coding/react-autocomplete-search-starter' },
          { label: 'Fetch and render a list, if your brief is not an autocomplete', path: '/react/coding/react-fetch-list-states' },
        ],
      },
      {
        day: 'Day 2',
        focus:
          "Your own reviewer: go through yesterday's code the way a reviewer would, fix the two weakest spots, and give your two-minute tour aloud. Then add one feature: a field that takes several choices.",
        artifact: 'Two fixes with a reason for each, and a tour you can give without looking at the code.',
        practice: [
          { label: 'Defend and extend an autocomplete take-home', path: '/react/trivia/react-take-home-autocomplete-review-questions' },
          { label: 'Invite chips input: several choices in one field', path: '/react/coding/react-chips-input-autocomplete' },
        ],
      },
      {
        day: 'Day 3',
        focus:
          'React on paper: answer the written questions from memory in 45 minutes, then compare them with the guide. If your brief has no written part, do it anyway: some of the same subjects come up in the hour with engineers. The pages below are for whatever went badly.',
        artifact: 'Your own answers, with a mark beside each one that the guide corrected.',
        practice: [
          { label: 'Why a component re-renders', path: '/react/trivia/react-rerender-decision-and-render' },
          { label: 'Class and function components', path: '/react/trivia/react-functional-vs-class-components' },
          { label: 'What useEffect is for', path: '/react/trivia/react-useeffect-purpose' },
          { label: 'useMemo or useCallback, and when memoizing costs more', path: '/react/trivia/react-usememo-vs-usecallback' },
        ],
      },
      {
        day: 'Day 4',
        focus:
          'JavaScript without documentation: the event loop, hoisting, promises and memoization, each explained in two minutes without notes. Then say what a few snippets print before you run them.',
        artifact: 'Four recordings of two minutes, and the rule behind each snippet you got wrong.',
        practice: [
          { label: 'Event loop visualizer', path: '/javascript/trivia/js-event-loop' },
          { label: 'Hoisting and the temporal dead zone', path: '/javascript/trivia/js-hoisting' },
          { label: 'Memoization in JavaScript', path: '/javascript/trivia/js-memoization' },
          { label: 'Predict var hoisting and function shadowing', path: '/javascript/trivia/js-var-hoisting-shadowing-output' },
        ],
      },
      {
        day: 'Day 5',
        focus:
          'Debugging, out loud: broken React apps with a clock running, 30 minutes each. Say what you expect before each look, and write the cause down in one sentence once you have it.',
        artifact: 'One sentence per bug: the cause, and the look that gave it away.',
        practice: [
          { label: 'Debug a product search', path: '/react/coding/react-debug-api-misuse' },
          { label: 'Debug a transcript highlight', path: '/react/coding/react-debug-transcript-sync' },
          { label: 'Debug a component that renders twice', path: '/react/coding/react-debug-double-render' },
        ],
      },
      {
        day: 'Day 6',
        focus:
          'The technical hour: one hour in a single run: short questions, a small component, an easy algorithm. After a break, explain how you would speed up a slow table, and build your answer.',
        artifact: 'A component that runs, and your answer on the slow table in under two minutes.',
        practice: [
          { label: 'One-hour screen, rehearsed', path: '/react/trivia/react-phone-screen-search-bar-rehearsal' },
          { label: 'Virtualized list: 10,000 rows, twenty nodes', path: '/react/coding/react-virtualized-list-recycling' },
        ],
      },
      {
        day: 'Day 7',
        focus:
          "Stories, then the field again: one story for each of Deel's six values, two minutes each. Then build the autocomplete once more, this time in 45 minutes and with requirements that change on the way.",
        artifact: 'Notes for six stories, and a short list of things to ask the recruiter.',
        practice: [
          { label: 'Autocomplete search field', path: '/react/coding/react-autocomplete-search-starter' },
        ],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common Deel frontend interview preparation questions',
    items: [
      {
        question: 'What does the Deel frontend take-home ask?',
        answer:
          'An autocomplete in React and TypeScript with no other library: an asynchronous filter over mock data, highlighted matches, basic CSS and the edge cases. Eight candidates and four published projects from 2022 to 2025 describe it. Two 2026 accounts mention a home task without naming it.',
      },
      {
        question: 'How much time do I get for the take-home?',
        answer:
          'The brief plans up to 90 minutes of work; one candidate was told two hours, and another brief set a limit of three. To send it back, candidates had 48 hours, two days or seven days. If you need longer, ask: one 2023 candidate says that more time was possible.',
      },
      {
        question: 'Can I use a component library?',
        answer: 'No. The brief allows React and what the browser itself offers. A state library is ruled out as well. Shortcuts are fine if a comment explains them.',
      },
      {
        question: 'Does Deel still send the written React questions?',
        answer:
          'We cannot say. The newest project that shows them dates from July 2025, and the newest candidate who mentions them interviewed in April 2024. Read your own brief to the end before you plan your time.',
      },
      {
        question: 'Is there an online assessment?',
        answer:
          'For some candidates. One senior candidate passed one before the first round in 2026, and a post from 2024 names HackerRank and 105 minutes without a role. Neither says what it asks. Most accounts describe a take-home instead.',
      },
      {
        question: 'What happens in the technical interview?',
        answer:
          'About an hour on React and JavaScript, such as effects, the event loop and how React renders. Six of 17 candidates also talked about their take-home, and two had a live challenge with React debugging. One 2026 candidate built a component and solved an algorithm.',
      },
      {
        question: 'Can I use AI or documentation in the interview?',
        answer:
          "One 2026 candidate could use neither and wrote code from memory. We found no rule for candidates on Deel's own pages, neither for interviews nor for the take-home. Ask your recruiter before each step.",
      },
      {
        question: 'How long does the process take, and is the job remote?',
        answer:
          'Three days to four weeks; 17 of the 24 candidates who give a length say two or three weeks. Deel describes itself as remote from the start, with people in more than 100 countries. Candidates say that the pay follows the country you live in.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice around the autocomplete and the hour after it',
    intro:
      'These eight pages are free. Seven go back to something a candidate reported, and the list is there for a take-home that is not the autocomplete. Deel did not write any of them.',
    items: [
      {
        label: 'Autocomplete search field',
        description: 'The task of the take-home on a list of cities, with checks for the keyboard, late replies and empty results.',
        path: '/react/coding/react-autocomplete-search-starter',
      },
      {
        label: 'Fetch and render a list',
        description: 'For a brief with another task: a list that loads, fails, comes back empty, and can be tried again.',
        path: '/react/coding/react-fetch-list-states',
      },
      {
        label: 'Reconciliation and the diffing algorithm',
        description: 'Three accounts from 2024 touch on it: the virtual DOM, reconciliation, and how components render.',
        path: '/react/trivia/react-diffing-algorithm',
      },
      { label: 'JavaScript event loop visualizer', description: 'A senior candidate had to explain the event loop in 2026.', path: '/javascript/trivia/js-event-loop' },
      {
        label: 'Promises, async/await and callback hell',
        description: 'In 2026 a software engineer was asked what a promise is.',
        path: '/javascript/trivia/js-promises-async-await',
      },
      {
        label: 'Predict var hoisting and function shadowing',
        description: 'Read a snippet before you run it, as one candidate had to in 2025.',
        path: '/javascript/trivia/js-var-hoisting-shadowing-output',
      },
      {
        label: 'HTTP caching: Cache-Control, ETag and 304',
        description: 'Caching was a topic for one candidate in 2023.',
        path: '/javascript/trivia/http-caching-basics',
      },
      {
        label: 'Best time to buy and sell stock',
        description: 'The algorithm one candidate got in 2022, with five minutes left.',
        path: '/javascript/coding/js-best-time-to-buy-and-sell-stock',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How this guide was made',
    paragraphs: [
      "We read public interview reviews, forum posts and one republished account from 2022 to 2026, and four take-home projects that candidates put online. Deel's careers page and its post on hiring were read in December 2026. For each question you see its years, not its source.",
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full Deel practice set',
    copy:
      'Premium opens each locked Deel question and its answer guide. With them come a finished autocomplete project to compare yours with, three broken React apps to repair, and answers to the eleven written questions.',
    buttonLabel: 'Unlock the full Deel practice set',
    src: 'company_preview_deel',
  },
  about: ['Deel frontend interview preparation', 'Deel frontend take-home assignment', 'React autocomplete in TypeScript', 'Live React debugging in an interview'],
  indexAnchorLabel: 'Deel frontend interview questions',
};
