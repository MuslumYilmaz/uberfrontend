---
title: "Is JavaScript single-threaded? Why a long loop freezes the page"
slug: "js-single-threaded"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked whether JavaScript is single-threaded or why a long calculation freezes the page, and developers whose loading text never appears"
intent: "Say in half a minute what single-threaded means, explain why the page cannot change during a long task, and break the work up or move it to a worker."
target_words: 1850
primary_keyword: "is javascript single-threaded"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. js-event-loop has the order of tasks and microtasks, js-microtasks-vs-macrotasks the two queues, js-web-workers-basics transfer and errors of workers, js-browser-tabs-processes-threads processes and shared main threads, web-core-web-vitals the INP, js-performance-profiling-workflow the panel, react-concurrent-rendering the transitions of React, js-garbage-collection-and-gc-pauses the pauses of the engine. This page links all eight and repeats none."
  - "The example was built and measured on 2026-12-31 in Chromium 159.0.8154.112 (headless, through Playwright, no slowed processor) on one computer with 4 cores. Data: a drawing of 800 by 500 pixels as the photo and 900 made-up colors."
  - "Five rounds, each version once without and once with a click on Stop after 300 ms, in another order in each round, while the other heavy jobs on the machine were held back. A visit counts only if the processors were idle for at least 20 percent of the time. This was decided before the first round. Nine rounds were planned and five were made, because each one waited long for the machine. Within one version, the total time differed by up to 0.2 s. The worker was measured again in five more rounds after onerror and the reset of Stop were added to its code."
  - "Text shows after and Stop answered after are durations of the Event Timing API for the click, up to the next picture. It counts in steps of 8 ms and reports nothing below 16 ms, so the page says Under 50 ms: that was true in every single visit (32 ms at most). Another run with 30 clicks at random moments for each of three versions: the longest time was 24 ms, the median 16 ms with parts and under 16 ms with the worker. Done after is the time from the click to the change of the text. Long task comes from the longtask observer."
  - "The version with the text first was measured with requestAnimationFrame and a timer behind it. With a plain setTimeout, Working… was drawn after 30 of 30 real clicks, but after 0 of 30 clicks that a timer started with click(). So the page says may."
  - "The second timer of 100 ms ran after 131 ms next to setTimeout (130 to 134 in five visits). A trace shows why: in Chromium, a timer that comes due in the middle of a part is not run right after this part, but after the next one."
  - "New pictures per second are callbacks of requestAnimationFrame during the work. With scheduler.yield the longest gap was a little over 100 ms. That Chromium lets the page wait for its next picture up to about 100 ms there is our observation, no document that we found says it."
  - "Hidden tab: a real window in Xvfb, two tabs, driven without Playwright. Nine seconds after the change of tab, the versions with setTimeout and with requestAnimationFrame were not done, the ones with scheduler.yield, in a background task and in a worker were. In another run of 47 seconds, each pause with setTimeout took one second. The pause of up to a minute is from the blog of Chrome (search excerpt, version 88: hidden for more than five minutes, five timers in a chain, no sound). It was not seen in a run. requestAnimationFrame stands still in hidden tabs by its documentation, and it did in our run."
  - "What still moves: screencast of Chromium during a loop of 2.5 seconds, and real mouse and keyboard events of the X server during a loop of 2 seconds. Animations of transform and of opacity went on both from CSS and from element.animate(). The GIF was looked at only in Chromium. A wheel listener on window did not stop the scrolling, because Chromium treats it as passive there. Touch was not tested."
  - "Worker: after terminate(), a loop that counted in a SharedArrayBuffer went on for 2.0 s in five of five runs, while the page got no more messages. A missing worker file and an error in the worker both reach onerror. A SharedArrayBuffer was there with COOP and COEP, and also with the single header Document-Isolation-Policy, so the page says normally."
  - "Less work: the drawing has 6,589 different colors. With a Map from color to wool, the 500 rows took 23 to 30 ms and gave the same pattern."
  - "React 19.3.1, production build with esbuild, a key press 0.2 s after the start of the transition: 200 components of 5 ms each against one component of 1,000 ms. A loop of 1,000 ms in the callback of startTransition held up the key in the same way as one component."
  - "Node.js 22.24.0: a second visitor waited 0.9 s while a loop of 1 s ran for the first one, and 13 ms when the loop ran in a worker thread. With four long pbkdf2 jobs, fs.readFile and dns.lookup waited until one of them was done, a request over the network did not."
  - "The iframes: same origin 1,007 ms without a new picture during a loop of 1,000 ms, another site (localhost inside a page of 127.0.0.1) 48 ms."
  - "Quiz: the code of the story and the three answers were run with 200 groups of 20 ms. With the first answer (yield and timer), Cancel was answered at once. With the other two it waited 3.5 s. With the third, the text Comparing plans… even came after Done."
  - "web.dev, developer.chrome.com, developer.mozilla.org, caniuse.com, w3.org and greatfrontend.com cannot be opened from the work machine. Checked against search excerpts of these sites on 2026-12-31: a long task has 50 ms or more, longtask only in Chromium browsers, scheduler.yield in Chrome and Edge since 129 and in Firefox since 142, scheduler.postTask in Chrome and Edge since 94 and in Firefox since 142, neither in Safari up to 27, yield takes the priority of the task around it, at least 4 ms for nested timers, fewer timers in inactive tabs, libuv for files and dns.lookup."
  - "Firefox, Safari and a phone were not run. From general knowledge: the reason for one thread on the DOM."
