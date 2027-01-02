---
title: "What are Core Web Vitals (LCP, INP and CLS), and how do you improve each one?"
slug: "web-core-web-vitals"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked what web vitals are, how to improve LCP, INP or CLS, or how to follow performance over time"
intent: "Say in half a minute what the three numbers mean and which values are good, find the cause of a bad one with the browser, repair it, and explain why Lighthouse and real visitors differ."
target_words: 2000
primary_keyword: "core web vitals"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. web-performance-optimize-load-time has the critical path and the code for the web-vitals library, js-performance-profiling-workflow the work with a profile, js-repaint-reflow the cost of layout, js-lazy-loading-intersection-observer the script for late pictures, react-nextjs-slow-page the same work in Next.js. This page links all five and repeats none."
  - "The example was built and measured on 2026-12-31 with Node.js 22.24.0 and headless Chromium 159.0.8154.112 through Playwright: a window of 412 by 823 pixels with 1.75 device pixels, processor slowed down 4 times (Emulation.setCPUThrottlingRate), a new browser context for each visit."
  - "The line is simulated by our own HTTP/2 server: 1.6 Mbit/s for all files together, 150 ms before each answer. The answer of the weather service takes 1.2 seconds more, so the notice came after the photo in every visit. It reads the priority header that Chromium sends, and sends the most urgent file first, as HTTP/2 and HTTP/3 servers should. A server that shares the line equally among all files would give a later photo after the repair: about 2.2 seconds in a first trial with the network emulation of Chromium. That trial ran on a busy machine and is not on the page."
  - "Nine visits for each version, in nine rounds, each round in another order, while the other heavy jobs on the machine were held back. First series: ten versions, load average over one minute 1.4 to 7.1 at the end of each round, on 4 cores. After two readers had seen the text, the line with the date formatter got new Date(). So the three versions with this line were measured again in a second series of nine rounds, together with the version before them as a control. Its load average was 1.3 to 2.4. In every visit that counts, the processors of the machine were idle for at least 20 percent of the time. The page takes these three from the second series and all others from the first. This was decided before the second series was looked at. In each visit with INP, one tap on Mornings, after the notice had arrived. The visits without a tap (the lines on lazy loading and on the closed menu) end after the load. The page prints medians."
  - "Photo: our own drawing, 1200 by 800 pixels, JPEG, 180,729 bytes. map.js holds 200 KB of random text (compressed) and does nothing. The closed menu is a hidden nav with six pictures of 24 KB each. Chromium gave the first five of them and the only photo of the normal page the priority u=2, the photo below the menu none, and with fetchpriority high u=1."
  - "The four parts of the LCP: responseStart of the page, startTime of the request for the photo, its responseEnd, and the time of the last largest-contentful-paint entry. INP: the longest duration of an event entry with an interactionId. CLS: the largest group of shifts with less than 1 second between two and at most 5 seconds in all. The time for the complete list comes from a MutationObserver and does not include the drawing."
  - "The jump: 112 pixels are the notice with 96 and its margin with 16 pixels. 112 of 823 is 0.136, and 0.1190 divided by this is 0.874."
  - "Also run in Chromium 159, three times each with the same result: a box 100, 300 and 900 ms after a tap, movement with top, margin-top and transform, a fixed box, a web font that arrives after 900 ms with font-display swap (0.04) and optional (no jump), wheel and hover (no interactionId), a late photo with and without an early tap, and a change of address and content after a tap (one entry soft-navigation, one or two interaction-contentful-paint, no new largest-contentful-paint). Two quick taps, all trips and then mornings, left the 736 morning rows with the check of newest, and 1,858 and 2,058 rows in two runs without it."
  - "The profile of the slow tap named toRow as the function with the most time of its own. The exercise was imitated: a script that keeps the browser busy for 600 ms and code of 40 ms behind the button. The page names the 590, 40 and 10 ms of a made-up visit. Medians of five taps in our imitation: INP 640 ms, 616 ms with pauses in the code of the button, and 48 ms when the script waits for its own button."
  - "Review file: for web.dev and GreatFrontEnd, the verdict on real use was a tie at first. It was changed to ours after lint:shipped-draft-parity had asked for two wins of three. Only search excerpts were read, so this verdict needs a check by a person."
  - "Not run: Lighthouse, PageSpeed Insights, the web-vitals library, the Performance panel, Firefox, Safari and a real phone. None of them is installed here. What the page says about them comes from search excerpts of the documentation."
  - "web.dev, developer.chrome.com, developer.mozilla.org, developers.google.com and greatfrontend.com cannot be opened from the work machine. Checked against search excerpts of these sites on 2026-12-31: the limits for good and poor, p75, phones and desktops apart (web.dev/articles/vitals); INP in the place of FID on 2024-03-12 (web.dev/blog/inp-cwv-launch, Google Search Central); one of 50 interactions left out for INP (web.dev/articles/inp); groups of at most 5 seconds and the 500 ms after an input (web.dev/articles/cls); 28 days and no Chrome on iOS (CrUX methodology); Lighthouse without INP in a normal run."
  - "Soft navigations, from search excerpts of developer.chrome.com and web.dev: in Chrome since 151 (July 2026), experimental numbers in CrUX since autumn 2026 (the blog names the October release, the release notes September), reportSoftNavs in web-vitals since 6.0.0. That Chrome aims to end the experiment in May 2027, if the feedback allows it, is known only from a report of Search Engine Journal on the blog post. Some blogs claim new limits for 2026. No page of Google in the results confirms that, and its pages of October and November 2026 still name 2.5 seconds, 200 milliseconds and 0.1."
  - "Extra visits for the reasons: loading=lazy with and without map.js and a closed menu with lazy pictures, nine visits each. Visits of these three versions on a busier machine, and a first run that ended before the late photo was there, were thrown away and repeated. Medians: 2.28 against 1.23 seconds with map.js, 1.40 against 1.24 without it, 1.23 for the menu with lazy pictures. In the first version, map.js was there at 1.35 seconds, then trips.js built the list for 0.5 seconds, and the photo was asked for 0.1 seconds later. The only photo of the page has the priority header u=2, a photo with loading=lazy has no urgency, and neither have the scripts. A server that ignores the header gives other values."
  - "The console code, three times each: a finger prints only click, a mouse prints pointerup and click with the same duration, the Enter key keydown, keypress and click. A page of text with a web font that arrives after 900 ms, three times each: LCP 28 to 92 ms with swap or optional, 948 to 980 ms with block or without font-display. In the version with pauses, 50 rows were in the list when the first frame was drawn, seven of them on the screen (three visits)."
  - "Also from search excerpts on 2026-12-31: web-vitals reports CLS and INP whenever the page is hidden and starts a new id after a return from the back/forward cache (README), its attribution build has interactionTarget, inputDelay, processingDuration and presentationDelay for INP; PageSpeed Insights shows CrUX and a Lighthouse run and falls back to the whole origin; TBT adds the part of each long task above 50 ms; the Interactions track and the LCP breakdown of the Performance panel; allow pasting in the console."
  - "Safari 26.2 of December 2025 brought LCP and Event Timing, and layout-shift is missing in Safari and Firefox (web.dev blog, caniuse excerpts up to Safari 27 and Firefox 161)."
  - "Internal links point to free pages only: the five neighbours, html-img-srcset and js-web-workers-basics."
