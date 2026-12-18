---
title: "Read an Array polyfill and explain it: Object(this), length >>> 0 and k in O"
slug: "js-array-polyfill-read-and-explain"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are shown polyfill code in an interview and asked what each line does"
intent: "Read a spec-shaped Array.prototype.forEach polyfill line by line, say which input each guard is for, and explain how map, filter and reduce polyfills differ."
target_words: 1100
primary_keyword: "array polyfill"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-12 into cdn/questions/javascript/trivia.json as a free trivia page. The forEach and reduce snippets were written for this page; no interview report's code was used."
  - "Every runtime claim was run in Node 22.23.0 on 2026-12-12: the >>> 0 values, the built-in forEach on { length: -1 } and { length: 3.5 }, holes against undefined values, the boxed string, thisArg, the length getter running before the callback check, map and filter on holes, the reduce initial-value cases, the arrow-function method body and the for...in leak of an assigned method."
  - "Internal links point to free pages only: js-array-foreach, js-includes-and-array-callbacks, js-call-apply-bind and js-use-strict-describe."
search_intent: "A candidate was shown, or expects to be shown, an Array method polyfill in an interview and wants to know why it uses Object(this), length >>> 0, k in O and callback.call."
reader_promise: "You can walk through a forEach polyfill line by line, name the input each guard handles, and say how map, filter and reduce polyfills build their results."
unique_angle: "Each line is paired with the input that goes wrong without it, checked in a current engine, including how ES5's ToUint32 and today's ToLength disagree on a negative length."
what_this_adds_beyond_basics: "Why the null check works only in strict mode, why the length getter runs before the callback check, why reduce has to count its arguments to tell reduce(fn) from reduce(fn, undefined), and why a plainly assigned method shows up in for...in."
competitor_query: "array polyfill"
competitor_review_file: "content-reviews/trivia/javascript/js-array-polyfill-read-and-explain.json"
competitor_takeaways:
  - "MDN's forEach reference states the behaviour a polyfill has to copy: it skips indexes with no assigned value, passes thisArg, works on array-likes through call, cannot stop early and does not wait for promises. It links to core-js and es-shims instead of showing a polyfill."
  - "The DEV Community post (2021) writes forEach, map, filter and reduce with TypeError checks and thisArg, the shape interviewers expect to see."
  - "The HackerNoon walkthrough (2025) skips holes with an in check in map, filter and reduce, and detects an initial value with arguments.length."
competitor_gaps:
  - "Neither polyfill post uses Object(this) or length >>> 0, so neither explains them, and both install their methods with a plain assignment, which makes them enumerable."
  - "The DEV post visits holes, compares this with window to cope with sloppy mode, and treats a null or undefined initial value as missing; the HackerNoon post returns Error objects instead of throwing them and uses a plain Error for an empty reduce."
  - "None says why the length is read before the callback check, or how ES5's ToUint32 differs from today's ToLength."
sources:
  - "https://tc39.es/ecma262/#sec-array.prototype.foreach"
  - "https://tc39.es/ecma262/#sec-array.prototype.map"
  - "https://tc39.es/ecma262/#sec-array.prototype.filter"
  - "https://tc39.es/ecma262/#sec-array.prototype.reduce"
  - "https://tc39.es/ecma262/#sec-lengthofarraylike"
  - "https://tc39.es/ecma262/#sec-tolength"
  - "https://tc39.es/ecma262/#sec-touint32"
  - "https://262.ecma-international.org/5.1/#sec-15.4.4.18"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unsigned_right_shift"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode"
last_fact_checked_at: "2026-12-12"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

In the last part of a one-hour round, the interviewer pastes a block of code and asks two things: what does it do, and why is each line there? The code is an array polyfill, the kind that libraries shipped when older browsers lacked `forEach`:

```js
(function () {
  'use strict';

  if (typeof Array.prototype.forEach === 'function') return;

  Object.defineProperty(Array.prototype, 'forEach', {
    configurable: true,
    writable: true,
    value: function forEach(callback, thisArg) {
      if (this == null) {
        throw new TypeError('Array.prototype.forEach called on null or undefined');
      }
      var O = Object(this);
      var len = O.length >>> 0;
      if (typeof callback !== 'function') {
        throw new TypeError(callback + ' is not a function');
      }
      for (var k = 0; k < len; k++) {
        if (k in O) {
          callback.call(thisArg, O[k], k, O);
        }
      }
    },
  });
})();
```

A good answer names the method, then gives each guard the input it exists for.

# Short Answer

