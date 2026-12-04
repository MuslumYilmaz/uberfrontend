---
title: "How does react-redux's connect() pass store data into a component?"
slug: "react-redux-connect-how-it-works"
family: "trivia"
tech: "react"
audience: "React engineers who meet connect() in an existing Redux codebase, or who are asked in an interview how it works"
intent: "Explain the mechanism behind connect(): where the store comes from, what decides a re-render, and what changed with the hooks API."
target_words: 1200
primary_keyword: "how react-redux connect works"
status: "converted"
notes_for_conversion:
  - "Convert into cdn/questions/react/trivia.json with access free; the Binance row react-redux-connect is open, so the page must stay free."
  - "Tags: react, state-management, store, hoc, context, subscriptions, selectors, hooks, performance. Difficulty intermediate, importance 3, companies binance."
  - "Map the two tables to list blocks, the two code samples to code blocks and the Incident Card section to incidentCard (correct option second)."
  - "Cross-link react-higher-order-components, react-state-management-redux and react-context-performance-issues."
  - "The model of connect was run in React 19.3.1 on 2026-12-04; rerun it after any edit to that code block."
search_intent: "A React developer or candidate wants to know why a component wrapped in connect() receives Redux state as props, and what decides when it renders again."
reader_promise: "You can explain connect() as a higher-order component that reads the store from context, subscribes, and turns mapStateToProps results into props, and you can say when it re-renders and how the hooks differ."
unique_angle: "Explains connect from the react-redux 9.3.1 source: what Provider really puts into context, the checks that decide a re-render, the nested subscriptions behind top-down updates, and the 9.3.0 deprecation marker."
what_this_adds_beyond_basics: "A small model of connect that runs in React 19, why the root-state check also keeps the snapshot stable, the default-parameter trap in mapStateToProps, and the zombie-child difference between connect and useSelector."
competitor_query: "how does react-redux connect work"
competitor_review_file: "content-reviews/trivia/react/react-redux-connect-how-it-works.json"
competitor_takeaways:
  - "The React Redux connect() reference documents every argument form, the four equality options with their defaults, and opens with the 9.3.0 deprecation notice and the legacy_connect alias."
  - "Dan Abramov's connect.js gist gives the classic mental model in a few lines: subscribe on mount, re-render on change, spread the mapStateToProps and mapDispatchToProps results into props."
  - "Interview notes such as the Awesome-JavaScript-Interviews Connect page list the rules candidates repeat: mapStateToProps subscribes, ownProps changes re-run it, and null opts out of updates."
competitor_gaps:
  - "None of the three says that Provider puts the store and a subscription object into context rather than the state, or why version 7 went back to subscriptions."
  - "The gist's class-based model skips every re-render check on purpose, and the reference lists the equality options without walking through one dispatch."
  - "No page explains why connected parents update before connected children or how useSelector differs there, and GreatFrontEnd has no quiz page on connect."
sources:
  - "https://redux.js.org/react-redux/api/connect"
  - "https://redux.js.org/react-redux/using-react-redux/connect-mapstate"
  - "https://redux.js.org/react-redux/using-react-redux/accessing-store"
  - "https://redux.js.org/react-redux/api/hooks"
  - "https://redux.js.org/toolkit/api/createSelector"
  - "https://raw.githubusercontent.com/reduxjs/react-redux/v9.3.1/src/components/connect.tsx"
  - "https://raw.githubusercontent.com/reduxjs/react-redux/v9.3.1/src/components/Provider.tsx"
  - "https://raw.githubusercontent.com/reduxjs/react-redux/v9.3.1/src/components/Context.ts"
  - "https://raw.githubusercontent.com/reduxjs/react-redux/v9.3.1/src/utils/Subscription.ts"
  - "https://raw.githubusercontent.com/reduxjs/react-redux/v9.3.1/src/connect/selectorFactory.ts"
  - "https://raw.githubusercontent.com/reduxjs/react-redux/v9.3.1/src/connect/wrapMapToProps.ts"
  - "https://raw.githubusercontent.com/reduxjs/react-redux/v9.3.1/src/connect/mapDispatchToProps.ts"
  - "https://raw.githubusercontent.com/reduxjs/react-redux/v9.3.1/src/hooks/useSelector.ts"
  - "https://github.com/reduxjs/react-redux/releases/tag/v7.0.1"
  - "https://github.com/reduxjs/react-redux/releases/tag/v8.0.0"
  - "https://github.com/reduxjs/react-redux/releases/tag/v9.3.0"
last_fact_checked_at: "2026-12-04"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

Why can react-redux's `connect` pass data into a component? The interviewer wants to hear how react-redux connect works underneath: where the data comes from, how the component learns that it changed, and what decides whether it renders again. The next question is usually about hooks and higher-order components.

# Short Answer

