---
title: "What's New in React 19?"
slug: "react-19-whats-new"
family: "trivia"
tech: "react"
audience: "Frontend candidates who are asked what the newest React version changed, and engineers who move an app from React 18"
intent: "Say in half a minute what React 19 changed, explain Actions with one form before and after, and tell what was removed, what came with 19.1 to 19.3 and what is a separate tool."
target_words: 1700
primary_keyword: "what's new in react 19"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-27 into cdn/questions/react/trivia.json as a free trivia page."
  - "All four code blocks were run in Chromium on 2026-12-27, read from the shipped entry: the form before with React 18.3.1 and 19.3.1, the form after, the button and the weather with 19.0.0, 19.1.0, 19.2.0 and 19.3.1, in development and production builds. The table of the example is what these runs showed at each step, with a stand-in for the server that needs a second and refuses an item that is on the list. Text typed while the request runs was tried too: without readOnly, the reset of the new form deletes it, also after a refused item."
  - "Also tried in Chromium with 18.3.1 and 19.3.1: an async function in startTransition, with an error and with a state change after an await; formAction; two calls of the function from useActionState at once and one outside a transition; an optimistic change outside an Action; useFormStatus in the component of the form and below it; ref as a prop, forwardRef and the cleanup of a function as ref; Context as a provider; title, meta, link and a stylesheet inside components; the messages for a mismatch in hydration; how often one error is logged; custom elements; the start value of useDeferredValue; preload; every row of the table of removed code; and a click that renders 100 rows again, with and without memo."
  - "use was tried with a promise made while rendering, alone, in a loop and with useMemo or useState in the same component, against a local server that needs 150 ms: the page stays at Loading and sends about seven requests per second, without a warning, in 19.0.0 and 19.3.1. Only when the promise is done at once does a development build warn."
  - "Also tried with 19.0.0 and 19.3.1, in development and production builds: a form whose onSubmit calls preventDefault, where the Action does not run; the function from useActionState called from onSubmit inside startTransition, after which every field keeps its value, a select too; Enter in the field while the button is locked, which sends nothing; useFormStatus in a form without an Action, where pending stays false; use in a loop over promises that a click has started; use inside try, which is React error 460; and a weather request that fails, with and without an error boundary."
  - "Fields after an Action, tried with 19.0.0 to 19.3.1: defaultValue and defaultChecked bring back texts, checkboxes and radio buttons, but a select needs a new key. With value and checked, texts stay, while a checkbox, a radio button and a select show their start value again although the state did not change. In 19.0 to 19.2, a number field that has the focus becomes empty in spite of its new defaultValue. 19.3 repaired that. The page leaves these last two points out, and the exercise has no number field."
  - "Tried after a review of the page, with 19.0.0 to 19.3.1: the function from useActionState called without a transition. The nearest Suspense shows its fallback until the Action has ended. Without one, clicks and typing in a controlled field change nothing until then, while a timer goes on. An error in an Action with useActionState reaches only a boundary above the component that calls the hook. An error in the startTransition that is imported from react reaches no boundary, only the error event of the window, so the page names useTransition. defaultProps still work through createElement, also for memo and forwardRef."
  - "What 19.1, 19.2 and 19.3 added was tried with each version: captureOwnerStack, Activity, useEffectEvent, ViewTransition and a ref on Fragment. The page leaves out browser from react-dom, new in 19.3, because hardly anybody will ask for it. The lists of exports of the npm packages were compared too."
  - "The dates come from the npm registry. On 2026-12-27, npm view react version gave 19.3.1, released on 2026-10-14."
  - "Not run, because it is not installed here or needs a framework: the React Compiler, Server Components, Server Functions, the codemods, the hole of December 2025 and the types for TypeScript. That anyone can call a Server Function from outside is what the documentation of React and of Next.js says. React 18.2 was not run either; that 18.3 works like it is what the upgrade guide says."
  - "react.dev could not be opened from the session. What the page says beyond the runs was checked against the parts of its pages that a web search shows. The pages of the competitors were compared in the same way."
  - "Internal links point to free pages only: react-18-whats-new, react-controlled-vs-uncontrolled, react-useimperativehandle-forwardref, react-ssr-hydration, react-login-form, react-entry-point-createroot, react-error-boundaries-what-they-solve, react-usememo-vs-usecallback, react-jsx-transform-and-why-not-required and react-17-whats-new."
