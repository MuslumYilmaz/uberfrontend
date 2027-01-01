---
title: "window vs globalThis: what is the global object in JavaScript?"
slug: "js-window-vs-globalthis"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked how window differs from the global object, and developers whose code stops with window is not defined"
intent: "Say in half a minute what the global object is and which name it has in each place, and explain what ends up on window and why that breaks code on a server."
target_words: 1600
primary_keyword: "window vs globalthis"
status: "converted"
notes_for_conversion:
  - "Written on 2027-01-01 for cdn/questions/javascript/trivia.json as a free trivia page. js-iife has two scripts with the same name and onclick in the HTML, js-var-hoisting-shadowing-output the var inside a function, js-undefined-vs-not-defined the typeof check, js-use-strict-describe strict mode, js-this-keyword the value of this, js-esm-vs-cjs the two kinds of modules, web-csr-vs-ssr and react-ssr-hydration server rendering, js-web-workers-basics workers, html-iframe-tag the tag, js-page-iframe-communication the messages between page and iframe, js-polyfill-vs-transpiler how to write a polyfill. This page links them and repeats none."
  - "Every code block and every result was run on 2027-01-01 in Chromium 159.0.8154.112 (headless, through Playwright), Node.js 22.24.0 and 24.24.0, TypeScript 5.9.3, React 19.3.1 (development build), esbuild 0.28.1, webpack 5.105.2 and Vite 7.3.6."
  - "Table of the seven places: the same line ran as a classic script, a module, a classic script in an iframe, a classic worker, a module worker, a .cjs file and a .mjs file. The module had a page of its own, because a var of a classic script on the same page would have been found on window."
  - "Cut after the two readers: the number of names on window (1,235 own names, about 67 of them from the language), the WindowProxy, the versions of the browsers for globalThis, Function('return this')() with the CSP, setTimeout as a follow-up."
  - "The weather page was opened with and without weather.js. Without it, the console showed only the 404 of the file. With the id weather-text it said No forecast today. An element with the id status does not replace window.status. With const weather, window.weather was still the paragraph."
  - "Hydration: the message of React was seen in the development build. The version with an effect and the one with useSyncExternalStore gave no message, and the text changed from Choose a row to Your row: 7. A file that reads window while it loads stopped the server with a normal import, and worked with import() in the effect."
  - "Two bundles of esbuild with the same small package: the list with Symbol.for had 2 entries after both, the plain one 1 in each."
  - "Server: two requests at the same time, 20 ms of waiting after globalThis.visitor was set. Both answers had the same name, also with a variable at the top of a module. With an argument and with AsyncLocalStorage, each visitor got the right name."
  - "Quiz: the page of the story and all three answers were run. With defer and with globalThis the click gives the same kind of error, with a shared module it works. Without the box, the old code works."
  - "Opened and read: the page on globals of the Node.js documentation (global is legacy, localStorage without a flag since 25, without a file an empty object in 25), the release notes of Node.js 25.0, 25.2.1 and 26.0. The sentence on localStorage rests on this documentation alone: Node.js 25 and 26 were not run. What happens without a file has changed several times. In 22.24 and 24.24 with the flag, even typeof localStorage threw an error in our run. For 26, the documentation says DOMException and the release notes say undefined, so the page names version 25 only."
  - "developer.mozilla.org, caniuse.com, html.spec.whatwg.org, tc39.es, v8.dev and greatfrontend.com cannot be opened from the work machine. Checked against search excerpts: globalThis in ES2020, the advice against names from an id, Error.isError in Chrome 134 and Firefox 138."
  - "From general knowledge: jsdom gives a window in Node.js (not installed here), the two records for global names in the language standard, the terms realm and DOM clobbering. Firefox and Safari were not run."
search_intent: "A frontend candidate is asked for the difference between window and the global object, and wants to know what window, self, global and globalThis mean, where each exists, and what ends up on them."
reader_promise: "You can say in half a minute what the global object is, which name it has in a page, a worker and Node.js, and why code with window breaks on the server."
unique_angle: "The same lines ran in seven places, from a normal script to an ES module in Node.js. The page then shows a wrong weather text that an element with an id causes without any error."
what_this_adds_beyond_basics: "What the usual answer leaves out: what this and var do in each of the seven places, why a typeof check fails in a worker and breaks hydration, a wrong text caused by an id, and how two copies of a package share one list."
competitor_query: "window vs globalthis interview question"
competitor_review_file: "content-reviews/trivia/javascript/js-window-vs-globalthis.json"
competitor_takeaways:
  - "MDN defines globalThis, lists the older names and shows a feature test."
  - "GreatFrontEnd compares window with document and lists what belongs to each."
  - "GeeksforGeeks lists the properties and methods of window with one line for each."
