---
title: "What is the difference between TypeScript and JavaScript?"
slug: "js-typescript-vs-javascript"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who use TypeScript or JavaScript at work and have to say in an interview what TypeScript adds, what it does not do, and how a project moves to it"
intent: "Say in half a minute what TypeScript adds and when the types are gone, show it with one function, and name the limits before the interviewer asks."
target_words: 1700
primary_keyword: "typescript vs javascript"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-30 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript, like the other TypeScript pages, because the question is asked whatever the framework."
  - "Every code block was compiled on 2026-12-30 with TypeScript 5.9.3 (the version of this repository), strict, target ES2022. A script reads the finished entry and compares each message on the page with the compiler's own text. 6.0.3 and 7.1.2 print the same messages. Long messages are shortened to their first line."
  - "Without strict, 5.9.3 reports nothing for the comparison with null. 6.0.3 and 7.1.2 report it without any option, so strict is on by default there."
  - "Each printed result was run in Node 22.24.0. The table of the four tools was run with tsc 5.9.3, esbuild 0.28.1, Vite 7.3.6 and Node 22.24.0, 24.24.0 and 26.15.1. The three versions of Node print the same sign and refuse the enum with the same message."
  - "The versions of Node.js for type stripping were read on nodejs.org on 2026-12-30: on by default since 22.18.0 and 23.6.0, stable since 24.12.0 and 25.2.0."
  - "www.typescriptlang.org, devblogs.microsoft.com, vite.dev and developer.mozilla.org could not be opened from the work machine. Of the handbook page for new programmers, the release notes for 5.8, 6.0 and 7.0 and the guide of Vite, only search excerpts were read. What the page says about them was checked by running the tools where that is possible. 5.4.5 does not know erasableSyntaxOnly; that 5.8 brought it comes from the excerpts. That the compiler of version 7 is written in Go and faster comes from the excerpts too, and no time was measured."
  - "That the Angular CLI runs the checker was seen in the code of @angular/build in this repository, which collects the TypeScript diagnostics. No Angular build was run for this page."
  - "The wrong declaration file was tried with a small package of our own that promises a string and returns a number."
  - "The full check of unknown data is not shown here. The page on interface and type has one."
  - "Two fresh readers read the page on 2026-12-30. After them, these parts changed: tsc -b for a config that only lists others, import type and the file ending for Node.js, allowJs for ts-check, any that spreads, old files that are not checked, and one sentence each on inference and on lifts[0].name."
  - "A second senior reader read the final text. After that: which options belong to the bundler, the build script of the Vite templates (read in create-vite 9.4.2: 7 of 8 TypeScript templates run tsc or vue-tsc before vite build), the line below ts-expect-error, and the terms superset, static and dynamic typing and type inference."
  - "The table names tsc --strict sign.ts, because 5.9.3 reports nothing for tsc sign.ts without a config."
  - "The config was also tried with the types of Vite: without them, 6.0.3 and 7.1.2 report the import of a CSS file (TS2882), and 5.9.3 does not."
  - "Internal links point to free pages only: js-type-coercion, js-typescript-interface-vs-type, js-static-vs-dynamic-typing, js-typescript-generics and js-typescript-utility-types."
search_intent: "A frontend candidate wants to know how TypeScript differs from JavaScript, what its advantages and costs are, whether it is faster, and what to say about it in an interview."
reader_promise: "You can explain in half a minute what TypeScript adds to JavaScript and what it does not do, show one mistake that it finds and one that it misses, and describe how to move a project."
unique_angle: "One small function for the screen at a ski lift goes through the whole page: the silent mistake in JavaScript, the compiler's message, the data that TypeScript misses, and what four tools do with the same wrong file."
what_this_adds_beyond_basics: "What a comparison table leaves out: that tsc writes the file in spite of the error, that a bundler and Node.js report no type errors at all, that tsc --noEmit checks nothing with some configs, that private fields end up in JSON, and that calls in old JavaScript files stay unchecked during a move."
competitor_query: "typescript vs javascript"
competitor_review_file: "content-reviews/trivia/javascript/js-typescript-vs-javascript.json"
competitor_takeaways:
  - "The TypeScript handbook page for new programmers says clearly that the compiler checks before the run, erases the types and never changes what the code does, even if it reports errors."
  - "GeeksforGeeks answers the search with one table and short lists: when to use TypeScript, when to stay with JavaScript, advantages and disadvantages."
  - "InterviewBit adds the points that people ask about: compile step, errors early or late, and small or large projects."
competitor_gaps:
  - "The excerpts of the handbook page show no data from a server and no tool that removes types without a check."
  - "GeeksforGeeks has no code at all, so a reader sees neither a mistake nor a message of the compiler. It does not say that the types are gone at run time."
  - "The excerpts of InterviewBit show features side by side, but not one mistake that TypeScript finds or misses."
