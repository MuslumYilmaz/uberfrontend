---
title: "What is the difference between for...in and for...of in JavaScript?"
slug: "js-for-in-vs-for-of"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates, often in their first years, who are asked to compare the two loops or to say what each one prints for a given value"
intent: "Say in half a minute what each loop gives, predict the output for an array, a string, a Map, a NodeList and an object, and choose the right loop for a task."
target_words: 1800
primary_keyword: "for...in vs for...of in JavaScript"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-29 for cdn/questions/javascript/trivia.json as a free trivia page."
  - "Everything that the page prints was printed by a run on 2026-12-29: Node.js 22.24.0 for plain JavaScript, Chromium 159.0.8154.112 for the table with the NodeList, the live collection and the classList error. The error text of a plain object is the one of these two (both use V8). Other browsers word it differently."
  - "The order of the names on a NodeList is the one of Chromium. The standard leaves it open, so the page says so."
  - "Also run, without output on the page: a Set, an empty array, a number, arguments and a typed array in both loops, names such as -1, 1.5, 007 and 4294967295, an id as long as a time in milliseconds, symbols, an imported module object, a class instance, var and const in functions that run after the loop, a generator function without its call, a second loop over a used generator and over a saved stations.entries(), a flag and a family emoji, a Set and a Map that grow in every step, a method set on an old-style prototype, an own property that hides an inherited one, push, splice and delete in for...of, for...in and forEach, a Map and a Set that change in the loop, children and querySelectorAll while elements are removed, a rejected promise inside forEach, return and throw with a generator, for await with an async generator, and the story of the quiz with JSON.parse."
  - "Speed was measured with Node.js 22.24.0, one process for each loop, 15 runs after 5 to warm up, on an array of small numbers. A reader measured higher times on a busier machine, with the same distance between for...in and the others, so the page gives no milliseconds for a million numbers. Median for 1,000 numbers: 0.001 to 0.08 ms. For a million: for...in 107 to 141 ms, for...of 9 to 18 ms, forEach 7 to 15 ms, the classic loop 1 ms. In Chromium 159, for...in took 54 ms and the other two about 1 ms."
  - "guard-for-in was read in the installed ESLint 9.39.5: it exists, asks for an if around the body and is not in the recommended set."
  - "Two readers saw a first version and a third one the second. Their findings are worked in. A follow-up on TypeScript (heights[name] is an error with strict, TS7053) and one on writing forEach were cut, because both readers would skip them."
  - "tc39.es, developer.mozilla.org, w3schools.com, freecodecamp.org and greatfrontend.com could not be opened from the work machine. The rules on the order of for...in rest on search excerpts of the standard and of MDN: fixed since ES2020 for ordinary objects, left open for a Proxy, a typed array, a module namespace and objects supplied by the host, and left open once a property is removed, a prototype changes or gets a new property, or a property stops or starts being enumerable during the loop. The page names a NodeList and a Proxy, and of these four changes only the first. The years of Object.hasOwn (ES2022) and for await (ES2018) come from the same excerpts and from general knowledge."
  - "Internal links point to free pages only: js-foreach-vs-map, js-map-vs-object, js-prototypal-inheritance, js-promise-combinators-all-allsettled-race-any and the coding items js-nested-list-iterator and js-includes-and-array-callbacks. js-map-set-get does not fit into a sentence and is not linked."
search_intent: "A frontend candidate wants to know what for...in and for...of give for arrays, objects, strings and Maps, why for...in is a bad choice for arrays, and how to loop through an object."
reader_promise: "You can say in half a minute how the two loops differ, predict what each one gives for six kinds of value, and pick the loop that fits a task."
unique_angle: "One cable car with three stations goes through both loops as an array, an array with a gap, a string, a Map, a NodeList and an object. Every printed line comes from a run in Node.js 22 or Chromium 159."
what_this_adds_beyond_basics: "What a short comparison leaves out: which part of the order the language standard fixes, what a gap and an extra property do, why forEach does not wait for a request, what happens when the list changes during the loop, and why a missing list stays unnoticed in for...in."
competitor_query: "for...in vs for...of in JavaScript"
competitor_review_file: "content-reviews/trivia/javascript/js-for-in-vs-for-of.json"
competitor_takeaways:
  - "MDN shows both loops over one array to which a property was added on the prototype and on the array itself, and explains early exits and iterators."
  - "GreatFrontEnd sorts the answer by data: first the ways through an object, then the ways through an array, each with a short code sample."
  - "GeeksforGeeks closes with a table of nine rows that puts the two loops side by side."
