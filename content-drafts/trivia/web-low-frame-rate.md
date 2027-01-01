---
title: "Low frame rate: how do you find out why a page stutters?"
slug: "web-low-frame-rate"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked what the frame rate says about a page or what to do when a page stutters, and developers who want to find the cause before they change code"
intent: "Say in half a minute what the frame rate tells you and what it hides, find the part that takes the time in a recording, and choose the cure that fits."
target_words: 1950
primary_keyword: "low frame rate"
status: "converted"
notes_for_conversion:
  - "Written on 2027-01-01 for cdn/questions/javascript/trivia.json as a free trivia page. js-request-animation-frame has the place of the callback in a frame, css-hardware-acceleration the cheap properties and the layers, js-repaint-reflow the two stages, js-single-threaded long tasks and how to split them, web-core-web-vitals the INP, js-performance-profiling-workflow profiling in general, js-garbage-collection-and-gc-pauses the collector, react-virtualized-list-recycling long lists. This page links six of them and repeats none. web-canvas-vs-svg-vs-dom is being written at the same time, so canvas is not mentioned here."
  - "The three parts were built and recorded on 2027-01-01 in Chromium 159.0.8154.112 through Playwright, in a real window on a virtual screen (Xvfb, 60 Hz), on one computer with 4 cores and without a graphics card. Emulation.setCPUThrottlingRate 4 slows down the main thread, not the threads that fill the pixels: the wind moved 27 times per second with it and 26 without. Made-up data: 400 boats, 3 hours, one GPS point every 10 seconds, so 400 x 1,079 legs. The map shows the first 150 boats."
  - "Each recording is a trace of the browser while the slider is pulled, the wind drifts or the logbook scrolls for 2.8 seconds. Counted are the two seconds after the first 0.6. Pictures on the screen are the DrawFrame events of the page. For the labels and the wind they are also the changes. For the text, a MutationObserver counted the changes. Four recordings per version count, 18 of 80 were left out, because the processors were less than 70 percent idle right before them."
  - "The names of DevTools were read in the DevTools of this Chromium, also the line GPU, which this computer cannot show. We opened the real panel and recorded all three parts and the quiz. Line Frames: white is idle, green complete, yellow partially presented, red dropped (read in the code of the panel). In recording 3, this line was green in four recordings out of four, with boxes up to 267 ms long in the last one, although the live frame counter drew most of its lines in yellow. So the two tools do not count the same."
  - "Frame counter in recording 3: 60.0 fps with mostly yellow lines. The meaning of blue, yellow and red is from the DevTools documentation (search excerpt). Bottom-up of a long task in recording 3: distance 90.1 percent, showDistance 6.1 percent of its own time."
  - "Page that stands still: no picture in three seconds, also not while a loop with requestAnimationFrame counted about 60 calls per second. Test page with 20 ms of script for each picture: 48 pictures per second in three runs, with 40 ms 25 in three runs. So every picture needs the next free turn, but the work is not rounded up to whole turns. The times come from the browser on a virtual screen, not from a camera in front of a real one."
  - "INP: durations of the Event Timing API for the press and the release of the mouse at the slider of recording 1, and for 21 keys pressed in the lower half of the logbook while it scrolled (168 to 368 ms, with two or three runs of the loop before the next picture). That scrolling does not count is from web.dev and MDN (search excerpts)."
  - "Price of layers: with 1, 30, 60 and 120 moving layers as large as the map, a test page drew 60, 10, 6 and 3 pictures per second, without any paint and with an almost idle main thread. This computer has no graphics card, so the numbers are higher elsewhere."
  - "Slow server: rows that fetch their text for 0.6 seconds or longer stayed empty, while the page drew 60 pictures per second."
  - "Quiz: the strip with 365 days was built and dragged in all three ways, processor slowed down 4 times. Before: 2 pictures per second. With will-change on each day and with the loop in requestAnimationFrame: also 2. With the days worked out from the offset: 27 and 34 on a busy computer, 55 to 58 on a quiet one. One transform on a wrapper around all days: 59 and 60, and the main thread worked 706 instead of 1,251 ms in two seconds (medians of three). The times in the text are from the Summary of the real panel: 2,467 ms Rendering, 325 ms Scripting, 9 ms Painting, 41 ms System in 3,029 ms."
  - "Without white-space: nowrap, 116 of 150 labels broke into two lines near the edge in the first version of recording 1. A scrollTop of -10 gave NaN km without Math.max and 0 km with it. Safari itself was not tried: its negative scrollTop is from MDN (search excerpt). The old loop and the sums gave the same text at 300 random places."
  - "A wheel listener that is not passive and takes 300 ms left 104 pictures while the logbook scrolled, a passive one 126, none at all 124. That the browser has to wait for such a listener is from developer.chrome.com (search excerpt)."
  - "Main thread kept busy for 900 ms, real mouse wheel and real key through the X server: without a listener and with a passive one, the logbook went on scrolling (23 or 24 pictures), with a wheel listener that is not passive and with the key Page Down no picture came until the loop had ended. Touch events through the DevTools protocol: a touchstart or touchmove listener of 300 ms that is not passive held back the first picture for more than 300 ms, without a listener it came after 31 ms, with a passive touchmove after 29 ms. The same test could not show the difference for a passive touchstart (317 ms)."
  - "Layouts inside one call of the printed showBoats: 150, counted in a trace. A 151st comes before the picture when the last label was moved to the left side. One label moved 30 times: left 29 layouts and 30 pixel tasks, transform without a layer of its own no further layout but 29 pixel tasks, with a layer neither. That the line GPU also holds the work for layers was not seen here."
  - "Long frames hold more than the script: in recording 3, up to 32 ms passed between the start of the frame and its turn to draw. The printed sample is a frame without this wait."
  - "Garbage collection: a scroll handler that created up to 65,200 objects per event spent 19 ms of 4 seconds in Minor GC. So the page calls it one possible part, not a usual one."
  - "developer.chrome.com, web.dev, developer.mozilla.org, caniuse.com, w3.org and greatfrontend.com cannot be opened from the work machine. Checked against search excerpts on 2027-01-01: long-animation-frame in Chrome and Edge since 123, not in Firefox and not in Safari up to 27, entries for frames longer than 50 ms, INP without scrolling, will-change as a last resort."
  - "Firefox, Safari, a phone, a screen with 120 Hz and a computer with a graphics card were not tried. The follow-up on 120 Hz is a calculation."