sources:
  - "https://nodejs.org/api/typescript.html"
  - "https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html"
  - "https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/"
  - "https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/"
  - "https://vite.dev/guide/features.html"
last_fact_checked_at: "2026-12-30"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "What is the difference between TypeScript and JavaScript?" or "Why do you use TypeScript?" The follow-ups go to run time, to data from a server, to the build, and to moving an old project.

# Short Answer

TypeScript is JavaScript with types. You write down what a value may be, for example a number or `null`. A checker compares your code with these types before the code runs. Then the types are removed, and JavaScript runs.

So TypeScript finds many mistakes early: a value that does not fit, a misspelt name, a forgotten argument. You see them while you type, before a user does.

While the code runs, TypeScript no longer helps. It does not make the code faster, and it does not check the data that a server sends.

# Deeper Explanation

## One function in JavaScript

A screen at a ski lift shows how long people have to wait. `waitMinutes` is a number. When the lift is closed, it is `null`:

```javascript
// sign.js
function signText(lift) {
  const name = lift.name.toUpperCase();
  if (lift.waitMinutes > 0) return `${name}: wait ${lift.waitMinutes} min`;
  return `${name}: no wait`;
}

console.log(signText({ name: 'Lake Lift', waitMinutes: 12 }));
// LAKE LIFT: wait 12 min
console.log(signText({ name: 'Forest Lift', waitMinutes: 0 }));
// FOREST LIFT: no wait
console.log(signText({ name: 'Summit Lift', waitMinutes: null }));
// SUMMIT LIFT: no wait
```

The last result is wrong. The lift is closed, but the screen says that there is no wait. To compare `null > 0`, JavaScript turns `null` into 0, so the answer is `false`. This is [type coercion](/javascript/trivia/js-type-coercion).

There is no error message, and a test with two open lifts passes. You see the mistake only when a lift is closed.

## The same function in TypeScript

A TypeScript file ends in `.ts`, or in `.tsx` if it contains JSX. Here is the function with types:

```typescript
// sign.ts
type Lift = {
  name: string;
  waitMinutes: number | null; // null: the lift is closed
};

function signText(lift: Lift): string {
  const name = lift.name.toUpperCase();
  if (lift.waitMinutes > 0) return `${name}: wait ${lift.waitMinutes} min`;
  // error: 'lift.waitMinutes' is possibly 'null'.
  return `${name}: no wait`;
}
```

New here: the type `Lift`, `: Lift` for the parameter and `: string` for the result. `number | null` means: a number or `null`. The compiler works out most other types itself (type inference): it knows that `name` is a string.

The compiler did not run the function, and it needed no closed lift. It read the type and saw that `null` can reach the comparison.

Now you have to decide what the screen says about a closed lift:

```typescript
function signText(lift: Lift): string {
  const name = lift.name.toUpperCase();
  if (lift.waitMinutes === null) return `${name}: closed`;
  if (lift.waitMinutes > 0) return `${name}: wait ${lift.waitMinutes} min`;
  return `${name}: no wait`;
}

console.log(signText({ name: 'Summit Lift', waitMinutes: null }));
// SUMMIT LIFT: closed
```

After the check for `null`, the compiler knows that `waitMinutes` is a number.

TypeScript found this mistake for two reasons:

- **Somebody wrote `null` into the type.** With `waitMinutes: number`, the first version compiles. Then the call with `null` is the error: `Type 'null' is not assignable to type 'number'.`
- **The option `strict` is on.** It is a group of checks. Without it, the compiler lets `null` pass everywhere and reports nothing here. Since version 6.0, `strict` is on unless you turn it off.

The compiler messages come from TypeScript 5.9.3 with `strict`. Versions 6.0.3 and 7.1.2 print the same.

## What TypeScript does not catch

The lifts come from a server, as JSON. One day the server sends `title` instead of `name`:

```typescript
const answer = '{"title":"Summit Lift","waitMinutes":5}';
const lift: Lift = JSON.parse(answer);

console.log(signText(lift));
// TypeError: Cannot read properties of undefined (reading 'toUpperCase')
```

This compiles, and then it fails when it runs. `JSON.parse` returns the type `any`, and with `any` the compiler checks nothing. So `: Lift` is only your claim, and nobody compares the data with it. In the browser, `await response.json()` works the same way.

Here you get an error. But the server can also leave out `waitMinutes` when a lift is closed. Then the value is `undefined`, not `null`. The screen says `SUMMIT LIFT: no wait` again, and there is no error.

So check data where it comes in. First give it the type `unknown`. Then the compiler lets you use it only after a check:

```typescript
const data: unknown = JSON.parse(answer);
signText(data);
// error: Argument of type 'unknown' is not assignable to parameter of type 'Lift'.
```

