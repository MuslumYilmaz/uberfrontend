---
title: "Angular vs React vs Vue: how to compare frontend frameworks in an interview"
slug: "js-angular-vs-react-vs-vue"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates asked to compare the frameworks they know, or to say whether they would pick Angular or React and why"
intent: "Compare Angular, React and Vue on what each decides for you, how each updates the screen, templates and TypeScript, state and team factors, then answer the Angular or React question with criteria instead of taste."
target_words: 1300
primary_keyword: "angular vs react"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-12 into cdn/questions/javascript/trivia.json as a free trivia page. tech stays javascript because the page compares three frameworks and none of them owns it."
  - "Versions checked on npm on 2026-12-12: React 19.3.1, @angular/core 22.3.3, Vue 3.5.47 (3.6.0-rc.19 on the rc tag). Angular facts were read on angular.dev at v22.3.3 (releases, zoneless, signals, the v22 event page) and in the v22.3.3 source, where ChangeDetectionStrategy notes that OnPush is enabled by default. Vapor Mode facts come from the Vue 3.6.0-rc.19 CHANGELOG."
  - "The React sample was rendered with React 19.3.1 and the Angular sample compiled with the repo's Angular 21.2.25 compiler in strict template mode; the Vue sample was checked against the Vue 3.5 docs only, because no Vue compiler is installed in the repo."
  - "No benchmark numbers. The only figure-based claim is the 2025 Stack Overflow survey ranking, stated without percentages."
  - "Internal links point to free pages only: js-svelte-runes-vs-react-hooks-vs-vue-refs, vue-reactivity-vs-react-concepts, ngrx-store-vs-component-state-angular-when-to-use and react-state-management-redux."
search_intent: "A candidate expects a theory question comparing frontend frameworks, often phrased as Angular vs React and why, and wants an answer built on how the frameworks work rather than on preference."
reader_promise: "You can explain what Angular, React and Vue each decide for you, how each one updates the screen, where state lives in each, and give a criteria-based answer to Angular or React, with the cost of your pick."
unique_angle: "Current to Angular 22, React 19.3 and Vue 3.5: zoneless by default from v21 and OnPush by default from v22, React Compiler 1.0, and Vapor Mode still in a release candidate, plus a scripted answer that names the cost of the pick."
what_this_adds_beyond_basics: "The facts that make older comparisons wrong today: Angular no longer re-checks the whole app after every event, React Compiler memoizes at build time, Pinia replaced Vuex, and NgRx and Redux are not part of Angular or React."
competitor_query: "angular vs react"
competitor_review_file: "content-reviews/trivia/javascript/js-angular-vs-react-vs-vue.json"
competitor_takeaways:
  - "BrowserStack's guide (updated June 2026) compares the three in tables, gives a when-to-use section for each and a FAQ, and shows how each one is tested."
  - "InfoWorld's comparison (2021) shows a small component in each framework and weighs team familiarity, hiring and project size in its closing advice."
  - "CodeTreatise's Angular vs React interview page gives a 30-second decision framework built on team size, timeline and requirements, with talking points, pitfalls and a migration section."
competitor_gaps:
  - "None of the three mentions signals, zoneless change detection, React Compiler or Vapor Mode, and the two that mention OnPush treat it as an opt-in optimization; their rendering sections describe Angular and React several majors ago."
  - "BrowserStack says Angular updates through the real DOM with a full re-render, lists React 17 and Angular 13 as the latest versions and gives site counts without sources; InfoWorld calls NgRx and Vuex built in and shows Angular 2 and Vue 2 code; CodeTreatise cites unsourced percentages, uses ng build --prod and ReactDOM.render, and its OnPush sample would not compile."
  - "None separates component state, server data and a store, or shows one current component written in all three frameworks."
