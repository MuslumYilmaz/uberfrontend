---
title: "What are the SOLID principles, and which ones does your frontend code follow?"
slug: "js-solid-principles"
family: "trivia"
tech: "javascript"
audience: "Frontend and full-stack candidates who can recite the five letters and get stuck when they have to show one in code or judge their own project"
intent: "Say each of the five principles in one sentence, show the Liskov principle in TypeScript with a call that breaks and its repair, and answer honestly which ones your own code follows."
target_words: 2000
primary_keyword: "SOLID principles in React"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-25 into cdn/questions/javascript/trivia.json as a free trivia page. tech stays javascript, because the examples are TypeScript and React and the principles belong to neither."
  - "Every code block was taken from this draft and compiled with strict on TypeScript 5.9.3, 6.0.3 and 7.1.2 on 2026-12-25. Every printed result was run in Node 22 and is as the comments say."
  - "Both versions of the button were run in Chromium 159 with React 19.3.1: the copied text of each format, a draft without items, a copy function that stores the text, one that rejects, a page without https, and the format that breaks, which leaves an empty page."
  - "Statements outside the code blocks were compiled or run as well: the start value of 0, the check in preview as the other repair, a square with setSide, shapes without setters, a subclass method with a narrower parameter, the SubmitButton that ignores disabled, writeText passed without its this, and a required onChange that is never called."
  - "The sites blog.cleancoder.com, typescriptlang.org, developer.mozilla.org and react.dev could not be opened from where this was written. Their texts, and those of legacy.reactjs.org, cs3110.github.io and the DevEnigma site, were read in the GitHub repositories the sites are built from. The live pages were not looked at."
  - "Origin of the names: Martin's posts of 2014 name Bertrand Meyer and the year 1988 for open/closed, the Cornell textbook names Barbara Liskov for the L, and the README of clean-code-php names Michael Feathers for the word SOLID and calls the five principles of object-oriented design. The year of the word is not on the page, because no source that could be opened gives it."
  - "Internal links point to free pages only: react-error-boundaries-what-they-solve, react-render-props-vs-hocs, js-typescript-interface-vs-type, js-design-patterns, angular-dependency-injection and js-separation-of-concerns-single-file-components."
search_intent: "A frontend candidate wants to explain the SOLID principles on React and TypeScript code, show one of them in code, and say which ones their own project follows."
reader_promise: "You can say each letter in one sentence, show the L with a call that breaks and repair it, and tell an interviewer in a minute which principle your code follows and which it breaks."
unique_angle: "One copy button gets five requests for a change, one for each letter. The L is a format that TypeScript accepts and that breaks on an empty list, and the last question is answered with a pattern that readers fill in for their own project."
what_this_adds_beyond_basics: "What the strict type checker does not see in a broken subtype, a repair that is only half a repair and two that are sound, each letter with and without classes, a sign for each letter that it has gone too far, and an honest answer to the follow-up about the reader's own code."
competitor_query: "SOLID principles in React"
competitor_review_file: "content-reviews/trivia/javascript/js-solid-principles.json"
competitor_takeaways:
  - "Robert C. Martin's own post of 2020 puts each letter into one sentence that can be quoted, and corrects the belief that the L is about inheritance."
  - "clean-code-typescript shows a bad and a good version in TypeScript for every letter, so a reader can compare the two at a glance."
  - "The DevEnigma notes do the same on React components, and pass an API into a hook for the D."
competitor_gaps:
  - "The post has no code and no frontend case."
  - "clean-code-typescript uses five unrelated classes, and says nothing about code without classes or about overdoing a principle."
  - "The DevEnigma page shows the L with an animal that cannot speak, without a caller that breaks and without a word on what TypeScript sees."
sources:
  - "https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html"
  - "https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html"
  - "https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html"
  - "https://blog.cleancoder.com/uncle-bob/2016/01/04/ALittleArchitecture.html"
  - "https://cs3110.github.io/textbook/chapters/modules/modules.html"
  - "https://github.com/piotrplenik/clean-code-php"
  - "https://www.typescriptlang.org/tsconfig/#strictFunctionTypes"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-6.html"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Reduce_of_empty_array_with_no_initial_value"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText"
  - "https://react.dev/learn/passing-props-to-a-component"
  - "https://react.dev/reference/react/Component"
  - "https://legacy.reactjs.org/docs/composition-vs-inheritance.html"
  - "https://github.com/97-things/97-things-every-programmer-should-know"
last_fact_checked_at: "2026-12-25"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

Interviewers ask for the five letters, then pick one and want to see it in code. The harder question comes last: which of them does your own code follow, and which does it break? Some also ask for a principle outside SOLID.

# Short Answer

SOLID names five principles for code that has to change:

- **S, single responsibility:** one reason to change. Code that changes for different reasons belongs in different places.
- **O, open/closed:** open for extension, closed for modification. A new case means new code, not an edit in code that already works.
- **L, Liskov substitution:** a subtype can stand in for its base type. Code written for the base type keeps working.
- **I, interface segregation:** no code should be forced to depend on things it does not use. Ask only for what you need.
- **D, dependency inversion:** depend on an abstraction (a type), not on a detail (the browser or the server). Your component says which type it needs, and the code for the browser or the server has to fit.

In React you apply them with props, `children`, custom hooks and functions you pass in, rarely with classes. Hardly any project follows all five everywhere. So name one you follow and one you break, and say why.

# Deeper Explanation

## One button, five requests

The principles are about change, so here is a small component and five requests to change it. It copies the shopping list of a recipe:

```tsx
import { useState } from 'react';

type Item = { name: string; grams: number };
type Recipe = { title: string; author: string; items: Item[]; steps: string[] };

function CopyList({ recipe }: { recipe: Recipe }) {
  const [status, setStatus] = useState('');

  async function handleCopy() {
    const text = recipe.items.map((item) => `${item.name}, ${item.grams} g`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copied');
    } catch {
      setStatus('Could not copy');
    }
  }

  return (
    <>
      <button type="button" onClick={handleCopy}>Copy list</button>
      <p role="status">{status}</p>
    </>
  );
}
```

For one button on one page, this is enough. Then come the requests.

## S and O: new wording, more formats

**S.** A line should say "500 g Flour", not "Flour, 500 g". The recipe editors ask for that. Changes to the button come from the designers. Two groups, two reasons to change, so the wording gets a place of its own:

```typescript
const toLine = (item: Item) => `${item.grams} g ${item.name}`;
const toPlainText = (items: Item[]) => items.map(toLine).join('\n');
```

**O.** The list should also be copied as a checklist, with a preview above each button. An `if` in the component would do, and the next format would bring the next `if`. Instead, every format becomes an object of the same type:

```typescript
// Every list works, and an empty list gives an empty text.
type ListFormat = {
  label: string;
  toText: (items: Item[]) => string;
};

const plain: ListFormat = { label: 'text', toText: toPlainText };

const checklist: ListFormat = {
  label: 'checklist',
  toText: (items) => items.map((item) => `- [ ] ${toLine(item)}`).join('\n'),
};
```

The finished component, further below, gets a list of these objects and draws a button for each. A new text format is then one more object and one more entry in the list, and the component stays as it is. A PDF is not a text, so it would still change `ListFormat`.

# Example

## L: a format that compiles and breaks the page

The third request is a format with the total weight, so one more `ListFormat`. The preview does not know which format it gets. A draft of a recipe can still have an empty list. Then the preview counts on the promise in the comment above `ListFormat`: an empty list gives an empty text.

```typescript
function preview(format: ListFormat, items: Item[]): string {
  return format.toText(items) || 'No items yet';
}

const withTotal: ListFormat = {
  label: 'text with total',
  toText: (items) => {
    const total = items.map((item) => item.grams).reduce((a, b) => a + b);
    return `${toPlainText(items)}\nTotal: ${total} g`;
  },
};

preview(plain, []);
// 'No items yet'

preview(withTotal, []);
// TypeError: Reduce of empty array with no initial value
```

The rule behind the L: **a subtype must not ask for more than its base type, and it must not promise less.** In textbook words: no stronger preconditions (what the caller has to bring), no weaker postconditions (what the caller gets), and invariants (what is always true) stay true.

`withTotal` asks for more, a list with at least one item. There is no `extends` here, but `: ListFormat` says the same as `extends` does: this object can be used wherever a `ListFormat` is expected, so also with an empty list.

The component (its full code comes below) calls `preview` while it renders. Without an [error boundary](/react/trivia/react-error-boundaries-what-they-solve), a component that catches such errors, React then removes everything it has rendered.

TypeScript reports nothing, even with `strict`. It compares types, and they fit. It does not read the comment. Had the format asked for `[Item, ...Item[]]`, a list with at least one item, TypeScript would have refused it.

The quick repair is a start value of `0`. It stops the crash, but now the format promises less: an empty list gives `'\nTotal: 0 g'`, so "No items yet" never appears. This repair keeps the whole promise:

```typescript
const withTotal: ListFormat = {
  label: 'text with total',
  toText: (items) => {
    if (items.length === 0) return '';
    const total = items.reduce((sum, item) => sum + item.grams, 0);
    return `${toPlainText(items)}\nTotal: ${total} g`;
  },
};

// One list for every page and for the test
const recipeFormats: ListFormat[] = [plain, checklist, withTotal];

preview(withTotal, []);
// 'No items yet'

preview(withTotal, [{ name: 'Flour', grams: 500 }]);
// '500 g Flour\nTotal: 500 g'
```