search_intent: "A frontend candidate wants to know what LCP, INP and CLS measure, which values are good and why INP replaced FID. They also want to improve each one and explain it in an interview."
reader_promise: "You can say in half a minute what the three numbers mean. You can find the picture, the tap or the jump behind a bad one, and name a repair that fits."
unique_angle: "One small page with one fault for each number. Each repair is measured alone. One of them makes the INP good while the last row of the list comes later."
what_this_adds_beyond_basics: "What the usual lists leave out: 30 lines for the console that name the cause, the four parts of the LCP before and after, what pauses do not repair, when fetchpriority changes nothing, and what counts in single-page apps in December 2026."
competitor_query: "what are core web vitals LCP INP CLS interview question"
competitor_review_file: "content-reviews/trivia/javascript/web-core-web-vitals.json"
competitor_takeaways:
  - "web.dev has the definitions, a guide for each metric and case studies with numbers."
  - "GreatFrontEnd gives short model answers and says that a good answer goes from the number to the cause and then to the repair."
  - "GeeksforGeeks puts the numbers next to other signals of a search engine and shows how to send them to an analytics tool."
competitor_gaps:
  - "In the excerpts of web.dev, no single page takes all three numbers from bad to good."
  - "The excerpts of GreatFrontEnd show no measured page and no code that asks the browser for the cause."
  - "GeeksforGeeks still has FID in its list and in its code, and it adds up all jumps of a visit for CLS."
