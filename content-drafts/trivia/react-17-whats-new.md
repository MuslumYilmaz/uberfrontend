---
title: "What's New in React 17?"
slug: "react-17-whats-new"
family: "trivia"
tech: "react"
audience: "Frontend candidates who get a question about React versions, and engineers who move an app from React 16"
intent: "Say in under a minute what React 17 changed and why it has no new features, explain the move of the event listeners with one example, and tell what came only with 18 and 19."
target_words: 1000
primary_keyword: "what's new in react 17"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-24 into cdn/questions/react/trivia.json as a free trivia page."
  - "Tried in Chromium on 2026-12-24 with React 19.3.1 and with React 18.3.1, there with createRoot and with ReactDOM.render: the place of the listeners, stopPropagation(), onScroll, onFocus and onBlur, capture handlers, the event object after the handler, the cleanup of effects, component stacks, two versions on one page, and document as the root container."
  - "React 16 and 17 themselves could not be run. What the page says about them comes from the release posts, the change log and the source code of 16.13.1 and 17.0.2."
  - "Both examples were run with the code read from the shipped entry: the menu with and without the capture option, and the row with the copy and with the ref read in the cleanup."
  - "Internal links point to free pages only: react-why-event-delegation, react-jsx-transform-and-why-not-required, react-render-nothing-return-value, react-useeffect-vs-uselayouteffect, react-error-boundaries-what-they-solve, react-18-whats-new, js-event-delegation, react-vanilla-dropdown-port and react-autocomplete-search-starter."
search_intent: "A frontend candidate wants to know what React 17 changed, why it has no new features, and which changes can break an app that comes from React 16."
reader_promise: "You can say in under a minute what React 17 changed and why, explain the move of the event listeners with one example, and tell what came only with 18 and 19."
unique_angle: "One click on a page with a menu shows the main change in React 16 and since 17, and the behavior described for 17 and later was run in Chromium with React 18.3.1, also with ReactDOM.render, and React 19.3.1."
what_this_adds_beyond_basics: "What the release notes leave to the reader: the same click in 16 and since 17 side by side, a cleanup that reads a ref too late, the two cases in which a listener on document still gets a click after stopPropagation(), and what 18 and 19 changed."
competitor_query: "what's new in react 17"
competitor_review_file: "content-reviews/trivia/react/react-17-whats-new.json"
competitor_takeaways:
  - "The release post of React explains every change with its reason, shows the document listener and the ref in a cleanup, and says how much code had to change."
  - "LogRocket's summary repeats the changes of the post in five minutes of reading, with the same short snippets."
  - "Telerik's article explains why a large app wants to upgrade in steps and what a readable component stack is worth in production."
competitor_gaps:
  - "The release post has no short answer to say aloud, and it could not know what 18 and 19 changed later."
  - "LogRocket's summary was written before the final release and has nothing on component stacks, the JSX transform, 18 or 19."
  - "Telerik's article does not say when the event change breaks an app or what to do then."
sources:
  - "https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html"
  - "https://legacy.reactjs.org/blog/2020/10/20/react-v17.html"
  - "https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html"
  - "https://react.dev/blog/2022/03/08/react-18-upgrade-guide"
  - "https://react.dev/blog/2022/03/29/react-v18"
  - "https://react.dev/blog/2024/04/25/react-19-upgrade-guide"
  - "https://github.com/facebook/react/blob/main/CHANGELOG.md"
  - "https://github.com/facebook/react/tree/v16.13.1/packages/react-dom/src/events"
  - "https://github.com/facebook/react/tree/v17.0.2/packages/react-dom/src/events"
last_fact_checked_at: "2026-12-24"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

"What's new in React 17?" sounds like a question about features, but the right first sentence is that there are none. Interviewers ask it to hear what you say next: what changed anyway, and how React handles events today. Most of these changes are still there in React 18 and 19.

# Short Answer

- **No new features for developers.** No new hook and no new component API.
- **It prepares later upgrades.** Two versions of React can share a page without disturbing each other's events, so a large app can move in parts.
- **For that, events moved.** React attaches its listeners to the root container, the element your app is rendered into. Before, they sat on `document`.
- **Some behavior changed too.** Event objects are not reused, `onScroll` does not bubble, and the cleanup of `useEffect` runs later. Old code can depend on all of this, so it is a major version.

