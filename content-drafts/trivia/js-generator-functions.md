---
title: "Generator functions in JavaScript: what does yield do?"
slug: "js-generator-functions"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked how generator functions work, and developers who meet yield or function* in real code for the first time"
intent: "Explain what a generator function is, follow next() call by call, and decide when a generator is better than an array or an async function."
target_words: 1900
primary_keyword: "generator functions in javascript"
status: "converted"
notes_for_conversion:
  - "Written on 2027-01-01 for cdn/questions/javascript/trivia.json as a free trivia page. js-for-in-vs-for-of has Symbol.iterator for an own object and the two loops, js-nested-list-iterator an iterator by hand, js-event-loop the order of tasks, js-promises-async-await the async functions, js-closures the closures, js-single-threaded the long calculation. This page links all six and repeats none."
  - "All code on the page was run on 2027-01-01 in Chromium 159.0.8154.112 (headless, through Playwright) and in Node.js 22.24.0, with the same output. The script takes the blocks from the finished entry."
  - "12 hours and 25 minutes between two high tides: tutorial of NOAA (search excerpt). Many coasts have another pattern, so the page says on many coasts."
  - "The pages of the API came from a small local server with made-up heights, one page for each month of 2027. The first three days below 0.4 m are 10, 11 and 25 March, so three pages are read. The times with an answer after 100 ms: about 1.28 s one after the other, about 0.22 s with Promise.all in Chromium, which opens six connections to one server."
  - "return() from outside, while a page was on its way: the promise of return() settled only after the page had arrived, and the loop still got the first day of this page. With an empty page, the generator even asked for the page after it. With the signal of an AbortController, the request ended at once and the loop threw an AbortError."
  - "Speed: a loop that adds up a million numbers, medians of 12 runs in Node.js 22.24.0, six times on a busy machine: 1.7 to 1.9 ms with an array, 15 to 23 ms with a generator. filter, map and reduce in a chain: 23 to 26 ms with an array, 45 to 54 ms with the helpers on a generator."
  - "Iterator helpers: Chrome 122, Firefox 131, Safari 18.4, available in all current browsers since March 2025 (MDN and caniuse, search excerpts). Node.js 22 has them (run). TypeScript 5.9.3 knows them with lib esnext, with lib esnext.iterator, and with target esnext without a lib, and not with es2024 (run). That TypeScript 6 has them in es2025 is from search excerpts about its release (not run). Async generators have no helpers in Chromium 159 and Node.js 22 (run), the proposal was at stage 2 in the excerpts."
  - "redux-saga is not installed here. That it yields plain objects, and passes the answer in with next() is from its documentation (search excerpts). The guide of Redux names RTK Query and the listener middleware as the starting point, so the page says some older projects."
  - "TypeScript 5.9.3 writes an async function as a generator for the targets ES2015 and ES2016 (run). For ES5 it writes a state machine."
  - "Quiz: the story and the three answers were run. With next(), the second click showed the photos 21 to 40. With return in place of break, it showed nothing. With a new object in each click, it showed the photos 1 to 20 again. With 150 photos, the check of done ends the last click after 10 photos."
  - "developer.mozilla.org, caniuse.com, tc39.es, redux.js.org, redux-saga.js.org, javascript.info and greatfrontend.com cannot be opened from the work machine. Firefox and Safari were not run."
search_intent: "A frontend candidate wants to explain how a generator function works, what yield and next() do with values in both directions, how a generator differs from an iterator, and when to use one in real code."
reader_promise: "You can explain in half a minute what a generator function is, say what each call of next() runs and returns, and choose between a generator, an array and an async function."
unique_angle: "One tide table carries the page: one day, a delay that goes in, a week, an endless list and twelve pages from an API. Every output comes from a run in Chromium 159 and Node.js 22, also which ways to stop run the finally block."
what_this_adds_beyond_basics: "What the usual answer leaves out: which ways to stop run the finally block, why a second loop cannot go on after a break, what yield* gives back, what break does not stop in an async generator, and when an array is the better choice."
competitor_query: "generator function javascript interview question yield"
competitor_review_file: "content-reviews/trivia/javascript/js-generator-functions.json"
competitor_takeaways:
  - "MDN says exactly what next(), return() and throw() do, and that the first value of next() is ignored."
  - "GreatFrontEnd shows pages of an API with an async generator and explains what break does to it."
  - "GeeksforGeeks is short: function*, yield, next() and three uses, each with a few lines."