search_intent: "A frontend candidate is asked what the frame rate says about a page, or what to do when a page runs at a low frame rate, and wants to name the steps, the tools and the usual causes."
reader_promise: "You can say in half a minute what the frame rate tells you and what it hides, find the part that eats the time in a recording, and choose the cure that fits it."
unique_angle: "Three stuttering parts of one page, each recorded before and after its cure in Chromium 159. In one of them, the frame counter says 60 while the page lags."
what_this_adds_beyond_basics: "What a list of tips leaves out: a frame counter that says 60 while the page lags, a counter in requestAnimationFrame that runs while nothing is drawn, the usual first ideas measured on a real fault, and what long-animation-frame cannot see."
competitor_query: "low frame rate web page how to debug jank interview question"
competitor_review_file: "content-reviews/trivia/javascript/web-low-frame-rate.json"
competitor_takeaways:
  - "The tutorial of Chrome DevTools leads step by step through one recording of a stuttering page, from the frame chart to the line of code."
  - "web.dev explains the stages from script to compositing and which changes skip a stage."
  - "GreatFrontEnd says to measure first, to read before you write and to use will-change only for a short time."
competitor_gaps:
  - "The excerpts of the tutorial follow one cause, forced layout. Paint and a slow scroll handler are not recorded there."
  - "The excerpts of web.dev show no page measured before and after."
  - "The excerpts of GreatFrontEnd list techniques and do not say how to find out which one a page needs."
sources:
  - "https://developer.chrome.com/docs/devtools/performance"
  - "https://developer.chrome.com/docs/devtools/rendering/performance"
  - "https://developer.chrome.com/docs/web-platform/long-animation-frames"
  - "https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongAnimationFrameTiming"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing"
  - "https://caniuse.com/mdn-api_performancelonganimationframetiming"
  - "https://www.w3.org/TR/long-animation-frames/"
  - "https://web.dev/articles/rendering-performance"
  - "https://web.dev/articles/inp"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTop"
  - "https://developer.chrome.com/blog/scrolling-intervention-2"
  - "https://developer.mozilla.org/en-US/docs/Web/CSS/will-change"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "What does the frame rate tell you about a page?" Or it comes as a case: "The page stutters. How do you find out why, and with which tools?"

# Short Answer

**The frame rate is the number of new pictures (frames) per second.** It is a first hint whether scrolling, dragging and animations look smooth. At 60 Hz, the screen is ready for a new picture every 16.7 ms, at 120 Hz every 8.3 ms.

**It hides two things.** Three seconds with 55 pictures per second on average can contain a pause of a quarter of a second. And a list can scroll with 60 while the code of the page is far too slow.

**So I look at the longest frames and find the part that eats the time.** I repeat the stutter with a CPU slowdown or on a real phone, and record it in the Performance panel. There I see whether script, layout, paint or something else takes the time.