It installs `Array.prototype.forEach` in an engine that lacks it, and each line follows a step of the specification.

- `this == null` refuses `null` and `undefined`, the two values that cannot become objects.
- `Object(this)` wraps a string, number or boolean in an object, so `k in O` works and the callback gets an object as its third argument. Arrays come back unchanged.
- `O.length >>> 0` reads the length once and turns it into a whole number from 0 to 2^32 − 1.
- `typeof callback` throws a TypeError before the loop, so even an empty array rejects a missing callback.
- `k in O` skips holes in sparse arrays.
- `callback.call(thisArg, O[k], k, O)` passes the optional second argument as `this`, then the value, the index and the object.

A map, filter or reduce polyfill opens with the same lines. They differ in what they build: an array of the same length, a dense array of the values kept, or one accumulated value.

# Deeper Explanation

## Line by line

| Line | What it handles | What goes wrong without it |
|---|---|---|
| `if (this == null) throw …` | `forEach.call(null, fn)` and `forEach.call(undefined, fn)` | `Object(null)` returns an empty object, so the call quietly does nothing where the built-in throws. |
| `var O = Object(this)` | A string, number or boolean passed as `this` | In strict mode `this` stays a primitive, and `0 in 'hi'` throws a TypeError. |
| `var len = O.length >>> 0` | A length that is missing, a string, a fraction or negative | With `k < 3.5` the loop also visits index 3, which the built-in never does. |
| `typeof callback !== 'function'` | `forEach(null)`, or a forgotten argument | The error would only come from `callback.call` at the first present element, so `[].forEach(null)` would pass silently. |
| `if (k in O)` | Holes such as index 1 of `[1, , 3]` | The callback runs for the hole and receives `undefined`. |
| `callback.call(thisArg, …)` | The optional second argument of forEach | thisArg is lost: the callback runs with `this` as `undefined`, or the global object in sloppy code. Arrow callbacks ignore thisArg either way. |
| `Object.defineProperty` | Keeping the new method out of loops | A plain assignment creates an enumerable property, so `for (const key in ['x'])` also lists `forEach`. |

The `'use strict'` at the top matters more than it looks. In sloppy mode, a function called with `null` as `this` receives the global object instead, so `this == null` never fires. That is why some hand-written polyfills compare `this` with `window`. Strict mode removes the need: `this` arrives exactly as it was passed.

The order of the first lines also follows the specification: convert `this`, read the length, then check the callback. You can see it with a length getter. `Array.prototype.forEach.call({ get length() { console.log('length'); return 0; } }, null)` logs `length` before it throws.

## Why an unsigned shift and not Math.floor

`>>> 0` is an unsigned right shift by zero bits. It moves nothing, but it forces the value through ToUint32, which yields a whole number from 0 to 2^32 − 1. ES5 defined array lengths that way, so polyfills written against ES5 use it. ES2015 switched to ToLength, which clamps to the range 0 to 2^53 − 1 instead of wrapping. The two agree on ordinary lengths and disagree on a negative one:

```js
'3' >>> 0;       // 3
3.9 >>> 0;       // 3: truncated, not rounded
undefined >>> 0; // 0: a missing length
-1 >>> 0;        // 4294967295: wrapped, not clamped
2 ** 32 >>> 0;   // 0

let calls = 0;
Array.prototype.forEach.call({ length: -1, 0: 'a' }, () => calls++);
calls; // 0 in a current engine, where ToLength turns -1 into 0
```

The ES5 polyfill calls the callback once for index 0 here, then checks about 4.3 billion missing indexes.

## forEach, map, filter and reduce compared

| What differs | forEach | map | filter | reduce |
|---|---|---|---|---|
| Returns | `undefined` | A new array with the same length | A new array of the values kept | The final accumulator |
| How the result is built | Nothing is built | `A[k] = result` at the same index, so holes stay holes | The value read before the call is pushed when the callback returns a truthy value, so holes disappear | `acc = callback(acc, O[k], k, O)` |
| Second argument | thisArg | thisArg | thisArg | The initial value; there is no thisArg |
| Extra TypeError | None | None | None | No initial value and no present element |

The reduce polyfill has the only branch that needs care:

```js
function reduce(callback /* , initialValue */) {
  if (this == null) throw new TypeError('Array.prototype.reduce called on null or undefined');
  var O = Object(this);
  var len = O.length >>> 0;
  if (typeof callback !== 'function') throw new TypeError(callback + ' is not a function');
  var k = 0;
  var acc;
  if (arguments.length >= 2) {
    acc = arguments[1]; // an explicit undefined still counts
  } else {
    while (k < len && !(k in O)) k++; // the first present element is the start value
    if (k >= len) throw new TypeError('Reduce of empty array with no initial value');
    acc = O[k++];
  }
  for (; k < len; k++) {
    if (k in O) acc = callback(acc, O[k], k, O);
  }
  return acc;
}
```