sources:
  - "https://web.dev/articles/vitals"
  - "https://web.dev/articles/lcp"
  - "https://web.dev/articles/optimize-lcp"
  - "https://web.dev/articles/inp"
  - "https://web.dev/articles/optimize-inp"
  - "https://web.dev/articles/cls"
  - "https://web.dev/blog/inp-cwv-launch"
  - "https://web.dev/articles/fetch-priority"
  - "https://web.dev/articles/lab-and-field-data-differences"
  - "https://searchenginejournal.com/google-experimental-soft-navigation-metrics-crux/592820"
  - "https://developer.chrome.com/blog/self-xss"
  - "https://web.dev/articles/manually-diagnose-slow-interactions-in-the-lab"
  - "https://developer.chrome.com/docs/performance/insights/lcp-breakdown"
  - "https://developers.google.com/speed/docs/insights/v5/about"
  - "https://web.dev/articles/top-cwv"
  - "https://web.dev/articles/tbt"
  - "https://web.dev/articles/vitals-spa-faq"
  - "https://web.dev/blog/crux-experimental-soft-navs"
  - "https://web.dev/blog/lcp-and-inp-are-now-baseline-newly-available"
  - "https://developer.chrome.com/docs/web-platform/soft-navigations"
  - "https://developer.chrome.com/docs/crux/methodology"
  - "https://developer.chrome.com/docs/crux/release-notes"
  - "https://developers.google.com/search/docs/appearance/core-web-vitals"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield"
  - "https://www.npmjs.com/package/web-vitals"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has several forms: what web vitals are, what LCP, INP and CLS mean, or how you improve one of them. The usual next question is: "How do you measure this over time?"

# Short Answer

Core Web Vitals are three numbers from real visits.

- **LCP**, Largest Contentful Paint: when does the largest picture or text show? Good is up to 2.5 seconds. To improve it: a fast server, and the main picture in the HTML.
- **INP**, Interaction to Next Paint: how fast does the page answer a tap, a click or a key? Good is up to 200 milliseconds. To improve it: less JavaScript, and pauses in long work.
- **CLS**, Cumulative Layout Shift: how much does the page jump by itself? Good is up to 0.1. To improve it: keep room for everything that comes late.

At least 75 of 100 visits should stay within each limit. I start with the worst number, find its cause, and change one thing.

# Deeper Explanation

## The three numbers and their limits

*The limits of web.dev, the guide by the makers of Chrome, as of December 2026. Between good and poor, it says "needs improvement".*

| Number | Good | Poor | What counts |
|---|---|---|---|
| **LCP** | 2.5 s or less | Over 4 s | The largest picture or text on the screen, until the first tap, click, key or scroll |
| **INP** | 200 ms or less | Over 500 ms | The slowest tap, click or key of the visit. For every 50 of them, one is left out |
| **CLS** | 0.1 or less | Over 0.25 | Jumps with less than one second between them are added up, for at most five seconds. The worst group is the CLS |

**What is the 75th percentile?** Sort the visits from fast to slow. The value that 75 of 100 visits stay within is the 75th percentile, or p75. The limits are for this value, for phones and computers separately.

**FID or INP?** INP took the place of FID, First Input Delay, in March 2024. FID looked only at the first press of a finger, mouse button or key, and only at the wait before its code started. The slow filter in the example below had a FID of less than 10 ms, but an INP of 272 ms.

# Example

## Example: one page with three faults

A harbour sells boat trips to the seals. The page has a photo, two filter buttons, a list of 1,472 trips and a notice about the weather.

```html
<script src="map.js" defer></script>
<script src="season.js" defer></script> <!-- the trips -->
<script src="trips.js" defer></script>
<main>
  <h1>Boat trips to the seals</h1>
  <img data-src="seals.jpg" width="1200" height="800" alt="Seals on a sandbank">
  <p>Two hours at sea, with a stop at the sandbank. Boats leave from pier 2.</p>
  <button value="all" aria-pressed="true">All trips</button>
  <button value="morning" aria-pressed="false">Mornings</button>
  <ul id="trips"></ul>
</main>
```

`map.js` takes the place of a map library: 200 KB that do nothing. The faults are in `trips.js`. The lines that call `show` at the start and on a tap are left out:

```javascript
// Fault 1: a script loads the photo when it comes into view
const watcher = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    target.src = target.dataset.src;
    watcher.unobserve(target);
  }
});
for (const img of document.querySelectorAll('img[data-src]')) watcher.observe(img);

// Fault 2: a tap on a button builds the whole list again
function show(choice) {
  const found = trips.filter((trip) => choice === 'all' || trip.hour < 12);
  list.replaceChildren(...found.map(toRow));
}

function toRow(trip) {
  const row = document.createElement('li');
  const day = new Date(trip.start).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'long',
  });
  row.textContent = `${day}, ${trip.hour}:30, ${trip.boat}, ${trip.places} places`;
  return row;
}

// Fault 3: the notice goes on top when the weather service has answered
fetch('notice').then((answer) => answer.text()).then((text) => {
  const notice = document.createElement('p');
  notice.className = 'notice';
  notice.textContent = text;
  document.querySelector('main').prepend(notice);
});
```

We repaired one fault at a time:

*Medians (the middle values) of nine visits with Chromium 159, the base of Chrome, on one computer set up as a phone: 412 by 823 pixels, a processor slowed down 4 times, 1.6 Mbit/s. Each answer takes 150 ms, the weather service 1.2 seconds more. In each visit, one tap on "Mornings". Each row keeps the repairs above it.*

| Version of the page | LCP | INP | CLS |
|---|---|---|---|
| Before | **3.03 s** | **272 ms** | **0.119** |
| 1. The photo stands in the HTML | **1.23 s** | 272 ms | 0.119 |
| 2. The filter does less work | 1.24 s | **64 ms** | 0.119 |
| 3. The notice has a place | 1.23 s | 72 ms | **0** |

Here, each repair moved one number and left the others almost alone. First find out which number is bad, and then what is behind it. Paste this into the console of Chrome, and tap or click on something. Chrome may ask you to type `allow pasting` first.

```javascript
const watch = (type, print) =>
  new PerformanceObserver((news) => news.getEntries().forEach(print))
    .observe({ type, buffered: true, durationThreshold: 40 });

watch('largest-contentful-paint', (entry) => {
  console.log('LCP so far', Math.round(entry.startTime), entry.element);
});

watch('event', (entry) => {
  if (!entry.interactionId) return; // not a click, a tap or a key
  const wait = entry.processingStart - entry.startTime;
  const code = entry.processingEnd - entry.processingStart;
  const draw = entry.duration - wait - code;
  console.log(entry.name, entry.duration, [wait, code, draw].map(Math.round), entry.target);
});

watch('layout-shift', (entry) => {
  if (entry.hadRecentInput) return; // the visitor did it
  console.log('Moved', entry.value.toFixed(3), entry.sources.map((source) => source.node));
});
```

On our first version, the console shows this. We shortened the elements to their names:

```text
LCP so far 376 <p>
LCP so far 3044 <img>
Moved 0.119 [<img>, <ul>, <p>, <h1>, <button>]
click 272 [14, 215, 43] <button>
```

`LCP so far` comes again when something larger shows. The last of these lines counts, here the photo. `Moved` shows single jumps, so add up those that belong together. With `buffered`, you also see what happened before the paste.

The three numbers after `click 272` are the wait before the code starts, the code, and the time until the screen changes. A mouse also prints a line for `pointerup`, but only the one for `click` shows your code. Because of `durationThreshold`, taps under 40 ms print nothing.

**Without code:** press Record in the Performance panel of Chrome, tap, and stop. The line "Interactions" shows the same three parts, and "LCP breakdown" the four parts of the LCP.

## LCP: the main picture comes late

The element is the photo. Its time has four parts:

*Where the time of the photo goes, before and after the repair.*

| Part | Before | After | What often makes it long |
|---|---|---|---|
| Until the first byte of the HTML (TTFB) | 0.16 s | 0.16 s | A slow server, a redirect |
| Wait before the download | **1.82 s** | 0.03 s | A script, or `loading="lazy"` |
| Download | 1.03 s | 1.03 s | A file that is too large, a slow server for pictures |
| Until it shows | 0.02 s | 0.01 s | Styles that are still loading, busy scripts |

The wait was the fault. Scripts with `defer` run in their order, so `trips.js` waited for `map.js` until 1.35 s. Then it built the list for 0.5 s, and only then did the photo get its address. **The repair:** the address stands in the HTML, so the browser finds it at once.

```html
<img src="seals.jpg" fetchpriority="high" width="1200" height="800" alt="Seals on a sandbank">
```

