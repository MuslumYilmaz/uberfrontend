---
title: "How do TypeScript's utility types work, and how do you write them yourself?"
slug: "js-typescript-utility-types"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who use Pick, Omit and Partial every week and have never written one, or who get an empty editor and the task to do it"
intent: "Say in half a minute what a utility type is, choose the tool that each one needs, write the common ones by hand, and name what the built-in ones do not catch."
target_words: 2000
primary_keyword: "typescript utility types"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-29 for cdn/questions/javascript/trivia.json as a free trivia page. tech stays javascript, because the site has no separate TypeScript list. The page starts where js-typescript-interface-vs-type ends and links to it."
  - "A script reads the finished entry and compiles every TypeScript block with 5.9.3 (the version in frontend/node_modules), 5.4.5, 6.0.3 and 7.1.2, all with strict. It compares each error comment word for word, and it checks each result comment, table cell and claim with an equality test. Every equality test has wrong twins that must fail: a lost readonly, a lost or added question mark, a lost member."
  - "The results are written in the short form room?: string. With strict alone, the compiler prints room?: string | undefined for the same type. With exactOptionalPropertyTypes it prints the short form. The order of properties and union members can differ between versions and files."
  - "Run in Node 22.24.0 on 2026-12-29: the lamp that changes from off to warm, the TypeError after the merge, JSON.stringify with and without the id and with an undefined name, a merge that loses half a timer, and Object.freeze on a nested object."
  - "The definitions were read in lib.es5.d.ts of 5.9.3. Ten of the twelve hand-written types are the same text, apart from the name and the name of a type parameter. NonNullable (T & {}) and Awaited (longer) differ. The page says that the copies are almost the same, and names the difference for Awaited. The twelve definitions are the same in 5.4.5, 6.0.3 and 7.1.2."
  - "tsc --init was run with four versions: 5.9.3, 6.0.3 and 7.1.2 write exactOptionalPropertyTypes: true, 5.4.5 writes it as a comment. noUncheckedIndexedAccess was compiled with 5.9.3."
  - "typescriptlang.org could not be opened from the work machine. Of the handbook (utility types, mapped types, conditional types), the release notes and the pages on the two options, only search excerpts were seen. Everything on the page rests on the compiler and on lib.es5.d.ts."
  - "Two readers went through the page on 2026-12-29, a candidate and a senior developer. After that, these parts changed: the limit of the check for extra fields, the reason why a union loses fields, the any in the limit of ReturnType, the code for a correct patch, brackets around a type parameter, and a type that makes only some properties optional. A table on mapped types was cut. A third reader then read the changed page: Record without keyof in the quick answer, the case K extends keyof Lamp, null in change, and the form in the quiz were corrected, and side points were cut."
  - "A map from each action type to a handler that gets exactly that action was tried and left out: the compiler refuses the call handlers[action.type](action). The page uses a Record with one kind of value instead."
  - "Compared before finishing with the type challenges (Pick, Readonly, Exclude, Awaited, Omit, ReturnType, Deep Readonly), the handbook examples and three pages of GeeksforGeeks. None of their examples, names or values is on the page. DeepReadonly and DistributiveOmit are common names and are used as such."
  - "Internal links point to free pages only: js-mutability-vs-immutability and js-typescript-interface-vs-type."
search_intent: "A frontend candidate wants to know what the built-in utility types give, how Pick, Omit and Exclude differ, and how to write them by hand in an interview."
reader_promise: "You can say what each common utility type gives you, find the tool it is made of, write it in a line or two, and name the mistakes it lets through."
unique_angle: "One small type, a lamp, goes through twelve utility types, their versions by hand and the mistakes that the compiler lets through."
what_this_adds_beyond_basics: "The page shows when a mapped type keeps readonly, the question mark and the members of a union, and when it does not. It also shows that Omit removes nothing from the data, that a patch without an id still takes one from a variable, and that an undefined in a patch deletes a required name although strict is switched on."
competitor_query: "typescript utility types"
competitor_review_file: "content-reviews/trivia/javascript/js-typescript-utility-types.json"
competitor_takeaways:
  - "The TypeScript handbook has an entry with a small example for every built-in utility type, also for constructors and for this, and names the version in which each one appeared."
  - "GeeksforGeeks gives eight of the types a syntax line, one short program and its output, which is easy to follow for a beginner."
  - "GreatFrontEnd's guide for senior developers has a task to write a pick helper with exact keys, and says what a strong and a weak answer look like."
