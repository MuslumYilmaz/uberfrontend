---
title: "Svelte 5 runes vs React hooks vs Vue refs: derived state, effects and stale async results"
slug: "js-svelte-runes-vs-react-hooks-vs-vue-refs"
family: "trivia"
tech: "javascript"
audience: "Frontend engineers who work in one of Svelte 5, React or Vue and need to explain, or work in, the other two"
intent: "Compare the three reactivity models through one search feature, keep derived state and async results correct in each, and defend a framework pick for a concrete scenario."
target_words: 1600
primary_keyword: "svelte runes vs react hooks"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-09 into cdn/questions/javascript/trivia.json as a free trivia page instead of a tradeoff battle: the scenario.json schema renders no code blocks, tables or links, and tradeoff-battle-access-policy.mjs would have shipped a new battle as premium. tech stays javascript because the site has no Svelte technology."
  - "Written as a tradeoff battle on 2026-12-08 and regrouped into the trivia template on 2026-12-09 without changing the prose: Scenario and Prompt became the Question, Strong Answer the Short Answer, the three framework options the Example, the derive, race and tracking sections plus the matrix the Deeper Explanation, Anti-Patterns the Common Pitfall and Pushback the Follow-Up."
  - "Re-check before changing the samples: Svelte 5.60.2, React 19.3.1 and Vue 3.5.47 were the npm latest on 2026-12-08. Svelte experimental.async can change outside a semver major, and Vue 3.6 is a release candidate on npm."
  - "Verification state on 2026-12-08: the React sample and the shared helper ran against React 19.3.1 (31 behavior checks); the Svelte and Vue samples were checked against the docs and source at svelte@5.60.2 and v3.5.47. Compile both (svelte/compiler, @vue/compiler-sfc) before shipping."
  - "Internal links were confirmed on 2026-12-08 in the live sitemap and the cdn catalogs; all point to free pages. Keep premium pages out of the body."
search_intent: "A developer or candidate who knows one of Svelte 5, React or Vue wants to compare runes, hooks and refs on a real feature: how each keeps derived state correct, how effects clean up, and how stale async results are prevented."
reader_promise: "You can write the same search feature with $state/$derived/$effect, useState/useMemo/useEffect and ref/computed/watchEffect, name the trap each model sets, and defend a framework pick for a stated scenario."
unique_angle: "One feature built three ways with the same three-part race fix, plus the snapshot versus live-read difference: the line that is correct inside a React callback reads a newer value in Svelte and Vue."
what_this_adds_beyond_basics: "Version-pinned details most comparisons skip: $effect tracks only synchronous reads while an await written inside a $derived expression (experimental async) is tracked; getAbortSignal() aborts with StaleReactionError, so an err.name check misses it; {#await} drops superseded promises; onWatcherCleanup must run before the first await; the React docs say aborting alone is not enough when more async steps follow."
competitor_query: "svelte 5 runes vs react hooks vs vue refs"
competitor_review_file: "content-reviews/trivia/javascript/js-svelte-runes-vs-react-hooks-vs-vue-refs.json"
competitor_takeaways:
  - "OpenReplay's reactivity comparison (March 2026) explains coarse- versus fine-grained reactivity clearly, with a quick table across React, Vue, Angular and Svelte 5 and code for $derived and $effect."
  - "Telerik's React-for-Vue-developers part 2 (October 2026) writes the same counter and profile fetch in Vue and React, maps React cleanup to watcher cleanup, and explains stale closures with a timer example."
  - "The React docs already teach the search race with an ignore flag. LogRocket and DEV Community posts (seen in search results, not reviewed in depth) introduce rune syntax to readers coming from hooks."
competitor_gaps:
  - "None of the cross-framework comparisons builds one feature in all three frameworks with the same race fix; OpenReplay skips cleanup and races, and Telerik leaves out Svelte and out-of-order responses."
  - "None of those comparisons covers reads after await (untracked in $effect and watchEffect, tracked inside an experimental async $derived expression), getAbortSignal, {#await} dropping superseded promises, or $state.raw and shallowRef for API data. Svelte-only posts do show getAbortSignal, without the React and Vue mapping."
  - "None has an interview angle: a scenario-tied pick, likely follow-ups and weak answers to avoid."
