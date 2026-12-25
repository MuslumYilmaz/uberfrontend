import type { AuthoredCompanyPreview } from '../../shared/company-previews/authored-company-preview.model';

/**
 * ElevenLabs frontend interview guide. The reported questions live with the process table
 * (company-interview-processes.ts); the prompts here are the answer guides of ten of them. The sources are public,
 * candidate-sourced pages, mostly on Taro, Aced and PracHub, and the question bank candidates add to on Aced. Nothing
 * here is a leaked, confirmed or official ElevenLabs question, and the accounts cannot establish a fixed loop.
 */
const ELEVENLABS_BANK_URL = 'https://www.aced.io/guides/elevenlabs-software-engineer-interview/questions';
const ELEVENLABS_BANK_LABEL = 'Public report: ElevenLabs candidate-sourced question bank on a prep site, read November 2026';
const ELEVENLABS_EXPERIENCE_URL =
  'https://www.aced.io/experiences/eleven-labs-senior-frontend-engineer-interview-925c04';
const ELEVENLABS_EXPERIENCE_LABEL =
  'Public report: ElevenLabs senior full-stack (frontend-leaning) interview account on a prep site, 2026';
const ELEVENLABS_TARO_2024_URL =
  'https://www.jointaro.com/interviews/companies/elevenlabs/experiences/full-stack-engineer-united-states-august-1-2024-no-offer-positive-675ce47d/';
const ELEVENLABS_TARO_2024_LABEL = 'Public report: ElevenLabs full-stack engineer interview on Taro, 2024';
const ELEVENLABS_ACED_FE_2025_URL = 'https://www.aced.io/experiences/eleven-labs-frontend-engineer-interview-c79e72';
const ELEVENLABS_ACED_FE_2025_LABEL = 'Public report: ElevenLabs full-stack, frontend-leaning interview account on a prep site, 2025';
// The accounts the other answer guides are modelled on; each is a source of its question in the process data.
const ELEVENLABS_TARO_NY_2026 = {
  label: 'Public report: ElevenLabs senior software engineer interview on Taro, New York, 2026',
  url: 'https://www.jointaro.com/interviews/companies/elevenlabs/experiences/senior-software-engineer-new-york-new-york-january-24-2026-no-offer-neutral-ae62f4d3/',
};
const ELEVENLABS_ACED_SWE_2025 = {
  label: 'Public report: ElevenLabs software engineer interview account on a prep site, 2025',
  url: 'https://www.aced.io/experiences/eleven-labs-software-engineer-interview-8e1b37',
};
const ELEVENLABS_TARO_LONDON_2026 = {
  label: 'Public report: ElevenLabs software engineer interview on Taro, London, 2026',
  url: 'https://www.jointaro.com/interviews/companies/elevenlabs/experiences/software-engineer-london-england-march-9-2026-no-offer-neutral-9f916c8f/',
};

export const ELEVENLABS_PREVIEW_TITLE = 'ElevenLabs Frontend Interview Questions and Coding Assessment Guide';
export const ELEVENLABS_PREVIEW_H1 = 'ElevenLabs Frontend Interview Questions';
export const ELEVENLABS_PREVIEW_DESCRIPTION =
  'ElevenLabs frontend interview: the coding assessment (a timed test, sometimes on CoderPad, or a take-home), the live technical round and {#questions} reported questions.';
export const ELEVENLABS_PREVIEW_CANONICAL_PATH = '/companies/elevenlabs/preview';
export const ELEVENLABS_PREVIEW_TRUST_NOTE =
  'The questions are candidates\' public reports retold in our own wording, not leaked, confirmed or official ElevenLabs questions; the answer guides are ours. {reports} public reports show what some loops asked; anything your recruiter tells you comes first.';

