---
title: "What is the entry point of a React app, and how do you add React to an existing page?"
slug: "react-entry-point-createroot"
family: "trivia"
tech: "react"
audience: "Frontend candidates who are asked how a React app starts, and engineers who add React to a page that a server renders"
intent: "Say which file starts a React app and what App.js has to do with it, know what a root does in four cases, and add one React component to a page from JSP or Handlebars."
target_words: 1200
primary_keyword: "react entry point"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-25 into cdn/questions/react/trivia.json as a free trivia page, and revised after three rounds of readers."
  - "Every code block was run in Chromium, read from the shipped entry, with React 19.3.1 and 18.3.1 in development and production builds, the last time on 2026-12-26 (UTC). The template was rendered with Handlebars 4.7.10 in Node.js, with a title that contains quotes and tags and a reader name that contains a script tag. The build config was run as it stands with Vite 8.4.6, and with the older option name from its comment with Vite 7.3.8, and the file it writes was used on the same page. The runs cover a request that works, one that the server refuses, one that ends on a login page, one without a connection, the token in the header, a double click, the keyboard focus after Enter, old code that replaces the list, sorts it or adds a book, also while a request runs, and the number of roots that are alive afterwards."
  - "The sentences on JSP were run in an embedded Tomcat 10.1.34 with the Jakarta Standard Tag Library 3.0.1: the visible title and the attribute, each with and without fn:escapeXml, and the Java call from the comment in the JSON block."
  - "Also tried in Chromium with both versions of React: createRoot without an element, with a list and with a real jQuery object, and the text of the error in both kinds of build; a script in the head with and without defer; a second createRoot on one element, while the first root has a timer, changes a text, adds an element at the end, adds one before another or removes one; render twice on one root, also with a changed start value, with a new key and with a prop left out; unmount after the element was removed; seven kinds of updates after other code overwrote the inside of the element, each followed by unmount and a new root; document.body as the element; where React listens for events; an error in one of two roots; context, a store and portals across roots; a custom element that owns its root, when old code replaces or moves it; events sent with jQuery 3.7.1 and 4.1.0; and the incident card with short timers and the repair of each option."
  - "After other code has overwritten the inside of an element, unmount can fail with a NotFoundError, because the elements it wants to remove are gone. In React 19.3.1 the call returns and the error goes to the window. In React 18.3.1 the call throws it. In both, the cleanups ran, the element was empty, and a new root worked."
  - "Tried with both versions of Vite: what the script tag of index.html loads from the dev server and after a build, CSS from the component with and without a link in the template, the CSS of the old page, CSS Modules, the manifest, and the built file loaded as a module and with defer."
  - "React without a build was tried with the React 19 modules from a local server in place of a CDN, and with the script tag files of React 18.3.1. No CDN was opened from the session."
  - "Tried without the replacement: raw JSON in a script tag runs the script in the name, with Handlebars and with JSP; HTML-escaped JSON cannot be parsed."
  - "The size of almost 70 kB is React 19.3.1 and react-dom alone after gzip: 67,155 bytes when built with Vite 8.4.6, and 68,814 bytes with Vite 7.3.8."
  - "react.dev could not be opened from the session, and the other websites were not tried. The pages of react.dev, vite.dev, nextjs.org, developer.mozilla.org, api.jquery.com, the HTML standard, OWASP, Spring Security, Handlebars and the Jakarta Standard Tag Library were read as source files in their GitHub repositories, and Create React App and the start of Next.js as source code."
  - "Internal links point to free pages only: js-deferred-scripts, react-17-whats-new, react-18-whats-new, react-strictmode-double-invoke-effects, react-error-boundaries-what-they-solve, js-blank-page-on-load, html-data-attribute, js-escape-vs-sanitize, js-memory-leaks-common-sources, react-ssr-hydration, react-state-management-redux and react-portals."
