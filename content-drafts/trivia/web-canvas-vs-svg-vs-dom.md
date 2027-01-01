---
title: "Canvas vs SVG vs HTML elements: which one draws your data?"
slug: "web-canvas-vs-svg-vs-dom"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked what a canvas is and when it is faster than the DOM, and developers who have to choose canvas, SVG or HTML for a drawing"
intent: "Say in half a minute how canvas differs from SVG and HTML elements, when it is faster, what it costs the user, and choose one for a given case with a reason."
target_words: 2000
primary_keyword: "canvas vs svg"
status: "converted"
notes_for_conversion:
  - "Written on 2027-01-01 for cdn/questions/javascript/trivia.json as a free trivia page. js-request-animation-frame has the frame loop, css-hardware-acceleration the layers, js-web-workers-basics the worker, html-dom-tree-structure the DOM, js-html2canvas-how-it-works the tainted canvas in full, react-virtualized-list-recycling the list with few elements. This page links them and repeats none. web-low-frame-rate (how to find the cause of a low frame rate) was written at the same time and is linked, so the two pages go out together."
  - "Measured on 2027-01-01 with headless Chromium 159.0.8154.112 through Playwright, Node.js 22.24.0, four processor cores, no graphics card (chrome://gpu: canvas, compositing and rasterization in software only), a window of 1100 by 700 pixels, a plan of 1000 by 600, devicePixelRatio 1."
  - "Six rounds for the main table, each alone in the queue for measurements of this computer. In each round every version got a new browser context. The order of the versions changed from round to round. A visit counts if the processors were at least 25 percent idle. This was fixed before the first round. Left out: html with 20000 in round 4. So this cell has five values, and all others have six. With the visit, its median would be 98 ms instead of 95 ms. The sixth round was added after the first review, for all versions. A trial round before the first one is not counted."
  - "First picture, not on the page: from the click to 20,000 sheep HTML 0.30 s, SVG 0.17 s, canvas 0.05 s (Event Timing API, rounded to 8 ms). Work: TaskDuration of the Performance domain of the DevTools protocol, divided by the number of frames, over 2 seconds (all move) and 1.5 seconds (one moves). Pictures per second: calls of requestAnimationFrame."
  - "HTML and SVG dots move with transform. For HTML, left and top gave fewer pictures per second than transform (one trial with the ratio 2: 7 against 10). SVG circles moved with cx and cy, three rounds with 20,000: one moves 9 ms, all move 100 ms, with transform 86 ms in the same rounds."
  - "Ways to a faster canvas, three rounds with 20,000 dots, after the second review. All move: one shape for each dot 34 ms, the same sorted by color 33 ms, one path for 20 dots 46 ms, for 100 dots 53 ms, for all dots of a color 67 ms, drawImage with a ready dot 76 ms, squares of 5 by 5 pixels with fillRect 13 ms, only every fourth dot 10 ms. One moves: a second canvas on top 1.3 ms, only the changed rectangle with clip 0.9 ms, and the picture was the same as after a complete drawing. Sorting by color changed almost nothing and changes which dot lies on top, so the page leaves it out. All of this may be different with a graphics card."
  - "Only the moving circle has cx and cy, and the other 19,999 keep transform: 27 ms for one move, so no gain. The 9 ms of the page need cx and cy on all circles."
  - "Processor slowed down 4 times through the DevTools protocol, 2,000 dots that all move, three rounds: HTML 26, SVG 30, canvas 53 pictures per second. This slows down only the main thread."
  - "Where the work goes, from one recording with 20,000 dots that all move: HTML 97 ms, of it styles 45, layerize 23, pre-paint 19, script 15, no layout. Canvas 37 ms, of it 32 in the commit, where Chromium fills the pixels when there is no graphics card. For HTML and SVG, worker threads fill them. When one HTML dot moves, 19 of 26 ms are layerize. SVG with transform has a small layout: 3 ms when all move, 2 ms when one does."
  - "Limit of 60 pictures per second: three rounds with 2,000, 3,000, 4,000, 5,000, 6,000, 7,000, 8,000, 10,000, 12,000 and 15,000 dots for one second each. The limit is the last step with at least 55 pictures per second, and the page names the median."
  - "Where the order changes: 20,000 dots of which 500 to 8,000 move, 0.8 seconds each, three rounds (some.jsonl) and three more after the review (second.jsonl, only visits with at least 25 percent idle). Canvas draws everything each time, so its value is the median over all steps. With 2,000, HTML has 34 ms, SVG 30 ms, canvas 34 ms. With 4,000, it is 44 ms, 37 ms and 34 ms."
  - "Twice the pixel density: 3 rounds with devicePixelRatio 2 and 20,000 dots. Canvas 17, HTML 11, SVG 12 pictures per second."
  - "A layer for each dot: 2,000 dots, six rounds. With 15,000 dots, the page fell to 0.1 pictures per second. A layer only for the one dot that moves, among 20,000: 19 instead of 27 ms if it is the last one and lies on top, but about 740 ms if it is the first one. So the page does not advise it."
  - "Small tests, all in Chromium 159: a line of one pixel at the ratio 2, before and after the cure (pixels read from screenshots); 300 by 150 as the size without attributes; fitCanvas three times with and without a size in CSS; no clearRect, no beginPath (20 circles, 120 pictures), translate without save; fillStyle with var() and with currentColor; one search through 20,000 sheep, 200 times; isPointInPath at the ratio 2 with and without the factor; a hidden canvas with 500 circles of radius 8 (21,366 of 87,189 colored pixels held no number of a circle); getImageData and toBlob after a picture from another origin; the accessibility tree, Tab, search and select all for canvas, SVG and HTML; drawFocusIfNeeded; a change to dark mode; page scale 3 for the zoom with two fingers; a change of the ratio through the DevTools protocol for the zoom with Ctrl and +; a worker with an OffscreenCanvas while the page was blocked for 1.5 seconds (90 pictures); an icon with currentColor in the HTML and in an img; 20,000 circles in an svg that is moved as one layer."
  - "The printed code of the page was put together and run: the click on a dot finds the right sheep at the ratio 2, the card above the canvas can be reached with Tab and found by search."
  - "developer.mozilla.org, web.dev, developer.chrome.com, caniuse.com and html.spec.whatwg.org cannot be opened from the work machine. These statements rest on search excerpts: x and y of isPointInPath are not changed by the transformation (MDN); Safari kept devicePixelRatio when the page was zoomed (WebKit bugs 124862 of 2013 and 236232 of 2022; bug 301807 of November 2025 is marked as fixed, so a new Safari may differ)."
  - "Small tests after the first review: 3,000 random points, and 180 real clicks at the ratios 1, 1.25 and 2, all found the right sheep (the dot on top, otherwise the nearest within 8 pixels). The first version of the code took the last dot within 8 pixels and was wrong for 79 percent of the points on a dot, and the nearest dot would be wrong for 22 percent, with 20,000 sheep. The middle of the dots lies at the same place in all three ways (screenshots at the ratios 1 and 2). A query for the resolution fires once, the code of the page three times for three changes. Hidden canvas with 500 circles: 21,925 of 101,932 pixels held a wrong number, 21,858 of these the number of another circle, and 4 were left after the check with way 1. A photo from another origin is readable only with CORS and crossOrigin together. In Chromium, a button inside a canvas with role img stays in the accessibility tree, so the page does not say that it is hidden."
  - "Small tests after the second review: two calls of drawFocusIfNeeded without a new drawing leave two rings, at the end of draw() only the right one is left; a ring above the canvas takes 10 of 10 mousemove events, with pointer-events none the canvas gets all of them; transferControlToOffscreen after getContext throws InvalidStateError, and so does setting the width of the canvas after the transfer; Enter on a button inside the canvas gives a click on the canvas with offsetX 0; a line of one pixel at the ratio 1 is two gray pixels at x = 10 and one black pixel at 10.5; start() called ten times draws ten times at the next change of the ratio. crossOrigin set after src also worked in Chromium, but a photo that was already loaded was loaded a second time."
  - "From general knowledge: what WebGL is made for, that a graphics card usually paints the canvas, role img for one picture as a whole."
  - "The exercise was built and measured with 15,000 dots: search and drawing 25 ms for each move of the mouse, of it the search 0.5 ms; a ring of its own 1.3 ms; all dots move: canvas 38, SVG 18 pictures per second. The ring of SVG circles moved with cx and cy took 9 ms with 20,000 circles."
  - "Firefox, Safari, a phone, a graphics card and a real screen reader were not run."