search_intent: "A frontend candidate wants to explain what it means that JavaScript is single-threaded, how it can still be asynchronous, why a long task holds back clicks and changes of the page, and how to break it up."
reader_promise: "You can say in half a minute what single-threaded means, show why a page freezes during a long loop, and choose between a pause, a background task and a worker."
unique_angle: "One button and one second of work, measured in eight versions in Chromium 159. The table shows which pause is no pause, and what each real one costs."
what_this_adds_beyond_basics: "What the usual answer leaves out: a measured proof that awaiting a finished promise is no pause, what gets its turn after each kind of pause, why timers and network answers wait behind scheduler.yield, what happens in a hidden tab, and what still moves on a frozen page."
competitor_query: "is javascript single threaded interview question long task"
competitor_review_file: "content-reviews/trivia/javascript/js-single-threaded.json"
competitor_takeaways:
  - "web.dev explains the main thread, the limit of 50 ms and scheduler.yield with a fallback, and advises pauses by time."
  - "GreatFrontEnd explains the call stack and both queues, and says that microtasks do not let the browser draw."
  - "GeeksforGeeks answers the question itself with the call stack, the callback queue and one timer."
competitor_gaps:
  - "The excerpts of web.dev do not say what happens to timers, network answers and animations while the parts run with scheduler.yield."
  - "The excerpts of GreatFrontEnd show no measured page and no comparison of the pauses."
  - "GeeksforGeeks says nothing about drawing the page, long tasks or ways to split them."
sources:
  - "https://web.dev/articles/optimize-long-tasks"
  - "https://developer.chrome.com/blog/use-scheduler-yield"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/postTask"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout"
  - "https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming"
  - "https://www.w3.org/TR/longtasks-1/"
  - "https://caniuse.com/mdn-api_scheduler_yield"
  - "https://react.dev/reference/react/startTransition"
  - "https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes short: "Is JavaScript single-threaded?" Or it comes from the other side: "Why does a long calculation freeze the page, and what do you do about it?" The usual next step: "If there is only one thread, how can JavaScript be asynchronous?"

# Short Answer

**The code of a page has one thread,** the **main thread**. It has one call stack, the list of the running functions. So it does one thing at a time, and no other code can interrupt it.

**The browser around it has more threads.** They load files, wait for timers and decode pictures. When a file is there or a timer is over, your callback goes into a queue. It runs when the main thread is free.

**The main thread also updates the page.** It draws between two tasks, not in the middle of one. During a loop of one second, no new text appears, and a click has to wait.

**What to do:** do less work, give the browser a turn often, or move the work to a worker. A worker has its own thread.

# Example

## Example: a button that seems to do nothing