search_intent: "A frontend candidate wants to know what React 19 added, changed and removed, what the later 19.x versions brought, and how to say it in an interview."
reader_promise: "You can say in half a minute what React 19 changed, explain Actions with one form before and after, and tell what was removed, what came with 19.1 to 19.3 and what is a separate tool."
unique_angle: "One form in the style of React 18 and of React 19, with what the screen shows at each step, and every row about removed code was run in Chromium with React 18.3.1 and 19.3.1."
what_this_adds_beyond_basics: "What the release posts leave to the reader: the same form before and after with the screen at each step, which removed code fails without a message, why a form is empty after a refused request, where a promise for use may be created, and all versions up to 19.3 in one place."
competitor_query: "what's new in react 19"
competitor_review_file: "content-reviews/trivia/react/react-19-whats-new.json"
competitor_takeaways:
  - "The release post of React gives the reason and a short example for almost every change, also for async scripts, preloading and custom elements."
  - "The question list of GreatFrontEnd answers the question in one paragraph that can be said aloud, and has separate answers on Actions, the hooks and the compiler."
  - "Vercel's post explains Server Components and the two directives first, because it writes for readers who use Next.js."
competitor_gaps:
  - "The release post has no short answer to say aloud, and it could not know the later versions 19.1 to 19.3."
  - "As far as the search shows it, the answer of GreatFrontEnd names the features without a form that shows them, and does not say what an app with old code notices."
  - "Vercel's post is from 2024. As far as the search shows it, it has nothing on removed APIs or on the versions after 19.0."
sources:
  - "https://react.dev/blog/2024/12/05/react-19"
  - "https://react.dev/blog/2024/04/25/react-19-upgrade-guide"
  - "https://react.dev/blog/2025/10/01/react-19-2"
  - "https://react.dev/blog/2026/09/09/react-19-3"
  - "https://react.dev/blog/2025/10/07/react-compiler-1"
  - "https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components"
  - "https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components"
  - "https://react.dev/versions"
  - "https://react.dev/reference/react/useTransition"
  - "https://react.dev/reference/react/useActionState"
  - "https://react.dev/reference/react/useOptimistic"
  - "https://react.dev/reference/react-dom/hooks/useFormStatus"
  - "https://react.dev/reference/react-dom/components/form"
  - "https://react.dev/reference/react/use"
  - "https://react.dev/reference/react/forwardRef"
  - "https://react.dev/reference/react-dom/components/common"
  - "https://react.dev/reference/react/captureOwnerStack"
  - "https://react.dev/reference/react/Activity"
  - "https://react.dev/reference/react/useEffectEvent"
  - "https://react.dev/reference/react/ViewTransition"
  - "https://react.dev/reference/react/Fragment"
  - "https://react.dev/reference/rsc/server-components"
  - "https://react.dev/reference/rsc/server-functions"
  - "https://react.dev/reference/rsc/use-server"
  - "https://nextjs.org/docs/app/guides/data-security"
  - "https://react.dev/learn/react-compiler/introduction"
  - "https://registry.npmjs.org/react"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question is "What's new in React 19?", or "What did the latest version of React change?". Interviewers do not expect the whole list. They want to hear whether you follow the tool you work with, and what you have used yourself.

# Short Answer

React 19 came out in December 2024.

- **The main change is Actions.** You give an async function to a form or to `useTransition`. React tracks whether it is still running, passes errors to the [error boundary](/react/trivia/react-error-boundaries-what-they-solve) and, in a form, resets the fields. The hooks `useActionState`, `useFormStatus` and `useOptimistic` belong to it.
- **Components need less code.** `use` reads a promise or a context, `ref` is a normal prop, and a component can render its own `<title>`.
- **Old APIs are gone,** for example `ReactDOM.render` and string refs.
- **The React Compiler is not part of it.** It is a build tool with its own version.

Then name one change that you have used yourself, and what it replaced. If they mean the newest version, that is 19.3 from September 2026. It added `<ViewTransition>` for animations.

# Deeper Explanation

## What changes in your daily work