competitor_gaps:
  - "The handbook page on utility types shows what each type gives. In the parts that a search shows, it does not write them by hand or warn about Omit on a union."
  - "The GeeksforGeeks page has no definitions and leaves out Extract, NonNullable, ReturnType and Awaited. It does not mention that Omit accepts a wrong name."
  - "GreatFrontEnd's guide covers all of TypeScript for one level. In the parts that a search shows, utility types are one topic among many."
sources:
  - "https://www.typescriptlang.org/docs/handbook/utility-types.html"
  - "https://www.typescriptlang.org/docs/handbook/2/mapped-types.html"
  - "https://www.typescriptlang.org/docs/handbook/2/conditional-types.html"
  - "https://www.typescriptlang.org/docs/handbook/2/keyof-types.html"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-1.html"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-8.html"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-5.html"
  - "https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html"
  - "https://www.typescriptlang.org/tsconfig/noUncheckedIndexedAccess.html"
  - "https://www.npmjs.com/package/typescript/v/5.9.3"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has two forms. Someone asks what `Pick`, `Omit` or `Partial` give you, and where you have used them. Or you get an empty editor and write `Pick` yourself, without the built-in one. The follow-ups ask which mistakes these types do not catch.

# Short Answer

TypeScript utility types take a type and give back a new one. `Partial<Lamp>` is `Lamp` with every property optional, and `Omit<Lamp, 'id'>` is `Lamp` without the `id`.

Most of them are a line or two, made from three tools:

- **`keyof`** lists the property names of a type.
- **A mapped type** makes one property for each name in a list. `Partial`, `Pick` and `Record` are built this way.
- **A conditional type** asks whether one type fits another. `Exclude` filters a union with it. With **`infer`**, it takes a part out of a type, as `ReturnType` does.

# Deeper Explanation

## The three tools

One type goes through this page: a lamp in a smart home app. The type of its `mode` is a union, a list of types. A value has to be one of them.

```typescript
type Mode = 'off' | 'warm' | 'cold';

type Lamp = {
  readonly id: string;
  name: string;
  room?: string;
  mode: Mode;
};
```

`T` and `K` are type parameters. They stand for the types that you write between the angle brackets, such as `Lamp` in `Partial<Lamp>`.

*Each tool, tried on the lamp.*

| Tool | What it does | On the lamp |
|---|---|---|
| `keyof T` | Gives the property names as a union. `T[K]` gives the type of the property `K` | `keyof Lamp` is `'id' \| 'name' \| 'room' \| 'mode'`, and `Lamp['mode']` is `Mode` |
| A mapped type, `{ [P in K]: X }` | Goes through the names in `K` and makes one property for each | `{ [P in Mode]: string }` is `{ off: string; warm: string; cold: string }` |
| A conditional type, `A extends B ? X : Y` | Gives `X` if `A` fits `B` (the exact word is assignable), and `Y` if not. `infer V` marks a place in `B`: `V` is the type that `A` has in this place, and `X` can use it | `Promise<Lamp> extends Promise<infer V> ? V : never` is `Lamp` |

The copies of the built-in types start with `Own`. They are almost the same as the definitions in the compiler's own file, `lib.es5.d.ts`. Every result and error message was checked with TypeScript 5.9.3 and 7.1.2 and the option `strict`, unless another option is named.

## Partial, Required, Readonly: change every property

```typescript
type OwnPartial<T> = { [P in keyof T]?: T[P] };
type OwnRequired<T> = { [P in keyof T]-?: T[P] };
type OwnReadonly<T> = { readonly [P in keyof T]: T[P] };

type AllOptional = Partial<Lamp>;
// { readonly id?: string; name?: string; room?: string; mode?: Mode }

type AllRequired = Required<Lamp>;
// { readonly id: string; name: string; room: string; mode: Mode }

type AllReadonly = Readonly<Lamp>;
// { readonly id: string; readonly name: string;
//   readonly room?: string; readonly mode: Mode }
```