A wool shop turns a photo into a knitting pattern. The photo has 800 by 500 pixels, and each pixel becomes one stitch. For each stitch, the code looks for the closest of 900 wool colors: 360 million comparisons. `knitRow(row)` does them for one of the 500 rows.

```html
<button id="make">Make the pattern</button>
<button id="stop">Stop</button>
<p id="info">Ready</p>
```

The first version:

```javascript
// without this line, "stop" would be the built-in function window.stop
const [make, stop, info] = document.querySelectorAll('#make, #stop, #info');

make.addEventListener('click', () => {
  info.textContent = 'Working…';
  for (let row = 0; row < 500; row += 1) knitRow(row);
  info.textContent = 'Done';
});
```

We clicked in Chromium 159, the base of Chrome. The page said "Ready" for 1.1 s, then "Done", and never "Working…". This is the order:

1. The click starts a task. Its first line changes the text, but only in the DOM, not yet on the screen.
2. The loop keeps the main thread busy.
3. The last line changes the text again.
4. The task ends. Only now can the browser draw the page, with the last text.

**How do you find such a task?** A task of 50 ms or more is a **long task**. Paste this into the console of Chrome. It also prints earlier ones. Safari and Firefox report none.

```javascript
new PerformanceObserver((list) => {
  for (const task of list.getEntries()) {
    console.log('Long task:', Math.round(task.duration), 'ms');
  }
}).observe({ type: 'longtask', buffered: true });
```

```text
Long task: 1056 ms
```

The [Performance panel](/javascript/trivia/js-performance-profiling-workflow) shows which function took the time. The [INP](/javascript/trivia/web-core-web-vitals) is about the longest time from a click or key to the next picture. Good is up to 200 ms. Here, the first click takes 1.1 s.

## The trap: await alone is not a pause

Many people split the loop like this, in an `async` function:

```javascript
for (let row = 0; row < 500; row += 1) {
  knitRow(row);
  await Promise.resolve(); // the browser gets no turn here
}
```

We measured one long task of 997 ms, and still no "Working…". After an `await` on a finished promise, the rest runs as a [microtask](/javascript/trivia/js-microtasks-vs-macrotasks). The browser empties their queue before it draws the page or takes the next click. So 500 microtasks are as bad as one loop.

`await fetch(...)` is different. There the code really waits, and the answer arrives in a later task, so "Working…" appears. But every row waits for the network.

## Do the work in parts

First ask whether the work can get smaller. Our test picture, a drawing, has only 6,589 colors. If the code remembers the wool for each color, one second becomes about 25 ms. If that is not enough, split the work with real pauses. A real pause ends the task, and the rest of the work starts in a new one:

```javascript
let stopped = false;
stop.addEventListener('click', () => { stopped = true; });
make.addEventListener('click', makePattern);

async function makePattern() {
  make.disabled = true; // no second run at the same time
  stopped = false;
  info.textContent = 'Working…';
  let start = performance.now();
  for (let row = 0; row < 500 && !stopped; row += 1) {
    knitRow(row);
    if (performance.now() - start > 20) {
      await pause();
      start = performance.now();
    }
  }
  info.textContent = stopped ? 'Stopped' : 'Done';
  make.disabled = false;
}

function pause() {
  if (globalThis.scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve)); // Safari and older browsers
}
```

- **The limit is a time, not a number of rows.** On a slow phone, a row takes longer, but a part still ends after 20 ms and the current row. We stay well below 50 ms, because the answer to a click needs time too.
- **Other code runs in a pause.** So "Stop" works. But a second click on the other button would start a second run, so we disable it. If a row can fail, enable it in a `finally`.

*Medians (the middle values) of five runs in Chromium 159, and of five more with the click. Runs of one version differed by up to 0.2 s. "Text" is "Working…". Both times end with the next picture.*