`connect` never changes your component. It is a higher-order component: `connect(mapStateToProps, mapDispatchToProps)` returns a function, and calling that function with your component returns a wrapper, displayed as `Connect(CartBadge)`, that renders yours. The wrapper does the Redux work:

1. It reads the store from React context, where `<Provider store={store}>` put it.
2. It subscribes to store updates, unless `mapStateToProps` is missing.
3. It calls `mapStateToProps(state, ownProps)` and `mapDispatchToProps(dispatch, ownProps)`, merges both results with the props the parent passed, and renders your component with that object.
4. After each dispatch that changes the state, it runs `mapStateToProps` again and renders your component again only when the result differs from the previous one in a shallow, field-by-field comparison.

The data therefore reaches your component the ordinary React way, as props from a parent. That parent is the wrapper `connect` generated, so the component stays a plain function of its props that a test can render with literal values.

# Deeper Explanation

## What Provider puts into context

`Provider` does not put the state into context. In React-Redux 9.3.1 its context value is `{ store, subscription }`, plus a getter when you pass `serverState`, and `useMemo` rebuilds it only when the store or `serverState` changes. A dispatch does not change that value, so context never re-renders a component on a dispatch. Each connected wrapper reads the current state itself with `store.getState()` when its subscription fires.

Version 6 tried the other design: `Provider` subscribed once and put the store state into context. The release notes of version 7 say context was not optimized well enough for updates this frequent, and version 7 went back to components that subscribe directly. The React Redux docs call their exact use of context an implementation detail, which is why application code reaches the store through `useStore` or the hooks and not through the context object.

## One dispatch, step by step

The reducer returns a new root state and the store calls its listeners. Only `Provider`'s subscription listens to the store directly; connected wrappers hear about the change through it. Each wrapper then runs its checks, cheapest first, and stops at the first one that reports no change:

| Check | Default comparison | When it reports no change |
|---|---|---|
| Root state | `===` against the previous root state (`areStatesEqual`) | `mapStateToProps` does not run at all |
| `mapStateToProps` result | Shallow, field by field (`areStatePropsEqual`) | No re-render; the previous props object is kept |
| Props from the parent | Shallow (`areOwnPropsEqual`); the wrapper is also a `React.memo` component | No re-render when the parent re-renders with equal props |
| Your `mergeProps` result, only if you pass one | Shallow (`areMergedPropsEqual`) | The previous merged props object is kept |

When a check finds new props, the wrapper hands them to React through `useSyncExternalStore`, which has carried the subscriptions since version 8, and React renders your component with them.

## Why connected parents update first

A wrapper with a `mapStateToProps` creates its own subscription object, attaches it to the subscription of the nearest connected ancestor (or of `Provider`), and renders a nested `ReactReduxContext.Provider` so its connected descendants attach to it. A child therefore hears about a dispatch only after its connected parent has processed it, and its `mapStateToProps(state, ownProps)` runs with the props the parent just rendered. Without that order you get the zombie child problem: a list item whose record was just deleted runs its selector before the parent removes it, and the selector throws on `undefined`.

Hooks cannot render a context provider, so `useSelector` calls have no such nesting, and the React Redux docs warn that stale props and zombie children can come back in hook-based code.

# Example

```jsx
import { connect, Provider } from 'react-redux';
import { store, cartCleared } from './store';

// A plain component: it only sees props
function CartBadge({ count, label, onClear }) {
  return (
    <button type="button" aria-label={label} onClick={onClear}>
      {count}
    </button>
  );
}

// Called with the store state on mount and after any dispatch that changes it
const mapStateToProps = (state) => ({ count: state.cart.items.length });

// Object shorthand: connect wraps each action creator in dispatch
const mapDispatchToProps = { onClear: cartCleared };

const ConnectedCartBadge = connect(mapStateToProps, mapDispatchToProps)(CartBadge);

export function App() {
  return (
    <Provider store={store}>
      {/* CartBadge receives { label, count, onClear } */}
      <ConnectedCartBadge label="Items in cart" />
    </Provider>
  );
}
```

## A small model of connect

The whole idea fits in one function. This version runs in React 19. It subscribes every wrapper to the store directly and leaves out everything that does not change the picture.

```jsx
import { createContext, memo, useContext, useRef, useSyncExternalStore } from 'react';

const StoreContext = createContext(null);

export function Provider({ store, children }) {
  // The value is the store object, which does not change on a dispatch
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

function shallowEqual(a, b) {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.is(a[key], b[key]));
}

// A model: mapDispatchToProps must be a function, and there are no nested subscriptions
export function connect(mapStateToProps, mapDispatchToProps) {
  return function wrap(Component) {
    function Connected(ownProps) {
      const store = useContext(StoreContext);
      const cache = useRef(null);

      // React calls this on every render and after every store update
      const getStateProps = () => {
        const state = store.getState();
        const last = cache.current;
        // Same root state, same own props: reuse the previous answer
        if (last && last.state === state && last.ownProps === ownProps) return last.props;
        const next = mapStateToProps(state, ownProps);
        // Shallowly equal result: keep the old object, so React sees no change
        const props = last && shallowEqual(last.props, next) ? last.props : next;
        cache.current = { state, ownProps, props };
        return props;
      };

      const stateProps = useSyncExternalStore(store.subscribe, getStateProps);
      const dispatchProps = mapDispatchToProps(store.dispatch, ownProps);
      return <Component {...ownProps} {...stateProps} {...dispatchProps} />;
    }
    return memo(Connected);
  };
}
```