sources:
  - "https://svelte.dev/docs/svelte/$state"
  - "https://svelte.dev/docs/svelte/$derived"
  - "https://svelte.dev/docs/svelte/$effect"
  - "https://svelte.dev/docs/svelte/await-expressions"
  - "https://svelte.dev/docs/svelte/await"
  - "https://svelte.dev/docs/svelte/best-practices"
  - "https://svelte.dev/docs/svelte/svelte"
  - "https://github.com/sveltejs/svelte/blob/svelte%405.60.2/packages/svelte/src/internal/client/dom/blocks/await.js"
  - "https://github.com/sveltejs/svelte/blob/svelte%405.60.2/packages/svelte/src/internal/client/constants.js"
  - "https://github.com/sveltejs/svelte/blob/svelte%405.60.2/packages/svelte/tests/snapshot/samples/state-proxy-literal/_expected/client/index.svelte.js"
  - "https://github.com/sveltejs/svelte/blob/svelte%405.60.2/packages/svelte/CHANGELOG.md"
  - "https://react.dev/learn/you-might-not-need-an-effect"
  - "https://react.dev/learn/synchronizing-with-effects"
  - "https://react.dev/learn/state-as-a-snapshot"
  - "https://react.dev/reference/react/useEffect"
  - "https://react.dev/reference/react/useMemo"
  - "https://react.dev/reference/react/useEffectEvent"
  - "https://react.dev/learn/react-compiler/introduction"
  - "https://vuejs.org/guide/essentials/watchers.html"
  - "https://vuejs.org/guide/essentials/computed.html"
  - "https://vuejs.org/guide/essentials/reactivity-fundamentals.html"
  - "https://vuejs.org/guide/extras/reactivity-in-depth.html"
  - "https://vuejs.org/api/reactivity-advanced.html"
  - "https://vuejs.org/guide/components/props.html"
  - "https://github.com/vuejs/core/blob/v3.5.47/packages/reactivity/src/watch.ts"
  - "https://github.com/vuejs/core/blob/v3.5.47/packages/reactivity/src/effect.ts"
  - "https://fetch.spec.whatwg.org/#abort-fetch"
last_fact_checked_at: "2026-12-08"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

You are rebuilding a product-search widget that partner storefronts embed on their own pages. It ships as its own bundle and shares no components with the main app: a text box, one request per query to `/api/products`, an "In stock only" toggle applied on the client, and a results list. The prototype had two bugs. The filtered list was copied into state by an effect and drifted out of sync, and after fast typing, an older response replaced newer results. The team knows React and Vue, and two of its four engineers have used Svelte. The panel turns this into a Svelte runes vs React hooks vs Vue refs question.

The samples assume Svelte 5.60.2, React 19.3.1 and Vue 3.5.47 (npm, 2026-12-08) and share one helper:

```js
// api.js
export async function searchProducts(term, signal) {
  const res = await fetch(`/api/products?q=${encodeURIComponent(term)}`, { signal });
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return (await res.json()).items; // [{ id, name, inStock }]
}
```

Which reactivity model would you defend for this widget, and how would you keep derived state and async results correct in each, so the answer sounds like engineering rather than framework loyalty?

# Short Answer

For this prompt I would lean Svelte 5, with Vue a close second. The widget is standalone, so the usual reason to pick React, sharing code with a React app, does not apply.

- The term and the filtered list are `$derived` values, so the first bug has no copied state to drift.
- The compiler finds dependencies, and a keystroke runs only the code that reads the changed state.
- `$effect` stays the one escape hatch: capture the term before async work, abort in the teardown, check the signal before writing.

If the widget had to live inside the React app, I would pick React with the same three-part race fix; for a Vue team, Vue, where `computed`, `watchEffect` and `onWatcherCleanup` map one to one.

# Deeper Explanation

## Derive, don't sync

The first bug is the same anti-pattern in all three: keeping `visible` in state and refreshing it from an effect. A derived value is correct whenever it is read. A synced copy is wrong until the effect catches up: for one render in React, for one DOM update in Svelte (effects run after it), and until the scheduler runs the watcher in Vue. It is also a second source of truth.