In [React 18](/react/trivia/react-18-whats-new), a transition marked an update as not urgent. In React 19, it can also run an async function and wait for it. React calls a function that runs in a transition an **Action**. It needs no framework and no special server.

*Forms and requests.*

| New | What it does | Watch out |
|---|---|---|
| `startTransition` takes an async function | `isPending` from `useTransition` stays `true` until the function has finished | After an `await`, a state change needs its own `startTransition`. Without it, the change shows before the function has finished |
| `<form action={save}>` | React calls `save` with the form data, without a page load. A button can have its own function in `formAction` | When `save` ends without an error, React resets the [uncontrolled](/react/trivia/react-controlled-vs-uncontrolled) fields. If `onSubmit` calls `preventDefault()`, `save` does not run |
| `useActionState(save, start)` | Returns the last result of `save`, a function that runs it, and `isPending`. Several calls run one after the other | Outside an Action, call that function inside `startTransition`. Older articles call the hook `useFormState` |
| `useFormStatus()` from `react-dom` | Tells a component inside a form whether the form is sending | The form needs an Action |
| `useOptimistic(value, change)` | Returns the value to show, and a function that changes it while the Action runs. After that, you get the real `value` again | Outside an Action, the change disappears again at once |

*Components and the page around them.*

| What | Before | In React 19 |
|---|---|---|
| `ref` | A function component needed [`forwardRef`](/react/trivia/react-useimperativehandle-forwardref) | A normal prop: `function Field({ ref })`. `forwardRef` still works |
| A function as `ref` | When the element was removed, React called it again with `null` | It can return a cleanup function, like an effect |
| Context | `<Theme.Provider value="dark">` | `<Theme value="dark">`. The old form still works |
| `<title>`, `<meta>` and `<link>` | An effect or a library changed the `<head>` | Any component can render them. React moves them into the `<head>` |
| Stylesheets | You put the link into the HTML page | `<link rel="stylesheet" href="map.css" precedence="default" />` in the component that needs it. React loads the file once, and `<Suspense>` waits for it |
| A mismatch in [hydration](/react/trivia/react-ssr-hydration) | Several messages for one difference | In development, one message with both texts and their place |

Also new: React logs each error only once, custom elements (web components) can get objects as properties, `useDeferredValue` takes a start value, and `preload` from `react-dom` loads fonts and scripts early.

# Example

## Example: the same form before and after

Friends share a packing list for a trip. It starts with Tent and Stove. `addItem(name)` sends an item to the server and gives back the whole new list, or throws an error with a text for the user.

```jsx
// Before: React 18
import { useState } from 'react';
import { addItem } from './api.js';

export function PackingList({ startItems }) {
  const [items, setItems] = useState(startItems);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setError('');
    try {
      setItems(await addItem(new FormData(form).get('item')));
      form.reset();
    } catch (problem) {
      setError(problem.message);
    }
    setSending(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
      <label>
        Item
        <input name="item" required readOnly={sending} />
      </label>
      <button disabled={sending}>Add</button>
      <p role="alert">{error}</p>
    </form>
  );
}
```

```jsx
// After: React 19
import { useActionState, useOptimistic } from 'react';
import { addItem } from './api.js';

// Gets its last result and the form data, returns the next result
async function saveItem(previous, formData) {
  const name = formData.get('item');
  try {
    return { items: await addItem(name), typed: '', error: '' };
  } catch (problem) {
    return { ...previous, typed: name, error: problem.message };
  }
}

export function PackingList({ startItems }) {
  const start = { items: startItems, typed: '', error: '' };
  const [result, send, sending] = useActionState(saveItem, start);
  // showNow(name) runs this function with the items and the name.
  // Its result is on the page until saveItem has finished.
  const [shown, showNow] = useOptimistic(result.items, (items, name) => [
    ...items,
    { id: 'new', name: `${name} (not saved yet)` },
  ]);

  function add(formData) {
    showNow(formData.get('item'));
    send(formData); // runs saveItem
  }

  return (
    <form action={add}>
      <ul>
        {shown.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
      <label>
        Item
        <input
          name="item"
          required
          readOnly={sending}
          defaultValue={result.typed}
        />
      </label>
      <button disabled={sending}>Add</button>
      {/* result changes only at the end, so hide the old error until then */}
      <p role="alert">{!sending && result.error}</p>
    </form>
  );
}
```