Read the first line like this: for each name `P` in `T`, make an optional property with the type it has in `T`. The `-?` in the second line takes the question mark away, and the `undefined` that came with it. `-readonly` removes `readonly`, but there is no built-in type for it.

The rest stays: `id` is still read-only in `Partial<Lamp>`, and `room` is still optional in `Readonly<Lamp>`. Your editor may show `room?: string | undefined`. With `strict` alone, that is the same.

- **`Partial`** fits a change that holds only some fields, such as the body of a `PATCH` request, which sends only what is new.
- **`Required`** fits settings after the defaults have been filled in.
- **`Readonly`** fits data that a function must not change, such as the old state in a reducer.

## Pick and Record: build an object from names

```typescript
type OwnPick<T, K extends keyof T> = { [P in K]: T[P] };
type OwnRecord<K extends keyof any, V> = { [P in K]: V };

type LampLabel = Pick<Lamp, 'id' | 'room'>;
// { readonly id: string; room?: string }

type ModeText = Record<Mode, string>;
// { off: string; warm: string; cold: string }
```

Here you give the names, `K`. `Pick` copies each property from `T`, and `Record` gives all of them the same type. What stands after `extends` is a limit, which the compiler calls a constraint: `Pick` accepts only names that `T` has. `keyof any` is `string | number | symbol`, everything that a property name can be.

`Record` fits one text, icon or function for each member of a union. If you forget one, the compiler says so:

```typescript
const modeText: Record<Mode, string> = { off: 'Off', warm: 'Warm light' };
// error: Property 'cold' is missing in type '{ off: string; warm: string; }'
// but required in type 'Record<Mode, string>'.
```

If the lamp gets a fourth mode, the same error appears at every `Record<Mode, ...>` that needs one more line.

## Exclude, Extract, NonNullable: filter a union

```typescript
type OwnExclude<T, U> = T extends U ? never : T;
type OwnExtract<T, U> = T extends U ? T : never;
type OwnNonNullable<T> = T extends null | undefined ? never : T;

type LightOn = Exclude<Mode, 'off'>; // "warm" | "cold"
type Room = NonNullable<Lamp['room']>; // string
```

Give such a type a union, and TypeScript asks `T extends U` once for each member. Then it joins the answers:

*How `Exclude<Mode, 'off'>` gets its result.*

| Member of `Mode` | Does it fit `'off'`? | Answer |
|---|---|---|
| `'off'` | Yes | `never` |
| `'warm'` | No | `'warm'` |
| `'cold'` | No | `'cold'` |

`never` is the type that no value has, so it disappears from a union. A type that works like this is called **distributive**. The condition is that a type parameter stands alone before `extends`, like `T` here. With brackets, `[T] extends [U]`, TypeScript asks only once, about the whole union.

`Exclude` fits a function that takes every mode except one. `NonNullable` fits a list of room names from which the missing ones have been removed. `Extract` fits one kind of action out of many:

```typescript
type LampAction =
  | { type: 'renamed'; id: string; name: string }
  | { type: 'switched'; id: string; mode: Mode };

type Renamed = Extract<LampAction, { type: 'renamed' }>;
// { type: "renamed"; id: string; name: string }
```

## Pick vs Omit, and Exclude vs Omit

```typescript
type OwnOmit<T, K extends keyof any> = Pick<T, Exclude<keyof T, K>>;

type NewLamp = Omit<Lamp, 'id'>;
// { name: string; room?: string; mode: Mode }
```

Read it from the inside. `keyof Lamp` gives four names, `Exclude` drops `'id'`, and `Pick` builds an object from the other three.

*Four types that make another type smaller.*

| You have | You name what stays | You name what goes |
|---|---|---|
| An object, `Lamp` | `Pick<Lamp, 'name' \| 'mode'>` | `Omit<Lamp, 'id'>` |
| A union, `Mode` | `Extract<Mode, 'warm' \| 'cold'>` | `Exclude<Mode, 'off'>` |