- **No `loading="lazy"` for the main picture.** With it, the LCP was 2.28 s. The browser asked for the photo 0.2 s later, and by then `map.js` was ahead of it. In a test without `map.js`, only 0.2 s were lost. Keep it for [pictures far below](/javascript/trivia/js-lazy-loading-intersection-observer).
- **`fetchpriority="high"` helps when other files come first.** Here it changed nothing, because Chromium already gives the only picture a higher priority than these scripts. With a closed menu of six pictures above the photo, the LCP was 2.98 s without it and 1.25 s with it. Lazy loading for the six helped as much. Use `high` for one picture only. The server has to respect it, as ours does.
- **Is the download the long part?** Send a smaller file: a format such as WebP or AVIF, in a size that fits the screen, with [srcset](/html/trivia/html-img-srcset). More is in [load time](/javascript/trivia/web-performance-optimize-load-time).
- **Is the server slow?** Keep finished HTML in a CDN, a cache close to the visitors. The main text and picture should be in this HTML, not built by a script later. [Next.js](/react/trivia/react-nextjs-slow-page) can do this for you.
- **Is the largest element a text?** Then it waits for styles, scripts and often its font. In our test, `font-display: swap` showed it at once.

## INP: the answer to a tap comes late

The console says `[14, 215, 43]`, so the long part is our own code. A [profile](/javascript/trivia/js-performance-profiling-workflow) names the function: `toRow`. `toLocaleDateString` with options is slow, because it prepares the date format again for each of the 736 rows.

**Repair 1: do less.** One formatter is enough for all rows:

```javascript
const dayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short', day: 'numeric', month: 'long',
});

// In toRow:
const day = dayFormat.format(new Date(trip.start));
```

**Repair 2: give the browser a turn.** Some work cannot get smaller. Do it in parts. In the pause after each one, the browser can draw the page and take the next tap.

```javascript
let newest = 0;

async function show(choice) {
  const run = (newest += 1);
  const found = trips.filter((trip) => choice === 'all' || trip.hour < 12);
  list.replaceChildren();
  for (let i = 0; i < found.length; i += 50) {
    list.append(...found.slice(i, i + 50).map(toRow));
    await pause();
    if (run !== newest) return; // somebody has tapped again
  }
}

function pause() {
  if (globalThis.scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve)); // for Safari and older browsers
}
```

*Both repairs, alone and together. The last column is the time from the tap until the last row is in the page, but not yet drawn.*

| Version of the filter | INP | The list is complete after |
|---|---|---|
| Before | 272 ms | 225 ms |
| With pauses | 48 ms | 289 ms |
| One date formatter | 64 ms | 26 ms |
| Both | 32 ms | 65 ms |

The pauses make the number good and show the first 50 rows early, but the last row comes later than before. So first do less, then pause. Without the line with `newest`, a tap on "All trips" and a quick one on "Mornings" gave a list with rows from both.

- **Is the wait the long part?** Then the browser was busy when the tap came, mostly with a script. Load it later, or give it pauses if it is yours.
- **Is it a long calculation?** A [web worker](/javascript/trivia/js-web-workers-basics) can do it beside the page.
- **Is the last part long?** Then the page often changes too many elements at once. Show fewer rows, and read about [reflow and repaint](/javascript/trivia/js-repaint-reflow).
- **Which tap is slow for real visitors?** The library `web-vitals` has a build, `web-vitals/attribution`, that names the button and the three parts of each INP.

## CLS: the page jumps

The notice came late and pushed the page down by 112 pixels. That is 0.136 of the height of the screen. The area where something moved is 0.874 of the screen. One times the other is the value of the jump: 0.119.

**The repair:** the line is there from the start, and only its text changes.

```html
<p class="notice">Today: we are asking the harbour about the weather…</p>
```

```css
.notice { min-height: 6rem; } /* as high as the finished notice on this phone */
```

```javascript
fetch('notice').then((answer) => answer.text()).then((text) => {
  document.querySelector('.notice').textContent = text;
}); // left out: what the line says when no answer comes
```

- **Pictures, videos and ads** need a size before they arrive: `width` and `height`, or a box with a `min-height`.
- **A cookie banner** with `position: fixed` pushes nothing.
- **Fonts:** a web font that arrives late can move the lines. In our test, `font-display: swap` made a small jump, and `optional` made none.
- **Animations** with `transform` do not count. The same movement with `top` or `margin-top` does.
- **After a tap, the page has 500 ms.** A jump in this time does not count, because the visitor asked for it. In our test, a box after 300 ms did not count, and a box after 900 ms did. So show a placeholder at once when the answer is slow. Scrolling does not start these 500 ms.