competitor_gaps:
  - "The excerpts of MDN do not say when an array or an async function is the better choice."
  - "The excerpts of GreatFrontEnd say nothing about the lost first value, the ignored value of return, or a request that is still on its way."
  - "GeeksforGeeks does not mention break, return(), throw() or the fact that a generator works only once."
sources:
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator/next"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator/return"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield*"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/take"
  - "https://tc39.es/ecma262/#sec-generator-objects"
  - "https://redux-saga.js.org/docs/basics/DeclarativeEffects"
  - "https://redux.js.org/usage/side-effects-approaches"
  - "https://oceanservice.noaa.gov/education/tutorial_tides/tides05_lunarday.html"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes short: "How do generator functions work?" The next ones are about the details: "What does `yield` do?", "What happens with a value that you pass to `next()`?" and "Where have you used one?"

# Short Answer

A **generator function** can stop in the middle and go on later. You write it with a star: `function*`. At each `yield` it hands out a value and waits.

**Calling it runs none of the code in the braces.** The call gives you an object, the generator. Each `next()` on this object runs the code up to the next `yield` and returns `{ value, done }`. With `done: true`, the function has ended.

**The object is an iterator, and it is iterable.** So it also works in a `for...of` loop and with the spread syntax `[...]`. Most code uses the loop and never calls `next()` by hand.

**Take one** when a list has no end, or when you may not need all of it, such as the pages of an API. For a short list that you already have, an array is easier.

# Example

## Example: the high tides of one day

A harbor page shows when the water is high. On many coasts, the next high tide comes about 12 hours and 25 minutes later. That is 745 minutes. We count in minutes after midnight: 310 is 5:10, 480 is 8:00, 720 is 12:00, and the day ends at 1440.

```javascript
function* highTides(time) {
  while (time < 1440) {
    yield time;
    time += 745;
  }
  return time - 1440; // the first high tide of the next day
}

const tides = highTides(310);
console.log(tides.next()); // { value: 310, done: false }
console.log(tides.next()); // { value: 1055, done: false }
console.log(tides.next()); // { value: 360, done: true }
console.log(tides.next()); // { value: undefined, done: true }
```

*What happens in each call.*

| Call | What runs | What comes back | Where the function waits |
|---|---|---|---|
| `highTides(310)` | Nothing of the code in the braces | The generator | Before the first line |
| First `next()` | The check of `while`, then `yield` | `310`, not done | At the `yield` |
| Second `next()` | `time += 745`, the check, then `yield` | `1055`, not done | At the same `yield` again |
| Third `next()` | `time += 745`, the check fails, then `return` | `360`, done | Nowhere, it has ended |
| Fourth `next()` | Nothing | `undefined`, done | Nowhere |

While the function waits, it keeps its variables and its place in the code. Other code can run in the meantime.

A loop makes these calls for you:

```javascript
for (const time of highTides(310)) console.log(time); // 310, then 1055
console.log([...highTides(310)]); // [ 310, 1055 ]
```

- **The loop never sees the 360.** `for...of` and `[...]` stop at `done: true` and ignore the value that comes with it. Use `yield` for everything that belongs to the list.
- **A generator works only once.** An array gives each loop a new iterator, but a generator gives itself. So a second loop over `tides` gets nothing. Call `highTides(310)` again for a new one.

## Iterator vs generator: four words

*The words, with our example.*

| Word | Meaning | Example |
|---|---|---|
| Generator function | A function with a star | `highTides` |
| Generator | The object that its call returns | `highTides(310)` |
| Iterator | Any object with a `next()` method that returns `{ value, done }` | `tides`, or `[3, 7].values()` |
| Iterable | Any object that can give an iterator to a loop, through the method `Symbol.iterator` | An array, a Map, and also `tides` |

