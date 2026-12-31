---
title: "event.target vs event.currentTarget: what is the difference?"
slug: "js-event-target-vs-currenttarget"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates, often in their first years, who are asked to compare the two properties or to say what each one holds during a click"
intent: "Say in half a minute what the two properties hold, predict both for every listener on the way of a click, and choose the right one in plain JavaScript and in React."
target_words: 1800
primary_keyword: "event.target vs event.currentTarget"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. js-event-delegation explains the three phases, stopPropagation and when delegation is worth it, react-why-event-delegation why React listens at the root, js-this-keyword how this gets lost, react-portals the events of a portal. This page links them and gives each at most three sentences."
  - "Everything that the page prints was printed by a run on 2026-12-31: Chromium 159.0.8154.112 (headless, driven by Playwright with a real mouse and keyboard), React 19.3.1, TypeScript 5.9.3 with @types/react 19.3.4. React 17.0.2 and 18.3.1 gave the same results in every React test."
  - "Six listeners: the ids and eventPhase were compared with the table line by line. Without the listeners of the icon, the other four lines stay the same."
  - "currentTarget after an await for a finished promise (await null, await Promise.resolve()): still the button after a click with the mouse and after Enter, null after button.click() and after dispatchEvent. With a timer, a fetch or save(), it was null in all cases. In React it was null after await null as well."
  - "The state setter: React 17.0.2, 18.3.1 and 19.3.1, development and production builds, with and without StrictMode, each letter typed on its own. The first letter worked, the second one gave the TypeError and the root was empty. The one exception is a development build of React 19.3.1 with StrictMode, where the first letter failed. With the value read before setPlant, or with event.target.value, both letters worked in all twelve cases."
  - "The console was read through the protocol of the developer tools: the logged event had target icon and currentTarget null when its fields were read later. The window of the tools itself was not opened."
  - "Also run, without output on the page: an SVG icon with a click beside its path (target is the svg), a disabled button (no click arrives), a label around a checkbox (the listener around it runs twice, with the label and with the input), a closed shadow tree (composedPath starts at the component), a dialog element with a click on its backdrop (target is the dialog), and a listener object with handleEvent (this is the object)."
  - "Two readers saw a first version. Their findings are worked in. The senior reader's claims on StrictMode, shadow trees, this after an await, the phases in React and the type of closest were run before the text changed."
  - "Shadow tree: after the event, a listener inside finds the component in target for click and input, and null for change and for a custom event without composed."
  - "Typing: in lib.dom.d.ts of TypeScript 5.9.3 both properties are EventTarget or null. In @types/react 19.3.4 target of a ChangeEvent has the type of the element with the handler. A comment there says that this is kept for old code until React 20."
  - "No other browser was run. Firefox and Safari are not installed on the work machine. The order at the target was changed in Safari 12, in Chrome in 2021 and in Firefox (excerpts of bugzilla.mozilla.org and of the Chromium mailing list), so the page only says older browsers."
  - "Only GeeksforGeeks could be opened. dom.spec.whatwg.org, developer.mozilla.org, react.dev, legacy.reactjs.org, greatfrontend.com, javascript.info, w3schools.com, dev.to and medium.com are blocked. These statements rest on search excerpts: React 17 and the root container, event pooling and persist(), currentTarget outside a listener (MDN), and the nearest common ancestor for a click that starts in one element and ends in another. The page gives the last one only for Chrome, where it was run."
search_intent: "A frontend candidate wants to know what e.target and e.currentTarget hold, which one to use in a click handler, why currentTarget is sometimes null, and why TypeScript knows the type of only one of them in React."
reader_promise: "You can say in half a minute how the two properties differ, predict both for each listener of a click, and avoid the two bugs that they cause: the icon inside the button, and the null after an await."
unique_angle: "One click on an icon in a button goes through six listeners in Chromium 159, and the same card goes through React. Every value on the page comes from a run."
what_this_adds_beyond_basics: "What a short definition leaves out: why the bug with the icon passes a test with the keyboard, why currentTarget survives some awaits and not others, why a state updater in React crashes at the second letter, and why TypeScript types only one of the two."
competitor_query: "event.target vs event.currentTarget difference JavaScript"
competitor_review_file: "content-reviews/trivia/javascript/js-event-target-vs-currenttarget.json"
competitor_takeaways:
  - "MDN defines currentTarget in one sentence, says when it is null, and shows one function that hides either element on a click."
  - "GreatFrontEnd says in its answer on delegation to read target and not currentTarget there, and uses closest because of icons and other inner elements."
  - "GeeksforGeeks has a small page that writes both ids into the document after a click on an inner or an outer box."
