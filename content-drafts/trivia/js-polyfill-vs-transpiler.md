---
title: "What is a polyfill, and how is it different from a transpiler such as Babel?"
slug: "js-polyfill-vs-transpiler"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked what a polyfill is, what Babel does, or how to support an older browser"
intent: "Say in half a minute what a polyfill adds and what a transpiler rewrites, explain the reason, show both on one line of code, and write a small polyfill that keeps the rules of the built-in method."
target_words: 1900
primary_keyword: "polyfill vs transpiler"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-30 for cdn/questions/javascript/trivia.json as a free trivia page. js-array-polyfill-read-and-explain explains a forEach polyfill line by line, js-webpack-5-vs-4-and-vite the Node.js polyfills of webpack 4, react-jsx-transform-and-why-not-required the JSX step. This page links all three and repeats none."
  - "Everything that the page prints was printed by a run on 2026-12-30: Duktape 2.7.0 (the library installed with Ubuntu), Node.js 22.24.0, Chromium 159.0.8154.112, Babel 7.29.7 with preset-env 7.29.2, babel-plugin-polyfill-corejs3 0.13.0, core-js-compat 3.50.0, esbuild 0.28.1, TypeScript 5.9.3."
  - "No old browser was at hand. Duktape is a real engine without ?. and without findLast. It has no console of its own, so the runs added a console.log that prints its arguments. const works there, let and arrow functions do not, which is why isTent is a normal function. The browser without the method was imitated: findLast was deleted from a fresh context of Node.js 22 and, before any script ran, from a page in Chromium 159."
  - "Versions in the table of browsers: core-js-compat 3.50.0 for findLast (Chrome 97, Firefox 104, Safari 15.4) and @babel/compat-data for ?. (Chrome 80, Firefox 74, Safari 13.1). Release dates from caniuse-lite 1.0.30001814. Babel still rewrites ?. for Chrome 80 to 90, because these versions have a bug with ?. and spread arguments. The page does not mention it."
  - "The polyfill was compared with the built-in method in 32 calls in Node.js 22: holes, a string and an array-like object as this, a length that is missing, negative, a fraction or a BigInt, a list that grows or shrinks during the call, the order in which length and items are read, the second argument, errors, name, length and enumerable. Left over: the words of the errors, and new Array.prototype.findLast() does not throw. The standard also caps the length at 2 ** 53 - 1 and lists findLast in Symbol.unscopables."
  - "core-js itself is not installed in the repository, so no size of core-js is given. The numbers 284 and 7 are the files that babel-plugin-polyfill-corejs3 (method entry-global, version 3.50) wrote in place of import 'core-js/stable'. The path core-js/actual/array/find-last stands in entries.json of core-js-compat 3.50.0. It was not imported in a run."
  - "The config was run through @babel/core: with a caller that supports static modules, as the bundler plugins report it, the output has the import line. Without a caller it has \"use strict\" and require(...). With targets in the config, a .browserslistrc is ignored. Step 2 used sourceType script."
  - "The build for the Vite answer: Vite 7.3.6, target chrome90, main.js with the two imports. The call of findLast stayed, ?. stayed, and in Chromium 159 without the method the page printed both lines."
  - "Top-level await needs Chrome 89, import() Chrome 63 (data of esbuild 0.28.1), so the file in the first mistake would run in Chrome 90 and not in Chrome 79. It was run in Chromium 159 with the method removed."
  - "The for...in part of the flatten story was repeated in Chromium 159: a method that is assigned over a hidden built-in one stays hidden and is not copied."
  - "Two readers saw a first version. Their findings are worked in."
  - "Quiz: esbuild 0.28 left orders.toSorted(byTime) unchanged with the targets chrome109 and chrome80. toSorted came with Chrome 110 (core-js-compat), and Chrome 109 is the last version for Windows 7 (excerpt of support.google.com)."
  - "Only GeeksforGeeks could be opened from the work machine. developer.mozilla.org, babeljs.io, developer.chrome.com, sansec.io, blog.cloudflare.com, w3.org, greatfrontend.com and tc39.es are blocked there. These statements rest on search excerpts: the flatten case and MooTools (developer.chrome.com, bugzilla.mozilla.org), polyfill.io (sansec.io, blog.cloudflare.com), Babel 8 of June 2026 without useBuiltIns (babeljs.io), the message Unexpected token '.' in Chrome 79, ponyfill and shim (README of ponyfill, MDN, W3C TAG)."
  - "From general knowledge: Chrome on the iPhone usually runs on WebKit, core-js has no fetch, polyfills for a part of Proxy and for single CSS features exist."
  - "Internal links point to free pages only: js-webpack-5-vs-4-and-vite, js-array-polyfill-read-and-explain, js-includes-and-array-callbacks, js-implement-bind, js-for-in-vs-for-of, react-jsx-transform-and-why-not-required, js-arrow-vs-regular-functions. js-webpack-5-vs-4-and-vite is linked in one sentence, because its polyfills are modules of Node.js. Writing map alone is a Premium task, so the page describes what an interviewer watches and prints no solution."