*What the screen shows. The server needs a second for each answer.*

| Step | Before | After |
|---|---|---|
| You send Torch | The button and the field are locked. The field still says Torch. The list does not change yet | The same, but the list shows "Torch (not saved yet)" at once |
| The server has saved it | Torch appears in the list. The field is empty. The button and the field are free again | The list says Torch without "(not saved yet)". The rest is the same |
| You send Stove, which is on the list already | The same as with Torch | The same as with Torch: the list also shows "Stove (not saved yet)" |
| The server refuses it | The error text appears. The field still says Stove. The button and the field are free again | "Stove (not saved yet)" disappears. The rest is the same |

- **What React does for you now:** it stops the page load, tells you when the request is running, removes the early item when the answer is there, and resets the field. Only the early item needs `useOptimistic`. Without it, `<form action={send}>` is enough. The old form still works in React 19.
- **Why the field still says Stove:** after every form Action that does not throw, React resets the form, also when the Action returns an error text. Each field goes back to its `defaultValue`, or becomes empty. So the Action returns `typed`, and that is the `defaultValue`. A `<select>` goes back to its start value, unless you also give it a new `key`.
- **Why the field is locked while sending:** the reset would delete what someone types in the meantime.
- **To stop the reset,** leave `action` out. In `onSubmit`, call `event.preventDefault()` and then `startTransition(() => send(formData))`.

If the button is a component of its own, it can ask the form around it:

```jsx
import { useFormStatus } from 'react-dom';

// Works in every form with an Action, without a prop
export function SubmitButton({ children }) {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{children}</button>;
}
```

For practice, rewrite [this login form for React 18](/react/coding/react-login-form) with `useActionState` in a project of your own.

## The use API: read a promise or a context

`use` reads a promise that already exists. Until the promise is done, React shows the fallback of the nearest `<Suspense>`, here "Loading". If it fails, React shows the nearest error boundary, so put one around it in a real app.

```jsx
import { Suspense, use, useState } from 'react';
import { fetchWeather } from './api.js';

function Weather({ report }) {
  // Not done yet? React stops here and renders Weather again later
  const { text } = use(report);
  return <p>{text}</p>;
}

export function Trip() {
  const [report, setReport] = useState(null);

  return (
    <>
      {/* The request starts in the click, not while React renders */}
      <button onClick={() => setReport(fetchWeather())}>Show weather</button>
      {report && (
        <Suspense fallback={<p>Loading</p>}>
          <Weather report={report} />
        </Suspense>
      )}
    </>
  );
}
```

- **Every render must get the same promise.** Create it in an event handler, in a Server Component or in a router loader, which runs before the page renders. Or let a data library keep it. `useMemo` inside `Weather` is not enough. A component that waits in its first render keeps nothing, so the next try would make a new promise.
- **It has fewer rules than a hook.** You may call it in an `if`, in a loop or after an early `return`, but only in a component or a hook, and not inside `try`.
- **It reads a context too:** `use(Theme)` works like `useContext(Theme)`.

## Server Components and Server Functions

Server Components run on a server or during the build, and the browser gets their result, not their code. This is not the same as [server-side rendering](/react/trivia/react-ssr-hydration), where the browser still gets the code of every component.

Server Functions, marked with `'use server'`, run on the server when the browser calls them. As the `action` of a form, they are called Server Actions. Anyone can call them from outside, so each one must check the user and the data itself.

Both are stable since React 19, but they need a framework or build tool that supports them, such as Next.js. Install patch versions quickly. One from December 2025 closed a hole that let strangers run code on the server.

## What was removed

*The rows in bold are silent, even in development.*

| Old code | In React 19 | Write instead |
|---|---|---|
| `ReactDOM.render`, `hydrate`, `unmountComponentAtNode` | Error: `ReactDOM.render is not a function` | [`createRoot`](/react/trivia/react-entry-point-createroot), `hydrateRoot`, `root.unmount()` |
| `propTypes` | **Ignored, without a message,** also in a class | TypeScript |
| `defaultProps` of a function component | **Ignored, without a message,** in the new JSX transform. The prop is `undefined`. `createElement` and classes still use them | `function Badge({ color = 'green' })` |
| String refs such as `ref="field"` | An error while rendering | `useRef`, or `createRef` in a class |
| Context from before 16.3: `contextTypes`, `getChildContext` | The value is missing. Only a development build logs an error | `createContext` |
| `findDOMNode`, `createFactory` | An error: not a function | A ref, or JSX |