So every generator is an iterator. You can also write an iterator by hand, as in [this exercise](/javascript/coding/js-nested-list-iterator). In a class, `*[Symbol.iterator]() { yield* this.items; }` is enough, and [`for...of`](/javascript/trivia/js-for-in-vs-for-of) works with its objects.

## Values that go in: next(value)

Strong wind can hold the water back, so the next high tide comes later. This generator has no end, and it wants to know the delay:

```javascript
function* forecast(time) {
  while (true) {
    const delay = yield time;
    console.log('delay:', delay);
    time += 745 + delay;
  }
}

const tides = forecast(310);
console.log(tides.next(30).value);
console.log(tides.next(20).value);
console.log(tides.next(0).value);
```

```text
310
delay: 20
1075
delay: 0
1820
```

`yield` works in two directions. It hands `time` out and waits. Then `next(20)` puts the 20 in the place of the whole `yield time`, so `delay` is 20.

**Where is the 30?** It is lost. The first `next()` starts the function at the top, and there is no waiting `yield` that could take a value. Give the first data to the function itself, as we do with the 310.

In a `for...of` loop, nothing goes in, and `delay` is `undefined`. So the loop would get 310 and then `NaN`. If both uses should work, write `time += 745 + (delay ?? 0);`. Without the brackets, it is still `NaN`.

## return(), throw() and finally

Two more methods act at the `yield` where the function waits:

- `tides.return(5)` ends the function there, as if this place said `return 5`. You get `{ value: 5, done: true }`.
- `tides.throw(error)` throws the error there. The function can catch it and go on. If it does not, the error comes out of your `throw()` call, and the generator has ended.

In both cases, a `finally` block around the `yield` still runs. You will rarely call `return()` yourself, because a loop does it when it ends early:

```javascript
function* waterLevels() {
  console.log('sensor on');
  try {
    yield 2.1;
    yield 2.6;
    yield 3.2;
  } finally {
    console.log('sensor off');
  }
}

for (const level of waterLevels()) {
  console.log(level);
  if (level > 2.5) break;
}
// sensor on
// 2.1
// 2.6
// sensor off
```

*Chromium 159 and Node.js 22.*

| How you stop | Does `finally` run? |
|---|---|
| You leave the loop early: `break`, an error, or a `return` from the function around it | Yes, at once |
| `const [first] = waterLevels();` | Yes, after one value |
| The loop runs to its end | Yes |
| You call `next()` by hand and then stop | No, it only waits, also at the last `yield` |
| You call `return()` before the first `next()` | No, the code has not started |

**After a `break`, the generator has ended**, unless there is a `yield` in its `finally`. A second loop cannot go on with 3.2. To take some values now and more later, call `next()` yourself and look at `done`:

```javascript
function takeSome(generator, count) {
  const some = [];
  while (some.length < count) {
    const { value, done } = generator.next();
    if (done) break;
    some.push(value);
  }
  return some;
}

const levels = waterLevels();
const now = takeSome(levels, 2); // [ 2.1, 2.6 ]
const later = takeSome(levels, 2); // [ 3.2 ]
```

## yield*: hand out another list

`yield list` hands out the whole list as one value. `yield* list` hands out its items one by one. It takes every iterable, also another generator. So it fits a tree, such as a menu with submenus:

```javascript
const harbor = [
  { name: 'North pier', places: [{ name: 'N1' }, { name: 'N2' }] },
  { name: 'Fish market' },
];

function* names(items) {
  for (const { name, places = [] } of items) {
    yield name;
    yield* names(places);
  }
}

console.log([...names(harbor)]); // [ 'North pier', 'N1', 'N2', 'Fish market' ]
```

`yield*` has a result too: the value of `return` in the inner generator. Here our 360 is useful:

```javascript
function* week(time) {
  for (const day of ['Mon', 'Tue', 'Wed']) {
    yield day;
    // result: the first high tide of the next day
    time = yield* highTides(time);
  }
}

console.log(...week(310)); // Mon 310 1055 Tue 360 1105 Wed 410 1155
```

