---
title: "What are TypeScript generics, and when do you need one?"
slug: "js-typescript-generics"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who use useState<T> and Promise<T> every day and have to explain what the angle brackets are for, or write a small generic function themselves"
intent: "Say in half a minute what a type parameter connects, show it with one function, and decide when a plain type is enough."
target_words: 1900
primary_keyword: "typescript generics"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-29 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript, like the page on interface and type, because the question is asked whatever the framework."
  - "Every code block was compiled on 2026-12-29 with TypeScript 5.9.3 (the version of this repository), strict, target ES2022, jsx react-jsx and @types/react 19.3.4. A script reads the finished entry, compares each error on the page with the compiler's own text at the same line, and checks each type with a line that fails when the claim is wrong. 5.4.5, 6.0.3 and @types/react 18.3.33 gave the same list of errors. 7.1.2 gave the same errors at the same lines, but it words the one on NoInfer differently (TS2739, a list of the missing fields)."
  - "The error on NoInfer needs the fallback in a variable, as on the page. With the object written in the call, the compiler reports the fallback also without NoInfer."
  - "The field of a campsite is called spots, not places, because the page counts the places of a type parameter."
  - "Every block also compiles with noUncheckedIndexedAccess and exactOptionalPropertyTypes, which tsc --init switches on in 5.9.3 and 7.1.2. That is why highest starts with an empty best and not with list[0]."
  - "Long messages are shortened to their first line, except two. The message for highestBy(campsites, 'name') is shown in full, because the reason stands in its last line. Of the message for bookOne, the page shows the second line, the one that people search for."
  - "Each printed result was run in Node 22.24.0. The table, the hook and the picker were run with React 19.3.1 in Strict Mode in Chromium. The wrong campsite with spots as text was run with an answer of our own, not with a real server."
  - "In highestBy and valuesOf, the list comes first, like in the other functions, so the editor can offer the field names while you type (language service of 5.9.3). The price: a wrong name such as prise is a clear error in valuesOf, but in highestBy the message is about the list and the field id. The page shows prise only with valuesOf."
  - "For <T> in a .tsx file, 5.9.3 reports three errors. The page shows the first with a full sentence, TS17008. esbuild 0.28.1 refuses the same file and accepts <T,> and <T extends object>."
  - "www.typescriptlang.org, devblogs.microsoft.com, react.dev and www.greatfrontend.com could not be opened from the work machine. The handbook page More on Functions was read in full in a local copy. Of the handbook page on generics and the release notes for 5.0 and 5.4, only search excerpts were read. What the page says about const T and NoInfer was checked by compiling, and the type NoInfer was read in lib.es5.d.ts. Which version brought them in comes from the excerpts; 5.4.5 accepts both."
  - "Also read in the installed files: json(): Promise<any> in lib.dom.d.ts, and useState and memo in @types/react 19.3.4."
  - "Mapped types and infer are left to a page on utility types. There is no link to such a page here, because it did not exist when this page was written."
  - "Internal links point to free pages only: js-typescript-interface-vs-type and the exercise react-sortable-api-table."
search_intent: "A frontend candidate wants to know what TypeScript generics are for, how extends and keyof limit a type parameter, how a generic React component is written, and when a generic is not needed."
reader_promise: "You can explain in half a minute what a type parameter connects, write a typed function, table and hook with one, and say when you would leave it out."
unique_angle: "One function that finds the best campsite in a list grows from any to a type parameter, a constraint, a typed field name and a React table. Every error on the page is the compiler's own text."
what_this_adds_beyond_basics: "What an introduction leaves out: how to count the places of a type parameter, why a typed field name needs two constraints, why half a list of type arguments is an error, how a fallback value moves an error to the wrong line, and how load<T> hides a cast."
competitor_query: "typescript generics"
competitor_review_file: "content-reviews/trivia/javascript/js-typescript-generics.json"
competitor_takeaways:
  - "The TypeScript handbook, in More on Functions, gives three rules for good generic functions: push type parameters down, use few of them, and let each one appear twice. It also shows when the compiler joins two arguments into one type and when it refuses."
  - "GeeksforGeeks needs five short examples and their output to show the syntax, from one parameter to a constraint, and says that the types can usually be left out in the call."
  - "The article The Golden Rule of Generics goes further than anybody on the count of the places, with examples of type parameters that look useful and are not."