sources:
  - "https://react.dev/learn/creating-a-react-app"
  - "https://react.dev/learn/render-and-commit"
  - "https://react.dev/blog/2024/12/05/react-19"
  - "https://react.dev/blog/2025/10/07/react-compiler-1"
  - "https://react.dev/blog/2026/09/09/react-19-3"
  - "https://react.dev/learn/typescript"
  - "https://angular.dev/overview"
  - "https://angular.dev/reference/releases"
  - "https://angular.dev/guide/zoneless"
  - "https://angular.dev/guide/signals"
  - "https://angular.dev/guide/signals/resource"
  - "https://angular.dev/events/v22"
  - "https://github.com/angular/angular/blob/v22.3.3/packages/core/src/change_detection/constants.ts"
  - "https://vuejs.org/guide/introduction.html"
  - "https://vuejs.org/guide/extras/rendering-mechanism.html"
  - "https://vuejs.org/guide/extras/reactivity-in-depth.html"
  - "https://vuejs.org/guide/scaling-up/state-management.html"
  - "https://vuejs.org/guide/scaling-up/routing.html"
  - "https://vuejs.org/guide/typescript/overview.html"
  - "https://github.com/vuejs/core/blob/v3.6.0-rc.19/CHANGELOG.md"
  - "https://v2.vuejs.org/eol/"
  - "https://survey.stackoverflow.co/2025/technology"
last_fact_checked_at: "2026-12-12"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

In a phone screen, the interviewer moves from your projects to theory: what are the differences between the frontend frameworks you have used, and would you prefer Angular or React, and why? There is no correct framework to name. The question checks two things: whether you know how each one works, and whether you can choose with reasons that hold up when the interviewer pushes back. An Angular vs React answer built on taste fails both.

# Short Answer

- **React is a UI library.** A component is a function that returns JSX. When its state changes, React calls it again and changes only the DOM nodes that differ. Routing, data loading and forms come from a framework such as Next.js or React Router, or from libraries the team picks.
- **Angular is a full framework.** The router, forms, HTTP client, dependency injection and CLI ship as one versioned set, apps are written in TypeScript, and templates are HTML with Angular syntax. Signals tell Angular what changed; new apps have run without zone.js since v21, and components are OnPush by default since v22.
- **Vue is a progressive framework.** Its core renders HTML-based templates and tracks reactive reads at runtime, and the official Vue Router and Pinia cover routing and shared state.
- **For "Angular or React", answer with criteria:** how long the app will live, how many teams and forms it has, whether server rendering matters, who is on the team and what code already exists. Then pick, and name what the pick costs.

# Deeper Explanation

## What each one decides for you

| Concern | React | Angular | Vue |
|---|---|---|---|
| Routing | A framework (Next.js, React Router) or a library you add | `@angular/router` | Vue Router, the official router |
| Forms | Form actions in React 19, or a library | Reactive, template-driven and signal forms in `@angular/forms` | `v-model`, or a library |
| HTTP and server data | `fetch`, framework loaders, or a library such as TanStack Query | `HttpClient`, and `resource` or `httpResource` for signals | `fetch`, or a library |
| Passing values down the tree | Context | Dependency injection | `provide` and `inject` |
| Shared app state | Context with `useReducer`, or a library such as Redux Toolkit or Zustand | Services that hold signals, or NgRx | Pinia, maintained by the Vue core team |
| Project setup and upgrades | The framework's CLI, or Vite | Angular CLI, with `ng update` code migrations | `create-vue`, built on Vite |

The more a framework decides, the less a team argues about and the more it has to accept. Angular's choices come made and are upgraded together. A React team assembles its own stack, which fits unusual needs but means no two React codebases look quite alike. Vue sits between: an official router and store, with the rest left open.

## How each one updates the screen

- **React re-renders.** A state change calls the component again, and its children too unless they are memoized. React compares the new result with the previous one and touches only the DOM nodes that differ. React Compiler 1.0 (October 2025) adds at build time the memoization teams used to write by hand with `memo`, `useMemo` and `useCallback`.
- **Angular checks bindings.** Templates compile to instructions that update their own bindings. With zone.js, Angular ran a check after every click, timer or response. A signal read in a template marks that view for checking when the signal changes, so Angular knows when to check and where. Zoneless is the default from v21, and from v22 a component without a `changeDetection` setting is OnPush; `ChangeDetectionStrategy.Eager` is the old check-every-time mode.
- **Vue tracks reads.** Reactive objects are Proxies, and refs use getters and setters. While a component renders, Vue records which reactive values it read, and a change re-renders only the components that read it. Rendering goes through a virtual DOM that the compiler annotates, so static parts are skipped. Vapor Mode, an opt-in way to compile components without the virtual DOM, ships in Vue 3.6, which is still a release candidate.