Only `arguments.length` can tell `reduce(fn)` from `reduce(fn, undefined)`. A polyfill that tests `initialValue === undefined` never calls `fn` for `['a'].reduce(fn, undefined)`: it takes `'a'` as the start value and returns it, while the built-in calls `fn(undefined, 'a', 0, array)` once. Leading holes are skipped too: `[, , 5, 6].reduce((a, b) => a + b)` is 11, and `[, ,].reduce((a, b) => a + b)` throws.

# Example

Paste this into a browser console. The built-in forEach follows the same steps, so each line shows what one guard is for:

```js
const indexes = [];
[1, , 3].forEach((value, index) => indexes.push(index));
indexes; // [0, 2]: index 1 is a hole, so 1 in the array is false

const withUndefined = [];
[1, undefined, 3].forEach((value, index) => withUndefined.push(index));
withUndefined; // [0, 1, 2]: undefined is a value, not a hole

Array.prototype.forEach.call('hi', (ch, i, obj) => console.log(ch, i, typeof obj));
// h 0 object, then i 1 object: Object(this) wrapped the string

const counter = { total: 0, add(n) { this.total += n; } };
[1, 2, 3].forEach(counter.add, counter);
counter.total; // 6: thisArg became this inside add

[].forEach(null); // TypeError, although there is nothing to visit
```

To run the polyfill itself in a current browser, rename the property, for example to `forEachPolyfill`, and drop the early return. To practice writing one, try [arrayForEach without touching the prototype](/javascript/coding/js-array-foreach) or [includes, forEach, map and reduce by hand](/javascript/coding/js-includes-and-array-callbacks).

## How to answer it in the room

- Say what the code is first: a forEach polyfill that follows the specification and installs itself only when the method is missing.
- Walk the lines in order and give each one its input: null, a primitive, an odd length, a missing callback, a hole, a thisArg.
- Trace one call aloud, for example `[1, , 3]` with a thisArg.
- Finish with what changes for map, filter and reduce.

# Common Pitfall

- Saying `k in O` checks for `undefined`. It checks whether the index exists: `[undefined]` has an index 0, and the callback runs for it.
- Saying `Object(this)` copies the array. For an object it returns the same object. It only wraps primitives, and it turns `null` and `undefined` into an empty object, which is why the null check comes first.
- Calling `>>> 0` rounding. It truncates, and it wraps a negative number to a large one.
- Writing the method as an arrow function. Its `this` comes from the surrounding code, not from the array: in a module the call throws, and in a classic script `this` is `window`.
- Installing with `Array.prototype.myForEach = function …`, which makes the method enumerable.
- Comparing `this` with `window` instead of running in strict mode.
- Testing `initialValue === undefined` or `initialValue == null` in reduce.

# Follow-Up

**"Why not loop with for...of or Array.from inside the polyfill?"** Both rely on iterators, which arrived in ES2015, so an engine old enough to lack forEach lacks them too. And `for...of` reads a hole as `undefined`, so it would visit index 1 of `[1, , 3]`.

**"What happens if the callback changes the array?"** The length is read once, so elements pushed during the loop are not visited. An element deleted before its turn is skipped, because `k in O` is checked when the loop reaches it. A changed value is seen with its new value.

**"Can you stop a forEach early?"** Only by throwing. Use `some`, `every` or a plain `for` loop when you need to stop.

**"Does forEach wait for an async callback?"** No. It ignores the promise each call returns, so the loop finishes before any callback resumes. Use `for...of` with `await` for one at a time, or `Promise.all` over `map` for all at once.

**"Would you ship this today?"** No. forEach, map, filter and reduce have been in the language since ES5 (2009) and in every browser still in use. Reading the polyfill is the exercise; when a real gap exists, add core-js through the build instead of writing one by hand.

**"What does a hand-written map still get wrong?"** The specification creates the result with the array's species, so `class MyArray extends Array` gets a `MyArray` back from `map`, while `new Array(len)` always returns a plain array.

For how `this` and `.call` work, see [call, apply and bind](/javascript/trivia/js-call-apply-bind); for what strict mode changes, see [what 'use strict' does](/javascript/trivia/js-use-strict-describe).