# Deeper Explanation

## Endless lists and iterator helpers

Which are the next two high tides that come in a morning, between 8:00 and 12:00? Let the list have no end, and stop when you have two:

```javascript
function* allTides(time) {
  while (true) {
    yield time;
    time += 745;
  }
}

const isMorning = (time) => time % 1440 >= 480 && time % 1440 < 720;

const mornings = allTides(310)
  .filter(isMorning)
  .take(2)
  .toArray();
console.log(mornings);
// [ 6270, 7760 ], that is 8:30 on day 5 and 9:20 on day 6
```

`while (true)` is no problem here, because the function runs only when somebody asks for a value. It is **lazy**. It made 11 values, and then `take` closed it. But `[...allTides(310)]` never ends and fills the memory. `take(2)` does not end either if `filter` finds only one.

`filter`, `map`, `take` and others are the **iterator helpers**. The `filter` of an array first goes through the whole array. The helpers take one value through all steps, and only then ask for the next one. They work in Chrome since version 122, Firefox 131, Safari 18.4 and Node.js 22, so in all current browsers since March 2025. In `tsconfig.json`, TypeScript 5.9 needs `esnext` in `lib`, or as `target` without a `lib`. For TypeScript 6, `es2025` is enough.

For older browsers, you can write `take` yourself:

```javascript
function* take(items, count) {
  if (count <= 0) return;
  for (const item of items) {
    yield item;
    count -= 1;
    if (count <= 0) return; // this also closes items
  }
}
```

The check stands behind the `yield`. At the top of the loop, it would ask for one value too many. This matters when each value costs a request.

Such values usually come from an async generator, as in the next part. It has no helpers, and the `take` above throws a `TypeError` with it. Write `async function* take(items, count)` and `for await (const item of items)` there.

## Async generators: pages from an API

An **async generator**, `async function*`, can use `await` and `yield`. Its `next()` returns a promise, and you read it with `for await`. A server sends the tides of a year in 12 pages. We want the first three days on which the water falls below 0.4 meters, so that visitors can walk to the island:

```javascript
async function* tideDays(url, signal) {
  while (url) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`Tides: ${response.status}`);
    const page = await response.json();
    yield* page.days;
    url = page.next; // address of the next page, or null
  }
}

// in a module or in an async function
const controller = new AbortController();
const days = tideDays('/api/tides?month=1', controller.signal);
const walks = [];
try {
  for await (const day of days) {
    if (day.low < 0.4) walks.push(day.date);
    if (walks.length === 3) break;
  }
} catch (error) {
  if (!controller.signal.aborted) showError(error);
}
```

The loop sees days and knows nothing about pages. In our test, the third of these days was in March, and the server got 3 requests, not 12.

- **`break` closes the generator.** The line that would ask for page 4 never runs.
- **A "Stop" button needs the `signal`.** While page 2 is loading, the loop waits and cannot `break`. So the button calls `controller.abort()`. The request is canceled, and an `AbortError` comes out of the loop like every other error. That is why `catch` looks at `aborted`.
- **`days.return()` cancels no request.** While a page is loading, it waits until the generator reaches its next `yield` or its end. That last value still goes to the loop.
- **The price:** one page comes after the other. With 100 ms for each answer, all 12 pages took about 1.3 s. If you need all of them and know the addresses, use `Promise.all`. That took about 0.2 s, because the browser sent six requests at a time.

## Quiz: what does it print?

Write down the output of each program, then compare it with the table:

```javascript
// 1
function* openBridge() {
  console.log('lights on');
  yield 'open';
  console.log('lights off');
}
const bridge = openBridge();
console.log('ready');
console.log(bridge.next().value);
console.log([...bridge]);
```

```javascript
// 2
function* load() {
  let tons = 0;
  while (tons < 10) tons += yield tons;
  return 'full';
}
const ferry = load();
console.log(ferry.next(4).value, ferry.next(5).value, ferry.next(6).value);
```