search_intent: "A frontend candidate is asked what a canvas is and when it draws faster than SVG or ordinary page elements, and wants to choose one for a given case with a reason."
reader_promise: "You can say in half a minute how a canvas differs from SVG and HTML elements, when it is faster, what it costs the user, and which one you take for an icon, a small chart, a signature and a large map."
unique_angle: "The same flock of 200, 2,000 and 20,000 dots is drawn as HTML, SVG and canvas. We measured pictures in which all dots move, some do or only one does, and five ways to a faster canvas. We also say what a graphics card can change."
what_this_adds_beyond_basics: "What a short comparison leaves out: the case in which a canvas is the slowest, the two numbers that decide about the speed, five measured ways to a faster canvas, the two sizes of a canvas, three ways to find the clicked dot with the trap of each, and what a canvas takes away from visitors with a keyboard, a screen reader or dark mode."
competitor_query: "canvas vs svg vs dom performance when to use canvas"
competitor_review_file: "content-reviews/trivia/javascript/web-canvas-vs-svg-vs-dom.json"
competitor_takeaways:
  - "MDN has the tips for a fast and sharp canvas: several canvases, whole coordinates, the density of the screen."
  - "LogRocket measures the first drawing for up to a million objects and explains painting against keeping objects."
  - "GeeksforGeeks has a short table and a small example for each of the two."