competitor_gaps:
  - "The excerpts of MDN do not show what this and a top-level var do in each place, and say nothing on server rendering."
  - "The excerpts of GreatFrontEnd do not mention globalThis, Node.js, workers or elements with an id."
  - "GeeksforGeeks does not say that window is the global object of the page, and does not name globalThis."
sources:
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Window"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/id"
  - "https://html.spec.whatwg.org/multipage/nav-history-apis.html#named-access-on-the-window-object"
  - "https://tc39.es/ecma262/#sec-global-environment-records"
  - "https://nodejs.org/api/globals.html"
  - "https://nodejs.org/en/blog/release/v25.0.0"
  - "https://caniuse.com/mdn-javascript_builtins_globalthis"
  - "https://www.typescriptlang.org/docs/handbook/declaration-merging.html"
  - "https://react.dev/reference/react-dom/client/hydrateRoot"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question compares two names, window vs globalThis, or asks: "How does `window` differ from the global object?" It also comes as "What is `globalThis`, and why do we need it?" The usual next steps: "Why does your component crash on the server?" and "Is a `let` variable on `window`?"

# Short Answer

**In a browser page, the two are one object.** "Global object" is the general idea of the language: an object with names that all code can use, such as `Array`. `window` is the name of this object in a page.

**Other places have other names.** In a worker it is `self`, in Node.js `global`. `globalThis` works in all of them, since ES2020. Each page, each iframe and each worker has a global object of its own.

**The difference is a second job.** In a page, this object is also the browser tab or frame, with its size, its history and the `document`. These things come from the browser, not from JavaScript. So a worker and Node.js have a global object, but no `document`.

**In daily work,** I rarely put anything of my own on it. Modules share values with `import` and `export`.

# Example

## Which name exists where?

We tested seven places. Which of the four names exist there? What is `this` outside of all functions? And does `var apples = 120` become a property of the global object? A "normal" script has no `type`. The standard calls it a **classic script**.

*Chromium 159, the base of Chrome, and Node.js 22.24 and 24.24.*

| Place | Names that exist | `this` at the top | A `var` becomes a property |
|---|---|---|---|
| Page, normal `<script>` | `window`, `self`, `globalThis` | `window` | Yes |
| Page, `<script type="module">` | `window`, `self`, `globalThis` | `undefined` | No |
| Iframe, normal `<script>` | `window`, `self`, `globalThis` | `window` of the iframe | Yes, on the `window` of the iframe |
| Worker, normal file | `self`, `globalThis` | `self` | Yes |
| Worker, module | `self`, `globalThis` | `undefined` | No |
| Node.js, CommonJS file | `global`, `globalThis` | `module.exports` | No |
| Node.js, ES module | `global`, `globalThis` | `undefined` | No |

- **The names in one line mean the same object.** In a page, `window === globalThis` is `true`.
- **The word "this" is not a safe way to the global object.** In a [CommonJS file](/javascript/trivia/js-esm-vs-cjs) (the older kind, with `require`), it is the first `module.exports`. In a [plain call](/javascript/trivia/js-this-keyword) such as `pick()`, it is the global object, but in strict mode `undefined`.
- **In Node.js, take globalThis too.** Its documentation marks `global` as old.
- **With a bundler such as Vite or webpack,** a file with `import` or `export` follows the lines for modules.

## window, document and the rest: who brings the name?

*Tested in Chromium 159 and Node.js 22.24. Since version 25, Node.js has a `localStorage` too, see below.*

| Exists in | Examples | Comes from |
|---|---|---|
| Page, worker, Node.js | `Array`, `JSON`, `Promise`, `globalThis` | The language |
| Page, worker, Node.js | `fetch`, `URL`, `setTimeout`, `console` | The browser. Node.js has its own version |
| Page, worker | `location`, `indexedDB` | The browser |
| Page | `document`, `localStorage`, `history`, `alert` | The browser |
| Node.js | `process`, `Buffer` | Node.js |