**I change one thing and measure again,** in the same way.

# Deeper Explanation

## What has to happen for one picture

When your code or a style changes the page, the main thread runs the code, works out styles and layout, and prepares the paint. Other threads fill the pixels. In the end, the **compositor**, a thread of its own, puts the finished layers together. A layer is a part of the page with its own picture.

- **Not every change needs every step.** A new `left` needs layout, paint and compositor, a new `background-position` only paint and compositor. `transform` and `opacity` need only the compositor if the element has a layer of its own. Without one, they save only the layout.
- **Too late means a gap.** At 60 Hz, one turn is 16.7 ms. One picture that needs 20 ms misses its turn, and the old one stays for two turns, 33 ms. This is a dropped frame. Visible stutter of this kind is called **jank**.
- **Many late pictures do not halve the rate.** Chromium starts the next one at once. With 20 ms for each, our test page drew 48 per second, and not 30. So at 60 Hz, most stay for one turn and some for two.
- **A page that stands still draws nothing.** So a low frame rate means something only while something moves.

## The way to the cause, in six steps

1. **Reproduce it.** On which device, with how much data, after which action?
2. **Record it.** Take the production build and a window without extensions. In the Performance panel of Chrome, click the gear at the top right and set CPU to "4× slowdown". Press Record, repeat the action, stop. This slows down only the main thread. For paint and layers, use a real phone.
3. **Look at the longest frames.** In the line "Frames", look for wide boxes, also green ones. Red ones were dropped, yellow ones lack a part, white ones are idle. In the line "Main" below it, a red corner marks only tasks of more than 50 ms.
4. **Name the part.** The tab "Summary" at the bottom adds up the time of the main thread by color. For the function, click a long task and open the tab "Bottom-up" next to it.
5. **Change one thing,** the one that fits this part.
6. **Measure again,** several times. If the number did not clearly move, take the change back.

*What the recording shows, and what usually helps.*

| Part | How you see it | What usually helps |
|---|---|---|
| Script | Mostly yellow, "Scripting" | Do less, do it once, [split the work](/javascript/trivia/js-single-threaded), or move it to a [Web Worker](/javascript/trivia/js-web-workers-basics) |
| Styles and layout | Mostly purple, "Rendering". On the left, "Insights" often lists "Forced reflow" (reflow means layout) | Read sizes first, write afterwards, touch fewer elements |
| Paint | The line "Thread pool" is full, with a graphics card the line "GPU". Paint flashing shows green | Move finished layers, paint smaller areas, fewer large shadows and blurs |
| Layers | "Main" has little to do, Paint flashing shows nothing, Layer borders shows many or large layers. "GPU" can be full here too | Fewer and smaller [layers](/css/trivia/css-hardware-acceleration) |
| Memory | Many entries "Minor GC" or "Major GC" while something moves | Create fewer objects per frame, see [garbage collection](/javascript/trivia/js-garbage-collection-and-gc-pauses) |
| Waiting for data | Even frames, but empty rows, and open requests in the Network panel | It only looks like stutter. Load earlier, or show a placeholder |

# Example

## Recording 1: the same layout, again and again

A sailing club shows the replay of a race with 400 boats. A slider changes the time, and the names of the first 150 (`boats` in the code) move over the map. Each label has `position: absolute` and `white-space: nowrap`, and starts at its boat. Where it does not fit, it moves to the left side of the boat:

```javascript
time.addEventListener('input', showBoats);

function showBoats() {
  for (const boat of boats) {
    const { x, y } = positionAt(boat, time.value);
    boat.label.style.top = `${y}px`;
    boat.label.style.left = `${x}px`;
    if (x + boat.label.offsetWidth > map.clientWidth) {
      boat.label.style.left = `${x - boat.label.offsetWidth}px`;
    }
  }
}
```

The labels moved only 11 times per second.

**Which tool showed it?** The Summary was mostly purple, and "Insights" listed "Forced reflow". The code moves a label and then asks for `offsetWidth`. To answer, the browser has to do the layout at once. This is a **forced layout**. Many in a row are called **layout thrashing**. Each picture needed about 150 layouts, one for each label.

**The cure:** on one line, a name keeps its width. So we measure once, before anything moves:

```javascript
let mapWidth;
function measure() {
  mapWidth = map.clientWidth;
  for (const boat of boats) boat.labelWidth = boat.label.offsetWidth;
}
measure();

time.addEventListener('input', showBoats);

function showBoats() {
  for (const boat of boats) {
    const { x, y } = positionAt(boat, time.value);
    const fits = x + boat.labelWidth <= mapWidth;
    boat.label.style.top = `${y}px`;
    boat.label.style.left = `${fits ? x : x - boat.labelWidth}px`;
  }
}
```