competitor_gaps:
  - "MDN does not compare a canvas with SVG or HTML elements in the excerpts."
  - "The excerpts of LogRocket give no time for a change of a single object and call canvas the clear winner."
  - "GeeksforGeeks has no numbers and does not mention clicks, blurred lines, focus or screen readers."
sources:
  - "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio"
  - "https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/isPointInPath"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas"
  - "https://web.dev/articles/canvas-hidipi"
  - "https://web.dev/articles/offscreen-canvas"
  - "https://developer.chrome.com/blog/html-in-canvas-origin-trial"
  - "https://web.dev/blog/webgpu-supported-major-browsers"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question comes as "What is canvas, and when is it faster than the DOM?" or "When would you use canvas instead of SVG?" The usual next steps: how do you find out what was clicked, and what do you lose with canvas?

# Short Answer

**With HTML and SVG, the browser remembers the elements.** It draws them, gives them their styles and finds the one under the mouse. This is **retained mode**.

**With a canvas, your code draws a picture.** The browser keeps its pixels, not the shapes. To move one dot, you usually draw everything again. This is **immediate mode**.

**Two numbers decide about the speed:** how many elements the page has, and how many of them change. Canvas wins when both are large, because 20,000 dots on a canvas are one element. The limits depend on the computer: all limits here come from one without a graphics card.

**The price:** selecting text, clicks on a single shape, keyboard focus and sharp zoom are now your work. So I start with HTML or SVG and measure. If it is too slow, I first show fewer elements, then I take canvas.

# Example

## Example: one flock, drawn in three ways

On a mountain, each sheep wears a collar that sends its place. Our plan is 1000 by 600 pixels, with a dot of 6 pixels for each sheep. `flock` is the list of all sheep, each with `name`, `x`, `y` and `color`.

**HTML.** One element for each sheep:

```javascript
const dots = flock.map((sheep) => {
  const dot = document.createElement('div');
  dot.className = 'sheep';
  dot.style.background = sheep.color;
  dot.style.transform = `translate(${sheep.x}px, ${sheep.y}px)`;
  return dot;
});
plan.append(...dots);
```

In the CSS, a `.sheep` is 6 by 6 pixels, round and `position: absolute`. Its `margin: -3px` puts the middle of the dot on `x` and `y`, not the corner.

**SVG.** Here, `plan` is an `<svg>`, and the lines that make the dot are different:

