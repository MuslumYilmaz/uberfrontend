import type { AuthoredCompanyPreview } from './authored-company-preview.model';

/**
 * DoorDash frontend interview guide. The reported questions live with the process table
 * (company-interview-processes.ts), and the prompts here are the answer guides of seven of its eleven locked headline
 * rows and of four locked question-bank rows, one prompt per row. The two take-homes and the two rows on the candidate's
 * own app, all added on 2026-12-24, link their exercise and have no guide. The guide names no source
 * (`sourceDisplay: 'year'`): rows and rounds show the years their accounts give, and the method note says how the
 * questions were collected. The research record is docs/references/company-questions/doordash.md (its page package of
 * 2026-12-16). Rows that rest only on a question bank, the entry-level row and the general-loop algorithm rows follow
 * the headline rows in groups of their own, outside the count. Open sections (decoders, FAQ, free practice, plan intro)
 * name a locked row by its topic only and never link its practice task. Nothing here is a leaked, confirmed or official
 * DoorDash question.
 */
export const DOORDASH_PREVIEW_TITLE = 'DoorDash Frontend Interview Questions: {#questions} Reported + Prep Guide';
export const DOORDASH_PREVIEW_H1 = 'DoorDash Frontend Interview Questions';
export const DOORDASH_PREVIEW_DESCRIPTION =
  'DoorDash frontend interview: a 45-minute slider screen, the onsite that extends it, the AI-assisted working session and {#questions} reported questions.';
export const DOORDASH_PREVIEW_CANONICAL_PATH = '/companies/doordash/preview';
export const DOORDASH_PREVIEW_TRUST_NOTE =
  "Each row retells in our words a task that a candidate, a community tip or a question bank reported from a DoorDash interview; the tasks only a question bank lists are grouped apart from the headline rows. Nothing is leaked, DoorDash has confirmed none of it, and FrontendAtlas wrote the answer guides. Much of the frontend detail arrives second-hand, so read a row as one candidate's task rather than the script for yours.";