competitor_gaps:
  - "The handbook page explains generic functions one by one, each with a new example. It has no component, no hook and no data from a server."
  - "GeeksforGeeks shows no error of the compiler, so a reader does not see what a type parameter prevents. keyof, defaults and React are missing."
  - "The article on the golden rule is for people who already write generics. The excerpts show no React, no const type parameters and no NoInfer, which came later."
sources:
  - "https://www.typescriptlang.org/docs/handbook/2/generics.html"
  - "https://www.typescriptlang.org/docs/handbook/2/functions.html"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html"
  - "https://devblogs.microsoft.com/typescript/announcing-typescript-5-0/"
  - "https://devblogs.microsoft.com/typescript/announcing-typescript-5-4/"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "What are generics in TypeScript for?" or "Explain `<T>`". The follow-ups go to `extends`, to `keyof`, to a component or hook of your own, and to the moment when you would not use one.

# Short Answer

A generic function, type or component has a **type parameter**: a placeholder for a type, often called `T`. It usually connects two or more places: the type that goes in decides the type that comes out. Pass a list of campsites and you get a campsite. Pass a list of strings and you get a string.

Without it, you write the function once for each type, or you lose the type with `any` or `unknown`.

**When do you need one?** When two or more places must agree on a type. Look at the function's signature, which is everything before its body. A type parameter that stands there in only one place connects nothing, and you can usually leave it out.

# Deeper Explanation

## From any to a type parameter

Here is a function that finds the item with the highest number in a list. You pass the list, and a small function that reads the number from an item. This version uses `any`:

```typescript
type Campsite = { id: string; name: string; spots: number; price: number };

const campsites: Campsite[] = [
  { id: 'c1', name: 'Pine Field', spots: 9, price: 24 },
  { id: 'c2', name: 'Birch Lake', spots: 12, price: 18 },
  { id: 'c3', name: 'Stone Hill', spots: 0, price: 31 },
];

function highest(list: any[], read: (item: any) => number): any {
  let best: any;
  for (const item of list) {
    if (best === undefined || read(item) > read(best)) best = item;
  }
  return best;
}

const site = highest(campsites, (item) => item.free);
console.log(site.name); // Pine Field
console.log(site.title); // undefined
```

It compiles, and it is wrong twice. The field is called `spots`, not `free`, so the function compares `undefined` with `undefined` and keeps the first campsite. Birch Lake has more free spots. And a campsite has no `title`. With `any`, the compiler checks none of this.

With `unknown` in place of each `any`, the compiler checks again, but now it knows nothing about an item. Even the right field is an error:

```typescript
highest(campsites, (item) => item.spots);
// error: 'item' is of type 'unknown'.
```

The missing fact is this: the list, the item in `read` and the result belong to the same type. A type parameter says exactly that. You declare it in angle brackets after the name, and put it where `any` stood:

```typescript
function highest<T>(list: T[], read: (item: T) => number): T | undefined {
  let best: T | undefined;
  for (const item of list) {
    if (best === undefined || read(item) > read(best)) best = item;
  }
  return best;
}

const site = highest(campsites, (item) => item.spots);
console.log(site?.name); // Birch Lake

const word = highest(['tent', 'caravan'], (text) => text.length);
console.log(word); // caravan

highest(campsites, (item) => item.free);
// error: Property 'free' does not exist on type 'Campsite'.
site?.title;
// error: Property 'title' does not exist on type 'Campsite'.
```

Nobody wrote `Campsite` in the first call. The compiler saw a `Campsite[]` where the signature says `T[]`, so `T` is `Campsite` for this call. Then `item` is a `Campsite`, and the result is `Campsite | undefined`. In the second call, `T` is `string`. `T` stands in three places here: the list, the callback and the result. The part `| undefined` is there because the list can be empty.

All errors on this page come from TypeScript 5.9.3 in strict mode, and some long ones are shortened. Versions 6.0.3 and 7.1.2 find the same mistakes.

## Constraints: extends says what T must have

In `highest`, `T` can be any type, so the body may not read a field of it. Try `item.spots` on a plain `T`, and you get `Property 'spots' does not exist on type 'T'.` A **constraint** allows it:

```typescript
function mostSpots<T extends { spots: number }>(list: T[]): T | undefined {
  return highest(list, (item) => item.spots);
}

mostSpots(campsites)?.name; // Birch Lake

mostSpots(['tent']);
// error: Type 'string' is not assignable to type '{ spots: number; }'.
```