search_intent: "A frontend candidate wants to know which file starts a React app, what App.js has to do with it, and how to put a React component into a page that a server renders."
reader_promise: "You can say how index.html, the entry file and App work together, and describe step by step how one React component gets onto a page from JSP or Handlebars."
unique_angle: "Two calls answer both questions, and the example, a Handlebars page with React buttons and an old script, was run in Chromium with React 19.3.1 and 18.3.1."
what_this_adds_beyond_basics: "What the reference pages leave to the reader: the same two calls in a new app and on a page from JSP or Handlebars, what becomes of the state in four cases, how a value from a user gets safely into the first data, and what happens when old code changes the page behind the back of React."
competitor_query: "react entry point"
competitor_review_file: "content-reviews/trivia/react/react-entry-point-createroot.json"
competitor_takeaways:
  - "The React reference explains createRoot, render and unmount exactly, with live examples and a list of the usual error messages, and a second page shows how to add React to an existing page."
  - "The React Project Book walks through index.html and src/index.js step by step and ends with a diagram of the start."
  - "The question list by sudheerj names the methods of react-dom and has separate answers on hydration, portals, Strict Mode and error boundaries."
competitor_gaps:
  - "The React reference does not say what a second createRoot on one element does, or what happens when other code overwrites what is inside the element of a root, and its examples get no data from a server."
  - "The React Project Book stops at the start of a new app: nothing on a missing element, on other tools or on an existing page."
  - "The question list has no question on the entry point, and its answers on react-dom still name four methods that React 19 removed."
sources:
  - "https://react.dev/reference/react-dom/client/createRoot"
  - "https://react.dev/reference/react-dom/client/hydrateRoot"
  - "https://react.dev/learn/add-react-to-an-existing-project"
  - "https://react.dev/reference/react/StrictMode"
  - "https://react.dev/reference/react-dom/createPortal"
  - "https://react.dev/reference/react/useState"
  - "https://react.dev/learn/preserving-and-resetting-state"
  - "https://react.dev/blog/2024/04/25/react-19-upgrade-guide"
  - "https://react.dev/blog/2025/02/14/sunsetting-create-react-app"
  - "https://vite.dev/config/build-options"
  - "https://vite.dev/guide/backend-integration"
  - "https://vite.dev/guide/features"
  - "https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react"
  - "https://github.com/facebook/create-react-app/blob/main/packages/react-scripts/config/paths.js"
  - "https://github.com/facebook/create-react-app/blob/main/packages/cra-template/public/index.html"
  - "https://github.com/vercel/next.js/blob/canary/packages/next/src/client/app-index.tsx"
  - "https://nextjs.org/docs/app/api-reference/file-conventions/layout"
  - "https://nextjs.org/docs/pages/building-your-application/routing/custom-document"
  - "https://html.spec.whatwg.org/multipage/scripting.html"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes"
  - "https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent/CustomEvent"
  - "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/dispatchEvent"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Response/redirected"
  - "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-disabled"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control"
  - "https://api.jquery.com/trigger/"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html"
  - "https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html"
  - "https://handlebarsjs.com/guide/expressions.html"
  - "https://github.com/jakartaee/tags/blob/main/spec/src/main/asciidoc/jakarta-stl.adoc"
last_fact_checked_at: "2026-12-25"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "What is the entry point of a React app?", and the next one can be about the content of `app.js`. On an older site, it is a task: a server renders the page with JSP or Handlebars, and it should get one React component.

# Short Answer

**The entry point.** The page loads the entry file with a script tag. The file takes one element of the page, calls `createRoot` on it and renders `<App />` into it. `app.js` is not the entry point: it holds the top component, which the entry file renders.

**An existing page.** Put an empty element into the template. Load a script that creates a root on it and renders one component. React does not notice when other code removes the element. That code must tell your script, or a custom element notices it for you.

# Deeper Explanation

## The React entry point: from index.html to App

```html
<!-- index.html -->
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
```

