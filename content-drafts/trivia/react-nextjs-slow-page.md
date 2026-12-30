---
title: "How Do You Find Out Why a Next.js Page Is Slow, and Fix It?"
slug: "react-nextjs-slow-page"
family: "trivia"
tech: "react"
audience: "Frontend candidates who are asked how they look into a slow Next.js page, and engineers who have one"
intent: "Say in half a minute how you go about a slow Next.js page, collect the numbers of real visits with useReportWebVitals, find the cause with one tool, and choose the Next.js tool that fits it."
target_words: 1900
primary_keyword: "next js performance optimization"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-29 into cdn/questions/react/trivia.json as a free trivia page."
  - "The example was built and run on 2026-12-29 with next 16.5.3, react and react-dom 19.3.1, zod 4.3.6 and Node 22.24.0, one production build per state of the page, with a stand-in for the booking system that answers after 1.2 seconds. The photo is our own drawing, 3000 by 2000 pixels, 1.25 MB as JPEG."
  - "Measured with next start and headless Chromium 159.0.8154.112 through Playwright: a window of 412 by 823 pixels with 1.75 device pixels, CPU four times slower, 1.6 Mbit/s down, 750 kbit/s up, 150 ms delay, a new browser context for each visit, the picture already converted by a first visit that does not count. One second after the load event the script clicks on the button, and then it goes to another site. The values are what the component on the page sent to its route, nine visits per state, in three rounds over all states. The page names no INP for the example: this series has one for only 14 of the 36 visits, because the script left the page too soon after the click. An earlier series of the same kind on a busier machine had medians of 88 to 120 ms, and an LCP of 9.06, 1.95, 0.86 and 0.84 seconds."
  - "The jump of 0.21 under the first photo is a race. On the calm machine it came in nine of nine visits, on the busy one in five of nine, because the text was painted later there and the size of the photo was already known. An interaction reaches the hook in this Chromium only about a second later, so a test that leaves the page sooner gets no INP."
  - "In the first try, step 3 had no placeholder as high as the form. The form then opened later than half a second after the click, so its jump counted, and the CLS went from 0 to 0.047. The code on the page has the placeholder."
  - "The JavaScript is what the browser loaded before the click, compressed. next analyze gives 81 KB for Zod, while the browser loads 54 KB for the whole form after the click."
  - "Also run with 16.5.3: priority, preload, eager and lazy pictures and one without sizes, with the HTML that comes out; dynamic in a Server Component, where the browser gets Zod although the form is closed; the hook with a function inside the component, which sends FCP, TTFB and LCP again with a new id after every render; a click on a Link, where the LCP of the old page arrives when the address bar already shows the new one; revalidate, use cache and an uncached request outside Suspense with cacheComponents, which stops the build, also for the first version of the page, while the last version builds as a partially prerendered page; logging of fetches in next dev; metric.entries for the element of the LCP; the last version of the page with next dev."
  - "The option experimental.webVitalsAttribution, which the documentation describes, changes nothing for the hook in the App Router in 16.5.3: the metric has no attribution. The page therefore does not name it."
  - "The versions in the text were checked in the npm packages of next 15.5.4, 16.0.0, 16.1.0, 16.2.1, 16.3.0, 16.3.8, 16.4.0 and 16.5.3: navigationURL and the measurement of client navigations are there since 16.4.0. The command next experimental-analyze is there from 16.1 to 16.3, next analyze since 16.4, and neither in 15.5.4 and 16.0.0."
  - "Run after two readers had seen the page: a booking system that answers with an error, where the whole page disappears without an error boundary and only the list with one; revalidate with 3 seconds and 9 seconds without a visitor, where the next visitor still gets the old list; two requests of 1.2 seconds in a row and with Promise.all, with a first byte after 2.6 and 1.3 seconds; a list of 400 slow rows after a click, 872 ms without and 24 ms with a transition; a visitor who leaves before the scripts have run, who sends nothing; and the form with English error texts only. In an app with 16.3.8, a jump on /visit, then a click on a Link to /rules, then another site: LCP, INP and CLS arrive without navigationURL while the address bar shows /rules, and the code on the page stores them under /visit. next/image with a plain address and no width stops next dev with an error, but not next build."
  - "Not run: next/font, next/script, the Performance panel of Chrome DevTools, PageSpeed Insights, Lighthouse and the older @next/bundle-analyzer. What the page says about them comes from the documentation."
  - "nextjs.org and web.dev could not be opened from the session. The documentation of Next.js was read in the installed package, where it is complete. What web.dev says was checked against the parts of its pages that a web search shows. The pages of the competitors were compared in the same way. The limits for good and poor also stand in the web-vitals library inside next 16.5.3. That Safari and Firefox send no CLS comes from the search excerpts of caniuse.com and web.dev."
  - "Internal links point to free pages only: web-performance-optimize-load-time, js-performance-profiling-workflow, js-lazy-loading-intersection-observer, react-code-splitting-module-federation, react-ssr-hydration and react-error-boundaries-what-they-solve."