**Pick or Omit?** If someone adds a property to `Lamp` next year, `Omit` lets it in and `Pick` does not. So `Omit` fits the form for a new lamp, which needs every field except the `id`. `Pick` fits a component that needs only two fields. `Partial<Pick<Lamp, 'name' | 'room'>>` is a patch for just these two.

**Exclude or Omit?** If you mix them up, the compiler may not warn you. `Exclude<Lamp, 'id'>` is `Lamp` without any change: `Lamp` is one object, not a union, and it does not fit `'id'`. `Omit<Mode, 'off'>` does not remove `'off'` either.

## Parameters, ReturnType, Awaited: ask a function

```typescript
type OwnParameters<F extends (...args: any) => any> =
  F extends (...args: infer P) => any ? P : never;
type OwnReturnType<F extends (...args: any) => any> =
  F extends (...args: any) => infer R ? R : any;
type OwnAwaited<T> = T extends Promise<infer V> ? OwnAwaited<V> : T;

// declare: the code of this function is in another file
declare function loadLamp(id: string, signal: AbortSignal): Promise<Lamp>;

type Args = Parameters<typeof loadLamp>; // [id: string, signal: AbortSignal]
type Answer = ReturnType<typeof loadLamp>; // Promise<Lamp>
type Loaded = Awaited<Answer>; // Lamp
```

`infer P` means: whatever type stands here, call it `P`. `OwnAwaited` asks again with what it found, so it also opens a promise inside a promise. The library's version is longer, because it opens other objects with a `then` method too. `loadLamp` is a value and not a type, so you write `typeof loadLamp`.

Use these types when you cannot import a function's types, because its package does not export them.

- **`Parameters`** fits a wrapper that takes the same arguments and passes them on: `(...args: Parameters<typeof loadLamp>) => loadLamp(...args)`.
- **`Awaited<ReturnType<typeof loadLamp>>`** is the type of the data once it has arrived.

# Example

## Example: one lamp in an app

A settings page shows a lamp and sends the changes to the server:

```typescript
type SelectProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

// Props of a wrapper: <RoomSelect> fills in the options of <Select> itself.
type RoomSelectProps = Omit<SelectProps, 'options'>;

// State of the form: which fields has the user touched?
type Touched = Record<keyof NewLamp, boolean>;

// Body of a PATCH request: some of the fields. The type has no id.
type LampPatch = Partial<NewLamp>;

// Action map: what a press on the switch does in each mode.
const afterPress: Record<Mode, Mode> = {
  off: 'warm',
  warm: 'cold',
  cold: 'off',
};

function change(lamp: Readonly<Lamp>, patch: LampPatch): Lamp {
  return { ...lamp, ...patch };
}

const desk: Lamp = { id: 'l1', name: 'Desk', mode: 'off' };
console.log(change(desk, { mode: afterPress[desk.mode] }));
// { id: 'l1', name: 'Desk', mode: 'warm' }

change(desk, { id: 'l2' });
// error: Object literal may only specify known properties,
// and 'id' does not exist in type 'Partial<NewLamp>'.
```

**The last error has a limit.** As a rule, TypeScript looks for extra fields only in an object that is written on the spot. If another lamp is in the variable `other`, `change(desk, other)` compiles, and the result has the `id` of `other`.

If `Lamp` gets a property `brightness: number`, then `NewLamp`, `Touched` and `LampPatch` have it too.

The next four sections show what these types do not catch.

## Omit accepts a wrong name

`Pick<Lamp, 'ide'>` is an error. `Omit<Lamp, 'ide'>` is not:

```typescript
type Typo = Omit<Lamp, 'ide'>; // no error, and the id is still there

type StrictOmit<T, K extends keyof T> = Omit<T, K>;
type Caught = StrictOmit<Lamp, 'ide'>;
// error: Type '"ide"' does not satisfy the constraint 'keyof Lamp'.
```

The limit in the library is `keyof any`, so `Omit` takes every name. That helps when `T` can be any type: `Omit<T, 'id'>` compiles there, and `StrictOmit<T, 'id'>` does not. For a type that you know, the strict one is safer. It also reports an error when someone renames `id` later.