The same search feature built with React hooks, Vue refs and Svelte runes is in [Svelte runes vs React hooks vs Vue refs](/javascript/trivia/js-svelte-runes-vs-react-hooks-vs-vue-refs), and [how Vue differs from React conceptually](/vue/trivia/vue-reactivity-vs-react-concepts) maps one model onto the other.

## Templates or JSX, and TypeScript

- **React** writes markup in JavaScript with JSX: a condition is `&&` or a ternary, and a list is `items.map(...)`. TypeScript is optional and widely used.
- **Angular** writes HTML templates with bindings and built-in control flow such as `@if` and `@for`. The CLI creates TypeScript projects, and components, inputs and dependency injection are all typed.
- **Vue** writes HTML-based templates in single-file components, with `v-if` and `v-for`, and supports JSX for teams that want it. Vue itself is written in TypeScript, and `<script setup lang="ts">` gives typed components.

Templates keep markup close to HTML and give the compiler more to optimize. JSX keeps everything in one language, so a component is just a function you can compose like any other.

## Where state lives, and when a store is needed

Start each piece of state as close to where it is used as you can: `useState` in React, a signal in an Angular component, a `ref` in Vue. When two siblings need it, move it to their parent. When a whole subtree needs it, provide it: Context in React, a service in Angular's injector, `provide` and `inject` in Vue.

Data from the server is a cache, not app state. TanStack Query, framework loaders or Angular's `httpResource` handle loading, errors and refetching, which a store would make you write by hand.

A store earns its place when many distant components change the same data, when you need devtools to see who changed what, or when the update rules are complex enough to want one home. The usual picks are Redux Toolkit or Zustand in React, NgRx in Angular and Pinia in Vue. NgRx and Redux are community projects, not part of Angular or React. Pinia is the store the Vue docs recommend, and Vuex is in maintenance mode. For the Angular side, see [NgRx Store vs local component state](/angular/trivia/ngrx-store-vs-component-state-angular-when-to-use); for React, see [when a React app needs Redux](/react/trivia/react-state-management-redux).

## Team factors

- **Upgrades.** Angular ships a major release every year from v22; until v22 it shipped one every six months. Each major gets 12 months of active support and 12 of long-term support, and `ng update` applies code migrations. React's current major, 19, came out in December 2024, and minor releases since have added features such as stable View Transitions in 19.3. Vue 2 reached its end of life on December 31, 2023, so an app still on it gets no upstream fixes.
- **Long-lived code.** Angular's conventions make two Angular codebases look alike, which helps when people move between teams. React codebases differ in their router, data and state choices, so a new hire learns the stack as well as the library.
- **Hiring.** React was the most used of the three in the 2025 Stack Overflow Developer Survey, with Angular and Vue.js well behind and close to each other. Check job posts in your own market before leaning on that.

# Example

The same small component in each framework shows the template and state differences: a search box that filters a product list.

```jsx
// React 19
import { useState } from 'react';

export function ProductFilter({ products }) {
  const [query, setQuery] = useState('');
  const visible = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul>
        {visible.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </>
  );
}
```

```typescript
// Angular 22: standalone and OnPush by default
import { Component, computed, input, signal } from '@angular/core';

@Component({
  selector: 'app-product-filter',
  template: `
    <input #box [value]="query()" (input)="query.set(box.value)" />
    <ul>
      @for (p of visible(); track p.id) {
        <li>{{ p.name }}</li>
      }
    </ul>
  `,
})
export class ProductFilter {
  readonly products = input.required<{ id: number; name: string }[]>();
  readonly query = signal('');
  readonly visible = computed(() =>
    this.products().filter((p) => p.name.toLowerCase().includes(this.query().toLowerCase())),
  );
}
```

