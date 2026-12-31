---
title: "What does TypeScript add to JavaScript, and when do you use an interface or a type?"
slug: "js-typescript-interface-vs-type"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who write TypeScript every day and still hesitate when asked what it gives them, or why they wrote an interface and not a type"
intent: "Say what the TypeScript compiler checks and when, show how to test data that arrives while the page runs, and choose between an interface and a type for a reason."
target_words: 1000
primary_keyword: "typescript interface vs type"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-25 into cdn/questions/javascript/trivia.json as a free trivia page. tech stays javascript, because the question compares the two languages and the site has no separate TypeScript list."
  - "The three code blocks and every row of the second table were compiled with TypeScript 5.9.3 and strict on 2026-12-25: both error texts in the first block, an interface that extends a type, an interface and a class that take a union, a type declared twice, and two clashing fields with extends and with an intersection."
  - "The label that says NaN EUR and the total of 12503.00 in the incident card were run in Node.js 22.23 on 2026-12-25, and so was a file with an enum, which Node.js refuses when it only strips the types."
  - "TypeScript 7 was not tried. Check the two error texts with it before the next update."
  - "The only internal link points to a free page: js-static-vs-dynamic-typing."
search_intent: "A frontend candidate wants to say what TypeScript gives over JavaScript and when an interface or a type is the better choice."
reader_promise: "You can say what TypeScript checks and when, show how to test data from an API, and choose between an interface and a type for props, a state, a library and a derived type."
unique_angle: "One payment goes through all of it: two slips the compiler finds, one reply it cannot check, and the shapes that ask for an interface or a type."
what_this_adds_beyond_basics: "The line between a type and a check: response.json() gives any, so a typed reply is a promise that nobody tests, and the page shows the guard that does. The choice between an interface and a type then follows from four situations instead of a list of features."
competitor_query: "typescript interface vs type"
competitor_review_file: "content-reviews/trivia/javascript/js-typescript-interface-vs-type.json"
competitor_takeaways:
  - "The TypeScript handbook compares extending and adding fields side by side, shows the compiler's error next to almost every rule, and gives a rule of thumb: an interface until you need something that only a type can do."
  - "GreatFrontEnd's guide for freshers covers inference, tuples, enums and any against unknown, and says plainly that a type is not a check at run time."
  - "Total TypeScript argues for type as the default, and explains merging and index signatures with real error messages."
competitor_gaps:
  - "The handbook section stays with abstract shapes and never says that data from an API still needs a check."
  - "GreatFrontEnd's guide has no code block, and leaves the full comparison of interface and type to a later level."
  - "Total TypeScript does not say what TypeScript adds to JavaScript, or that the types are gone when the code runs."
sources:
  - "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html"
  - "https://www.typescriptlang.org/docs/handbook/2/objects.html"
  - "https://www.typescriptlang.org/docs/handbook/2/narrowing.html"
  - "https://www.typescriptlang.org/docs/handbook/declaration-merging.html"
  - "https://www.typescriptlang.org/tsconfig/"
  - "https://nodejs.org/api/typescript.html"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Response/json"
last_fact_checked_at: "2026-12-25"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "What does TypeScript give you over JavaScript?" or "When do you use an interface, and when a type?", often one right after the other. The follow-ups ask what the types cannot do.

# Short Answer

TypeScript is JavaScript plus types. You write down which data a function takes and gives back, and a compiler checks every use of it before the code runs. Then the types are removed, and the browser runs ordinary JavaScript. So TypeScript finds mistakes in your own code early, but it does not check the data that arrives while the page runs.

**Interface or type?** For an object, such as the props of a component, both work, so follow the codebase. Use a `type` for a union, or for a type made from another one. Use an `interface` when one object extends another, or when the users of your library should be able to add fields.

# Deeper Explanation

## What the compiler finds

One example, a payment, with two ordinary slips:

```typescript
type Payment = {
  id: string;
  amountInCents: number;
  status: 'pending' | 'settled' | 'refunded';
};

function label(payment: Payment): string {
  if (payment.status === 'paid') return 'Done';
  // error: This comparison appears to be unintentional because the types
  // '"pending" | "settled" | "refunded"' and '"paid"' have no overlap.

  return `${payment.amount / 100} EUR`;
  // error: Property 'amount' does not exist on type 'Payment'.
}
```

JavaScript runs both lines without a word. The comparison is false each time, and the label says `NaN EUR`. With TypeScript, the editor marks both while you type. The types help in quieter ways too: the editor completes the names of fields, and after you rename one, it lists the places that still use the old name.

You do not get faster code, and you do not get proof that the logic is right. A function that adds where it should subtract has correct types.

*The same project with and without types.*

| Question | JavaScript | TypeScript |
|---|---|---|
| When do you notice a wrong field name? | When that line runs, or when a user reports it | While you type, and again in the build |
| What does this function expect? | Read its body, its comments or its tests | Read its first line |
| May a variable change from a number to a string? | Yes | No, unless its type allows both |
| What does the browser run? | Your code | Your code without the types |
| What does it cost? | Nothing to set up | A build or check step, types to write and errors to read |