You write the check by hand, or you use a library such as Zod, which checks data while the code runs. The page [Interface or type](/javascript/trivia/js-typescript-interface-vs-type) shows a complete check.

Your own code has gaps too. With `lifts: Lift[]`, `lifts[0].name` compiles, and it fails when the list is empty. The option `noUncheckedIndexedAccess` reports it.

## TypeScript vs JavaScript, side by side

*The ski lift screen without and with types.*

| Question | JavaScript | TypeScript |
|---|---|---|
| What is it? | A language with an official standard, ECMAScript | JavaScript plus types, an open-source project of Microsoft |
| What has a type? | Each value, while the code runs (dynamic typing) | Each variable, parameter and result too, before the code runs (static typing) |
| What does the browser run? | JavaScript | JavaScript. The types are removed before |
| When do you find the mistake with `null`? | When a lift is closed, or in a test for a closed lift | While you type, if the type says `null` and `strict` is on |
| Who checks the answer of a server? | Your code | Your code |
| What does it cost? | You have to look up what a function expects | Setup, a check in the build, some types to write |

More on the second row: [Is JavaScript static or dynamically typed?](/javascript/trivia/js-static-vs-dynamic-typing)

## What TypeScript adds

*What is left of each feature when the code runs.*

| You write | What it is for | What is left |
|---|---|---|
| `type`, `interface` | A name for a shape, such as `Lift` | Nothing |
| [Generics](/javascript/trivia/js-typescript-generics) and [utility types](/javascript/trivia/js-typescript-utility-types) | Types for many cases, and types made from other types | Nothing |
| `private`, `readonly` before a field | The compiler reports a use that you do not allow | A normal field |
| `enum` | Names for a fixed set of values | An object |

You notice the editor most. After `lift.` it lists the fields, and its rename command changes all uses of a field.

TypeScript does not know what your code should do. Write `waitMinutes < 0` by mistake in the second version, and it still compiles.

**`private` is not secret.** Compare it with `#`, the private field of JavaScript itself:

```typescript
class SkiTeacher {
  name = 'Mira';
  private phone = '555 0142';
  #hourlyPay = 24;
}

const teacher = new SkiTeacher();
teacher.phone;
// error: Property 'phone' is private and only accessible within class 'SkiTeacher'.

console.log(JSON.stringify(teacher));
// {"name":"Mira","phone":"555 0142"}
```

`private` is a word for the compiler. In the running code, `phone` is a normal field, so it lands in the JSON. JavaScript itself keeps `#hourlyPay` inside the class.

**Why many teams avoid `enum`.** Take `enum LiftState { Open = 'open', Closed = 'closed' }`. It becomes an object, and that has two results:

- Node.js only removes types, so it cannot run an `enum`. It stops with `TypeScript enum is not supported in strip-only mode`. A constructor such as `constructor(private phone: string)` has the same problem. Build tools such as esbuild and Vite translate both.
- The plain text `'open'` does not fit, although it is the value: `Type '"open"' is not assignable to type 'LiftState'.`

The type `'open' | 'closed'` has neither problem. Since TypeScript 5.8, the option `erasableSyntaxOnly` reports such syntax.

## How TypeScript runs

*The first sign.ts, with the mistake and a call for the closed lift, in four tools.*

| Tool | Does it check types? | What happens |
|---|---|---|
| `tsc --strict sign.ts` | Yes | It prints the error and ends with an error code, but it still writes `sign.js`, over an older file. With `noEmitOnError`, it writes nothing |
| `tsc --noEmit` | Yes | It prints the error, ends with an error code and writes no JavaScript. This is the one for CI |
| esbuild or `vite build` | No | The build works, without a message |
| `node sign.ts` | No | It prints `SUMMIT LIFT: no wait` |

`tsc` can also translate new syntax such as `??` for older browsers (option `target`), but it does not add missing functions.

A green build does not always mean that the types fit. esbuild removes the types file by file and does not compare them. The Angular CLI runs the checker, `vite build` does not. Most TypeScript templates of Vite run `tsc` before it, in `npm run build`.

**Look into your `tsconfig.json` first.** If it only lists other config files under `references`, with an empty `files` list, `tsc --noEmit` checks nothing and reports no error. Then use `tsc -b`.

**Node.js** runs a `.ts` file without extra tools since versions 22.18.0 and 23.6.0. It ignores `tsconfig.json`. An import needs the real ending, such as `./lift.ts`, and a type needs `import type`. For `tsc`, turn on `allowImportingTsExtensions` then.

**Libraries** usually come as JavaScript, with the types in a declaration file that ends in `.d.ts`. If a library has none, look for a package such as `@types/lodash`. If such a file is wrong, your code compiles and fails when it runs.

