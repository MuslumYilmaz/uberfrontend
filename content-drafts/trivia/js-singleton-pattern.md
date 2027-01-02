---
title: "Singleton pattern in JavaScript: a module, a class, and why tests hate it"
slug: "js-singleton-pattern"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked to write a singleton in JavaScript, and developers whose shared object causes red tests, two connections or mixed-up visitors"
intent: "Write a singleton as a module, a class and a closure, repair it for creation that takes time, and decide when to pass the object in."
target_words: 1800
primary_keyword: "singleton pattern in javascript"
status: "converted"
notes_for_conversion:
  - "Written on 2027-01-01 for cdn/questions/javascript/trivia.json as a free trivia page. js-design-patterns has the overview of the patterns, js-closures and js-iife the closure, js-esm-vs-cjs the module formats, js-solid-principles the D of SOLID, js-single-threaded the one thread, react-state-management-redux the stores, web-csr-vs-ssr the server, angular-dependency-injection the injectors, react-testing-loading-component the fakes, js-once the exercise. This page links all eleven and repeats none."
  - "Every code block of the page was run on 2027-01-01 with Node.js 22.24.0, and the modules also in Chromium 159.0.8154.112. Two callers at the same time: connectBoard waits 500 ms. Keeping the board gave two connections, and the third call got the second board. Keeping the promise gave one. Without catch, a call after the repair of the board still got the old error."
  - "Top-level await: after a failure, a second import() of the same file gave the same error in Node.js and in Chromium, and connectBoard was called once."
  - "Where one ends, in Chromium: board.js and board.js?v=2 gave two objects, and so did board.js#x. An iframe, a module worker and a second tab each started on line 1. Two tabs with one SharedWorker got line 1 and line 2. In Node.js: a package with its own file for import and for require gave two objects, a package in two folders gave two, also in the bundles of esbuild 0.28.1 and Vite 7.3.6, and also when both folders have the same version."
  - "Hot reload, Vite 7.3.6 in Chromium: main.js accepts itself, board.js was saved. The page did not load again, board.js came a second time with ?t= and a number, the new board started on line 1, and the timer of the old one went on. A timer that board.js stops in import.meta.hot.dispose went on too, because main.js was the file that accepted the change. So the page does not name dispose. In the dev server itself (ssrLoadModule), the old board and its timer were still there after the page was loaded again. An object on globalThis stayed the same."
  - "Two copies, second round: a package with different code for import and for require gave two objects in Node.js and in the bundles of esbuild 0.28.1 and webpack 5.105.2. With a thin file around the CommonJS one, it was one object in all three. npm dedupe was run against a small registry on the work machine with made-up packages: 1.0.0 and 1.1.0 in the tree, a range of ^1.0.0, one copy afterwards."
  - "Two callers, second round: after an error of connection 1 and a new connection 2, a late close event of connection 1 emptied the variable, and a third connection was opened. With a check for the own promise there were two. A static import of a file with a failed top-level await: neither the importing file nor the file above it ran."
  - "A constructor that calls getBoard() itself: two boards without any await, or endless calls (RangeError)."
  - "Server, Node.js: two requests 20 ms apart, the first one waits 60 ms for its data. Ana got Line 9, the line of Ben. One after the other, both were right. One object that is passed to both requests gave the same mistake, one object for each request did not."
  - "Tests: Vitest 5.1.2 and Jest 30.2.0. Both give each test file its own modules. With --no-isolate, Vitest shared them between two files, and the second file started on line 3. jest.resetModules was tried with require only."
  - "React 19.3.1 in jsdom with React Testing Library: one first render and three more made four boards with new Board() in the component, and one with useState(() => new Board()). In StrictMode the function of useState ran twice, and all renders got the same one of the two boards. The printed code with the context was run. useRef(new Board()) also made one in each render."
  - "Subclass and freeze: run in Node.js. new WideBoard() after new Board() gave the old object, a field of WideBoard was written onto it, and a private field threw Cannot initialize #key twice on the same object. A frozen board threw a TypeError for a new or replaced property, in a module or another script in strict mode. In old scripts such a change is ignored without an error."
  - "TypeScript 5.9.3: new Board() with a private constructor gives error TS2673, and the emitted JavaScript runs."
  - "Quiz: the code of the story and the three answers were run with ten calls. Today: one request, five of ten texts right. Map of words: ten requests. Class: one request, five of ten right. Map of promises: two requests, all right."
  - "Angular 21.2.25 in Chromium: two components got the same service with providedIn root, a third one that lists it in its providers got its own."
  - "Not run: Firefox, Safari. Read only as search excerpts on 2027-01-01, because the sites cannot be opened from the work machine: MDN on the module graph, the HTML standard on the module map, nodejs.org, vite.dev, vitest.dev, patterns.dev and greatfrontend.com. Not read at all: the sources on private elements, Object.freeze, jestjs.io and react.dev. What the page says there rests on our runs."