competitor_gaps:
  - "The GeeksforGeeks page does not say that the names are strings, does not name the error for a plain object in for...of, and shows no array in for...in."
  - "The excerpts of the GreatFrontEnd answer mention neither strings, Maps and NodeLists nor a request inside the loop."
  - "The excerpts of the MDN pages spread the comparison over two pages and do not say which loop fits which task."
sources:
  - "https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html#sec-for-in-and-for-of-statements"
  - "https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html#sec-enumerate-object-properties"
  - "https://tc39.es/proposal-for-in-order/"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn"
  - "https://developer.mozilla.org/en-US/docs/Web/API/NodeList"
  - "https://eslint.org/docs/latest/rules/guard-for-in"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has two forms. Someone asks how `for...in` and `for...of` differ, or shows both loops over the same array and asks what each one prints. The follow-ups go to plain objects, to `Object.hasOwn`, and to `await` inside a loop.

# Short Answer

`for...in` goes through the **names** of an object's properties. The names are always strings, and inherited ones can come too. `for...of` goes through the **values** of anything that can be iterated: an array, a string, a Map, a Set or a NodeList. A plain object is not one of them, so there `for...of` throws a `TypeError`.

So use `for...of` for a list. For a plain object, use `for...of` with `Object.entries(object)`. On an array, `for...in` gives the indexes as text, `'0'`, `'1'`, `'2'`, and also every other name that someone has added.

# Deeper Explanation

## for...in vs for...of in JavaScript: names or values

The two loops look at different things.

- **`for...in` looks at the properties of an object.** It gives the names of those that are **enumerable** and named by a string. Enumerable properties are marked to show up in such loops. A property that you write in `{ }` or add with `=` is enumerable. Built-in methods such as `push`, the methods of a class and the `length` of an array are not. An array is an object too, and its indexes are property names.
- **`for...of` takes the items of a list, one after the other.** Anything that can give its items this way is called **iterable**. It has a method with the special name `Symbol.iterator`, and the loop calls it at the start. Arrays, strings, Maps, Sets and NodeLists have this method. A plain object does not.

In both loops, `const` and `let` give each step a new variable. With `var`, all steps share one, so the callback of a `setTimeout` in the loop sees only the last value.

# Example

## Example: one cable car, six values

A cable car has three stations: Valley, Forest and Summit. Here they are in six kinds of value. Every block of code below starts on a fresh page with these values. In Node.js, leave out the line with `document`:

```javascript
const stations = ['Valley', 'Forest', 'Summit'];

// The same list in winter: the station in the middle is closed.
const winter = ['Valley', 'Forest', 'Summit'];
delete winter[1];         // leaves a gap
winter.season = 'winter'; // a property that is not an index

const sign = 'Up🚠';
const waiting = new Map([['Valley', 4], ['Forest', 0], ['Summit', 11]]);
const items = document.querySelectorAll('li'); // <li>Valley</li>, <li>Forest</li>, <li>Summit</li>
const heights = { Valley: 620, Forest: 1180, Summit: 1940 }; // in meters
```

Both loops ran over each value, and the body only printed the variable:

```javascript
for (const name in stations) console.log(name);
for (const value of stations) console.log(value);
```

*What the two loops gave in Chromium 159, in this order. Node.js 22 gives the same, but it has no NodeList.*

