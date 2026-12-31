---
title: "What Is a Custom Hook in React, and When Should You Write One?"
slug: "react-custom-hooks"
family: "trivia"
tech: "react"
audience: "Frontend candidates who are asked about custom hooks, and engineers who want to know when a hook is worth it"
intent: "Say in 40 seconds what a custom hook is and when to write one, move an effect into a hook without the three common mistakes, and answer the follow-ups on return values, rules, tests and debounce."
target_words: 1700
primary_keyword: "react custom hooks"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-30 into cdn/questions/react/trivia.json as a free trivia page."
  - "Every code block was run on 2026-12-30, read from the shipped entry, with React 19.3.1, React Testing Library 16.3.3, Vitest 5.1.2, jsdom 31.3.0 and Node 22.24.0. The printed logs are compared with the page by a script."
  - "The part of a log under \"On the page:\" is the text of the elements p and button after the run. The code of the page does not print it."
  - "All of this was run again after the fix round for the two readers, from the final entry."
  - "Mistake 1 was run with and without the cleanup, and both ways in StrictMode in the development build. Mistake 2 was run with the restart, with onDone left out of the list, with useCallback in the caller, with useEffectEvent and with the ref. The endless loop was stopped by the test after 300 renders. The four symptoms of the table were run with and without StrictMode."
  - "useEffectEvent was also run in 19.2.0 and 19.3.0, inside a component in memo and outside. Only 19.2.0 inside memo called the old function. The versions between them were not tried. The ref was run in 18.3.1 and 19.3.1."
  - "The two tests of the hook were also run against the broken hooks: with mistake 1 only the second test fails, with mistake 2 only the first one. With onDone left out of the list, both stay green, because the function in that test does the same in each render."
  - "The lint messages come from eslint-plugin-react-hooks 7.1.1 with ESLint 9.39.5 and its recommended rules. No code block of the page gives a message, not even the two that are marked as wrong. The page prints the first sentence of the message about the dependency."
  - "React Compiler: babel-plugin-react-compiler 1.0.0 with the target 19. Checked: a returned function and object stay the same, the effect of mistake 2 starts once, and it starts again when onDone uses a value that has changed. The compiler does not come with the package react."
  - "useSyncExternalStore was run with a small store that can be read at any time, because watchMachine on the page has no function to read the current value."
  - "The exercise was run with all three options, with a request that answers after 10 ms. The printed time of 40 seconds for the short answer is an estimate from its number of words."
  - "react.dev could not be opened from the session, and the other pages were not tried. The comparison with them rests on the parts that a web search shows."
  - "Not run: the hooks in a real browser."
  - "Internal links point to free pages only: react-strictmode-double-invoke-effects, react-stale-state-closures, react-lifting-state-up, react-higher-order-components, react-render-props-vs-hocs, react-usememo-vs-usecallback, react-hooks-youve-used, react-why-hooks-have-rules, react-testing-loading-component, debounce-vs-throttle-search-input, js-async-race-conditions, js-debounce and react-fetch-list-states."
search_intent: "A frontend candidate wants to know what a custom hook in React is, when to write one, and how it differs from a plain function and from a component, with an example and the usual follow-up questions."
reader_promise: "You can say in 40 seconds what a custom hook is and when you write one, move an effect into a hook without the three common mistakes, and write and test a small hook in an interview."
unique_angle: "One small hook goes through the whole page. Each mistake was run, and the page prints what happened: how often the effect started, what the page showed, and how often the signal rang."
what_this_adds_beyond_basics: "What most introductions leave out: what the page shows and how often the effect starts when a hook is wrong, a function from the caller that is new in each render, two tests that each find one of the mistakes, and what the React Compiler changes and what it does not."
competitor_query: "react custom hooks"
competitor_review_file: "content-reviews/trivia/react/react-custom-hooks.json"
competitor_takeaways:
  - "The page of react.dev is the main source: a hook shares logic and not state, its name says a concrete purpose, and hooks such as useMount are a bad idea."
  - "GreatFrontEnd explains custom hooks in a few sentences inside a list of 30 questions on hooks."
  - "The article of thoughtbot gives two clear conditions: the code returns no JSX, and it calls other hooks. It also names the cost of an abstraction."