Two pages go further: [TypeScript and JavaScript compared](/javascript/trivia/js-typescript-vs-javascript), and how JavaScript itself treats types while it runs, [static or dynamic typing](/javascript/trivia/js-static-vs-dynamic-typing).

## The types are gone when the code runs

`response.json()` gives you the type `any`, so `const payment: Payment = await response.json()` compiles, whatever the server sends. That line is a promise from you, not a check. Where data enters the app, take it as `unknown` and test it:

```typescript
function isPayment(value: unknown): value is Payment {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.amountInCents === 'number' &&
    (p.status === 'pending' || p.status === 'settled' || p.status === 'refunded')
  );
}

async function loadPayment(id: string): Promise<Payment> {
  const response = await fetch(`/api/payments/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error(`Payment ${id}: status ${response.status}`);

  const data: unknown = await response.json();
  if (!isPayment(data)) throw new Error(`Payment ${id} has an unexpected shape`);
  return data; // checked, so the type is true
}
```

The compiler believes a guard such as `isPayment`, so give it a test of its own. In a larger app, a schema library does this work: you describe the shape once and get both the check and the type.

A few features do produce JavaScript, for example an `enum` or a constructor parameter written as `private client: Client`. The option `erasableSyntaxOnly` forbids them. That suits tools that only strip the types and check nothing, which is how Node.js runs a `.ts` file.

## Interface or type: what each can do

For a plain object the two are very close. These are the differences that matter:

*Interface and type side by side.*

| What you want | `interface` | `type` |
|---|---|---|
| Describe an object | Yes | Yes |
| Build on another object | `extends`. If two fields clash, you get an error on that line | `&`. If two fields clash, the field can become `never`, and the error comes later, where you use it |
| Let a class implement it | Yes | Yes, unless it is a union |
| Name a union, a tuple or a primitive | No | Yes, for example `type Status = 'pending' \| 'settled'` |
| Make a new type from another | Only by extending the result | Yes, for example `Partial<Payment>` |
| Declare it twice | Yes, the fields are merged | No, that is an error |

# Example

## Example: props, a state with three shapes and a type made from another

```typescript
interface ButtonProps {
  label: string;
  onPress: () => void;
}

interface IconButtonProps extends ButtonProps {
  icon: string;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; payment: Payment };

type PaymentPatch = Partial<Pick<Payment, 'status'>>;

function text(state: LoadState): string {
  switch (state.status) {
    case 'loading':
      return 'Loading';
    case 'failed':
      return state.message; // exists only in this case
    case 'ready':
      return state.payment.status;
  }
}
```

## Which one to pick

- **Props of a component:** either. You need a `type` once the props are a union, for example a button that has either a link or an action.
- **A state with several shapes:** a `type`, like `LoadState`. The field `message` can be read only after you have checked the status.
- **Options of a library:** an `interface`, because its users can declare it again and add fields.
- **A type made from another:** a `type`, like `PaymentPatch`.

If the project has no rule, the TypeScript handbook offers one: take an `interface` until you need something that only a `type` can do. Some teams do it the other way round, because two interfaces with the same name merge without a warning. In an interview, say which rule you follow and why.

# Common Pitfall

- Writing `as Payment` on data from an API. It silences the compiler and checks nothing.
- Using `any` to get past an error. It switches the checks off for everything that value touches.
- Writing types the compiler can work out. `const count = 0` needs none; the parameters of a function do.
- Making every field optional. Two clear shapes in a union say more than one shape full of question marks.

# Follow-Up

**"What is the difference between `any` and `unknown`?"** Both accept every value. With `any` you may then do anything with it. With `unknown` you have to check what it is before you use it.

**"Can an interface extend a type?"** Yes, if the type describes an object. It cannot extend a union.

**"What does `strict` change?"** It switches on a group of checks. The one you notice first is `strictNullChecks`: if a value may be `null` or `undefined`, you have to check it before you use it.

# Takeaway

TypeScript checks your code before it runs and is gone afterwards. Let it guard what your own functions agree on, test what comes from outside, and choose by need: an `interface` to extend or merge, a `type` for unions and types made from others.

# Incident Card

**Typed, but Still Broken.** A payments page is written in TypeScript with strict on, and each payment has amountInCents: number. One day the page shows a total of 12503.00 for two payments of 12.50 and 3.00. The build has no errors, and neither has the console. The API has started to send the amounts as text. What is the right fix?

- A stricter compiler setting is missing. With it, the browser refuses the text, because the field is declared as a number.
- The payment was described with a type. An interface stays in the code, so it keeps the field a number while the page runs.
- The type was a promise, not a check. Take the reply as unknown, test its fields where it enters the app, and show an error if they do not fit. (correct)

Not quite. Nothing checks types in the browser, whatever the settings, and neither a type nor an interface is left there. The amounts were text, so 0 + "1250" + "300" joined them instead of adding. Reread The types are gone when the code runs.
