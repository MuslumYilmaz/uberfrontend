---
title: "What is an IIFE in JavaScript, and do you still need one?"
slug: "js-iife"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates, often in their first years, who are asked what an IIFE is or who find one in old code and in the output of a build"
intent: "Say in 20 seconds what an IIFE is and what it was for, repair two scripts that use the same name in three ways, and know where an IIFE is still a good choice."
target_words: 1700
primary_keyword: "IIFE in JavaScript"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. js-closures explains closures, js-block-scoped-or-function-scoped the loop with var and setTimeout, js-hoisting function declarations (linked at the word), js-esm-vs-cjs modules, js-arrow-functions this. This page links all five and repeats none. js-use-strict-describe explains strict mode and is linked too."
  - "Everything that the page prints was printed by a run on 2026-12-31: Chromium 159.0.8154.112 for the two scripts, the repairs, the async IIFE, onclick and the quiz, Node.js 22.24.0 for the table of forms and the missing semicolon, React 19.3.1 (development build), esbuild 0.28.1, webpack 5.105.2, Vite 7.3.6, TypeScript 5.9.3, ESLint 10.16.0, Prettier 3.10.2."
  - "Also run, without output on the page: each repair in only one of the two files (both buttons are right, the other file leaves its name on window), const in one file and var in the other in both orders (SyntaxError in the second file), a module opened from a file:// address (blocked by CORS in Chromium), the order of a module and a classic script in the head, a try around an async IIFE that throws, a function in a block with and without strict mode, this in all four cases, the name of an IIFE in a stack trace, webpack with and without names to protect."
  - "webpack 5 leaves the wrapper out in production mode when nothing is left to protect: a file that only prints a constant became one line. With a variable that a click handler needs, the output is an IIFE."
  - "esbuild: npx esbuild title.js --format=iife with the two lines const next = '14:20'; and document.title = 'Next bus: ' + next; gives (() => {, the two lines and })();. With --bundle, iife is the default for the platform browser. For node and neutral the output had no wrapper."
  - "The sentence on !function rests on Terser 5.46.0. It writes a function IIFE that it keeps this way, and leaves an arrow IIFE in brackets. It removes an IIFE completely when nothing is left to protect."
  - "A top-level const of one classic script can be read in the next one, and window.next is undefined. A property that a script sets on window does not block a later const."
  - "Prettier does not repair the missing semicolon. It joins the two lines, because the code really is a call. With semi: false it writes a semicolon in front of a bracket at the start of a line."
  - "React 19.3.1, useEffect(async () => ...): a warning in the console at the first render, and when the dependency changed, TypeError: destroy is not a function. Without an error boundary React removed the whole app from the page. With StrictMode this happened at the first render of the development build. In a production build the first render worked and the change failed in both cases, with a short variable name in the message (o is not a function)."
  - "The file:// rule was run in Chromium only. That Firefox and Safari block it too is general knowledge, confirmed by the senior reader. The words of an error differ there as well."
  - "Two readers saw a first version. Their findings are worked in."
  - "Only GeeksforGeeks could be opened from the work machine. developer.mozilla.org, w3schools.com and flaviocopes.com are blocked there, and the other sources were not opened. The sentences on modules (strict mode, own scope, run like defer, CORS) were run in Chromium and agree with search excerpts of MDN."
  - "From general knowledge: the usual form of a jQuery plugin, the way people say IIFE (also in search excerpts of Wikipedia), and that snippets for chat or statistics are often an IIFE."
  - "Internal links point to free pages only: js-closures, js-block-scoped-or-function-scoped, js-hoisting, js-esm-vs-cjs, js-arrow-functions, js-use-strict-describe, react-useeffect-purpose."
search_intent: "A frontend candidate wants to know what an IIFE is, why it has brackets around it, what it was used for, and whether modules and const have made it useless."
reader_promise: "You can say in 20 seconds what an IIFE is, show the bug that it prevents, compare it with a block and a module, and name the places where it still helps."
unique_angle: "Two small scripts on a beach page use the same name, and one button shows the wrong time for the bus. The same bug is repaired with an IIFE, a block and a module. Every message comes from a run."
what_this_adds_beyond_basics: "What a short definition leaves out: that const alone does not separate two scripts, what each repair lets out, why some forms fail without an error, what React does with an async effect, and which build tools still write an IIFE."
competitor_query: "what is an IIFE in javascript why use iife vs module async iife"
competitor_review_file: "content-reviews/trivia/javascript/js-iife.json"
competitor_takeaways:
  - "MDN defines the word, says that modules and block scope have taken over many uses, and names async code as a use that is left."
  - "GreatFrontEnd explains why a declaration cannot be called at once and lists void and ! as other forms."
  - "GeeksforGeeks shows the shape, a returned value and a counter with private state on one short page."