| Value | `for...in` | `for...of` |
|---|---|---|
| `stations`, an array | `0`, `1`, `2` | `Valley`, `Forest`, `Summit` |
| `winter`, an array with a gap | `0`, `2`, `season` | `Valley`, `undefined`, `Summit` |
| `sign`, a string | `0`, `1`, `2`, `3` | `U`, `p`, `🚠` |
| `waiting`, a Map | Nothing, and no error | `['Valley', 4]`, `['Forest', 0]`, `['Summit', 11]` |
| `items`, a NodeList | `0`, `1`, `2`, `entries`, `keys`, `values`, `forEach`, `length`, `item` | The three `<li>` elements |
| `heights`, a plain object | `Valley`, `Forest`, `Summit` | `TypeError: heights is not iterable` |

Four rows need a second look:

- **The gap.** Index 1 no longer exists, so `for...in` skips it. `for...of` counts from 0 up to the length, finds nothing at 1 and gives `undefined`. `forEach` skips the gap too. Of these three, only `for...in` shows `season`.
- **The string.** The emoji takes two places, so `sign.length` is 4. `for...in` counts the places, and `sign[2]` is half an emoji. `for...of` keeps the two halves together. An emoji that is made of several others, such as a family, still comes apart.
- **The Map.** Its entries are not properties, so `for...in` finds nothing. A Set behaves in the same way.
- **The NodeList.** After the indexes come names that it inherits, such as `forEach` and `length`. In a browser, the methods and properties of page elements and lists are usually enumerable. The order of these names can differ from browser to browser.

The words of the error are those of Chrome and Node.js. Other browsers may use other words.

## How to loop through an object, an array or a Map

Look at what you need inside the loop, and pick the line that gives it to you:

*The names are the ones from the example. "First step" is what the variables hold in the first step.*

| You want | You write | First step |
|---|---|---|
| The values of an array, a string, a Set or a NodeList | `for (const station of stations)` | `Valley` |
| Names and values of an object | `for (const [name, height] of Object.entries(heights))` | `Valley` and `620` |
| Names and values of a Map | `for (const [name, people] of waiting)` | `Valley` and `4` |
| Values with their index, as a number | `for (const [i, station] of stations.entries())` | `0` and `Valley` |
| To go backwards | `for (let i = stations.length - 1; i >= 0; i -= 1)` | `2`, the last index |
| Every second item | `for (let i = 0; i < stations.length; i += 2)` | `0`, the first index |

`Object.entries` returns an array with one pair for each enumerable property of the object itself. Inherited ones are left out. The square brackets take the pair apart:

```javascript
for (const [name, height] of Object.entries(heights)) {
  console.log(`${name}: ${height} m`);
}
// Valley: 620 m
// Forest: 1180 m
// Summit: 1940 m
```

If you need only one half, take `Object.keys` or `Object.values`. If names come and go all the time, [a Map often fits better than an object](/javascript/trivia/js-map-vs-object). If nothing has to stop or wait, a method of the array is just as good: `forEach` for an action, `map` for a new array. [forEach vs map](/javascript/trivia/js-foreach-vs-map) compares the two, and in [this exercise](/javascript/coding/js-includes-and-array-callbacks) you write both yourself.

## The order of the names

For ordinary objects and arrays, the language standard has fixed the order of `for...in` since ES2020. Engines mostly did the same before.

- Whole numbers from 0 to 4294967294 come first, from small to large. `'-1'`, `'1.5'`, `'007'` and larger numbers, such as a time in milliseconds, do not count here.
- The other names follow in the order in which they were added.
- Inherited names come after all of these, even whole numbers.

```javascript
// Seats in each cabin. Most cabins have a number, two have a name.
const seats = { 12: 8, staff: 2, 3: 8, rescue: 4 };
for (const cabin in seats) console.log(cabin);
// 3
// 12
// staff
// rescue
```

`Object.keys` gives the same names in the same order, but never the inherited ones. `Object.entries` and `JSON.stringify` use this order too.

The standard does not fix the order for a few special objects, such as a NodeList or a `Proxy`, or once the loop deletes a property.

## Inherited names and Object.hasOwn