competitor_gaps:
  - "The GeeksforGeeks page says that currentTarget stays the same while the event travels and target may change. For one event it is the other way round."
  - "The excerpts of the GreatFrontEnd answers do not mention that currentTarget is null after an await. Its guide on React says that an event can be read later, without this exception."
  - "The excerpts of the MDN page do not say what an icon inside a button does to target, and they show no listener that waits."
sources:
  - "https://dom.spec.whatwg.org/#dispatching-events"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Event/currentTarget"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Event/target"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath"
  - "https://react.dev/reference/react-dom/components/common#react-event-object"
  - "https://legacy.reactjs.org/blog/2020/10/20/react-v17.html"
  - "https://legacy.reactjs.org/docs/legacy-event-pooling.html"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has two forms. Someone asks how `event.target` and `event.currentTarget` differ, or shows nested elements with listeners and asks what each one prints. The follow-ups go to bubbling and capturing, to `null` after an `await`, and to React.

# Short Answer

Picture one click on an icon. The icon is in a button, and the button is in a card. The listeners of all three run.

- **`event.target`** is the icon in each of them, because the event started there.
- **`event.currentTarget`** is the element whose listener runs right now. It is the button in the button's listener and the card in the card's listener.

So use `currentTarget` for the element that has the listener. Use `target` when one listener serves many elements.

# Deeper Explanation

## event.target vs event.currentTarget: where it started, where it is now

The browser first decides which element is the `target`. Then it takes one event object along a fixed path: from the window down to the target and, for most events, back up again. At every element with a listener, it sets `currentTarget` to that element and calls the listener.

*The two properties of one event, for example of a click.*

| Point | `event.target` | `event.currentTarget` |
|---|---|---|
| What it is | The element where the event started | The element whose listener runs now |
| On the way through the page | Stays the same, except with web components (see Shadow DOM below) | Changes from element to element |
| After the event | Stays the same, with the same exception | `null` |
| Typical use | One listener for many elements, or "was it exactly this element?" | The data of the element that has the listener |

The two are the same when the event starts on the element that has the listener.

# Example

## Example: one click on an icon, six listeners

A plant app shows a card for each plant. The card has a button, and the button contains an icon:

```html
<article id="card">
  <h2>Fern</h2>
  <button id="button" type="button" data-plant="fern">
    <span id="icon" aria-hidden="true">💧</span> Water
  </button>
</article>
```

Each of the three elements gets two listeners, one for the way up and one for the way down:

```javascript
const card = document.querySelector('#card');
const button = document.querySelector('#button');
const icon = document.querySelector('#icon');
// names for the numbers in event.eventPhase, 0 means that the event is over
const phases = ['none', 'capture', 'target', 'bubble'];

function log(event) {
  console.log(phases[event.eventPhase], event.target.id, event.currentTarget.id);
}

for (const element of [icon, button, card]) {
  element.addEventListener('click', log); // the way up, the default
  element.addEventListener('click', log, { capture: true }); // the way down
}
```

*One click on the icon in Chromium 159. The listeners run in this order.*

| Step | Listener on | Phase | `target` | `currentTarget` |
|---|---|---|---|---|
| 1 | The card, with `capture` | `capture` | `icon` | `card` |
| 2 | The button, with `capture` | `capture` | `icon` | `button` |
| 3 | The icon, with `capture` | `target` | `icon` | `icon` |
| 4 | The icon | `target` | `icon` | `icon` |
| 5 | The button | `bubble` | `icon` | `button` |
| 6 | The card | `bubble` | `icon` | `card` |

The same six steps as a picture:

```text
          down ↓   up ↑
card        1        6
button      2        5
icon          3 + 4
```

- **Down: the capturing phase.** The event comes from the window and goes through the elements around the icon, from the outside to the inside. Of their listeners, only those with `capture: true` run now.
- **At the target.** Both listeners of the icon run. The one with `capture` comes first, although the code added it later. Older browsers took the order of the code here.
- **Up: the bubbling phase.** The event goes back to the outside. Most listeners wait here, because this is the default.

The icon needs no listener to be the `target`. If you remove its two listeners, steps 3 and 4 are gone, and the other lines stay the same.

## Why event.target.dataset breaks when you click the icon

This listener should water the plant that belongs to the button:

```javascript
button.addEventListener('click', (event) => {
  water(event.target.dataset.plant); // wrong
});
```

*What the listener on the button finds, depending on what the user does. The last two columns show `dataset.plant`. Run in Chromium 159.*

| The user | `target` | Plant from `target` | Plant from `currentTarget` |
|---|---|---|---|
| Clicks on the icon | `icon` | `undefined` | `fern` |
| Clicks on the word Water | `button` | `fern` | `fern` |
| Goes to the button with Tab and presses Enter | `button` | `fern` | `fern` |

Reading the data gives no error, and two of three ways work. So the bug can survive a quick test. Text is not an element, so a click on the word belongs to the button. With an SVG icon, `target` is often the `<path>` inside the `<svg>`.

