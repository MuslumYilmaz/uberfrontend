import type { CompanyEditorialNotes } from './company-editorial-notes.model';

/**
 * Editorial notes for catalog-driven company previews, keyed by company slug.
 * A company without an entry renders the shared template copy unchanged. The SEO inventory
 * scopes this registry per company (COMPANY_SCOPED_REGISTRIES in scripts/seo-content-inventory.mjs),
 * so an entry re-dates only its own page; keep the keys mirrored in
 * frontend/scripts/authored-companies.mjs (EDITORIAL_NOTE_COMPANIES).
 * The preview component imports this object directly: an injection token or a service wrapper
 * would be projected into every company page by the inventory and re-date all of them at once.
 */
export const COMPANY_EDITORIAL_NOTES: Readonly<Record<string, CompanyEditorialNotes>> = {
  walmart: {
    slug: 'walmart',
    title: 'Walmart Frontend Interview: 2026 Assessment and Karat Screen',
    h1: 'Walmart Frontend Interview Questions and Process',
    description:
      'How public reports describe Walmart frontend interviews: the 2026 HackerRank Frontend Engineering Assessment, the Karat screen, React rounds and practice items.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle:
        'Walmart Global Tech loops reported from India and the US, from the 2024 multiple-choice assessment to the 2026 HackerRank Frontend Engineering Assessment. The page sets out the three loop shapes round by round, then what candidates were asked, with the first question open to every reader.',
    },
    intro: [
      'Walmart has no public interview guide for frontend roles, so everything here comes from candidates: loop accounts from 2021 to 2026 and questions going back to 2018. Most of the question detail comes from Walmart Global Tech India; the US accounts mostly describe the shape of the loop. Some question accounts come from full-stack and React Native loops, and from those only the frontend and algorithm questions are kept.',
    ],
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'Three loop shapes, by role and region',
      paragraphs: [
        'The loop depends on the role and the office. Two SDE 3 (UI) accounts describe three 60-minute rounds, and a third lists the same rounds without durations. SDE-2 and frontend engineer accounts from India open with an online assessment. Software Engineer III and senior accounts, mostly from the US, add a coding screen, design rounds and a hiring manager conversation.',
      ],
      bullets: [
        {
          text: 'SDE 3 (UI): a DSA round, a JavaScript, React and web fundamentals round, then a hiring manager round, each about 60 minutes. One account adds a 30-minute HR call about two weeks later.',
          link: { label: 'See the SDE 3 (UI) stages', fragment: 'walmart-interview-process-1' },
        },
        {
          text: 'SDE-2 and frontend engineer roles in India: a 2024 assessment with 20 multiple-choice questions on HTML, CSS and JavaScript, two easy coding questions in JavaScript and 10 multiple-choice questions on React or Angular, then a LeetCode-medium round, a React round and a final round.',
          link: { label: 'See the SDE-2 stages', fragment: 'walmart-interview-process-2' },
        },
        {
          text: 'Software Engineer III and senior: a Karat screen with about ten minutes of short answers before coding, or a HackerRank screen. The 2026 HackerRank Frontend Engineering Assessment pairs a coding problem with debugging a React or Angular app, with AI assistance allowed for UI navigation, syntax and clarification.',
          link: { label: 'See the senior stages', fragment: 'walmart-interview-process-3' },
        },
        {
          text: 'Senior onsites mix coding rounds, one or two design rounds and a behavioural or hiring manager round. In a 2025 Software Engineer III loop the hiring manager ran the design round, starting from the resume.',
        },
      ],
    },
    roundSpotlights: [
      {
        id: 'frontend-engineering-assessment',
        kicker: 'Round decoder',
        title: 'Walmart Frontend Engineering Assessment and Karat interview: how each one runs',
        lede: [
          'A May 2026 invitation email described a HackerRank Frontend Engineering Assessment with two parts: a language-agnostic coding problem and a React or Angular debugging task, with AI assistance for UI navigation, syntax and clarification. The recruiter had first mentioned DSA and low-level design. A September 2026 full-stack invite adds a back-end section, and a commenter who took that test reports 140 minutes split between a medium DSA question, an Angular section and a simpler Java task.',
          'Software Engineer III and senior loops report a coding screen instead: a Karat interview with about ten minutes of short answers and then coding, a one-hour HackerRank interview, two React tasks on HackerRank, or a 45-minute JavaScript coding round. Your invitation names the platform that applies to your loop.',
        ],
        facts: [
          { label: '2026 frontend assessment', value: 'Two sections on HackerRank: a language-agnostic coding problem, and debugging a React or Angular app with AI assistance for UI navigation, syntax and clarification. It comes from one pre-interview post quoting the invitation email (May 2026), which gives no length.' },
          { label: '2026 full-stack assessment', value: 'Three sections: one language-agnostic coding question, front-end bug fixing or features in React or Angular with AI assist, and a back-end task in Node, Spring or Django with AI assist. One commenter who took it reports 140 minutes, a medium DSA question, an Angular section and a simpler Java task (September 2026).' },
          { label: '2024 assessment (India)', value: 'An older shape in one account: 20 multiple-choice questions on HTML, CSS and JavaScript, two easy coding questions in JavaScript only, and 10 multiple-choice questions on React or Angular.' },
          { label: 'Karat interview', value: 'Reported for software engineer to senior roles. A Walmart-badged commenter on Blind in 2024 gave its shape as ten minutes of questions on the role’s area (frontend, backend or QA) that take one-line answers, then two coding questions; a 2022 Software Engineer (React) candidate in the US had frontend questions in the short-answer part, then 45 minutes of coding challenges.' },
          { label: 'Other screens', value: 'A one-hour HackerRank interview (on CodePair for one React Native team), two React tasks on HackerRank, or a 45-minute JavaScript coding round.' },
          { label: 'After the screen', value: 'One or two coding rounds (React coding, a debugging session, two medium DSA problems, a UI and JavaScript round), one or two design rounds, and a behavioural or hiring-manager round.' },
          { label: 'Sources', value: 'LeetCode, May and September 2026 and October 2024; Taro and Blind accounts from 2022 to 2025, all in the sources list that closes the page.' },
        ],
        practiceLink: { label: 'Debug a product search that misuses its API', path: '/react/coding/react-debug-api-misuse' },
        processLink: { label: 'See the 2026 assessment row in the reported process', fragment: 'walmart-interview-process-3-stage-online-assessment-2026-accounts' },
      },
    ],
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Rehearse the reported rounds in order',
      intro: 'The open bracket problem first, then one item for each kind of round: the JavaScript and React fundamentals, the 2026 debugging section and the design rounds.',
      steps: [
        {
          label: 'Valid Parentheses',
          path: '/javascript/coding/js-valid-parentheses',
          access: 'free',
          why: 'The open question, from the DSA round of two of the three SDE 3 (UI) accounts and from a 2020 front-end developer account.',
        },
        {
          label: 'Frontend fundamentals quiz',
          path: '/guides/interview-blueprint/quiz',
          access: 'free',
          why: 'Short JavaScript, React, CSS and browser answers, for the fundamentals round and the short-answer screens.',
        },
        {
          label: 'Debug a product search that misuses its API',
          path: '/react/coding/react-debug-api-misuse',
          access: 'premium',
          why: 'The 2026 Frontend Engineering Assessment has a React or Angular debugging section; this one is in React.',
        },
        {
          label: 'Design a real-time messaging inbox',
          path: '/system-design/messaging-inbox-frontend',
          access: 'premium',
          why: 'For the design rounds of Software Engineer III and senior loops. A Walmart-badged user on Blind gave a chat app as an example of the frontend design asked; this is a practice version of it.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Walmart frontend interviews',
      items: [
        {
          question: 'Is there a system design round?',
          answer:
            'Senior and Software Engineer III accounts, mostly from the US, report one or two design rounds. The three SDE 3 (UI) accounts report none, and none of them mentions an online assessment either.',
        },
        {
          question: 'What is the Walmart Frontend Engineering Assessment, and which platform runs the screen?',
          answer:
            'A May 2026 invite describes a HackerRank Frontend Engineering Assessment with two parts: a language-agnostic coding problem and a React or Angular debugging task, with AI assistance allowed for UI navigation, syntax and clarification. A September 2026 full-stack invite adds a back-end section, and a commenter who took it reports 140 minutes. Other reports name HackerRank, including CodePair, and Karat. Your invitation names the platform that applies to your loop.',
        },
        {
          question: 'Where do the reported questions come from?',
          answer:
            'From posts by candidates on LeetCode, Taro, Blind, Medium, Hashnode, dev.to and three prep sites, between 2018 and 2026, written here in our words. They are not leaked or confirmed Walmart questions; most come from Walmart Global Tech India, and several from full-stack loops.',
        },
      ],
    },
    about: ['Walmart frontend interview preparation', 'Walmart Global Tech hiring loop'],
  },
  bytedance: {
    slug: 'bytedance',
    title: 'ByteDance and TikTok Frontend Interview Process and Prep',
    h1: 'ByteDance and TikTok Frontend Interview Questions',
    description:
      'How public reports describe ByteDance and TikTok frontend loops: HackerRank or CodeSignal assessments, a DSA round, a frontend round and a design round.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle:
        'ByteDance and TikTok publish interview tips for students and graduates only, so the loops on this page come from candidates who posted between 2020 and 2026, in the United States, Singapore and Australia where they name a place. A table for each loop shape sets out the rounds, then come the questions candidates reported; the first, a tooltip component built and run in HackerRank in a 2024 loop, is open to every reader.',
    },
    intro: [
      'The two early-careers pages, linked below, tell candidates to expect two to three interviews on coding, algorithms and design, and suggest practising on online coding sites; the TikTok page adds that an assessment depends on the role and region. Everything else comes from candidates: Blind threads posted in 2023 and 2024, LeetCode posts from 2020 to 2025, a summer 2022 loop written up on a prep site in January 2023, Taro accounts from 2021 to 2025, two Juejin posts, and forum posts from late 2023 to March 2026, most of them on the questions of a single round. Three of the Blind posters wrote before they had a result.',
    ],
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'Two technical rounds and a hiring manager round, by region',
      paragraphs: [
        'Most whole loops from 2022 to 2024, about half of them from the United States and the rest with no country given, start with a short call: 15 minutes in a 2022 Seattle loop, 30 in a 2024 loop. Two live coding rounds follow, one LeetCode-style and one frontend, then a hiring manager round that turned to system design in three 2024 loops. The 2025 US accounts open with a timed online test instead, and two of them close with a behavioural round. A summer 2022 loop of three technical rounds and an HR round took two weeks from application to the last interview.',
        'The newest posts, from March 2025 to March 2026, mostly give the questions of a single round, so they show what is asked now rather than how many rounds to expect. JavaScript to write or explain comes up most in them, promise helpers above all, then React components, often ones that load what they show, and then algorithm problems.',
      ],
      bullets: [
        {
          text: 'The online test: four questions in 70 minutes on CodeSignal in a 2025 Seattle account, in React, Vue or Angular, and multiple-choice questions with two LeetCode-medium problems in another 2025 US account. A 2025 Singapore test was one frontend problem in four levels.',
          link: {
            label: 'See the US stages',
            fragment: 'bytedance-interview-process-1',
          },
        },
        {
          text: 'In the frontend round you build a UI component or write a JavaScript utility live, with short questions on JavaScript, React and CSS. Two 2024 candidates did it on HackerRank, one of them building the tooltip that opens the question list below, and a 2022 Seattle candidate could pick two algorithm problems or one algorithm and one frontend problem.',
        },
        {
          text: 'One 2024 loop added a product manager round on cross-functional work and a final round with a department leader, which a TikTok employee replying on the thread called a wildcard. The hiring manager round is often technical: besides the three design discussions, posts from May 2024 and August 2025 had an algorithm to implement in it.',
        },
        {
          text: 'Singapore and Australia loops run two or three technical rounds of about an hour that mix fundamentals with coding; several add a hiring manager or director round, and most end with HR. Two Singapore candidates had no online test, and a 2025 Singapore loop took a week.',
          link: {
            label: 'See the Singapore and Australia stages',
            fragment: 'bytedance-interview-process-2',
          },
        },
        {
          text: 'New graduates and interns take a timed test of up to two hours, on HackerRank where the platform is named, then one to three technical interviews, often LeetCode-style, and a manager or behavioural round; in a 2020 and a 2021 loop the manager round ended with a coding question.',
          link: {
            label: 'See the early-careers stages',
            fragment: 'bytedance-interview-process-3',
          },
        },
      ],
    },
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Build and run a component first, then the design round',
      intro: 'The open question is a component built and run in front of the interviewer, so a free component task leads. Short spoken answers, a JavaScript utility and the guides for the design and behavioural rounds follow, in the order of the US table.',
      steps: [
        {
          label: 'Build a dropdown as a JavaScript class, then port it to React',
          path: '/react/coding/react-vanilla-dropdown-port',
          access: 'free',
          why: 'For the open question, a tooltip built in HackerRank and run for the interviewer: a small component that opens and closes, written in plain JavaScript and then in React. The dropdown is our pick; no account reports one.',
        },
        {
          label: 'Frontend fundamentals quiz',
          path: '/guides/interview-blueprint/quiz',
          access: 'free',
          why: 'Short spoken answers on JavaScript, React, CSS and the browser, which the technical rounds in these accounts mix with coding.',
        },
        {
          label: 'Debounce',
          path: '/javascript/coding/js-debounce',
          access: 'free',
          why: 'A small JavaScript utility written from scratch, the other shape the frontend round takes; a version of it is among the reported questions, most recently in March 2026.',
        },
        {
          label: 'Frontend system design blueprint',
          path: '/guides/system-design-blueprint',
          access: 'free',
          why: 'For the hiring manager round, which turned to system design in three 2024 loops, for a July 2025 whiteboard round on frontend architecture, and for the design discussion that closed a 2022 technical round.',
        },
        {
          label: 'Behavioral interview guide',
          path: '/guides/behavioral',
          access: 'free',
          why: 'For the product manager, department leader and HR conversations; the behavioural questions from these accounts sit open below the reported questions.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about ByteDance and TikTok frontend interviews',
      items: [
        {
          question: 'Is the hiring manager round behavioural only?',
          answer: 'Often not. In three 2024 loops the hiring manager asked a system design question, and in one also React and JavaScript questions and a short coding problem; one poster later called the design in their loop front end specific. Posts from May 2024 and August 2025 had an algorithm to implement, and an October 2025 post for a senior role a question on monitoring a frontend in production. On a December 2023 Blind thread the poster’s recruiter said it could include technical questions, and TikTok and ByteDance employees replying split between behavioural only and likely coding.',
        },
        {
          question: 'Does every loop start with an online test?',
          answer: 'No. The 2025 US accounts open with one, but most 2022 to 2024 accounts start with a recruiter call, and two Singapore candidates had no test at all. The TikTok early-careers page says an assessment depends on the role and region.',
        },
        {
          question: 'Where do the reported questions come from?',
          answer: 'From candidates’ posts on Blind, LeetCode, Taro, Juejin, a forum and a prep site, dated 2020 to 2026, written here in our words. Many come from new-graduate, intern and Singapore loops, and none is confirmed by ByteDance or TikTok.',
        },
      ],
    },
    about: ['ByteDance frontend interview preparation', 'TikTok frontend interview preparation'],
  },
  microsoft: {
    slug: 'microsoft',
    title: 'Microsoft Frontend Interview Process and Practice Guide',
    h1: 'Microsoft Frontend Interview Questions and Process',
    description: 'What Microsoft publishes about its hiring loop and what public reports add for frontend roles: machine coding, JS and React concepts, DSA and design rounds.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle:
        'Frontend candidates describe machine coding, JavaScript and React questions, algorithms, design and a hiring manager, in an order that changes with the team. Prepare to build a small UI both ways: most builds reported since 2024 are in React, while the prompts from 2020 and 2021 that name a stack ask for plain JavaScript, HTML and CSS. The first reported question, a weekly calendar from a 2020 machine-coding round, is open to every reader.',
    },
    intro: [
      'Microsoft’s own hiring pages, linked below, explain how its loop works and what candidates may not do, with nothing specific to frontend. The rounds and questions come from candidates. The fullest account is a 2020 dev.to post by a Software Engineer II (UI) who accepted an offer in Bangalore, and LeetCode posts and Taro reviews add loops from India, Israel, Serbia and the United States. Most accounts since late 2023 are short forum posts with a question or two, so this page knows more about what was asked lately than about how a recent loop runs.',
    ],
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'From a single interview to six rounds',
      paragraphs: [
        'Microsoft’s hiring tips describe, for some candidates, a brief screening conversation, then usually two to four conversations of up to an hour with potential teammates and cross-functional colleagues, by phone, on Teams or in person. The frontend accounts vary more: a 2020 Bangalore loop ran six rounds and a 2021 one five, the 2024 senior and SDE 2 loops four, and a 2022 Tel Aviv loop two one-hour interviews after a short HR call. One posted in November 2026, about an earlier interview with a games team, had three after the recruiter call and ended in an offer.',
      ],
      bullets: [
        {
          text: 'Machine coding is a UI build, and in three Bangalore loops from 2020 and 2021 it came first, two hours long in one of them. The prompts from those years that name a stack ask for plain JavaScript, HTML and CSS; most builds reported since 2024 are in React.',
          link: {
            label: 'See the frontend stages',
            fragment: 'microsoft-interview-process-1',
          },
        },
        {
          text: 'A build can also be a take-home: one candidate got it at the end of the first interview and walked a panel through the code in the second.',
        },
        {
          text: 'Concept rounds ask for output predictions, polyfills and promise work in JavaScript and React; a 2020 round began with ten minutes on the candidate’s own machine-coding code.',
        },
        {
          text: 'Algorithm problems are the largest group in the question list, and they reach into 2026: a senior phone screen on Teams had one. In 2022 and 2024 two frontend candidates were interviewed on little else, one of them by a backend developer.',
        },
        {
          text: 'Design meant class design in a 2020 and a 2021 loop; in 2024 a senior loop opened with system design and an SDE 2 loop had a component design round. In 2026 a Software Engineer II candidate had to design a feature and then build some of it.',
        },
        {
          text: 'A 2020 loop ended with an As Appropriate round: an hour with an interviewer at GM or Partner level, which the candidate warns is not a formality.',
          link: {
            label: 'See the As Appropriate round',
            fragment: 'microsoft-interview-process-1-stage-as-appropriate-round',
          },
        },
        {
          text: 'Students get an initial interview and, if selected, a final one, both virtual.',
          link: {
            label: 'See the student stages',
            fragment: 'microsoft-interview-process-2',
          },
        },
      ],
    },
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Start with the calendar, then the concept rounds',
      intro: 'The open weekly calendar leads, with the grid layout and date handling it needs. The promise and output questions of the concept rounds follow, then a small React component and a short algorithm warm-up; the design and hiring manager rounds have their guides in the process table.',
      steps: [
        {
          label: 'CSS grid card gallery',
          path: '/css/coding/css-grid-card-gallery',
          access: 'free',
          why: 'The open weekly calendar is seven day columns side by side, and the 2020 Software Engineer II (UI) account advises knowing flexbox or grid for the machine-coding round.',
        },
        {
          label: 'Format a date in a time zone',
          path: '/javascript/coding/js-format-date-timezone',
          access: 'free',
          why: 'The calendar moves a week at a time, jumps back to today and places events that start at any minute, so its date arithmetic has to be right before the layout matters.',
        },
        {
          label: 'Promise chains and async/await',
          path: '/javascript/trivia/js-promises-async-await',
          access: 'free',
          why: 'Promises come up in concept rounds reported from 2020 to 2025, as output questions and as functions to write.',
        },
        {
          label: 'The event loop',
          path: '/javascript/trivia/js-event-loop',
          access: 'free',
          why: 'Rounds in 2020, 2021 and 2025 asked what a snippet prints or returns; work out the order before you run the code.',
        },
        {
          label: 'React fetch and render a list',
          path: '/react/coding/react-fetch-list-states',
          access: 'free',
          why: 'Most UI builds reported since 2024 are in React; start with a small one that fetches data and shows its loading, error and empty states.',
        },
        {
          label: 'Valid Parentheses',
          path: '/javascript/coding/js-valid-parentheses',
          access: 'free',
          why: 'Algorithm problems are the largest group in the question list. This one is a warm-up we picked, not a reported Microsoft question.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Microsoft frontend interviews',
      items: [
        {
          question: 'How many rounds should I expect?',
          answer:
            'Microsoft’s hiring tips say most interviews include two to four conversations of up to an hour. The accounts run from a single live-coding interview in a 2024 Belgrade loop, after an HR introduction and a test task it gives no detail on, to six rounds in a 2020 Bangalore loop. The 2024 senior and SDE 2 loops had four, and a loop that ended in an offer, posted in November 2026, had three after the recruiter call. Your recruiter can confirm the number for your team.',
        },
        {
          question: 'What happens in the machine coding round?',
          answer:
            'You build a UI within the round. A 2020 Software Engineer II (UI) candidate had two hours, could put questions to the interviewer and notes that a starter zip may be provided; another 2020 Bangalore candidate coded for about 40 minutes of an hour-long phone round with two interviewers and was asked to run the code when time ran out. The prompts from 2020 and 2021 that name a stack ask for plain JavaScript, HTML and CSS, while most builds reported since 2024 are in React, so practise both and ask your recruiter which one your team uses. One candidate had a take-home instead of a live build. The weekly calendar at the top of the reported questions can be read in full; our practice version of it is in React.',
        },
        {
          question: 'Are these questions confirmed by Microsoft?',
          answer:
            'No. They come from candidates’ posts on LeetCode, Taro, dev.to, Medium and other sites, dated 2017 to 2026, and the wording here is ours. A post can be newer than the interview it describes.',
        },
      ],
    },
    about: ['Microsoft frontend interview preparation'],
  },
  tesla: {
    slug: 'tesla',
    title: 'Tesla Frontend Interview Process and Practice Questions',
    h1: 'Tesla Frontend Interview Questions and Process',
    description: 'How candidates from 2020 to 2026 describe Tesla frontend interviews: a Codility assessment, a one-hour screen, a three or four round onsite and intern rounds.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle: 'A recruiter call, an online assessment that is often on Codility, a one-hour screen, then a virtual onsite of three or four rounds, as frontend candidates described them between 2020 and 2026. Intern loops, which one intern called very team dependent, have a table of their own, and the search bar from a 2025 screen opens the reported questions.',
    },
    intro: ['Tesla has no public interview page for frontend roles, so this page rests on candidates’ posts on Taro, Blind, LeetCode, a forum and prep sites. Most frontend accounts that name a place are from the US and one 2025 account is from Amsterdam; several Blind posts record what a recruiter planned before the interview rather than how it went. The question list also draws on intern loops, a 2025 senior full-stack loop, a 2022 full-stack new-grad loop on Autopilot and a 2020 general SDE-1 loop, from which only frontend, web and algorithm questions are kept.'],
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'Assessment, screen, then a three or four round onsite',
      paragraphs: ['Three accounts open with a recruiter or HR call; most start with an online assessment, often on Codility, then a one-hour technical screen. The onsite mixes frontend coding, an algorithm round, frontend system design and a behavioural or hiring manager conversation. A 2020 recruiter planned a 60-minute hiring manager interview, a 30-minute product manager interview and two 45-minute engineer rounds, and said two of three coding rounds would be frontend-focused and the third on algorithms; which interview holds the third is not stated. A 2022 account gives its virtual onsite three and a half hours.'],
      bullets: [
        {
          text: 'Assessments vary: two hours for five questions on Codility in a 2022 account; three hours in a 2021 one, with an HTML and CSS question, a React question and a string problem; basic front-end framework tasks in a 2020 one; 90 minutes for three problems, one of them SQL, for a senior full-stack candidate in 2025.',
          link: {
            label: 'See the assessment stage',
            fragment: 'tesla-interview-process-1',
          },
        },
        {
          text: 'The one-hour screen took different shapes. In 2025 it was live React coding with basic JavaScript questions and a search bar, the question that opens the list below; in 2022 a senior developer on the team asked React questions about the candidate’s take-home and an easy LeetCode problem; in March 2026 it was nearly all live React coding, on one component.',
          link: {
            label: 'See the technical screen',
            fragment: 'tesla-interview-process-1-stage-technical-screen',
          },
        },
        {
          text: 'Frontend coding is mostly React; a 2024 Fremont loop ran an Angular round with a coding test, then a TypeScript and JavaScript round.',
        },
        {
          text: 'Team match matters: a 2026 account passed four technical rounds and got no offer because the team wanted a full-stack engineer.',
        },
        {
          text: 'Interns describe one or two rounds that vary by team, and one intern loop ended with a system design final.',
          link: {
            label: 'See the internship stages',
            fragment: 'tesla-interview-process-2',
          },
        },
      ],
    },
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Start with the search bar, then the onsite rounds',
      intro: 'The open search bar question leads, with a warm-up for the easy problem a 2022 screen added. The React path and the design and behavioural guides follow the order of the loop, and the Premium rehearsal of the one-hour screen comes last.',
      steps: [
        {
          label: 'React autocomplete search',
          path: '/react/coding/react-autocomplete-search-starter',
          access: 'free',
          why: 'The open question: a search bar built in live React coding during a 2025 screen. This version adds the suggestion list.',
        },
        {
          label: 'Valid parentheses',
          path: '/javascript/coding/js-valid-parentheses',
          access: 'free',
          why: 'A warm-up for the easy LeetCode problem in a 2022 screen; which problem it was is not stated.',
        },
        {
          label: 'React interview preparation path',
          path: '/guides/framework-prep/react-prep-path',
          access: 'free',
          why: 'Most onsite coding rounds in these accounts were in React; the 2024 Fremont loop used Angular and TypeScript instead.',
        },
        {
          label: 'Frontend system design blueprint',
          path: '/guides/system-design-blueprint',
          access: 'free',
          why: 'The 2020 and 2024 onsites each had one frontend system design round, and one intern loop ended with one.',
        },
        {
          label: 'Behavioral interview guide',
          path: '/guides/behavioral',
          access: 'free',
          why: 'A 2020 recruiter planned a 60-minute hiring manager interview and a 30-minute product manager interview; the behavioural questions candidates reported are open beside the list.',
        },
        {
          label: 'The one-hour screen, rehearsed',
          path: '/react/trivia/react-phone-screen-search-bar-rehearsal',
          access: 'premium',
          why: 'The one-hour screen in three parts: short JavaScript answers and a search bar, as in the 2025 screen, and an easy problem talked through, as in the 2022 one.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Tesla frontend interviews',
      items: [
        {
          question: 'Does Tesla use a take-home?',
          answer: 'Some teams do. In 2022 a senior developer on the team asked React questions about a take-home the candidate had submitted, a January 2024 candidate had one as the first round, and a July 2024 candidate for Autopilot frontend spent far longer on theirs than its estimate. Most other accounts describe a timed online assessment, often on Codility. One intern called the format very team dependent, so ask the recruiter what your team sets.',
        },
        {
          question: 'Is there a system design round?',
          answer: 'In most onsites that list their rounds, yes. The 2020 onsite and two from 2024 each had one frontend system design round, a 2025 senior full-stack loop had two design rounds, neither on a frontend, and one intern loop ended with a system design final. Two 2025 intern accounts had design questions as well.',
        },
        {
          question: 'Where do the reported questions come from?',
          answer: 'From candidates’ posts on Taro, LeetCode, a forum and prep sites, dated 2020 to 2026, written here in our words; one behavioural question comes from a Blind commenter. Some come from intern, full-stack and general software engineer loops. None is confirmed by Tesla.',
        },
      ],
    },
    about: ['Tesla frontend interview preparation'],
  },
  'booking-com': {
    slug: 'booking-com',
    title: 'Booking.com Frontend Interview Process and Fit Interview',
    h1: 'Booking.com Frontend Interview Questions and Process',
    description: 'How public reports from 2021 to 2025 describe Booking.com frontend interviews: a HackerRank test, coding rounds with two engineers and the fit interview.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle: 'Booking.com publishes a four-step hiring journey. Frontend accounts from 2021 to 2025 fill in the rounds: a HackerRank test, mostly of 90 to 100 minutes, one or two live coding rounds of about an hour with two engineers, in plain JavaScript or React, and a fit interview, with engineering managers in one account. Each round follows in turn, then the questions candidates reported, with the first one and several short theory questions open.',
    },
    intro: ['The official page, linked below, describes Application, Interview, Business and Feedback steps over three to six weeks, with technical tests and coding interviews for some technical roles. The complete frontend loops come from candidate accounts from 2021 to mid-2023, most often for Amsterdam roles. Four 2025 accounts say less: one frontend candidate describes a longer online assessment for a Shanghai role, another a recruiter call and a live-coding round with two engineers that stopped early because the coding tool failed, and two software engineer loops add a take-home, an easy React exercise and system design. Older accounts, from 2013 to 2020, supply most of the question list, from a form validator that more candidates report than any other task to the JavaScript, HTML and CSS theory at its end.'],
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'HackerRank test, recruiter call, coding rounds, fit interview',
      paragraphs: ['The HackerRank test runs 90 to 100 minutes with about five items: two algorithm problems, mostly easy (one account had a medium), two HTML and CSS multiple-choice questions and one React component. A short recruiter call follows, 15 minutes in one full-stack account, sometimes with a few technical questions, then one or two coding rounds of about 60 minutes with two engineers, and a fit interview, with engineering managers in one account and 60 minutes in that same full-stack account. That order comes from the loops of 2021 to mid-2023; the 2025 frontend accounts end before the fit interview.'],
      bullets: [
        {
          text: 'In the coding rounds the candidate builds a UI component live with two engineers, in plain JavaScript, HTML and CSS or in React. An autocomplete search box recurs from 2021 to 2023 and opens the question list below; the other tasks candidates reported are in the same list.',
          link: {
            label: 'See the coding stage',
            fragment: 'booking-com-interview-process-1',
          },
        },
        {
          text: 'Backend coding and system design appear in the full-stack, senior and software engineer accounts; no frontend-titled account here describes a system design round.',
        },
        {
          text: 'One 2023 account describes a monitored 40-minute HackerRank session with three engineers, a live round rather than the timed test.',
        },
        {
          text: 'An August 2025 software engineer account describes a take-home followed by a technical session, then system design and an engineering manager round; a May 2025 senior software engineer, up for a full-stack role, had an easy React exercise and system design.',
        },
        {
          text: 'The online test can be longer than the usual 90 to 100 minutes: in March 2025 a frontend candidate for a Shanghai role had 150 minutes for a single task, and was then told to expect a second assessment.',
        },
      ],
    },
    roundSpotlights: [
      {
        id: 'fit-interview',
        kicker: 'Round decoder',
        title: 'The Booking.com fit interview: who runs it and where it falls',
        lede: [
          'The fit interview is the final round in the public frontend accounts from 2021 to 2023, after the HackerRank test, the recruiter call and one or two coding rounds. One account calls it a team fit with the engineering managers, another a behavioral interview, and two others a culture fit interview; one full-stack account gives it 60 minutes. Booking.com’s own journey page describes Application, Interview, Business and Feedback steps over three to six weeks.',
          'None of these accounts lists a question from this round, so what it asks is not on record. They agree on its place at the end of the loop; one 2022 account names the engineering managers as the interviewers, and a 2025 software engineer loop also closed with an engineering manager round. The recruiter can tell you who joins and how long it lasts.',
        ],
        facts: [
          { label: 'Position in the loop', value: 'The final round, after the HackerRank test, the recruiter call and one or two coding rounds.' },
          { label: 'What accounts call it', value: 'A team fit with the engineering managers (2022), a behavioral interview (2023), a culture fit interview (2021 and 2022).' },
          { label: 'Length', value: '60 minutes in one full-stack account; the frontend accounts give no duration.' },
          { label: 'Questions', value: 'None of the accounts lists a fit-interview question; the questions they report come from the coding rounds and the HackerRank test.' },
          { label: 'Recent loops', value: 'An August 2025 software engineer loop closed with an engineering manager round after a take-home, a technical session and system design; a September 2025 frontend account describes a recruiter call and a live-coding round, and no fit interview.' },
          { label: 'Sources', value: 'Taro frontend accounts from 2021 to 2023 and the Booking.com careers journey page, listed with the other sources at the end of this page.' },
        ],
        practiceLink: { label: 'Prepare with the behavioural interview guide', path: '/guides/behavioral' },
        processLink: { label: 'See the fit interview row in the reported process', fragment: 'booking-com-interview-process-1-stage-fit-interview' },
      },
    ],
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Rehearse the autocomplete round first',
      intro: 'The autocomplete leads because it is the task the accounts from 2021 to 2023 repeat. Form validation, second in the question list, has more accounts behind it, all from loops up to 2020. Warm-ups for the HackerRank test and the premium search items follow.',
      steps: [
        {
          label: 'React autocomplete search',
          path: '/react/coding/react-autocomplete-search-starter',
          access: 'free',
          why: 'The first question of the list, a search box with suggestions, here in React; one 2023 account asked for plain JavaScript.',
        },
        {
          label: 'Debounce',
          path: '/javascript/coding/js-debounce',
          access: 'free',
          why: 'One autocomplete account lists debounce or throttle among the features to weigh.',
        },
        {
          label: 'Flatten one level',
          path: '/javascript/coding/js-flatten-once',
          access: 'free',
          why: 'A warm-up for the easy algorithm problems of the HackerRank test. Flattening an array also came up in two 2017 interviews.',
        },
        {
          label: 'The CSS box model',
          path: '/css/trivia/css-box-model',
          access: 'free',
          why: 'For the HTML and CSS questions of the HackerRank test: in 2017 one of them was what box-sizing: border-box does.',
        },
        {
          label: 'Vue autocomplete search',
          path: '/vue/coding/vue-autocomplete-search',
          access: 'free',
          why: 'The same search box in Vue, for a round that lets you pick the framework.',
        },
        {
          label: 'Autocomplete engine in plain JavaScript',
          path: '/javascript/coding/js-autocomplete-engine',
          access: 'premium',
          why: 'The typeahead logic without a page: debounce, a guard against stale responses and a cache.',
        },
        {
          label: 'Throttle',
          path: '/javascript/coding/js-throttle',
          access: 'premium',
          why: 'The other half of the debounce or throttle choice in that autocomplete account.',
        },
        {
          label: 'React debounced search',
          path: '/react/coding/react-debounced-search',
          access: 'premium',
          why: 'Suggestions fetched from an API as the user types, with stale results dropped.',
        },
        {
          label: 'Real-time search with debounce and cache',
          path: '/system-design/realtime-search-debounce-cache',
          access: 'premium',
          why: 'The autocomplete as a design discussion: caching, keyboard navigation and error states.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Booking.com frontend interviews',
      items: [
        {
          question: 'Is there a system design round for frontend roles?',
          answer: 'Not in the frontend-titled accounts here. Backend coding and system design appear in full-stack and senior accounts, and system design in both 2025 software engineer loops, so prepare for one if your role is called software engineer or full-stack engineer.',
        },
        {
          question: 'Is the HackerRank test monitored?',
          answer: 'One 2023 account describes a monitored 40-minute session with three engineers, which was a live round. The timed test in most other accounts ran 90 to 100 minutes on its own, and a 2025 assessment for a Shanghai role ran 150.',
        },
        {
          question: 'How recent are these reports?',
          answer: 'The complete frontend loops run from 2021 to mid-2023. The four 2025 accounts are short: one frontend candidate describes an online assessment, another a recruiter call and one live-coding round with two engineers, a software engineer a take-home, a technical session, system design and an engineering manager round, and a senior software engineer an easy React exercise and system design. None of the accounts here is newer than September 2025. The question list reaches further back: its form validator was asked from 2013 to 2020, and everything in its second half dates from 2013 to 2017. Each question shows the month of its newest account.',
        },
      ],
    },
    about: ['Booking.com frontend interview preparation'],
  },
  zalando: {
    slug: 'zalando',
    title: 'Zalando Frontend Interview Process and Practice',
    h1: 'Zalando Frontend Interview Questions and Process',
    description: 'What Zalando publishes about its hiring loop and what public reports add for frontend roles: a Codility take-home, JS fundamentals and system design rounds.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle: 'Zalando publishes two process pages; frontend accounts posted from 2020 to 2024, four of them from Berlin, add the loop they went through: a Codility take-home of two to three hours, a hiring manager call, then final interviews, which in 2024 took one day and covered a review of the take-home, JavaScript fundamentals, system design and a manager conversation. The 2024 take-home, a search box with suggestions, heads the reported questions and is open to all.',
    },
    intro: ['The two official pages, linked below, describe a 30-minute talent acquisition call, a case study or coding exercise, a hiring manager interview and three to five final interviews of 45 to 60 minutes; the 2023 blog post adds that the coding, system design and general tech interviews last an hour each. Public accounts describe these frontend loops: one from 2015, a 2019 interview posted in 2021, Berlin loops from 2020, 2021 (two of them) and 2024, and one from 2022; a 2022 Blind post and a candidate’s solution to a 2018 test add the Codility step, and another candidate’s answers show an online assessment of 2023. Of the loops, only the 2024 one, a senior frontend engineer’s, is from after 2022. It supplies more of the questions on this page than any other account; senior loops of 2021 and 2022 supply most of the others, and a few date from 2015, 2018 and 2023.'],
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'A take-home, a hiring manager call and a final day',
      paragraphs: ['The take-home is a Codility challenge of two to three hours in accounts from 2021 to 2024, a React and Node app or easy algorithm problems; the 2020 assessment named no platform and gave three working days for a React question plus an API design question. The hiring manager interview is sometimes non-technical; in 2021 it went into code and how a browser works. The finals of 2021 and 2022 had a coding interview as well, and in 2021 they ran over several days. The final day of the 2024 account had a 45-minute take-home review, an hour of JavaScript fundamentals with two senior frontend engineers, an hour of system design and 45 minutes with the engineering manager, and the candidate then waited about two weeks for the offer.'],
      bullets: [
        {
          text: 'The 2024 take-home, a React and Node search box with suggestions, opens the question list below; on the final day a senior software engineer spent 45 minutes going back over the submitted code.',
          link: {
            label: 'See the challenge stage',
            fragment: 'zalando-interview-process-1',
          },
        },
        {
          text: 'System design leaned backend in 2024: a senior principal engineer set a design with a load balancer for HTTP requests and optimised database reads and writes. An account posted in 2021 about a 2019 interview advises expecting something related to e-commerce.',
        },
        {
          text: 'The official pages differ: the Tech tab puts the case study before the hiring manager, and the 2023 blog lists the hiring manager before a live coding interview and treats a take-home as an optional extra. The blog gives two to three weeks for the loop.',
        },
      ],
    },
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Rehearse the take-home, then the fundamentals hour',
      intro: 'The search box comes first: it opens the question list and is the code the 2024 review went back over. The fundamentals hour and the manager round follow.',
      steps: [
        {
          label: 'React autocomplete search',
          path: '/react/coding/react-autocomplete-search-starter',
          access: 'free',
          why: 'The first question of the list, the search box with suggestions from the 2024 Codility take-home, as a React exercise without the Node part.',
        },
        {
          label: 'Frontend fundamentals quiz',
          path: '/guides/interview-blueprint/quiz',
          access: 'free',
          why: 'Short spoken answers on JavaScript, CSS, HTML and the browser, for the hour of questions with two senior frontend engineers.',
        },
        {
          label: 'Common behavioral questions',
          path: '/guides/behavioral/common-questions',
          access: 'free',
          why: 'For the 45-minute engineering manager round, whose 2024 questions on teamwork and leading a team are open beside the list.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Zalando frontend interviews',
      items: [
        {
          question: 'Does the hiring manager come before or after the challenge?',
          answer: 'The two official pages disagree, and in the 2024 account the engineering manager came on the final day. Ask your talent acquisition partner for the order of your loop.',
        },
        {
          question: 'How long does the loop take?',
          answer: 'The 2023 blog gives two to three weeks. A 2022 loop took six weeks, the 2020 account had three working days for the take-home alone, and the 2024 candidate waited about two weeks for the offer.',
        },
        {
          question: 'Where do the reported questions come from?',
          answer: 'A senior frontend engineer’s 2024 Berlin account on LeetCode supplies more of them than any other: the take-home, the review that followed it and the fundamentals hour. Most of the others come from three senior candidates’ reviews of loops in 2021 and 2022, and one, from a 2022 Blind post, from the Codility test. One comes from the answers a candidate published to an online assessment of 2023, and the oldest go back to a review of a 2015 loop and another candidate’s solution to a 2018 Codility test. All of them are in our words, and none is confirmed by Zalando.',
        },
      ],
    },
    about: ['Zalando frontend interview preparation'],
  },
  stripe: {
    slug: 'stripe',
    title: 'Stripe Frontend Engineer Interview: Process and Questions',
    h1: 'Stripe Frontend Engineer Interview Questions and Process',
    description: 'The Stripe interview process for frontend engineers, from public reports: a 60-minute coding screen, then an onsite with a bug squash, integration and design.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle:
        'Stripe describes its process only in general terms, so the frontend engineer loop here comes from people who went through it between 2022 and 2026: a recruiter call, an hour of live coding with an engineer, then four or five onsite interviews built around a bug squash, an integration exercise, a programming exercise, frontend design and a talk with the hiring manager. After the rounds come the questions they reported; the bug squash is open to every reader.',
    },
    intro: [
      'Stripe’s careers FAQ, linked below, says most processes include a recruiter screen, a technical or skills-based assessment and a series of interviews with the team you would join, and that timelines vary by role, level and location. The rest comes from candidates: frontend accounts on Taro from 2022 to 2026 written from Canada, the United States, Spain, India, Sweden and Ireland, two Blind threads, a LeetCode post on a 2024 software engineer screen, a 2025 intern account on Medium, and web developer accounts from 2017 and 2018 that add behavioural questions.',
    ],
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'The Stripe interview process: a coding screen, then four or five onsite rounds',
      paragraphs: [
        'The recruiter call runs about 30 minutes. The screen is about an hour with an engineer, in CoderPad or in your own editor, on one exercise in parts or two to four short ones, and several accounts let the candidate pick the language. The onsite, virtual in the 2022 and 2024 accounts, held four or five interviews: a bug squash, an integration exercise, one or more programming exercises, a frontend design discussion and a conversation with the hiring manager.',
      ],
      bullets: [
        {
          text: 'A 2022 account from India found the bug squash and the integration round the hardest, and a commenter on a 2024 Blind thread had a hiring manager interview in place of the bug squash.',
          link: {
            label: 'See the onsite stages',
            fragment: 'stripe-interview-process-1',
          },
        },
        {
          text: 'Timing varies: three weeks of interviews and two more for an answer in a 2023 account, four weeks from screen to offer in 2022, two weeks for a 2025 senior loop.',
        },
        {
          text: 'Accounts from 2022 to 2025 say the tasks are set in realistic work scenarios rather than puzzle-style problems. In 2022 a recruiter told a senior candidate to expect a small, self-contained JavaScript component of the kind a component library holds.',
        },
      ],
    },
    roundSpotlights: [
      {
        id: 'bug-squash',
        kicker: 'Round decoder',
        title: 'The Stripe bug squash: what the round asks and how it runs',
        lede: [
          'The bug squash is an onsite round in which you fix a bug in a codebase you have not seen. In a 2022 loop that ended in an offer, the code was a fork of a real open-source project with an issue describing the problem and failing test cases: the candidate reproduced the failure, walked the code to the root cause, explained the fix, implemented it and ran the whole test suite.',
          'A 2022 Seattle account describes the same kind of task in a forked open-source repository, and a 2024 Canada account a failing unit test in an existing codebase. A 2022 account from India called this round and the integration round the hardest of the loop.',
        ],
        facts: [
          { label: 'Position in the loop', value: 'One of four or five onsite interviews after the screen; a recruiter’s 2024 plan, posted on Blind, put it second, after the programming exercise.' },
          { label: 'What you get', value: 'An existing repository with a reported bug and failing tests; in two 2022 accounts, a fork of an open-source project.' },
          { label: 'What you do', value: 'Reproduce the failing test, find the root cause, explain the cleanest fix, implement it, then run the full suite, in the order the 2022 candidate with an offer gives.' },
          { label: 'Environment', value: 'In the 2024 account most onsite tasks were cloned from GitHub and worked on in the candidate’s own setup.' },
          { label: 'Swaps', value: 'A commenter on the 2024 Blind thread had a hiring manager interview instead, and a 2025 Barcelona account lists bug fixing among four onsite rounds next to deployment, testing and CI/CD.' },
          { label: 'Sources', value: 'Taro accounts from 2022 (two from the United States, one from India), 2023 (Spain), 2024 (Canada) and 2025 (Spain), and the 2024 Blind thread with the recruiter’s plan, listed at the end of the page.' },
        ],
        practiceLink: { label: 'Rehearse it on an unfamiliar invoicing repository (Premium)', path: '/javascript/debug/js-debug-bug-squash-invoices' },
        processLink: { label: 'See the bug squash row in the reported process', fragment: 'stripe-interview-process-1-stage-onsite-bug-squash' },
      },
    ],
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Start with the bug squash',
      intro: 'The bug squash leads because its question is the one open to every reader, and a 2022 account gives the round’s steps in order. The free tasks train the habit of reading code you did not write; the Premium repository is the full rehearsal.',
      steps: [
        {
          label: 'Fix an off-by-one in a chunk helper',
          path: '/javascript/debug/js-debug-off-by-one',
          access: 'free',
          why: 'A teammate’s helper with a boundary bug: write the failing case before you touch the code, as the 2022 candidate did with the issue’s test.',
        },
        {
          label: 'Stop a helper mutating its input',
          path: '/javascript/debug/js-debug-mutating-input',
          access: 'free',
          why: 'A second fix in code you did not write, where the existing behaviour has to survive the change.',
        },
        {
          label: 'Fetch and render a list with loading, error and empty states',
          path: '/react/coding/react-fetch-list-states',
          access: 'free',
          why: 'For the hour-long screen: a small component with honest request states, built while you explain it.',
        },
        {
          label: 'Bug squash an unfamiliar invoicing repo',
          path: '/javascript/debug/js-debug-bug-squash-invoices',
          access: 'premium',
          why: 'Five files you have not seen and four bug reports, the shape of the bug squash round.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Stripe frontend interviews',
      items: [
        {
          question: 'What is the bug squash round?',
          answer: 'An onsite round in which you fix a bug in a codebase you have not seen; in two 2022 accounts it was a fork of a real open-source project with an issue and failing tests. A 2022 account from India called it and the integration round the hardest parts of the loop.',
        },
        {
          question: 'Which language does the screen use?',
          answer: 'Your choice in several accounts: the 2025 screens in Barcelona and San Francisco and a 2024 Toronto screen. A 2025 Canada account calls its screen a JavaScript and React interview. Confirm the language with your recruiter.',
        },
        {
          question: 'Does Stripe publish preparation material?',
          answer: 'The careers FAQ describes the process in general terms only. In 2022 and 2024 accounts the recruiter explained each interview in advance, and one told a senior candidate what kind of component the screen would ask for.',
        },
      ],
    },
    about: ['Stripe frontend interview preparation', 'Stripe bug squash interview round'],
  },
  uber: {
    slug: 'uber',
    title: 'Uber Frontend Interview Process and Practice Questions',
    h1: 'Uber Frontend Interview Questions and Process',
    description: 'Uber publishes its frontend loop: a HackerRank assessment, a coding and design phone screen, and three 60-minute interviews. Public reports add the detail.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle:
        'Uber publishes its frontend loop: a recruiter call, a HackerRank assessment, a 60-minute phone screen, then three 60-minute interviews on algorithms, your frontend specialization, and collaboration and leadership. Candidates met two differences: a test on CodeSignal, and usually a separate design round. The theme that keeps coming back is asynchronous JavaScript without a library, in 22 of the 45 accounts on this page, from 2018 to May 2026.',
    },
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'The official loop and what candidates met',
      paragraphs: [
        'Uber’s guide covers levels L3 to L6+ and says the steps can change with the role, the place and the business. Of the accounts that name a place, four are from India and one is from Brazil.',
      ],
      bullets: [
        {
          text: 'The phone screen was a small UI build, a JavaScript task or an algorithm, so prepare all three. By Uber’s guide it also sets your first level, and the panel decides the final one after the loop.',
          link: { label: 'See the phone screen', fragment: 'uber-interview-process-1-stage-phone-screen' },
        },
        {
          text: 'The pace differs. A 2025 loop in India held all its rounds on one day, once the first had gone well. A 2023 loop took less than three weeks from the online test to the answer.',
        },
      ],
    },
    roundSpotlights: [
      {
        id: 'depth-in-specialization',
        kicker: 'Round decoder',
        title: 'The Uber depth in specialization round: a UI build or a JavaScript problem',
        lede: [
          'Uber’s guide calls it Interview 2, Depth in Specialization (Coding 2), and gives it 60 minutes. Candidates met a UI build, a JavaScript problem or, in a 2024 senior loop, both. A 2025 candidate called it the riskiest interview of the loop for that reason: they had prepared a UI build and got a JavaScript problem.',
          'Prepare asynchronous JavaScript first. In at least 9 of the 22 accounts with such a task it came after the phone screen, from 2022 to May 2026, twice in the round for algorithms.',
        ],
        facts: [
          { label: 'Position in the loop', value: 'The second of the three interviews after the phone screen in Uber’s guide. In a 2022 loop and a 2025 L5A loop, the two coding rounds decided whether the design and hiring manager rounds went ahead.' },
          { label: 'What you build', value: 'A component or a small app, or a JavaScript problem with DOM code, timers, promises or callbacks.' },
          { label: 'Framework', value: 'React in a 2025 L5A loop and a March 2026 L4 loop. Vanilla JavaScript in a 2022 loop and, at the interviewer’s request, in a 2025 India loop. Any framework in a 2022 Bengaluru loop.' },
          { label: 'What you may look up', value: 'MDN in the 2025 L5A loop, and the web during a JavaScript problem in another 2025 loop.' },
          { label: 'What the interviewer looks for', value: 'Modular, functional JavaScript, DOM work, ES6 and problem solving in a 2022 loop that brought an offer. In March 2026 the interviewer asked which components re-render.' },
          { label: 'Where candidates fell short', value: 'Plain JavaScript. A 2025 candidate’s feedback named their code without React as the weak point, a March 2026 candidate was told to get faster at it, and a May 2026 candidate failed a timer task they did not know.' },
        ],
        practiceLink: { label: 'Build a dropdown in vanilla JavaScript, then port it to React', path: '/react/coding/react-vanilla-dropdown-port' },
        processLink: { label: 'See the specialization row in the reported process', fragment: 'uber-interview-process-1-stage-frontend-specialization' },
      },
    ],
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Rehearse the screen, then the specialization round',
      intro:
        'Uber’s accounts differ most in the screen and the specialization round: a UI build in one loop, a JavaScript problem or an algorithm in the next, and vanilla JavaScript whenever the interviewer asks for it. The free tasks rehearse each of those shapes; the Premium case is for the separate design round that mid-level and senior accounts describe.',
      steps: [
        {
          label: 'Fetch and render a list with loading, error and empty states',
          path: '/react/coding/react-fetch-list-states',
          access: 'free',
          why: 'For screens like the 2022 Bengaluru one, which asked for a UI component in React: one component with every request state, finished and talked through within the hour.',
        },
        {
          label: 'Build a dropdown as a JavaScript class, then port it to React',
          path: '/react/coding/react-vanilla-dropdown-port',
          access: 'free',
          why: 'Specialization rounds in 2022 and 2025 asked for vanilla JavaScript, and a 2025 L5A round for React: build the widget without a framework first, then port it.',
        },
        {
          label: 'Retry a promise-returning function with delay',
          path: '/javascript/coding/js-retry-with-delay',
          access: 'free',
          why: 'Promises and timers without a UI: the asynchronous JavaScript that 22 of the 45 accounts describe.',
        },
        {
          label: 'Valid Parentheses',
          path: '/javascript/coding/js-valid-parentheses',
          access: 'free',
          why: 'A short algorithm in JavaScript: a 2025 candidate with four years of React called it a mistake not to have practised LeetCode-style problems in JavaScript before the specialization round.',
        },
        {
          label: 'Design a real-time messaging inbox',
          path: '/system-design/messaging-inbox-frontend',
          access: 'premium',
          why: 'For the hour-long design round: requirements, components, API and data flow, data models, client storage and performance, the areas the 2022 and 2025 accounts were questioned on.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Uber frontend interviews',
      items: [
        {
          question: 'Is the online assessment on HackerRank or CodeSignal?',
          answer: 'Uber’s guide says HackerRank. The five accounts that name a platform, from 2021 to January 2026, all say CodeSignal: two for the online test and three for a live coding round. The test had two coding questions, usually algorithms, in the four accounts that describe it, from 2022 to May 2026. In 2022 and 2023 it took 35 minutes and added five to eight multiple-choice questions.',
        },
        {
          question: 'Can I use AI in the interview?',
          answer: 'Not unless your recruiter says so. Uber’s frontend guide, read in December 2026, rules out AI tools, from chat assistants to code completion, and expects you to explain your reasoning without them. It adds that some technical interviews have an AI agent inside the coding environment, and that the recruiter tells you beforehand if yours does.',
        },
        {
          question: 'Which round is the bar raiser?',
          answer: 'It is not a fixed one, and Uber’s guide does not use the word. Four accounts do: for a talk about projects and behaviour in 2023 and in March 2024, and for a coding round in a 2022 Bengaluru loop and in a June 2024 account. Ask your recruiter whether your loop has one.',
        },
        {
          question: 'Is design a separate round?',
          answer: 'Usually. The guide folds design and architecture into the phone screen and lists no design interview after it. But 13 accounts from 2022 to January 2026, and the senior engineer’s story on Uber’s site, have a separate design round, an hour long where they give its length.',
        },
        {
          question: 'Do recruiter labels match the rounds?',
          answer: 'Not reliably. Three candidates, from 2024 to 2026, were told to expect algorithms and got something else, such as a JavaScript task in 2024 and the poll widget in 2026. A 2025 candidate who had prepared a UI build for the specialization round got a JavaScript problem. The 2026 candidate’s advice is to be ready for JavaScript and asynchronous code, React, and a medium algorithm with a hard follow-up in any round.',
        },
        {
          question: 'Which language should I use?',
          answer: 'The senior engineer’s story on Uber’s site says the algorithms interview accepts any language. Two specialization rounds asked for vanilla JavaScript, and a 2025 candidate with four years of React called it a mistake to arrive at that round without LeetCode-style practice in JavaScript.',
        },
      ],
    },
    about: ['Uber frontend interview preparation', 'Uber depth in specialization interview round'],
  },
  apple: {
    slug: 'apple',
    title: 'Apple Frontend Interview Process and Practice Questions',
    h1: 'Apple Frontend Interview Questions and Process',
    description: 'How public reports describe Apple frontend interviews: a recruiter call, a 45 to 60 minute coding screen in React, JS or TS, and a team loop of 4 to 7 rounds.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle:
        'Apple’s careers site has interview tips but no process page, so the loop here comes from frontend candidates who posted between 2019 and 2026: a recruiter call, in some teams a hiring manager conversation, a 45 to 60 minute screen in JavaScript, TypeScript or React, then a team loop, usually four to seven interviews, whose mix each team sets. The reported questions follow the table, opening with a 2025 screen task: nested tabs built from a flat list.',
    },
    intro: [
      'Apple’s careers site has an interview tips page, linked below, with general advice, three example questions on how you have performed in the past and a note that some roles add a presentation, a case study, a technical assessment or coding exercises; it lists no stages. Everything else comes from candidates: frontend, UI and web engineering accounts on Taro from 2019 to 2026, mostly from the United States with others from India, Sweden and Denmark; two Blind threads from senior candidates; a 2022 Hyderabad account on Medium; a 2025 IC3 post on LeetCode; and two full-stack loops posted on LeetCode in 2025 and 2026, whose frontend and algorithm questions are kept. Two of the 2026 Taro accounts came through outside channels: a contract interview in Austin and a loop run through a consultancy in Malmö.',
    ],
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'A screen, then a team loop of four to seven rounds in most accounts',
      paragraphs: [
        'Most accounts that describe the start open with a recruiter call, and in some teams a hiring manager conversation comes before the screen or is the screen. Screens that give a length run 45 to 60 minutes, by video or phone, mostly JavaScript, TypeScript or React coding with questions on the stack. In most accounts the team loop runs four to seven interviews of 30 to 60 minutes, mostly JavaScript, React and CSS coding and concepts, with algorithm problems in some loops; a 2026 loop in Malmö had two interviews on site.',
      ],
      bullets: [
        {
          text: 'A 2025 IC3 account began with a one-hour online assessment of two coding questions and 20 multiple-choice questions; the recruiter called about a week later.',
          link: {
            label: 'See the assessment stage',
            fragment: 'apple-interview-process-1',
          },
        },
        {
          text: 'Screens differ: about 15 minutes of coding in a mostly conversational 2022 screen, about six small JavaScript tasks in a 2022 account from Denmark and six JavaScript coding challenges in a 2023 account from Sweden, no coding at all in a 2026 first round, and two 30-minute halves, an algorithm problem and frontend theory, in a 2026 full-stack screen.',
          link: {
            label: 'See the technical screen',
            fragment: 'apple-interview-process-1-stage-technical-screen',
          },
        },
        {
          text: 'Loops differ by team: four coding rounds and no behavioural or system design round in a 2025 senior loop, two cross-functional interviews and a joint hiring manager and senior manager interview in another 2025 loop, and two interviews on site after a remote one in a 2026 loop in Malmö, run through a consultancy.',
        },
        {
          text: 'A few loops end with a director or department lead: a final chat with the department lead in a 2021 loop that ended in an offer, a director of engineering round on behaviour and culture fit in 2024, and a meeting with the director in 2025.',
        },
        {
          text: 'Silence comes up in several accounts: two 2022 candidates got no detail of the rounds beforehand, one heard nothing for six weeks after seven interviews, and a 2025 Cupertino process ran for more than four months.',
        },
      ],
    },
    // The hiring manager row of the process table links here. Apple publishes no description of these interviews, so
    // every fact comes from the accounts on the hiring manager and team loop rows, and three drill questions from
    // Apple's interview tips page (the tips page and the Taro accounts re-read 2026-11-13).
    roundSpotlights: [
      {
        id: 'team-conversations',
        kicker: 'Round decoder',
        title: 'Apple frontend team conversations: the hiring manager, cross-functional and director interviews',
        lede: [
          'Apple publishes no description of its interview rounds and its frontend loops differ by team, but many accounts include conversations beside the coding: a hiring manager conversation before or as the screen, behavioural or cross-functional interviews in some team loops, and a director or department lead at the end of a few.',
          'They are conversations about your own work and your reasons for the move: past projects and responsibilities, why you are changing jobs, why Apple and why this role, how you collaborate, and in one 2025 round with a senior manager, Apple’s values.',
        ],
        facts: [
          { label: 'Hiring manager conversation', value: 'Before the screen, or as the screen itself. A 2024 senior account from Hyderabad lists past experience, projects, behavioural questions, reasons for changing jobs and the motivation to join Apple; a 2025 full-stack account adds why the role and where you see yourself. In 2020 and 2021 accounts the hiring manager ran a technical interview instead.' },
          { label: 'In the team loop', value: 'Two cross-functional interviews and a joint hiring manager and senior manager interview among five (Taro, 2025); a behaviour round on what you work on, your roles and responsibilities, then the team and product (Medium, 2022); a behavioural round with a senior manager on how you have shown Apple’s values (LeetCode, 2025). One 2025 senior loop had four coding rounds and none of these (Blind, 2025).' },
          { label: 'The director', value: 'A director of engineering round on behavioural questions and culture fit closed a 2024 senior loop on site in Hyderabad (Taro, 2024); a 2025 account ended with a meeting with the director, and a 2021 account that ended in an offer with a final chat with the department lead (Taro).' },
          { label: 'What Apple publishes', value: 'An interview tips page, linked in the official pages table, that says to prepare for open-ended questions about how you performed in past work and gives three examples: working with a team to accomplish a goal, working under pressure to meet a deadline, and the areas you need to develop further. It describes no rounds.' },
          { label: 'Sources', value: 'Frontend and full-stack accounts from 2020 to 2026 on the hiring manager and team loop rows of the process table, and Apple’s interview tips page.' },
        ],
        practiceLink: { label: 'Draft your stories with the STAR stories guide', path: '/guides/behavioral/stories' },
        processLink: { label: 'See the hiring manager row in the reported process', fragment: 'apple-interview-process-1-stage-hiring-manager-conversation' },
        drill: {
          note: 'Three questions come from Apple’s interview tips page; each of the others is a topic an account names, asked as one question.',
          questions: [
            { id: 'project', text: 'Walk me through a project you worked on: what you built and what you were responsible for.', source: 'Medium, 2022' },
            { id: 'biggest-challenge', text: 'What was the biggest challenge in your project work, and how did you handle it?', source: 'Taro, 2021' },
            { id: 'why-change', text: 'Why are you looking to change jobs?', source: 'Taro, 2024', kind: 'view' },
            { id: 'why-apple', text: 'Why do you want to join Apple?', source: 'Taro, 2024', kind: 'view' },
            { id: 'apple-values', text: 'How have you shown Apple’s values, such as deep expertise and a drive for excellence, in your career?', source: 'LeetCode, 2025' },
            { id: 'team-goal', text: 'Tell me about a time when you worked with a team to accomplish a goal.', source: 'Apple’s interview tips page' },
            { id: 'deadline', text: 'Give me an example of when you worked under pressure to meet a deadline.', source: 'Apple’s interview tips page' },
            { id: 'develop-further', text: 'What areas do you think you need to develop further?', source: 'Apple’s interview tips page', kind: 'view' },
            { id: 'cross-functional', text: 'Tell me about a project where you worked closely with people from another team or function.', source: 'Taro, 2025: cross-functional interviews' },
            { id: 'accessibility', text: 'Tell me about accessibility work you have done.', source: 'Medium, 2022' },
            { id: 'team-and-product', text: 'What interests you about this team and its product?', source: 'Medium, 2022', kind: 'view' },
          ],
          checks: [
            'I can say why this team and its product, not only why Apple.',
            'My reasons for changing jobs fit in two sentences.',
            'I can walk through my role on each project on my résumé.',
            'I have one story about a deadline under pressure and one about reaching a goal with a team.',
            'I can name one area I am still developing and what I am doing about it.',
          ],
        },
      },
    ],
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'Rehearse the screen, then the coding loop',
      intro: 'The open nested-tabs question leads: build the tree from the flat list, then render it level by level. A small stateful React component follows for the timed loop rounds, an algorithm warm-up for the problems some screens and loops add, and the stories guide for the hiring manager, cross-functional and director conversations.',
      steps: [
        {
          label: 'Build a tree from a flat list of nodes',
          path: '/javascript/coding/js-build-tree-from-flat-list',
          access: 'free',
          why: 'The open question: a 2025 IC3 screen asked for nested tabs from a flat list of tabs with parent ids. This is the first half, turning the list into a tree.',
        },
        {
          label: 'Filter a tree by substring and render it indented',
          path: '/javascript/coding/js-filter-tree-render-indented',
          access: 'free',
          why: 'The second half of the same task: walk the tree and render each level under its parent.',
        },
        {
          label: 'Todo list with local state',
          path: '/react/coding/react-todo-list',
          access: 'free',
          why: 'Team loops in these accounts are mostly React and JavaScript coding against the clock; a 2025 senior loop gave two of its seven problems about 12 minutes each.',
        },
        {
          label: 'Valid parentheses',
          path: '/javascript/coding/js-valid-parentheses',
          access: 'free',
          why: 'A warm-up for the LeetCode-style problems that several screens and loops add beside the frontend work, from easy ones in screens to a hard one in a 2025 senior loop.',
        },
        {
          label: 'STAR stories guide',
          path: '/guides/behavioral/stories',
          access: 'free',
          why: 'For the hiring manager, cross-functional and director conversations; the round decoder above lists the topics the accounts name and the three example questions on Apple’s tips page.',
        },
        {
          label: 'File explorer tree with keyboard navigation',
          path: '/react/coding/react-file-explorer',
          access: 'premium',
          why: 'The nested-tabs task taken further in React: a tree component that expands, collapses and answers the keyboard.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Apple frontend interviews',
      items: [
        {
          question: 'Is there a system design round?',
          answer: 'Not as a fixed round. A 2025 senior loop had four coding rounds and no system design; in other loops design came up inside a technical round, and the system design round of a 2025 full-stack loop went deep into the candidate’s own past projects instead of a new design.',
        },
        {
          question: 'Is the loop the same for every team?',
          answer: 'No. A 2025 Cupertino candidate wrote that each team has its own rounds. One account had seven 30-minute interviews, another five 45-minute ones, a 2025 loop added two cross-functional interviews, and a 2026 loop in Malmö, run through a consultancy, had two interviews on site after a remote one.',
        },
        {
          question: 'Where do the reported questions come from?',
          answer: 'From candidates’ posts on Taro, Blind, Medium, LeetCode and a forum dated 2019 to 2026, in our words; two full-stack loops and two 2026 interviews that came through outside channels add their frontend and algorithm questions. None is confirmed by Apple.',
        },
      ],
    },
    about: ['Apple frontend interview preparation'],
  },
  airbnb: {
    slug: 'airbnb',
    title: 'Airbnb Frontend Interview Questions and Process',
    h1: 'Airbnb Frontend Interview Questions and Process',
    description:
      'Airbnb’s phone screen is usually one small interface, built live. Then come coding, design and values interviews, from accounts up to April 2026.',
    hero: {
      kicker: 'Public preview and process notes',
      subtitle:
        'Airbnb’s phone screen is usually one small interface, built live in React, plain JavaScript or a framework of your choice. That was the task in 10 of the 14 accounts that say what a frontend or full-stack screen asked, from December 2023 to April 2026. The onsite adds more coding, a frontend design discussion, and interviews on past projects and core values. The most reported task is a card game, in 7 accounts; it opens the question list below.',
    },
    reportsDescribe: {
      kicker: 'What public interview reports describe',
      title: 'What changes from one loop to the next',
      paragraphs: [
        'Airbnb’s careers FAQ gives only the general shape of its process, so the rounds on this page come from candidates, and their loops differ.',
      ],
      bullets: [
        {
          text: 'The four screens that were not a small interface: two JavaScript tasks, a debugging session and a LeetCode-hard algorithm problem.',
          link: { label: 'See the technical screen', fragment: 'airbnb-interview-process-1-stage-technical-screen' },
        },
        {
          text: 'Two onsites: in January 2024, three coding interviews, a talk about earlier work and two half-hour interviews on culture fit; in July 2025, two coding interviews, a design discussion and questions on past projects.',
        },
        {
          text: 'Waits can be long: almost two weeks to hear back after a 2022 onsite, a final round months after the first in a 2024 senior account, and months of silence after team matching in another.',
        },
      ],
    },
    roundSpotlights: [
      {
        id: 'ui-coding-round',
        kicker: 'Round decoder',
        title: 'The Airbnb UI coding round: what candidates built and how it went',
        lede: [
          'The same kind of task comes up in the phone screen and again in the onsite.',
        ],
        facts: [
          {
            label: 'What you build',
            value: 'One component. The card game leads, with accounts from 2022 to October 2025; the others are in the question list. Some candidates started from HTML and CSS they were given.',
          },
          {
            label: 'How it grows',
            value: 'The first version is short. Follow-ups ask for a reusable version, for several copies on one page that do not affect each other, or for values the interviewer can change, such as the deck and hand size.',
          },
          {
            label: 'Length',
            value: '45 minutes for a first round in January 2026. In December 2023 the first version had 15 to 20 minutes, and in August 2025 a full-stack screen gave the build 40 of its 60 minutes.',
          },
          {
            label: 'What cost candidates',
            value: 'One started coding before naming the state and the events, and was rejected in October 2025. One ran out of time in both coding rounds of a 2024 loop. One whose March 2024 screen was a debugging task was told it took too long.',
          },
        ],
        practiceLink: { label: 'Rehearse the card game in React (Premium)', path: '/react/coding/react-shuffle-and-deal-cards' },
        processLink: { label: 'See the UI coding row in the reported process', fragment: 'airbnb-interview-process-1-stage-coding-ui-or-react' },
      },
    ],
    prepSteps: {
      kicker: 'How to prepare with this grouping',
      title: 'One item for each reported round',
      intro: 'Free items first, for the rounds a free task fits; then two Premium items, the open card game as an exercise with checks and a design case built from a mock.',
      steps: [
        {
          label: 'React autocomplete search',
          path: '/react/coding/react-autocomplete-search-starter',
          access: 'free',
          why: 'A small interface with state and events, the size of task most phone screens gave. A 2024 screen counted only code that passed every test case.',
        },
        {
          label: 'Frontend fundamentals quiz',
          path: '/guides/interview-blueprint/quiz',
          access: 'free',
          why: 'Fifteen minutes on browser rendering, CSS layout, JavaScript and HTTP caching, for the JavaScript round a 2024 frontend loop listed beside its DOM or React round.',
        },
        {
          label: 'Frontend system design blueprint',
          path: '/guides/system-design-blueprint',
          access: 'free',
          why: 'For the design round, which a 2024 frontend candidate describes as state, data, APIs, trade-offs and optimisations.',
        },
        {
          label: 'Behavioural stories',
          path: '/guides/behavioral/stories',
          access: 'free',
          why: 'For the deep dive into one past project and the talks on culture: candidates were asked about a mistake, a conflict and a time they changed their mind.',
        },
        {
          label: 'DSA for frontend loops',
          path: '/guides/interview-blueprint/dsa-for-fe',
          access: 'free',
          why: 'Accounts disagree on algorithms, and two 2025 candidates got a LeetCode-hard problem.',
        },
        {
          label: 'Deck of cards: shuffle and deal five',
          path: '/react/coding/react-shuffle-and-deal-cards',
          access: 'premium',
          why: 'Our version of the open question: a deck, a shuffle, a hand that goes on from the start, and a hand size you can change.',
        },
        {
          label: 'UI component and state design from a mock',
          path: '/system-design/ui-component-state-from-mock',
          access: 'premium',
          why: 'Components, state and data worked out from a given screen, for a design round on a frontend app or component.',
        },
      ],
    },
    faqs: {
      kicker: 'Preparation FAQ',
      title: 'Common questions about Airbnb frontend interviews',
      items: [
        {
          question: 'Do Airbnb frontend interviews include algorithm questions?',
          answer:
            'Some loops do. Of the 14 accounts since December 2023 that say what the screen asked, one names an algorithm: a LeetCode-hard problem, after prep material on frontend concepts. Onsites in 2021 and January 2024 had one algorithm round, and one in 2025 a 45-minute LeetCode-hard puzzle. A 2024 front-end developer in Mexico had none, and a 2022 commenter joining as a senior front end engineer had not much. Ask your recruiter which rounds your loop has.',
        },
        {
          question: 'What does Airbnb ask in the core values interview?',
          answer:
            'Examples from your own work and life. A January 2024 onsite had two half-hour interviews on whether the candidate fits the culture; the hardest question was about an uncomfortable environment they had entered and how they got through it. Two senior frontend candidates had a behavioural interview, in June and August 2025, without saying whether it was the core values one. They were asked why Airbnb, and about a mistake, a conflict, a changed mind, unclear requirements and few resources. The questions themselves are open to every reader, below the question list.',
        },
        {
          question: 'How recent are these accounts?',
          answer:
            'The newest is a senior frontend technical screen from April 2026, and a January 2026 account describes a 45-minute first round. The newest accounts of an onsite are from July and September 2025. No account of a whole 2026 loop was found, so check the current format with your recruiter.',
        },
        {
          question: 'Where do the reported questions come from?',
          answer:
            'From people who interviewed and wrote about it: posts on a candidate forum from December 2023 to April 2026, anonymous reviews re-posted on Taro, Blind threads, LeetCode posts and two prep-site pages edited by the site. A review of a 2016 onsite, a candidate’s solution to a 2012 take-home and a second-hand note from January 2026 add a few more. Each question is paraphrased and none is confirmed by Airbnb. Several come from software engineer and full-stack loops, kept because their content is frontend, JavaScript or algorithms.',
        },
      ],
    },
    about: ['Airbnb frontend interview preparation', 'Airbnb UI coding round'],
  },
};

export type CompanyEditorialNotesRegistry = Readonly<Record<string, CompanyEditorialNotes>>;