`Exclude` and `Extract` accept a wrong name too: `Exclude<Mode, 'of'>` removes nothing, without an error.

## Omit on a union loses fields

A card shows one lamp, so its actions do not need the `id`:

```typescript
type CardAction = Omit<LampAction, 'id'>;
// { type: "renamed" | "switched" }

const action: CardAction = { type: 'renamed', name: 'Shelf' };
// error: Object literal may only specify known properties,
// and 'name' does not exist in type 'CardAction'.
```

`keyof` of a union gives only the names that every member has, here `type` and `id`. `Omit` builds one object from them, so `name` and `mode` are lost. A conditional type around `Omit` goes through the members one by one:

```typescript
type OmitEach<T, K extends keyof any> =
  T extends unknown ? Omit<T, K> : never;

type EachAction = OmitEach<LampAction, 'id'>;
// { type: "renamed"; name: string } | { type: "switched"; mode: Mode }
```

Every type fits `unknown`, so the check is always true. It is there only because it makes the type distributive. This type, often called `DistributiveOmit`, accepts a wrong name too.

The props of a wrapper have the same problem when the component inside takes a union of props. `Pick<LampAction, 'name'>` is an error, not a silent loss. `Partial`, `Required` and `Readonly` lose nothing. In `[P in keyof T]`, with a type parameter `T`, TypeScript handles each member of the union on its own.

## Readonly and Partial stop at the first level

Now the lamp gets a timer. The `&` joins two types, so a `TimedLamp` has the fields of both:

```typescript
type TimedLamp = Lamp & { timer: { on: string; off: string } };

function show(lamp: Readonly<TimedLamp>) {
  lamp.name = 'Shelf';
  // error: Cannot assign to 'name' because it is a read-only property.
  lamp.timer.on = '07:00'; // no error
}

const early: Partial<TimedLamp> = { timer: { on: '07:00' } };
// error: Property 'off' is missing in type '{ on: string; }'
// but required in type '{ on: string; off: string; }'.
```

`Readonly` protects `timer`, but not what is inside. `Partial` lets you leave out `timer`, but not half of it. A deep version calls itself for each property:

```typescript
type DeepReadonly<T> = T extends (...args: any) => any
  ? T
  : { readonly [P in keyof T]: DeepReadonly<T[P]> };
```

With `DeepReadonly<TimedLamp>`, the line with `timer.on` is an error too. A list inside loses `push`. A deep `Partial` has a `?` instead of `readonly`, and it lets `undefined` into a list. The limits:

- **`Map`, `Set` and `Date` can still change,** through their methods.
- **You can get around it.** If `lamp` is a `DeepReadonly<TimedLamp>`, `const copy: TimedLamp = lamp` still compiles, and through `copy` you can change the same object. With a list inside, that line is an error: a read-only list does not fit a normal one. When the code runs, [`Object.freeze`](/javascript/trivia/js-mutability-vs-immutability) stops changes, also only at the first level.
- **A deep `Partial` needs a deep merge.** `{ ...lamp, ...patch }` replaces the whole `timer`, so half a timer in the patch loses the other half.

## Optional is not the same as undefined

`name?: string` says that the property may be missing. With `strict` alone, you may also set it to `undefined`:

```typescript
const emptied: LampPatch = { name: undefined }; // no error
const merged: Lamp = { ...desk, ...emptied }; // no error

console.log(merged.name.toUpperCase());
// TypeError: Cannot read properties of undefined (reading 'toUpperCase')
```

The spread writes `undefined` over the name, but the compiler still thinks that `merged.name` is a string. Defaults have the same problem: in `{ ...defaults, ...options }`, an `undefined` replaces the default. So put a field into the patch only if it has a value:

```typescript
function toPatch(form: { name?: string; room?: string }): LampPatch {
  const patch: LampPatch = {};
  if (form.name !== undefined) patch.name = form.name;
  if (form.room !== undefined) patch.room = form.room;
  return patch;
}
```

The option `exactOptionalPropertyTypes` finds a place that forgets this. With it, the `emptied` line is an error that starts like this:

```text
Type '{ name: undefined; }' is not assignable to type 'Partial<NewLamp>'
with 'exactOptionalPropertyTypes: true'.
```

The option is not part of `strict`. In a new project, `tsc --init` of TypeScript 5.9.3 and 7.1.2 switches it on. In an older project, it can report many places at once.

**To empty a field on the server,** send `null` and allow it in the patch. `JSON.stringify` leaves out an `undefined` property, so the old room stays. `change` must then handle `null`, because `Lamp` does not allow it.

**Without the question mark,** `room: string | undefined` is another type. The property must be there, but it may have no value.

## A hand-written Pick can lose readonly

If you forget the limit on `K`, the compiler stops you. A quick repair is `K & keyof T`, the names that are in both lists. It compiles, but it does not give the same type as `Pick`:

```typescript
type QuickFix<T, K> = { [P in K & keyof T]: T[P] };
type Label = QuickFix<Lamp, 'id' | 'room'>;
// { id: string; room: string | undefined }
```

`id` is no longer read-only, and `room` must now be there. A mapped type copies `readonly` and `?` in two cases: it goes through `keyof T`, or through a `K` with exactly the limit `K extends keyof T`. There, `T` must be a type parameter: `K extends keyof Lamp` loses them. A mapped type that copies them is called **homomorphic**.

# Common Pitfall

- **Thinking that `Omit` removes data.** It only changes the type. `const form: NewLamp = desk` compiles, and `JSON.stringify(form)` still contains the `id`. To remove it, make a new object: `const { id, ...form } = desk`.
- **Forgetting `typeof`.** `ReturnType<loadLamp>` gives this error: `'loadLamp' refers to a value, but is being used as a type here. Did you mean 'typeof loadLamp'?`
- **Using `Record<string, Lamp>` for a list with gaps.** The compiler believes that every name has a lamp, and `lamps['l9'].name` compiles. Write `Partial<Record<string, Lamp>>` or turn on `noUncheckedIndexedAccess`, and you get `Lamp | undefined`.

# Follow-Up

**"Can you write `Omit` without `Pick`?"** Yes, with `as`. It can give each property a new name on the way, and the name `never` removes the property:

```typescript
type OmitAs<T, K extends keyof any> = {
  [P in keyof T as P extends K ? never : P]: T[P];
};
```

It maps over `keyof T` itself, so a union keeps all its members.

**"How do you make only some properties optional?"** Take them out and put them back as optional ones:

```typescript
type MakeOptional<T, K extends keyof T> =
  Omit<T, K> & Partial<Pick<T, K>>;
```

`MakeOptional<Lamp, 'name'>` is a lamp whose name may be missing.

**"Why does the limit of `ReturnType` say `any` and not `unknown`?"** Because of the arguments. `(...args: unknown[]) => any` stands for a function that takes any value. `loadLamp` takes only a string and a signal, so it is refused.

**"Can an interface use them?"** Yes, if the result is one object type: `interface LampForm extends NewLamp { note: string }`. See also [interface or type](/javascript/trivia/js-typescript-interface-vs-type).

# Takeaway

Find the tool first. Then try your type on `readonly` and `?`, on a union and on a nested object.

# Incident Card

**The Lamp Without a Name.** A settings page builds a patch of the type Partial<Lamp> from its form: name: form.name and room: form.room. Both fields of the form are optional strings. A user moves a lamp to another room and does not touch the name. The page merges the patch with { ...lamp, ...patch }. Now the lamp in the list has no name, until the page is loaded again. TypeScript is set to strict and reports nothing. What do you change?

- The patch type is too wide. Make it Partial<Pick<Lamp, 'name' | 'room'>>, so that only the two fields of this form can get into the patch.
- Put only the fields that have a value into the patch, and turn on exactOptionalPropertyTypes to find the places that forget it. (correct)
- Keep the patch as it is and give the merged object the type Lamp. The name is required there, so the compiler reports the merge that loses it.

Not quite. In the narrower type, the name is still optional, and with strict alone you may set it to undefined. The type Lamp does not help either. Because the patch has the type Partial<Lamp>, the compiler takes its name for a string or a missing field, so the merged name counts as a string. Reread Optional is not the same as undefined.