The repair depends on the number of listeners:

- **Each button has its own listener:** read `event.currentTarget.dataset.plant`.
- **One listener on the list around all cards:** now `currentTarget` is the list. Start at `target` and look for the button with `closest`:

```javascript
const list = document.querySelector('#list'); // the element around all cards

list.addEventListener('click', (event) => {
  const clicked = event.target.closest('button[data-plant]');
  if (!clicked) return; // the click was not on such a button
  water(clicked.dataset.plant);
});
```

`closest` begins with the element itself and goes up until the selector fits. This pattern is called [event delegation](/javascript/trivia/js-event-delegation), and its page explains when it is worth it.

Some projects set `pointer-events: none` on their icons. Then the button is the `target`. That works too, but the code now depends on a CSS rule that somebody may remove.

## Why event.currentTarget is null after an await

The browser sets `currentTarget` before each listener. When the event is over, the browser sets it to `null`. `target` keeps its value. A listener that waits comes back too late:

```javascript
// stands for a request that takes 100 milliseconds
const save = () => new Promise((resolve) => setTimeout(resolve, 100));

button.addEventListener('click', async (event) => {
  console.log(event.currentTarget); // the button
  await save();
  console.log(event.currentTarget); // null
});
```

The same happens in the callback of a `setTimeout`, or of a `then` that waits for a request. Put the element in a variable before you wait:

```javascript
button.addEventListener('click', async (event) => {
  const clicked = event.currentTarget;
  await save();
  clicked.classList.add('watered');
});
```

`event.target` after the `await` is not a repair. It gives no error, but after a click on the icon, the icon gets the class.

Three things make this confusing:

- **Sometimes it works.** An `await` can wait for something that is already there, for example an answer from a cache. After a real click, `currentTarget` was still the button in this case. The rest of the listener waits as a **microtask**, and the browser runs microtasks as soon as no other code is running. After a real click, that is right after the listener, before the event moves on.
- **The same code fails in a test.** Many unit tests call `button.click()`. Now the test is the code that is still running, so the microtask has to wait. When its turn comes, the event is over, and `currentTarget` is `null`. So always read it before the first `await`.
- **The console shows `null`.** `console.log(event)` keeps the event and not a copy. When you open the line, the event is over. Log `event.currentTarget` itself.

## e.target vs e.currentTarget in React

**Your everyday `onChange` is fine.** On an `<input>`, `event.target.value` and `event.currentTarget.value` give the same text. This event always starts on the input itself. The difference matters when the element with the handler contains other elements. A button with an icon is one example. A form with one `onChange` for all fields is another: there, `target` is the field, and `currentTarget` is the form.

**React sets `currentTarget` itself.** It does not add your `onClick` to the button. Since version 17, it listens for most events at the root container, the element that your app is rendered into. Before that, it listened at `document`. [Why React uses event delegation](/react/trivia/react-why-event-delegation) gives the reasons. For each handler, React sets `currentTarget` to the element on which you wrote it.

So our card gave the same ids in the same order in React 19.3. We used `onClickCapture` for the way down and `onClick` for the way up. Only the phase `target` never appeared. For the browser, the event was at the root container, as `event.nativeEvent.currentTarget` shows.

**In React, `null` comes earlier.** React clears `currentTarget` as soon as your handler returns. So there it is `null` after every `await`, even if the answer was already there.

**The function in a state setter can run late.** This input looks fine:

```jsx
function PlantForm() {
  const [plant, setPlant] = useState({ name: '' });
  return (
    <input
      value={plant.name}
      onChange={(event) => {
        // wrong: React may call the inner function after the handler
        setPlant((old) => ({ ...old, name: event.currentTarget.value }));
      }}
    />
  );
}
```

React decides when the inner function runs. In React 19.3, it ran at once for the first letter, and the letter appeared. This is a shortcut inside React, and React does not always take it. For the second letter, it ran during the next render, after the handler. Chrome reported `TypeError: Cannot read properties of null (reading 'value')`, and our whole app disappeared from the page. In a development build with `<StrictMode>`, the first letter already gave this error.

Read the value first, and the time of the call no longer matters:

```jsx
onChange={(event) => {
  const name = event.currentTarget.value;
  setPlant((old) => ({ ...old, name }));
}}
```

`event.target.value` in the inner function also worked in our test, because React does not clear `target`. The variable is still the better habit.

## Why TypeScript knows the type of only one of them

This is the button of the card in React:

```tsx
<button
  data-plant="fern"
  onClick={(event) => {
    water(event.currentTarget.dataset.plant); // fine
    water(event.target.dataset.plant); // Property 'dataset' does not exist on type 'EventTarget'.
  }}
/>
```

