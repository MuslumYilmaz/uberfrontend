/**
 * Preparation pages that companies publish themselves. Rendered as a table on every company preview that has
 * rows; companies without a published page render nothing.
 * Keep `covers` to what the page actually says; these are official pages, so links keep the default rel.
 */
export type CompanyOfficialGuide = {
  readonly label: string;
  readonly url: string;
  readonly covers: string;
  /** YYYY-MM-DD, the day the page was last read. */
  readonly checkedAt: string;
};

const CHECKED = '2026-10-15';
const CHECKED_OCT_20 = '2026-10-20';
const CHECKED_OCT_21 = '2026-10-21';
const CHECKED_OCT_22 = '2026-10-22';
const CHECKED_OCT_23 = '2026-10-23';
const CHECKED_OCT_26 = '2026-10-26';
const CHECKED_NOV_11 = '2026-11-11';
const CHECKED_NOV_14 = '2026-11-14';
const CHECKED_NOV_16 = '2026-11-16';
const CHECKED_NOV_21 = '2026-11-21';
const CHECKED_NOV_24 = '2026-11-24';
const CHECKED_NOV_25 = '2026-11-25';
const CHECKED_DEC_10 = '2026-12-10';
const CHECKED_DEC_12 = '2026-12-12';
const CHECKED_DEC_15 = '2026-12-15';
const CHECKED_DEC_24 = '2026-12-24';
const CHECKED_DEC_25 = '2026-12-25';
const CHECKED_DEC_27 = '2026-12-27';
const CHECKED_DEC_29 = '2026-12-29';
const CHECKED_DEC_30 = '2026-12-30';
const CHECKED_DEC_31 = '2026-12-31';