competitor_gaps:
  - "As far as the search shows it, the page of react.dev does not print how often an effect restarts, and it has no short answer to say aloud."
  - "As far as the search shows it, the list of GreatFrontEnd has no mistakes in custom hooks and no comparison with a plain function."
  - "As far as the search shows it, the article of thoughtbot has nothing on cleanup, on functions from the caller or on tests."
sources:
  - "https://react.dev/learn/reusing-logic-with-custom-hooks"
  - "https://react.dev/reference/rules/rules-of-hooks"
  - "https://react.dev/reference/react/useEffectEvent"
  - "https://react.dev/reference/react/useSyncExternalStore"
  - "https://react.dev/reference/react/useCallback"
  - "https://react.dev/reference/react/use"
  - "https://react.dev/blog/2025/10/07/react-compiler-1"
  - "https://react.dev/reference/eslint-plugin-react-hooks/lints/exhaustive-deps"
  - "https://testing-library.com/docs/react-testing-library/api/"
last_fact_checked_at: "2026-12-30"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question is "What are custom hooks, and when do you write one?". Often a small task follows: move the logic of this component into a hook, or write a debounce hook.

# Short Answer

You can say this in about 40 seconds:

- **What it is:** a function that uses hooks itself, such as `useState`. Its name begins with `use`.
- **What it shares:** the logic, not the state. Each call gets its own state.
- **When I write one:** two components need the same behavior with state or effects. Or several effects hide what one component does.
- **When I do not:** code without hooks is a plain function. Something that you see on the page is a component.
- **What I watch:** an effect must stop what it starts, and a new function from the caller must not restart it.
- **The rules** are those of the built-in hooks.

# Example

## Example: from an effect to a custom hook

A sign on a web page shows how many minutes a washing machine still needs. `watchMachine` sends the current value at once, so a new sign does not wait for the next report:

```js
// laundry.js: stands in for the real washing machines
const minutes = new Map(); // machine -> minutes left
const watchers = new Set();

export function watchMachine(machine, onChange) {
  const watcher = { machine, onChange };
  watchers.add(watcher);
  console.log(`start ${machine} (open: ${watchers.size})`);
  onChange(minutes.get(machine) ?? null); // the current value

  return function stop() {
    watchers.delete(watcher);
    console.log(`stop ${machine} (open: ${watchers.size})`);
  };
}

export function report(machine, left) {
  console.log(`report ${machine}: ${left}`);
  minutes.set(machine, left);
  for (const watcher of watchers) {
    if (watcher.machine === machine) watcher.onChange(left);
  }
}
```

The first version of the sign does everything itself:

```jsx
// MachineSign.jsx, before
import { useEffect, useState } from 'react';
import { watchMachine } from './laundry.js';

export function MachineSign({ machine }) {
  const [minutes, setMinutes] = useState(null);

  useEffect(() => {
    const stop = watchMachine(machine, setMinutes);
    return stop; // the cleanup
  }, [machine]);

  if (minutes === null) return <p>{machine}: no data yet</p>;
  return <p>{machine}: {minutes} min left</p>;
}
```

Now a second component needs the same minutes. So we move the state and the effect into a custom hook:

```js
// useMinutesLeft.js
import { useEffect, useState } from 'react';
import { watchMachine } from './laundry.js';

export function useMinutesLeft(machine) {
  const [minutes, setMinutes] = useState(null);

  useEffect(() => {
    const stop = watchMachine(machine, setMinutes);
    return stop;
  }, [machine]);

  return minutes;
}
```

```jsx
// MachineSign.jsx, after
import { useMinutesLeft } from './useMinutesLeft.js';

export function MachineSign({ machine }) {
  const minutes = useMinutesLeft(machine);

  if (minutes === null) return <p>{machine}: no data yet</p>;
  return <p>{machine}: {minutes} min left</p>;
}
```

```jsx
// WaitTip.jsx: other words, same behavior
import { useMinutesLeft } from './useMinutesLeft.js';

export function WaitTip({ machine }) {
  const minutes = useMinutesLeft(machine);

  if (minutes === null) return null;
  return <p>{minutes > 15 ? 'Time for a walk' : 'Stay close'}</p>;
}
```