```jsx
// src/main.jsx: the entry file
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

const element = document.getElementById('root');

createRoot(element).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

1. The script tag loads the entry file. A browser cannot read JSX, so Vite translates the file first. The build replaces the tag with one for the built file.
2. A module script runs after the whole HTML is read, like one with [`defer`](/javascript/trivia/js-deferred-scripts), so the `div` is already there. `createRoot` connects React with it, [listens for events there](/react/trivia/react-17-whats-new) and returns a root.
3. `render` says what to show. React calls `App` and puts the result into the `div`. From now on, React manages everything inside it.

Older code has one call instead of two: `ReactDOM.render(<App />, element)`. React 19 removed it. `createRoot` came with [React 18](/react/trivia/react-18-whats-new).

## What is in app.js?

`App.js` or `App.jsx` exports the top component. Often it holds the header, the routes, and state that several screens need. It is a separate file, because importing the entry file starts the whole app, for example in a test. So keep other components and business rules out of the entry file too.

*To find the entry file in another project, search for createRoot, hydrateRoot or ReactDOM.render.*

| Tool | HTML page | Entry file | Top component |
|---|---|---|---|
| Vite | `index.html` | `src/main.jsx` (`.tsx` in TypeScript) | `src/App.jsx` |
| Create React App (deprecated) | `public/index.html`. The build adds the script tag | `src/index.js` | `src/App.js` |
| Next.js | None. `app/layout.js` or `pages/_document.js` returns `<html>` and `<body>` | None. Next.js calls `hydrateRoot` itself | `app/layout.js` or `pages/_app.js` |

## What stands around App

- **`StrictMode`:** extra checks during development, for example [effects run twice](/react/trivia/react-strictmode-double-invoke-effects) at the start. It does nothing in production.
- **Providers:** components that give data to everything inside them, such as the router or the theme. A provider that only one screen needs belongs around that screen.
- **An [error boundary](/react/trivia/react-error-boundaries-what-they-solve):** without one, an error during rendering removes the whole app from the page.

## One element, one root

*React 18 and 19 do the same here.*

| What you do | What happens | State |
|---|---|---|
| `createRoot`, but the element is missing | React throws `Target container is not a DOM element.`, in production `Minified React error #299`. The id is wrong, or the script ran too early | None |
| `render` again on the same root | React updates the page with the new props | **Stays**, as long as the same component is in the same place |
| `createRoot` again on the same element | You see the new components, but the old ones still run and can change or empty the element. Only a development build warns you | Starts from zero |
| `unmount`, then a new root | React removes its elements and runs the cleanup of every effect | Starts from zero |

So give an element only one root at a time. Keep the root in a variable for a later `render` or `unmount`.

If a page stays empty without an error, there are [other reasons](/javascript/trivia/js-blank-page-on-load).

# Example

## Example: a React button on a page from the server

A library shows its books on a page that the server renders with Handlebars. Every book gets a React button to reserve it. The plan:

1. Put an empty element into the template, with the data the component needs.
2. Write an entry file that creates a root on each of these elements and renders the component into it (mounting).
3. Build this file and load the result with `type="module"`. It then runs when the elements exist, and its variables stay inside the file.
4. Let the component report a change through a prop. The entry file then sends an event to the old code of the page or calls one of its functions.
5. Let the old code send an event after it has changed the list. The entry file then unmounts the roots of removed elements and creates roots for new ones.

```html
<!-- books.hbs: the server renders this page -->
<p id="notice" role="status"></p>

<ul id="books">
  {{#each books}}
    <li>
      {{title}}
      <div class="reserve" data-id="{{id}}"
           data-title="{{title}}" data-reserved="{{reserved}}"></div>
    </li>
  {{/each}}
</ul>

<script type="application/json" id="reader">{{{readerJson}}}</script>
<script defer src="/page.js"></script>
<script type="module" src="/assets/reserve.js"></script>
```