search_intent: "A frontend candidate wants to know how to look into a slow Next.js page: which numbers to collect with useReportWebVitals, how to find the cause, which Next.js tool fits it, and how to say it in an interview."
reader_promise: "You can say in half a minute how you go about a slow Next.js page, collect the numbers of real visits with one small component, and choose the Next.js tool that fits the cause."
unique_angle: "One small page with three mistakes, built with Next.js 16.5 and measured after every single change, so that the reader sees which change moves which number, and which one moves nothing."
what_this_adds_beyond_basics: "What the documentation and the question lists leave to the reader: an order for looking into a slow page, how the p75 comes out of single visits, and one page with its numbers after every single change, including the change that hardly moves the largest number."
competitor_query: "next js performance optimization"
competitor_review_file: "content-reviews/trivia/react/react-nextjs-slow-page.json"
competitor_takeaways:
  - "The documentation of Next.js is complete for every option, and its production checklist also covers security, metadata and types."
  - "The question list of GreatFrontEnd splits a slow route into data, waiting, JavaScript, hydration, picture and cache."
  - "The tutorial of corewebvitals.io has code for the hook with both routers, with Google Analytics and with sampling."
competitor_gaps:
  - "The documentation prints the numbers of the hook or has a switch over their names. It does not say how to get from single visits to a result, or from a bad number to its cause."
  - "As far as the search shows it, the list of GreatFrontEnd has no way to get the numbers of real visits and no example with numbers."
  - "As far as the search shows it, the tutorial of corewebvitals.io ends when the numbers arrive."
sources:
  - "https://nextjs.org/docs/app/api-reference/functions/use-report-web-vitals"
  - "https://nextjs.org/docs/app/guides/production-checklist"
  - "https://nextjs.org/docs/app/guides/package-bundling"
  - "https://nextjs.org/docs/app/guides/lazy-loading"
  - "https://nextjs.org/docs/app/api-reference/components/image"
  - "https://nextjs.org/docs/app/api-reference/components/font"
  - "https://nextjs.org/docs/app/api-reference/components/script"
  - "https://nextjs.org/docs/app/api-reference/components/link"
  - "https://nextjs.org/docs/app/getting-started/server-and-client-components"
  - "https://nextjs.org/docs/app/getting-started/caching"
  - "https://nextjs.org/docs/app/guides/streaming"
  - "https://nextjs.org/docs/messages/blocking-prerender-dynamic"
  - "https://web.dev/articles/vitals"
  - "https://web.dev/articles/optimize-lcp"
  - "https://web.dev/articles/ttfb"
  - "https://web.dev/articles/lab-and-field-data-differences"
  - "https://developers.google.com/speed/docs/insights/v5/about"
  - "https://developer.chrome.com/docs/web-platform/soft-navigations"
  - "https://caniuse.com/wf-layout-instability"
  - "https://registry.npmjs.org/next"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question is "How do you find out why a Next.js page is slow, and how do you fix it?", or "How do you look into the performance of a Next.js app?". Interviewers do not want a list of tricks. They want to hear an order: what you measure, how you find the cause, and how you check that the change helped.

# Short Answer

I measure first, and then I change one thing at a time.

1. **What do real visitors get?** The hook `useReportWebVitals` gives my function the numbers of each visit, and I store them. I look at the slow visits, not at the average, and at phones and desktops separately.
2. **Why?** I take one page and one bad number. If the main content comes late, I first check whether the server answers late. Then I check the largest picture, and then the JavaScript.
3. **Fix the largest part.** A slow part can come later, or from a cache. `next/image` helps with pictures. Server Components and `next/dynamic` help with JavaScript.
4. **Measure again.** If the number did not move, I take the change out.