```vue
<!-- Vue 3.5 -->
<script setup>
import { computed, ref } from 'vue';

const props = defineProps({ products: Array });
const query = ref('');
const visible = computed(() =>
  props.products.filter((p) => p.name.toLowerCase().includes(query.value.toLowerCase())),
);
</script>

<template>
  <input v-model="query" />
  <ul>
    <li v-for="p in visible" :key="p.id">{{ p.name }}</li>
  </ul>
</template>
```

React recomputes `visible` on every render unless React Compiler or `useMemo` memoizes it; Angular's and Vue's `computed` recompute only when a value they read changes.

## How to answer "Angular or React, and why"

1. Turn the question into criteria: how long the app lives, how many teams and forms it has, whether server rendering and search traffic matter, what the team knows and what code already exists.
2. Say which framework those criteria favour, in two or three sentences.
3. Name the cost of your pick and how you would contain it.
4. If the question left the team or the product open, ask; the answer may change.

A sample answer: "It depends on the product, so here are my criteria. For a long-lived internal app with many forms and several teams, I'd lean Angular: the router, forms, HTTP and dependency injection come as one versioned set with migrations, and the conventions keep teams consistent. The cost is a steeper start for people new to dependency injection and RxJS. For a public, content-heavy site where server rendering and hiring matter most, I'd lean React with a framework such as Next.js; the cost is that we choose and maintain our own data and state libraries. With an existing codebase, I'd keep its framework and fix the specific pain instead."

| Situation | Lean | Why | Cost to name |
|---|---|---|---|
| A back-office app with dozens of forms, several teams and years of life | Angular | Forms, router, HTTP and dependency injection in one set, `ng update` migrations, one structure across teams | A slower start for people new to dependency injection and RxJS |
| A public site with many pages, server rendering and search traffic | React with Next.js, or Vue with Nuxt | Server rendering handled by the framework, and a large ecosystem | The team picks and maintains its own data and state libraries |
| Interactive widgets added to server-rendered pages | Vue | Can be adopted one page or widget at a time | Two rendering approaches side by side until the move ends |
| An existing app that works | Its current framework | A rewrite stops feature work and rarely pays back on its own | Name the concrete pain you would fix instead |

# Common Pitfall

- Answering with taste. "I just like React more" says nothing about how you decide.
- Quoting facts from before signals. "Angular checks the whole app after every event" describes zone.js; zoneless is the default from v21 and OnPush from v22.
- Saying the virtual DOM makes React fast. It is a way to find what changed, not a speed guarantee; Angular has none, and Vue's Vapor Mode drops it.
- Making speed claims without a measurement or a cited benchmark.
- Calling NgRx or Redux part of Angular or React, or Vuex the current Vue store.
- Ignoring the team and the code that already exist.

# Follow-Up

**"Is the virtual DOM faster than updating the DOM directly?"** Not by itself. It is a way to work out what changed after a component runs again. Svelte, Solid and Vue's Vapor Mode update the DOM nodes that depend on a changed value without diffing a tree, and Angular checks the bindings of the views a signal marked. How fast an app feels depends more on how much code runs again than on the diff.

**"What did signals change in Angular?"** They tell Angular which views depend on a value, which made zone.js unnecessary: new apps are zoneless from v21, and components are OnPush by default from v22. Code that changed a plain field from a timer or a callback and relied on zone.js to refresh the view now needs a signal or `markForCheck()`.

**"Would you migrate an app from one to the other?"** Rarely, and never all at once. If it is worth it, move one route or one micro-frontend at a time behind a shared shell, and keep shipping features while it runs.

**"How do two distant components share state in each?"** A Context provider in React, a service provided in Angular's injector, and `provide` and `inject` or a Pinia store in Vue. Reach for a store library when the update rules get complex.

**"Where do Svelte and Solid fit?"** They update only the DOM nodes that depend on a changed value, with no virtual DOM; the Svelte runes comparison linked above shows the same feature in Svelte, React and Vue.