When the state in the hook changes, React renders the component that called the hook. We put both components on one page, and W1 reports 14 minutes. All printed runs are without `<StrictMode>`:

```text
start W1 (open: 1)
start W1 (open: 2)
report W1: 14

On the page:
W1: 14 min left
Stay close
```

Two calls make two watchers and two states. Mistake 3 is about the two states.

# Deeper Explanation

## React custom hooks: when should you write one?

**Write one when:**

- Two components need the same behavior with state or effects.
- One component has several effects, and you must read them all to see what it does. Then a hook helps, even with only one caller.
- You connect React to a timer, a socket or something else outside. Then the start and the stop are in one place.

**Do not write one when:**

- No hook is called inside.
- It only wraps one `useState`.
- Two components only look alike today, and each one will change in its own way.

**Test the name.** `useMinutesLeft` says what you get. `useMount` only says when something runs.

## Mistake 1: an effect without cleanup

```jsx
// Wrong: nobody stops the old watcher
useEffect(() => {
  watchMachine(machine, setMinutes);
}, [machine]);
```

The sign shows W1. Then it changes to W2, and W2 reports 30 minutes. After that, W1 reports 13:

```text
start W1 (open: 1)
report W1: 14
start W2 (open: 2)
report W2: 30
report W1: 13

On the page:
W2: 13 min left
```

The sign for W2 now shows the minutes of W1, because the old watcher still sets the state. With the cleanup, the page shows "W2: 30 min left".

In development, `<StrictMode>` [starts the effects of a new component twice](/react/trivia/react-strictmode-double-invoke-effects), with a stop between. So a missing cleanup shows early.

## Mistake 2: a new function in each render

Now a signal should ring when the machine is done. The hook takes a function, `onDone`, and lists it as a dependency:

```jsx
// In the hook. Wrong: starts again after each render of the caller
useEffect(() => {
  return watchMachine(machine, (left) => {
    setMinutes(left);
    if (left === 0) onDone?.();
  });
}, [machine, onDone]);

// The caller
function MyWash() {
  const minutes = useMinutesLeft('W2', () => console.log('ring'));
  return <p>{minutes ?? '?'} min left</p>;
}
```

The machine reports 2, 1 and 0 minutes:

```text
start W2 (open: 1)
report W2: 2
stop W2 (open: 0)
start W2 (open: 1)
report W2: 1
stop W2 (open: 0)
start W2 (open: 1)
report W2: 0
ring
stop W2 (open: 0)
start W2 (open: 1)
ring
```

The effect started four times, and the signal rang twice:

1. Each report changes the state, so `MyWash` renders and creates a new function for `onDone`.
2. React sees a changed dependency. It stops the watcher and starts a new one.
3. The new watcher gets the current value at once. At the end this is 0, so the signal rings again.
4. The state was already 0, so there is no new render, and it ends here.

If `onDone` adds a line to a list in state, each ring causes a new render. In our run, that loop did not end.

**Do not just leave `onDone` out of the list.** Then the effect keeps the function from the render in which it started. That function sees [old props and state](/react/trivia/react-stale-state-closures). Repair the hook:

```js
// useMinutesLeft.js, the final version
import { useEffect, useEffectEvent, useState } from 'react';
import { watchMachine } from './laundry.js';

export function useMinutesLeft(machine, onDone) {
  const [minutes, setMinutes] = useState(null);
  // Always calls the newest onDone
  const done = useEffectEvent(() => onDone?.());

  useEffect(() => {
    let before = 0;
    return watchMachine(machine, (left) => {
      setMinutes(left);
      if (left === 0 && before > 0) done();
      before = left;
    });
  }, [machine]);

  return minutes;
}
```

Now there is one start and one `ring`:

- **`done`** always calls the newest `onDone`, and it is not a dependency. Call it only in an effect, or in a function that the effect creates.
- **`before`** keeps the last number. So nothing rings when you open the page and the machine is already done.

`useEffectEvent` needs React 19.2. Better is 19.3: in our run, 19.2.0 called an old function inside a component in `memo`. In older versions, use a ref, and call `newest.current?.()` in place of `done()`:

```js
// In place of useEffectEvent, above the other effect
const newest = useRef(onDone);
useEffect(() => {
  newest.current = onDone;
}); // no dependency list: runs after each render
```

**An object or an array** that the caller writes in the call is also new in each render. Here the repair is different: list the values inside it, not the object. For example, `function useSlots({ day, room })` lists `[day, room]`.

## Mistake 3: "both components share the state"

Some people want to switch the signal off. This hook keeps that choice:

```jsx
// useDoneSignal.js: a hook that calls our hook
export function useDoneSignal(machine) {
  const [quiet, setQuiet] = useState(false);

  useMinutesLeft(machine, () => {
    if (!quiet) console.log(`ring ${machine}`);
  });

  return [quiet, setQuiet];
}

function QuietButton() {
  const [quiet, setQuiet] = useDoneSignal('W2');
  return (
    <button onClick={() => setQuiet(!quiet)}>Quiet: {String(quiet)}</button>
  );
}

function SignalText() {
  const [quiet] = useDoneSignal('W2');
  return <p>The signal is {quiet ? 'off' : 'on'}</p>;
}
```

The user presses the button once. Then W2 reports 1 minute, and then 0:

```text
start W2 (open: 1)
start W2 (open: 2)
report W2: 1
report W2: 0
ring W2

On the page:
Quiet: true
The signal is on
```

The user switched the signal off, but it rings. Each call of `useDoneSignal` has its own `quiet`. The button changed only its own one, and the ring comes from `SignalText`.

**To share the state, call the hook once:** in a parent that [passes the values down](/react/trivia/react-lifting-state-up), or in a context provider.

## Custom hook, function, component or context?

*A hook returns values. A component returns what should be on the page.*

| You want to share | Use | Example |
|---|---|---|
| A calculation without hooks | A plain function, without `use` in its name | `minutesText(14)` |
| State or effects, with their logic | A custom hook | `useMinutesLeft('W1')` |
| Something that you see | A component. It can call the hook itself | `<MachineSign machine="W1" />` |
| One state for many components | State in a parent, or context | One `quiet` for the page |
| Behavior for a class component | A component around it, with the hook inside: a [higher-order component](/react/trivia/react-higher-order-components) or [render props](/react/trivia/react-render-props-vs-hocs) | Classes cannot call hooks |

The lint rule decides by the name. It reports an error when you call a plain function `useMinutesText()` after an early return, although this would be safe.

## What should a custom hook return?

- **One value,** when the caller needs nothing else.
- **An array,** when there are two values and each caller chooses the names, as in `useDoneSignal`. In TypeScript, add `as const`. Without it, each entry can be either of the two types.
- **An object,** when there are three or more values: `const { rows, reload } = useBookings()`.

A function that you create in the hook and return is new in each render. This matters when the caller lists it as a dependency, or gives it to a component in `memo`. Then [wrap it in `useCallback`](/react/trivia/react-usememo-vs-usecallback).

The React Compiler, a separate build tool, can do this for you. But it creates a new function when a value inside changes, so your hook should also be right without it.

## The rules for custom hooks

The same as for the [built-in hooks](/react/trivia/react-hooks-youve-used):

- **The name** begins with `use`, and a capital letter follows. With a name such as `minutesLeft`, the code still runs, but the lint rule reports an error at each hook inside.
- **The place** is directly in a component or in another hook. Never call it in a condition, a loop or an event handler, or after an early return. See [why hooks have rules](/react/trivia/react-why-hooks-have-rules).
- **The exception** is the function `use` itself, new in React 19. You may call it in a condition or a loop.
- **The dependencies** are checked in your own hooks too. We left out `machine`, and `eslint-plugin-react-hooks` said: "React Hook useEffect has a missing dependency: 'machine'."

The lint rules do not find everything. They reported nothing for mistakes 1 and 2.

## How to test a custom hook

Often the best test renders a component that uses the hook, and looks for the text. `renderHook` from React Testing Library fits a hook with many callers.