Then tell one case of your own, with the number before and after.

# Deeper Explanation

## Which numbers count

*The first three are the Core Web Vitals. TTFB is a part of every LCP.*

| In plain words | Name | Good up to | Poor over | First question when it is bad |
|---|---|---|---|---|
| When does the largest text or picture on the first screen show? | **LCP**, Largest Contentful Paint | 2.5 s | 4 s | Did the server answer late? |
| How long does the page take to react to a click, a tap or a key? Usually the slowest one counts | **INP**, Interaction to Next Paint | 200 ms | 500 ms | Which code runs at that moment? |
| How much does the content jump by itself? | **CLS**, Cumulative Layout Shift | 0.1 | 0.25 | What got its place too late? |
| When does the first byte of the answer arrive? | **TTFB**, Time to First Byte | About 0.8 s | 1.8 s | Which data does the page wait for? |

The value that 75 % of all visits stay within is called the 75th percentile, or p75. A page is good when its p75 is good. This page is about Next.js performance optimization. For the web in general, see [how to optimize the load time](/javascript/trivia/web-performance-optimize-load-time).

## Step 1: collect the numbers of real visits

The hook `useReportWebVitals` works only in a Client Component, so give it a small file of its own. Render `<ReportVisits />` once, in `app/layout.js`.

```jsx
// app/report-visits.js
'use client';

import { useReportWebVitals } from 'next/web-vitals';

// Outside the component, because the hook needs the same function every time
function send(metric) {
  // navigationURL is new in Next.js 16.4. Without it, take the first page
  const address =
    metric.navigationURL ?? performance.getEntriesByType('navigation')[0].name;
  const line = {
    name: metric.name, // such as LCP, INP or CLS
    value: metric.value,
    id: metric.id,
    page: new URL(address).pathname,
    device: matchMedia('(max-width: 767px)').matches ? 'phone' : 'desktop',
  };
  // A beacon is still sent when the visitor leaves the page
  navigator.sendBeacon('/api/visits', JSON.stringify(line));
}

export function ReportVisits() {
  useReportWebVitals(send);
  return null;
}
```

Let your own route `/api/visits` store each line with the date and the version of your app.

- **The same number can come more than once.** For each `id`, keep the last value. Then choose one number, one page and one kind of device, and sort from fast to slow. Of 40 values, the 30th is your p75.
- **Some numbers come late.** LCP comes with the first click or key, or when the tab is hidden. Until then, a larger element can still appear. CLS and INP come when the tab is hidden. By then, the address bar can already show the next page, so the code does not use it. Before Next.js 16.4, all numbers of a visit count for its first page.
- **Some numbers are missing.** Safari and Firefox send no CLS, and Safari before 26.2 also no LCP or INP. Without a click, tap or key, there is no INP. A visitor who leaves before [the JavaScript runs](/react/trivia/react-ssr-hydration) sends nothing.
- **A function inside the component can count one visit several times.** It is new at every render. The hook then starts again and sends the numbers so far with a new `id`.

Without your own code, PageSpeed Insights shows what Chrome users got in the last 28 days, if the page has enough of them.

## Step 2: one page, one number, one tool

Run `next build` and `next start`. In the Performance panel of Chrome DevTools, slow down the processor (CPU) and the network. Then record the page load.

*One row for each bad number.*

| Bad number | Where to look | What it tells you |
|---|---|---|
| LCP | Performance panel, LCP | Which element is the largest, and where its time goes: first byte, wait before the download, download, wait until it is shown |
| TTFB | The list of routes that `next build` prints | `○` was made by the build, `◐` only in part. `ƒ` is made for every visit, so one slow request can make every visitor wait |
| INP | A [performance profile](/javascript/trivia/js-performance-profiling-workflow) of that one click | Which function keeps the browser busy |
| CLS | Performance panel, layout shifts | Which element moved, and when |
| A lot of JavaScript | `npx next analyze`, in 16.1 to 16.3 `npx next experimental-analyze` | How large each package is, and which file imports it |

- **Which request is slow?** Set `logging: { fetches: { fullUrl: true } }` in `next.config.js`. Then `next dev` prints the time of each `fetch` on the server.
- **New projects set `cacheComponents: true`.** Then a page can mix ready parts with parts made for each visit. `next build` stops when an uncached request stands outside `<Suspense>`. Our example does not use this setting.

# Example

## Example: one page with three mistakes

