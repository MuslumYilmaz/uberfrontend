---
title: "React component lifecycle: mounting, updating and unmounting, in classes and with Hooks"
slug: "react-component-lifecycle"
family: "trivia"
tech: "react"
audience: "Frontend candidates who are asked to go through the lifecycle of a React component, and engineers who read or change class components next to Hooks"
intent: "Say what React runs when a component mounts, updates and unmounts, show in code what starts and what stops, and know where an effect differs from the class methods."
target_words: 1700
primary_keyword: "react component lifecycle"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-27 into cdn/questions/react/trivia.json as a free trivia page."
  - "The three code blocks were read from the shipped entry and run in headless Chromium with real seconds, with React 19.3.1 and 18.3.1, in development and production builds, with and without Strict Mode. The table shows the console of React 19.3.1 without Strict Mode. Development, production and React 18.3.1 print the same lines. With Strict Mode, a development build runs the rendering steps twice and starts the timer a second time after mounting, as the page says. React 18.3.1 runs the whole function twice in a row, React 19.3.1 repeats each step, so the page names no order. A MutationObserver saw the page change at the mount, at the first update and at the unmount, and not at the second update."
  - "Also run in Chromium with React 19.3.1, development and production: the order of all class methods and of the effects for a parent with a child; what is on the page in each step, and whether a ref is still set in the cleanups; what starts an update and what does not; React.memo, PureComponent and shouldComponentUpdate when the parent, the state or a context changes; the compare function of React.memo; a request while rendering; a late response for an old id, with and without a cancel; a missing cleanup; state changes in an effect, in useLayoutEffect and in componentDidUpdate without a condition; an empty dependency list; a new key; a component function inside another one; Activity and Suspense that hide a mounted component; a child that comes in as children; a new object as a prop and in the list of an effect; another element around a component; errors in rendering, in lifecycle methods, in effects, in a click handler and in a timer inside an error boundary; an async componentDidMount that fails inside an error boundary; an async effect function; renderToString; a link, a reload and a closed tab; and the incident card with the repair of each option."
  - "Time against the paint was measured with the Element Timing API of Chromium in 8 pages with 4 kinds of updates each. A text corrected in componentDidMount, componentDidUpdate or useLayoutEffect was never painted in its first form. Corrected in useEffect, the first form was painted in 25 of 32 cases (production build of React 19.3.1). The effect itself often runs before the paint: a frame came first in 3 of 40 updates from a timer with a small component, in 11 of 15 with a list of 3,000 rows, and never after a click. So the page says that useEffect can run before or after the paint."
  - "React 18.3.1 and 19.3.1 still call componentWillMount, componentWillReceiveProps and componentWillUpdate without the prefix, in development and in production. Only a development build warns. The text of this warning says that only the UNSAFE_ names work in React 18, which is not what 18.3.1 and 19.3.1 do."
  - "react.dev and developer.mozilla.org could not be opened from the session. Their statements were seen only as excerpts of a web search. What the page says was checked by running it and in the source of the installed react-dom 19.3.1. Four statements rest on such excerpts: Activity came with React 19.2, the warning about a state change after an unmount was removed in React 18, visibilitychange is the last event to count on, and requests should go through a framework or a data library where there is one."
  - "Internal links point to free pages only: react-render-vs-commit-phase, react-strictmode-double-invoke-effects, react-useeffect-vs-uselayouteffect, react-stale-state-closures, react-useeffect-purpose, react-rerender-decision-and-render, react-derived-state-anti-pattern, react-error-boundaries-what-they-solve, js-memory-leaks-common-sources, js-async-race-conditions, react-ssr-hydration, react-hooks-youve-used and react-functional-vs-class-components."