```jsx
// src/ReserveButton.jsx
import { useState } from 'react';

export function ReserveButton({ id, title, reader, startReserved, onReserved }) {
  const [status, setStatus] = useState(startReserved ? 'reserved' : 'free');
  const locked = status === 'sending' || status === 'reserved';

  async function reserve() {
    if (locked) return; // aria-disabled alone does not stop a click
    setStatus('sending');
    const saved = await fetch(`/books/${id}/reserve`, {
      method: 'POST',
      headers: { 'X-CSRF-Token': reader.csrfToken },
    }).then(
      // After a redirect to the login page, ok is also true
      (answer) => answer.ok && !answer.redirected,
      () => false // no connection
    );
    setStatus(saved ? 'reserved' : 'failed');
    if (saved) onReserved();
  }

  const label = {
    free: `Reserve ${title}`,
    sending: `Reserving ${title}`,
    failed: `Failed. Reserve ${title} again`,
    reserved: `Reserved for ${reader.name}`,
  }[status];

  // With disabled, the button would lose the keyboard focus
  return <button type="button" aria-disabled={locked} onClick={reserve}>{label}</button>;
}
```

```jsx
// src/reserve.jsx: the entry file of this page
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ReserveButton } from './ReserveButton.jsx';

const list = document.getElementById('books');
const reader = JSON.parse(document.getElementById('reader').textContent);
const roots = new Map(); // each element with its root

function mount(element) {
  const { id, title, reserved } = element.dataset;

  function tellPage() {
    list.dispatchEvent(new CustomEvent('book:reserved', { detail: { title } }));
  }

  const root = createRoot(element);
  root.render(
    <StrictMode>
      <ReserveButton
        id={id}
        title={title}
        reader={reader}
        startReserved={reserved === 'true'}
        onReserved={tellPage}
      />
    </StrictMode>
  );
  roots.set(element, root);
}

function updateRoots() {
  for (const [element, root] of roots) {
    if (!element.isConnected) { // no longer on the page
      root.unmount();
      roots.delete(element);
    }
  }
  for (const element of list.querySelectorAll('.reserve')) {
    if (!roots.has(element)) mount(element);
  }
}

updateRoots();
list.addEventListener('books:changed', updateRoots);
```

```javascript
// vite.config.js: builds dist/assets/reserve.js, served as /assets/reserve.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: { // up to Vite 7: rollupOptions
      input: 'src/reserve.jsx', // this page has no index.html
      output: {
        entryFileNames: 'assets/[name].js', // the name that the template loads
        assetFileNames: 'assets/[name][extname]', // the same for CSS
      },
    },
  },
});
```

```javascript
// page.js: the old code of this page, without React
const books = document.getElementById('books');

books.addEventListener('book:reserved', (event) => {
  const notice = document.getElementById('notice');
  notice.textContent = `You reserved ${event.detail.title}.`;
});

// Called by the topic menu with new <li> elements, escaped by the server
function showBooks(html) {
  books.innerHTML = html;
  books.dispatchEvent(new Event('books:changed')); // calls updateRoots
}
```

- An element that stays keeps its root, so a running request or an error message is not lost when books are added. The old code must not change what is inside such an element.
- If the component imports CSS, the template also needs a `<link rel="stylesheet">` for `assets/reserve.css`. The CSS of the old page reaches your button too. In a file named `button.module.css`, Vite makes the class names unique.
- The file names never change. Send the header `Cache-Control: no-cache`, so that the browser asks for a new version each time. Or keep Vite's changing names, set `build.manifest: true`, and look them up in `dist/.vite/manifest.json`.

## How the first data gets in

- **In a [data attribute](/html/trivia/html-data-attribute):** for a few values of one element. The HTML escaping of the template is enough, if the value stands in quotes. Your script always gets text, so `"false"` is not `false`.
- **As JSON in a script tag:** for lists, numbers, or data that several roots use. With `type="application/json"`, the browser does not run it.

The browser ends a script tag at the first `</script>`, even in the middle of a text. If a user takes the name `</script><script>alert(1)</script>`, the first part closes your tag, and the rest runs as code. So write every `<` as `\u003c`, which `JSON.parse` turns back. Do not use HTML escaping here: it also changes the quotes, and `JSON.parse` fails.