- Svelte: `$derived` or `$derived.by`, not `$effect(() => { visible = ... })`; the docs call effects an escape hatch. Since 5.25 a derived can also be reassigned for optimistic UI.
- React: compute during render, and add `useMemo` only for expensive work, since React may drop the cache. See [why derived state is an anti-pattern](/react/trivia/react-derived-state-anti-pattern).
- Vue: `computed` for values, watchers for side effects. See [computed vs watch](/vue/trivia/vue-computed-vs-watchers).

## Async races and cleanup

The second bug is a race: responses arrive out of order, and the older one lands last. Each sample fixes it in three parts: abort the superseded request in cleanup, check `signal.aborted` before writing, and store each result with the term it answers.

- Svelte: the function returned from `$effect` runs before the next run and on destroy. `getAbortSignal()` (5.35+) gives a signal that aborts when the current effect or derived re-runs or is destroyed; call it before any `await`.
- React: the cleanup runs before the next run, with the old values, and on unmount; in development, Strict Mode adds one setup and cleanup cycle to expose a missing cleanup. The React docs warn that aborting alone is not enough when more async steps follow the fetch, hence the flag check.
- Vue: `onWatcherCleanup` (3.5+) runs before the next run and when the watcher stops on unmount. Call it synchronously; the `onCleanup` argument of `watchEffect` and `watch` callbacks also works after an `await`.

Check `signal.aborted`, not `err.name === 'AbortError'`: fetch rejects with the abort reason, and `getAbortSignal()` uses Svelte's own `StaleReactionError`. Practice the race without a framework in the [stale search race incident](/incidents/stale-search-race) and the [fetchWithCache race fix](/javascript/debug/js-debug-async-race); [watch vs watchEffect](/tradeoffs/watch-vs-watcheffect-vue-reactive-effects) covers the Vue side.

## Tracking traps

| Trap | Svelte 5 | React 19 | Vue 3.5 |
|---|---|---|---|
| A read after `await` or in a later callback | Not tracked by `$effect`; returns the current value, so capture it first | Returns the value from the render that created the callback, a stale closure if the callback outlives it | Not tracked by `watchEffect`; `.value` returns the current value |
| Reading without subscribing | `untrack(() => value)` | `useEffectEvent` (19.2+) reads the latest props and state without re-running the effect | `watch(source, callback)`: the callback is not tracked |
| Large API payloads | `$state` deep-proxies arrays and plain objects; `$state.raw` tracks reassignment only | Plain values: replace objects, never mutate them | `ref` is deep; `shallowRef` tracks `.value` only |
| Losing the reactive link | Destructuring a `$state` object copies values; destructuring a `$derived` stays reactive | Nothing to lose: every value is a snapshot | Destructuring `reactive()` copies primitives; use `toRefs`, and pass `() => foo` for a destructured prop |

Two details interviewers probe. An `await` written inside a `$derived` expression (experimental async mode, 5.36+) tracks the reads after it; an `await` inside a function the expression calls does not. And React's snapshot is why `setResponse({ term, items })` needs no capture; in Svelte or Vue the same line would read the newest term. More on [stale state in React closures](/react/trivia/react-stale-state-closures) and [why destructuring breaks Vue reactivity](/vue/trivia/vue-destructuring-breaks-reactivity-torefs-toref).

## Evaluation dimensions

- Derived state: can every derived value be read fresh, with no syncing effect?
- Dependency discovery: tracked for you (Svelte, Vue) or listed by hand (React)?
- What async callbacks see: the live value (Svelte, Vue) or the render's snapshot (React)?
- Cancellation: where cleanup lives, and whether the framework hands you a signal.
- Context: the existing codebase, the team's experience and how the widget ships.

## Decision matrix

| Case | Svelte 5 runes | React hooks | Vue refs |
|---|---|---|---|
| Inside an existing React app, sharing its components | Stretch: a second runtime and build setup | Best fit: one model, shared hooks and tooling | Stretch: the same cost as Svelte |
| The exact prompt: standalone embed, typing-heavy search, nothing shared | Best fit: derived by default, automatic tracking, updates limited to what changed | Reasonable: correct with discipline; dependency lists are manual and each keystroke re-renders | Reasonable: the same tracking model, with a virtual DOM and a larger ecosystem |
| Grows into a product with large nested forms edited in place | Reasonable: deep `$state` proxies fit, but the ecosystem is smaller | Reasonable: immutable updates need reducers or a helper | Best fit: deep reactivity, Pinia and mature devtools |

