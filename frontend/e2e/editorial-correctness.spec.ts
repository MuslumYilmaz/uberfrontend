import { expect, test } from '@playwright/test';

// These assertions inspect the locally prerendered editorial contract. Keeping
// hydration disabled prevents the browser from replacing that HTML with data
// from an independently running API environment.
test.use({ javaScriptEnabled: false });

const publicCopyCases = [
  {
    path: '/',
    expected: 'Use these focus areas to move from a broad plan into the skill you need to strengthen next.',
  },
  {
    path: '/machine-coding',
    expected: 'company preparation that matches your next interview round',
  },
  {
    path: '/coding',
    expected: 'Focused paths for implementation and debugging practice.',
  },
  {
    path: '/tracks',
    expected: 'deep enough to build durable skills',
  },
  {
    path: '/companies/google/preview',
    expected: 'What to study first for a Google frontend interview',
  },
  {
    path: '/companies/netflix/preview',
    expected: 'What Netflix\'s rounds reward: plain JavaScript, code a reviewer can follow, and the culture memo',
  },
  {
    path: '/companies/waymo/preview',
    expected: 'Prepare for product judgment, not Waymo trivia',
  },
  {
    path: '/companies/elevenlabs/preview',
    expected: 'Study in the order the loop runs: the assessment, the live round, then product',
  },
  {
    path: '/companies/datadog/preview',
    expected: 'What Datadog frontend loops reward: tables of moving data, and algorithms done cleanly',
  },
  {
    path: '/companies/intuit/preview',
    expected: 'What Intuit panels push on',
  },
  {
    path: '/companies/servicenow/preview',
    expected: 'What the ServiceNow rounds test: the language itself, then problems against a clock',
  },
  {
    path: '/companies/amazon/preview',
    expected: 'What Amazon front end loops reward: a working widget early, and a story for every principle',
  },
  {
    path: '/companies/meta/preview',
    expected: 'What Meta front end rounds reward: plain JavaScript and DOM code, written from memory against the clock',
  },
  {
    path: '/companies/revolut/preview',
    expected: 'What Revolut frontend loops test: request state in TypeScript, then algorithms against a clock',
  },
  {
    path: '/companies/spotify/preview',
    expected: 'What Spotify web loops test: JavaScript, the DOM and CSS by hand, without a framework',
  },
  {
    path: '/companies/jpmorgan/preview',
    expected: 'Learn the recurring questions, then rehearse your team\'s shape',
  },
  {
    path: '/companies/agoda/preview',
    expected: 'Practise talking: in the newest loop only the coding hour asked for code',
  },
  {
    path: '/companies/xai/preview',
    expected: 'Prepare for product judgment, not xAI trivia',
  },
  {
    path: '/companies/shopee/preview',
    expected: 'What Shopee frontend rounds reward: JavaScript written from memory, and the web platform explained exactly',
  },
  {
    path: '/companies/anduril/preview',
    expected: 'What Anduril frontend loops reward: working UI inside the hour, in React or plain JavaScript',
  },
  {
    path: '/companies/gitlab/preview',
    expected: 'What the GitLab frontend loop rewards: a written merge request review you can defend and improve live',
  },
  {
    path: '/companies/capital-one/preview',
    expected: 'What Capital One frontend loops reward: designing a card application out loud and reading code critically',
  },
  {
    path: '/companies/crowdstrike/preview',
    expected: 'What CrowdStrike frontend loops reward: a take-home you can defend and precise web fundamentals',
  },
  {
    path: '/companies/disney/preview',
    expected: 'Prepare to defend code you wrote and to review code you did not',
  },
  {
    path: '/companies/cloudflare/preview',
    expected: 'What the Cloudflare loops reward: speed in React and TypeScript, and the web explained in order',
  },
  {
    path: '/companies/binance/preview',
    expected: 'Prepare for a stream of questions, not one long problem',
  },
  {
    path: '/companies/verkada/preview',
    expected: 'Make the frame player dull, then style a screen from a design',
  },
  {
    path: '/companies/notion/preview',
    expected: 'Build product pieces in React, then rehearse with an AI assistant',
  },
  {
    path: '/companies/airwallex/preview',
    expected: 'Expect live React with follow-ups, and a take-home you defend in detail',
  },
  {
    path: '/companies/bloomberg/preview',
    expected: 'Get a React build working fast, then make the JavaScript screen tasks routine',
  },
  {
    path: '/companies/rippling/preview',
    expected: 'Rehearse both technical screens, then a React form that comes from data',
  },
  {
    path: '/companies/doordash/preview',
    expected: 'Make the fetch-and-render screen routine, then rehearse growing your own code',
  },
  {
    path: '/companies/coinbase/preview',
    expected: 'Finish all four levels first, then the live-data screens, then the onsite',
  },
  {
    path: '/companies/visa/preview',
    expected: 'First the app in steps, then small React builds, then one admin screen',
  },
  {
    path: '/companies/deel/preview',
    expected: 'What to do with one evening, three evenings or a week',
  },
  {
    path: '/companies/goldman-sachs/preview',
    expected: 'First the coding screen, then JavaScript by hand, then your own project',
  },
  {
    path: '/companies/expedia/preview',
    expected: 'First React against the clock, then answers without notes, then the design of a page',
  },
  {
    path: '/companies/american-express/preview',
    expected: 'What to practise first',
  },
  {
    path: '/companies/ibm/preview',
    expected: 'What to practise for IBM, in this order',
  },
  {
    path: '/companies/cisco/preview',
    expected: 'What candidates say after a no, and after offers for other jobs',
  },
  {
    path: '/companies/epam/preview',
    expected: 'What to practise first',
  },
  {
    path: '/companies/okta/preview',
    expected: 'What to practise first',
  },
  {
    path: '/companies/uipath/preview',
    expected: 'What to practise first',
  },
  {
    path: '/companies/de-shaw/preview',
    expected: 'What to practise for your kind of job',
  },
  {
    path: '/companies/zscaler/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/wix/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/yahoo/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/postman/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/palo-alto-networks/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/autodesk/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/morgan-stanley/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/atlassian/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/oracle/preview',
    expected: 'Only three days left',
  },
  {
    path: '/companies/salesforce/preview',
    expected: 'Only three days left',
  },
  {
    path: '/system-design',
    expected: 'Follow this four-step path when you are new to the bank',
  },
  {
    path: '/interview-questions/essential',
    expected: 'Essential 60 is a compact, curated practice list, not the full question bank',
  },
  {
    path: '/interview-questions',
    expected: 'Use the main hub as a router, then move into the technology page',
  },
] as const;