Now each picture needs one layout. Call `measure()` again when a web font arrives or the map changes its size. With `transform` instead of `left` and `top`, the labels need no layout at all.

## Recording 2: a large drawing, painted for every picture

Behind the boats, the wind drifts over the map. `wind.svg` has 3,000 small arrows, is 1,200 pixels wide and repeats:

```css
.wind {
  position: absolute;
  inset: 0;
  background: url(wind.svg);
  animation: drift 20s linear infinite;
}
@keyframes drift {
  to { background-position-x: 1200px; }
}
```

Without a graphics card, the wind moved only 27 times per second, and no JavaScript was running.

**Which tool showed it?** The line "Thread pool" was full: these threads fill the pixels. The Summary was mostly empty, because it counts only the main thread. Its largest part was green, "Painting". With **Paint flashing**, the whole map was green all the time. For each new `background-position`, the browser draws the arrows again.

**The cure:** paint once, then move the finished layer. An animation of `transform` gets a layer of its own. The element is now one drawing wider than the map, and the map has `overflow: hidden`:

```css
.wind {
  position: absolute;
  inset: 0 0 0 -1200px;
  background: url(wind.svg);
  animation: drift 20s linear infinite;
}
@keyframes drift {
  to { transform: translateX(1200px); }
}
```

The price is memory for a layer of 2,400 × 640 pixels.

## Recording 3: a long loop behind each scroll event

Below the map is a logbook. One pixel of it is one second of the race. While you scroll, a text beside it shows how far all 400 boats have sailed. `legs` has 431,600 entries, one for each boat and every ten seconds, in the order of time:

```javascript
log.addEventListener('scroll', showDistance);

function showDistance() {
  const second = log.scrollTop;
  let km = 0;
  for (const leg of legs) {
    if (leg.second > second) break;
    km += distance(leg.from, leg.to);
  }
  info.textContent = `${Math.round(km)} km`;
}
```

The text changed only 11 times per second. But the frame counter of Chrome said 60.

**Why?** The compositor scrolls the logbook without waiting for the loop. Only the text and every click have to wait. But with a `wheel`, `touchstart` or `touchmove` listener on the list, without `passive: true`, the compositor waits too. And scrolling with the keyboard goes through the main thread first.

**Which tool showed it?** The line "Main" was full and yellow. The line "Frames" had only 35 boxes in three seconds, all green, but wide. Pictures that only scroll the list were not in it. In "Bottom-up", `distance` took 90 percent of a long task, called by `showDistance`.

**The cure:** add up once, then only look up:

```javascript
const kmUntil = { 0: 0 };
let sum = 0;
for (const leg of legs) {
  sum += distance(leg.from, leg.to);
  kmUntil[leg.second] = sum;
}

log.addEventListener('scroll', showDistance);

function showDistance() {
  const second = Math.max(0, Math.floor(log.scrollTop / 10) * 10);
  info.textContent = `${Math.round(kmUntil[second])} km`;
}
```

The text is the same as before. `Math.max` is for Safari: while a list bounces at the top, `scrollTop` is negative, and the text would be "NaN km". With the slowdown, the sums take 211 ms, once, while the page loads.

## Before and after

*Medians (the middle values) of four recordings in Chromium 159, two seconds each, with the main thread slowed down 4 times. The computer has no graphics card.*

| Recording | Changes per second | Longest time between two changes | Pictures per second |
|---|---|---|---|
| 1, before | 11 | 106 ms | 11 |
| 1, after | 60 | About 20 ms | 60 |
| 2, before | 27 | 43 ms | 27 |
| 2, after | 60 | About 20 ms | 60 |
| 3, before | 11 | 169 ms | 60 |
| 3, after | 60 | About 20 ms | 60 |

**Without the slowdown,** we counted 30 changes per second in recording 1 and 36 in recording 3. So a fast computer hides part of the fault. Recording 2 stayed at 26, because the slowdown never reached the threads that fill the pixels.

## Which tool answers which question?

*The first three are switches in the Rendering tab of Chrome DevTools: the three dots, More tools, Rendering.*

| Tool | What it shows | What it does not show |
|---|---|---|
| Frame rendering stats | Pictures per second, live. Blue lines are complete frames, yellow ones lack a part, red ones were dropped | The cause. In recording 3, it said 60 although the main thread was busy |
| Paint flashing | Green where the page is painted again | How long the paint takes |
| Layer borders | Orange edges around layers | Whether a layer is worth its memory |
| A counter in [requestAnimationFrame](/javascript/trivia/js-request-animation-frame) | How often the main thread got its turn, in every browser | New pictures. It counted 60 per second on a page that stood still |
| `long-animation-frame` | Long frames of real visitors, often with the function that the browser called | Frames up to 50 ms, and the work of other threads |