## The React Compiler is a separate tool

An upgrade to React 19 does not turn it on. The compiler is a build plugin with its own version: 1.0 came out in October 2025 and also works with React 17 and 18. It adds to your components what you would otherwise write by hand with `useMemo`, `useCallback` and `memo`.

## What 19.1, 19.2 and 19.3 added

*The newest version on 27 December 2026 is 19.3.1. The command npm view react version prints the current one.*

| Version | Date | New |
|---|---|---|
| 19.1 | March 2025 | `captureOwnerStack()` names the components that created the current one. Only in development |
| 19.2 | October 2025 | `<Activity mode="hidden">` hides a part of the page, cleans up its effects and keeps its state. `useEffectEvent` lets an effect read the newest props and state without running again |
| 19.3 | September 2026 | `<ViewTransition>` animates elements that appear, disappear or move in a transition. A `<Fragment>` can take a `ref` |

# Common Pitfall

- **"React 19 makes every app faster."** It does not save a render by itself. A click that renders 100 rows again in 18 does the same in 19. `memo` or the compiler stops that.
- **Calling `use(load(id))` while rendering,** often in a loop over ids. Every render makes a new promise, so the page stays at "Loading" and sends one request after the other. React usually does not warn you. Start all requests in the click, and loop over the promises: `promises.map((promise) => use(promise))`.
- **Calling `useFormStatus` in the component that renders the `<form>`.** `pending` stays `false` there, because the hook only looks at a form above the component.
- **Running the function from `useActionState` in `onClick` or `onSubmit` without `startTransition`.** `isPending` stays `false`, and the nearest `<Suspense>` shows its fallback until the Action has ended. Without a `<Suspense>`, other clicks change nothing in the meantime. A development build logs an error.

# Follow-Up

**"What happens when an Action throws?"** The nearest [error boundary](/react/trivia/react-error-boundaries-what-they-solve) takes the place of the form. With `useActionState`, it must be above the component that calls the hook. Without a boundary, the whole app disappears from the page. So return the errors that you expect and throw the rest. `saveItem` is simpler: it returns them all.

**"When would you not use `useOptimistic`?"** When the server often says no, or when a wrong screen does harm: a payment, the last free seat. There, show that you are waiting.

**"Do you still need `useMemo` and `useCallback`?"** React 19 alone does not replace [them](/react/trivia/react-usememo-vs-usecallback). With the compiler, you rarely write them by hand. One reason to still do it: an effect needs a value that stays the same.

**"Does `use` replace `useEffect`?"** Only for reading data, and only if something keeps the promise. Subscriptions, timers and listeners need a cleanup, so they stay in an effect.

**"How do you move an app from 18 to 19?"** First to 18.3. It works like 18.2 and warns about most of the removed code, but not about `propTypes`, so search for them. Then turn on the [new JSX transform](/react/trivia/react-jsx-transform-and-why-not-required) and check that your libraries support 19. React offers codemods, scripts that rewrite old code for you. In TypeScript, `useRef()` now needs a start value. A very large app can [run two versions](/react/trivia/react-17-whats-new) on one page for a while.

# Takeaway

React 19 takes over the routine around a request: waiting, errors, the reset and the early result. `ref`, context and `<title>` need less code.

# Incident Card

**The Booking Form That Forgets.** A museum moved its booking form for school classes from onSubmit to a form action with useActionState. When a day is full, the Action returns an error text, and the page shows it. But the school, the date and the name of the teacher are gone, so people type everything again. Which of these repairs works?

- Return the typed values together with the error text, and give them to the fields as defaultValue. React then fills them in again. (correct)
- Throw the error instead of returning a text. React resets the fields only when an Action ends without an error, so they stay as they are.
- Keep the Action and add an onSubmit handler that only calls event.preventDefault(). The browser then no longer empties the fields.

Not quite. It is React, not the browser, that resets the fields after every form Action that does not throw. A thrown error puts the error boundary in place of the form. After preventDefault(), React does not run the Action at all. Reread Example: the same form before and after.