export const ELEVENLABS_COMPANY_PREVIEW: AuthoredCompanyPreview = {
  slug: 'elevenlabs',
  label: 'ElevenLabs',
  title: ELEVENLABS_PREVIEW_TITLE,
  h1: ELEVENLABS_PREVIEW_H1,
  description: ELEVENLABS_PREVIEW_DESCRIPTION,
  canonicalPath: ELEVENLABS_PREVIEW_CANONICAL_PATH,
  trustNote: ELEVENLABS_PREVIEW_TRUST_NOTE,
  hero: {
    kicker: 'Public ElevenLabs prep guide',
    subtitle:
      'Accounts from 2024 to 2026 describe a timed coding assessment that often comes before the recruiter call, an hour-long round with an engineer, a product or design round and a final conversation with the CTO or a founder. Below: how each round runs, and the {questions} questions candidates reported. The first question is open to every reader with its answer guide; most of the others, and their answer guides, come with Premium.',
    caveat:
      'Most accounts come from Taro and a prep site and describe full-stack or general software engineering loops; none is for a purely frontend title, and the assessment\'s shape varies from loop to loop.',
    chips: ['{#questions} reported questions', '{#reports} public reports, 2024–2026', 'Full practice set requires Premium'],
  },
  studyPriorities: {
    kicker: 'Study priorities',
    title: 'Study in the order the loop runs: the assessment, the live round, then product',
    paragraphs: [
      'Start with the assessment, the first technical step in most accounts. In 2026 it came before the recruiter call in four accounts: four React, JavaScript and algorithm tasks in an hour and a half with the last the hardest, two front-end and two LeetCode questions, basic React and JavaScript algorithm questions, or a 90-minute test. Drill small React components until their loading, empty and error states come without thought, and medium LeetCode problems until one takes you about twenty minutes; the rehearsal below sets the clock.',
      'Then the live round. Three accounts from 2024, 2025 and 2026 describe a React component that talks to a voice service; in two of them the service was known only from its types and the code was never run, so the round rewards reading an interface and reasoning aloud more than typing. Other candidates built a transcript highlight into an audio player or fixed a practical problem with the interviewer. Practise saying what each method of an unfamiliar interface must do before you call it, then work the transcript and debugging tasks linked under those questions.',
      'Last, the practical coding task and the product round. A 2025 software engineering loop asked how a re-recorded line sends its file back to review, then had the same workflow redesigned as an interface. Practise a status that rolls up from line to file, and one product decomposition, from feature list to roadmap, talked through without code.',
    ],
  },
  sourceBoundary: {
    kicker: 'Source boundary · checked November 2026',
    title: 'What the accounts settle, what they leave open, and what to ask',
    paragraphs: [
      'Every account used here is a candidate\'s own report of a loop from 2024 to 2026, most of them published on Taro or on two prep sites (one of the two marks its account as curated and edited), and ElevenLabs candidates fill the question bank of a prep site. Most loops were full-stack or general software engineering; no account is for a purely frontend title. One question comes from no account: a candidate published a frontend take-home in August 2026 without its brief, so its row tells what they built, not what was asked. Together the sources show which rounds and questions some loops had, but rarely how a question was worded, which format runs this year or how a particular team interviews.',
      'Ask the recruiter which assessment you will get, what the live round is built on and whether AI tools are allowed; a 2025 Python round banned LLMs. The careers site lists the teams and roles, which helps with product context; its FAQ names only the usual steps (a pre-screen, virtual interviews, a hiring-manager conversation and a final round with a founder or Bar Raiser) and leaves the details to your recruiting partner.',
    ],
  },
  roundSpotlights: [
    {
      id: 'coding-assessment',
      kicker: 'Round decoder',
      title: 'ElevenLabs coding assessment and live technical round: how each one runs',
      lede: [
        'In most accounts the first technical step is a timed coding assessment, followed by a live technical round with an engineer. In several 2026 accounts the assessment came first, before the recruiter call: about 90 minutes, mixing React or JavaScript tasks with LeetCode-style problems. Earlier loops set an asynchronous task of no stated length, a take-home or a Python algorithm round.',
        'The live round is about an hour with an engineer, often in React on a small app or component. A product or design round follows in most loops, and the final conversation is usually with the CTO, a co-founder or the head of the organisation; the careers FAQ names a founder or Bar Raiser.',
      ],
      facts: [
        { label: 'Position in the loop', value: 'The first technical step in most accounts; in several 2026 accounts the assessment arrived before the recruiter call.' },
        { label: 'Assessment', value: 'About 90 minutes in three accounts from 2025 and 2026: the two from 2026 mixed React or JavaScript tasks with LeetCode-style problems, and the 2025 one set two LeetCode problems on CoderPad. Other loops used an asynchronous task (2024), a take-home (2025) or a Python algorithm round (2025), and a candidate published a frontend take-home in August 2026.' },
        { label: 'Live technical round', value: 'About an hour with an engineer, often in React on a small app or component; in a 2024 loop the constraints changed during the task.' },
        { label: 'What follows', value: 'A product discussion, a product decomposition or a system design interview in most loops, then usually a call with the CTO, a co-founder or the head of the organisation. A 2025 account had no system design round.' },
        { label: 'Stack', value: 'React is the safe default: most full-stack accounts set React tasks in the assessment, the live round or both, and a 2025 account calls its exercises TypeScript and React problem-solving.' },
      ],
      // Question 3 links no practice task of its own, so this free starter gives nothing of its lock away.
      practiceLink: { label: 'Rehearse the assessment with the free React autocomplete starter', path: '/react/coding/react-autocomplete-search-starter' },
      processLink: { label: 'See the coding assessment row in the reported process', fragment: 'elevenlabs-interview-process-1-stage-coding-assessment' },
    },
  ],
  roleLenses: {
    kicker: 'Role lenses',
    title: 'Full-stack, software engineering or forward deployed: what each group was asked',
    intro:
      'Many accounts are from full-stack engineers; software engineers and a forward deployed candidate reported rounds of their own. Start with the group your title falls in.',
    items: [
      {
        title: 'Full-stack and frontend-leaning engineers',
        description:
          'Loops from 2024 to 2026: the timed assessment, often before the recruiter call; a live round, which was a React component wired to a voice service (two senior software engineers had that round too), a transcript highlight in a React audio player or a practical problem fixed with the interviewer; a product round or a system design interview; and a final call with the CTO, a co-founder or the head of the organisation.',
        practiceFocus:
          'Small React components against a clock, reasoning from an interface\'s types without running the code, media timing, and one product decomposition.',
      },
      {
        title: 'Software engineers',
        description:
          'Algorithm-heavier loops: Python coding that a 2026 London candidate said needed both strong algorithms and sophisticated Python, and a system design on voice chat for product search in a shop.',
        practiceFocus:
          'Medium LeetCode problems under a clock, and a voice search design that names its latency and failure states.',
      },
      {
        title: 'Forward deployed engineers',
        description:
          'A 2025 forward deployed candidate had a recruiter screen, a timed coding assessment, live coding in a Google Doc, a customer-style case study and a CTO or founder interview.',
        practiceFocus: 'Product judgment out loud: who the customer is, what changes for them, and what you would build first.',
      },
    ],
  },
  prompts: {
    kicker: 'Representative practice prompts',
    title: 'Answer guides for the reported ElevenLabs questions',
    intro:
      'Under each question: the accounts behind it, what to ask before you start, the points an interviewer listens for, and the mistake that sinks it most often.',
    itemListName: 'ElevenLabs answer guides',
    items: [
      {
        id: 'audio-transcript-sync',
        title: 'Synchronise audio playback with transcript highlighting',
        statement:
          'In a 2025 frontend-leaning loop the highlight logic was missing from a small React audio player, and the candidate built it with a timer. Given an audio element and a transcript with start and end times per word or segment, highlight the segment being spoken as playback runs, and keep it correct through play, pause, seek and speed changes.',
        whatThisMeasures:
          'Choosing a time source and update loop, mapping a timestamp to a segment efficiently, rendering only what changed, and reasoning about drift and edge timings.',
        clarifyFirst: [
          'Confirm the granularity (word or sentence), whether timings can overlap or have gaps, and how to treat the moment between segments.',
          'Confirm the update budget: is an update per animation frame acceptable, and must the highlight survive seeking backwards?',
        ],
        strongAnswer: [
          'Drive updates from a requestAnimationFrame loop that reads the current time, not only from the coarse timeupdate event.',
          'Map time to a segment with a binary search over sorted start times, and cache the last index to make the common forward step cheap.',
          'Update only the active segment so a long transcript does not re-render on every frame.',
          'Handle pause, seek, playback-rate changes and the end of playback explicitly, and keep the highlighted element in view without hijacking the reader\'s scroll.',
        ],
        commonMiss:
          'Relying on the timeupdate event alone, which browsers may fire as rarely as four times a second, so the highlight lags and skips short words.',
        resourceLabel: 'Practice high-frequency UI updates (Premium)',
        resourcePath: '/system-design/live-chart-high-frequency-updates',
        reportedRound: { label: ELEVENLABS_ACED_FE_2025_LABEL, url: ELEVENLABS_ACED_FE_2025_URL },
      },
      {
        id: 'dubbing-review-interface',
        title: 'Design a review and collaboration interface for a voice-dubbing project',
        statement:
          'An editor manages a dubbing project in a spreadsheet today. Design the interface that replaces it: review progress across languages and lines, collect and resolve feedback, and work with the voice actors who record the lines. A 2025 loop then asked for it to feel more like a video player than a document.',
        whatThisMeasures:
          'Product decomposition, state ownership across roles, review and approval workflows, optimistic edits with conflict handling, and what to show when a job is still processing.',
        clarifyFirst: [
          'Confirm the unit of work (a line, a segment, a whole language track) and who may approve, reject or re-record it.',
          'Confirm whether generation and review happen in the same screen and what the latency of a regenerated line is.',
        ],
        strongAnswer: [
          'Make review media-first: the dub plays beside the original and the transcript, and a reviewer pauses, comments at a timestamp and asks for a re-record in context. A 2025 candidate who started too document-centric had to pivot to exactly that.',
          'Model the project as entities with explicit status per line and per language, owned by one store, with comments attached to a line version rather than to free text.',
          'Separate the review queue from the editing surface so an editor can work through feedback in order.',
          'Make every long-running action visible: queued, processing, ready, failed, with a retry that does not duplicate work.',
          'Handle concurrent edits with versions and a clear conflict message instead of silent overwrites.',
        ],
        commonMiss:
          'Designing the happy path only, with no story for a failed regeneration, a stale comment or two people editing the same line.',
        resourceLabel: 'Work through the AI-assisted review flow case (Premium)',
        resourcePath: '/system-design/ai-ux-considerations',
        reportedRound: { label: ELEVENLABS_BANK_LABEL, url: ELEVENLABS_BANK_URL },
      },
      {
        id: 'fix-a-practical-react-problem',
        title: 'Fix a practical problem live with the interviewer',
        statement:
          'A 2026 senior full-stack account, frontend-leaning, says only that the live round was coding with the interviewer to fix a practical problem; it names neither the framework nor the bug. Practise on a small app you have not seen, in React or plain JavaScript, with a real bug, such as a result that lags behind the input, an effect that runs with stale values or a request whose late response overwrites a newer one: reproduce it, explain the cause and fix it while talking.',
        whatThisMeasures:
          'Reading unfamiliar component code, reproducing before editing, reasoning about effects, closures and request ordering, and communicating a root cause under time.',
        clarifyFirst: [
          'Ask how the bug was observed and whether you may change the component contract or only its internals.',
          'Ask whether a test exists that should go green, and how the interviewer wants decisions narrated.',
        ],
        strongAnswer: [
          'Make the bug happen first, then say which value on screen is wrong and which state produced it, before editing anything.',
          'Check the usual suspects: an effect or timer holding an old value, two requests racing so the slower answer wins, or a value kept in state that should be computed from the current props.',
          'Fix the cause with the smallest change, keep behaviour and test ids intact, and say what each edit does.',
          'Add the guard that prevents the regression, such as a latest-request check or a cleanup in the effect.',
          'Say each finding in three sentences, symptom, cause and fix: "The list shows results for ca while the box says cat. The request for ca answered last and overwrote the newer one. I will tag each request and drop any answer that is not the latest."',
        ],
        commonMiss:
          'Patching the symptom, for example forcing a re-render or adding a delay, while the race or stale closure stays in place.',
        resourceLabel: 'Fix four support-reported bugs in an unfamiliar five-file repo; it comes with tests and a reference solution (Premium)',
        resourcePath: '/javascript/debug/js-debug-bug-squash-invoices',
        reportedRound: { label: ELEVENLABS_EXPERIENCE_LABEL, url: ELEVENLABS_EXPERIENCE_URL },
      },
      {
        id: 'timed-assessment-react-and-algorithms',
        title: 'Clear a 90-minute technical assessment, often set before the first call',
        statement:
          'Four 2026 accounts put an assessment before the recruiter call: four React, JavaScript and algorithm tasks in an hour and a half, the last the hardest; two front-end and two LeetCode questions; basic React and JavaScript algorithm questions; and a 90-minute test. A 2024 loop sent one asynchronous LeetCode question with a React knowledge check. Practise that mix against a 90-minute clock: allocate the time, ship working code and move on.',
        whatThisMeasures:
          'Time allocation under a clock, clean React fundamentals without a library or AI to lean on, and the ability to produce correct, tested code for mid-level algorithm problems.',
        clarifyFirst: [
          'Read every question first and decide the order by expected value, not by position.',
          'Check the environment: which React version, whether tests run locally and how answers are submitted.',
        ],
        strongAnswer: [
          'Give each question a time box and leave a working partial solution rather than an unfinished perfect one.',
          'Rehearse one full set before the real one: the free React task that loads a list with loading, empty and error states, the filterable user list, then Valid Anagram (a map count) and Maze Traversal (a search through a grid). Give them 20, 20, 20 and 25 minutes, the hardest last, and keep five to run everything.',
          'When the tasks grow harder towards the end, as in the October 2026 account, give the last one the largest box and do not let the first eat into it.',
          'For React tasks, keep state minimal and derived values computed, and handle loading, empty and error states explicitly.',
          'For algorithm problems, state the complexity, write the edge cases first and keep the code readable.',
        ],
        commonMiss:
          'Spending half the clock polishing the first React task and leaving an algorithm problem untouched.',
        resourceLabel: 'Build the React autocomplete against a clock; it comes with tests and a reference solution (free)',
        resourcePath: '/react/coding/react-autocomplete-search-starter',
        reportedRound: { label: ELEVENLABS_EXPERIENCE_LABEL, url: ELEVENLABS_EXPERIENCE_URL },
      },
      {
        id: 'coderpad-react-bug',
        title: 'Fix a React bug in the CoderPad round, beside three other tasks',
        statement:
          'A 2024 full-stack account lists "Fix React bug" as the first task of its CoderPad round, beside finishing a React component and two LeetCode problems, and does not describe the bug. Practise fixing a small, unfamiliar React app on your own: find the wrong behaviour, name its cause and fix it without breaking the rest.',
        whatThisMeasures:
          'Reading a small React app quickly, telling a rendering bug from a state or effect bug, and fixing the cause in minutes while three other tasks wait.',
        clarifyFirst: [
          'Read the task text and any tests before the code: they define what fixed means, and a failing test is the fastest way to reproduce the bug.',
          'Run the app once and write down the exact wrong behaviour, such as a list that does not update or a value one step behind, before you open the components.',
        ],
        strongAnswer: [
          'Check the causes a small React task usually hides: state changed in place so React sees the same reference, an effect with a missing dependency, a timer or handler holding a stale value, a handler called during render (`onClick={save()}`), and props copied into state that never update.',
          'Know each fix on sight: `items.push(item); setItems(items)` becomes `setItems([...items, item])`; an effect that reads `query` lists it in its dependencies; `onClick={save()}` becomes `onClick={save}`; and a `useState(props.value)` that must follow the prop becomes the prop itself, or a `key` that resets the component.',
          'Fix the cause with the smallest change and keep names, props and test ids as they are, so a grader that checks behaviour still finds them.',
          'If you work alone in the pad, leave one comment at the fix that names the cause, since nobody heard you find it.',
          'Box it at about fifteen minutes: the same round held a component to finish and two LeetCode problems, so move on and come back rather than sink the clock into one bug.',
        ],
        commonMiss:
          'Rewriting the component instead of finding the wrong line, which spends the time the LeetCode problems needed and can break behaviour the tests expect.',
        resourceLabel: 'Fix four reported bugs in a React search page; it comes with tests and a reference solution (Premium)',
        resourcePath: '/react/coding/react-debug-api-misuse',
        reportedRound: { label: ELEVENLABS_TARO_2024_LABEL, url: ELEVENLABS_TARO_2024_URL },
      },
      {
        id: 'finish-a-partly-written-component',
        title: 'Finish a partly written React component in the CoderPad round',
        statement:
          'A 2024 full-stack account lists "Finish React component implementation" as the second task of its CoderPad round, after fixing a React bug and before Valid Sudoku and one more LeetCode problem, and does not describe the component. Practise finishing a component someone else started: keep its structure, fill in what is missing and make it behave in every state.',
        whatThisMeasures:
          'Reading a half-built component quickly, working inside its existing props, state and markup instead of replacing them, and finishing the states a real screen needs while three other tasks wait.',
        clarifyFirst: [
          'Read the task text, the existing code and any tests before typing: the TODOs, the props the component receives and the markup already in place tell you what finished means.',
          'Check what the pad gives you: which React version, whether TypeScript is on, whether tests or a preview run, and whether you may add a file or a library.',
        ],
        strongAnswer: [
          'Run it first and list what is missing: a handler that does nothing, a state that is never set, a list that is never rendered, a request with no loading or error branch.',
          'Finish inside the existing shape: keep the component\'s name, props, class names and test ids, and add state only where nothing existing can be derived from.',
          'Cover every state a user can reach: loading, empty, an error with a way to retry and the success view, with the submit button disabled while a request runs.',
          'Keep inputs controlled, validate on submit, and show each error next to the field it belongs to.',
          'Box it at about twenty minutes: the same round held a bug fix and two LeetCode problems, so leave a working component and a note on what you would add rather than a perfect one that is half done.',
        ],
        commonMiss:
          'Deleting the starter and writing the component from scratch, which spends the clock and can break the names and test ids a grader checks.',
        resourceLabel: 'Finish a contact form from its starter: validation, a POST and its loading and error states; it comes with tests and a reference solution (Premium)',
        resourcePath: '/react/coding/react-contact-form-starter',
        reportedRound: { label: ELEVENLABS_TARO_2024_LABEL, url: ELEVENLABS_TARO_2024_URL },
      },
      {
        id: 'voice-service-from-types',
        title: 'Wire a React component to a voice service you only know from its types',
        statement:
          'Three accounts describe this live round. In 2026 a senior candidate had an hour\'s call with a senior engineer, most of it on the skeleton of a React component that renders a child they were told to assume works, plus a fake ElevenLabs service exposing a couple of methods through fake types; the task was to set the service up so the child works from the props it already has, without running any code. A 2024 account describes a text-to-speech component built the same way from type declarations, and a 2025 one a small React app calling a voice SDK.',
        whatThisMeasures:
          'Reading an unfamiliar interface and inferring its behaviour, deciding where a call belongs, modelling request state and reasoning aloud when nothing can run; the 2026 candidate found it closer to a logic puzzle than a build.',
        clarifyFirst: [
          'Read every type before writing: what each method takes and returns (a value, a promise, a stream or callbacks), what an error looks like, and which props the child expects.',
          'Ask what the types cannot tell you: can two calls overlap, does a call need cancelling, and what should the child show while it waits? The 2026 candidate describes the round as a lot of pseudocoding and asking the interviewer for more information.',
        ],
        strongAnswer: [
          'Work backwards from the child\'s props: if it takes a status, an audio URL and an error, keep exactly those in the parent and derive nothing twice.',
          'Put the call where its trigger is: in an event handler when a user action such as "speak this text" starts it, in an effect only when a change of props should.',
          'Model the request as idle, loading, ready and failed, set in one place, so the child never sees loading and an error at once.',
          'Guard against stale results: tag each call with an id or an AbortController, drop a result that is not the latest, and cancel on unmount.',
          'Trace one run aloud from the trigger to the rendered child, then the failure path; with nothing to execute, the trace is your proof.',
        ],
        commonMiss:
          'Typing in silence and guessing what a method returns; when the code never runs, the interviewer can only judge the reasoning you say out loud.',
        resourceLabel: 'Wire a speech panel to a speech service known from its types; it comes with tests and a reference solution (Premium)',
        resourcePath: '/react/coding/react-voice-service-wiring',
        reportedRound: ELEVENLABS_TARO_NY_2026,
      },
      {
        id: 'transcription-studio-roadmap',
        title: 'Turn a transcription studio for dubbing teams into a ranked roadmap, out loud',
        statement:
          'The final round of a 2025 frontend-leaning loop, which ElevenLabs called a decomposition interview: an hour, mostly verbal, on feature ideas for an audio transcription studio that dubbing teams use, how to rank them and how to turn them into a roadmap. The interviewers gave short prompts and asked about the task list view, the transcription view, authentication and roles; the candidate had expected technical decomposition and found the round much more about product.',
        whatThisMeasures:
          'Product judgment from an engineer: who uses the studio, which problems come first and how to sequence work so every release is usable, said clearly with little reaction from the other side.',
        clarifyFirst: [
          'Ask who uses the studio (transcribers, translators, reviewers, a project lead) and what slows them down today; if the answer stays short, state your assumption and carry on.',
          'Ask whether they want product thinking, technical thinking or both. The 2025 candidate never got a clear signal, so say your plan at the start and offer to go deeper on either.',
        ],
        strongAnswer: [
          'Frame the studio around its work: a project holds files, a file holds timed segments with a speaker and a status, and people are assigned segments to transcribe, translate or review.',
          'Group ideas under the views the interviewers named: the task list (what is mine, what is blocked, what is due), the transcription view (waveform, segment editing, playback that follows the text, keyboard shortcuts) and authentication with roles (who may edit, approve or export).',
          'Rank them by value to the user against effort, with one sentence of reasoning each, and name what you are leaving out.',
          'Turn the ranking into releases: first a usable loop for one team, then review and collaboration, then bulk actions and automation, each with the measure that would show it worked.',
          'Expect quiet interviewers: talk in short sections and say where you are going next instead of waiting for a reaction. The 2025 candidate would stop after a couple of minutes and sense they wanted more.',
        ],
        commonMiss: 'Waiting for the interviewers to steer, or listing features with no ranking and no first release.',
        resourceLabel: 'Turn an open prompt into users, scope and constraints with a requirements checklist (free)',
        resourcePath: '/guides/system-design-blueprint/radio-requirements',
        reportedRound: { label: ELEVENLABS_ACED_FE_2025_LABEL, url: ELEVENLABS_ACED_FE_2025_URL },
      },
      {
        id: 're-review-status-roll-up',
        title: 'Mark re-recorded dubbing lines for review and roll the status up to the file',
        statement:
          'A 2025 software engineering loop had a practical coding round on replacing a dubbing workflow\'s spreadsheet with functions: each row was a line that editors could approve or send back for changes, a line a voice actor re-recorded had to come back up for review, and the status had to propagate upward. The candidate wrote it in Python with dictionaries. The question bank lists the same workflow, with edits, reviews, approvals and re-reviews to track.',
        whatThisMeasures:
          'Modelling a small domain cleanly, keeping a derived status right after every change, and choosing between recomputing it and maintaining counts.',
        clarifyFirst: [
          'Ask for the statuses and their transitions: can an approved line go straight back to needing review, and does an editor\'s text edit count like a re-recording?',
          'Ask how far upward goes: from line to file only, or on to the language track and the project, and what a file shows while its lines disagree.',
        ],
        strongAnswer: [
          'Keep lines in a map by id, each with its file, its status and a version that every edit or re-recording raises.',
          'Make an approval name the version it approved, so a line re-recorded afterwards drops back to needing review instead of staying approved.',
          'Derive a file\'s status from its lines (approved only when every line is, needing review when any line does), and say whether you compute it on read or keep per-status counts on the file and adjust them on each change.',
          'Update the counts on every transition, including a line deleted or moved to another file, and test each transition once.',
          'Record who changed what and when; in a review workflow that history is usually the next question.',
        ],
        commonMiss:
          'Setting a file\'s status by hand and missing one transition, so a file reads approved while one of its lines still waits for review.',
        resourceLabel: 'Track takes through review and roll their statuses up to files; it comes with tests and a reference solution (Premium)',
        resourcePath: '/javascript/coding/js-dubbing-review-status',
        reportedRound: ELEVENLABS_ACED_SWE_2025,
      },
      {
        id: 'voice-shopping-search-design',
        title: 'Design voice chat that helps shoppers find products',
        statement:
          'Two 2026 accounts. A London software engineer had system design on voice chat for retail product search and said they overcomplicated it while the interviewers wanted something simple. A November onsite\'s open product decomposition round asked for a voice chat system on a retailer\'s website; the candidate kept asking what it should look like, and the rejection named gaps in AI fluency and product design.',
        whatThisMeasures:
          'Product decomposition with a model in the loop: choosing the simplest loop that works, saying where the model sits and what it may not do, and designing the states a voice interface needs.',
        clarifyFirst: [
          'Ask a few framing questions, then state your own assumptions once the interviewer hands the question back: web or app, voice alone or voice with a screen, and how far the assistant goes (finding products, comparing them, adding to the basket).',
          'Ask what the catalogue can be searched by (attributes, stock, prices) and how soon an answer must start.',
        ],
        strongAnswer: [
          'Say the simple loop first: the shopper holds a button and speaks, the speech becomes text, a model turns it into a search with fields such as category, size, colour and price, the catalogue answers, and the assistant reads a short summary while the results appear on screen.',
          'Name the model\'s limits: it fills the search fields and words the answer from real results, never invents a product, price or stock level, and asks before anything that changes the basket.',
          'Design the states: listening with a live transcript, thinking, speaking, results, and the failures (a blocked microphone, nothing heard, nothing found, a dropped connection), each with a way to type instead.',
          'Keep the conversation: a follow-up such as "cheaper" or "in blue" edits the current filters instead of starting over, and the shopper can talk over the voice to stop it.',
          'Only then scale it: stream speech both ways to cut waiting, cache common searches, and measure how often a spoken search ends in a product view.',
        ],
        commonMiss:
          'Designing a large system before a simple working loop, or waiting for the interviewer to define the product; one candidate said they overcomplicated it, the other kept asking what it should look like.',
        resourceLabel: 'Design an AI voice shopping assistant: phases, a model that only fills search fields, and a typed path (Premium)',
        resourcePath: '/system-design/ai-voice-shopping-assistant',
        reportedRound: ELEVENLABS_TARO_LONDON_2026,
      },
    ],
  },
  walkthrough: {
    kicker: 'Mini walkthrough',
    title: 'Rehearse the timed assessment on one clock',
    intro:
      'Accounts from 2026 describe the assessment as a mix of React, JavaScript and LeetCode-style tasks against a clock. Sit that shape once at home before the real one arrives.',
    steps: [
      { title: 'Pick four tasks you have not seen', description: 'Two React tasks and two algorithm problems, the second harder than the first; the set in question 3\'s answer guide fits if you have not seen it. Unseen tasks make the clock measure reading as well as writing.' },
      { title: 'Read all four first', description: 'Spend the first five minutes on the four statements and choose the order: open with the task you are surest to finish, and save the hardest for when the others pass.' },
      { title: 'Box the time', description: 'Give each task about twenty minutes and keep the last five for one more run of everything. When a box runs out, leave the task in a state that runs and switch.' },
      { title: 'Work without help', description: 'Rehearse with no AI tools unless the recruiter allows them; a 2025 Python round banned LLMs, so ask before you rely on one.' },
      { title: 'Find the stall', description: 'Write down how long each task ran and where you stopped making progress. That point, not the whole set, is what to drill before the real assessment.' },
    ],
  },
  prepPlan: {
    kicker: 'Actionable preparation',
    title: 'A 7-day ElevenLabs frontend interview preparation plan',
    intro: 'Seven days built around what the ElevenLabs accounts describe: media timing, shared review screens, live debugging and a timed assessment.',
    days: [
      { day: 'Day 1', focus: 'Media timing: requestAnimationFrame loops, currentTime, binary search over timestamps, rendering only the active segment.', artifact: 'A transcript highlighter that survives seek and rate changes.' },
      { day: 'Day 2', focus: 'Shared review screens: work several people change, and what each screen shows while it changes.', artifact: 'A one-page state and recovery diagram for a screen several people review at once.' },
      { day: 'Day 3', focus: 'Debugging live: reproduce first, name the root cause, then fix it; narrate every step.', artifact: 'The async-race fix with a written root cause.' },
      { day: 'Day 4', focus: 'Timed drills: React tasks and LeetCode-style problems in ninety minutes, the mix two 2026 accounts describe.', artifact: 'Submissions with a time log.' },
      { day: 'Day 5', focus: 'Streaming playback: request identity, AbortController, media element control, status states.', artifact: 'A streaming player that ignores chunks from a cancelled request.' },
      { day: 'Day 6', focus: 'Product thinking: decompose one creator workflow into UI, API and jobs; name the failure states.', artifact: 'A written decomposition with open questions for the interviewer.' },
      { day: 'Day 7', focus: 'Mock loop: one timed assessment, one live fix, one design walkthrough, each narrated.', artifact: 'Your questions for the recruiter: which assessment you get, whether AI tools are allowed and how long the live round runs.' },
    ],
  },
  faqs: {
    kicker: 'Preparation FAQ',
    title: 'Common ElevenLabs frontend interview preparation questions',
    items: [
      { question: 'Are these the real ElevenLabs questions?', answer: 'Candidates reported each of them on a public page; the wording here is ours. None is an official or confirmed ElevenLabs question, and none came from a leak. FrontendAtlas wrote the answer guides, the practice tasks and their tests.' },
      { question: 'What is the ElevenLabs coding assessment?', answer: 'A timed test that is usually the first technical step, in several 2026 accounts before the recruiter call: about 90 minutes in three accounts from 2025 and 2026, with React or JavaScript tasks beside LeetCode-style problems in the two from 2026. CoderPad is the only assessment tool the accounts name. Other loops used an asynchronous task, a take-home or a Python algorithm round, and the newest take-home, published by a candidate in August 2026, was a page to build from a design. The accounts give few of the prompts, so confirm the format with the recruiter.' },
      { question: 'Do I need audio engineering knowledge?', answer: 'The reported audio and voice tasks are about interface behaviour, such as keeping a transcript in step with playback, not signal processing. Comfort with media elements, timing and streaming matters more.' },
      { question: 'Is the loop React-specific?', answer: 'Mostly: most full-stack accounts set React tasks in the assessment or the live round, and a 2025 account calls its exercises TypeScript and React problem-solving. One 2025 loop added a Python algorithm round. If React is not your daily framework, practise the reported tasks in React before the loop.' },
    ],
  },
  resourceLinks: {
    kicker: 'Free public practice',
    title: 'Free tasks for skills near the ElevenLabs rounds',
    intro:
      'Free tasks for skills near the ElevenLabs rounds: reading a stream, polling a long-running job, fixing a race or a stale closure, a timed React task and handling streamed AI output. None of them is a reported question or a locked question\'s practice task.',
    items: [
      { label: 'Stream to text', description: 'Read a ReadableStream chunk by chunk.', path: '/javascript/coding/js-stream-to-text' },
      { label: 'Poll until a job finishes', description: 'Timeouts and abort for long-running generation jobs.', path: '/javascript/coding/js-poll-until' },
      { label: 'Fix the async race in fetchWithCache', description: 'A late response overwrites a newer one.', path: '/javascript/debug/js-debug-async-race' },
      { label: 'Fix the stale closure in delayed autosave', description: 'An effect or timer captures an old value.', path: '/javascript/debug/js-debug-stale-closure-autosave' },
      { label: 'React autocomplete starter', description: 'A timed React task with keyboard semantics.', path: '/react/coding/react-autocomplete-search-starter' },
      { label: 'Streaming data from an AI model', description: 'Concept answer on handling streamed responses.', path: '/javascript/trivia/ai-streaming-data-handling' },
      { label: 'AI chat composer and streaming turn', description: 'A design case on stopping a streamed reply and ignoring its late events.', path: '/system-design/ai-chat-textarea-design' },
    ],
  },
  sources: {
    kicker: 'Public interview reports and official context',
    title: 'Sources and evidence limits',
    intro: 'Each link below is a source this guide draws on; its note says what that source shows and where it stops.',
    items: [
      { label: ELEVENLABS_BANK_LABEL, url: ELEVENLABS_BANK_URL, note: 'A question bank ElevenLabs candidates add to. It shows which exercises candidates list, with role labels and interview counts that candidates supply; it cannot establish wording or how often each is really asked.', kind: 'report' },
      { label: ELEVENLABS_EXPERIENCE_LABEL, url: ELEVENLABS_EXPERIENCE_URL, note: 'One self-reported senior account, marked in progress and not verified by the site: a 90-minute technical assessment, then a recruiter screen, then a live round with the interviewer. One loop, still running when it was written.', kind: 'report' },
      { label: ELEVENLABS_ACED_FE_2025_LABEL, url: ELEVENLABS_ACED_FE_2025_URL, note: 'One self-reported account, rejected: a recruiter screen, a LeetCode-style Python round in which the candidate was told not to use LLMs, a practical front-end debugging round in a small React app and a product-focused decomposition interview, with no system design.', kind: 'report' },
      { label: ELEVENLABS_TARO_2024_LABEL, url: ELEVENLABS_TARO_2024_URL, note: 'A technical recruiter call, a CoderPad round with React and LeetCode problems, a live React task with an engineer and a final interview the candidate did not reach. Taro dates are approximate.', kind: 'report' },
      { label: 'Public report: ElevenLabs full-stack engineer offer on Taro, 2024', url: 'https://www.jointaro.com/interviews/companies/elevenlabs/experiences/full-stack-engineer-poland-august-1-2024-accepted-offer-positive-766f1de3/', note: 'An async LeetCode easy or medium question with a React knowledge check, a coding interview with changing constraints and a system design interview. Taro dates are approximate.', kind: 'report' },
      { label: 'Public report: ElevenLabs full-stack engineer offer on Taro, 2025', url: 'https://www.jointaro.com/interviews/companies/elevenlabs/experiences/full-stack-engineer-united-kingdom-may-1-2025-accepted-offer-positive-8ac03948/', note: 'A take-home technical exercise, a technical interview, a product interview and a call with the CTO, over about a month; the candidate calls the exercises fairly typical TypeScript and React problem-solving. Taro dates are approximate.', kind: 'report' },
      { label: 'ElevenLabs careers', url: 'https://elevenlabs.io/careers', note: 'ElevenLabs\' own roles and teams, and an FAQ naming the steps most processes include: a pre-screen, virtual interviews, a hiring-manager conversation and a final round with a founder or Bar Raiser.', kind: 'official' },
    ],
  },
  cta: {
    kicker: 'Full company practice',
    title: 'Continue with the full ElevenLabs practice set',
    copy:
      'Premium unlocks every reported question with its answer guide and practice task, and the broader company-tagged set.',
    buttonLabel: 'Unlock the full ElevenLabs practice set',
    src: 'company_preview_elevenlabs',
  },
  about: [
    'ElevenLabs frontend interview preparation',
    'Audio playback and transcript synchronisation',
    'Voice-dubbing review interface design',
    'Streaming audio and text user interfaces',
  ],
  indexAnchorLabel: 'ElevenLabs frontend interview questions',
};