search_intent: "A frontend candidate wants to go through the lifecycle of a React component, say what to do in each phase, and show it in code, for classes and for function components."
reader_promise: "You can name the three phases in order, show which code starts and which code stops the work, and say where an effect differs from the class methods."
unique_angle: "One small component is written as a class and as a function and logs every step, and the page prints both logs from a real run with React 19.3.1 side by side."
what_this_adds_beyond_basics: "What the usual lifecycle table leaves out: the order with the steps of React in between, two real logs side by side, an update that changes nothing on the page, the differences between componentDidMount and an effect with an empty list, Suspense included, and the cases in which a cleanup runs although the component stays."
competitor_query: "react component lifecycle"
competitor_review_file: "content-reviews/trivia/react/react-component-lifecycle.json"
competitor_takeaways:
  - "The Component reference of React has an entry with parameters and warnings for every class method, and an example that turns a class with three lifecycle methods into a function with one effect."
  - "The GeeksforGeeks article explains the three phases with a class that logs its methods, and adds a table that compares class and function components."
  - "The React quiz page of GreatFrontEnd has separate questions for componentDidMount and componentDidUpdate, the dependency list, useLayoutEffect, Strict Mode and error boundaries."
competitor_gaps:
  - "In the excerpts of the React reference, the methods stand one by one: there is no list of the order next to the steps of a function component."
  - "In the excerpts of GeeksforGeeks, useEffect stands for all three phases, without the differences in time, cleanup and values."
  - "In the excerpts of GreatFrontEnd, the lifecycle is spread over several short answers, and no example runs through all three phases."
sources:
  - "https://react.dev/reference/react/Component"
  - "https://react.dev/reference/react/useEffect"
  - "https://react.dev/learn/lifecycle-of-reactive-effects"
  - "https://react.dev/reference/react/useLayoutEffect"
  - "https://react.dev/reference/react/memo"
  - "https://react.dev/reference/react/StrictMode"
  - "https://react.dev/reference/react/Activity"
  - "https://react.dev/blog/2025/10/01/react-19-2"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "Explain the lifecycle of a React component. What do you do in each phase?" Often, a small task follows: show in code what belongs in the mount method and what in the unmount method. The usual next question is what happens when a component updates.

# Short Answer

**The React component lifecycle has three phases.** A component is mounted when React puts it on the page. It is updated when its state, its parent or a context makes it render again. It is unmounted when React removes it.

**In a class,** `componentDidMount` starts work such as a request, a timer or a subscription. `componentDidUpdate` responds to a change, such as a new prop. `componentWillUnmount` stops the work.

**In a function,** there are no lifecycle methods. You write one `useEffect` per job: the effect starts the work, the function it returns stops it, and its dependency list says when to stop and start again. Rendering itself only calculates what to show.

# Deeper Explanation

## The three lifecycle phases, step by step

*The order for one component. React calls only the methods that you wrote.*

| Phase | Class component | Function component |
|---|---|---|
| **Mount** | 1. `constructor`<br>2. `getDerivedStateFromProps`<br>3. `render`<br>4. React puts the elements on the page<br>5. `componentDidMount` | 1. The function runs. `useState` sets the first state<br>2. React puts the elements on the page<br>3. `useLayoutEffect`<br>4. The browser can paint now<br>5. `useEffect` |
| **Update** | 1. `getDerivedStateFromProps`<br>2. `shouldComponentUpdate`<br>3. `render`<br>4. `getSnapshotBeforeUpdate`<br>5. React changes the page where the result differs<br>6. `componentDidUpdate` | 1. The function runs<br>2. React changes the page where the result differs<br>3. Cleanup of the old `useLayoutEffect`, then the new one<br>4. The browser can paint now<br>5. Cleanup of the old `useEffect`, then the new one |
| **Unmount** | 1. `componentWillUnmount`<br>2. React removes the elements | 1. Cleanup of `useLayoutEffect`<br>2. React removes the elements<br>3. Cleanup of `useEffect` |

- In an update, an effect runs again only if a value in its dependency list has changed. Without a list, it runs after every render.
- In a class, the steps up to `render` are [the render phase](/react/trivia/react-render-vs-commit-phase), and the steps after it are the commit phase. In a function component, the render phase is the function itself. React may repeat the render phase or throw its result away. So it must only calculate.
- React unmounts a component when its parent no longer returns it, or returns another component, another `key` or another element around it.

## What you do in each phase