An object can take properties from another object, its **prototype**. All arrays share one, `Array.prototype`. An old script on the page may add a helper to it, and then every array has it:

```javascript
Array.prototype.last = function () { // old style, do not copy this
  return this[this.length - 1];
};

for (const i in stations) console.log(i);
// 0
// 1
// 2
// last

for (const i in stations) {
  if (Object.hasOwn(stations, i)) console.log(i);
}
// 0
// 1
// 2
```

`Object.hasOwn` asks whether a name belongs to the object itself, so the second loop skips `last`. A `for...of` needs no such check: it gives only the three stations.

`Object.hasOwn` came with ES2022. Older code calls `stations.hasOwnProperty(i)`, which fails for an object without a prototype. Both still let `season` through, because `winter` has that property itself. [Prototypal inheritance](/javascript/trivia/js-prototypal-inheritance) explains where inherited names come from.

## Stop, skip and wait: for...of vs forEach

In both loops, `break` ends the loop, `continue` goes to the next step, and `return` leaves the function around the loop. In `forEach`, your code is a function of its own that runs once for each item. There, `return` ends only that one call, and `break` is a syntax error.

`await` has the same limit: in `forEach` it holds up only that one call. The difference is easy to see when the cable car may start only after every station has answered:

```javascript
async function ask(station) {
  console.log(`ask ${station}`);
  await new Promise((done) => setTimeout(done, 100)); // stands for a request
  console.log(`${station} is ready`);
}
```

*Each line ran in a module, and the next line was `console.log('Start')`. Printed by Node.js 22.*

| Code | Printed, in this order | Time until Start |
|---|---|---|
| `for (const s of stations) await ask(s);` | ask Valley, Valley is ready, ask Forest, Forest is ready, ask Summit, Summit is ready, **Start** | About 300 ms |
| `await Promise.all(stations.map((s) => ask(s)));` | ask Valley, ask Forest, ask Summit, Valley is ready, Forest is ready, Summit is ready, **Start** | About 100 ms |
| `stations.forEach(async (s) => { await ask(s); });` | ask Valley, ask Forest, ask Summit, **Start**, Valley is ready, Forest is ready, Summit is ready | About 0 ms |

- **`for...of`** asks one station after the other. Take it when a step needs the result of the one before, or when the server should not get many requests at once.
- **[`Promise.all`](/javascript/trivia/js-promise-combinators-all-allsettled-race-any) with `map`** asks all of them at once. It waits for all answers, or until one request fails.
- **`forEach`** also asks all of them at once, but it ignores the promises that the function returns. So the car starts before any station is ready. A `try` around `forEach` does not catch a failed request either.

`for...of` can also clean up. A **generator function**, written with `function*`, returns an object that gives values one by one with `yield`. That object is iterable. If the loop ends early, through `break`, `return` or an error, the object is closed, and its `finally` block runs:

```javascript
function* ride() {
  try {
    yield 'Valley';
    yield 'Forest';
    yield 'Summit';
  } finally {
    console.log('Doors closed');
  }
}

for (const station of ride()) {
  console.log(station);
  if (station === 'Forest') break;
}
// Valley
// Forest
// Doors closed
```

Write `ride()`, not `ride`. The object that it returns works only once: a second loop over it gives nothing, and a new call starts again.

`for await...of` is for values that arrive one by one over time, such as the parts of a long answer from a server. It waits for each value before it runs the body. Like `await`, it works only in an async function or at the top level of a module.

## When the list changes during the loop

- **Adding to an array.** `for...of` looks at the length again before each step. If you `push` a station while the loop is at Summit, the loop visits it too. A loop that adds one in every step never ends. `for...in` and `forEach` did not visit the new station.
- **Removing from an array.** If you remove the current item, the ones behind it move one place forward. The loop then skips the next one:

```javascript
for (const station of stations) {
  console.log(station);
  if (station === 'Valley') stations.splice(0, 1);
}
// Valley
// Summit
```

Loop over a copy, `[...stations]`, or build a new array with `filter`.