## How to answer it

- Name the two bugs and show each framework fixes them the same way: derive, then abort and guard.
- Explain the model difference that matters here: tracked reads versus render snapshots.
- Make a call for this scenario with one concrete reason.
- Say what would move the answer to each of the other two.

Three answers to the same prompt:

- Weak: "Svelte, because it has no virtual DOM and is faster." A slogan that ignores both bugs in the prompt.
- Decent: "Svelte or Vue, because derived values are tracked for you." True, but silent on stale responses.
- Strong: "For a standalone embed I would pick Svelte 5: the list and filter are `$derived`, and the one `$effect` captures the term, aborts in its teardown and checks the signal before writing. The race fix is the same in all three, so inside the React app I would pick React, and Vue for a Vue team."

# Example

## Svelte 5 runes: compiled signals

The compiler turns each `$state` variable into a signal and every read into a tracked get, and each template expression into a small effect that writes to the DOM directly. The component script runs once. After that, only the deriveds, effects and template expressions that read a changed signal run again. A `$derived` is recomputed lazily, on its next read, and stops propagation when its new value is identical to the old one.

```svelte
<script>
  import { searchProducts } from './api.js';

  let query = $state('');
  let inStockOnly = $state(false);
  // API data is replaced, never mutated, so skip the deep proxy
  let response = $state.raw({ term: '', items: [] });

  const term = $derived(query.trim().toLowerCase());
  const visible = $derived.by(() => {
    if (response.term !== term) return [];
    return inStockOnly ? response.items.filter((p) => p.inStock) : response.items;
  });

  $effect(() => {
    const current = term; // read synchronously, so it is tracked
    if (!current) return;
    const controller = new AbortController();
    searchProducts(current, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) response = { term: current, items };
      })
      .catch((err) => {
        if (!controller.signal.aborted) console.error(err);
      });
    return () => controller.abort(); // before the next run and on destroy
  });
</script>

<input bind:value={query} placeholder="Search products" />
<label><input type="checkbox" bind:checked={inStockOnly} /> In stock only</label>
<ul>
  {#each visible as p (p.id)}<li>{p.name}</li>{/each}
</ul>
```

- Wins when: you want derived values by default, dependencies found for you, and each keystroke to run only the code that reads the changed state.
- Watch out for: `$effect` tracks only synchronous reads, and a read in a later callback returns the current value, not the one the request started with. The ecosystem is smaller than React's or Vue's.

## React hooks: re-render with dependency arrays

Each `setQuery` with a new value schedules a render. React calls `ProductSearch` again, and every value in it, `term` included, is a constant for that render. Nothing is tracked: `useMemo` and `useEffect` compare their dependency arrays with `Object.is` and skip work when nothing changed. You write the arrays by hand and the hooks lint rule checks them; React Compiler 1.0 can insert the memoization for you.

```jsx
import { useEffect, useMemo, useState } from 'react';
import { searchProducts } from './api.js';

export function ProductSearch() {
  const [query, setQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [response, setResponse] = useState({ term: '', items: [] });

  const term = query.trim().toLowerCase(); // derived during render
  const visible = useMemo(() => {
    if (response.term !== term) return [];
    return inStockOnly ? response.items.filter((p) => p.inStock) : response.items;
  }, [response, term, inStockOnly]);

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    searchProducts(term, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setResponse({ term, items });
      })
      .catch((err) => {
        if (!controller.signal.aborted) console.error(err);
      });
    return () => controller.abort(); // before the next run and on unmount
  }, [term]);

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" />
      <label>
        <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
        In stock only
      </label>
      <ul>{visible.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </>
  );
}
```

- Wins when: the widget lives in a React codebase, or the team wants every dependency visible in review. Snapshots also mean the `.then` callback sees the `term` its request was made for.
- Watch out for: missing or extra dependencies, effects that copy derived data, and callbacks that outlive their render and keep its values.