**JavaScript with types in comments** is a middle way. The file stays a `.js` file, and `// @ts-check` turns the checker on in the editor. For `tsc`, you also need the option `allowJs`:

```javascript
// @ts-check

/** @param {{ name: string, waitMinutes: number | null }} lift */
function signText(lift) {
  const name = lift.name.toUpperCase();
  if (lift.waitMinutes > 0) return `${name}: wait ${lift.waitMinutes} min`;
  // error: 'lift.waitMinutes' is possibly 'null'.
  return `${name}: no wait`;
}
```

Such comments are called JSDoc. The browser can run this file as it is, but the check is still a separate step.

# Example

## How to move a JavaScript project

You do not have to rewrite everything at once. Install TypeScript with npm and add a `tsconfig.json`. With `allowJs`, old `.js` files and new `.ts` files import each other:

```json
{
  "compilerOptions": {
    "allowJs": true,
    "strict": true,
    "noEmit": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler"
  },
  "include": ["src"]
}
```

`noEmit`, `module` and `moduleResolution` are for an app with a bundler, which writes the JavaScript. Code for Node.js needs `"module": "nodenext"` and no `moduleResolution`. If `tsc` should write the JavaScript, replace `noEmit` with `"rootDir": "src"` and `"outDir": "dist"`. For React, add `"jsx": "react-jsx"`. Since version 6.0, imports of CSS files need types too: with Vite, `"types": ["vite/client"]`.

1. **Check from the first day.** Run `tsc --noEmit` in CI. It does not report type errors in the old files yet. The option `checkJs` would do that.
2. **Keep `strict` on.** Now it concerns only the new files. If you turn it on later, many files complain at once.
3. **Rename one folder at a time.** Start with small helpers and the types of your data, because many files use them. As long as `signText` is in `sign.js`, a `.ts` file may call `signText(5)` without an error. Calls in the old `.js` files are not checked at all.
4. **Do not change what the code does in the same step.** Fix old mistakes in a change of their own.
5. **Treat `any` as a loan.** It helps you past a hard place, but it turns off the checks for this value and for everything that you read from it. Pay it back. `// @ts-expect-error` hides the errors in the line below it. When that line is fine again, the compiler says `Unused '@ts-expect-error' directive.`

**What does TypeScript cost?**

- **One more step.** You have a config file, and the check takes time in CI.
- **Types that lie.** `any`, a claim such as `data as Lift`, a wrong declaration file and unchecked data all look safe and are not.
- **Time for hard types.** If a type takes an hour and nobody can read it, use a simpler one.

For a small script or a quick test of an idea, plain JavaScript is often enough. The types pay off when code lives for years, or when several people change it.

# Common Pitfall

These sentences sound weak in an interview:

- **"TypeScript is faster than JavaScript."** The browser gets the same JavaScript. TypeScript 7 made the compiler faster, not your app.
- **"TypeScript checks the API answer."** It compares your code with your types. The answer comes later, and only your own check looks at it.
- **"It is a different language that replaces JavaScript."** It is built on JavaScript, with the same syntax, the same functions and the same engine.

**A strong answer has three parts:** what the checker finds, that the types are gone when the code runs, and one mistake that it found in your own project.

# Follow-Up

**"Is every JavaScript file also TypeScript?"** For the syntax yes, apart from rare cases. That is why people call TypeScript a superset of JavaScript. But the checker may complain. `let wait = 12; wait = 'closed';` runs in JavaScript, and TypeScript says `Type 'string' is not assignable to type 'number'.`

**"Does TypeScript replace tests?"** No. You no longer need a test for a forgotten argument, but only a test knows the right result.

**"Would you start a new project with TypeScript?"** "Usually yes, with `strict` on, because changes are safer later. I would also check the data from the server and keep the types simple."

# Takeaway

TypeScript is a check before the code runs. Let it run in CI too, and check the data from outside yourself.

# Incident Card

**The Green Build.** A team has moved its shop to TypeScript, with strict on. A bundler that only removes the types builds the app. On Monday, a colleague changes showPrice(amount, currency): both arguments are needed now. One call still passes only the amount. The build in CI is green, the change goes live, and a page shows 12.50 undefined. In the editor, this call has a red line. What do you change, so that the next mistake of this kind is found before it goes live?

- The bundler. Use a setting that keeps the types in the finished code, so that the browser refuses a call that does not fit and the page shows a clear message.
- The checks in CI. Run the type checker (tsc --noEmit) next to the build, and block the change when it reports an error. (correct)
- The function. Give currency a default value and test both arguments with typeof in the first line, so that a forgotten argument no longer does any harm.

Not quite. The editor already shows the mistake, so the types are fine. No setting keeps the types for the browser, because JavaScript does not know them. A default value and typeof help in one function, and only when a user is already on the page. Only the checker compares the types, so it has to run in CI too. Reread How TypeScript runs.