## Long frames of real visitors

```javascript
new PerformanceObserver((list) => {
  for (const frame of list.getEntries()) {
    console.log(`Long frame: ${Math.round(frame.duration)} ms`);
    for (const script of frame.scripts) {
      const { invoker, sourceFunctionName, duration, forcedStyleAndLayoutDuration } = script;
      console.log(`- ${invoker}, ${sourceFunctionName}: ${Math.round(duration)} ms,`,
        `forced layout ${Math.round(forcedStyleAndLayoutDuration)} ms`);
    }
  }
}).observe({ type: 'long-animation-frame', buffered: true });
```

Recordings 1 and 3 gave such lines:

```text
Long frame: 80 ms
- INPUT#time.oninput, showBoats: 76 ms, forced layout 73 ms

Long frame: 148 ms
- DIV#log.onscroll, showDistance: 147 ms, forced layout 0 ms
```

- **Chrome and Edge have it since version 123.** Firefox and Safari do not (MDN, January 2027).
- **Only frames longer than 50 ms are reported.** With 40 ms of script for each picture, our test page drew about 25 per second and gave not one line.
- **To get the lines to your server,** collect them and call `navigator.sendBeacon()` when the page becomes hidden. A production build has short names, so send `sourceURL` and `sourceCharPosition`.

**Can you take the INP instead?** No. The [INP](/javascript/trivia/web-core-web-vitals) is about the time from an input (click, tap, key) to the next picture. Scrolling and animations do not count, and a drag counts only with its press and its release. In recording 1, both were answered within 120 ms. That is a good INP (up to 200 ms) at 11 pictures per second. But it notices an input that waits. In recording 3, a key took up to 368 ms, because three loops ran before its answer was visible.

## What does not help against a long loop

*Recording 3 again, with the usual first ideas. Medians of four recordings, long frames (over 50 ms) in two seconds.*

| Change | Changes of the text per second | Long frames |
|---|---|---|
| None | 11 | About 20 |
| `will-change: transform` on all elements | 11 | About 20 |
| The loop runs in `requestAnimationFrame` | 11 | About 20 |
| The loop runs at most every 200 ms | 5 | 9 |
| Sums worked out once | 60 | None |

- **`will-change` prepares a layer** for something that will move. It does not make a loop shorter, and layers have a price: with 30 large moving ones, a test page drew only 10 pictures per second (no graphics card).
- **`requestAnimationFrame` chooses the moment, not the length.** The `scroll` event comes at most once per turn.
- **Throttling makes the long frames rarer, but they stay long.** Take it last, when the work cannot get smaller.

# Common Pitfall

- **Trusting the average.** Ask for the longest frame, and for the action during it.
- **Curing before recording.** The cure for paint does nothing for a long loop.

# Follow-Up

**"It is smooth at 60 Hz, but it stutters at 120 Hz. Why?"** There are only 8.3 ms for each picture, and in Chrome, `requestAnimationFrame` calls your code twice as often.

**"The list scrolls smoothly, but parts of it stay empty for a moment. Why?"** The compositor is ahead of the other threads, or the data is still on its way. Make the work for each row smaller. If the list draws [only the rows in view](/react/coding/react-virtualized-list-recycling), let it draw more of them ahead.

# Takeaway

Look at the longest frame, name the part that takes the time, change one thing, and measure again.

# Incident Card

**The Calendar of the Choir.** A choir shows its year as a strip of 365 days. On phones, it stutters while you drag it. In a recording of three seconds, you see 325 ms Scripting, 2,467 ms Rendering and 9 ms Painting. For each day, the drag handler sets a new `left`. Then it asks the same day for `getBoundingClientRect()`, to color it if it is visible. What do you change first?

- Give each day `will-change: transform`. Then it has a layer of its own, and a move costs almost nothing.
- Work out from the drag distance which days are visible. Then the loop only writes. (correct)
- Run the loop in `requestAnimationFrame`. Then it runs once for each picture, and the browser can put the layouts together.

Not quite. The time goes into Rendering, because each `getBoundingClientRect()` after a change forces a new layout. A layer does not prevent this. In `requestAnimationFrame`, the loop still changes and asks 365 times for each picture. Stronger than all three is one `transform` for the whole strip. In our test, the main thread then had about 40 percent less to do than with the best of them. Reread Recording 1.