const forbiddenInternalCopy = [
  'crawlable focus links',
  'thin keyword pages',
  'crawlable entry points',
  'search-engine quality content',
  'free, indexable pages',
  'use these crawlable routes',
  'long-tail prompts',
  'internal prompt paths',
  'preview pages stay indexable',
  'FrontendAtlas metadata',
  'importance signals',
  'shipped FrontendAtlas practice routes',
] as const;

for (const entry of publicCopyCases) {
  test(`public copy stays learner-facing on ${entry.path}`, async ({ page }) => {
    await page.goto(entry.path);
    const body = page.locator('body');
    await expect(body).toContainText(entry.expected);
    for (const forbidden of forbiddenInternalCopy) {
      await expect(body).not.toContainText(forbidden, { ignoreCase: true });
    }
  });
}

const legalRoutes = [
  '/legal',
  '/legal/editorial-policy',
  '/legal/terms',
  '/legal/privacy',
  '/legal/refund',
  '/legal/cookies',
] as const;

const forbiddenLegalPlaceholders = [
  'Add a',
  'TODO',
  'TBD',
  '[insert',
  'placeholder',
  'your company',
  'your jurisdiction',
] as const;

for (const path of legalRoutes) {
  test(`legal copy has no unfinished template language on ${path}`, async ({ page }) => {
    await page.goto(path);
    const body = page.locator('body');

    for (const forbidden of forbiddenLegalPlaceholders) {
      await expect(body).not.toContainText(forbidden, { ignoreCase: true });
    }
  });
}

test('refund policy states the support channel and the first-purchase refund clearly', async ({ page }) => {
  await page.goto('/legal/refund');
  const body = page.locator('body');

  await expect(body).toContainText('Refund requests: support@frontendatlas.com');
  await expect(body).toContainText(
    'Your first Premium purchase on any plan (monthly, quarterly, annual, or lifetime) can be refunded in full ' +
      'if you ask within 14 days of the order. You do not need to give a reason, and how much of the library you ' +
      'used does not matter.',
  );
  await expect(body).toContainText('This policy does not limit mandatory consumer rights');
  await expect(body).toContainText('Effective date: 2026-11-24');
});