search_intent: "A frontend candidate wants to know what a polyfill is, what Babel does, why optional chaining needs one and Array.prototype.findLast the other, and how to write a polyfill in an interview."
reader_promise: "You can say in half a minute which gap a polyfill closes and which one a transpiler closes, prove it with one line of code, and write a polyfill that behaves like the built-in method."
unique_angle: "One line with ?. and findLast goes through an engine that knows neither: as written, after Babel, and after a short polyfill. Every message comes from a run."
what_this_adds_beyond_basics: "What a short definition leaves out: why Babel leaves findLast alone, which rules a quick polyfill breaks, what happens when the standard later takes the same name, how to add a polyfill in a Vite project, and why a static import loads it too late."
competitor_query: "what is a polyfill in javascript polyfill vs transpiler Babel"
competitor_review_file: "content-reviews/trivia/javascript/js-polyfill-vs-transpiler.json"
competitor_takeaways:
  - "MDN defines the word in two sentences and says why native features are better: they can do more and run faster."
  - "GreatFrontEnd names core-js, advises to bundle polyfills instead of loading them from a service, and says that some features cannot be copied in JavaScript."
  - "GeeksforGeeks explains both words on one page, with a small polyfill and with code before and after a transpiler."
competitor_gaps:
  - "The GeeksforGeeks page shows no error message, assigns its polyfill with =, and names no browser list, no core-js and no current tool besides Babel."
  - "The excerpts of the GreatFrontEnd answer do not compare polyfills with a transpiler and do not say which rules a polyfill has to keep."
  - "The excerpts of the MDN entry show no code for a missing language feature and do not name transpilers."
sources:
  - "https://developer.mozilla.org/en-US/docs/Glossary/Polyfill"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/findLast"
  - "https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array.prototype.findlast"
  - "https://babeljs.io/docs/babel-preset-env"
  - "https://babeljs.io/docs/v8-migration"
  - "https://developer.chrome.com/blog/smooshgate"
  - "https://bugzilla.mozilla.org/show_bug.cgi?id=1443630"
  - "https://sansec.io/research/polyfill-supply-chain-attack"
  - "https://blog.cloudflare.com/automatically-replacing-polyfill-io-links-with-cloudflares-mirror-for-a-safer-internet/"
  - "https://www.w3.org/2001/tag/doc/polyfills/"
last_fact_checked_at: "2026-12-30"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has several forms: what a polyfill is, what Babel does, or how to make new JavaScript work in an old browser. The usual next step is a small task: "Write a polyfill for `map`."

# Short Answer

New syntax and new functions fail in two different ways, so they need two different tools.

- `?.` is **syntax**. A browser that does not know it runs nothing of the file, so no code in the file can help. A **transpiler** such as Babel has to rewrite it before, usually in the build.
- `findLast` is a **method**. Where it is missing, only the call fails. Code that runs earlier can add the method, and that code is a **polyfill**. Babel alone does not add it.

# Deeper Explanation

## Polyfill vs transpiler: two different gaps

*The two tools next to each other. The error texts are those of Chrome.*

| Point | Transpiler | Polyfill |
|---|---|---|
| Closes this gap | The browser cannot read the code | The browser can read the code, but a function or an object is missing |
| Examples | `?.`, arrow functions, `async` | `findLast`, `Promise`, `Object.groupBy` |
| Works | Usually in the build, before the page goes live | While the page runs, before your own code |
| Changes | Your code | The objects of the browser, not your code |
| Error without it | For `?.`: `SyntaxError: Unexpected token '.'`, and nothing in the file runs | When that line runs: `TypeError: loans.findLast is not a function`, or `ReferenceError: Promise is not defined` |
| Tools | Babel, TypeScript, esbuild | core-js, or a small file of your own |

# Example

## Example: one line with new syntax and a new method

A club lends camping gear. The newest loan stands at the end of the list, and the page shows who took a tent last. This is `app.js`:

```javascript
const loans = [
  { item: 'tent', member: 'Ida' },
  { item: 'stove', member: 'Tom' },
  { item: 'tent', member: 'Rosa' },
];

function isTent(loan) {
  return loan.item === 'tent';
}

console.log('The list is open');
console.log(loans.findLast(isTent)?.member);
```

The last line contains both gaps. `findLast` is a method from ES2023. It goes through the list from the end and returns the first item that passes the test. `?.` is syntax from ES2020: if nobody took a tent, the line gives `undefined` and not an error.

A current browser prints `The list is open` and `Rosa`. We had no old browser, so we took Duktape 2.7, a small engine for devices. It follows the standard of 2009 (ES5), with a few newer parts such as `const`. It knows neither `?.` nor `findLast`.

**Step 1: the file as it is.** Duktape prints one line:

```text
SyntaxError: parse error (line 12)
```

An engine reads a whole file before it runs the first line. Line 12 cannot be read, so line 11 does not run either, and `The list is open` never appears.

**Step 2: after the transpiler.** We gave the file to Babel 7.29 as a plain script and named Chrome 79 as the oldest browser. Babel added a variable at the top and rewrote the last line:

```javascript
var _loans$findLast;
// ... lines 1 to 11 mean the same as before ...
console.log((_loans$findLast = loans.findLast(isTent)) === null || _loans$findLast === void 0
  ? void 0 : _loans$findLast.member);
```

We only added the line break before `?`. `void 0` is another way to write `undefined`. So the line says: if the result is `null` or `undefined`, take `undefined`, else read `member`. Now Duktape prints:

```text
The list is open
TypeError: undefined not callable (property 'findLast' of [object Array])
```

The file can be read, but `loans.findLast` is still there. For Babel, this is a normal call of a method. TypeScript 5.9 and esbuild 0.28 left the call in place too.

**Step 3: after the polyfill.** This is `find-last.js`:

```javascript
'use strict';

if (!Array.prototype.findLast) {
  Object.defineProperty(Array.prototype, 'findLast', {
    configurable: true, // like a built-in method: others can delete it
    writable: true, // or replace it
    value: function findLast(callback) {
      if (this == null) throw new TypeError('findLast called on null or undefined');
      var list = Object(this); // turns a string into an object, leaves a list as it is
      var length = Math.max(0, Math.floor(list.length) || 0); // a missing length is 0
      if (typeof callback !== 'function') throw new TypeError('findLast needs a function');
      for (var i = length - 1; i >= 0; i--) {
        var value = list[i];
        // arguments[1]: the optional second argument. A named one would change findLast.length
        if (callback.call(arguments[1], value, i, list)) return value;
      }
    },
  });
}
```

`Array.prototype` is the object from which every array takes its methods. A method that you add there works for all arrays, but not for typed arrays such as `Uint8Array`. In the HTML, the polyfill stands first:

```html
<script src="find-last.js"></script>
<script src="app.js"></script>
```

In this order, Duktape prints what a new browser prints:

```text
The list is open
Rosa
```

Real browsers lie between these two ends:

*What the example needs in three versions of Chrome. Firefox has `findLast` since version 104, Safari since 15.4.*

| Browser | Knows `?.` | Has `findLast` | The example needs |
|---|---|---|---|
| Chrome 79 (December 2019) | No | No | Transpiler and polyfill |
| Chrome 90 (April 2021) | Yes | No | Only the polyfill |
| Chrome 97 (January 2022) and later | Yes | Yes | Nothing |

## What does Babel do?

Babel is a compiler that turns JavaScript into JavaScript. The word transpiler means just that: the result is source code again. Babel reads the code into a tree (parse), changes the tree (transform), and prints it as code again (generate).

The changes come from **plugins**, usually one for each new piece of syntax. Without a plugin, the code means the same as before and `?.` stays. A **preset** is a set of plugins. The preset `@babel/preset-env` picks the plugins that your oldest browsers need.

Babel can also turn [JSX into function calls](/react/trivia/react-jsx-transform-and-why-not-required) and remove TypeScript types. It does not check the types. TypeScript, esbuild and SWC do similar work, so many projects use one of them instead. esbuild does not go back as far as ES5.

The rewritten code can need a polyfill itself. An `async` function becomes code that calls `Promise`, so a browser without `Promise` still fails.

## How to write a polyfill safely

This shorter version looks right, and it finds Rosa too:

```javascript
// Do not use this one
Array.prototype.findLast = function (callback) {
  return this.slice().reverse().find(callback);
};

// For the second call in the table
function byItem(loan) {
  return loan.item === this.item;
}
```