search_intent: "A frontend candidate wants to write a singleton in JavaScript, say why a module is usually enough, and answer the questions that follow: creation that takes time, tests, servers, and whether it is an anti-pattern."
reader_promise: "You can write a singleton as a module, a class and a closure, keep it correct when creation takes time, and say when to pass the object in instead."
unique_angle: "One departures board in all versions, run in Node.js, Chromium, Vite and Vitest. The page shows where one object becomes two, and the red test that a shared object causes."
what_this_adds_beyond_basics: "What the usual answer leaves out: two callers during an await, a failure that stays for ever, a table of the places where one object becomes two, one object for all visitors of a server, and a red test with three ways out."
competitor_query: "singleton pattern javascript interview question"
competitor_review_file: "content-reviews/trivia/javascript/js-singleton-pattern.json"
competitor_takeaways:
  - "GreatFrontEnd defines one shared instance within a limit, recommends a module export, and warns of workers, iframes, processes and tests."
  - "patterns.dev asks first whether a value in a module is enough, then shows a class with a private static field and a reset for tests."
  - "GeeksforGeeks gives a short definition and one closure with getInstance that prints true."
competitor_gaps:
  - "The excerpts of GreatFrontEnd do not say what happens when two callers wait for a connection at the same time."
  - "The excerpts of patterns.dev show no failed creation and no second address of the same file."
  - "GeeksforGeeks does not mention modules, tests or servers in its answer on JavaScript."
sources:
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph"
  - "https://html.spec.whatwg.org/multipage/webappapis.html#module-map"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze"
  - "https://nodejs.org/api/esm.html"
  - "https://vite.dev/guide/api-hmr"
  - "https://vitest.dev/api/vi.html"
  - "https://jestjs.io/docs/jest-object"
  - "https://react.dev/reference/react/useSyncExternalStore"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The task is short: "Write a singleton in JavaScript." Or it comes as a question: "What is the singleton pattern in JavaScript, and is it an anti-pattern?" The usual next steps: "What if creating the object takes time?" and "How do you test code that uses it?"

# Short Answer

A **singleton** is one object that the whole program shares, with one place to get it.

**In JavaScript, I write it as a module.** The code of a module runs once, and every `import` gets the same object. A class that always returns the same object also works, but I rarely need it.

**"Once" has limits.** Each tab, iframe, worker and server process has its own modules, and so its own object.

**The price is global state:** data that every file can reach and change. Tests share them, and on a server all visitors share them. So when each test or each visitor needs its own object, the module must not keep it. Then I create the object at the start of the program, the test or the request, and pass it to the functions.

# Example

## Example: one board for all buses

A bus station has one large board for the next buses. Two parts of the program write on it: the timetable and the messages about delays. This class remembers which lines are taken. Sending the text to the real board is left out.

```javascript
class Board {
  #lines = [];

  show(text) {
    return this.#lines.push(text); // the new length, so the number of the line
  }
}
```