```javascript
const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
dot.setAttribute('r', 3);
dot.setAttribute('fill', sheep.color);
dot.setAttribute('transform', `translate(${sheep.x} ${sheep.y})`);
```

When a sheep moves, you change the `transform` of its dot.

**Canvas.** One element for the whole flock. `ctx` is the drawing tool that you get from `canvas.getContext('2d')`:

```javascript
function draw() {
  ctx.clearRect(0, 0, 1000, 600); // wipe the old picture
  for (const sheep of flock) {
    ctx.beginPath(); // start a new shape
    ctx.arc(sheep.x, sheep.y, 3, 0, 2 * Math.PI); // radius 3, a full circle
    ctx.fillStyle = sheep.color;
    ctx.fill();
  }
}
```

When a sheep moves, you change its `x` and `y` and call `draw()` again. Do this [once per frame](/javascript/trivia/js-request-animation-frame).

## What we measured

*Medians (the middle values) of at least five runs in Chromium 159, on a computer with four processor cores and no graphics card. "Work" is the time for one picture on the main thread, which also runs your code. For 60 pictures per second, the work has to stay below 16.7 ms.*

| What we measured | HTML | SVG | Canvas |
|---|---|---|---|
| All 200 sheep move: work | 2.0 ms | 2.0 ms | 1.1 ms |
| All 2,000 move: work | 8.5 ms | 7.4 ms | 4.2 ms |
| All 20,000 move: work | 95 ms | 79 ms | 34 ms |
| All 20,000 move: pictures per second | 11 | 13 | 29 |
| Only one of 2,000 moves: work | 2.3 ms | 2.2 ms | 3.9 ms |
| Only one of 20,000 moves: work | 22 ms | 19 ms | 33 ms |

- **All move: canvas has the least work.** HTML stayed near 60 pictures per second up to about 3,000 sheep, SVG up to 4,000, canvas up to 10,000. With the processor slowed down 4 times, 2,000 were already too many: HTML showed 26, SVG 30, canvas 53.
- **Why?** For 20,000 HTML dots, our own code took 15 ms and the styles 42 ms. Most of the rest prepared the drawing of each dot. Canvas skips styles and preparation, and filling its pixels took less. Layout is not the reason: HTML needed none here, SVG 3 ms.
- **One moves: here, canvas has the most work.** It draws all sheep again, which can be avoided (see below). But HTML and SVG pay for the resting sheep too: after a new `transform`, Chromium goes through the list of all dots. With `cx` and `cy` on all 20,000 circles instead, one move took 9 ms, but moving them all took longer.
- **So both numbers count.** In HTML, one moving sheep of 20,000 was more work than 2,000 of 2,000. When 2,000 of the 20,000 moved, HTML and canvas were equal. With 4,000, canvas was ahead of both.

**What the numbers do not show.** Without a graphics card, the processor fills the pixels. For canvas, our main thread did this, and it was most of its work. For HTML and SVG, other threads did it, outside the table. With a graphics card, canvas may need much less. So each limit above holds for this computer only. Pixels count too: at twice the density, canvas fell from 29 to 17 pictures per second.

**How do you measure your own page?** In the Performance panel of Chrome, set the CPU to "4× slowdown" and record the movement. In the line "Main", the work for each picture should stay below 16.7 ms. The lines "Thread pool" and "GPU" show who fills the pixels. The slowdown does not reach them, so try a real phone too. Then [find the part that takes the time](/javascript/trivia/web-low-frame-rate).

# Deeper Explanation

## Canvas vs SVG vs HTML: the table to say aloud

"Canvas or DOM?" asks for canvas against the other two: HTML and SVG elements both stand in the [DOM](/html/trivia/html-dom-tree-structure), the tree of the page.

*In an interview, say the first three rows.*

| Question | HTML | SVG in the HTML | Canvas |
|---|---|---|---|
| What does the browser remember? | Each element | Each shape | Only the pixels |
| How do you find what was clicked? | The element gets the event | The shape gets the event | You calculate it |
| Can visitors select and search the text? | Yes | Yes | No |
| Is it sharp after zooming? | Yes, except photos | Yes | Only with more pixels, drawn again |