You wrote the handler on a `<button>`, so `currentTarget` is an `HTMLButtonElement`. Nobody can know before the click which element inside it will be the `target`. In the `onChange` of an `<input>` or a `<select>`, `event.target.value` has a type as well, because this event always starts on the field itself. The types do not warn you about `null` after an `await`.

Without React, `addEventListener` gives both only the type `EventTarget | null`. The listener on the list needs two additions:

```typescript
list.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const clicked = event.target.closest<HTMLElement>('button[data-plant]');
  if (!clicked) return;
  water(clicked.dataset.plant);
});
```

- **`instanceof Element`** is not only for the compiler. When the page scrolls, for example, `target` is `document`, which has no `closest`.
- **`<HTMLElement>`** says what `closest` will find. Without it, the result is an `Element`, which has no `dataset`.

## Shadow DOM and relatedTarget

- **[Shadow DOM](/html/trivia/html-shadow-dom).** A web component can hide its inner elements in a shadow tree, a small DOM of its own. A listener outside gets the component as `target`, not the icon inside it. A listener inside gets the icon, but only during the event. After a click, `target` is the component there too. After an event that stays inside, such as `change`, it is `null`.
- **`event.composedPath()`** lists every element on the way. If the component made its shadow tree with `mode: 'open'`, the icon is the first entry. After the event, the list is empty.
- **`relatedTarget`** is the other element of a move: the one that the pointer or the focus comes from or goes to. It is `null` if there is none.

# Common Pitfall

**Closing a dialog on every click.** The dialog lies inside a dark area, the backdrop, and the listener is on this backdrop. So clicks in the dialog arrive there too. Close it only if `target` and `currentTarget` are the same.

One trap is left. Somebody selects text in the dialog and lets go of the mouse button outside. In Chrome, the `target` of this click is the backdrop. So remember where the press began:

```javascript
let startedOutside = false;

backdrop.addEventListener('pointerdown', (event) => {
  startedOutside = event.target === event.currentTarget;
});
backdrop.addEventListener('click', (event) => {
  if (startedOutside && event.target === event.currentTarget) closeDialog();
});
```

A native `<dialog>` that was opened with `showModal()` has no element for its backdrop. A click beside it has the `<dialog>` itself as `target`, and so has a click on its padding.

- **Looking for an element that is gone.** A menu contains a button with a heart icon. A click swaps the icon for another one. The menu should close on clicks outside, so a listener on `document` asks `menu.contains(event.target)`. But `target` is the old icon, which is no longer in the page. The answer is `false`, and the menu closes. `event.composedPath().includes(menu)` was still `true`, because the path is fixed at the start.
- **Trying `stopPropagation()`.** It does not change `target`. It only keeps the event from going further, and then a listener on the list or on `document` may never run.
- **Calling `event.persist()` in React to keep `currentTarget`.** It comes from the time before version 17. In a browser, it does nothing today.
- **Expecting that `currentTarget` contains `target` in React.** With a [portal](/react/trivia/react-portals), a component puts its dialog in another place of the page. A click in the dialog still reaches the handler of the React parent. There, `event.currentTarget.contains(event.target)` is `false`.

# Follow-Up

**"Is `this` the same as `event.currentTarget`?"** In a listener that is written with `function`, yes, until the first `await`. After it, `this` is still the element, but `currentTarget` is `null`. An arrow function has no `this` of its own and takes it from the code around it. In a module, that is often `undefined`. [Why `this` gets lost](/javascript/trivia/js-this-keyword) shows more cases.

**"Does every event go down and up?"** Down, yes. Up, only if it bubbles. `click`, `input` and `keydown` do, `focus` and `blur` do not. A listener on a form hears `focus` only with `capture: true`. Or it uses `focusin`, which bubbles. In React, `onFocus` on a form hears its fields anyway.

# Takeaway

`target` is where the event started, and `currentTarget` is where it is now. Read `currentTarget` for your own element, and read it before the first `await`. With one listener for many elements, start at `target` and use `closest`.

# Incident Card

**The Green List.** A dog walker's page has one button "Picked up" for each dog, with a paw icon in it. Each button had its own listener: const clicked = event.currentTarget; await send(); clicked.classList.add('done'); and the button turned green. New dogs can arrive during the day, so a colleague moved this listener to the list around all the buttons. Now one tap turns the whole list green. What do you change?

- A tap on the list itself must not count. Run the code only if event.target === event.currentTarget, and leave the rest as it is.
- Save event.target in the variable instead. It is the element that was tapped, and it keeps its value after the await.
- Save event.target.closest('button') in the variable instead, and stop if there is no such button. (correct)

Not quite. The listener is on the list now, so currentTarget is the list. target is the button only after a tap on its words. After a tap on the paw, it is the paw, and only the icon turns green. With target === currentTarget, the code runs only for a tap on the list itself, and then the whole list still turns green. closest starts at the paw and goes up to the button. Reread the section "Why event.target.dataset breaks when you click the icon".