| Version | Text shows after | Stop, clicked at 0.3 s, answered after | Long task | Done after |
|---|---|---|---|---|
| All rows at once | Never | 0.8 s | 1056 ms | 1.1 s |
| `await Promise.resolve()` after each row | Never | 0.8 s | 997 ms | 1.0 s |
| Text first, all rows in a timer after the next picture | Under 50 ms | 0.8 s | 1084 ms | 1.1 s |
| `setTimeout` after each row | Under 50 ms | Under 50 ms | None | 3.0 s |
| `requestAnimationFrame`, then `setTimeout`, after each row | Under 50 ms | Under 50 ms | None | 8.3 s |
| `setTimeout` after 20 ms of work | Under 50 ms | Under 50 ms | None | 1.2 s |
| `scheduler.yield()` after 20 ms of work | Under 50 ms | Under 50 ms | None | 1.1 s |
| All rows in a worker | Under 50 ms | Under 50 ms | None | 1.0 s |

- **Parts do not make the work faster.** The page only answers in between.
- **Too many pauses cost time.** From about the fifth `setTimeout` in a chain, a browser waits at least 4 ms each time. With 500 pauses, that is two more seconds.
- **A pause until the next picture is long.** `requestAnimationFrame` waits for the next of 60 pictures per second. So 500 rows took 8.3 s.

# Deeper Explanation

## Which pause should you take?

*Chromium 159, 20 ms of work between two pauses. A second timer, set to 100 ms, shows how long other code has to wait.*

| Pause | Take it for | The second timer ran after |
|---|---|---|
| `scheduler.yield()` | Work that the visitor is waiting for | 1.1 s |
| `setTimeout` | The same work, when other code must not wait, or in Safari | 131 ms |
| `scheduler.yield()` in a background task | Work that nobody is waiting for | 110 ms |

The browser has several queues, for example for clicks and timers, and chooses the next one.

- **Yielding has a price.** Clicks and keys come first, then your work goes on. Timers and network answers waited until the end. The page drew only 13 new pictures per second instead of 60, too few for an animation in JavaScript.
- **A timer lets the others in.** Most of what was already waiting comes first. Our second timer came due in the middle of a part, and Chromium ran it only after the next part.
- **A hidden tab slows timers down, to save power.** One `setTimeout` takes about a second, in Chrome later up to a minute. `requestAnimationFrame` stands still, the others and a worker go on.

Start a background task like this. `prepareOtherPhotos` works in parts, and its pauses get the same low priority:

```javascript
const options = { priority: 'background' };
if (globalThis.scheduler?.yield) scheduler.postTask(prepareOtherPhotos, options);
else setTimeout(prepareOtherPhotos); // Safari and older browsers
```

`scheduler.yield()` works in Chrome and Edge since version 129, `scheduler.postTask()` since 94. Firefox has both since 142, Safari 27 has neither.

## A worker: a second thread

A worker is a script with its own thread and memory. Its loop needs no pauses. The page and the worker both load `knit.js`, with `knitRow` and the array `pattern`:

```javascript
// knit-worker.js
let photo, wool; // knitRow reads these two
importScripts('knit.js'); // knitRow and the empty array "pattern"

onmessage = ({ data }) => {
  photo = data.photo;
  wool = data.wool;
  for (let row = 0; row < 500; row += 1) knitRow(row);
  postMessage(pattern);
};
```

```javascript
make.addEventListener('click', () => {
  make.disabled = true;
  info.textContent = 'Working…';
  const worker = new Worker('knit-worker.js');
  worker.postMessage({ photo, wool }); // the worker gets copies
  worker.onmessage = ({ data }) => {
    pattern.set(data); // the result goes into the array of the page
    finish('Done');
  };
  worker.onerror = () => finish('Failed');
  stop.onclick = () => finish('Stopped');

  function finish(text) {
    worker.terminate(); // the page hears nothing more from it
    stop.onclick = null;
    info.textContent = text;
    make.disabled = false;
  }
});
```

- **It cannot touch the page.** A worker has no `document`, because two threads could then change one element at the same time.
- **Messages are copies, and copying takes time on the main thread.** The photo, one array with 1.6 million numbers, took about 1 ms. A list of 400,000 small objects took 90 ms, a long task of its own. Large arrays of numbers can be [handed over without a copy](/javascript/trivia/js-web-workers-basics).
- **It needs time to start.** An almost empty one took 5 ms here. For a few milliseconds of work, it is not worthwhile.
- **A stopped worker may still run.** After `terminate()`, the page gets no more messages. In Chromium, the loop itself went on for up to two seconds.