- **While rendering: calculate.** Set the first state in the constructor or in `useState`, read props and state, return JSX. No request, no timer and no subscription here.
- **After mounting: start.** `componentDidMount` or an effect is the place for a request, a timer, a subscription or a listener on `window`. In a new app, a framework or a data library often sends the request for you. A library that needs the element, such as a map, starts here too. You can also measure the element now. In a function, measure in `useLayoutEffect`.
- **After an update: respond to the change.** A new prop does not mount the component again. So `componentDidUpdate(prevProps, prevState)` compares, for example the old id with the new one. If they differ, cancel the old request and load again. Without the cancel, [a late response](/javascript/trivia/js-async-race-conditions) for the old id can replace the new data. An effect compares for you, with its list, and its cleanup is the place to cancel.
- **At the end: stop.** End everything you have started, in `componentWillUnmount` or in the cleanup: clear the timer, end the subscription, remove the listener, cancel the request.

Write start and stop as a pair. It must also work when React runs the pair several times.

# Example

## Example: a screen with changing notices

A screen at the entrance of a swimming pool shows one notice at a time. A timer moves on to the next one. The staff can change how many seconds a notice stays. The logs are there only to show the order. First as a class:

```jsx
// NoticeScreen.jsx
import { Component } from 'react';

const notices = [
  'Lane 3 is closed today',
  'Water aerobics at 6 pm',
  'Lost: one blue towel',
];

export class NoticeScreen extends Component {
  constructor(props) {
    super(props);
    console.log('constructor');
    this.state = { index: 0 };
  }

  componentDidMount() {
    console.log('componentDidMount');
    this.startTimer();
  }

  componentDidUpdate(prevProps) {
    console.log('componentDidUpdate');
    if (prevProps.seconds !== this.props.seconds) {
      this.stopTimer();
      this.startTimer();
    }
  }

  componentWillUnmount() {
    console.log('componentWillUnmount');
    this.stopTimer();
  }

  startTimer() {
    console.log(`timer on, ${this.props.seconds} s`);
    this.timer = setInterval(() => {
      this.setState((old) => ({ index: (old.index + 1) % notices.length }));
    }, this.props.seconds * 1000);
  }

  stopTimer() {
    console.log('timer off');
    clearInterval(this.timer);
  }

  render() {
    console.log(`render: ${notices[this.state.index]}`);
    return <p>{notices[this.state.index]}</p>;
  }
}
```

The same screen as a function. Without the log, `useState(0)` is enough:

```jsx
// NoticeScreen.jsx, as a function
import { useEffect, useState } from 'react';

const notices = [
  'Lane 3 is closed today',
  'Water aerobics at 6 pm',
  'Lost: one blue towel',
];

export function NoticeScreen({ seconds }) {
  const [index, setIndex] = useState(() => {
    console.log('first state');
    return 0;
  });

  useEffect(() => {
    console.log('effect');
    console.log(`timer on, ${seconds} s`);
    const timer = setInterval(() => {
      setIndex((old) => (old + 1) % notices.length);
    }, seconds * 1000);

    return () => {
      console.log('cleanup');
      console.log('timer off');
      clearInterval(timer);
    };
  }, [seconds]);

  console.log(`render: ${notices[index]}`);
  return <p>{notices[index]}</p>;
}
```

In an app, a parent component mounts, updates and unmounts the screen. Here three calls do it:

```jsx
// main.jsx: the three phases in three calls
import { createRoot } from 'react-dom/client';
import { NoticeScreen } from './NoticeScreen.jsx';

const root = createRoot(document.getElementById('screen'));

// Mount
root.render(<NoticeScreen seconds={5} />);

// Update after 7 seconds: a new prop
setTimeout(() => root.render(<NoticeScreen seconds={3} />), 7000);

// Unmount after 9 seconds
setTimeout(() => root.unmount(), 9000);
```

## What the two versions print

*The console with React 19.3.1, without Strict Mode.*

| What happens | The class prints | The function prints |
|---|---|---|
| **Mount,** 5 seconds per notice | `constructor`<br>`render: Lane 3 is closed today`<br>`componentDidMount`<br>`timer on, 5 s` | `first state`<br>`render: Lane 3 is closed today`<br>`effect`<br>`timer on, 5 s` |
| **First update, after 5 seconds:** the timer changes the state | `render: Water aerobics at 6 pm`<br>`componentDidUpdate` | `render: Water aerobics at 6 pm` |
| **Second update, after 7 seconds:** the staff choose 3 seconds | `render: Water aerobics at 6 pm`<br>`componentDidUpdate`<br>`timer off`<br>`timer on, 3 s` | `render: Water aerobics at 6 pm`<br>`cleanup`<br>`timer off`<br>`effect`<br>`timer on, 3 s` |
| **Unmount, after 9 seconds** | `componentWillUnmount`<br>`timer off` | `cleanup`<br>`timer off` |