# Deeper Explanation

## What changed, and what to do

*Events. All of this still holds in React 18 and 19.*

| Change | What you notice | What to do |
|---|---|---|
| Listeners sit on the root container, no longer on `document` | `stopPropagation()` in a React handler also keeps the event from your own listeners on `document` | Add such a listener with `{ capture: true }` |
| The same change, for two versions of React on one page | `stopPropagation()` in the inner tree also keeps the event from the outer tree | Use 17 or later for both |
| `onScroll` no longer bubbles | The `onScroll` of a parent does not run when a child scrolls | Put the handler on the element that scrolls, or use `onScrollCapture` on the parent |
| `onFocus` and `onBlur` use `focusin` and `focusout` underneath | Nothing in most apps: both still bubble in React. A `focus` event that a test creates by hand no longer reaches `onFocus` | Create `focusin` or `focusout` in the test |
| Capture handlers such as `onClickCapture` use real capture listeners | They run before your own listeners inside the root, even if one of those stops the event | Check code that relies on the old order: your listeners first, then React |
| No event pooling: event objects are not reused | `event.target` can be read later, for example in a timeout. In 16, it was `null` by then | Delete `event.persist()`. It still exists, but does nothing |

*Effects, errors and tools.*

| Change | What you notice | What to do |
|---|---|---|
| When a component is removed, the cleanup of `useEffect` runs later: its elements have already left the page | `ref.current` can be `null` in the cleanup | Copy `ref.current` into a variable inside the effect, as in the second example, or use [`useLayoutEffect`](/react/trivia/react-useeffect-vs-uselayouteffect) |
| A `forwardRef` or `memo` component that returns `undefined` is an error | The error "Nothing was returned from render", as for every other component at that time | Return `null`. Since React 18, [`undefined` is allowed](/react/trivia/react-render-nothing-return-value) |
| Component stacks are built from the stack traces of the browser | The stack that an [error boundary](/react/trivia/react-error-boundaries-what-they-solve) receives names file and line of most components, also in production | Give the source maps to your error tool. Keep rendering free of side effects: React calls some components again to build the stack |
| New JSX transform | A file with JSX does not need `import React` | Turn it on in the build tool. It also works with 16.14, 15.7 and 0.14.10 |

Two of these have a page of their own:

- **Events:** React still uses one set of listeners for the whole app instead of one for every element. Only the place is new. [How React finds the right handler](/react/trivia/react-why-event-delegation).
- **JSX:** with the new transform, the build tool adds the import that JSX needs. It is often named as the new feature of 17. But in 17 it is an optional setting of the build tool, and older versions have it too. [The old and the new output](/react/trivia/react-jsx-transform-and-why-not-required).

# Example

## Example: a click outside closes a menu

A filter menu closes when the user clicks anywhere else, so it listens for clicks on `document`. On the same page, a click on a product card opens the product. A click on the star in the card must not do that, so the star calls `stopPropagation()`.

```jsx
import { useEffect, useRef, useState } from 'react';

function FilterMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    // Copied now, because the ref can be null later
    const menu = menuRef.current;

    function onDocumentClick(event) {
      if (!menu.contains(event.target)) setOpen(false);
    }

    // Capture phase: runs before any React handler can stop the click
    const options = { capture: true };
    document.addEventListener('click', onDocumentClick, options);
    return () => {
      document.removeEventListener('click', onDocumentClick, options);
    };
  }, [open]);

  return (
    <div ref={menuRef}>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        Filter
      </button>
      {open && <FilterOptions />}
    </div>
  );
}

// Sits in a product card that opens on a click
function StarButton({ onStar }) {
  function handleClick(event) {
    // The star must not open the card
    event.stopPropagation();
    onStar();
  }
  return <button onClick={handleClick}>Star</button>;
}
```

*The menu is open, and the user clicks a star.*

| Listener on document | React 16 | React 17 and later |
|---|---|---|
| Without `{ capture: true }` | The menu closes | **The menu stays open** |
| With `{ capture: true }`, as in the code | The menu closes | The menu closes |

- **React 16:** React's own listener sat on `document` too. When the star's handler ran, the click had already arrived there. `stopPropagation()` was too late for the other listeners on `document`.
- **React 17 and later:** the star's handler runs when the click arrives at the root container. The click stops there and never reaches `document`. Any other script that listens there, for example to count clicks, misses it too.
- **With `{ capture: true }`:** a click first travels down from `document` to the star, and then back up. This listener runs on the way down, before any React handler.

