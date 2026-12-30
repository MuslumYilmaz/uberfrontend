---
title: "How does the V8 engine run JavaScript?"
slug: "js-v8-engine"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked how V8 works, whether JavaScript is compiled or interpreted, or what a hidden class is"
intent: "Say in half a minute how V8 gets from source text to fast machine code and back, name the four steps, and say honestly how little of it changes daily frontend code."
target_words: 1900
primary_keyword: "how the v8 engine works"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-29 for cdn/questions/javascript/trivia.json as a free trivia page. No page of the library explained bytecode, the compilers or hidden classes before. js-variables-stack-heap-memory and js-iteration-vs-recursion only mention V8."
  - "Everything that the page prints came out of runs on 2026-12-29 with Node.js 26.15.1 (V8 14.6.202.34, official download, checksum compared). Bytecode, steps and hidden classes were run again with 24.24.0 (V8 13.6) and 22.24.0 (V8 12.4). Node.js 22 shows no Maglev step, because Maglev is switched off there. Browser runs used Chrome for Testing 159.0.8154.112 (V8 15.9)."
  - "The call numbers in the steps example: with --no-concurrent-recompilation and --no-baseline-batch-compilation, Node.js 26.15.1 printed the same numbers in every run and from three different folders. Without them, V8 compiles on another thread, the numbers differ in every run, and a step is often skipped. Without %NeverOptimizeFunction(run), Node.js 24 and 26 stop at Maglev. A function with a loop of 10 rounds reached TurboFan at call 2,412, one with 100 rounds at call 278. The limits come from --print-flag-values: --invocation-count-for-turbofan is 16000 in Node.js 26.15.1, 10000 in 24.24.0 and 3000 in 22.24.0. The default that --v8-options prints (3000) is not the value in use. --invocation-count-for-maglev is 400."
  - "Hidden classes: %DebugPrint shows that a literal with two fields has both inside the object, while a field added later stands in the separate list of properties. After an object with 215.5, also a new literal with whole numbers gets another map than the older ones. A text keeps the map, but --trace-deopt reports 'dependent field representation changed' and throws the fast code away. Each case of the table was run in a new process for that reason. Whole numbers keep the map up to 2147483647 in Node.js 22, 24 and 26, and up to about 1.07 billion in Chrome 159 (1000000000 does, 1073741824 does not)."
  - "Times depend on the machine and on how a loop is written, so the page gives only rough sizes. Each was measured at least twice on a busy machine. Loop over 10 million songs with --max-opt=0 to 3: for...of 422, 299, 50 and 15 ms, with an index 375, 264, 19 and 13 ms. Hot loop with 1, 2, 4 and 5 hidden classes: about 1.5, 2.1, 2.5 and 8.2 nanoseconds a song. delete: 0.3 to 0.4 microseconds, reading such objects afterwards about 12 instead of 1.7 nanoseconds."
  - "The list in the browser: 200 li elements with text and layout, one hidden class against twenty, three runs. First drawing by a new function 2.8 to 5.8 ms. First reading of the three fields of 200 songs: 23 to 88 microseconds with one, 33 to 108 with twenty, 10 to 20 more in each run. Hot: 0.4 to 0.5 against 2.2 to 5 microseconds."
  - "Chrome for Testing starts with a configuration of field trials that changes V8's flags. With it, Turbolev is on and the limit for hidden classes per place is 10. With --disable-field-trial-config, Turbolev is off and the limit is 4, as in Node.js 22, 24 and 26. The page describes the second state."
  - "Lazy functions: V8's own log (--log-function-events) in Chrome 159, script with 1,500 functions of which 300 are called at the start: 300 full parses, 300 times bytecode. Stored code: trace of five visits with one profile, a local server and a script with max-age. Visit 2 wrote the cache, visits 3 to 5 used it. In a second run, visit 5 loaded the script under a new address and compiled it from the start."
  - "v8.dev could not be opened from the work machine. These statements rest on search excerpts of its posts: the versions and years in the table, the end of Full-codegen and Crankshaft with V8 5.9, that Sparkplug makes no guesses. The names of the compilers in Firefox and Safari rest on excerpts of firefox-source-docs.mozilla.org and docs.webkit.org. nodejs.org was opened and read (command line options, vm, the Learn page on V8)."
  - "The V8 documentation on hidden classes (v8.dev/docs/hidden-classes) goes much deeper than this page: transitions, shared descriptor arrays, output of %DebugPrint in the V8 shell. It covers one part of the question and only excerpts could be read, so the review compares three pages on the whole question instead. Read it before the next update."
  - "The microtask queue was checked with vm and microtaskMode afterEvaluate: the promise callback ran before Node.js got back to its own queues."
  - "Internal links point to free pages only: the event loop, variables in memory, garbage collection, the profiling workflow, and tabs, processes and threads."