```javascript
// 3
function* lamps() {
  yield 'red';
  yield 'green';
  return 'white';
}
const ship = lamps();
for (const lamp of ship) {
  console.log(lamp);
  break;
}
console.log([...ship], [...lamps()]);
```

*The answers, as Node.js 22 writes them. Chromium 159 gives the same values.*

| Program | Prints | Why |
|---|---|---|
| 1 | `ready`, `lights on`, `open`, `lights off`, `[]` | The call prints nothing. The spread runs the rest, and there is no second `yield` |
| 2 | `0 5 full` | The 4 is lost. Then 0 + 5 is 5, and 5 + 6 is 11, so the loop ends |
| 3 | `red`, then `[] [ 'red', 'green' ]` | `break` has closed `ship`. The new generator gives both lamps, but not the value of `return` |

## When to use generator functions in JavaScript

*Our advice for frontend code.*

| You have | Take |
|---|---|
| Pages from an API, and you may stop early | An async generator |
| Text that arrives in pieces, such as the answer of a chat assistant | An async generator |
| A tree that many places in your code walk through | A generator with `yield*` |
| A list without an end, or a very long one | A generator |
| A list that is already in memory | An array. It has a length and an index, and you can read it twice |
| One answer that comes later | An [async function](/javascript/trivia/js-promises-async-await) |
| A long calculation that freezes the page | [Real pauses or a worker](/javascript/trivia/js-single-threaded) |

- **Some older Redux projects use redux-saga.** Its functions yield plain objects such as "call this function". The library does it and sends the answer in with `next(answer)`. A test can do the same without a server.
- **A generator is not faster than an array.** In Node.js 22, a loop over a million numbers took about 2 ms with an array and about 20 ms with a generator. You win when you stop early, save memory, or need the first value soon.

# Common Pitfall

- **Calling the function again and again.** `button.onclick = () => show(highTides(310).next().value)` shows 310 at each click, because each call starts a new generator. Create it once, outside of the handler, and look at `done`.
- **`yield` in a callback.** `items.forEach((item) => { yield item; })` is a `SyntaxError`, because the callback is a function of its own. Use `for...of`. There is also no arrow function with a star.
- **`for...of` for an async generator.** It throws a `TypeError`. Use `for await`.

# Follow-Up

**"How are generators and async functions related?"** Both stop in the middle and go on later. After an `await`, the function goes on by itself when the promise has its result. After a `yield`, it goes on when somebody calls `next()`. For old browsers, TypeScript can turn an async function into a generator, so you may find `yield` in a built file.

**"Does `yield` give the browser time to draw?"** No. It gives the control back to the code that called `next()`, in the same task. The [event loop](/javascript/trivia/js-event-loop) gets its turn only when all of this code has ended, or waits for something that is not ready, such as a timer.

**"What can you write instead?"** A [closure](/javascript/trivia/js-closures): a function that keeps `time` in a variable and returns an object with `next()`. For `for...of`, this object also needs `Symbol.iterator`, or you get a `TypeError`. For a tree, you have to remember your place yourself, in a stack.

**"What if the code in a generator throws?"** The error comes out of `next()` or out of the loop. After that, the generator has ended.

# Takeaway

`yield` hands a value out and waits, and `next(value)` brings one in. What you put into the first `next()` is lost. A loop closes the generator when it stops early. Use one when you may not need the whole list.

# Incident Card

**The Second Click.** A museum page gets its photos from an async generator, photos(). The page calls it once, at the start, and keeps the object in the variable "list". Each click on "Show more" runs a for await loop over "list" and leaves it with break after 20 photos. The first click shows 20 photos. The second click shows nothing, and there is no error. What do you change?

- Read up to 20 photos in each click with await list.next(), and stop when done is true. (correct)
- Leave the loop with return and not with break, so that the object stays open for the next click.
- Call photos() again in each click, so that every loop gets an object that is still open.

Not quite. A loop that ends early closes the object, with return as well as with break, and a closed generator gives nothing more. A new call of photos() starts at the first photo, so each click would show the same 20. Reread return(), throw() and finally.