But other code on the page trusts a polyfill like the real method:

*Run in Chromium 159, after we had deleted the built-in method. Our polyfill from step 3 gives the same results as the built-in one.*

| Call | Built-in method | Shorter version |
|---|---|---|
| `loans.findLast((loan, i) => i < 2).member` | `Tom`, the last one with index 0 or 1 | `Rosa`, who has index 0 after `reverse` |
| `loans.findLast(byItem, { item: 'stove' }).member` | `Tom`, the second argument becomes `this` | `TypeError`, the second argument gets lost |
| `Array.prototype.findLast.call(document.querySelectorAll('li'), () => true)` | The last `<li>` | `TypeError: this.slice is not a function` |
| `for (const i in loans) console.log(i);` | `0`, `1`, `2` | `0`, `1`, `2`, `findLast` |

The shorter version also has no `if` in front, so it replaces the built-in method in new browsers. These rules help:

- **Test for the feature, not for the browser.** `if (!Array.prototype.findLast)` asks what you want to know. The name of the browser can mislead: Chrome on an iPhone usually runs on Safari's engine. This `if` does not notice a built-in method with a bug.
- **Keep the rules of the built-in method.** Look them up on MDN or in the standard. `[].findLast()` throws an error although the list is empty, so our file checks the callback before the loop. It reads the length once, so items that the callback adds at the end are not visited.
- **Mind the holes in a list.** In `['tent', , ]`, nothing stands at index 1. `findLast` visits it as `undefined`, but `map` and `forEach` skip it.
- **Hide the method from loops.** `Object.defineProperty` makes a property that `for...in` does not show. A new property that you set with `=` [shows up in every such loop](/javascript/trivia/js-for-in-vs-for-of).
- **Add only what is in the standard.** For anything else, write a normal function with a name of your own.

The last rule has a history. Suppose somebody added `Set.prototype.union` years ago and let it take an array. Today browsers have a `union` of their own, so `if (!Set.prototype.union)` keeps the built-in one. It wants a Set or something like it, and `new Set(['tent']).union(['stove'])` throws a `TypeError`. The app breaks in new browsers only, and nobody has changed its code.

Your name can also get in the way of the standard. In 2018, a test version of Firefox got a built-in `flatten` for arrays, and at least one popular site broke. The old library MooTools copied its array methods with a `for...in` loop. With the built-in `flatten` in place, the loop no longer saw that name, so one copy was missing. The method is called `flat` today.

## Polyfill, ponyfill, shim, fallback

- **Polyfill:** adds the missing feature under its standard name, so all other code can use it as if it were built in.
- **Ponyfill:** the same function as a module that you import, `findLast(loans, isTent)`. It changes no built-in object, which is good for a library.
- **Shim:** the wider word for code in between, for example an old function that now calls a new one. Most people count a polyfill as a shim.
- **Fallback:** another way without the feature, for example a button "Copy link" where `navigator.share` is missing.

## What cannot be polyfilled

- **New syntax.** It needs a transpiler, and some syntax has no older form. For Chrome 60, Babel left the number `10n` (a BigInt) as it was.
- **`Proxy`.** It sees every access to an object, also to names that do not exist yet. Older JavaScript cannot do that, so a full copy is not possible.
- **`WeakRef`.** A script cannot find out whether the rest of the program still uses an object. A copy would keep every object in memory.
- **Most of CSS.** The browser throws away rules that it cannot read. A script would have to load the style sheet again and set the styles itself, which is slow. Use `@supports` and a simpler style instead.

## How projects do it: targets, core-js and the cost

**The list of browsers.** Many projects write down their oldest browsers once, for example `chrome >= 109` and `safari >= 16` in a file `.browserslistrc`. Babel reads it if its own config has no `targets`. esbuild has the option `target` and Vite `build.target` for the same purpose. These two change only syntax.

**core-js** is a large collection of polyfills, mostly for the language. It has no `fetch`. A Babel plugin can add imports of the parts that you need. This is a `babel.config.json` for Babel 7.29:

```json
{
  "targets": "chrome 79",
  "presets": ["@babel/preset-env"],
  "plugins": [
    ["babel-plugin-polyfill-corejs3", { "method": "usage-global", "version": "3.50" }]
  ]
}
```

`usage-global` means: look which new methods the code uses, and add them for the whole page. core-js has to be installed too. When a bundler runs Babel with this config, the output of our example also contains this line:

```javascript
import "core-js/modules/es.array.find-last.js";
```