search_intent: "A frontend candidate wants to know what V8 does with JavaScript code: whether it is compiled or interpreted, what Ignition and TurboFan are, what a hidden class is and what to do with that in daily work."
reader_promise: "You can explain in half a minute how V8 runs a function, show each step on your own machine, and say when hidden classes matter and when they do not."
unique_angle: "One small function goes through bytecode, Sparkplug, Maglev and TurboFan and back again in Node.js 26. A list of 200 rows in Chrome shows how small the difference is in an interface."
what_this_adds_beyond_basics: "What two-step summaries leave out: the two compilers in the middle, a real deoptimization with its reason, hidden classes that differ although the fields are the same, and measured numbers for a hot loop and for a normal list."
competitor_query: "how the v8 engine works"
competitor_review_file: "content-reviews/trivia/javascript/js-v8-engine.json"
competitor_takeaways:
  - "The Node.js Learn page on V8 separates the engine from the browser in a few clear sentences, names the other engines and says that JavaScript is compiled today."
  - "The GeeksforGeeks article on how V8 compiles code follows one line from tokens to a tree and names what goes into Ignition and TurboFan and what comes out."
  - "Interview course pages answer the question in two named parts, Ignition for a fast start and TurboFan for speed, which is easy to remember."
competitor_gaps:
  - "The Node.js Learn page names no bytecode, no compiler, no hidden class and no way back to slower code, and shows no example."
  - "The GeeksforGeeks article spends part of its text on Full-codegen and Crankshaft, which V8 stopped using in 2017. The excerpts name neither Sparkplug nor Maglev."
  - "Course pages mostly describe two steps. Sparkplug appears in a side sentence and Maglev is often missing."
sources:
  - "https://nodejs.org/en/learn/getting-started/the-v8-javascript-engine"
  - "https://nodejs.org/api/cli.html"
  - "https://nodejs.org/api/vm.html"
  - "https://v8.dev/docs"
  - "https://v8.dev/docs/hidden-classes"
  - "https://v8.dev/blog/launching-ignition-and-turbofan"
  - "https://v8.dev/blog/sparkplug"
  - "https://v8.dev/blog/maglev"
  - "https://v8.dev/blog/preparser"
  - "https://v8.dev/blog/code-caching-for-devs"
  - "https://firefox-source-docs.mozilla.org/js/"
  - "https://docs.webkit.org/Deep%20Dive/JSC/JavaScriptCore.html"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has several forms: how the V8 engine works, whether JavaScript is compiled or interpreted, or what a JIT is. The follow-ups go to hidden classes, to the parts that the browser adds, and to whether any of this changes how you write code.

# Short Answer

V8 is the JavaScript engine in Chrome and Node.js. It parses the source text into a tree (the syntax tree, or AST), turns the tree into **bytecode** and runs that at once. Meanwhile it counts what runs often and notes which kinds of values come in. Code that runs often becomes **machine code**, in steps: a quick version first, the best one last.

The best version rests on a guess: the next values will look like the earlier ones. When a guess is wrong, V8 drops that version, goes back to the bytecode, and may try again later. The event loop, timers, the DOM and `fetch` are not part of V8. They come from the browser or from Node.js.

# Deeper Explanation