export const COMPANY_OFFICIAL_GUIDES: Readonly<Record<string, readonly CompanyOfficialGuide[]>> = {
  apple: [
    {
      label: 'Interview tips',
      url: 'https://www.apple.com/careers/us/interview_tips.html',
      covers:
        'General advice before, during and after an interview, and a note that some roles include a presentation, case study, technical assessment or coding exercises; no stages and no frontend content.',
      checkedAt: CHECKED_OCT_22,
    },
  ],
  airwallex: [
    {
      label: 'Getting Hired (Airwallex Engineering)',
      url: 'https://medium.com/airwallex-engineering/getting-hired-cb59018b26e9',
      covers:
        'The 2022 process for engineering roles: a recruiter call, a 60-minute tech screen, a choice between a take-home of about 3 to 4 hours and a 60-minute live coding problem, a 60 to 90 minute design and problem-solving interview that opens with a review of your take-home if you chose one, and a 60-minute final with a senior engineering leader.',
      checkedAt: CHECKED_NOV_24,
    },
    {
      label: 'Building an AI-first culture',
      url: 'https://careers.airwallex.com/blog/airwallex-ai-first/',
      covers: 'A 2026 post on AI at Airwallex; one sentence says its engineering interviews now test how well candidates work with AI rather than banning it.',
      checkedAt: CHECKED_NOV_24,
    },
    {
      label: 'Engineering in London',
      url: 'https://careers.airwallex.com/blog/why-engineer-returned-to-airwallex-london/',
      covers:
        'A 2026 post with the stages for engineering roles in London: a coding interview, a system design interview, a hiring manager interview, and a bar raiser on motivations, values and how you use AI in your work.',
      checkedAt: CHECKED_NOV_25,
    },
    {
      label: 'Early careers',
      url: 'https://careers.airwallex.com/early-careers/',
      covers: 'Two to three rounds for early-career candidates: a recruiter screen plus one or two technical or working sessions.',
      checkedAt: CHECKED_NOV_25,
    },
  ],
  amazon: [
    {
      label: 'Front End Engineer interview prep',
      url: 'https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/front-end-engineer',
      covers:
        'An online assessment (90-minute coding, 20-minute system design scenarios and a work-style survey), a 60-minute phone screen split between Leadership Principles and front-end coding, and a loop of four 55-minute interviews with at least one front-end system design question.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Front End Engineer interview prep for students',
      url: 'https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/university/front-end-engineer',
      covers:
        'The intern and new-graduate rounds, the technical topics (logical and maintainable code, data structures and algorithms, JavaScript, CSS, HTML) and the behavioural format with the STAR method.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Interviewing at Amazon',
      url: 'https://atoz.amazon/en-us/jobs/hiring-process',
      covers: 'The hub for every role-specific preparation page, remote interview setup and accommodations.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Leadership Principles',
      url: 'https://atoz.amazon/en-us/discover/leadership-principles',
      covers: 'The principles behind the two or three behavioural questions each interviewer typically asks.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Software development interview topics',
      url: 'https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/software-development-topics',
      covers:
        'The general technical topic list: data structures, algorithms, object-oriented design, databases, distributed computing, operating systems, internet topics, and machine learning and AI.',
      checkedAt: CHECKED_DEC_31,
    },
  ],
  google: [
    {
      label: 'How we hire',
      url: 'https://www.google.com/about/careers/applications/how-we-hire/',
      covers: 'Google\'s description of its hiring process, with links to interview preparation and the careers help centre.',
      checkedAt: CHECKED,
    },
    {
      label: 'Interviewing at Google: best practices, advice and tips',
      url: 'https://www.google.com/about/careers/applications/interview-tips',
      covers: 'Google\'s own preparation page with its interview best practices and advice.',
      checkedAt: CHECKED,
    },
  ],
  meta: [
    {
      label: 'Hiring process',
      url: 'https://www.metacareers.com/hiring-process/',
      covers:
        'The stages from application to offer, role-specific prep guides and a CoderPad practice environment in the Career Profile, and the AI-native coding interview with a built-in assistant.',
      checkedAt: CHECKED,
    },
    {
      label: 'Preparing for your initial Front End Engineer interview',
      url: 'https://www.metacareers.com/FEE-prep-initial/',
      covers:
        'A 60-minute conversation with an engineer that assesses technical and behavioural skills, with a downloadable initial interview guide written by Meta\'s front-end engineers.',
      checkedAt: CHECKED,
    },
    {
      label: 'Preparing for your full loop Front End Engineer interview',
      url: 'https://www.metacareers.com/FEE-prep-onsite/',
      covers:
        'At least three conversations with engineers, with a downloadable full-loop guide: 4 to 6 interviews covering JavaScript coding without dynamic programming, a 45-minute UI architecture and design interview without code, and a 45-minute behavioural session.',
      checkedAt: CHECKED_OCT_20,
    },
  ],
  microsoft: [
    {
      label: 'Hiring tips',
      url: 'https://careers.microsoft.com/v2/global/en/hiring-tips',
      covers:
        'The seven hiring stages, typically two to four interview conversations of up to an hour each, and the candidate code of conduct on AI use.',
      checkedAt: CHECKED,
    },
    {
      label: 'Interview tips',
      url: 'https://careers.microsoft.com/v2/global/en/hiring-tips/interview-tips.html',
      covers:
        'Advice to clarify requirements, state assumptions and explain your approach on coding tasks, the six culture focus areas and the STAR(R) answer structure.',
      checkedAt: CHECKED,
    },
  ],
  uber: [
    {
      label: 'Frontend Engineering Interview Guide',
      url: 'https://jobs.uber.com/en/uber-interview-guide/frontend-engineering-interview-guide/',
      covers:
        'A recruiter conversation, a HackerRank assessment, a 60-minute technical phone screen on coding and design, then three 60-minute interviews: algorithms and data structures, depth in specialisation, and collaboration and leadership. Its FAQ rules out AI tools unless the recruiter says otherwise.',
      checkedAt: CHECKED_DEC_24,
    },
    {
      label: 'Landing the job at Uber: Front-End Engineer',
      url: 'https://jobs.uber.com/en/people-stories/interview-prep/landing-the-job-at-uber-front-end-engineer/',
      covers:
        'An Uber engineer\'s account of the loop: a vanilla JavaScript assessment, algorithms, web specialisation, system design and a hiring manager conversation, with advice to cap practice problems at 20 minutes.',
      checkedAt: CHECKED_DEC_24,
    },
    {
      label: 'Get interview ready',
      url: 'https://jobs.uber.com/en/get-interview-ready/',
      covers: 'The hub that links the Uber interview guides; its Engineering Interview Guide links the frontend, backend, data and iOS guides.',
      checkedAt: CHECKED_DEC_24,
    },
  ],
  openai: [
    {
      label: 'Interview guide',
      url: 'https://openai.com/interview-guide/',
      covers:
        'OpenAI\'s own description of its process, starting with application review by the recruiting team and introductory calls with a recruiter or hiring manager.',
      checkedAt: CHECKED,
    },
  ],
  bytedance: [
    {
      label: 'Interview tips (ByteDance early careers)',
      url: 'https://jobs.bytedance.com/en/campus/interview-tips',
      covers:
        'Two to three interviews; technical interviews assess problem solving and computer science fundamentals through coding, algorithm and design skills, with advice to practise on online coding sites, test solutions and think out loud.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Interview tips (TikTok early careers)',
      url: 'https://lifeattiktok.com/campus/interview-tips',
      covers:
        'The same early-careers guidance as the ByteDance page, plus a note that some roles and regions invite candidates to an assessment that can take a few hours, sometimes alongside other candidates. A TikTok page; since January 2026 a joint venture in which ByteDance holds a minority stake has overseen the US app.',
      checkedAt: CHECKED_DEC_31,
    },
  ],
  netflix: [
    {
      label: 'New grads',
      url: 'https://jobs.netflix.com/careers/new-grads',
      covers:
        'The new-graduate process: a take-home assessment followed by two rounds of interviews, with roles typically posted in late September or October.',
      checkedAt: CHECKED,
    },
    {
      label: 'Internships',
      url: 'https://jobs.netflix.com/careers/internships',
      covers:
        'A take-home assessment followed by two to three interview rounds that assess technical, role-specific and behavioural skills.',
      checkedAt: CHECKED,
    },
    {
      label: 'Netflix culture memo',
      url: 'https://jobs.netflix.com/culture',
      covers: 'The memo the new-grad and internship pages say interviewers may ask about, including which parts resonate with you and which do not.',
      checkedAt: CHECKED,
    },
  ],
  airbnb: [
    {
      label: 'Careers FAQ',
      url: 'https://careers.airbnb.com/faq/',
      covers:
        'What the interview process can involve (a test, a video or an event), meeting multiple members of the team, response times and the recruiting-scam warning.',
      checkedAt: CHECKED_DEC_24,
    },
  ],
  datadog: [
    {
      label: 'Candidate experience',
      url: 'https://careers.datadoghq.com/candidate-experience/',
      covers:
        'The hiring steps: an initial screen with a recruiter and/or the hiring manager, interviews that may run in several rounds or panels with one step expected in person, a take-home project and an executive interview for some roles, then selection.',
      checkedAt: CHECKED_DEC_24,
    },
    {
      label: 'AI guidelines for interviews',
      url: 'https://careers.datadoghq.com/candidate-experience/interviewing-at-datadog-ai-guidelines/',
      covers: 'AI-assisted coding interviews for certain roles, announced in advance; otherwise no AI tools during live coding interviews.',
      checkedAt: CHECKED_DEC_24,
    },
  ],
  elevenlabs: [
    {
      label: 'Careers FAQ',
      url: 'https://elevenlabs.io/careers',
      covers:
        'Most processes include a pre-screen, virtual interviews (sometimes with a skills assessment such as a take-home or case study), a hiring manager conversation and a final round with a founder or Bar Raiser.',
      checkedAt: CHECKED_NOV_21,
    },
  ],
  stripe: [
    {
      label: 'Careers FAQ',
      url: 'https://stripe.com/careers',
      covers: 'Most processes include a recruiter screen, a technical or skills-based assessment and a series of interviews with the team the candidate would join.',
      checkedAt: CHECKED_OCT_20,
    },
  ],
  intuit: [
    {
      label: 'Hiring process',
      url: 'https://www.intuit.com/careers/hiring-process/',
      covers:
        'An interview day that starts with set-up and a craft demonstration (engineers get 90 minutes to prepare a technical question they then present), followed by assessor, team member and manager interviews, with the length and panel size of each.',
      checkedAt: CHECKED_OCT_20,
    },
  ],
  waymo: [
    {
      label: 'How we hire',
      url: 'https://careers.withwaymo.com/how-we-hire',
      covers:
        'A first conversation with a sourcer or recruiter, one or two behavioural or technical phone or video interviews, then a virtual onsite with up to five interviewers of about 45 minutes each; AI tools are not allowed in assessments unless the instructions say so, and not at all in live interviews.',
      checkedAt: CHECKED_OCT_20,
    },
  ],
  servicenow: [
    {
      label: 'How we hire',
      url: 'https://careers.servicenow.com/how-we-hire/',
      covers:
        'Three steps (application, interview, decision); interview rounds vary by position and may include a technical coding assessment or a presentation, followed by a debrief and a final decision.',
      checkedAt: '2026-10-07',
    },
  ],
  spotify: [
    {
      label: 'Start your journey',
      url: 'https://www.lifeatspotify.com/start-your-journey',
      covers:
        'A video or telephone interview with a recruiter, a second interview with one or two team members, and a final round with several team members, where one interviewer leads and the others shadow.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Interview FAQ',
      url: 'https://www.lifeatspotify.com/start-your-journey/faq',
      covers: 'Practical questions about the process, including the tools used for technical interviews (CoderPad and Mural).',
      checkedAt: CHECKED_DEC_31,
    },
  ],
  'booking-com': [
    {
      label: 'Start your journey',
      url: 'https://careers.booking.com/start-your-journey/',
      covers:
        'The steps from application to feedback: a call with a sourcer or recruiter, several interview rounds with the manager, teammates and colleagues that depend on department and seniority, technical tests and coding interviews for some technical roles, and feedback within a week.',
      checkedAt: CHECKED_OCT_20,
    },
  ],
  revolut: [
    {
      label: 'Engineering careers page',
      url: 'https://www.revolut.com/careers/team/engineering/',
      covers:
        'Four hiring steps (an intro call with an IT recruiter, tech interviews, team fit, offer) and the engineering stack; no formats or durations.',
      checkedAt: CHECKED_OCT_22,
    },
  ],
  zalando: [
    {
      label: 'How we hire (Tech)',
      url: 'https://jobs.zalando.com/en/how-we-hire',
      covers:
        'A 30-minute call with a Talent Acquisition Partner, a case study such as a coding exercise, a 45–60 minute conversation with the hiring manager or team lead, and final interviews (3–5 interviews of 45–60 minutes each).',
      checkedAt: CHECKED_OCT_20,
    },
    {
      label: 'Technical interviews for software engineers',
      url: 'https://jobs.zalando.com/en/blog/technical-interview-for-software-engineers',
      covers:
        'A 2023 article on the engineering loop: a talent acquisition call, a hiring manager interview, a coding interview, a system design and architecture interview and a general tech interview, over two to three weeks.',
      checkedAt: CHECKED_OCT_20,
    },
  ],
  xai: [
    {
      label: 'Careers page: What to expect',
      url: 'https://x.ai/careers',
      covers:
        'Four steps: the team reviews the CV and a statement of exceptional work; a short screening interview with short technical questions and a review of your background; technical interviews that dive deep into your technical expertise; then an offer. The page says "We generally do not use recruiters for assessments." and that applications are evaluated by technical team members.',
      checkedAt: CHECKED_OCT_21,
    },
    {
      label: 'Frontend Engineer posting, London (closed February 2026)',
      url: 'https://www.builtinlondon.uk/job/frontend-engineer/7805551',
      covers:
        'An initial technical screening with basic technical questions (15 minutes), a React coding interview (45 minutes), an HTML/CSS/Tailwind coding interview (45 minutes) and a final stage with founding engineer Toby Pohlen (30 minutes), all conducted via Google Meet.',
      checkedAt: CHECKED_OCT_21,
    },
    {
      label: 'React Frontend Engineer posting, grok.com & API (closed January 2026)',
      url: 'https://builtin.com/job/react-frontend-engineer-grokcom-api/4446453',
      covers:
        'A 15-minute phone interview with some basic technical questions, then two technical interviews: a coding interview in TypeScript to write a small app in React, and an HTML/CSS interview implementing a UI from a screenshot.',
      checkedAt: CHECKED_OCT_21,
    },
  ],
  jpmorgan: [
    {
      label: 'How we hire',
      url: 'https://www.jpmorganchase.com/careers/how-we-hire',
      covers:
        'The four steps (Explore, Apply, Interview, Decision) and the statement that the interview process will differ for each position, with several people met across multiple rounds.',
      checkedAt: CHECKED_OCT_21,
    },
    {
      label: 'Hiring FAQs',
      url: 'https://www.jpmorganchase.com/careers/how-we-hire/faqs',
      covers:
        'The assessment types (structured live interviews, on-demand recorded interviews and virtual skills assessments), technical assessments as online tests or live technical interviews with an interviewer, and the note that many assessments may not be retaken for a designated timeframe.',
      checkedAt: CHECKED_OCT_21,
    },
    {
      label: 'Software Engineer Program',
      url: 'https://www.jpmorganchase.com/careers/explore-opportunities/programs/software-engineer-fulltime',
      covers:
        'The full-time programme\'s Front-end Developer track: AI-powered interfaces such as chat assistants with streaming responses and citations, design systems and accessibility standards, secure authentication, and frameworks such as React, Swift and Kotlin. It describes no interview format.',
      checkedAt: CHECKED_OCT_21,
    },
  ],
  agoda: [
    {
      label: 'How we hire: the Tech team interview process',
      url: 'https://careersatagoda.com/blog/how-we-hire-agodas-tech-team-interview-process/',
      covers:
        'A HackerRank online test as the coding assessment, the four rounds the Tech interview process typically includes (Coding, Platform, System Design and Agoda Culture Fit), a final decision typically within two weeks of the last interview round, and the front-end stack (TypeScript with React and Redux, Rspack and Vite for bundling, micro-front-end and cross-platform solutions).',
      checkedAt: CHECKED_OCT_21,
    },
    {
      label: 'Interview guide',
      url: 'https://careersatagoda.com/interview/',
      covers:
        'The CAR method (Context, Action, Results) used in interviews, two rounds of video interviews before the final stages for most candidates, and the parts of the process (live system design, technical Q&A and behavioural interviews) that must be completed without AI unless the candidate is asked to use it.',
      checkedAt: CHECKED_OCT_21,
    },
    {
      label: 'Preparing for an interview at Agoda (Agoda Engineering)',
      url: 'https://medium.com/agoda-engineering/preparing-for-interview-at-agoda-2c07b7d13ca5',
      covers:
        'A 2023 interviewer\'s guide to the Coding round (testing skills, critical and systematic thinking, code efficiency and readability, computer science knowledge) and the Platform round (implementing something related to Agoda, and reviewing, fixing and improving a given code snippet as a lint tool would).',
      checkedAt: CHECKED_OCT_21,
    },
  ],
  shopee: [
    {
      label: 'How we hire',
      url: 'https://careers.shopee.sg/how-we-hire',
      covers:
        'Shopee\'s five hiring steps: Apply; Getting to Know You (a conversation with a recruiter); Putting Your Skills to the Test (depending on the role, additional tasks or assessments such as a coding, technical or role-specific assessment); Meet the Hiring Manager (questions about experiences, hypothetical scenarios or role-specific cases); and Preparing to Join Us (the offer by phone or email). Its FAQ says the number of rounds varies depending on the role and seniority and that the recruiter shares the details.',
      checkedAt: CHECKED_DEC_31,
    },
  ],
  anduril: [
    {
      label: 'Early careers FAQ',
      url: 'https://www.anduril.com/early-careers',
      covers:
        'An answer to what the interview process looks like: a recruiter call, technical and behavioral interviews, and role-specific assessments that could include live coding challenges, presentations or in-depth technical discussions, plus US work-authorization rules tied to export regulations; no frontend format.',
      checkedAt: CHECKED_OCT_23,
    },
  ],
  gitlab: [
    {
      label: 'Frontend Engineer job family (GitLab handbook)',
      url: 'https://handbook.gitlab.com/job-description-library/engineering/development/frontend/',
      covers:
        'The six hiring steps for every frontend level: a short written assessment, a 30-minute screening call with a recruiter, a 90-minute technical interview with a frontend engineer or manager, a 45-minute behavioral interview, a 60-minute interview with a Director of Engineering, and the offer; plus the requirements, including Vue or another modern framework and automated tests.',
      checkedAt: CHECKED_OCT_23,
    },
    {
      label: 'Technical interviews (GitLab handbook)',
      url: 'https://handbook.gitlab.com/handbook/hiring/interviewing/technical/',
      covers:
        'The merge request format: a self-contained merge request on a small application sent at least 72 hours before the call, up to an hour of review finished a day ahead, then a 90-minute video call to walk through the review and write code to improve it; exercises come from a curated bank, and AI use is encouraged.',
      checkedAt: CHECKED_OCT_23,
    },
    {
      label: 'Candidate handbook page (GitLab handbook)',
      url: 'https://handbook.gitlab.com/handbook/hiring/candidate-faq/',
      covers:
        'The stages for all roles, screening calls of 30 to 40 minutes and the questions recruiters ask, team interviews that can be behavioral, panel or technical, three references with at least one past manager, the visa rule and the waiting period before reapplying.',
      checkedAt: CHECKED_OCT_23,
    },
    {
      label: 'Using AI in the interview process',
      url: 'https://about.gitlab.com/jobs/ai-interview-process/',
      covers:
        'What GitLab expects by stage: transparent AI use in technical assessments with prompts and decisions you can explain, no reading from AI-produced answers in interviews, cited AI research in take-home answers, and disclosure of the tools used.',
      checkedAt: CHECKED_OCT_23,
    },
  ],
  'capital-one': [
    {
      label: 'Insider tips for AI and machine learning interviews',
      url: 'https://www.capitalonecareers.com/insider-tips-for-ai-and-machine-learning-interviews-tech-101-cdev',
      covers:
        'The technology loop as written for AI and ML roles: a recruiter screen, a 70-minute coding assessment of four questions, a resume review and a 30-minute hiring manager interview, then a Power Day of four hour-long interviews in technical coding, system design, behavioral and a case built on public Capital One products; no frontend version.',
      checkedAt: CHECKED_OCT_23,
    },
    {
      label: 'What to expect during your Capital One interview',
      url: 'https://www.capitalonecareers.com/what-to-expect-during-your-capital-one-interview-students-101',
      covers:
        'The general steps: a recruiter screen, a virtual test depending on the position, a 30-minute hiring manager pre-screen, then Power Day job fit, behavioral and case interviews, with video required for all virtual interviews.',
      checkedAt: CHECKED_OCT_23,
    },
    {
      label: 'Tips to nail your virtual interview',
      url: 'https://www.capitalonecareers.com/7-tips-to-nail-your-virtual-interview-101-cul-cdev',
      covers:
        'Power Day as a series of virtual interviews on Zoom, a note that not all positions require a case interview, and the rule to stay on video for the whole interview.',
      checkedAt: CHECKED_OCT_23,
    },
  ],
  crowdstrike: [
    {
      label: 'Interviewing at CrowdStrike: Process & Tips',
      url: 'https://www.crowdstrike.com/en-us/careers/interviewing/',
      covers:
        'Eight steps for all roles, from application, a recruiter conversation and a hiring manager interview to a skills assessment, more interviews, reference checks, an offer and a background check. Skills may be shown through coding, system design, a business case, a presentation or a mock customer call. Interviews and assessments are done without AI unless you are asked to use it, live coding runs on Codeinterview.io, and there is no frontend-specific text.',
      checkedAt: CHECKED_OCT_26,
    },
    {
      label: 'Emerging Talent Programs',
      url: 'https://www.crowdstrike.com/en-us/careers/university-interns/',
      covers:
        'Internships and new graduate roles: up to three rounds of interviews, plus a technical assessment for technical positions, with a recruiter reaching out about the position and process when an application fits.',
      checkedAt: CHECKED_OCT_26,
    },
  ],
  disney: [
    {
      label: 'Candidate Resources',
      url: 'https://join.disneycareers.com/global/en/candidate-resources',
      covers:
        'Four steps: apply, a screen in which a recruiter may reach out, interviews with the hiring team, and selection. It links an interview checklist and says hiring teams use behavioral interviews and suggests answering them with the STAR method; nothing on engineering or coding rounds.',
      checkedAt: CHECKED_NOV_11,
    },
    {
      label: 'AI Usage Guidelines',
      url: 'https://join.disneycareers.com/global/en/ai-usage',
      covers:
        'AI is welcome for research, résumé help and interview practice, but not for completing assessments such as coding exercises unless you are told otherwise, for answers generated in real time, for note-taking or recording tools, or for deepfake and voice-cloning tools.',
      checkedAt: CHECKED_NOV_11,
    },
    {
      label: 'Top 5 Tips for Your Interview with Disney',
      url: 'https://sites.disney.com/lifeatdisney/career-opportunities/2026/07/16/top-5-tips-for-your-interview-with-disney/',
      covers:
        "General advice from Disney recruiters: know why you want the role, confirm with your recruiter what the interview will cover, structure answers with STAR, be yourself, and follow up afterwards; no stages and no engineering content.",
      checkedAt: CHECKED_NOV_14,
    },
  ],
  cloudflare: [
    {
      label: 'Careers: Our Hiring Process',
      url: 'https://www.cloudflare.com/careers/',
      covers:
        'Five steps: a conversation with a recruiter, team panel interviews with your prospective manager and peers, executive calls with senior leadership that include the Orange Cloud Interview on the behaviors Cloudflare values, an offer and orientation. The page lists those behaviors; nothing on coding rounds.',
      checkedAt: CHECKED_NOV_14,
    },
    {
      label: 'Announcing the 1,111 intern hiring goal',
      url: 'https://blog.cloudflare.com/cloudflare-1111-intern-program/',
      covers:
        'The 2026 internship push: applications reviewed in batches, an interview process of three to four weeks, and a fast-track review for Software Engineering applicants who build an AI-powered application on Cloudflare and submit it with their application.',
      checkedAt: CHECKED_NOV_14,
    },
  ],
  binance: [
    {
      label: 'Careers',
      url: 'https://www.binance.com/en/careers',
      covers:
        'Four steps, application review, interviews, offer and onboarding, and on average a two to four week interview process with four interviews. Nothing on assessments, round content or the use of AI by candidates.',
      checkedAt: CHECKED_NOV_16,
    },
    {
      label: 'Kickstart Your Web3 Career Early With Binance',
      url: 'https://www.binance.com/en/square/post/445767',
      covers:
        "The recruitment process for Binance's early-career programs, which depending on the program may include an online or take-home assessment and interviews with talent acquisition or HR, the hiring manager, a business unit lead and cross-functional interviews.",
      checkedAt: CHECKED_NOV_16,
    },
  ],
  notion: [
    {
      label: 'Front End Interview Prep',
      url: 'https://notion.notion.site/Front-End-Interview-Prep-04fe1776e31f46ad960a6877a6d0ad72',
      covers:
        'The Front End track: a 30-minute initial interview, a 60-minute coding screen in React on CodeSignal by default, a 4-hour virtual onsite of an AI-enabled coding interview, code review, software design and career history, then final interviews, references and a background check. AI coding tools are encouraged in the AI-enabled round and restricted in the other coding rounds.',
      checkedAt: CHECKED_NOV_25,
    },
    {
      label: 'Software Engineering Interviews',
      url: 'https://notion.notion.site/Software-Engineering-Interviews-63876cbf0aa9455fa0f0ffc854b40f6a',
      covers:
        'The general engineering stages, which each track follows in a similar structure: an initial interview with the talent team, live coding on a real-world problem with a Notion engineer, panel interviews of two coding interviews, a design to a rough spec and a career history, then a final interview with a leader, reference checks and a background check.',
      checkedAt: CHECKED_NOV_25,
    },
    {
      label: 'Intern Interview Prep',
      url: 'https://notion.notion.site/Intern-Interview-Prep-3c9efdeead05802594d2ef9d5dded673',
      covers:
        'The intern loop: a 15-minute initial interview, a 3-hour take-home, a 2-hour virtual onsite of debugging and coding that includes a 10-minute review of the take-home after 5 minutes of introductions, and a 45-minute career history.',
      checkedAt: CHECKED_NOV_25,
    },
    {
      label: 'New Grad Interview Prep',
      url: 'https://notion.notion.site/New-Grad-Interview-Prep-3c9efdeead0580b4adeedbcd96f78893',
      covers: 'The new-grad loop: the intern stages, then a 30-minute values capstone, reference checks and a background check.',
      checkedAt: CHECKED_NOV_25,
    },
    {
      label: 'How Notion hires',
      url: 'https://www.notion.com/blog/how-notion-hires',
      covers:
        "A 2023 post by Notion's Chief People Officer: references as a strong predictor of success, the CEO's part in hiring for almost every role, and the company's values.",
      checkedAt: CHECKED_NOV_25,
    },
  ],
  verkada: [
    {
      label: 'Careers: Interviewing at Verkada',
      url: 'https://www.verkada.com/careers/',
      covers:
        'Four stages: a phone or video call with a recruiter, a conversation with the hiring manager or a potential team member with behavioural and role-specific questions, technical assessments that candidates may be asked to complete depending on the role, and on-site interviews at an office that often include team members and technical exercises. No round count, durations or frontend content.',
      checkedAt: CHECKED_NOV_24,
    },
    {
      label: 'Candidate privacy policy',
      url: 'https://www.verkada.com/candidate-privacy-policy/',
      covers:
        'That Verkada may record and analyse interviews with AI tools that support human decision-making and make no hiring decisions, that it hosts video interviews on Zoom, and that it takes up reference, employment background and other checks before employment starts. Nothing on candidates using AI.',
      checkedAt: CHECKED_NOV_24,
    },
  ],
  bloomberg: [
    {
      label: 'Engineering Experienced Hire',
      url: 'https://www.bloomberg.com/company/careers/application-process/engineering-experienced-hire/',
      covers:
        'The process for experienced engineers: typically one or two phone interviews, among them a 45 to 60 minute technical conversation with one engineer, then in-house interviews from two hours to a full day, each round about an hour with two engineers from the hiring team. Open-ended questions with several solutions, in any language you are comfortable with, on paper, a whiteboard or a laptop. Nothing frontend-specific.',
      checkedAt: CHECKED_DEC_10,
    },
    {
      label: 'How we hire',
      url: 'https://www.bloomberg.com/company/careers/how-we-hire/',
      covers:
        'The steps from application to offer, with assessments for certain entry-level roles and pre-recorded video interviews for certain roles; four pillars (data structures, algorithms, problem solving and communication), with more weight on problem solving and coding fluency than on the most optimal solution; and a rule that candidates represent their own abilities, which names AI among the resources it covers.',
      checkedAt: CHECKED_DEC_10,
    },
    {
      label: 'Bloomberg JS Blog: Intro',
      url: 'https://bloomberg.github.io/js-blog/post/intro/',
      covers:
        "Context, not interview content: a 2026 post saying JavaScript has powered the Bloomberg Terminal for more than 20 years, and describing the company's work on the language's standard, with proposals such as Array.prototype.toSorted and Promise.withResolvers.",
      checkedAt: CHECKED_DEC_10,
    },
  ],
  rippling: [
    {
      label: 'Engineering interview kit',
      url: 'https://www.rippling.com/careers/eng-interview-kit',
      covers:
        'Four stages for engineering candidates: a technical screen run as pair programming with an engineer from the hiring team, a departmental screen with the hiring manager, two coding rounds, and a system design interview that compares approaches. The tips ask for a clear spoken thought process, stated trade-offs and real variable names, and suggest about 50 algorithm practice problems; the kit warns that a given schedule may differ. Nothing frontend-specific.',
      checkedAt: CHECKED_DEC_15,
    },
    {
      label: 'Interview kit',
      url: 'https://www.rippling.com/careers/interview-kit',
      covers:
        'The process for all roles: a recruiter screen, a departmental screen, a skills assessment for many roles, and a panel of about three team members that uses behavioural interviewing, with a request to bring specific examples of past work.',
      checkedAt: CHECKED_DEC_15,
    },
    {
      label: 'Life at Rippling',
      url: 'https://www.rippling.com/careers/life',
      covers:
        'The nine leadership principles Rippling points to for behavioural preparation, among them go and see, take ownership of problems outside your lane, decide quickly and be right a lot.',
      checkedAt: CHECKED_DEC_15,
    },
  ],
  doordash: [
    {
      label: 'Interview Preparation: Web (PDF)',
      url: 'https://assets.website-files.com/62f57607512f156e6e9ae03f/648b336eae86981634f9830b_DoorDash%20_%20Interview%20Preparation%20_%20Web.pdf',
      covers:
        'The web technical phone screen: 60 minutes on Zoom, five of them introductions, 45 of live coding in a browser CodeSandbox and ten for your questions; React by default, another framework if you ask at the start, and documentation allowed. It assesses code quality and problem solving, clear communication, and JavaScript, HTML and CSS. The PDF carries no date and appears to date from 2023.',
      checkedAt: CHECKED_DEC_15,
    },
    {
      label: 'How to Prepare for a Technical Interview (2021)',
      url: 'https://careersatdoordash.com/blog/technical-interview-preparation/',
      covers:
        'A 2021 engineering post on the interview modules: coding scored on fundamentals, code and communication; a values round for every candidate; system design from L4 up, which for web roles centres on the contracts between the client and the backend APIs; domain knowledge as a project deep dive with questions; and, in some loops, a coding round that extends your take-home. It links an example coding question.',
      checkedAt: CHECKED_DEC_15,
    },
    {
      label: 'Why DoorDash is rebuilding its engineering interviews around AI (2026)',
      url: 'https://careersatdoordash.com/blog/doordash-is-rebuilding-its-engineering-interviews-around-ai/',
      covers:
        'A March 2026 post on the 60-minute AI-assisted working session that replaces traditional coding rounds: your own machine and IDE, an editor-integrated AI assistant you must use (the free tiers of Cursor, Claude Code or Codex are enough), starter code in your language, and scoring on getting oriented, using and checking the AI, debugging, scope and trade-offs. It names no roles and describes what its pilots changed.',
      checkedAt: CHECKED_DEC_15,
    },
    {
      label: 'Our stance on AI and Interviewing (2025)',
      url: 'https://careersatdoordash.com/blog/doordash-stance-ai-interviewing/',
      covers:
        'An October 2025 post: no AI or transcription tools in live interviews unless the interviewer invites them; take-homes and working sessions follow their own instructions, and you should be ready to explain how you used AI.',
      checkedAt: CHECKED_DEC_15,
    },
    {
      label: 'Mission & Values',
      url: 'https://careersatdoordash.com/mission-and-values/',
      covers: "DoorDash's 14 operating principles, shared with Deliveroo and Wolt, which the values round now draws on.",
      checkedAt: CHECKED_DEC_15,
    },
  ],
  coinbase: [
    {
      label: 'How to interview at Coinbase',
      url: 'https://www.coinbase.com/blog/how-to-interview-at-coinbase',
      covers:
        'The process as Coinbase described it in 2024: about 60 days over six stages, a recruiter screen that shares the level and pay for the role, a 30-minute assessment of cognitive ability and culture alignment, CodeSignal for engineering candidates, and up to four virtual 1:1 interviews whose focus is shared in advance. Engineers do a live coding interview instead of the work trial, and the CEO or COO reviews every offer.',
      checkedAt: CHECKED_DEC_12,
    },
    {
      label: 'How Coinbase interviews for engineering roles (2021)',
      url: 'https://www.coinbase.com/blog/how-coinbase-interviews-for-engineering-roles',
      covers:
        'The 2021 engineering loop, not today\'s: pair programming and system design rounds of 60 to 90 minutes, problems built to fill more than the time, credit for the process as well as the result, production-grade code over a clever optimum, and what the system design round assesses.',
      checkedAt: CHECKED_DEC_12,
    },
    {
      label: 'Culture at Coinbase (2021)',
      url: 'https://www.coinbase.com/blog/culture-at-coinbase-2021',
      covers:
        'The ten cultural tenets the recruiter screen and the behavioural rounds refer to, from clear communication to mission first. The careers page still links to it.',
      checkedAt: CHECKED_DEC_12,
    },
  ],
  visa: [
    {
      label: 'Visa candidate journey',
      url: 'https://visa.wd5.myworkdayjobs.com/Visa/page/537e919487d51000bec274841f190000',
      covers:
        'The five steps for all roles: application review, a first talk with a recruiter, an assessment where the role needs one, interviews and an offer. It says nothing about frontend roles.',
      checkedAt: CHECKED_DEC_24,
    },
    {
      label: 'Visa: assessments in the application process',
      url: 'https://visa.wd5.myworkdayjobs.com/Visa/page/537e919487d510015832681e4f8a0000',
      covers:
        'The online coding test for technical roles: HackerRank, proctored, with your camera on throughout and no phones or other devices unless your instructions allow them. The invitation gives the length, the requirements and the resources you may use, and Visa recommends one or two practice tests first.',
      checkedAt: CHECKED_DEC_24,
    },
    {
      label: 'Visa: interviews',
      url: 'https://visa.wd5.myworkdayjobs.com/Visa/page/537e919487d51001597a1b68735a0000',
      covers:
        'Two to four interview rounds, usually of 30 to 60 minutes, mostly online, with the hiring manager and members of the team. Advice on STAR answers and on coding interviews, and the rule that AI tools are prohibited during interviews.',
      checkedAt: CHECKED_DEC_24,
    },
    {
      label: 'Visa leadership principles',
      url: 'https://corporate.visa.com/en/about-visa/leadership-principles.html',
      covers:
        'The twelve principles in four groups, for the behavioural round. Visa says they help shape the conversations in its hiring process.',
      checkedAt: CHECKED_DEC_24,
    },
    {
      label: 'Visa early careers: virtual interview tips',
      url: 'https://corporate.visa.com/en/careers/early-careers.html',
      covers:
        'For students and new graduates: how to prepare for a video interview, from light and background to being on time.',
      checkedAt: CHECKED_DEC_24,
    },
    {
      label: 'Visa Product Design System',
      url: 'https://design.visa.com/about-VPDS',
      covers:
        "Visa's public design system: components, patterns and code for React, Angular, CSS and Flutter. Useful reading before a design-system role.",
      checkedAt: CHECKED_DEC_24,
    },
  ],
  deel: [
    {
      label: 'The Deel hiring experience',
      url: 'https://www.deel.com/blog/the-deel-hiring-experience/',
      covers:
        'How Deel hires and pays its own people in more than 100 countries, its six values, and one sentence on interviews: they look for people who work hard and deliver good work fast. It names no interview stages.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Deel careers',
      url: 'https://www.deel.com/careers/',
      covers:
        'Open roles by department, the six values, and what Deel says about its pace and workload. It gives no stages either.',
      checkedAt: CHECKED_DEC_25,
    },
  ],
  'goldman-sachs': [
    {
      label: 'Interview preparation document (PDF)',
      url: 'https://www.goldmansachs.com/careers/discover/virtual-interview-prep.pdf',
      covers:
        'The most useful page for engineers: the languages in CoderPad, what interviewers look at, how long it takes, video calls, and what happens afterwards.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Guide to HackerRank',
      url: 'https://www.goldmansachs.com/careers/blog/guide-to-hackerrank',
      covers:
        'For students and graduates: Software Fundamentals, Software Diagnostics with Django, Node.js or Spring Boot, and a maths test for quant roles.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Steps for students',
      url: 'https://www.goldmansachs.com/careers/students/prepare',
      covers: 'The three steps for interns and graduates, and the limit of four applications at a time.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'India: process for professionals',
      url: 'https://www.goldmansachs.com/worldwide/india/careers/process-for-professionals',
      covers: 'The steps for experienced hires in India, with an online assessment for certain roles, and one application at a time.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Purpose and values',
      url: 'https://www.goldmansachs.com/our-firm/purpose-and-values',
      covers: 'The four values, worth ten minutes before the talk with the manager.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Frontend Engineer, London (open role)',
      url: 'https://higher.gs.com/roles/184064',
      covers: 'One posting for Vice President, Associate and Analyst: one to seven years of JavaScript or TypeScript, React, and full-stack apps on AWS.',
      checkedAt: CHECKED_DEC_25,
    },
  ],
  expedia: [
    {
      label: 'Interview guide',
      url: 'https://careers.expediagroup.com/interview-guide/',
      covers: 'The five Behaviors, the STAR form for behavioural questions, and what the recruiter will tell you.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'How we use AI in our hiring process',
      url: 'https://careers.expediagroup.com/how-we-use-ai-in-our-hiring-process/',
      covers: 'Where you may use AI while you apply, and where not.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Technology careers',
      url: 'https://careers.expediagroup.com/technology/',
      covers: 'The steps from application to offer, and the question why you want to work there.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Careers FAQ',
      url: 'https://careers.expediagroup.com/faq/',
      covers: 'Office days, and how often you may apply: up to five openings in 45 days.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Emerging talent: HackerRank technical assessment',
      url: 'https://careers.expediagroup.com/emergingtalent_hackerrank/',
      covers: 'For graduates and interns: how the test works, and which languages you may choose.',
      checkedAt: CHECKED_DEC_25,
    },
    {
      label: 'Emerging talent: final stage software development engineering interviews',
      url: 'https://careers.expediagroup.com/emergingtalent-prephub-sde/',
      covers: 'For graduates and interns: the two final interviews, with the rules on cameras and AI tools.',
      checkedAt: CHECKED_DEC_25,
    },
  ],
  'american-express': [
    {
      label: 'AI usage guidance for candidates',
      url: 'https://www.americanexpress.com/en-us/careers/ai-guidelines/',
      covers: 'What AI may do in your research, your resume, your interviews and your coding tests, and what you may not do with devices.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Careers at American Express',
      url: 'https://www.americanexpress.com/en-us/careers/',
      covers: 'The eight values of the company, its career areas and its benefits.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Student programs around the world',
      url: 'https://www.americanexpress.com/en-us/careers/student-programs/global-students-page.html',
      covers: 'The steps and dates for interns, graduates and apprentices in each country.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Technology careers',
      url: 'https://www.americanexpress.com/en-us/careers/career-areas/technology/',
      covers: 'The technology teams, and the skills each one lists. The one with software engineering names code review and unit testing, among others.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Recruitment fraud warning',
      url: 'https://www.americanexpress.com/en-us/careers/recruitment-fraud/',
      covers: 'Which two email senders are genuine, and what the company does not ask for, such as money.',
      checkedAt: CHECKED_DEC_27,
    },
  ],
  ibm: [
    {
      label: 'Your Journey to IBM',
      url: 'https://www.ibm.com/careers/blog/ibm-hiring-process-details',
      covers: 'The hiring steps, test links, earlier results, AI in assessments, and live coding.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Application Steps & Tips',
      url: 'https://www.ibm.com/careers/application-process',
      covers: 'The kinds of assessments, several applications, behavioural questions, and what you may use AI for.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'IBM Assessment FAQ',
      url: 'https://www.ibm.com/careers/blog/assessment-faq',
      covers: 'Seven days for a test, practice runs, and the assessments in which you choose between two statements.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Entry Level Developer: The Secrets to Becoming a Successful Candidate',
      url: 'https://www.ibm.com/careers/blog/entry-level-developer-the-secrets-to-becoming-a-successful-candidate',
      covers: 'The usual rounds for entry-level developers, advice for the technical interview, and what to say when you do not know.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Jobs in Software Engineering',
      url: 'https://www.ibm.com/careers/software-engineering',
      covers: 'The software roles that IBM lists, Front End Developer among them.',
      checkedAt: CHECKED_DEC_27,
    },
  ],
  cisco: [
    {
      label: 'How we hire',
      url: 'https://careers.cisco.com/global/en/how-we-hire',
      covers: 'The steps from application to offer, how long they take, and the tests that some jobs need.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Generative AI for candidates',
      url: 'https://careers.cisco.com/global/en/genai-practices',
      covers: 'Good and poor uses of AI tools in applications, tests and interviews. Updated in November 2025.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Entry-level careers',
      url: 'https://careers.cisco.com/global/en/entry-level-careers',
      covers: 'Jobs for students and graduates, and which kinds of interviews they have.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Code with Cisco, India',
      url: 'https://careers.cisco.com/global/en/india/etr/code-with-cisco',
      covers: 'A coding contest for students in India, with its test and its interviews.',
      checkedAt: CHECKED_DEC_27,
    },
    {
      label: 'Cisco blog: job searching and interviewing',
      url: 'https://blogs.cisco.com/security/the-more-you-know-job-searching-interviewing',
      covers: 'Recruiters on the number of interviews, live coding, and how to tell a story. From April 2022.',
      checkedAt: CHECKED_DEC_27,
    },
  ],
  epam: [
    {
      label: 'EPAM Campus: the technical interview, a dialogue without stress',
      url: 'https://campus.epam.com/en/blog/528',
      covers: 'Length of the technical interview, kinds of tasks, questions on teamwork, and feedback after a rejection (January 2022).',
      checkedAt: CHECKED_DEC_29,
    },
    {
      label: 'EPAM Campus: tips on interviews and CVs',
      url: 'https://campus.epam.com/en/blog/576',
      covers: 'The first interview with a recruiter, and the level of English that training programmes ask for (February 2023).',
      checkedAt: CHECKED_DEC_29,
    },
    {
      label: 'EPAM Campus: how to pass a technical interview',
      url: 'https://campus.epam.com/en/blog/598',
      covers: 'Advice of a lead software engineer: say when you do not know something, and end with a question (December 2023).',
      checkedAt: CHECKED_DEC_29,
    },
    {
      label: 'EPAM Campus: the AI-powered interview assistant',
      url: 'https://campus.epam.com/en/blog/638',
      covers: 'The steps for training programmes: tests, an interview of about 20 minutes with an AI interviewer, and who decides (November 2025).',
      checkedAt: CHECKED_DEC_29,
    },
  ],
  okta: [
    {
      label: 'Okta: careers',
      url: 'https://www.okta.com/company/careers/',
      covers: 'The four company values, how teams work, and a link to the interview guidelines',
      checkedAt: CHECKED_DEC_29,
    },
    {
      label: 'Okta: early careers',
      url: 'https://www.okta.com/company/careers/intern-program/',
      covers: 'The four interview steps for technical internships and new graduate roles',
      checkedAt: CHECKED_DEC_29,
    },
    {
      label: 'Auth0: how we hire engineers, volume 2',
      url: 'https://auth0.com/blog/how-we-hire-engineers-volume-2/',
      covers: 'The interview stages, the homework and the demo at Auth0 in August 2020, before Okta bought the company',
      checkedAt: CHECKED_DEC_29,
    },
  ],
  uipath: [
    {
      label: 'Why We Value Algorithms and Data Structures at UiPath',
      url: 'https://www.uipath.com/inside-the-rocketship/tech-stories/why-we-value-algorithms-and-data-structures-at-uipath',
      covers: 'Why there is an algorithm interview, its topics, and how hints work (all engineers, September 2022)',
      checkedAt: CHECKED_DEC_29,
    },
    {
      label: 'Meet the UiPathers: The Front-End Team',
      url: 'https://www.uipath.com/inside-the-rocketship/humans-of-uipath/meet-the-front-end-team',
      covers: 'What the frontend team builds, and with which framework (October 2022)',
      checkedAt: CHECKED_DEC_29,
    },
    {
      label: 'Careers at UiPath',
      url: 'https://www.uipath.com/careers',
      covers: 'The four values, and hybrid work: at least two days a week on site, depending on the team',
      checkedAt: CHECKED_DEC_29,
    },
  ],
  'de-shaw': [
    {
      label: 'D. E. Shaw India: interviewing',
      url: 'https://www.deshawindia.com/careers/interviewing',
      covers: 'The steps of an application in India, with answers for applicants',
      checkedAt: CHECKED_DEC_30,
    },
    {
      label: 'D. E. Shaw India: interviewing guide (PDF)',
      url: 'https://www.deshawindia.com/assets/articles/D_E_Shaw_Interviewing_Guide.pdf',
      covers: 'Interview subjects for each department in India, technology included',
      checkedAt: CHECKED_DEC_30,
    },
    {
      label: 'Open job: Senior Member, Tech (Comply Tech), frontend',
      url: 'https://www.deshawindia.com/careers/senior-member-tech-comply-tech-frontend-10991',
      covers: 'The frontend job that was open in India on 30 December 2026',
      checkedAt: CHECKED_DEC_30,
    },
  ],
  zscaler: [
    {
      label: 'Candidate resource hub',
      url: 'https://www.zscaler.com/candidate-resource-hub',
      covers: 'The steps from application to offer, what interviewers look at, help for people with a disability, and the tools.',
      checkedAt: CHECKED_DEC_30,
    },
    {
      label: 'AI guidelines for candidates',
      url: 'https://www.zscaler.com/aicandidateguide',
      covers: 'Where AI is allowed and where it is not, from the application to the homework.',
      checkedAt: CHECKED_DEC_30,
    },
    {
      label: 'Job advert: Staff Software Engineer - React.js',
      url: 'https://job-boards.greenhouse.io/zscaler/jobs/5042239007',
      covers: 'One frontend job in detail: the tools, the tests, and how much writing it expects.',
      checkedAt: CHECKED_DEC_30,
    },
  ],
  wix: [
    {
      label: 'How Wix Ukraine structures its Frontend interview process',
      url: 'https://careers.wix.com/post/how-wix-ukraine-structures-its-front-end-interview-process',
      covers: 'The five steps for a frontend job in Ukraine.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'How We Hire',
      url: 'https://careers.wix.com/how-we-hire',
      covers: 'The steps for all jobs, and answers on English and degrees.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Hiring in the age of AI: What’s changing and what still matters',
      url: 'https://careers.wix.com/post/hiring-in-the-age-of-ai-what-s-changing-and-what-still-matters',
      covers: 'How Wix wants candidates to work with AI.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Interviewing at Wix - myth busting time!',
      url: 'https://careers.wix.com/post/interviewing-at-wix-myth-busting-time',
      covers: 'How six people in Ukraine came into the company.',
      checkedAt: CHECKED_DEC_31,
    },
  ],
  yahoo: [
    {
      label: 'When AI Can Write the Code, How Do You Interview the Engineer?',
      url: 'https://www.yahooinc.com/built-by-yahoo/when-ai-can-write-the-code-how-do-you-interview-the-engineer',
      covers:
        'How one engineering team at Yahoo runs a coding interview with an AI tool: the task, what the interviewers change during it, and what they look for.',
      checkedAt: CHECKED_DEC_31,
    },
  ],
  postman: [
    {
      label: 'How to be successful interviewing for big tech',
      url: 'https://blog.postman.com/how-to-be-successful-interviewing-for-big-tech/',
      covers: 'A blog post of April 2026 by the leader of one team: its three steps, and how you may use AI.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'How (and why) Postman created a data-driven hiring process',
      url: 'https://blog.postman.com/how-postman-created-data-hiring-process/',
      covers: 'A blog post from 2021 on hiring in the whole company. You hear in advance what comes next.',
      checkedAt: CHECKED_DEC_31,
    },
    {
      label: 'Careers at Postman',
      url: 'https://www.postman.com/company/careers/',
      covers: 'The five values, and the contact for help if you have a disability.',
      checkedAt: CHECKED_DEC_31,
    },
  ],
};