competitor_gaps:
  - "The GeeksforGeeks page shows no bug that an IIFE prevents, no error message and no word on modules or blocks."
  - "The excerpts of the GreatFrontEnd answer stay with the syntax and do not compare the IIFE with a module."
  - "The excerpts of the MDN entry do not show what happens when two scripts use the same name."
sources:
  - "https://developer.mozilla.org/en-US/docs/Glossary/IIFE"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/function"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules"
  - "https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-function-definitions"
  - "https://tc39.es/ecma262/multipage/ecmascript-language-lexical-grammar.html#sec-automatic-semicolon-insertion"
  - "https://esbuild.github.io/api/#format-iife"
  - "https://eslint.org/docs/latest/rules/no-unexpected-multiline"
  - "https://react.dev/reference/react/useEffect"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "What is an IIFE?" or as a line of code: "What does `(function () { … })();` do, and why does it have so many brackets?" The usual next question is whether you still need it.

# Short Answer

`(function () { … })();` is an IIFE (say "iffy"). The outer brackets hold a function, and the pair at the end calls it at once. A name that you declare inside is not visible outside.

Old JavaScript had no modules, no `let` and no `const`. A function was the usual way to hide a name from the other scripts on the page, so a whole file was often one IIFE.

Today a module hides its names by itself. A block `{ }` hides `const` and `let`, but not `var`. So new code rarely needs an IIFE for this. It can still help when you want `await` in a script that is not a module, or one value from several steps.

# Example

## Example: two scripts, one name

The website of a beach has two buttons. One shows the next bus to town, the other the next boat. Two people wrote the files:

```html
<button id="bus">Next bus</button>
<button id="boat">Next boat</button>

<script src="bus.js"></script>
<script src="boat.js"></script>
```

```javascript
// bus.js
var next = '14:20';
document.querySelector('#bus').addEventListener('click', function () {
  console.log('Next bus: ' + next);
});

// boat.js
var next = '16:05';
document.querySelector('#boat').addEventListener('click', function () {
  console.log('Next boat: ' + next);
});
```

We clicked on both buttons in Chromium 159:

```text
Next bus: 16:05
Next boat: 16:05
```

The bus leaves at 14:20, so people come too late for it.

A script tag without a `type` loads a **classic script**. All classic scripts of a page share one **global scope**. A second `var` with the same name is allowed there and gives no error. So there is only one variable `next`, and `boat.js` writes its own time into it. The clicks come later and read that value.

**`const` alone does not repair this.** Outside all braces, `const` and `let` are global too, although they are not on `window`. With `const next` in both files, `boat.js` stops with `SyntaxError: Identifier 'next' has already been declared`. (All error texts on this page are those of Chrome.) No line of the file runs, so the second button does nothing. The error is the same if only one of the two files uses `const` or `let`.

# Deeper Explanation

## Three repairs: IIFE, block, module

Each repair gives `bus.js` a scope of its own. One changed file is enough to keep the two apart. We changed both, so a third script finds no `next` either.

```javascript
// Repair 1: an IIFE around the file
(function () {
  var next = '14:20';
  document.querySelector('#bus').addEventListener('click', function () {
    console.log('Next bus: ' + next);
  });
})();
```

```javascript
// Repair 2: a block around the file, and const
{
  const next = '14:20';
  document.querySelector('#bus').addEventListener('click', function () {
    console.log('Next bus: ' + next);
  });
}
```

```html
<!-- Repair 3: modules. The two files stay as they are. -->
<script type="module" src="bus.js"></script>
<script type="module" src="boat.js"></script>
```

After each repair, the same two clicks print the right times:

```text
Next bus: 14:20
Next boat: 16:05
```

*The three repairs, with the tags as printed above.*

| Point | IIFE | Block with `const` | Module |
|---|---|---|---|
| Stays inside | Every name that you declare, also with `var` | `const`, `let` and `class`. A `var` gets out | Every name that you declare |
| Runs | When the browser reaches the tag | When the browser reaches the tag | After the browser has read the HTML |
| Shares a name on purpose | `window.next = next` | `window.next = next` | `export` and `import` |
| Can use `await` | If the function is `async` | No | Yes |
| Good to know | Works in very old browsers too | Without strict mode, a `function` in it gets out as well | Always in strict mode. Does not load if you open the HTML from your disk (`file://`) |