`T extends { spots: number }` means: any type that has at least a number called `spots`. The caller still gets the whole campsite back. With the plain type `{ spots: number }` as parameter and result, the call works too, but the result has lost the rest: `Property 'name' does not exist on type '{ spots: number; }'.`

## extends keyof: only field names that fit

`keyof T` means: one of the field names of `T`. For a campsite, that is `'id' | 'name' | 'spots' | 'price'`. A second type parameter remembers which one:

```typescript
function valuesOf<T, K extends keyof T>(list: T[], key: K): T[K][] {
  return list.map((item) => item[key]);
}

const names = valuesOf(campsites, 'name'); // string[]
const prices = valuesOf(campsites, 'price'); // number[]

valuesOf(campsites, 'prise');
// error: Argument of type '"prise"' is not assignable to parameter of type 'keyof Campsite'.
```

`T[K]` is the type of the field `K`, so the name that you pass decides the result. With `key: keyof T` and no `K`, both calls would give `(string | number)[]`. While you type the name, the editor offers all four.

Now `highest` with a field name. Here the field must also hold a number:

```typescript
function highestBy<T extends Record<K, number>, K extends keyof T>(
  list: T[],
  key: K,
): T | undefined {
  return highest(list, (item) => item[key]);
}

highestBy(campsites, 'price')?.name; // Stone Hill

highestBy(campsites, 'name');
// error: Argument of type 'Campsite[]' is not assignable to parameter of type 'Record<"name", number>[]'.
//   Type 'Campsite' is not assignable to type 'Record<"name", number>'.
//     Types of property 'name' are incompatible.
//       Type 'string' is not assignable to type 'number'.
```

`Record<K, number>` is an object whose field `K` holds a number. Without this rule, the body does not compile: `Type 'T[K]' is not assignable to type 'number'.` `T` and `K` may refer to each other. A constraint counts as a place too, so `K` stands in two places: in `key: K` and in the constraint of `T`.

Read a long message from both ends. The first line refuses the list. The last two lines say why: the field `name` holds a string, not a number.

## A default for a type parameter

A type can have parameters too. An API that sends campsites page by page says where the next page starts. For most lists that is a string, for the reviews it is a number:

```typescript
type Page<T, Cursor = string> = { items: T[]; next: Cursor | null };

type CampsitePage = Page<Campsite>; // next: string | null
type ReviewPage = Page<{ stars: number }, number>; // next: number | null
```

`Cursor = string` is a default: if you leave it out, you get `string`. Parameters with a default come last.

## When do you need a generic?

*Ask what depends on the type that the caller passes.*

| Your function or component | Use |
|---|---|
| Gives back what came in, or hands it to a callback | A type parameter |
| Has two parameters that must fit together, such as an object and one of its field names | A type parameter |
| Only reads something, for example adds up the free spots | A plain type, such as `{ spots: number }[]` |
| Accepts two or three known types and treats each in its own way | A union, such as `string \| Date` |
| Gets data from outside, such as an answer from a server | `unknown`, and a check |

To write one, start with real types, for example `Campsite`. If the same type stands in two places, replace it with `T`. Add `extends` only when the body needs a field.

Counting places is a test for functions. A type such as `Page<T>` may use `T` once: you write `Page<Campsite>`, and the compiler checks each value against it.

# Example

## A generic React component and a generic hook

A table does not care what its rows are. But the functions that fill the cells do, so rows and columns must agree on one type:

```tsx
import { useState, type ReactNode } from 'react';

type Column<T> = { title: string; show: (row: T) => ReactNode };
type TableProps<T> = { rows: T[]; columns: Column<T>[] };

function Table<T extends { id: string | number }>({ rows, columns }: TableProps<T>) {
  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.title} scope="col">{column.title}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            {columns.map((column) => (
              <td key={column.title}>{column.show(row)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CampsiteTable() {
  return (
    <Table
      rows={campsites}
      columns={[
        { title: 'Campsite', show: (site) => <strong>{site.name}</strong> },
        { title: 'Free spots', show: (site) => site.spots },
      ]}
    />
  );
}
```

`rows` is a `Campsite[]`, so `site` is a `Campsite` in every column. With `site.prise` in a column, you get `Property 'prise' does not exist on type 'Campsite'. Did you mean 'price'?` The constraint is there for `key={row.id}`: a key is a string or a number. `TableProps<T>` uses `T` twice, for the rows and for the columns. That is the connection. To try it yourself, build [a sortable table](/react/coding/react-sortable-api-table) with such a list of columns.