```js
// useMinutesLeft.test.js, for Vitest with globals: true
import { act, renderHook } from '@testing-library/react';
import { report } from './laundry.js';
import { useMinutesLeft } from './useMinutesLeft.js';

test('rings once, although onDone is new in each render', () => {
  const ring = vi.fn(); // counts its calls
  const { result } = renderHook(() => useMinutesLeft('W1', () => ring()));

  act(() => report('W1', 9)); // act: React finishes its work
  expect(result.current).toBe(9);

  act(() => report('W1', 0));
  expect(ring).toHaveBeenCalledTimes(1);
});

test('follows only the new machine after a change', () => {
  const { result, rerender } = renderHook((name) => useMinutesLeft(name), {
    initialProps: 'W2',
  });

  rerender('W3');
  act(() => report('W3', 8));
  act(() => report('W2', 5)); // too late
  expect(result.current).toBe(8);
});
```

We put the mistakes back into the hook. With mistake 2, only the first test fails. With mistake 1, only the second. If you leave `onDone` out of the list, both pass, and only the lint rule finds the mistake. See also [testing a component that loads data](/react/trivia/react-testing-loading-component).

Run with React 19.3.1, React Testing Library 16.3.3, Vitest 5.1.2 and eslint-plugin-react-hooks 7.1.1.

# Common Pitfall

In a real project, you see a strange page or a busy server first:

*We saw this for each mistake, with and without StrictMode.*

| What you see | Look for |
|---|---|
| The right value appears, and then a value of the item before | An effect without cleanup (mistake 1) |
| New connections or requests start again and again | A function or an object from the caller in the dependency list (mistake 2) |
| One component changes, the other one keeps its old value | Two calls of a hook, although the state should be shared (mistake 3) |
| The item changes, but the page never follows | A missing dependency. The lint rule usually finds it |

# Follow-Up

A search should start 300 ms after the last key. This is a [debounce](/javascript/trivia/debounce-vs-throttle-search-input).

```js
// useDebouncedValue.js
import { useEffect, useState } from 'react';

export function useDebouncedValue(value, ms) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer); // a new value stops the old timer
  }, [value, ms]);

  return settled;
}
```

Write `const settled = useDebouncedValue(text, 300)`, and search for `settled`. We typed "s", "so" and "soa", 100 ms apart. `settled` changed at these times after the first key:

```text
With the cleanup:
500 ms: soa

Without the cleanup:
300 ms: s
400 ms: so
500 ms: soa
```

- **Many people forget the cleanup.** Then every letter still starts a search, only later.
- **`debounce(send, 300)` in the component** does not work either. Each letter renders the component, and each render creates a new function with its own timer.
- **Mistake 2 is possible here too.** Give the hook a text or a number, not an object that you write in the call.

An old answer can still arrive after a newer one: a [race condition](/javascript/trivia/js-async-race-conditions). For practice, write [the debounce function without React](/javascript/coding/js-debounce).

**"Is an effect the best way to listen to something outside React?"** Not always. After a change from W1 to W2, our hook renders once with the old minutes. `useSyncExternalStore` does not have this problem. But `laundry.js` then needs a function that reads the current value, and `onDone` still needs an effect.

**"Can you write a hook that loads data?"** Start with [this list with loading, error and empty states](/react/coding/react-fetch-list-states), and then move its request into a hook.

# Takeaway

A custom hook gives several components the same logic, but not the same state. Write one when you can name its purpose, and stop what it starts.

# Incident Card

**The Tram Screen That Never Stops Asking.** A screen shows the names of all stops on a tram line. The staff can switch it to another line. The component calls useTramStops({ line, language: 'en' }). In the hook, an effect with [options] as its dependency list loads the names and saves them in state. One screen now sends requests without end. Which change stops this and still lets the staff switch the line?

- Read line and language from the object in the hook. List these two values as dependencies, not the object. (correct)
- Write [] as the dependency list. The effect then runs only once, and the screen never sends a second request.
- Return a cleanup that cancels the old request. Then only one request is open at any time, and the requests come to an end.

Not quite. Each loaded list causes a render, and each render brings a new object, so the effect starts again. With [], this ends, but the screen never loads another line. A cleanup can cancel an old request, but the next one still starts. Reread the end of Mistake 2: a new function in each render.