```javascript
// On the server: only the fields the page needs, safe for a script tag
const json = JSON.stringify({ name: reader.name, csrfToken });
const readerJson = json.replace(/</g, '\\u003c'); // Java: json.replace("<", "\\u003c")
```

The CSRF token proves that a POST comes from your page. Many servers refuse one without it.

Handlebars [escapes](/javascript/trivia/js-escape-vs-sanitize) `{{title}}` and prints `{{{readerJson}}}` as it is. JSP escapes nothing in `${...}`. There, write `${fn:escapeXml(book.title)}`, in the text and in the attribute.

## When the old code changes the page

- **The old code removes or replaces your element.** The button is gone, but its component still runs, with its timers, subscriptions and listeners: [a memory leak](/javascript/trivia/js-memory-leaks-common-sources). You can still call `unmount` afterwards.
- **The old code overwrites what is inside your element.** The changes of React stay invisible, or appear next to the HTML of the old code. At worst, the browser throws an error, and your component ends. Call `unmount` here too. It runs the cleanups and empties the element, so a new root can start. It can cause a `NotFoundError`: React 19 only reports it, but React 18 throws it at your call. So put `unmount` into `try/catch`.

The rule: the template owns the element, React owns what is inside.

## createRoot or hydrateRoot?

`createRoot` is for an element that is empty or holds plain HTML from a template, because the first render replaces what is inside. `hydrateRoot` is for HTML that React made on the server: it keeps those elements and [adds the event handlers](/react/trivia/react-ssr-hydration).

# Common Pitfall

- Passing a list or a jQuery object to `createRoot`. It needs one element, for example `$('.reserve')[0]`.
- Creating the root on `document.body` of an old page. The first render removes the whole page.
- Sending your own events with jQuery's `.trigger()`. They do not reach listeners added with `addEventListener`. Use `dispatchEvent`.

# Follow-Up

**"How does the old code give a component new data?"** It sends an event, and the entry file calls `render` again on the root of this element. Pass all props, because React does not keep the ones you leave out. But `useState(startReserved)` reads the prop only once, at the start. So use the prop directly, or give the component a new `key`: then it starts from zero.

**"Two components on the page need the same data. How do they share it?"** A provider only reaches the components in its own root. Keep the data in [a store](/react/trivia/react-state-management-redux), an object outside React that both import. Put both into one build, or each gets its own copy. Or use one root and [portals](/react/trivia/react-portals), which show a component in another element of the page. With several roots, an error in one leaves the others alone.

**"The old code replaces HTML in twenty places. How do you unmount every root?"** With a custom element, an HTML tag of your own such as `<reserve-button>`. The browser calls its `connectedCallback` when it enters the page and its `disconnectedCallback` when it leaves. Create the root in the first and unmount it in the second. But sorting a list moves the element: both run, and the state is lost.

**"Our old page has no build. Can we still use React?"** For a trial, yes. A module script can import React from a CDN, a public server for packages. You then write `createElement` instead of JSX. Files for a plain script tag exist only up to React 18. For more than a trial, add a small build.

**"Is React worth it for one button?"** Rarely. React 19 and react-dom alone are almost 70 kB to download, already compressed. It pays off when more components follow.

# Incident Card

**The List That Keeps Asking.** In a list from the server, a React component under each book asks every ten seconds how many copies are free. The cleanup of its effect clears the timer. When the topic changes, old code replaces the list and then sends one event. On this event, the entry file creates a root for each new element and stores the roots in a variable. Requests for earlier books still go on. What is the right repair?

- Call render() once more on the old roots after the list is replaced. React then sees that their elements are gone and runs the cleanups.
- Send the event before the list is replaced, and change nothing else. A root can no longer be unmounted once its element is gone.
- Call unmount() on the old roots before the variable gets the new ones. React does not notice by itself that their elements are gone. (correct)

Not quite. One more render() only updates the old components. And a root can still be unmounted after its element is gone. An earlier event would give the old list second roots and the new list none. Reread When the old code changes the page.