export const DOORDASH_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'doordash',
  label: 'DoorDash',
  title: DOORDASH_PREVIEW_TITLE,
  h1: DOORDASH_PREVIEW_H1,
  description: DOORDASH_PREVIEW_DESCRIPTION,
  canonicalPath: DOORDASH_PREVIEW_CANONICAL_PATH,
  trustNote: DOORDASH_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Public DoorDash prep guide',
    subtitle:
      "In the frontend accounts from 2022 to 2026 a recruiter call comes first, then a screen of about an hour with 45 minutes of live coding that fetches data and renders it, then an onsite that grows the screen's UI and adds domain knowledge, system design and a hiring manager and values round. Since 2026 DoorDash has also run an AI-assisted working session. Each of the {questions} reported questions in the table's list comes from an experienced frontend or full-stack loop, the oldest from 2017, except one take-home set for a Design Technologist. After them, in groups of their own and outside that count, come the tasks that only a question bank lists, an entry-level row, and algorithm rows from general loops.",
    caveat:
      "Much of the frontend detail comes through community tips, question banks and posts written before the round, and the one full first-hand account of a recent loop is a full-stack one. DoorDash's screen guide dates from about 2023, and its 2026 post on the AI-assisted session names no role. The system design round leans on backend knowledge, and no take-home is reported after 2021.",
    chips: ['{#questions} reported questions', 'Reported 2017–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'Make the fetch-and-render screen routine, then rehearse growing your own code',
    paragraphs: [
      "The screen is the steadiest part of the DoorDash loop. DoorDash's own guide gives it an hour on Zoom, 45 minutes of it live coding in a browser CodeSandbox, in React unless you ask for another framework at the start, with documentation allowed. The accounts from 2022 to 2026 describe a small UI fed by an API, an image slider or product cards. Rehearse one until handling loading, empty and error states is routine, and say what you check as you go: DoorDash's guide values finding and fixing your own bugs.",
      'Then rehearse growing your own code. Onsite, accounts from 2022 to 2025 describe the screen\'s UI coming back as a larger feature, comments and votes on each image, so write the screen code with room for more state. The domain knowledge round starts from a past project and moves to how you handle data on the client, and the system design round asks for a frontend product, then follows the requests into the backend.',
      "Last, the AI-assisted working session and the values round. DoorDash describes the session as 60 minutes in your own IDE with an AI assistant you are expected to use, scored on how you find your way in unfamiliar code, use the AI and check its output, debug and manage scope; its one account comes from a full-stack loop. The hiring manager and values round asks about conflicts, mistakes and feedback, and in 2026 about how you use AI day to day, against DoorDash's 14 operating principles.",
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked December 2026',
    title: 'Mostly second-hand, one full-stack account: how far the DoorDash evidence goes',
    paragraphs: [
      'The DoorDash evidence is {reports} public reports: forum posts written before and after a loop, reviews of loops from 2017 to 2021, two take-homes candidates published, in 2017 and 2021, tips candidates left on a community page, a newsletter\'s account, write-ups that question banks keep, and their task lists. About a third come from frontend-titled loops, and the one full first-hand account of a recent loop is a full-stack one. Rows that rest only on a question bank, the entry-level row and the general-loop algorithm rows sit in groups after the headline rows and outside their count, and the behavioural questions come from full-stack and general loops.',
      "DoorDash's own pages, {official} of them, give the web screen guide, a 2021 preparation post, the 2026 post on the AI-assisted session, the 2025 rules on AI in interviews, and the operating principles. The screen guide carries no date and may predate the newer rounds. The 2021 post also links an example coding question, the time spent in each room worked out from enter and exit events; no candidate account reports it, so it is not a row here.",
      'From 2017 to 2021 candidates published a chat-app take-home built against a mock API in any framework, and the onsite of those years came back to the app; a Design Technologist published a bottom sheet in 2021. No take-home is reported after that year, so those two rows and the two about your own app matter only if your loop starts with one.',
    ],
  },
  roundSpotlights: [
    {
      id: 'slider-screen-and-onsite',
      kicker: 'Round decoder',
      title: 'The DoorDash slider screen, and the onsite that builds on it',
      lede: [
        "DoorDash's web screen guide gives the screen an hour on Zoom: five minutes of introductions, 45 minutes of live coding in a browser CodeSandbox, then ten minutes for your questions.",
        'In the accounts the task is a small UI fed by an API, and the onsite brings the same UI back as a bigger feature.',
      ],
      facts: [
        {
          label: 'Format',
          value: 'React by default, another framework if you ask at the start, and documentation allowed (official guide, about 2023). A 2026 full-stack loop ran the screen on a hosted coding platform instead.',
        },
        {
          label: 'What was built',
          value: 'An image slider fed by an endpoint (2024, 2025), images from an API (2025), product cards (2026), and data processed into a UI (2022).',
        },
        {
          label: 'The onsite',
          value: 'The same UI grows into a larger feature, comments and votes on each image (2022 to 2025). A 2022 post names the onsite project a slideshow app, and a 2025 prep project rehearsed the whole sequence for a live round of 40 to 45 minutes.',
        },
        {
          label: 'What is assessed',
          value: 'Officially code quality and problem solving, clear communication, and familiarity with JavaScript, HTML and CSS; the guide asks you to talk through trade-offs and to find and fix your own bugs.',
        },
        {
          label: 'Where this comes from',
          value: "Community tips, forum posts written before and after the round, a question bank's write-up, and DoorDash's web screen guide.",
        },
      ],
      practiceLink: { label: 'Read the answer guide for the slider screen', fragment: 'endpoint-slider-screen' },
      processLink: { label: 'See the technical phone screen in the reported process', fragment: 'doordash-interview-process-1-stage-technical-phone-screen' },
    },
    {
      id: 'ai-working-session',
      kicker: 'Round decoder',
      title: 'The DoorDash AI-assisted working session, the round candidates call Code Craft',
      lede: [
        "DoorDash's 2026 engineering post describes a 60-minute working session that replaces traditional coding rounds: your own machine, your own IDE, and an AI assistant you are expected to use.",
        'DoorDash names no role for it, and the one account of the session comes from a full-stack loop.',
      ],
      facts: [
        {
          label: 'Official format (2026)',
          value: 'Starter code in your preferred language and a task close to real DoorDash work. An assistant inside your editor is required, and the free tiers of Cursor, Claude Code or Codex are enough. You share your screen and talk through your plan.',
        },
        {
          label: 'What is scored',
          value: 'Finding your way in unfamiliar code, using the AI and checking what it produces, debugging, scope and trade-offs. Judgment counts for more than finishing every part, though speed still counts.',
        },
        {
          label: 'The one account (2026)',
          value: "A frontend feature inside a full-stack loop: live delivery tracking over Server-Sent Events, built with an AI coding agent in the candidate's own editor.",
        },
        {
          label: 'Who gets it',
          value: "DoorDash's post names no role. In the one account the hiring manager put the role at about 80% backend, and no frontend-titled account describes the session yet.",
        },
        {
          label: 'AI elsewhere',
          value: "DoorDash's 2025 rules allow no AI or transcription tools in live interviews unless the interviewer invites them.",
        },
      ],
      practiceLink: { label: 'Read the answer guide for rehearsing the AI-assisted session', fragment: 'delivery-tracking-ai-session' },
      processLink: { label: 'See the AI-assisted working session in the reported process', fragment: 'doordash-interview-process-1-stage-ai-assisted-working-session' },
    },
    {
      id: 'values-and-hiring-manager',
      kicker: 'Round decoder',
      title: 'The DoorDash hiring manager and values round, and the 14 principles behind it',
      lede: [
        "DoorDash's 2021 preparation post gives every candidate a values round: past challenges, hypothetical situations and career goals.",
        'Its values today are 14 operating principles, a different set from the 2021 one, and recent accounts hold the round with the hiring manager.',
      ],
      facts: [
        {
          label: 'Format',
          value: '45 minutes in a 2025 loop; 60 minutes with the hiring manager in a 2026 full-stack loop, which covered the values, a project built from scratch and how the candidate uses AI.',
        },
        {
          label: 'What was asked',
          value: 'A conflict, a mistake and how you take feedback (2025); a disagreement with another team, career goals and AI use (2026); a project you led and two hypothetical situations (2024).',
        },
        {
          label: 'The principles',
          value: 'Among the 14: working back from the ideal customer experience, a bias for action, getting 1% better every day, and putting the company before the team and the team before yourself.',
        },
        {
          label: 'Where this comes from',
          value: "DoorDash's 2021 post and its values page, and full-stack and general loops from 2021 to 2026. None of these accounts comes from a frontend-titled loop.",
        },
      ],
      practiceLink: { label: 'Shape your stories with the STAR stories guide', path: '/guides/behavioral/stories' },
      processLink: { label: 'See the hiring manager and values round in the reported process', fragment: 'doordash-interview-process-1-stage-onsite-hiring-manager-and-values' },
      drill: {
        note: 'The questions come from full-stack and general engineering loops between 2021 and 2026; none comes from a frontend-titled loop. The two hypotheticals are from a 2024 hiring manager round, which mixed them with a project the candidate had led.',
        questions: [
          {
            id: 'conflict-mistake-feedback',
            text: 'Tell me about a conflict on a project, a mistake you made, and how you take constructive feedback.',
            source: 'Hiring manager round, 2025',
          },
          { id: 'disagreeing-with-another-team', text: 'Tell me about a time you disagreed with another team.', source: 'Hiring manager round, 2026' },
          { id: 'career-direction', text: 'Where do you want your career to go next?', source: 'Hiring manager round, 2026', kind: 'view' },
          {
            id: 'why-this-ai-tool-and-model',
            text: 'While the assistant writes code: why this tool and this model, and have you built skills or agents at work?',
            source: 'AI-assisted round, 2025',
            kind: 'view',
          },
          {
            id: 'project-walkthrough',
            text: 'Walk through a project you built: the technical challenges, what you learned, and what you would do differently.',
            source: 'Hiring manager round, 2026',
          },
          { id: 'arguing-a-trade-off', text: 'Tell me about a time you argued for one side of a trade-off.', source: 'Onsite, 2022' },
          {
            id: 'error-spike-hypothetical',
            text: 'One kind of error suddenly spikes in a service. What do you check first, and how do you find the cause?',
            source: 'Hiring manager round, 2024',
            kind: 'approach',
          },
          {
            id: 'requirements-questions-hypothetical',
            text: 'You are handed a new project. Which questions do you ask to pin down its requirements?',
            source: 'Hiring manager round, 2024',
            kind: 'approach',
          },
        ],
        checks: [
          'It shows one operating principle at work, and I can say which one.',
          'A conflict story gives the other side its best case first, then says how it was settled.',
          'A mistake story ends with what I changed afterwards, not with the apology.',
        ],
        viewChecks: [
          'It ties to something DoorDash builds or to how its teams work.',
          'Said aloud, it takes under a minute.',
        ],
      },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'Which DoorDash loop is yours: senior frontend, full stack with a frontend task, or entry level',
    intro: 'The accounts split by level and by how much of the role is frontend. Start with the lens closest to your invitation.',
    items: [
      {
        title: 'Experienced frontend, E5 to E6',
        description:
          "The same fetch-and-render screen as at other levels, according to a 2022 recruiter's prep sheet. The senior design round starts from a half-drawn diagram and asks for backend choices (2025), and a 2024 E5 loop held the project deep dive as a round of its own.",
        practiceFocus: 'The slider sequence from screen to onsite, then a messaging design with a backend-for-frontend layer and a GraphQL or REST choice.',
      },
      {
        title: 'Full-stack E4 with a frontend task',
        description:
          'A 2026 loop: a card-grid screen, the AI-assisted session with a live tracking UI over Server-Sent Events, and backend rounds this guide does not cover, an endpoint that merges several services and a payments design.',
        practiceFocus: 'The card grid with its states and currency in 45 minutes, and the tracking task built in your own IDE with your own assistant.',
      },
      {
        title: 'Entry level',
        description:
          'A 2024 SDE 1 round built a UI component live, in a sandbox set up in advance, and a reply from someone who said they interview at DoorDash called React or Angular plus styling enough. Officially no system design at entry level (2021). A 2026 entry-level general loop opened with an online assessment.',
        practiceFocus: 'A small component with state and a fetch in a ready sandbox, and a string question of the palindrome kind.',
      },
    ],
  },
  prompts: {
    kicker: 'Answer guides',
    title: 'Answer guides for the locked DoorDash questions',
    intro:
      'Seven of the locked headline rows have an answer guide that FrontendAtlas wrote, not DoorDash, with a practice task to finish on, and so do the four locked tasks that only a question bank lists; their guides come last. The two take-homes and the two rows about your own app lead straight to a practice page. Seven of the eleven tasks test your code against checks and include our reference solution, three are system design walkthroughs and one is a written concept answer. The two slider guides share a task, which covers the screen and the onsite.',
    itemListName: 'DoorDash frontend interview answer guides',
    items: [
      {
        id: 'endpoint-slider-screen',
        title: 'The 45-minute slider screen',
        statement:
          'Build an image slider fed by an endpoint you are given: fetch the images and show them one at a time with previous and next. In a 2025 version the fetch helper you were handed looked right but never returned its promise, so nothing reached the screen until you spotted it.',
        whatThisMeasures:
          'Whether you get the request states right before any polish, read code you are handed instead of trusting it, and keep the layout usable at every width.',
        clarifyFirst: [
          'Ask what the endpoint returns, and which fields the slider needs: an image URL, a caption, an id.',
          'Ask whether the slider should wrap around at the ends or stop.',
          'Ask how much styling is expected, and at which screen sizes.',
          "Ask whether you may look things up; DoorDash's screen guide allows documentation.",
        ],
        strongAnswer: [
          'Use the five minutes of introductions to settle the shape of the data, and aim for a working slider by the middle of the 45 minutes, keeping the rest for states and styling.',
          'Read the helper before you build on it: does it return the fetch promise, check response.ok and parse the JSON? The 2025 candidate spent about five minutes on a helper that never returned its promise.',
          'Keep loading, error and empty states apart from the slider, and render nothing from a half-loaded response.',
          'Keep only the current index in state, and derive the image and an "n of N" label from it; disable or wrap the buttons at the ends, as agreed.',
          'The same candidate needed no data processing, only a map over the JSON to reach the fields, and advises brushing up on responsive CSS: give the image a fixed aspect ratio and keep the controls reachable on a narrow screen.',
          'Name what you would add next: arrow keys, alt text from the caption, and preloading the next image.',
        ],
        commonMiss: 'Getting undefined from the helper and rewriting the component, instead of reading the few lines that dropped the promise.',
        resourceLabel: 'Photo slider from an API, with comments and votes (Premium; part 1 is this screen; checks and a reference solution)',
        resourcePath: '/react/coding/react-endpoint-slider-comments-votes',
      },
      {
        id: 'slider-onsite-extension',
        title: 'Extending your own slider in 75 minutes',
        statement:
          'Onsite, the slider from the screen grows. Add comments to each image and votes on them, or like and dislike buttons whose choice survives a reload.',
        whatThisMeasures:
          'Whether the state you chose in the screen can grow without a rewrite: comments kept by photo, votes as one state per person, and a ranking derived rather than stored.',
        clarifyFirst: [
          'Ask whether you extend your own screen code or start from new code.',
          'Ask where comments and votes live: a mock API, component state, or localStorage.',
          'Ask whether a vote can be changed or taken back, and what a second click on the same vote does.',
          'Ask whether comments should be ranked, and how ties are broken.',
        ],
        strongAnswer: [
          'A 2025 candidate spent 75 minutes on this round and said it was the same carousel earlier candidates had posted, so expect the screen task back and practise the two as one sequence.',
          'Keep comments in a map keyed by photo id, load them the first time a photo shows, and keep a late response for a photo you have left away from the current one.',
          'Add a comment at once as pending, settle it when the server answers, and remove it with a message if the post fails.',
          'Store one vote per person per item as a state, up, down or none, so a double click counts once and a click on the active choice clears it.',
          'For like and dislike buttons whose choice survives a reload, as a question bank\'s summary of candidates\' reports lists them, write the choices to localStorage and read them back through a lazy initial state.',
          "Derive the ranking from scores, with ties broken by recency. A question bank's write-up adds autoplay, editing and deleting comments, and showing only the top comments, and a 2022 frontend candidate knew the onsite project only as a slideshow app, so leave room for more.",
        ],
        commonMiss: 'Keeping all comments in one flat array filtered on every render, or counting votes with a number that a double click raises twice.',
        resourceLabel: 'Photo slider from an API, with comments and votes (Premium; parts 2 to 4 are this round; checks and a reference solution)',
        resourcePath: '/react/coding/react-endpoint-slider-comments-votes',
      },
      {
        id: 'delivery-tracking-ai-session',
        title: 'Rehearsing the AI-assisted session as a frontend engineer',
        statement:
          "AI-assisted round: on a starter Node backend, build the frontend that shows a Dasher's location updating live over Server-Sent Events, one milestone at a time, with your own AI coding agent. The grading covered your prompts and model choice, your judgment, how you checked the AI's output with unit and browser tests, and pull-request hygiene.",
        whatThisMeasures:
          'Whether you can lead an AI assistant through unfamiliar code a milestone at a time, check each change before you build on it, and still own the real-time logic yourself.',
        clarifyFirst: [
          'Ask which milestones there are and whether finishing all of them is expected; DoorDash says judgment counts for more than finishing, though speed still counts.',
          'Ask how the backend sends events: named events, ids, and what happens after a dropped connection.',
          'Ask which tests the starter has, and whether browser tests are expected.',
          'Ask whether the agent may run commands, and how you should show what it changed.',
        ],
        strongAnswer: [
          'Read the starter before the first prompt: where the stream opens, which events it sends, where state lives. Getting oriented in unfamiliar code is the first thing DoorDash says it scores.',
          'Write one prompt per milestone with its constraint stated, such as no duplicate timeline steps or ignore older positions, and say aloud why you picked the model you did.',
          'Check every AI change with a test before the next prompt: a unit test for the event handling, then a browser check that the screen updates.',
          'Own the real-time rules yourself: drop events already applied by their id after a reconnect, ignore a position older than the newest one, close the stream once the order is delivered, and clean up on unmount.',
          'Talk through trade-offs as you go: Server-Sent Events against WebSocket or polling for one-way updates, and how you would split the work into pull requests.',
          'The 2026 candidate was told the round was a pilot, in a role the hiring manager put at about 80% backend. Our editor cannot run your AI tool, so rehearse the task here and the workflow in your own IDE.',
        ],
        commonMiss: 'Letting the agent write the whole feature in one prompt and reading its code for the first time when it breaks, or never testing what it produced.',
        resourceLabel: 'Live delivery tracking over Server-Sent Events (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-live-delivery-tracking-sse',
      },
      {
        id: 'product-card-grid-screen',
        title: 'Product cards from a REST API, typed and priced',
        statement:
          'Fetch products from a REST API into a responsive card grid, with separate loading, empty and error states and prices in a currency format. Follow-ups: reusing the card, caching, filtered requests that cannot show stale results, and typing the API boundary.',
        whatThisMeasures: 'Whether you parse data where it enters, format money correctly, and can say how the code would grow.',
        clarifyFirst: [
          'Ask how prices arrive: a number in major units, an integer of cents, or a string, and in which currency and locale.',
          'Ask how many products come back, and whether paging or filtering happens on the server.',
          'Ask how the grid should behave from a phone to a desktop.',
        ],
        strongAnswer: [
          'Parse the response once, where it enters, into a typed product, and reject or flag a record without an id or a price.',
          'Format money with Intl.NumberFormat and the currency code, from integer minor units when the API sends them, so 19.9 never shows as $19.9.',
          'Keep loading, empty and error states distinct, with a retry on error, and lay the cards out with CSS grid and auto-fill so the number of columns follows the width.',
          'For the follow-ups: make the card a pure component driven by props, cache by request key, cancel or ignore a filtered request that a newer one has replaced, and type the API response rather than only the props.',
          'The 2026 candidate had about 45 minutes for this on a hosted coding platform, in a full-stack loop; a question bank lists the same task as an onsite one.',
        ],
        commonMiss: 'Showing a price with toFixed(2) and a hard-coded dollar sign, or letting a slow response for an old filter overwrite the newer list.',
        resourceLabel: 'Camera dashboard: combined filters, empty state and a responsive grid (free; the grid, its empty state and filters that combine, not the fetch or prices; checks and a reference solution)',
        resourcePath: '/react/coding/react-dashboard-with-filters',
      },
      {
        id: 'project-deep-dive-client-data',
        title: 'A project story that leads into client-side data',
        statement:
          "Domain knowledge: walk through a past project, then answer follow-ups on managing data on the client and on frontend principles. The 2025 candidate's Redux-only experience came across as dated.",
        whatThisMeasures: 'Whether your project story has a data flow you can draw, and whether you know the options for client and server state beyond one library.',
        clarifyFirst: [
          "Ask how deep the interviewer wants to go: the architecture, your own code, or the team's decisions.",
          'Ask whether a diagram would help.',
        ],
        strongAnswer: [
          'Pick a project whose data flow you can draw in a minute: where data is fetched, cached, changed and shown.',
          'Name the kinds of state and where each one lived: server data, URL state, form state and local UI state.',
          'If you used Redux, say what you would do now and why: a server-state cache for fetched data, the URL for filters, local state for the rest, and a store only where shared client state earns it.',
          'Prepare the principles the follow-ups reach: rendering cost, accessibility, testing, and how you split components.',
          'In the 2025 account the round took about an hour, and a 2024 tip adds general JavaScript, testing and optimization questions to it.',
        ],
        commonMiss: 'Telling the project as a list of features with no data flow, or defending one state library for everything.',
        resourceLabel: 'When does a React app need Redux? (free concept answer)',
        resourcePath: '/react/trivia/react-state-management-redux',
      },
      {
        id: 'food-feed-detail-modal',
        title: 'A food feed with a detail modal',
        statement:
          'System design: a feed of food items (title, author, comments) where choosing one opens a detail modal; follow-ups on what the server does with each request, then on optimizations.',
        whatThisMeasures: 'Whether you settle the contract between client and server first, and can follow a request from the click to the server and back.',
        clarifyFirst: [
          'Ask how long the feed is and how it is ordered.',
          'Ask whether comments can be added from the modal, and whether others should see them live.',
          'Ask which devices matter.',
        ],
        strongAnswer: [
          'Start with the client contract: what each feed item needs and what the detail needs, so the list stays light and the modal fetches the rest.',
          'Page the feed by cursor, keep the scroll position when the modal closes, and give the modal its own URL, so a detail can be shared and the back button closes it.',
          'For the server follow-up, say what each request does, how its response is cached, and what changes when someone adds a comment.',
          'For optimizations: image sizes and lazy loading, prefetching the detail on hover or focus, virtualising a long feed, and keeping comment counts fresh without refetching the list.',
          'Make the modal accessible: focus moves in and comes back, Escape closes it, and the page behind it is inert.',
          'The 2025 candidate had about an hour for this round, the last of four onsite rounds.',
        ],
        commonMiss: 'Loading every comment with the feed, or opening the modal without a URL, so a refresh loses it.',
        resourceLabel: 'News feed and timeline frontend system design (Premium)',
        resourcePath: '/system-design/news-feed-timeline',
      },
      {
        id: 'messaging-design-partial-diagram',
        title: 'Finishing a half-drawn messaging design',
        statement:
          'System design for a senior (E5) frontend role. You get an Excalidraw diagram with the client boxes drawn and an arrow that points at nothing. Design the rest of a Slack-like messenger, and defend REST or GraphQL, a backend-for-frontend layer, caching and the data flow.',
        whatThisMeasures: 'Whether you build on what you are given, and can argue backend choices from what the screens need.',
        clarifyFirst: [
          'Ask what the drawn client boxes stand for before you add anything.',
          'Ask how many users and channels to plan for, and whether messages must arrive in order.',
          'Ask how far into the backend the interviewer wants you to go.',
        ],
        strongAnswer: [
          'Start from what is drawn: name the client boxes, then decide what the loose arrow should reach and what each screen needs from it.',
          'Argue the API choice: GraphQL suits screens that need nested data in one request, while REST with a few tailored endpoints suits simpler reads that cache well; say which you pick and why.',
          'Add a backend-for-frontend only where it earns its place: shaping data for the client, hiding several services, or keeping tokens off the browser.',
          'Design the real-time path: a socket or Server-Sent Events for new messages, ids and ordering per channel, and catching up after a reconnect.',
          'Cache channels and recent messages on the client by key, and send messages optimistically with a client id, so the server echo replaces the pending copy.',
          'A 2025 tip says the round leans heavily on backend knowledge and that a small icon library lets you drag in servers and databases; a 2024 tip advises bringing two or more architectures to compare.',
        ],
        commonMiss: 'Redrawing the diagram from scratch instead of finishing it, or naming GraphQL without saying what it costs.',
        resourceLabel: 'Design a real-time messaging inbox (Premium system design)',
        resourcePath: '/system-design/messaging-inbox-frontend',
      },
      {
        id: 'catalog-cart-stale-search',
        title: 'Cart state that stays correct',
        statement:
          'Question-bank item. Build a React product catalog with a cart: update items by ID without mutating them, derive prices and totals, keep stale search results off the screen, and explain how the list would scale.',
        whatThisMeasures: 'Whether you keep one source of truth, derive what can be derived, and handle requests that finish out of order.',
        clarifyFirst: [
          'Ask whether quantities can change in the cart, and whether a quantity of zero removes the item.',
          'Ask whether prices can change while an item sits in the cart.',
          'Ask whether search runs on the server, and how fast results come back.',
        ],
        strongAnswer: [
          'Keep the cart as a map from product id to quantity, and update it with copies rather than changing an item in place.',
          'Derive line totals and the cart total from the catalog and the quantities during render, or in a memo, instead of storing totals that can drift.',
          'Show only the response to the latest search: abort the previous request with an AbortController, or compare a request token before setting state.',
          'For scale, virtualise the list, key rows by id, and keep row components pure so one quantity change re-renders one row.',
          "This task rests on a question bank's page, which lists it as an onsite task with no loop around it, so treat it as a likely shape rather than a reported round.",
        ],
        commonMiss: 'Keeping a total in state and missing one path that should update it, or showing the results of an older search that happened to resolve last.',
        resourceLabel: 'React shopping cart mini (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-shopping-cart',
      },
      {
        id: 'utility-css-system',
        title: 'A small utility CSS system, no framework',
        statement:
          'Question-bank item. Without a CSS framework, write a mobile-first utility system (a grid with gutters and nesting, breakpoints, spacing and text helpers), then use it for an accessible responsive page with a navbar and a form that validates asynchronously and shows its errors.',
        whatThisMeasures: 'Whether you design a small system before writing classes, write mobile-first, and keep accessibility when the page uses your helpers.',
        clarifyFirst: [
          'Ask which breakpoints and spacing scale to use, or whether you set them.',
          'Ask whether class names may include escaped characters, such as md:p-4, or should stay plain.',
          'Ask which browsers matter, since that decides between grid with gap and older flex tricks.',
        ],
        strongAnswer: [
          'Decide the naming and the scale first: a spacing scale in rem, named breakpoints, and one pattern for every helper.',
          'Build the grid with CSS grid or flex and a gap variable, and let a grid nest inside a cell without doubling its gutters.',
          'Write mobile-first: base styles with no media query, then min-width queries per breakpoint, generated from one list so they stay in step.',
          'Use it on a real page: a navbar that collapses to a button with aria-expanded, a form whose async check shows an error linked through aria-describedby, and focus that stays visible.',
          "This task rests on a question bank's page with no loop around it, so weigh it below the slider sequence.",
        ],
        commonMiss: 'Starting from desktop styles and overriding them downwards, or writing helpers the page never uses.',
        resourceLabel: 'Flexbox responsive navbar (free; the navbar part only)',
        resourcePath: '/css/coding/css-flexbox-navbar',
      },
      {
        id: 'client-server-state-strategy',
        title: 'A data strategy for a React app on several APIs',
        statement:
          'Question-bank item. Compare Redux with newer client-state and server-state tools, then plan the data layer of a React app that talks to several APIs: caching and invalidation, pagination, offline use, optimistic updates, retries and a step-by-step move off Redux.',
        whatThisMeasures: 'Whether you separate server state from client state and can turn that into rules for caching, failure and migration.',
        clarifyFirst: [
          'Ask how fresh each kind of data must be, and which screens share it.',
          'Ask whether offline use means reading only, or writing too.',
          'Ask how large the Redux store is today and who owns its slices.',
        ],
        strongAnswer: [
          'Split server state from client state first: fetched data goes to a cache with keys, staleness and refetching, and client state stays in components, context or a small store.',
          'Define invalidation per change: which keys a mutation touches, and whether to refetch them or update the cache directly.',
          'Page with cursors and cache pages by key; for offline use, persist the cache and queue mutations with ids, so a replay does not apply twice.',
          'Make optimistic updates reversible by keeping the previous value, retry idempotent requests with backoff, and retry the rest only with an idempotency key.',
          'Move off Redux one slice at a time, fetched data first, behind the same selectors, and delete each slice once its screens have moved.',
          "This rests on a question bank's page that lists it as onsite; a 2025 domain round asked about client-side data in the same spirit.",
        ],
        commonMiss: 'Putting every API response into one global store by hand, so invalidation turns into a list of manual dispatches.',
        resourceLabel: 'Offline email client frontend system design (free; normalised state, sync and optimistic sends)',
        resourcePath: '/system-design/offline-email-client',
      },
      {
        id: 'sse-event-ui-replay',
        title: 'Server-Sent Events without duplicates',
        statement:
          'Question-bank item. Build an event UI that loads over REST and then follows Server-Sent Events, with an AI chat whose requests run start to finish. Discuss stream framing, replaying missed events, dropping duplicates, cleanup, partial failures, and how you checked the parts an AI wrote.',
        whatThisMeasures: 'Whether you join a snapshot and a live stream without gaps or repeats, and can show how you checked code you did not write yourself.',
        clarifyFirst: [
          'Ask whether events carry ids, and whether the server honours Last-Event-ID on reconnect.',
          'Ask how the REST snapshot and the stream line up: a cursor, a timestamp or a version.',
          'Ask what the chat should do when a request fails halfway.',
        ],
        strongAnswer: [
          'Load the snapshot, note its last id or version, open the stream from there, and drop any event the snapshot already holds.',
          'Read frames the way the format defines them, data lines joined, an event name and an id, and keep a Set of seen ids so a replay after a reconnect adds nothing twice.',
          'Close the EventSource and abort chat requests on unmount, and do not reconnect after a terminal event.',
          'Show a chat answer as it streams, mark a partial failure clearly, and let the user retry that one turn.',
          'For the AI question, show your checks: a test for duplicates, a test for reconnecting, and the line you rewrote because the generated code got it wrong.',
          'A question bank lists this as an onsite task with no loop around it; the one first-hand account of a streaming task at DoorDash is the AI-assisted session.',
        ],
        commonMiss: 'Opening the stream before the snapshot has arrived and rendering both, so the first events appear twice.',
        resourceLabel: 'Chat UI with a streaming response (Premium; checks and a reference solution)',
        resourcePath: '/react/coding/react-chat-streaming-ui',
      },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day DoorDash frontend interview preparation plan',
    intro:
      'Seven days that follow the loop: the screen, code you are handed, the onsite extension, domain knowledge, system design, the AI-assisted session, and the hiring manager and values round.',
    days: [
      {
        day: 'Day 1',
        focus: 'The 45-minute screen: load images from an endpoint into a slider with loading, empty and error states, then lay product cards out in a responsive grid.',
        artifact: 'A slider and a grid that both run, with the minute each one first worked.',
        practice: [
          { label: 'Photo slider from an API, with comments and votes (part 1)', path: '/react/coding/react-endpoint-slider-comments-votes' },
          { label: 'React fetch and render a list with loading, error and empty states', path: '/react/coding/react-fetch-list-states' },
          { label: 'Grid: card gallery', path: '/css/coding/css-grid-card-gallery' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'Code you are handed: read a given helper before trusting it, check what it returns, then type an API boundary and format prices.',
        artifact: 'A list of the helper bugs you checked for, and a typed fetch with formatted prices.',
        practice: [
          { label: 'Fix a missing return in map and filter', path: '/javascript/debug/js-debug-missing-return-map-filter' },
          { label: 'Live task list over a mock API', path: '/react/coding/react-live-task-list' },
          { label: 'Camera dashboard: combined filters, empty state and a responsive grid', path: '/react/coding/react-dashboard-with-filters' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'The onsite extension: add comments, votes and a ranked list to your day-1 slider in 75 minutes, then autoplay if time remains.',
        artifact: 'The extended slider, and the state shape you chose, in three lines.',
        practice: [
          { label: 'Photo slider from an API, with comments and votes (parts 2 to 4)', path: '/react/coding/react-endpoint-slider-comments-votes' },
          { label: 'React shopping cart mini', path: '/react/coding/react-shopping-cart' },
          { label: 'Flexbox: responsive navbar', path: '/css/coding/css-flexbox-navbar' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'Domain knowledge: tell one project story that leads into client and server state, then answer JavaScript, testing and optimization questions aloud.',
        artifact: 'A five-minute project story and a one-page plan for the data layer.',
        practice: [
          { label: 'When does a React app need Redux?', path: '/react/trivia/react-state-management-redux' },
          { label: 'Offline email client frontend system design', path: '/system-design/offline-email-client' },
          { label: 'Async race conditions and stale UI updates', path: '/javascript/trivia/js-async-race-conditions' },
        ],
      },
      {
        day: 'Day 5',
        focus: 'System design: finish a half-drawn messaging diagram, then design a feed with a detail modal, arguing REST or GraphQL, a backend-for-frontend layer and caching.',
        artifact: 'Two diagrams, each with an alternative architecture beside it.',
        practice: [
          { label: 'Design a real-time messaging inbox', path: '/system-design/messaging-inbox-frontend' },
          { label: 'News feed and timeline frontend system design', path: '/system-design/news-feed-timeline' },
          { label: 'How GraphQL cache normalization works', path: '/javascript/trivia/js-graphql-client-cache-normalization' },
        ],
      },
      {
        day: 'Day 6',
        focus: 'The AI-assisted session: build the live tracking task milestone by milestone in your own IDE with your assistant, talking through and testing each change.',
        artifact: 'The milestones you finished, the prompts you used and the tests that checked them.',
        practice: [
          { label: 'Live delivery tracking over Server-Sent Events', path: '/react/coding/react-live-delivery-tracking-sse' },
          { label: 'Chat UI with a streaming response', path: '/react/coding/react-chat-streaming-ui' },
          { label: 'Server-Sent Events compared with WebSocket', path: '/javascript/trivia/sse-vs-websocket-real-time' },
          { label: "Judge an AI assistant's three changes", path: '/react/coding/react-ai-assistant-three-changes' },
        ],
      },
      {
        day: 'Day 7',
        focus: 'Hiring manager and values: map one story to each principle you are likely to meet, then say how and why you use AI day to day.',
        artifact: 'Drill answers for six questions and one sentence on your AI tooling.',
        practice: [{ label: 'STAR stories guide', path: '/guides/behavioral/stories' }],
      },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common DoorDash frontend interview preparation questions',
    items: [
      {
        question: 'What is the DoorDash frontend interview process?',
        answer:
          "A recruiter call, a screen of about an hour that fetches data and renders it, then an onsite: feature coding on the screen's UI, domain knowledge, system design, and a hiring manager and values round. Since 2026 DoorDash has also run an AI-assisted working session, without saying which roles get it.",
      },
      {
        question: 'What happens in the DoorDash frontend phone screen?',
        answer:
          "DoorDash's web guide gives five minutes of introductions, 45 minutes of live coding in a browser CodeSandbox, React by default, and ten minutes for your questions. The accounts describe an image slider fed by an endpoint or product cards from an API, and a 2026 full-stack loop ran the screen on a hosted coding platform.",
      },
      {
        question: "What is DoorDash's Code Craft round, and when can you use AI?",
        answer:
          "DoorDash calls it an AI-assisted working session; Code Craft is the name candidates use, and it does not appear on DoorDash's pages. In that session an AI assistant in your editor is required. Everywhere else, DoorDash's 2025 rules allow no AI in live interviews unless the interviewer invites it. The one account of the session comes from a full-stack loop.",
      },
      {
        question: 'What is the DoorDash debugging interview?',
        answer:
          'General engineering loops in 2025 describe a round in which you fix code until its failing tests pass, on a hosted coding platform. No frontend account mentions it.',
      },
      {
        question: 'What does the DoorDash frontend system design round ask?',
        answer:
          "A frontend product, with follow-ups that reach into the backend: a food feed with a detail modal (2025), and for a senior E5 role a messenger finished from a partial diagram (2025). DoorDash's 2021 post sets web design from L4 up and centres it on the contract between the client and the backend APIs.",
      },
      {
        question: 'Does DoorDash still give a frontend take-home?',
        answer:
          "Not in any account after 2021. From 2017 to 2021 candidates published a chat-app take-home built against a mock API, and DoorDash's 2021 post describes a later round in which you change your own take-home.",
      },
      {
        question: 'Which framework can you use in the DoorDash interview?',
        answer:
          "React is the default in DoorDash's screen guide, and you can ask for another framework at the start. A 2024 reply from someone who said they interview at DoorDash called React or Angular plus styling enough.",
      },
      {
        question: 'How does an E5 frontend loop at DoorDash differ from an E4 one?',
        answer:
          'DoorDash publishes no level guide. The accounts show the same screen across levels, from an E5–E6 candidate in 2022 to an E4 full-stack loop in 2026. The difference shows in design depth: a senior E5 round in 2025 started from a partial diagram and asked for backend choices, and a 2024 E5 loop held the project deep dive as a round of its own. A 2026 reply says the level is settled during the loop.',
      },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free practice for the DoorDash rounds',
    intro:
      "Free tasks for skills the DoorDash rounds lean on: a fetch-and-render list, live updates, async bugs, a streaming AI composer, a long feed, GraphQL caching, and a callback that loses its result. They are our tasks, not DoorDash's.",
    items: [
      {
        label: 'React fetch and render a list with loading, error and empty states',
        description: 'The core of the screen: request states before anything else.',
        path: '/react/coding/react-fetch-list-states',
      },
      {
        label: 'Server-Sent Events compared with WebSocket',
        description: 'When a one-way stream is enough, for the live-update work in the AI-assisted session.',
        path: '/javascript/trivia/sse-vs-websocket-real-time',
      },
      {
        label: 'Async race conditions and stale UI updates',
        description: 'Why an older response can overwrite a newer one, and the usual ways to stop it.',
        path: '/javascript/trivia/js-async-race-conditions',
      },
      {
        label: 'Design an AI chat composer and streaming turn',
        description: 'A frontend design around a streaming AI answer, close to the newer DoorDash tasks.',
        path: '/system-design/ai-chat-textarea-design',
      },
      {
        label: 'Infinite scroll system design',
        description: 'A long list that keeps loading, for a feed-shaped design round.',
        path: '/system-design/infinite-scroll-list',
      },
      {
        label: 'How GraphQL cache normalization works',
        description: 'What a GraphQL client caches and why new items miss your lists, for the API choice in design rounds.',
        path: '/javascript/trivia/js-graphql-client-cache-normalization',
      },
      {
        label: 'Fix a missing return in map and filter',
        description: 'A short debugging task about callbacks whose result never comes back.',
        path: '/javascript/debug/js-debug-missing-return-map-filter',
      },
    ],
  },
  methodNote: {
    kicker: 'Method',
    title: 'How we collected these questions',
    paragraphs: [
      "DoorDash's frontend loop is mostly described second-hand, so we read widely: posts candidates wrote before and after their rounds, reviews of older loops, tips left on a community page, write-ups and task lists in question banks, and DoorDash's own preparation pages and engineering posts. A row stands for one task, and a row that rests only on a question bank says so in its text and sits in a group of its own.",
      "Rows show the years of their accounts instead of where they came from. The question-bank rows, the entry-level row and the general-loop algorithm questions sit apart from the count, and the behavioural drill says which loops its questions come from. Everything is in our own words; no candidate's code, no starter and no DoorDash material is reproduced.",
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full DoorDash practice set',
    copy: 'Premium unlocks each locked DoorDash row, the eleven answer guides, and the slider from screen to onsite and the live delivery tracking task with checks and reference solutions.',
    buttonLabel: 'Unlock the full DoorDash practice set',
    src: 'company_preview_doordash',
  },
  about: [
    'DoorDash frontend interview preparation',
    'DoorDash frontend phone screen',
    'DoorDash AI-assisted working session',
    'DoorDash interview process for frontend engineers',
  ],
  indexAnchorLabel: 'DoorDash frontend interview questions',
};