[Strict mode](/javascript/trivia/js-use-strict-describe) means stricter rules. A classic script gets them with `'use strict';` in its first line.

For a new page, take [modules](/javascript/trivia/js-esm-vs-cjs). If Vite or webpack bundles your files, every file has a scope of its own already.

## Why the brackets around the function?

A statement that starts with the word `function` is a [function declaration](/javascript/trivia/js-hoisting). A declaration needs a name, and it is not a value, so you cannot call it on the spot.

The brackets `( )`, also called parentheses, change that. After an opening bracket, JavaScript expects a value. So it reads the same words as a **function expression**, and a value can be called.

*The sign … stands for the body of the function.*

| You write | What happens |
|---|---|
| `function () { … }()` | `SyntaxError: Function statements require a function name` |
| `function show() { … }()` | `SyntaxError: Unexpected token ')'` |
| `function show() { … }('14:20')` | No error, but `show` does not run |
| `(function () { … })()` | The function runs |
| `(function () { … }())` | The function runs |
| `!function () { … }()` and `void function () { … }()` | The function runs, because the operators `!` and `void` need a value too. What it returns gets lost. Some minified files use `!` |
| `const time = function () { … }()` | The function runs, because a value has to follow `=` |
| `(() => { … })()` | The function runs |
| `() => { … }()` and `(() => { … }())` | `SyntaxError: Unexpected token '('` |

In the second row, the declaration ends at `}`. What is left is `()`, and empty brackets are not a value. In the third row, `('14:20')` is left. That is a value, so there is no error, and `show` is never called.

An arrow function is a value already, but JavaScript allows no call directly after its `}`. So it always needs brackets of its own, also after `=`.

## Where you still meet an IIFE in JavaScript

**`await` in a classic script.** Outside an `async` function, Chrome refuses the whole file: `SyntaxError: await is only valid in async functions and the top level bodies of modules`. An IIFE can be such a function:

```javascript
(async () => {
  const response = await fetch('/bus/next.json');
  if (!response.ok) throw new Error('Status ' + response.status);
  const bus = await response.json();
  console.log('Next bus: ' + bus.time);
})().catch((error) => {
  console.log('No bus times: ' + error.message);
});

console.log('This line does not wait');
// This line does not wait
// Next bus: 14:20
```

The function starts at once and runs up to the first `await`. Then the code below goes on. The call returns a promise, so add `.catch`. `fetch` itself fails only when no answer comes. A 404 or a 500 is an answer too, so the code checks `response.ok`. A `try` around the whole IIFE is over before these errors come. Inside the function, `try` works.

**`await` in `useEffect`.** React wants [an effect](/react/trivia/react-useeffect-purpose) to return nothing or a cleanup function. An `async` function always returns a promise. So the async part goes inside. Here `stop` is a prop of the component, and `time` is its state:

```jsx
useEffect(() => {
  let current = true;
  (async () => {
    const response = await fetch(`/bus/${stop}.json`);
    if (!response.ok) throw new Error('Status ' + response.status);
    const bus = await response.json();
    if (current) setTime(bus.time); // ignores an answer for an old stop
  })().catch(() => {
    if (current) setTime('unknown');
  });
  return () => { current = false; };
}, [stop]);
```

We also tried `useEffect(async () => { … }, [stop])`. The development build of React 19.3 gave a warning. When `stop` changed, React threw `TypeError: destroy is not a function`. Nothing caught it, so the page was empty. In `StrictMode` this happened at the start.

**One value from several steps.** Without a function, you need a `let` that several lines change, or a nested `? :`. An IIFE keeps `label` a `const`:

```javascript
const free = 3;

const label = (() => {
  if (free === 0) return 'Full';
  if (free < 5) return `Only ${free} seats left`;
  return 'Seats available';
})();

console.log(label); // Only 3 seats left
```

A small function with a name is often better: `const label = seatLabel(free);`. The name says what the lines do, and you can test the function and use it again. The IIFE is fine for short steps that you need once.

**The output of build tools.** We gave esbuild 0.28 a file with two lines and the option `--format=iife`. The output starts with `(() => {` and ends with `})();`. For a browser bundle this is the default, and webpack 5 usually does the same. Vite loads its files as modules, so they need no wrapper.