- **Mount.** The constructor and the function inside `useState` run only here.
- **First update.** The page shows a new notice. `componentDidUpdate` runs, compares and does nothing. The effect does not run, because `seconds` is the same.
- **Second update.** The notice is the same, so React changes nothing on the page. But the timer must restart. The class compares and restarts it by hand. In the function, the list `[seconds]` does this.
- **Unmount.** Both versions clear the timer. Without this step, it runs on.

With `<StrictMode>` around the app, a development build prints more. The constructor, `render` and the whole function run twice. Right after mounting, the timer is also started, stopped and started again, in both versions. This [extra run](/react/trivia/react-strictmode-double-invoke-effects) tests whether your stop works.

## Is componentDidMount the same as useEffect with []?

Almost. But know the differences:

- **Time.** `componentDidMount` runs before the browser paints. `useEffect` can run before or after the paint. If the effect then sets a state, users can see the page without this change for a moment. When that matters, for example because you measure an element, use [`useLayoutEffect`](/react/trivia/react-useeffect-vs-uselayouteffect). It always runs before the paint.
- **Values.** `this.props` gives the newest props, even inside an old timer. An effect and its cleanup keep [the values of their own render](/react/trivia/react-stale-state-closures).
- **Elements at the end.** During `componentWillUnmount`, the elements are still on the page. When the cleanup of `useEffect` runs, they are gone, and a ref to them is `null`.
- **Suspense.** It can hide a mounted component to show its fallback again. Then `componentWillUnmount` runs, and later `componentDidMount` runs again. An effect with `[]` is not stopped.

Strict Mode makes no difference here: in development, it runs `componentDidMount` twice as well.

So do not translate a class method by method. An effect has a small life of its own. When a value in its list changes, React runs the cleanup and then the effect again, while the component stays mounted. Unlike `componentDidUpdate`, an effect also runs after the first render. Ask what it [keeps up to date](/react/trivia/react-useeffect-purpose): in the example, the timer follows `seconds`.

## What starts an update, and when the page changes

Most updates start in one of three ways:

1. **The state changes,** through `setState` in a class, or `useState` or `useReducer` in a function. In a class, `setState` with the same value counts too.
2. **The parent renders again.** New props arrive this way. But a child that this parent creates [renders even if its props are the same](/react/trivia/react-rerender-decision-and-render).
3. **A context** that the component reads, such as the theme, gets a new value.

A class can also force an update with `forceUpdate()`, which you rarely need. An object that you change in place, a ref or a normal variable starts nothing.

To skip the second case, wrap a function in `React.memo`, or let a class extend `PureComponent`. Both compare the props first, and `PureComponent` also the state. Neither of them stops a new context value. A new object counts as changed, even with the same content, here and in the list of an effect.

An update does not mean that the page changes. React renders, compares the new result with the last one and writes only the differences. In the example, the second update writes nothing.

## The lifecycle methods you need less often

- **`shouldComponentUpdate(nextProps, nextState)`:** return `false`, and React skips `render` and the steps after it. A new context value and `forceUpdate` still render.
- **`static getDerivedStateFromProps(props, state)`:** runs before every `render` and returns changes for the state, or `null`. Most of the time, you can [calculate the value while rendering](/react/trivia/react-derived-state-anti-pattern) and need no state for it.
- **`getSnapshotBeforeUpdate(prevProps, prevState)`:** a last look at the old page, for example at the scroll position. `componentDidUpdate` gets the result as its third argument. There is no Hook for this.
- **`static getDerivedStateFromError` and `componentDidCatch`:** an [error boundary](/react/trivia/react-error-boundaries-what-they-solve) uses them when a component below throws an error while rendering, in a lifecycle method or in an effect. There is no Hook for these either.