With the target `chrome 97`, the line is gone. Many older projects use the option `useBuiltIns` of `@babel/preset-env` for the same job. Babel 8, from June 2026, has removed it and points to the plugin.

**The cost.** People with new browsers load code that they do not need. When we asked Babel for all finished features in core-js, it took 284 files for Internet Explorer 11 and 7 for Chrome 150. So check your list now and then.

**Load it only where it is missing.** A feature test can decide that in the browser:

```javascript
async function start() {
  if (!Array.prototype.findLast) await import('./find-last.js');
  await import('./app.js');
}
start();
```

Chromium 159 did not ask for `find-last.js`. When we removed the method first, it loaded the polyfill and then the app. The loader is new syntax itself: it needs Chrome 63 or later.

**Keep polyfills on your own domain.** A script from another domain can do everything on your page that your own code can do. The service polyfill.io sent each browser the polyfills that it needed. In February 2024 the domain was sold. In June the security firm Sansec reported that the service sent harmful code to some mobile visitors. By its count, more than 100,000 sites used it.

# Common Pitfall

**Loading the polyfill too late.** A static `import` always runs before the rest of its file. In Chrome 90, this file would fail:

```javascript
import './app.js';
if (!Array.prototype.findLast) await import('./find-last.js');
// The list is open
// TypeError: loans.findLast is not a function
```

Put `import './find-last.js'` above `import './app.js'`, or use the function `start` from the last section.

- **Writing the polyfill in new syntax.** With `?.` inside, the file fails in Chrome 79, which needs it. An [arrow function](/javascript/trivia/js-arrow-vs-regular-functions) is wrong too, because its `this` is not the array.
- **Testing only in a new browser.** There, the `if` skips your code. Keep the built-in method in a variable, delete it, run the polyfill, and compare the two.
- **Forgetting packages.** Many setups do not send `node_modules` through Babel. If a package contains new syntax, the old browser gets it unchanged.

# Follow-Up

**"Write a polyfill for `map`."** Ask first whether it should be a function of its own or a method on `Array.prototype`. Then the interviewer watches the rules. The callback gets the value, the index and the list. The second argument becomes `this`. Holes stay holes, and the new list has the same length. The old list does not change, and a missing callback is an error. Do not use `map` itself. You can practice it in [includes, forEach, map and reduce by hand](/javascript/coding/js-includes-and-array-callbacks) and with [bind](/javascript/coding/js-implement-bind). [This page](/javascript/trivia/js-array-polyfill-read-and-explain) explains such a polyfill line by line.

**"How do you add a polyfill in a Vite project?"** Import it in the first line of `main.js`: `import './find-last.js'`, or `import 'core-js/actual/array/find-last'` from core-js. In our build with Vite 7.3 it ran before the app. The [polyfills that webpack 5 dropped](/javascript/trivia/js-webpack-5-vs-4-and-vite) are something else: modules of Node.js.

**"Does TypeScript add polyfills?"** No. `target` rewrites syntax and also picks the default `lib`, and `lib` only tells the compiler which methods exist. With the target ES2019, TypeScript 5.9 reported `findLast` as an error. With `lib` set to ES2023 and DOM, the error was gone, but the output was the same. So a wrong `lib` hides the gap.

**"Do we still need polyfills?"** Less than before. New versions of all big browsers have had `findLast` since August 2022. Look at the browsers of your own visitors, and compare them with the table of versions on MDN.

# Takeaway

Rewrite new syntax before the browser sees it. Add missing functions before your code calls them. Babel does the first job, core-js the second. A good polyfill tests for the feature and keeps every rule of the built-in one.

# Incident Card

**The Order Screen in the Tea Shop.** A tea shop shows its orders on a web page, on an old Windows 7 laptop. Chrome 109 is the last version for that system. After an update, the page stays empty, and the console says: TypeError: orders.toSorted is not a function. The build uses esbuild with the target chrome109. What do you change?

- The build does not add missing methods. Load a polyfill for toSorted before the app's own code. (correct)
- The target is too new for this laptop. Set it to chrome80, and esbuild rewrites toSorted into code that Chrome 109 knows.
- The method is missing, so make the call optional. With orders.toSorted?.(byTime), the old browser skips the sorting and still shows the orders.

Not quite. Chrome 109 can read the file, but toSorted came with Chrome 110. For esbuild, orders.toSorted(byTime) is a normal call of a method, so it stays the same with every target. An optional call gives undefined where the method is missing, so there is no list to show. Reread Polyfill vs transpiler: two different gaps.