**Is it the same as the document?** No. `window` is the tab or the frame. `document` is the HTML page in it, and it is one property of `window`.

## What becomes a property of window?

A farm sells apples. Its page has two normal scripts:

```html
<script>
  var apples = 120;
  function pick() {}
  let ladder = 'free';
  const basket = 'large';
  class Tree {}
  boxes = 8; // a mistake: no declaration
</script>
<script>
  for (const name of ['apples', 'pick', 'ladder', 'basket', 'Tree', 'boxes']) {
    console.log(name, name in window);
  }
  console.log(ladder);
</script>
```

```text
apples true
pick true
ladder false
basket false
Tree false
boxes true
free
```

- **Yes:** functions at the top, and each `var` outside of all functions, also in a loop. A `var` [inside a function](/javascript/trivia/js-var-hoisting-shadowing-output) stays inside.
- **Yes:** a value without a declaration. In [strict mode](/javascript/trivia/js-use-strict-describe) and in ES modules, this line throws `ReferenceError: boxes is not defined`. `delete window.boxes` removes such a value, but `delete window.apples` does nothing.
- **No:** `let`, `const` and `class`. They are global too, so the second script can read `ladder`. But the language keeps them in a second list, which is not an object. No name can be in this list twice, see [two scripts with one name](/javascript/trivia/js-iife).
- **Nothing in an ES module,** also not a `var` or a function that you export.

# Deeper Explanation

## Why does window break server rendering?

With [server rendering](/javascript/trivia/web-csr-vs-ssr), your components first run in Node.js. There, `window.innerWidth` throws an error. Two lines look like a repair, and only one is:

```javascript
// try 1, on the server: ReferenceError: window is not defined
window?.innerWidth ?? 0;

// try 2, on the server: 0
typeof window === 'undefined' ? 0 : window.innerWidth;
```

`?.` helps with a value that is `undefined`, but not with [a name that nobody declared](/javascript/trivia/js-undefined-vs-not-defined). `typeof` works with both. But this check has limits:

- **It can break hydration.** In **hydration**, React renders the page again in the browser and expects the same HTML. Our component showed a saved row, if there was a `window`. The server sent "Choose a row", the browser wanted "Your row: 7". In development, React 19.3 reported: `Hydration failed because the server rendered text didn't match the client`.
- **It does not find the server.** A [worker](/javascript/trivia/js-web-workers-basics) has no `window` either. There, our check gave the answer "server". Tests with jsdom, an imitation of a page, run in Node.js and do have a `window`.
- **For storage, the name is not enough.** Node.js has a `localStorage` since version 25, and it needs a file for the data. Without one, version 25 gives you an empty object, says the documentation.

**The repair:** read the saved value in an effect. Effects never run on the server, so you need no check:

```jsx
const [row, setRow] = useState(null); // null on the server and in the first render
useEffect(() => setRow(localStorage.getItem('row')), []);
```

Now [the first render is the same](/react/trivia/react-ssr-hydration) on both sides. The visitor first reads "Choose a row", and then the text changes to "Your row: 7". `useSyncExternalStore` can do this too, with a separate value for the server. If a package reads `window` while it loads, load it with `import()` in the effect.

## An element with an id is on window too

The farm shows the weather. `weather.js` sets `window.weather = { rain: true }`. If the file is missing, the page should say so:

```html
<p id="weather">Loading…</p>
<script src="weather.js"></script>
<script>
  const info = document.querySelector('#weather');
  if (window.weather) {
    info.textContent = weather.rain ? 'Bring boots' : 'It stays dry';
  } else {
    info.textContent = 'No forecast today';
  }
</script>
```

We removed `weather.js`. The page said "It stays dry", and our script gave no error.

The reason is an old rule of the HTML standard: an element with an `id` is also available as a property of `window`. So `window.weather` is the paragraph now. It has no `rain`, and the code takes the second text.

**The repair:** give the `id` another name, such as `weather-text`. Then the page says "No forecast today".

- **What is stronger than the element?** A value that a script puts on `window`, and a built-in name such as `status`. With `const weather`, the name `weather` is your value, but `window.weather` is still the paragraph.
- **Do not use these names on purpose.** Take `document.querySelector`.
- **HTML from visitors can do this too.** An `id` in it can take the place of a missing value that your code checks for. This attack is called **DOM clobbering**.

## An iframe has its own global object