Pass the same option to `removeEventListener`, or the listener stays. Before an upgrade, search your code for `document.addEventListener`. The two phases are explained in [bubbling and capturing](/javascript/trivia/js-event-delegation). To practice, build [a dropdown that closes on an outside click](/react/coding/react-vanilla-dropdown-port) or [an autocomplete that cleans up its listeners](/react/coding/react-autocomplete-search-starter).

## Example: a ref in the cleanup of an effect

A list watches all its rows with one `IntersectionObserver`. When a row is removed, the cleanup of its effect stops watching it.

```jsx
function Row({ observer, children }) {
  const rowRef = useRef(null);

  useEffect(() => {
    const row = rowRef.current;
    observer.observe(row);
    // In the cleanup, rowRef.current can be null, so use the copy
    return () => observer.unobserve(row);
  }, [observer]);

  return <li ref={rowRef}>{children}</li>;
}
```

Old code often reads `rowRef.current` in the cleanup instead. That worked in 16, because the cleanup ran before the row left the page. Since 17, the ref is `null` by then, and `unobserve(null)` throws an error. In 18 and 19, React then removes the whole app from the page, unless an error boundary catches the error. The lint rule `exhaustive-deps` warns about such code.

## Two versions of React on one page

One tree sits inside the other. For example, the app already runs on React 18, and an old dialog, loaded only when it opens, still runs on 17. This was possible before 17 too, but every version listened on `document`, so `stopPropagation()` in the dialog could not keep a click from the app around it. Now each version listens on its own root container.

This can be worth it for a large app that few people still work on, when one big upgrade is too much work. The cost: the user downloads two copies of React, and the two trees do not share context. For most apps, it is better to upgrade everything at once.

## Does it still matter with React 18 and 19?

- **React 18** added `createRoot`, automatic batching and concurrent rendering, and it allows `undefined` as a return value. An app on 18 that still calls `ReactDOM.render` stays close to 17: no automatic batching and no concurrent rendering. More in [What's new in React 18?](/react/trivia/react-18-whats-new)
- **React 19** removed `ReactDOM.render` and requires the new JSX transform.
- **The event changes stayed.** The menu and the star behave the same in 17, 18 and 19.

# Common Pitfall

- Naming hooks, concurrent rendering or automatic batching as new in 17. Hooks came with 16.8, the other two with 18.
- Saying that nothing changed. There are no new features, but some changes can break an app.
- Saying that every element now has its own listener. React still delegates; only the place moved.

# Follow-Up

**"Why is it a major version if it has no new features?"** Because it can break code that works. A listener on `document`, the `onScroll` of a parent or a ref that is read in a cleanup can behave differently after the upgrade.

**"Can a listener on `document` still get a click that a React handler stops?"** Yes, in two cases. The first is a listener for the capture phase. The second is an app that renders the whole page: then `document` itself is the root container, and `stopPropagation()` does not stop other listeners on the same node.

**"What was `event.persist()` for?"** React 16 reused event objects: after the handler, it set their fields to `null` and used them for the next event. `persist()` kept an object for later. Since 17, there is nothing to keep. Only `event.currentTarget` is still cleared after the handler, as in the browser, so read it at once.

# Takeaway

React 17 has no new features. It moved the event listeners from `document` to the root container, so that two versions of React can share a page. That move, and the later cleanup of effects, are what can break an old app.

# Incident Card

**The Menu That Stays Open.** A shop moved its app from React 16 to 17. The filter menu listens for clicks on document and closes on every click outside. Since the upgrade, it stays open when the user clicks the star on a product card. A click anywhere else on the page still closes it. What is the cause?

- Effects run later in 17, so the listener on document is not there yet when the star is clicked. The menu has to add it in useLayoutEffect.
- React 17 handles every click at the root container and does not pass it on to document. The menu has to listen on the root container instead.
- The star stops its click. Since 17, that happens at the root container, before the click reaches document. The menu has to listen in the capture phase. (correct)

Not quite. Other clicks still close the menu, so its listener is there, and clicks do reach document. Only the click on the star is stopped, and since React 17 this happens at the root container. Reread Example: a click outside closes a menu.