## The old methods with "Will" in their names

`componentWillMount`, `componentWillReceiveProps` and `componentWillUpdate` run before `render`. Today their names start with `UNSAFE_`, for example `UNSAFE_componentWillMount`. The reason: React can start a render and throw it away, so these methods can run several times for one change on the page.

React 19.3.1 still calls the names without the prefix, and a development build prints a warning. Do not write any of them in new code. Set the first state in the constructor, start work in `componentDidMount`, and follow props in `componentDidUpdate`.

`componentWillUnmount` does not belong to this group. It is the right place to stop your work.

# Common Pitfall

- **A request while rendering.** You put the response into the state, React renders again, and the next request goes out. This never ends, because every response is a new object. Send the request after mounting.
- **No cleanup.** The timer runs on after the component is gone. Since React 18, there is no warning. Open and close the screen three times, and three timers run: [a memory leak](/javascript/trivia/js-memory-leaks-common-sources).
- **A loop of updates.** An effect sets a state to a new value on every run. If this state is in its list, or if there is no list, every run starts the next one. This never ends, and only a development build reports it. The same mistake in `componentDidUpdate` stops with the error `Maximum update depth exceeded` (#185 in production). Set the state under a condition, or calculate the value while rendering.
- **An empty list that hides a value.** The effect uses `seconds`, but its list is `[]`. Then the timer keeps its first speed. List every value from inside the component that the effect reads. Set functions such as `setIndex` never change and may stay out. The ESLint rule `react-hooks/exhaustive-deps` finds the missing ones.
- **A new `key`.** With another `key`, React unmounts the old component and mounts a new one. The state is lost. This helps when you want a fresh start, but `key={Math.random()}` does it on every render. So does a component function that is written inside another component.

# Follow-Up

**"Which mounts first, the parent or the child?"** The parent renders first, but `componentDidMount` and effects run in the child first. So the parent can already use the elements of its children there. When both are unmounted, the parent comes first, with `componentWillUnmount` and with the cleanups.

**"Does componentWillUnmount run when the user closes the tab?"** No, and a reload does not run it either. Save important data earlier. The last event you can count on is `visibilitychange`, when the page gets hidden.

**"Can componentDidMount be async?"** Yes, but React does not wait for it, and an error boundary does not catch its error. So catch it yourself. The function that you give to `useEffect` cannot be `async`: React expects a cleanup or nothing, and an async function returns a promise. Write the async function inside the effect and call it there.

**"Which steps run on the server?"** The constructor, `getDerivedStateFromProps` and `render`, or the function with `useState`. `componentDidMount` and effects run only in the browser. There is no `window` during [server rendering](/react/trivia/react-ssr-hydration), so code that needs it belongs in `componentDidMount`, an effect or an event handler.

**"Can the cleanup run although the component stays?"** Yes, each time a value in the list changes. Also when `<Activity mode="hidden">`, new in React 19.2, hides a part of the page and keeps its state. Then React runs all cleanups and `componentWillUnmount`, and starts everything again when the part is shown.

**"Would you still write a class today?"** Hardly ever. New code uses [Hooks](/react/trivia/react-hooks-youve-used). An error boundary still needs a class, and so does `getSnapshotBeforeUpdate`. Existing classes can stay, because [both kinds work together](/react/trivia/react-functional-vs-class-components).

# Incident Card

**The Temperature of the Wrong Pool.** A class component shows the water temperature of one pool. It loads the value in componentDidMount. In the menu above it, the user picks another pool. The URL and the name of the pool change at once, but the temperature stays the old one. After a reload it is correct. What is the cause?

- The new pool arrives as a changed prop. That is an update, so componentDidMount does not run again. componentDidUpdate can compare the pools, cancel the old request and load. (correct)
- componentWillUnmount does not cancel the first request. Its answer comes late and replaces the temperature that was loaded for the new pool.
- React has loaded the new value but keeps the old text on the page. A call of forceUpdate after the change makes React write the text again.

Not quite. The old temperature stays, so the component was never unmounted. Nobody asked for the new one, so a render shows the old one again. Ask in which phase a changed prop arrives. Reread What you do in each phase.