- **Map and Set** are safer. You can delete the current entry, and the loop still visits all the others. An entry that you add is visited at the end, so a loop that adds one in every step never ends. Deleting the current entry and setting it again in every step has the same effect.
- **`element.children`** is a live list: it changes with the page. A `for...of` with `li.remove()` left Forest on the page, because the list got shorter, as with `splice`. `querySelectorAll` returns a fixed list, and with it all three were gone.
- **An object in `for...in`.** A name that you delete before its turn does not come. If you add a name during the loop, do not count on seeing it.

# Common Pitfall

**Adding 1 to the index.** In `for...in` the index is a string, and `'0' + 1` is `'01'`:

```javascript
for (const i in stations) console.log(`Station ${i + 1}: ${stations[i]}`);
// Station 01: Valley
// Station 11: Forest
// Station 21: Summit
```

With `for (const [i, station] of stations.entries())` the index is a number, and `i + 1` gives 1, 2 and 3.

- **Using `for...in` on a NodeList.** `for (const i in items) items[i].classList.add('open')` changes the three elements. Then an inherited name comes, in Chrome `entries`. `items.entries` is a function without `classList`, so the loop stops with a `TypeError`.
- **Not noticing that a list is missing.** `for...in` over `null` or `undefined` does nothing and gives no error. So a missing list looks like an empty one. `for...of` throws, for example `TypeError: answer.stations is not iterable`. If the list may be missing, say so in the code: `of answer.stations ?? []`.
- **Believing that `for...in` has no order.** Old articles say so. The better reasons against it on an array are the string index, the extra names and the inherited ones.

# Follow-Up

**"How do you make your own object work with `for...of`?"** Give it a method with the name `Symbol.iterator`. The method returns an **iterator**, an object with a `next()` method. Each call of `next()` gives an object such as `{ value: 'Valley', done: false }`, and the loop ends when `done` is `true`. A generator is a short way to write all this:

```javascript
const line = {
  heights: { Valley: 620, Summit: 1940 },
  *[Symbol.iterator]() {
    yield* Object.entries(this.heights);
  },
};

for (const [name, height] of line) console.log(name, height);
// Valley 620
// Summit 1940
```

The star makes the method a generator, and the square brackets hold its name. `yield*` passes on each pair of the list. To write an iterator by hand, try the [nested list iterator](/javascript/coding/js-nested-list-iterator).

**"When is `for...in` the right loop?"** When you want the inherited names as well. It is also fine for a quick look at a small object of your own. In most other cases `Object.entries` says better what you mean. If a project uses the ESLint rule `guard-for-in`, every `for...in` loop needs a check such as `Object.hasOwn`.

**"Which loop is the fastest?"** It rarely matters. In our test with Node.js 22, each loop added up 1,000 numbers in a tenth of a millisecond or less. With a million numbers, `for...in` was several times slower than `for...of`, `forEach` and the classic loop. The work inside the loop usually takes longer than the loop itself.

# Takeaway

`for...in` gives names, always as strings. `for...of` gives values. Use `for...of` for lists, and put `Object.entries` around a plain object. Keep `for...in` away from arrays.

# Incident Card

**The Baker's Order.** A bakery page lists the breads in the order that the baker chose. The server sends them as one JSON object, with the id in front of each name: {"31":"Rye","7":"Oat","12":"Corn"}. The page loops over this object with for...in and shows Oat, Corn, Rye. Last month the ids were still words, such as "rye", and the order was right. What do you change?

- for...in has no fixed order. Loop over Object.entries(breads) with for...of instead, which keeps the order of the JSON text.
- An object puts names that are whole numbers first, from small to large. Let the server send an array of breads. (correct)
- for...in sorts the names, but a Map keeps the order in which you add them. Build one with new Map(Object.entries(breads)) and loop over it.

Not quite. The order is lost before any loop starts, when the JSON text becomes an object. Object.entries reads the same object, so it gives Oat, Corn, Rye as well. A Map that you fill from it gets the same order. An array keeps the order in which the baker put the breads. Reread The order of the names.