Then write the promise down as a test that goes through `recipeFormats`: `expect(format.toText([])).toBe('')`.

Or change the promise for all formats: the comment says that a format only gets a list with at least one item, and `preview` checks for an empty one itself.

## I and D: the pantry and the phone app

**I.** The buttons should also appear on the pantry page. The pantry has items but no recipe, so it would have to invent a title, an author and steps. The component only reads `items`, so it asks for `items`.

**D.** The recipes also come as a phone app, which shows the same page in a web view, a browser window inside the app. There, copying goes through a function of the phone, not through `navigator.clipboard`. So the component says what it needs, a function that copies a text, and the page around it passes in one that fits:

```tsx
type CopyListProps = {
  // I: only what the component reads
  items: Item[];
  // O: a new format is a new object
  formats: ListFormat[];
  // D: copies the text, and rejects if that fails
  copy: (text: string) => Promise<void>;
};

function CopyList({ items, formats, copy }: CopyListProps) {
  const [status, setStatus] = useState('');

  async function handleCopy(format: ListFormat) {
    try {
      await copy(format.toText(items));
      setStatus(`Copied as ${format.label}`);
    } catch {
      setStatus('Could not copy');
    }
  }

  return (
    <>
      {formats.map((format) => (
        <div key={format.label}>
          <pre>{preview(format, items)}</pre>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => handleCopy(format)}
          >
            Copy as {format.label}
          </button>
        </div>
      ))}
      <p role="status">{status}</p>
    </>
  );
}

// The page on the web. In the phone app, copy calls the function of the phone.
function RecipePage({ recipe }: { recipe: Recipe }) {
  return (
    <CopyList
      items={recipe.items}
      formats={recipeFormats}
      copy={async (text) => navigator.clipboard.writeText(text)}
    />
  );
}
```

The web version and the phone version each choose `copy` once, where the app starts. They hand it down as a prop or through a context (a value that every component below can read).

In textbook words: high-level code (the component) does not depend on low-level code (the function in `RecipePage`). Both depend on an abstraction, the type of `copy`.

Do not shorten it to `copy={navigator.clipboard.writeText}`. That compiles, but the call fails: the method has lost its `this`, the clipboard it belongs to.

## The same letters with classes

The five come from object-oriented design. So the SOLID principles in React are a translation, with props, functions and objects in place of classes:

*The five letters in React and with classes.*

| Letter | In React | With classes |
|---|---|---|
| S | A custom hook runs the kitchen timer, and the page only shows it | The class that calculates an invoice does not also print it |
| O | `children`: a `Dialog` shows whatever you put into it. A [render prop](/react/trivia/react-render-props-vs-hocs): the function `renderItem` says how one item looks | A new class behind the same interface |
| L | A component with the props of `Button` behaves like `Button` | The parent's tests run over every subclass as well |
| I | The props are the [interface](/javascript/trivia/js-typescript-interface-vs-type). Two small contexts instead of a large one | Several small interfaces instead of a large one |
| D | The component sets the type of a function and gets it as a prop, as the argument of a hook or from a context | The class with the business rules sets the interface, the database class implements it |

To show the L with classes, use the square:

```typescript
class Rectangle {
  width = 0;
  height = 0;
  setWidth(value: number) { this.width = value; }
  setHeight(value: number) { this.height = value; }
}

class Square extends Rectangle {
  // All sides of a square are equal, so each setter changes both.
  override setWidth(value: number) { this.width = this.height = value; }
  override setHeight(value: number) { this.width = this.height = value; }
}

function areaOf3By4(shape: Rectangle) {
  shape.setWidth(3);
  shape.setHeight(4);
  return shape.width * shape.height;
}

areaOf3By4(new Rectangle());
// 12

areaOf3By4(new Square());
// 16
```

The function relies on a promise of `Rectangle`: each side changes on its own. A square cannot keep it. So give the square a type of its own, with one `setSide`. Then TypeScript refuses a square as the argument of `areaOf3By4`. Or make both sides `readonly` and drop the setters: if neither shape can change after it is created, a square is a perfectly good rectangle.

TypeScript reports nothing here either: all types fit. For methods it even checks less than for functions: a subclass method may take only numbers where the parent's method takes numbers and strings. The strict setting `strictFunctionTypes` leaves methods out.

## Where each one goes too far

Each principle costs names and files. Signs that it costs more than it saves:

- **S:** files of one line that a single component imports. Keep one file until a second reason to change appears.
- **O:** a list with one format, or options that nobody sets. Write the plain version until the second case is real.
- **L:** expecting every format to behave the same. They may differ in whatever the type does not promise.
- **I:** an `ICopyList` that only repeats the props of one component. One props type next to the component is enough.
- **D:** `Math.round` as a prop, handed through three components. Call directly what has only one version. Pass in what has two, like the clipboard on the web and on the phone, or a clock that a test has to set.

## Which ones does your own code follow?

"All five" is a weak answer, because the next question is "Where?". An honest answer has four parts and fits into a minute:

1. **One you follow:** "We follow [letter] in [place]. When [change] came, we only touched [file]."
2. **One you break:** "We break [letter] in [place]. It costs us [problem]."
3. **Why it is still so:** "I have left it because [reason]. I would change it when [event]."
4. **The other three,** half a sentence each.

For the recipe app:

"We follow open/closed in the copy buttons. When the format with the total came, we added one object and one entry in the list, and left the component alone. We break single responsibility in the recipe page. The backend team changes it for the API, the designers for the timer and support for the comments, and we keep getting merge conflicts in it. I have left it because the page gets a new design in spring. If that is delayed, the timer moves into a hook of its own, because it changes most. For the L, a test runs every format with an empty list, because the new one crashed on it at first. For the I, the buttons take the items and not the whole recipe. For the D, they only ask for a function that copies a text, and the page passes it in."

Tell only what really happened: the next question asks for details. A course project is fine.

No example in mind? These signs point to a broken letter, but they are no proof:

- **S:** a file that changes for unrelated reasons. `git log --follow -- <file>` lists its commits. The message, or the ticket it names, says why each one was made.
- **O:** a new case that needs edits in several `if` or `switch` blocks.
- **L:** a caller with a special case for one object.
- **I:** a test that has to make up fields the component never reads.
- **D:** a test that has to replace an imported file with a fake one.

## Principles besides SOLID

- **Composition over inheritance:** build a component out of smaller ones instead of extending a base component.
- **Keep it simple (KISS):** of two versions that do the job, take the one with fewer parts, and build nothing that nobody has asked for yet (YAGNI, "you aren't gonna need it").
- **Do not repeat yourself (DRY):** keep each rule in one place. Two pieces of code that only look alike may stay apart: they will change for different reasons.

Do not answer with observer or singleton. Those are [design patterns](/javascript/trivia/js-design-patterns), ready-made solutions. A principle helps you choose one.

# Common Pitfall

- Saying that S means "do one thing". It means one reason to change, and a component that does several small things can still have only one reason. If the interviewer says "one thing", do not argue. Add whose changes you mean.
- Checking for one special format in the caller, `if (format === withTotal)`. Then the caller needs an edit for every such format: a broken L breaks the O too.

# Follow-Up

**"Does Liskov need inheritance?"** No. The rule is about types, not about `extends`. A `SubmitButton` that takes the props of `Button` and ignores `disabled` compiles, and breaks every form that relies on it.

**"Is dependency inversion the same as dependency injection?"** No. Injection means that something is passed in. Inversion is about who sets the type. A prop `clipboard: Clipboard` would be injection without inversion: the type comes from the browser, so the phone app would have to imitate the whole browser clipboard. In Angular, the framework does the passing in: [dependency injection](/angular/trivia/angular-dependency-injection).

**"Is single responsibility the same as separation of concerns?"** They are close. Separation of concerns is older and wider: keep different topics apart. Single responsibility asks who wants the change. More on [separation of concerns](/javascript/trivia/js-separation-of-concerns-single-file-components).

**"Where does SOLID come from?"** Robert C. Martin collected the five. Open/closed is older and comes from Bertrand Meyer's book of 1988, and the L goes back to Barbara Liskov. Michael Feathers found the word SOLID later.

# Takeaway

Learn one phrase and one example for each letter. Have one place in your own code ready that follows a principle, and one that breaks it.

# Incident Card

**The One-Line Swap.** A recipe site replaces UnitSelect with a new UnitSearch. Both take the same props type, so the swap is one line, and TypeScript reports nothing with strict on. UnitSelect calls onChange('') when the user clears the field. UnitSearch empties its own text and calls nothing. Now a cleared field still saves the old unit. What is the right fix?

- Every page that uses UnitSearch should look for an empty field before it saves, and remove the unit from the recipe itself.
- The props type is too loose. Once onChange is a required prop, the compiler refuses a component that takes it and never calls it.
- UnitSearch should call onChange('') when the field is cleared, as UnitSelect does, and the test for clearing should run over both components. (correct)

Not quite. The compiler can check that UnitSearch takes onChange, not that it ever calls it. And a check in one page has to be repeated in every page that uses the field. The component that claims the type has to keep its promise. Reread L: a format that compiles and breaks the page.