**The comma in `<T,>`.** In a `.tsx` file, an arrow function that starts with `<T>` looks like a JSX tag. The compiler says `JSX element 'T' has no corresponding closing tag.` Write `<T,>(list: T[]) => …`, or give `T` a constraint. A normal `function` needs no comma, and neither does an arrow function in a `.ts` file.

**A hook** works the same way. This one remembers which item the user has chosen:

```tsx
function useChoice<T extends { id: string | number }>(items: T[]) {
  const [id, setId] = useState<string | number | null>(null);
  const chosen = items.find((item) => item.id === id);
  const choose = (item: T | null) => setId(item?.id ?? null);
  return [chosen, choose] as const;
}

function CampsitePicker() {
  const [site, chooseSite] = useChoice(campsites);
  return (
    <>
      {campsites.map((item) => (
        <button key={item.id} onClick={() => chooseSite(item)}>{item.name}</button>
      ))}
      <p>{site ? `${site.spots} spots free` : 'Choose a campsite'}</p>
    </>
  );
}
```

The result counts as a place too, although the compiler works it out here. `site` is a `Campsite | undefined`, and `chooseSite` takes only a `Campsite` or `null`. `chooseSite('Pine Field')` is an error.

`as const` keeps the order: first the chosen item, then the function. Without it, TypeScript sees a list, and each entry may be a campsite or a function. Then the call of `chooseSite` is an error: `This expression is not callable.`

*Every day you use generics that others wrote. Here you fill in the type.*

| You write | What the type says | If you leave it out |
|---|---|---|
| `Array<Campsite>`, the same as `Campsite[]` | What is in the list | An error. The type `Array` needs it |
| `Promise<Campsite[]>` | What `await` gives you. It does not say what can go wrong | The same error |
| `useState<Campsite \| null>(null)` | What the state can hold | The state can only ever be `null` |
| `useState<Campsite[]>([])` | The same, for a list | A `never[]`. `never` is a type without any value, so no campsite fits in |
| `new Map<string, Campsite>()` | The keys and the values | `Map<any, any>`, and the checks are off |

## Who fills in T?

**Usually the compiler.** It reads `T` from the arguments, and from the type that the result must have. That is called inference. Write the type yourself when neither shows it, as with `useState(null)` or an empty list.

**All or nothing.** `highestBy<Campsite>(campsites, 'price')` is an error: `Expected 2 type arguments, but got 1.` Once you write one, the compiler no longer looks for the others. It only fills in defaults. So leave them all out, or write each one that has no default.

**`const T` keeps exact values.** For a text in an object, such as `'spots'`, the compiler normally remembers only `string`. Since TypeScript 5.0, the author of a function can ask for the exact text:

```typescript
function defineMenu<const T>(entries: T[]): T[] {
  return entries;
}

const menu = defineMenu([
  { field: 'spots', title: 'Free spots' },
  { field: 'price', title: 'Price' },
]);
for (const entry of menu) {
  console.log(entry.title, highestBy(campsites, entry.field)?.name);
}
// Free spots Birch Lake
// Price Stone Hill
```

With `const`, `entry.field` is `'spots' | 'price'`, and the fields are read-only. Without it, `field` is a `string`, and `highestBy` refuses the call. It helps only with objects that you write in the call itself, not with ones that you made before.

**`NoInfer` stops one argument from deciding `T`.** This function has a fallback for an empty list:

```typescript
function highestOr<T>(list: T[], read: (item: T) => number, fallback: T): T {
  return highest(list, read) ?? fallback;
}

const nothing = { name: 'Nothing free' };
highestOr(campsites, (item) => item.spots, nothing);
// error: Property 'spots' does not exist on type '{ name: string; }'.
```

The mistake is the fallback, which has only a name. But the compiler looked for one type that fits the list and the fallback, found `{ name: string }`, and complains about the correct `item.spots`. With a callback that reads only `item.name`, you get no error at all, and the type of the result has lost `spots`.

Since TypeScript 5.4, you can write `fallback: NoInfer<T>`. Now only the list decides, and the error stands at the fallback: `Argument of type '{ name: string; }' is not assignable to parameter of type 'Campsite'.`

## A cast that looks like a generic

Many projects have a function like this one:

```typescript
async function load<T>(url: string): Promise<T> {
  const response = await fetch(url);
  return (await response.json()) as T;
}

const sites = await load<Campsite[]>('/api/campsites');
console.log(highest(sites, (item) => item.spots)?.name);
```

`T` stands in one place of the signature, so it connects nothing. `as T` is a cast: a claim that nobody checks. `const sites: Campsite[] = await load('/api/campsites')` is the same claim without angle brackets. In a test, the server sent the spots as the texts `"9"`, `"12"` and `"0"`. The code printed `Pine Field`, because `'9' > '12'` is true for texts. There was no error.

Give `T` a second place, a check: `load<T>(url: string, isValid: (data: unknown) => data is T): Promise<T>`. `data is T` means: if this function returns true, treat the data as a `T`. The compiler trusts it, so the function must really look at `spots`. For a full check, see [Interface or type](/javascript/trivia/js-typescript-interface-vs-type).

# Common Pitfall

- **Using `T` as a value.** `new T()` and `typeof item === T` do not compile: `'T' only refers to a type, but is being used as a value here.` Types are gone when the code runs. Pass something that exists then: a class, a function that makes the value, or a check.
- **Giving back the constraint instead of `T`.** A function `bookOne<T extends { spots: number }>(item: T): T` may not return `{ spots: item.spots - 1 }`. The message is famous: `'{ spots: number; }' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint '{ spots: number; }'.` It means that the caller's type may have more fields, such as a name. For plain data, return `{ ...item, spots: item.spots - 1 }`.
- **A union that you did not want.** Take `highestOr` without `NoInfer` and pass `null` as the fallback. Then `T` becomes `Campsite | null`, and the callback gets the error `'item' is possibly 'null'.` If you want to allow `null`, say so: `fallback: NoInfer<T> | null`, with the result `T | null`.
- **A type parameter that does nothing.** `total<T extends { spots: number }>(list: T[]): number` uses `T` once. `total(list: { spots: number }[]): number` takes `campsites` too and is easier to read.
- **Refusing a `readonly` list.** `highest` only reads its list, but it does not accept a `readonly Campsite[]`. In shared code, write `list: readonly T[]`, which takes both kinds.
- **Losing `T` in `memo`.** React's `memo` can skip a render when the props are the same. After `const FastTable = memo(Table)`, a column gets only the `id`, and `site.spots` is an error. `memo(Table) as typeof Table` brings `T` back. This cast is fine: `FastTable` takes the same props.

# Follow-Up

**"Generic or union?"** A union is a fixed list of types, and the function usually looks at which one it got. A generic function usually does not look. It passes the value on, with its type.

**"Read this aloud: `<T extends Record<K, number>, K extends keyof T>`."** "`K` is one of the field names of `T`, and that field holds a number."

**"Do TypeScript generics make the code slower?"** No. The compiler removes them, and one function runs for all types.

**"What are the type parameters of `map`?"** In short, `map` of a `T[]` is `map<U>(callback: (item: T) => U): U[]`. `T` comes from the list, and `U` is what your callback gives back.

**"Can a class be generic?"** Yes, for example `class Cache<T>`. You choose `T` with `new Cache<Campsite>()`, and it stays the same for this object.

**"Where did you write one yourself?"** Name one function, hook or component. Say which two places had to agree, and which mistake the compiler has found since then.

# Takeaway

A type parameter connects places: what goes in, what the callback gets, what comes out. Say with `extends` what the body needs, and let the compiler find the type.

# Incident Card

**The Picker That Forgets.** Three pages share a component Picker. Its props are items: { id: string }[] and onPick: (item: { id: string }) => void. The page for cabins passes its list of cabins and writes onPick={(item) => setTitle(item.name)}. The compiler says: Property 'name' does not exist on type '{ id: string; }'. Every cabin has a name. What do you change?

- Nothing in Picker. Each page knows which list it passed in. So the page for cabins writes (item as Cabin).name in its callback, and the other pages do the same.
- The shared type in Picker. Add name and every other field that one of the pages needs, as optional fields, so that each page finds its own in the callback.
- The signature of Picker. Give it a parameter T extends { id: string }, and use T[] for items and (item: T) => void for onPick. (correct)

Not quite. A cast is a claim: if a page passes another list one day, the compiler stays silent. Optional fields make every page check for undefined, also where the field is always there. The items in the list and the item in the callback must have the same type, and that is what a type parameter connects. Reread From any to a type parameter.