## Is JavaScript compiled or interpreted?

In V8, it is both. An interpreter carries out a program instruction by instruction. A compiler first translates it into another form. V8 compiles a function to bytecode, a list of small instructions, and an interpreter runs that list. Code that runs often is called **hot**. V8 compiles hot code again, to machine code, which the processor runs directly.

This happens while the program runs, just in time. That is what **JIT** (just-in-time compilation) means.

Why not make the best machine code at the start? It takes time to build, and much of the code on a page runs only a few times. It also needs the notes about values, and those exist only after the code has run.

## Ignition, Sparkplug, Maglev and TurboFan

V8 has a name for each step:

*The four steps in V8 14.6, the version inside Node.js 26.15. "Since" is the Chrome version from which the step was a normal part of V8.*

| Step | Takes in | Gives out | When | Since |
|---|---|---|---|---|
| **Ignition**, the interpreter | The syntax tree | Bytecode, and runs it | From the first call | Chrome 59 (2017) |
| **Sparkplug**, a compiler | The bytecode | Simple machine code, without guesses | After a few calls | Chrome 91 (2021) |
| **Maglev**, a compiler | The bytecode and the notes | Good machine code with guesses, built fast | After about 500 calls | Chrome 117 (2023) |
| **TurboFan**, a compiler | The bytecode and the notes | The fastest machine code, slowest to build | After more than 10,000 calls | Chrome 59 (2017) |

These numbers of calls are rough and change between versions. Node.js 22 asks for fewer calls before TurboFan, and its current versions have Maglev switched off. The rounds of a loop count too.

The steps are worth it for hot code. In two loops that we measured, the code of TurboFan was about 30 times as fast as Ignition alone. Sparkplug saved about a third of the time, and Maglev much more.

# Example

## Example: one function, four steps

This function says how many seconds someone has listened to a song. Node.js 26.15.1 printed everything below. The options belong to V8, and V8 may change their names and their output in any version.

```javascript
function listened(song) {
  return song.seconds * song.plays;
}

console.log(listened({ seconds: 215, plays: 3 }));
```

Save it as `listened.js` and ask for the bytecode of this one function:

```bash
node --print-bytecode --print-bytecode-filter=listened listened.js
```

```text
… (shortened: only the instructions, without their addresses)
GetNamedProperty a0, [0:"seconds"], FBV[1]
Star0
GetNamedProperty a0, [1:"plays"], FBV[3]
Mul r0, FBV[0]
Return
…
```

Most instructions leave their result in one fixed place, the accumulator:

- **Read `seconds`** from the first argument, `a0`. The value is now in the accumulator.
- **`Star0`** copies it to `r0`, because the next read overwrites the accumulator.
- **Read `plays`.** Then `Mul` multiplies `r0` by the accumulator, and `Return` hands back the result.

`FBV` is the feedback vector, V8's notes about this function. The number behind it only says which place in the notes belongs to the instruction. There V8 writes down what it met, for example which kind of object or whether a number was whole.

Now call the function 200,000 times, and print a line whenever it moves to another step (V8 says tier). Then do the same with an object that has its fields in the other order. Save this as `steps.js`:

```javascript
function listened(song) {
  return song.seconds * song.plays;
}

function step() {
  if (%ActiveTierIsTurbofan(listened)) return 'TurboFan';
  if (%ActiveTierIsMaglev(listened)) return 'Maglev';
  if (%ActiveTierIsSparkplug(listened)) return 'Sparkplug';
  return 'Ignition';
}

let calls = 0;
let last = '';
function run(song) {
  for (let i = 0; i < 200000; i++) {
    listened(song);
    calls++;
    if (step() !== last) console.log(calls, (last = step()));
  }
}
// otherwise V8 copies listened into run, and we never see TurboFan
%NeverOptimizeFunction(run);

run({ seconds: 215, plays: 3 });
console.log('same fields, other order');
run({ plays: 3, seconds: 215 });
```

The names with `%` are V8's own test functions. They work only with `--allow-natives-syntax`, so they never belong in an app.