An [iframe](/html/trivia/html-iframe-tag) also has its own `Array`, `Date` and `Error`. The standard calls such a world of its own a **realm**. Here, a page reads a list that was made in an iframe of the same origin:

```javascript
// after the iframe has loaded
const frame = document.querySelector('iframe').contentWindow;
const rows = frame.rows; // var rows = ['early', 'late'] in the iframe

console.log(rows instanceof Array); // false
console.log(rows instanceof frame.Array); // true
console.log(Array.isArray(rows)); // true
```

`instanceof Array` asks for the `Array` of our page, but the list comes from the iframe. `Array.isArray` works for both. For errors, newer browsers have `Error.isError`. If the iframe has another origin, `frame.rows` throws a `SecurityError`. Then the two can only [send messages](/javascript/trivia/js-page-iframe-communication).

## When do you need the global object?

**For a polyfill.** It has to [add a missing function](/javascript/trivia/js-polyfill-vs-transpiler) for all code. Test first with `if (!globalThis.fetch)`: a missing property throws nothing.

**In tests.** You can replace `globalThis.fetch` with a fake. Put the old function back after the test.

**For one list that two copies of a package share.** This happens when two bundles of a page contain the package:

```javascript
const key = Symbol.for('apple-farm.messages');
const messages = (globalThis[key] ??= []);
```

`Symbol.for` returns the same symbol for the same text, in both copies. No variable and no `id` can take its place. With a plain `[]`, each of our two bundles had its own list. Do this only in the browser. On a server, all visitors would share the list.

**In TypeScript, declare the name first:**

```typescript
declare global {
  var farmConfig: { rows: number } | undefined; // var, not let
}

globalThis.farmConfig = { rows: 12 };
export {}; // makes the file a module, or "declare global" is an error
```

`declare` only describes the name and creates no value. With `let`, TypeScript 5.9 says: `Property 'farmConfig' does not exist on type 'typeof globalThis'`. If you add the name to `interface Window`, `globalThis.farmConfig` still fails.

**For everything else, take a module.** Any script can change a global value, and you do not see which one.

# Common Pitfall

**A name that the browser already uses.** In a normal script, `var status = false` does not create a variable. It writes to the old property `window.status`, which turns every value into a text. So `if (status)` is true, because `'false'` is not empty. `name` does the same. With `const`, these two work. But `const top` is a `SyntaxError`, like `location`, `document` and `window`. In an ES module, you can declare them all.

**Node.js code in the browser.** With Vite or esbuild, a package that reads `global` stops with `ReferenceError: global is not defined`. Look for a version for browsers first. If there is none, write `define: { global: 'globalThis' }` in `vite.config.ts`. webpack replaces the name by itself.

**Data of one visitor in a global value on a server.** All requests share it. Our test server saved the name in `globalThis.visitor` and then waited for its data. Ines and Paul came at the same time, and both read "Hello, Paul". A variable at the top of a module has the same problem. Pass the name as an argument, or use `AsyncLocalStorage` of Node.js.

# Follow-Up

**"Why did JavaScript need globalThis?"** Code for several places had to try `self`, `window` and `global` one after the other, each with `typeof`. Now one name is enough.

**"Should you replace every window with globalThis?"** No. `window.innerWidth` tells the reader that this code needs a page. In Node.js, `globalThis.innerWidth` is `undefined`, and the mistake shows later. Take `globalThis` in code for several places.

# Takeaway

In a page, `window`, `self` and `globalThis` are one object: the global object, which is also the browser tab. Keep your own values in modules.

# Incident Card

**The Basket of the Flower Shop.** Two normal scripts at the end of a page share a list of flowers. Both begin with `window.basket ??= [];`, which sets the value only if there is none. Since this morning, a new box shows the number of flowers: `<div id="basket">0</div>`. Now a click on "Add" gives `TypeError: window.basket.push is not a function`. What do you change?

- Load both scripts with `defer`, so that they run when the HTML is complete.
- Make both scripts modules and import the list from a third file. (correct)
- Write `globalThis.basket ??= [];` in both files. The standard name does not contain the elements of the page.

Not quite. The box has the `id` "basket", so `window.basket` is the box already, and `??=` sets nothing. With `defer`, the box is there just the same, and `globalThis` is the same object as `window`. In a module, the list is not on `window`, so no `id` can take its place. The smallest repair is one line: give the box another `id`. Reread the section "An element with an id is on window too".