## Real visits and Lighthouse

*Three places for the numbers. "Field" means real visitors, "lab" means a test.*

| Where | Whose visits | Use it for |
|---|---|---|
| **CrUX** (field), the public data of Chrome. PageSpeed Insights shows it, next to a fresh Lighthouse test | Chrome users who share their data, over 28 days. For a page with few visitors, you see the whole site or nothing. Chrome on the iPhone is not in it | Where you stand. Google uses this data |
| **Your own visitors** (field), with the library `web-vitals` | Everybody whose browser can measure. From Safari (26.2 or newer) and Firefox, you get no CLS | Which page, which button, which version of your app |
| **Lighthouse** (lab) | Nobody. It is one load, by default on a simulated phone | Finding causes, and stopping a bad change before it goes live |

**Why does Lighthouse have no INP?** It usually opens the page, and nobody taps. In its place, it shows TBT, Total Blocking Time: it adds up what each long task takes beyond 50 ms during the load. This is only a hint.

**A library or your own observer?** For real visits, take `web-vitals`. It can report CLS and INP more than once, so keep the last value for each `id`. [This page](/javascript/trivia/web-performance-optimize-load-time) shows the code.

## Single-page apps: what counts after a change of route?

In a single-page app, a script changes the content and the address, and no new page loads. In December 2026, the official numbers still treat this as one long visit. LCP belongs to the first page only. INP and CLS go on, and they count for the address where the visit started.

This is changing. Since version 151, from July 2026, Chrome can notice such a "soft navigation". CrUX now publishes a second, experimental set of numbers that includes them. Chrome aims to end the experiment in May 2027. For your own data, `web-vitals` has the option `reportSoftNavs` since version 6.

# Common Pitfall

- **"Lighthouse shows 100, so our vitals are good."** The score comes from one test load. Your visitors have other phones and connections. They also tap, scroll and see the late jumps.
- **"Our average LCP is 2.15 seconds, so it is good."** Eight visits took 1.1, 1.3, 1.4, 1.6, 1.8, 2.9, 3.4 and 3.7 seconds. The average is low, because the fast visits hide the slow ones. The p75 is the sixth of the eight, 2.9, and that is not good.
- **"INP is the time until the data is there."** It ends when the browser draws the page the next time. A button that looks pressed is enough. So a good INP does not mean that the result came fast.
- **"We repaired it yesterday, and PageSpeed Insights is still red."** Its numbers from real visits cover the last 28 days. Only the Lighthouse part is new. Your own data shows the change sooner.

# Follow-Up

**"How would you follow performance over time?"**

1. **Numbers from real visitors.** I store them by kind of page, by phone or computer, and with the version of the app. Then I look at the p75 of each day.
2. **A limit in CI,** the checks before a change goes live. Lighthouse opens a few pages several times. If the median of LCP, CLS or TBT is over the limit, or the JavaScript is too large, the build fails.
3. **An alert.** It comes when a p75 stays over the limit for some days, not after one bad hour.
4. **One owner.** One person gets the alert and decides what happens next.

**"Which number do you repair first?"** The one that is worst on the pages with the most visits.

**"Do the numbers matter for Google?"** Yes, a little. Google says that its ranking uses them, together with many other signals.

# Takeaway

LCP: is the main thing there? INP: does the page answer? CLS: does it stay still? Take the p75 of real visits, find the element behind the bad number, and change one thing.

# Incident Card

**The Button in the Music School.** On the website of a music school, people book a trial lesson. For phones, the p75 of LCP is 1.9 s, of CLS 0.02 and of INP 640 ms. The slow taps are on the button "Choose a time", in the first seconds of the visit. In a typical one, 590 ms pass before the code behind the button starts. This code needs 40 ms, and the screen changes 10 ms later. A recording shows that a chat from another company starts in this time. What do you change first?

- Split the code behind the button into parts with pauses, so that the browser can answer in between.
- Give the main photo fetchpriority="high". Then the page is ready sooner, and so is the answer to a tap.
- Show a small chat button of our own, and load the chat only when somebody taps on it. (correct)

Not quite. Of the 640 ms, 590 pass before the code behind the button starts. The chat script keeps the browser busy in this time. Pauses in the code behind the button save only a part of its 40 ms. The photo belongs to LCP, and LCP is good already. Reread INP: the answer to a tap comes late.