If each part creates its own `Board`, both begin on line 1. The second text covers the first:

```javascript
console.log(new Board().show('14:05 Lakeside')); // 1
console.log(new Board().show('14:20 Harbor, 10 minutes late')); // 1
```

So both parts need the same object. There are three ways to write this.

### 1. A module

```javascript
// board.js, below the class Board
let board; // only this file can see it

export function getBoard() {
  board ??= new Board(); // only if board is still empty
  return board;
}
```

```javascript
// main.js
import { getBoard } from './board.js';

console.log(getBoard().show('14:05 Lakeside')); // 1
console.log(getBoard().show('14:20 Harbor, 10 minutes late')); // 2
```

The class is not exported, so no other file creates a second board by mistake. Even shorter is `export const board = new Board();`. Then the board is created as soon as the file is loaded.

### 2. A class

```javascript
class OnlyBoard {
  static #only;
  #lines = [];

  constructor() {
    if (OnlyBoard.#only) return OnlyBoard.#only;
    OnlyBoard.#only = this;
  }

  show(text) {
    return this.#lines.push(text);
  }
}

console.log(new OnlyBoard() === new OnlyBoard()); // true
```

If a constructor returns an object, `new` gives you that object and not the new one. This surprises readers, so many people write a static method instead. The constructor is then a normal one:

```javascript
// inside the class OnlyBoard
static getInstance() {
  OnlyBoard.#only ??= new OnlyBoard();
  return OnlyBoard.#only;
}
```

But now `new OnlyBoard()` makes a second board again. JavaScript has no private constructor, and TypeScript checks its own only before the program runs. To stop it, do not export the class, or let the constructor throw an error or return the old board.

### 3. A closure, for scripts without modules

```javascript
const getBoard = (function () {
  let board;
  return function () {
    if (!board) board = new Board();
    return board;
  };
})();
```

The outer function [runs at once](/javascript/trivia/js-iife) and hides the variable, as the file does in the first version. The inner function [can still use it](/javascript/trivia/js-closures). Put the class inside too, or other scripts can call `new Board()`. The exercise [Once](/javascript/coding/js-once) trains the same idea.

**Which one in an interview?** Write the module. If they want a class, show `getInstance()`.

# Deeper Explanation

## Two callers at the same time

Often the program must first connect to the board, and that takes time. Then this version has a bug:

```javascript
let board;

export async function getBoard() {
  if (!board) board = await connectBoard(); // wrong: two callers, two connections
  return board;
}
```

The second caller comes while the first one is still waiting. The variable is empty, so both connect, and they get different boards. The repair: keep the promise, not the result.

```javascript
let ready; // the promise of the first call

export function getBoard() {
  ready ??= connectBoard().catch((error) => {
    ready = undefined; // the next call may try again
    throw error; // the callers who wait must hear about it
  });
  return ready;
}
```

*Our `connectBoard` takes half a second. We called `getBoard` twice at once with the board on. Then we did the same with the board off, and called once more with the board on again.*

| What the variable keeps | Connections for two calls at once | After a failure |
|---|---|---|
| The board | 2 | The next call tries again |
| The promise, without `catch` | 1 | Every later call gets the old error |
| The promise, with `catch` | 1 | The next call tries again |

- **If the connection breaks later,** set `ready = undefined` too, but only if `ready` still holds this connection. Without this check, a late `close` event of the old connection threw away the new one in our test.
- **If no answer ever comes,** all callers wait for ever. `connectBoard` needs a time limit.
- **With `export const board = await connectBoard();`** there is also only one connection. But if it fails, no file that imports it runs. A later `import()` gets the same error, until the page is loaded again.

## More awkward questions

**"What if the second caller wants other settings?"** `OnlyBoard` would ignore them, and nobody gets an error. Give the settings once, and throw an error if somebody asks for different ones. Here, a board keeps its number of `rows`:

```javascript
export function getBoard(rows) {
  board ??= new Board(rows ?? 12);
  if (rows && rows !== board.rows) throw new Error(`It has ${board.rows} rows`);
  return board;
}
```

If you need one board for each platform, keep them in a `Map`. Then it is no longer a singleton.

**"Can I extend the class?"** Better not. After `new OnlyBoard()`, `new WideBoard()` gives you the old board, without the methods of `WideBoard`. A private field of `WideBoard` is added to this old board. The second `new WideBoard()` tries to add it again, and that throws a `TypeError`.

**"Does it help to freeze the object?"** Only a little. After `Object.freeze(board)`, nobody can add, replace or delete a property of this object. But private fields still change: our frozen board went on to line 2. And `Board.prototype.show` can still be replaced.

## Where "one" ends

The browser keeps each loaded module under its full address, separately for each page and each worker. If you find two boards, look here:

*Tried with Chromium 159, Node.js 22, Vite 7.3, webpack 5 and esbuild.*

| Where | How many boards | What helps |
|---|---|---|
| One file under two addresses, `board.js` and `board.js?v=2` | Two | Import it under one address |
| A package that is in `node_modules` twice, even in the same version | Two, also in the finished bundle | `npm ls` with its name shows both. `npm dedupe` removes one if one version fits all |
| A package that has one file for `import` and one for `require` | Two, if both are loaded and each has its own code | Load it in [one way](/javascript/trivia/js-esm-vs-cjs) |
| An iframe, a worker or a second tab | One more in each | Send messages, for example with `postMessage` or, between tabs, a `BroadcastChannel` |
| Hot reload: a tool puts the changed `board.js` into the running program | A new one. The old one and its timers may live on | Load the page again. If it runs in the dev server, start the server again |

**On a server, one object can be too few.** One process answers many visitors with the same modules. We kept the favorite line of the visitor in a singleton. Ana's page saved "Line 4" and waited for the next buses. Meanwhile, Ben's page saved "Line 9". Then Ana read "Line 9". With one visitor at a time, you may not notice it. So never share the data of one visitor. Create them for each request, also for [pages that the server renders](/javascript/trivia/web-csr-vs-ssr).

A pool of database connections is different. It belongs to no visitor, so one for each process is right.

## Why tests hate it

```javascript
// board.test.js
import { expect, test } from 'vitest';
import { getBoard } from './board.js';

test('the first bus stands on line 1', () => {
  expect(getBoard().show('14:05 Lakeside')).toBe(1);
});

test('a message stands on line 1 of an empty board', () => {
  expect(getBoard().show('Platform 2 is closed')).toBe(1);
});
```

```text
FAIL  board.test.js > a message stands on line 1 of an empty board
AssertionError: expected 2 to be 1 // Object.is equality
```

The second test is green when it runs alone. It fails because the first test has already used the board. By default, Vitest and Jest load the modules again for each test file, but not for each test.

*Three ways out. Each one made both tests green in Vitest 5.1.*

| Way | What the test does | The price |
|---|---|---|
| A reset function | `beforeEach(resetBoard)`. In `board.js`, it sets `board = undefined` | This function exists only for tests. A file that saved the old board keeps it |
| Load the module again | `vi.resetModules()`, then `await import('./board.js')`. In Jest: `jest.resetModules()`, then `require` | All files that were imported at the top keep the old board |
| Pass the board in | Each test creates its own board | The functions need one more parameter |

The third way needs no trick in the test. In the program, only `main.js` creates the board:

```javascript
// board.js
export function createBoard() {
  const lines = [];
  return { show: (text) => lines.push(text) };
}

// delays.js
export function announceDelay(board, bus, minutes) {
  return board.show(`${bus}, ${minutes} minutes late`);
}

// main.js
import { createBoard } from './board.js';
import { announceDelay } from './delays.js';

const board = createBoard();
announceDelay(board, '14:20 Harbor', 10);
```