The model shows why the data arrives as props: context supplies the store, `useSyncExternalStore` re-renders the wrapper when the snapshot changes, and the wrapper spreads the selected values into the element it renders. It also shows that the root-state check does more than save time. Remove it, and a `mapStateToProps` that builds a new array hands React a new snapshot on every call: React 19 warns "The result of getSnapshot should be cached to avoid an infinite loop" and then throws "Maximum update depth exceeded". The real `connect` adds the nested subscriptions described above, honors the declared argument count of `mapStateToProps`, computes dispatch props once unless they depend on own props, and supports factory functions, `mergeProps`, `forwardRef` and a custom context.

# Common Pitfall

- Building new objects in `mapStateToProps`. A call such as `state.orders.filter(...)` returns a new array every time, so the shallow check fails after every dispatch that changes the root state, including dispatches to unrelated slices. Memoize derived data with `createSelector` from Reselect, which Redux Toolkit re-exports.
- Mutating state in a reducer. The root state keeps its reference, so `mapStateToProps` never runs and the screen keeps showing old data. `combineReducers` returns the old root object when no slice reducer returned a new value.
- Declaring `ownProps` without using it. A two-argument `mapStateToProps` also runs whenever the parent passes new props. The count comes from the function's `length`, so `(state, ownProps = {})` counts as one argument and never receives the parent's props.
- Expecting `dispatch` as a prop. The wrapper injects `dispatch` only when you leave out `mapDispatchToProps`.
- Passing `null` as `mapStateToProps` and expecting updates. Without it the wrapper does not subscribe at all.
- Slow work in `mapStateToProps`. It runs for every connected component after every dispatch that changes the state, so sorting a long list there without memoization costs time on every action.

# Follow-Up

| Aspect | `connect` | `useSelector` and `useDispatch` |
|---|---|---|
| What the component reads | Props built by `mapStateToProps` and `mapDispatchToProps` | The value of each `useSelector` call, and `dispatch` from `useDispatch` |
| Default comparison | Shallow, field by field, on the whole `mapStateToProps` result | `===` on each selected value; pass `shallowEqual` as the second argument to change it |
| Parent re-renders | Skipped when the parent's props are shallowly equal (`React.memo`) | The component re-renders with its parent unless you wrap it in `React.memo` |
| Update order | Nested subscriptions: connected parents update before connected children | No nesting; each call subscribes on its own |
| Status in 9.3 | Marked `@deprecated`, still supported; `legacy_connect` has no marker | The recommended API; added in version 7.1 |

Is connect deprecated? Since React-Redux 9.3.0, released in May 2026, it carries a `@deprecated` tag, which only makes editors cross out the name. Its behavior did not change, the maintainers say they do not intend to remove it, and `legacy_connect` exports the same function without the tag. New components use the hooks; existing connected components can move over when they are next touched.

How does connect relate to hooks internally? Since version 7, `connect` itself is built from hooks, and since version 8 it subscribes through React's `useSyncExternalStore`, like `useSelector`. What differs is the outside: one memoized wrapper with shallow comparison and nested subscriptions, against one selector per value compared with `===`.

When does mapStateToProps need ownProps? When the selection depends on the parent, as in `(state, ownProps) => ({ todo: state.todos.byId[ownProps.id] })`. For a memoized selector per instance, `mapStateToProps` can return a function instead of an object; `connect` then uses that function for that component instance.

Is this the same question as Redux against Context? No. The Redux versus Context answer covers when a store is worth it, and the Context performance answer shows why a plain context re-renders every consumer, which is the problem that a store in context, with the state outside it, avoids.

# Incident Card

Scenario: an `OrderList` is connected with `mapStateToProps = (state) => ({ orders: state.orders.list.filter((order) => order.open) })`. Profiling shows it rendering again after every dispatch, including one that only toggles a sidebar flag in another slice. What is the most likely cause?

- Provider puts the whole state into context, so every dispatch re-renders every component below it; moving the sidebar flag into local state is the only fix.
- Correct: `filter()` returns a new array on every call. The sidebar dispatch changed the root state, so `mapStateToProps` ran, and the shallow comparison saw a new `orders` reference. A memoized selector built with `createSelector` keeps the same array until `state.orders.list` changes.
- connect compares the root state with `===`, and any change there re-renders every connected component whatever `mapStateToProps` returns; setting `areStatesEqual` to `() => true` fixes it.