```bash
node --allow-natives-syntax --trace-deopt \
  --no-concurrent-recompilation --no-baseline-batch-compilation steps.js
```

```text
1 Ignition
9 Sparkplug
511 Maglev
17845 TurboFan
same fields, other order
[bailout (… reason: wrong map): … deoptimizing … <JSFunction listened …>, … <Code TURBOFAN_JS> …
200001 Sparkplug
200502 Maglev
217836 TurboFan
```

The line with `bailout` is shortened at each `…`.

- **The way up.** The numbers count the calls. The last two options make V8 compile one function at a time while your code waits. That way, this version prints the same numbers in every run. Without them, V8 compiles on another thread, the numbers differ, and a step is often skipped.
- **The way back.** TurboFan had guessed that every song is built like the first one. Call 200,001 broke that guess: `wrong map`, see the next section. V8 drops the fast code and finishes this one call in the bytecode. This is a **deoptimization**.
- **Up again.** The next calls use the Sparkplug code from before. It contains no guesses, so it is still right. After about as many calls as the first time, TurboFan is back, and its new code knows both orders.

The result of `listened` was the same all the time. Only the speed changed.

## Hidden classes: what "wrong map" means

A JavaScript object can get a new field at any moment. V8 still wants to read `song.plays` without a search. So every object has a **hidden class**. It says which fields the object has, where each one is stored, and roughly what kind of value it holds. Other texts call it a shape, and V8 calls it a map. It has nothing to do with `Map` in JavaScript.

Objects that are built in the same way usually share one:

```javascript
const song = { seconds: 215, plays: 3 };
const other = { seconds: 90, plays: 12 };
const turned = { plays: 3, seconds: 215 };

console.log(%HaveSameMap(song, other)); // true
console.log(%HaveSameMap(song, turned)); // false
```

Fast machine code checks the hidden class once and then reads from fixed places. That is why the order of the fields mattered above. More cases, each compared with `song`:

*Checked with `%HaveSameMap` in Node.js 22, 24 and 26, each case in a new process.*

| Object | Same hidden class? |
|---|---|
| `{ seconds: 215 }`, and `plays` added in the next line | No. The object was made with room for one field, so `plays` is stored somewhere else |
| `{ seconds: 215.5, plays: 3 }` | No. A decimal number is stored in another way |
| `{ seconds: '215', plays: 3 }` | Yes, but V8 now notes that the field can hold any value |
| An object from `JSON.parse`, same fields, same order | Yes for small whole numbers, but not for a time stamp in milliseconds |

At each place where the code reads a field, V8 remembers the hidden classes it met, up to four by default. This memory is called an **inline cache**. One hidden class makes a place **monomorphic**, two to four **polymorphic**, five or more **megamorphic**. In a hot loop of ours, two to four took up to twice as long as one, and five took about five times as long.

## What is not part of V8

V8 knows the language: objects, functions, promises, `Map`, `JSON`. The rest is added by the program around it. The `vm` module of Node.js can show the bare language: `vm.runInNewContext('typeof Promise')` gives `'function'`, and the same call with `setTimeout`, `fetch` or `document` gives `'undefined'`.

The browser adds the DOM, timers, `fetch` and the [event loop](/javascript/trivia/js-event-loop). Node.js adds its own event loop, timers and `fetch`, and no DOM. A click or a timer waits in a queue outside V8. Promise callbacks wait in a queue inside V8, the microtask queue. The browser or Node.js usually decides when V8 empties it.

The call stack also belongs to V8, and so does the heap, the memory where [objects are kept](/javascript/trivia/js-variables-stack-heap-memory). V8 frees memory that the program can no longer reach. The pauses that this can cause have [a page of their own](/javascript/trivia/js-garbage-collection-and-gc-pauses).

## Large bundles: a quick look first

V8 does not compile a whole file at the start. A function that nobody has called usually gets only a quick look, called **preparsing**, which finds syntax errors. V8 parses it fully and makes its bytecode at the first call. We loaded a script with 1,500 functions that calls 300 of them at the start. Chrome 159 made bytecode for only those 300.