**Parts or a worker?** Take parts when the work changes the page. Take a worker for a long calculation whose data is quick to copy, like our pattern.

## What still moves while the main thread is busy

*Chromium 159, while a loop ran for two seconds.*

| What | With a busy main thread |
|---|---|
| An animation of `transform` or `opacity` that is already running, from CSS or `element.animate()` | Goes on |
| A CSS animation of `left`, `width` or `background-color` | Stands still |
| An animation that JavaScript moves step by step | Stands still |
| A video, and in Chromium also a GIF | Goes on |
| Scrolling with the mouse wheel | Goes on, except over an element whose `wheel` listener could stop it (no `passive: true`) |
| The blinking cursor, typing, `:hover`, selecting text | Stands still. Typed letters show afterwards |

What goes on is the work of other threads, above all the **compositor**. It moves parts of the page that are already drawn. So a spinner can turn smoothly on a page that answers nothing.

# Common Pitfall

- **"An async function runs in the background."** It starts at once, on the same thread. Our loop in an `async` function blocked the page just as long. So does a loop in `new Promise(...)`.
- **"I put the work into a timer, so nothing freezes."** The text may show first, but the freeze still comes.
- **Forgetting that things change in a pause.** The visitor may load another photo. Check this after each pause, as our loop does with `stopped`.

# Follow-Up

**"If there is only one thread, how can JavaScript be asynchronous?"** Because waiting is not work. `fetch` starts the request and returns at once. The browser waits outside of JavaScript and then puts the rest of your code into a queue. From there, the [event loop](/javascript/trivia/js-event-loop) starts it.

**"Is it the language or the browser?"** Both. The language never interrupts running code to start other code. The browser decides how many threads there are, and a worker is one more. They share no variables, only the memory of a `SharedArrayBuffer`. For that, the server normally sends the headers `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy`.

**"Does every tab have its own thread?"** Usually, but not always. In Chromium on a computer, an iframe from our own server froze with our page. One from another website did not. [Tabs and processes](/javascript/trivia/js-browser-tabs-processes-threads) explains why.

**"Does React solve this?"** Partly. With `startTransition`, React can [stop between two components](/react/trivia/react-concurrent-rendering) and answer a key first, but not inside your own loop. We gave React 19.3 one second of work and pressed a key after 0.2 s. With 200 components, the letter showed after 16 ms, with one slow component after 0.8 s.

**"And in Node.js?"** The same: a long loop blocks all visitors of that process. Move it to a worker thread (`node:worker_threads`). Asynchronous file access and `dns.lookup()` use a few other threads, from the library libuv. Waiting for the network does not.

**"Can a page freeze without a loop?"** Yes. The browser may have to lay out thousands of elements, or the engine cleans up memory, see [garbage collection](/javascript/trivia/js-garbage-collection-and-gc-pauses).

# Takeaway

One main thread runs your code, takes the clicks and updates the page. An `await` on a finished promise is not a pause. Give the browser a real turn often, or use a worker.

# Incident Card

**The Tables of the Wedding.** A page looks for the best tables for 120 wedding guests. It compares 40,000 plans in groups of 200, which takes four seconds. The work has to stay on the main thread. After each group, the code has `await Promise.resolve()`, so that the page can breathe. But the text "Comparing plans…" never appears, and the button "Cancel" answers only at the end. What do you change?

- Wait for scheduler.yield() after each group, and for a timer in browsers without it. (correct)
- Start one promise for each group and wait for all of them with Promise.all, so that the groups run side by side.
- Set the text and the answer to "Cancel" in requestAnimationFrame, so that both come before the next group.

Not quite. Starting a promise runs its work on the same thread, and an await on a finished promise is only a microtask. So all 200 groups still run before the browser draws or takes a click. Promise.all starts no second thread, and requestAnimationFrame runs only when the browser gets a turn. Reread The trap: await alone is not a pause.