const correctedRouteCases: ReadonlyArray<{
  path: string;
  expected: readonly string[];
  forbidden?: readonly string[];
}> = [
  {
    path: '/javascript/coding/js-sanitize-href-url',
    expected: ['ASCII controls', 'trusted origin', 'Reject dangerous input instead of repairing it'],
  },
  {
    path: '/javascript/coding/js-poll-until',
    expected: ['real deadline', 'settles the returned Promise exactly once'],
  },
  {
    path: '/angular/coding/angular-snake-game',
    expected: ['at most one valid perpendicular turn per tick', 'full board'],
  },
  // The React and Vue members of the snake family are free like the Angular one since 2026-11-05, so their pages
  // carry the corrected one-turn buffer and the full-board win in the open requirements.
  {
    path: '/react/coding/react-snake-game',
    expected: ['React Snake Game', 'at most one valid perpendicular turn per tick', 'full board'],
  },
  {
    path: '/vue/coding/vue-snake-game',
    expected: ['Vue Snake Game', 'at most one valid perpendicular turn per tick', 'full board'],
  },
  {
    path: '/javascript/coding/js-implement-new',
    expected: ['ECMAScript constructable targets', 'classes and bound constructors'],
    forbidden: ['exactly like native new in all cases'],
  },
  {
    path: '/javascript/coding/js-promise-any',
    expected: ['synchronous iterables', 'Sparse array holes are iterated as undefined'],
    forbidden: ['accepts an array of Promises'],
  },
  {
    path: '/angular/coding/angular-todo-list-starter',
    expected: ['modern @for (...; track ...) control flow'],
    forbidden: ['*ngFor="let todo of todos; trackBy: trackById"'],
  },
  {
    path: '/css/coding/css-theme-variables-dark-mode',
    expected: [':root:where(.theme-dark)', 'equal specificity'],
    forbidden: ['html.theme-dark'],
  },
  {
    path: '/css/trivia/css-custom-properties',
    expected: [':root:where(.theme-dark)', 'later source order wins'],
    forbidden: ['manual html.theme-dark override'],
  },
  {
    path: '/react/trivia/react-useeffect-vs-uselayouteffect',
    expected: ['does not provide a pre-paint guarantee', 'interaction-caused effect before paint'],
    forbidden: ['useEffect runs after paint and is non-blocking'],
  },
  {
    path: '/vue/trivia/vue-watch-vs-watcheffect-differences-infinite-loops',
    expected: ['suppresses a direct synchronous self-trigger', 'watch(count'],
    forbidden: ['This mutation retriggers the effect'],
  },
  {
    path: '/angular/trivia/angular-template-driven-vs-reactive-forms-which-scales',
    expected: ['Stable Signal Forms are a production option in Angular 22'],
    forbidden: ['experimental modern forms direction'],
  },
  {
    path: '/react/interview-questions',
    expected: ['does not provide a pre-paint guarantee'],
    forbidden: ['useEffect runs after the browser has painted the committed UI'],
  },
  {
    path: '/vue/interview-questions',
    expected: ['suppresses a direct synchronous self-trigger', 'Why can this watch callback recurse forever?'],
    forbidden: ['Why can this watcher loop forever?'],
  },
  {
    path: '/angular/interview-questions',
    expected: ['stable and production-ready in Angular 22', '@for (user of users; track user.id)'],
    forbidden: ['experimental modern forms direction', '*ngFor="let user of users; trackBy: trackUser"'],
  },
  {
    path: '/html/trivia/html-clickable-image',
    expected: ['anchor without href is not a hyperlink', 'rel="noopener noreferrer"'],
    forbidden: ['The <a> tag defines a hyperlink'],
  },
  {
    path: '/html/coding/html-links-and-images',
    expected: ['anchor without href is not a hyperlink', 'anchor with a real href and a clear accessible name'],
  },
  {
    path: '/html/interview-questions',
    expected: ['anchor without href is not a hyperlink', '<a href="/pricing"><img alt="arrow"></a>'],
    forbidden: ['<a><img alt="arrow"></a>'],
  },
  {
    path: '/html-css/interview-questions',
    expected: ['anchor without href is not a hyperlink', '<a href="/pricing">'],
  },
  {
    path: '/javascript/coding/js-shallow-clone',
    expected: ['custom own enumerable string properties', 'own enumerable symbol properties'],
  },
  {
    path: '/javascript/coding/js-escape-html',
    expected: ['assign textContent instead', 'not a sanitizer'],
    forbidden: ['safe for any HTML context'],
  },
  {
    path: '/javascript/coding/js-implement-bind',
    expected: ['detected with new.target', 'not a complete Function.prototype.bind polyfill'],
    forbidden: ['exactly like native bind'],
  },
  {
    path: '/javascript/coding/js-implement-instanceof',
    expected: ['Invalid ordinary constructor inputs throw TypeError', 'Custom Symbol.hasInstance'],
  },
  {
    path: '/javascript/coding/js-create-deferred-promise',
    expected: ['const adopted = createDeferred()', "await adopted.promise; // 'ok'"],
  },
  {
    path: '/javascript/coding/js-debounce',
    expected: ['const sayHello = debounce', 'sayHello()'],
  },
  {
    path: '/javascript/coding/js-take-latest',
    expected: ['identity-guarded', 'Completed calls are therefore not aborted later'],
  },
  {
    path: '/javascript/coding/js-stream-to-text',
    expected: ['releaseLock()', 'finally'],
  },
  {
    path: '/javascript/coding/js-fetch-json-timeout',
    // The question page no longer inlines the solution source; the corrected
    // model lives in the requirements text instead.
    expected: ['signal already aborted: reject immediately', 'clearTimeout'],
  },
  {
    path: '/react/coding/react-autocomplete-search-starter',
    expected: ['Clear old options immediately', 'outside pointer interaction', 'explicit accessible name', 'mouse, pen, and touch'],
    forbidden: ['Close the dropdown on outside click'],
  },
  {
    path: '/guides/framework-prep/angular-prep-path',
    expected: ['template-driven, Reactive Forms, and stable Signal Forms', 'Angular 22 form'],
  },
] as const;

for (const entry of correctedRouteCases) {
  test(`technical model is corrected on ${entry.path}`, async ({ page }) => {
    await page.goto(entry.path);
    const body = page.locator('body');
    for (const expected of entry.expected) {
      await expect(body).toContainText(expected, { ignoreCase: true });
    }
    for (const forbidden of entry.forbidden ?? []) {
      await expect(body).not.toContainText(forbidden, { ignoreCase: true });
    }
  });
}