## Vue refs: runtime proxies and tracked effects

A `ref` keeps its value behind a `.value` getter and setter, and objects inside it become Proxies. Vue records reads at runtime inside `computed`, watchers and each component's render effect, so a keystroke re-runs this component's render function and patches its virtual DOM. A `computed` is cached and notifies dependents only when its value changes. `watchEffect` tracks what it reads, like `$effect`; `watch` tracks only an explicit source, the closest thing to a dependency array.

```vue
<script setup>
import { computed, onWatcherCleanup, ref, shallowRef, watchEffect } from 'vue';
import { searchProducts } from './api.js';

const query = ref('');
const inStockOnly = ref(false);
// API data is replaced, never mutated, so skip deep reactivity
const response = shallowRef({ term: '', items: [] });

const term = computed(() => query.value.trim().toLowerCase());
const visible = computed(() => {
  if (response.value.term !== term.value) return [];
  return inStockOnly.value ? response.value.items.filter((p) => p.inStock) : response.value.items;
});

watchEffect(() => {
  const current = term.value; // read synchronously, so it is tracked
  if (!current) return;
  const controller = new AbortController();
  onWatcherCleanup(() => controller.abort()); // before the next run and on unmount
  searchProducts(current, controller.signal)
    .then((items) => {
      if (!controller.signal.aborted) response.value = { term: current, items };
    })
    .catch((err) => {
      if (!controller.signal.aborted) console.error(err);
    });
});
</script>

<template>
  <input v-model="query" placeholder="Search products" />
  <label><input type="checkbox" v-model="inStockOnly" /> In stock only</label>
  <ul>
    <li v-for="p in visible" :key="p.id">{{ p.name }}</li>
  </ul>
</template>
```

- Wins when: the team already runs Vue, wants Pinia and mature devtools, or edits deeply nested state in place.
- Watch out for: `onWatcherCleanup` must run before the first `await`, destructuring primitive fields of a `reactive` object disconnects them, and a deep `ref` wraps a large payload in proxies you do not need.

# Common Pitfall

- Copying derived data into state from `$effect`, `useEffect` or a watcher.
- Fixing the race with a longer debounce instead of cancellation and a guard.
- Expecting a read after `await` to be tracked in `$effect` or `watchEffect`, or to still hold the value the request started with.
- Wrapping large API payloads you only replace in deep proxies with `$state` or `ref`.
- Claiming one model "never re-renders" or is "faster" without saying what work a keystroke triggers.

# Follow-Up

**"Isn't an `$effect` that fetches what the Svelte docs warn against?"** The docs warn against syncing state in effects and list network requests as a valid use. To drop the effect, derive the promise and render it with `{#await}`, which ignores a promise that has been replaced:

```svelte
<script>
  import { getAbortSignal } from 'svelte';
  import { searchProducts } from './api.js';

  let query = $state('');
  let inStockOnly = $state(false);
  const term = $derived(query.trim().toLowerCase());
  // re-created when term changes; the previous signal aborts at that moment
  const request = $derived(term ? searchProducts(term, getAbortSignal()) : []);
</script>

<input bind:value={query} placeholder="Search products" />
<label><input type="checkbox" bind:checked={inStockOnly} /> In stock only</label>
{#await request then items}
  <ul>
    {#each (inStockOnly ? items.filter((p) => p.inStock) : items) as p (p.id)}<li>{p.name}</li>{/each}
  </ul>
{:catch error}
  <p>Search failed: {error.message}</p>
{/await}
```

With `experimental.async` (5.36+, still experimental in 5.60), `$derived` can contain the `await` itself.

**"React's snapshots avoid the live-read trap. Why not React?"** That is a real advantage. With nothing shared with a React app, it weighs less than hand-written dependency lists and a re-render on every keystroke.

**"Vue tracks dependencies too. Why not Vue?"** It is my second choice and wins for a Vue team. I lean Svelte because compiled output updates the affected DOM directly instead of re-rendering and patching the component.

**"What would change your answer?"** Shipping inside the React app (React), a Vue platform team (Vue), or nobody willing to own a third framework (whichever the team knows best).