## Why is the canvas blurred? The cure

A canvas has two sizes. The attributes `width` and `height` say how many pixels it has: 300 by 150 if you leave them out. CSS says how large it is on the page. The browser stretches the picture to this size, which blurs it.

With a `devicePixelRatio` of 2, one CSS pixel is also two screen pixels wide. So give the canvas its size in CSS, and calculate the rest:

```javascript
function fitCanvas() {
  const ratio = window.devicePixelRatio;
  canvas.width = Math.round(canvas.clientWidth * ratio); // also resets the scale
  canvas.height = Math.round(canvas.clientHeight * ratio);
  ctx.scale(ratio, ratio); // from now on, we draw in CSS pixels
}

function start() {
  fitCanvas();
  draw();
  matchMedia(`(resolution: ${devicePixelRatio}dppx)`)
    .addEventListener('change', start, { once: true });
}
start();
```

- **Thin lines still gray?** At a ratio of 1, draw them at `x = 10.5`, not at 10. Then a line fills one pixel, not two halves.
- **The ratio can change,** for example on another screen. The query watches one value, so `start` makes a new one each time.
- **The size must come from CSS.** Otherwise, each call makes the canvas larger on a dense screen.
- **The picture is gone afterwards,** and so are all settings. So `draw()` comes right after it.
- **If the element changes its size,** a `ResizeObserver` tells you. Calculate new places there, then call `fitCanvas()` and `draw()`, not `start()`: that would add one more listener each time.

## Which sheep was clicked?

The canvas gets the click, but it knows no sheep. Three ways:

**1. Ask your data,** the best start. `offsetX` and `offsetY` count in CSS pixels, like our places:

```javascript
canvas.addEventListener('click', ({ offsetX, offsetY }) => {
  let found;
  let best = 8; // a dot of 6 pixels is hard to hit
  for (const sheep of flock) {
    const distance = Math.hypot(sheep.x - offsetX, sheep.y - offsetY);
    const rated = Math.max(distance, 3); // inside the dot, all count the same
    if (rated <= best) {
      best = rated;
      found = sheep;
    }
  }
  if (found) showCard(found); // an HTML element above the canvas
});
```

Of several dots under the pointer, the last one wins, because it lies on top. Beside the dots, the nearest one wins. With 20,000 sheep, a search usually took 0.6 ms.

**2. Ask the shape.** Keep the border of a pasture as a `Path2D`. Then `ctx.isPointInPath(border, x, y)` says whether a point is inside. Here, `x` and `y` are `offsetX` and `offsetY`, multiplied by the ratio.

**3. Ask a hidden canvas.** Draw each shape there in a color of its own, and read the color under the mouse with `getImageData`. But each change has to be drawn twice, soft edges give wrong colors, and some browsers change them a little against tracking. So check the answer with way 1 or 2.

## What you owe the user

- **A text.** A screen reader gets nothing from the pixels. Give the canvas `role="img"` and a short `aria-label`, and put the facts into a table or a list next to it. Empty dots in HTML or SVG need a role and a name too.
- **The keyboard.** You can put real buttons between `<canvas>` and `</canvas>`. They cannot be seen, but Tab and screen readers reach them. At the end of `draw()`, call `drawFocusIfNeeded(path, button)` for each one, and draw again when the focus changes. Their clicks reach the canvas too: check `event.target`. Leave out `role="img"` then, because it says "one picture, nothing inside". For 20,000 sheep, offer a search field.
- **Dark mode.** An SVG in the HTML can take its colors from CSS. A canvas keeps its old pixels, and `ctx.fillStyle = 'var(--ink)'` does nothing. Read the color with `getComputedStyle`, and draw again when the mode changes.
- **Zoom.** With Ctrl and +, the ratio changes in Chrome and Firefox, and `start` draws again. Test it in Safari: there, it did not change for many years. With two fingers, the ratio stays, and the canvas is blurred. A map needs its own zoom.

## How does a canvas get faster?

With 20,000 sheep, on the same computer:

- **A second canvas on top** for the one sheep that moves: 1.3 ms of work instead of 33 ms.
- **Only the changed part:** `clip()` to a small rectangle, clear it, and draw only the dots that touch it: 0.9 ms.
- **Simple shapes:** when all moved, small squares took 13 ms, circles 34 ms.

Two usual tips were slower here: one path for all dots of a color (67 ms), and copying a ready dot with `drawImage` (76 ms). A graphics card can change this.

## Mixed forms: you can have both

- **Canvas below, HTML above.** The card of the chosen sheep is an HTML element on top, with its name and a button. So text and focus work. Decoration on top needs `pointer-events: none`, or it takes the mouse from the canvas.
- **OffscreenCanvas.** `canvas.transferControlToOffscreen()` lets a [worker](/javascript/trivia/js-web-workers-basics) draw. After `getContext`, it throws an error. Drawing does not get faster, but clicks no longer wait for it.
- **WebGL** is another way to draw on a canvas. It gives all points to the graphics card at once. Take it for very many points and for 3D.

## How to choose: five cases

*One decision for each case.*

| Case | Decision | Reason |
|---|---|---|
| An icon that changes its color | SVG, written into the HTML | With `fill="currentColor"`, it takes the color of the text. In an `<img>`, it does not |
| A bar chart with 12 bars | SVG or HTML | Each bar can have text, click and focus, and twelve elements cost almost nothing |
| A signature, written with a finger | Canvas | Each stroke is only added. Keep the points: when the size changes, you draw them again |
| A map with 30,000 places | Canvas for the land, HTML buttons for the places | Nobody clicks the lines of the land. Join places that lie close together, and few enough are left for buttons |
| 50,000 points that all move | Fewer points, or WebGL | Our 2D canvas managed 11 pictures per second, without a graphics card |

# Common Pitfall

- **The old picture stays.** Without `clearRect`, each sheep leaves a trail.
- **The shape never ends.** Without `beginPath`, all circles belong to one shape that grows with each picture. Wiped sheep come back, all in one color. With 20 sheep, our page fell from 60 to 10 pictures per second within four seconds.
- **Settings stay.** After three pictures with `ctx.translate(10, 0)`, everything is moved by 30. Put `ctx.save()` before the change and `ctx.restore()` after it.
- **A photo from another origin.** You can draw it, but then the canvas is **tainted**: `getImageData` and `toBlob` throw a `SecurityError`. Otherwise, a page could read pictures that only this visitor may see. The other server has to allow it with CORS, and the image needs `crossOrigin`, best set before `src`. Without the permission, it then does not load at all. See [how html2canvas works](/javascript/trivia/js-html2canvas-how-it-works).

# Follow-Up

**"Your SVG is too slow. Is canvas the next step?"** Fewer elements come first: join close ones, or keep only the visible ones, as in a [virtualized list](/react/coding/react-virtualized-list-recycling). If the whole plan moves, give the `<svg>` itself one layer with `will-change: transform`. Then our 20,000 dots moved with 60 pictures per second, because [a layer is not painted again](/css/trivia/css-hardware-acceleration). But not one layer for each circle: with 15,000, our page showed less than one picture per second.

# Takeaway

HTML and SVG remember the elements, a canvas keeps only the pixels. Take canvas when very many things change at once, and keep the text and the chosen thing in HTML.

# Incident Card

**The Night of the Lightning.** A weather page plays back last night: a canvas shows 15,000 flashes that grow and fade. The playback is smooth enough. When visitors pause it, a ring follows the mouse to the nearest flash. For each move, the code searches all flashes, then draws the map and the ring. The ring lags behind. What do you change first?

- Make the search faster: sort the flashes into a grid, and compare only those in the same field.
- Go back to SVG circles: then the browser finds the flash itself, and only one circle has to change.
- Draw the ring as an element of its own, above the map. (correct)

Not quite. In our test, a move took 25 ms, the search only 0.5 ms of it. The rest drew 15,000 dots that had not changed. SVG finds only the flash under the mouse, not the nearest one. And with all 15,000 dots moving, it showed 18 pictures per second, canvas 38. With a ring of its own, a move took 1.3 ms. Reread Mixed forms: you can have both.