**Old libraries.** Before modules, a library was often one variable that got its value from an IIFE. This is the **module pattern**: public functions around private data.

```javascript
var board = (function () {
  var notices = []; // no other code can reach this variable
  function add(text) { notices.push(text); }
  function last() { return notices[notices.length - 1]; }
  return { add: add, last: last };
})();

board.add('The bus at 14:20 is full');
console.log(board.last()); // The bus at 14:20 is full
console.log(board.notices); // undefined
```

## IIFE or something newer?

*In new code.*

| You want | Write |
|---|---|
| Keep the names of a file to yourself | A module |
| Keep a helper variable out of the lines below | A block with `const` |
| Private data behind a few functions | A module that exports the functions, or a class with a private field such as `#notices` |
| `await` in a classic script or in an effect | An async IIFE, or an async function with a name |
| One value from several steps | A small function with a name, or a short IIFE |
| A script for other people's websites | An IIFE. It hides your names and works with a normal script tag |

# Common Pitfall

**A missing semicolon before the bracket.** This code stops before the function runs:

```javascript
const next = '14:20'
(function () {
  console.log('Next bus: ' + next);
})();
// TypeError: "14:20" is not a function
```

JavaScript does not end a statement at every line break. A line that starts with `(` can belong to the line above, so the text `'14:20'` is called like a function. TypeScript and the ESLint rule `no-unexpected-multiline` report this before the code runs. Projects without semicolons write `;(function () {`.

- **No call at the end.** `(function () { … });` creates a function and does nothing with it, without an error. After `const label = (() => { … });`, `label` is the function and not the text.
- **A forgotten declaration.** Without `var`, `let` or `const`, the line `next = '14:20';` inside an IIFE writes to a global variable. If there is none, JavaScript creates it. Strict mode throws `ReferenceError: next is not defined` then, but it does not protect a variable that exists.
- **Names that the HTML needs.** `<button onclick="showBus()">` looks for a global function. In an IIFE or a module it is not global, and a click gives `ReferenceError: showBus is not defined`. Use `addEventListener` in the file. If you cannot change the HTML, write `window.showBus = showBus;`.

# Follow-Up

**"Is an IIFE a closure?"** They are two different things. An IIFE is a function that is called right where it is written. A [closure](/javascript/trivia/js-closures) is a function together with the variables around it that it still uses. The two often meet: in the first repair, the click handler is a closure over `next`, and the IIFE gives it a `next` of its own.

**"Why not declare a function and call it in the next line?"** You can, and in a module or an effect it is often easier to read. In a classic script, the name of that function is global again.

**"What did an IIFE do for `var` in a loop?"** It gave every step of the loop its own copy of the variable. `let` does this today, as [the loop with `setTimeout`](/javascript/trivia/js-block-scoped-or-function-scoped) shows.

**"Can an IIFE have arguments and a name?"** Yes, both. Many jQuery plugins start with `(function ($) {` and end with `})(jQuery);`, so inside, `$` is jQuery. The name in `(function start() { … })()` is known only inside the function.

**"Arrow function or `function`?"** Without `this` and `arguments` in the body, both do the same. An [arrow function](/javascript/trivia/js-arrow-functions) takes `this` from the code around it. In `(function () { … })()`, `this` is `window`, or `undefined` in strict mode.

# Takeaway

An IIFE is a function that you call in the place where you write it. Its old job was to hide names, and modules and blocks do that job today. An IIFE still fits for `await` in a classic script, for one value from a few short steps, and for a script on other people's websites.

# Incident Card

**The Chat Button in the Museum.** The website of a museum loads two files with normal script tags: first its own file tickets.js, then chat.js from another company. Both files contain the line const config = { … } outside all functions. The chat button does not appear, and the console says: SyntaxError: Identifier 'config' has already been declared. You cannot change chat.js, and no other file uses a name from tickets.js. What do you do?

- Put all the code of tickets.js into an IIFE, so that its config stays inside. (correct)
- Write var instead of const in tickets.js. A name that is declared with var may be declared a second time.
- Add defer to the tag of tickets.js, so that it runs after chat.js. Then the two files no longer get in each other's way.

Not quite. Classic scripts share one global scope, and const works there only with a name that no other script has declared. With var in tickets.js the name is taken too, so chat.js stops with the same error. With defer the order changes: chat.js gets the name, and now tickets.js stops. Reread Example: two scripts, one name.