An observatory has a page `/visit` with a photo, the free places of the next evenings, a booking form and a few rules. The booking system needs 1.2 seconds to answer. The form checks its fields with the library Zod, which brings error texts in 49 languages.

```jsx
// app/visit/page.js
import { VisitPage } from './visit-page';

export default async function Page() {
  const response = await fetch('http://localhost:4300/evenings', {
    cache: 'no-store',
  });
  return <VisitPage evenings={await response.json()} />;
}

// app/visit/visit-page.js
'use client';

import { useState } from 'react';
import { BookingForm } from './booking-form'; // checks the fields with Zod
import { Rules } from './rules'; // a long text

export function VisitPage({ evenings }) {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <h1>Evenings at Dark Hill</h1>
      <img src="/sky.jpg" alt="The dome under the Milky Way" />
      <h2>Free places</h2>
      <ul>
        {evenings.map(({ day, free }) => (
          <li key={day}>
            {day}: {free}
          </li>
        ))}
      </ul>
      <button onClick={() => setOpen(true)}>Book a place</button>
      {open && <BookingForm />}
      <Rules />
    </main>
  );
}
```

We changed the page in three steps. After each step, a test browser loaded it nine times with an empty cache. The table shows the medians. INP is not in it: one click by a test browser says little about real clicks.

*Next.js 16.5.3 with next start. Chromium 159, 412 pixels wide, pixel density 1.75, CPU slowed down 4 times, 1.6 Mbit/s, at least 150 ms per request. The server had already made the small picture.*

| State of the page | TTFB | LCP | CLS | JavaScript before the click, compressed |
|---|---|---|---|---|
| Before | 1.22 s | **8.77 s** | **0.21** | 197 KB |
| 1. The photo with `next/image` | 1.23 s | **1.94 s** | 0 | 204 KB |
| 2. The list in `<Suspense>`, the page as a Server Component | **0.15 s** | **0.86 s** | 0 | 202 KB |
| 3. The form loads after the click | 0.15 s | 0.86 s | 0 | **150 KB** |

**Step 1, the photo.** Of the 8.8 seconds, 7.4 are the download of the photo. The file has 1.25 MB, but its space on the screen is only 380 pixels wide. `next/image` sends a version that fits, here 25 KB. The import also gives it the size of the photo. With `max-width: 100%; height: auto` in the CSS, the browser reserves the height, and nothing jumps.

**Step 2, the slow request.** Now the TTFB is 1.23 of the 1.94 seconds. The heading and the photo do not need the list, so they should not wait for it. The content also moves into `page.js`, because an `async` component like `FreePlaces` must be a Server Component:

```jsx
// app/visit/page.js
import Image from 'next/image';
import { Suspense } from 'react';
import { BookButton } from './book-button';
import { Rules } from './rules';
import sky from './sky.jpg'; // moved here from public/

export default function Page() {
  return (
    <main>
      <h1>Evenings at Dark Hill</h1>
      <Image
        src={sky}
        alt="The dome under the Milky Way"
        sizes="(max-width: 800px) 100vw, 800px"
        loading="eager"
        fetchPriority="high"
      />
      <h2>Free places</h2>
      <div className="places">
        <Suspense fallback={<p>Asking the booking system…</p>}>
          <FreePlaces />
        </Suspense>
      </div>
      <BookButton />
      <Rules />
    </main>
  );
}

async function FreePlaces() {
  const response = await fetch('http://localhost:4300/evenings', {
    cache: 'no-store',
  });
  const evenings = await response.json();
  return (
    <ul>
      {evenings.map(({ day, free }) => (
        <li key={day}>
          {day}: {free}
        </li>
      ))}
    </ul>
  );
}
```

- **Reserve the space.** In the CSS, `.places` has a `min-height` for six evenings, so nothing jumps when the list arrives.
- **Plan for errors.** Put an [error boundary](/react/trivia/react-error-boundaries-what-they-solve) around `FreePlaces`. Without one, a failing booking system made our whole page disappear.
- **A cache is risky here.** With `next: { revalidate: 60 }` instead of `cache: 'no-store'`, nobody waits. But after a quiet night, the first visitor sees the free places of yesterday.

**Step 3, the form.** `next analyze` shows that Zod is the largest package that does not belong to Next.js. Every visitor loads it, but only the form needs it:

```jsx
// app/visit/book-button.js
'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

// The browser loads this file, and Zod with it, only when the form is shown
const BookingForm = dynamic(
  () => import('./booking-form').then((file) => file.BookingForm),
  // .form-space has the height of the form, so nothing jumps when it arrives
  { loading: () => <p className="form-space">Opening the form…</p> },
);

export function BookButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Book a place</button>
      {open && <BookingForm />}
    </>
  );
}
```

Visitors who do not book load 52 KB less. But TTFB, LCP and CLS stay the same, and the form needs a full second to open instead of 0.2. So keep this step only if few visitors book, or if the INP of real visits gets better. A better way is to stay at step 2 and remove the languages that nobody needs. English alone saves 27 KB there, and the form opens as fast as before.

## Checklist: the cause decides the tool

*Change one thing at a time.*

| Cause | Tool | It does not help when |
|---|---|---|
| The whole page waits for one slow request | `<Suspense>` around the part that needs it. The rest is sent first | The slow part is itself the largest element, or a layout above still waits |
| Requests wait for each other | Start them together, with `Promise.all` | One needs the answer of another |
| Every visit asks for the same data | `fetch(url, { next: { revalidate: 60 } })`. With `cacheComponents: true`, `'use cache'` and `cacheLife('minutes')` | Each visitor needs other data, or an old value does harm |
| A large picture, or one without a size | `next/image` with `sizes`. The size comes from an import, or from `width` and `height`. For the most important picture also `loading="eager"` and `fetchPriority="high"` | The largest element is a text. Then it only stops the jumps |
| Too much JavaScript | Server Components, with `'use client'` only on the small part that needs state or events | The server answers late |
| A large library that few visitors need | `next/dynamic`, called in a Client Component. In a Server Component, it does not [split the code](/react/trivia/react-code-splitting-module-federation) | Everybody needs it at once. Then it only comes later |
| A click reacts slowly | `startTransition` for the part of the screen that may change later | One single function runs for long. React cannot interrupt it |
| The text jumps when the font arrives | `next/font`. It makes the fallback font match the new one | Something else jumps |
| Scripts of other companies | `next/script` with `strategy="lazyOnload"` | The script itself is slow. It can still delay a click |
| The next page opens slowly | `<Link>`. In production, it loads visible links ahead | It is the first page of the visit. Without `cacheComponents`, a page made for every visit (`ƒ`) also needs a `loading.js` |

# Common Pitfall

- **"Lighthouse gives 98 on my laptop, so the page is fast."** That is one simulated visit. Nobody clicks, so there is no INP. Real visitors often come from far away, scroll and click. Use Lighthouse to look for causes.
- **Measuring `next dev`.** In another test with the last version of our page, it sent 843 KB of JavaScript instead of 150 KB.
- **`'use client'` at the top of the page.** The code of everything that this file imports goes to the browser as well, in our example Zod and the rules. Server Components that are passed in, for example as `children`, do not bring their code along.
- **Loading the most important picture [lazily](/javascript/trivia/js-lazy-loading-intersection-observer).** `next/image` does that unless you say otherwise. `loading="eager"` starts the download at once, and `fetchPriority="high"` puts it before other files. Without them, our LCP went from 0.86 to 1.16 seconds.
- **Forgetting `sizes`.** Then Next.js takes the full width of the picture. In another test, our browser loaded 676 KB instead of 25 KB, and the LCP went up to 4.6 seconds.

# Follow-Up

**"How do you know that your change helped?"** I compare the p75 of the same page and the same kind of device before and after the release. I wait until it hardly changes from day to day. No other number should get worse.

# Incident Card

**The Cinema Page With the Late Heading.** On phones, a typical slow visit to the program page of a cinema has an LCP of 5.2 seconds and a TTFB of 3.9 seconds. The largest element is the heading. The page also has a seat map. The page component waits for the free seats of all films before it returns anything. The team has time for one change this week. Which one?

- Load the seat map with next/dynamic after the first click, so that the browser gets less JavaScript before it shows the heading.
- Move the request for the seats into a component of its own inside Suspense, so that the heading is sent first. (correct)
- Show the film posters with next/image and the right sizes, so that the heading does not wait for large files.

Not quite. Of the 5.2 seconds, 3.9 pass before the first byte arrives, mostly because the page waits for the seats. Less JavaScript or smaller posters can only shorten the 1.3 seconds after that. Reread Example: one page with three mistakes.