So unused code in a bundle is cheaper than code that runs, but it is not free. The browser downloads all of it, and V8 looks at every function.

Chrome can also keep the bytecode of a file for the next visit. In our test, it stored the bytecode on the second visit and used it from the third, until the URL of the file changed.

## What it means for frontend code

- **Send less code.** It is the one step that helps every visitor: less to download, to parse and to compile. Load the code of a page when that page is opened.
- **Do not write code for the engine.** We drew a list of 200 songs in Chrome 159, which took a few milliseconds. With twenty hidden classes instead of one, reading all fields took about 10 to 20 microseconds longer the first time. That is under one percent of the drawing. So "one hidden class everywhere" is no rule for daily work, and a field that is sometimes missing is fine.
- **Keep objects alike only in a hot loop.** A profile, a recording of where the time goes, has to show it near the top. A chart with a million points can have such a loop. There, build the objects in one place, with all fields in one order.
- **Measure first.** Record the slow action in the Performance panel of the browser. Look where the time goes: loading, your own functions, or layout. The [profiling workflow](/javascript/trivia/js-performance-profiling-workflow) shows how.

# Common Pitfall

- **"JavaScript is interpreted."** This leaves out the machine code. "V8 compiles everything to machine code before it runs" is wrong too: a function starts as bytecode, and many never get further.
- **Naming Full-codegen and Crankshaft as parts of V8.** They were its compilers until 2017.
- **"`delete` is always slow."** One `delete` took less than a microsecond in Node.js 26. The object then stores its fields in a slower way, and a hot loop read such objects several times slower. For one object in a click handler, nobody can notice that.
- **Trusting a tiny benchmark.** A loop with a million calls measures TurboFan. On the real page, the same function may run five times and never leave Ignition.

# Follow-Up

**"What can cause a deoptimization?"** Values that do not fit the guess: a field order that is new, `215.5` where only whole numbers came before, or text instead of a number. Once in a while is normal. It is a problem only if a profile shows a hot function that never stays fast.

**"What if a function is called once, but has a long loop?"** V8 counts the rounds too, and it can switch to machine code in the middle of the call. This is called on-stack replacement.

**"Do Firefox and Safari work the same way?"** The idea is the same, the names differ. SpiderMonkey in Firefox and JavaScriptCore in Safari also start in an interpreter and compile hot code in steps. Their best compilers rest on guesses too. They are called Ion and FTL.

**"Does V8 use one thread?"** Your code runs on one thread, in a page usually the same one that does the layout. V8 can compile on other threads next to it. [Tabs, processes and threads](/javascript/trivia/js-browser-tabs-processes-threads) explains who shares what.

**"Has this knowledge ever helped you?"** Be honest. A good answer is a profile you recorded, what it showed, and what you changed. Often the cause is the size of a bundle or too much layout, not a hidden class.

# Takeaway

V8 starts quickly with bytecode. Code that runs often gets machine code, which rests on guesses and can be thrown away again. You rarely have to help. Send less code, and measure before you change an object for the engine.

# Incident Card

**The Slow Start of a Music App.** New visitors on cheap phones wait four seconds until the first page reacts to a tap. The app is one large bundle with the code of every page. A profile shows 2.3 seconds for its download and 1.6 seconds for parsing, compiling and running it. A colleague found that the songs in the first list have six different hidden classes. The function that draws this list takes 5 milliseconds. What do you do first?

- Split the bundle, so that the first page loads only the code that it needs. (correct)
- Give all songs the same fields in the same order. Then V8 can turn the code of the list into fast machine code before the first tap.
- Let the browser cache the bundle for a year. Then Chrome keeps the bytecode too, and nobody waits for the download or the compiler.

Not quite. The list takes 5 of 4,000 milliseconds, so even perfect objects change nothing that a visitor can feel. A cache helps people who come back, but a new visitor has neither the file nor its bytecode. The time goes into code that the first page does not need. Reread What it means for frontend code.