```javascript
// delays.test.js, with the same two imports
test('a delay stands on line 1 of an empty board', () => {
  expect(announceDelay(createBoard(), '14:20 Harbor', 10)).toBe(1);
});
```

The program still has one board, but strictly speaking no singleton: there is no place where every file can get it. This is called dependency injection. It helps with the [D in SOLID](/javascript/trivia/js-solid-principles).

- **Keep the module** while one object is enough for everybody, such as a list of platforms or a pool on a server.
- **Pass the object in** as soon as somebody needs their own: each test, each visitor on a server, or a second board. A test can then also pass a [fake](/react/trivia/react-testing-loading-component).

## In React

- **One for the app:** create it outside of all components, and pass it in through a context:

```jsx
// main.jsx. In another file: export const BoardContext = createContext(null);
const board = createBoard(); // on a server: once for each request

createRoot(document.getElementById('root')).render(
  <BoardContext value={board}>
    <App />
  </BoardContext>,
);
```

- **One for each component:** `useState(() => new Board())` is fine. React calls this function only for the first render and keeps the result. In development, `StrictMode` calls it twice and throws one result away. So it must not open a connection. Do that in an effect.
- **Never create it directly in a component.** With `new Board()` there, each render made a new board in our test.

If the page shows data of the object, React must hear about each change. A [store](/react/trivia/react-state-management-redux), usually one object in a module, does this for you.

# Common Pitfall

- **Saving the object at the top of another file.** Say `delays.js` begins with `const board = getBoard()`. Then a reset in the tests does not reach this file. Call `getBoard()` inside the function.
- **A public field for the object.** With `static only` and not `static #only`, any file that imports the class can write `OnlyBoard.only = null`. The next call then makes a second board.

# Follow-Up

**"When is one object right?"** When the thing behind it exists only once, or when sharing is the point. Examples are the audio player of a page, its connection to the server, or a pool of database connections.

**"Is the singleton an anti-pattern?"** That means: a common solution that often does more harm than good. One object is often fine, but two things can go wrong. First, any function can reach it without saying so. `announceDelay('14:20 Harbor', 10)` does not show that it writes on the board, and a test cannot easily replace it. Passing it in solves this. Second, everybody who has the object can change it, so the order of the calls matters. Passing it in does not solve that.

**"Do you need a lock, as in Java?"** A lock lets only one thread at a time into a piece of code. In one page, [only one piece of code runs at a time](/javascript/trivia/js-single-threaded) anyway. So no other code comes between the check and the new object. There are two exceptions: an `await` between them, and a constructor that calls `getBoard()` itself.

**"Where do you use one without noticing?"** In Angular, a service with `providedIn: 'root'` is one object for the app. A component that provides it again gets its own. [Dependency injection](/angular/trivia/angular-dependency-injection) passes it in. Singleton is one of many [design patterns](/javascript/trivia/js-design-patterns).

# Takeaway

Write it as a module, and keep the promise if you must wait for the object. When each test or each visitor needs its own object, create it there and pass it in.

# Incident Card

**The Words of the Opera.** The page of an opera house shows the words of a song in Italian and in English, side by side. When it opens, ten parts of the page call `getWords(language)` at once, five for each language. Inside, it says `words ??= loadWords(language);` and then `return words;`. Now all ten parts show Italian. The words of each language should be requested only once. What do you change?

- Keep a Map of words. If a language is missing, wait for loadWords(language), then put the words into the Map.
- Make it a class with a static private field. Its constructor takes the language and returns the object that is there.
- Keep a Map of promises. If a language is missing, put the promise of loadWords(language) into the Map at once. (correct)

Not quite. The page needs one result for each language, so one shared object is not enough. A class that returns the old object has the same problem: it ignores the second language. And if the words come into the Map only after the wait, all five callers of a language find it empty. Then each of them sends its own request. Reread Two callers at the same time.
