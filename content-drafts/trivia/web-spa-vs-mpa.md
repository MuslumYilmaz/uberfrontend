---
title: "SPA vs MPA: single-page app or many pages?"
slug: "web-spa-vs-mpa"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked to compare a single-page app with a multi-page app, and developers who have to choose one of them for a product"
intent: "Say in half a minute who handles a click in an SPA and in an MPA, name what the code of an SPA has to do itself, and choose one for a given product with a reason."
target_words: 2000
primary_keyword: "spa vs mpa"
status: "converted"
notes_for_conversion:
  - "Written on 2027-01-01 for cdn/questions/javascript/trivia.json as a free trivia page. web-csr-vs-ssr says where the HTML is made, react-router-client-side-routing and js-window-history-api how a router works, web-core-web-vitals the numbers LCP and INP, http-caching-basics the cache headers, web-take-over-legacy-app the move without a rewrite. This page links them and repeats none. Only the lines for scroll position and focus after a click stand here with code."
  - "Both sites were built on 2027-01-01 with the same React 19.3.1 components (esbuild 0.28.1, production build) and run with Node.js 22.24.0 and headless Chromium 159.0.8154.112 through Playwright. MPA: the server makes each document with renderToStaticMarkup, and a script of 0.4 KB has the filter and the price. SPA: one HTML file, React, our own short router, the booking form as a part that is loaded later."
  - "Versions of the SPA: the short router and the longer showPage, both line for line as the page prints them, for the bugs and for what happens after a click. Another repaired one (title, focus, scroll position, errors, AbortController, kept data) for the measurements. Their sizes differ by less than 1 KB."
  - "Measurements: a window of 412 by 823 pixels, each site ten times on the slow line and five times on the fast one, in the queue for measurements of this computer, a new browser context for each walk of list, house and booking form. Slow line: 1.6 Mbit/s (Network.emulateNetworkConditions), processor slowed down 4 times (Emulation.setCPUThrottlingRate), 150 ms before the server handles a request. Fast line: 50 Mbit/s, 20 ms, processor not slowed down. Opening the connection is not part of the numbers. Sizes are what the browser received with gzip, response headers included. Times run from the click, or from the start of the first navigation, to the painting of the new heading (Element Timing). The largest difference between two visits of one kind was 36 ms."
  - "The pages are small and have no pictures. The pictures would be the same in both sites."
  - "Loading ahead: speculation rules with prefetch and the eagerness moderate, a window of 1000 by 700 pixels, no slow line, seven visits each, the mouse 0.7 seconds on the link before the click. The heading came after 30 ms instead of 186 (medians). The delivery type of the navigation was navigational-prefetch. Prerendering did not start under Playwright, so the page gives no number for it."
  - "The list again, by its link in the header: seven visits each on the slow line. The MPA asked for the document, the repaired SPA showed the kept list without a request. Kept data can be old, the page does not go into this."
  - "Back in the MPA: Playwright switches the bfcache off, so we removed its flag. The page came back with persisted true. Its WebSocket was still open at the server while the page was in the bfcache, and closed when we came back (code 1006). Without the bfcache, the socket closed at the click (code 1001)."
  - "Back in the SPA: Chromium restored the scroll position in the short router when the list came after 0.15, 0.6 and 2 seconds. With a Loading text first, the page stayed at the top. Firefox and Safari were not run."
  - "The loading sign and the Stop button belong to the window of the browser. A browser without a window does not show them, so this cell rests on general knowledge."
  - "No white screen: 1.5 and 0.15 seconds of waiting, screencast of the DevTools protocol, no frame had more than 1 percent white pixels. Chrome calls this paint holding (developer.chrome.com, search excerpt)."
  - "The longer showPage drops an old answer and an old error: a slow request that ended with 500, with 404 or without an answer, and a quick later one. Without the check, the error page replaced the right page."
  - "Why Loading loses the scroll position: Chromium gave up only when the page during the wait had nothing to scroll. With a page of 900 pixels or more in a window of 823, the old position came back when the list was there."
  - "What keeps a page out of the bfcache in Chromium 159: of eight things tried (nothing, an unload listener, no-store, an open WebSocket, both together, a running request, a playing sound, an open IndexedDB), only no-store together with an open WebSocket did. Firefox and Safari were not run. web.dev and developer.chrome.com say that others are stricter (search excerpts)."
  - "A missing part: with a router that changes the address only after loading, location.reload() loaded the old page again. location.assign(url) opened the new one. On the page, the button of the error page does this: with the printed code, the form came up once the new document named a file that was there. The router for this was written for the test. That libraries change the address late was read in @angular/router (urlUpdateStrategy, default deferred), for React Router and Vue Router it is general knowledge."
  - "With the printed router, a click on a link with a # inside the page is done by the browser, which also fires popstate. So showPage asks for the same page once more. Nothing changes on the screen."
  - "Cross-document view transitions: run in Chromium (pagereveal has a viewTransition only with the rule)."
  - "developer.mozilla.org, developer.chrome.com, web.dev, nextjs.org, reactrouter.com, docs.astro.build, developers.google.com and greatfrontend.com cannot be opened from the work machine. These statements rest on search excerpts: view transitions in Firefox 162, released on 8 December 2026 (MDN release notes, and news of the release on the same day), in Chrome and Edge 126 and Safari 18.2 (developer.chrome.com), speculation rules with limited availability (MDN) and partly in Firefox since 161 (caniuse), ScrollRestoration in React Router (reactrouter.com), Google running JavaScript and not all bots doing it (Google Search Central), soft 404 and noindex in single-page apps (Google Search Central), first page from the server and later clicks in the browser (nextjs.org, reactrouter.com), ClientRouter (docs.astro.build), silence of screen readers after a route change (bbc.github.io/gel, nuxt.com)."
  - "The exercise was tried: with the position in sessionStorage, the sound was silent between two pages for 147 ms (median of five) with 150 ms before each answer."
search_intent: "A frontend candidate is asked to compare a single-page application with a multi-page application, and wants to name the real difference, the advantages and disadvantages of an SPA, and a reason for a choice."
reader_promise: "You can say in half a minute who handles a click in an SPA and in an MPA, name what your code has to do in an SPA, and choose one for a given product with a reason."
unique_angle: "The same small site was built as an MPA and as an SPA. We followed one click in both, measured requests, bytes and times, and made the bugs of a short router happen."
what_this_adds_beyond_basics: "What a short comparison leaves out: SPA or MPA is not the same question as CSR or SSR, the Back button is often better in an MPA, the saved bytes do not pay for the script of a small site, and which bugs appear when a click no longer loads a document."
competitor_query: "spa vs mpa interview question single page application advantages and disadvantages"
competitor_review_file: "content-reviews/trivia/javascript/web-spa-vs-mpa.json"
competitor_takeaways:
  - "GeeksforGeeks compares both in ten points, from architecture to offline use, and says when to choose each."
  - "GreatFrontEnd says that the defining thing of an SPA is navigation in the browser, not an empty first answer, and explains how to make one ready for search engines."
  - "MDN defines the SPA in one paragraph and names its prices: search engines, state, navigation and measuring."
competitor_gaps:
  - "The GeeksforGeeks page has no code and no number, calls each click of an MPA a full reload and does not mention title, focus, the bfcache or an old tab after a release."
  - "The excerpts of the GreatFrontEnd answer are about search engines and show no click that is followed in both."
  - "The MDN entry is a definition and does not help with the choice."
sources:
  - "https://developer.mozilla.org/en-US/docs/Glossary/SPA"
  - "https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API"
  - "https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/162"
  - "https://developer.chrome.com/docs/web-platform/view-transitions/cross-document"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API"
  - "https://web.dev/articles/bfcache"
  - "https://developer.chrome.com/blog/paint-holding"
  - "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"
  - "https://developer.chrome.com/docs/web-platform/bfcache-ccns"
  - "https://reactrouter.com/components/scroll-restoration"
  - "https://vite.dev/guide/troubleshooting"
  - "https://docs.astro.build/en/guides/view-transitions/"
  - "https://nextjs.org/docs/app/getting-started/linking-and-navigating"
  - "https://reactrouter.com/start/rendering"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question comes as "SPA vs MPA", "What is a single-page application?" or "What are the advantages and disadvantages of an SPA?" The usual next steps are search engines, what goes wrong in an SPA, and which one you would take for a given product.

# Short Answer

The question is who handles a click on a link.

- **MPA**, multi-page app: the browser does it. It asks for a new HTML document, and the old page goes away.
- **SPA**, single-page app: your code does it. It stops the browser, changes the address with the [History API](/javascript/trivia/js-window-history-api) and puts the new page into the same document.

**Advantages of an SPA:** state, open connections and a playing sound can survive the click. A link to a page whose data is still in memory can show it at once.

**Disadvantages:** the first page usually needs more JavaScript. And your code must do what the browser does in an MPA: title, focus, scroll position, loading sign and errors.

I take an SPA when people jump for hours between screens that share data. I take an MPA for pages that people find, read and leave. One site can have both.

# Example

## SPA or MPA says nothing about who makes the content

Who makes the content of the first page is a second question. In **CSR**, client-side rendering, the server sends an almost empty document, and the browser makes the content. In **SSR**, server-side rendering, [the server makes it](/javascript/trivia/web-csr-vs-ssr). All four pairs exist:

*One example for each pair.*

| Who handles the next click? | The first document is almost empty (CSR) | The first document has the content |
|---|---|---|
| **Your code: SPA** | A React app made with Vite and a router | Next.js: the server sends the first page, then its `Link` takes over |
| **The browser: MPA** | Vite with several HTML files: each page is a small React app of its own | A WordPress blog, or Astro with its default settings |

## Example: one click, followed in both

The site of a forest hotel has a list of 24 tree houses, a page for each house and a booking form. We built it twice with the same React 19.3 components. In the SPA, React runs in the browser. In the MPA, it runs only on the server, and a few lines of plain JavaScript filter the list. The link is the same:

```html
<a href="/houses/rowan">Rowan</a>
```

For this click, the MPA needs nothing more. The SPA needs a router:

```jsx
document.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !isPlainClick(event, link)) return; // leave it to the browser
  event.preventDefault(); // the browser loads nothing
  history.pushState(null, '', link.href); // the new address. This fires no popstate
  showPage(true);
});

window.addEventListener('popstate', () => showPage(false)); // Back, Forward and # links

async function showPage(byClick) { // byClick is for the next part
  const page = await load(location.pathname + location.search); // asks the server for JSON
  root.render(<Page {...page} />); // React changes the same document
}

showPage(false); // the first page
```

`isPlainClick` is false for a click with Ctrl, Cmd, Shift or Alt, for links with a `#` or a `target`, for downloads and other sites. `load` gets the data, and the code of the form when it is needed. It throws for a status such as 404 or 500.

We clicked on "Rowan", far down in the list, in Chromium 159, the base of Chrome:

*Real routers do some of this for you.*

| After the click | MPA: the browser | SPA: the short router |
|---|---|---|
| Request | The new document, 1.1 KB | The data, 0.7 KB |
| A variable, a playing sound, an open WebSocket | The new page starts without them | All three go on, as they live outside of the page component |
| Title | The new one | Still the old one |
| Scroll position | At the top | Not at the top. The new page is shorter, so we saw its end |
| Focus: the next press of Tab goes to | The first link of the page | "Book this house", in the middle. Chromium goes on from where the old content was |
| During the wait | The browser shows that it loads, with a Stop button | Nothing |
| The server is down | The browser's error page. A reload tries again | The old page under the new address. The error is only in the console |
| Back | The old page comes from memory, with its filter, scroll position and focus. No request | The list is asked for again. It is scrolled as before, but the filter is off |

**Why was Back so good in the MPA?** The browser can keep a page for some time, in the **back/forward cache** (bfcache). Even our variable was back, and so was a name in the form. Only the sound was paused, and the WebSocket was closed. Which pages stay out of this cache depends on the browser. In our test, it took both: `Cache-Control: no-store` and an open WebSocket.

**Why was the filter off in the SPA?** It was the state of a component, and React drops it with the component. Keep what must survive in the address, in a store, or in a component around all pages. From one house to the next, the same component stays, and so does its state. In a version with photos, Owl was at photo 3, so Jay started at photo 3 too. `key={house.id}` repairs this.

## What your code must do after the click

This `showPage` replaces the one above:

```jsx
let newest = 0;

async function showPage(byClick) {
  const mine = ++newest;
  let page;
  try {
    page = await load(location.pathname + location.search);
  } catch {
    page = failedPage; // with a title, an h1 and a button to try again
  }
  if (mine !== newest) return; // a later click has won, also over an error
  flushSync(() => root.render(<Page {...page} />)); // from react-dom: now the page is in the DOM
  document.title = `${page.title} | Forest hotel`;
  if (!byClick) return; // after Back, the browser usually restores the position
  const heading = document.querySelector('h1');
  heading.tabIndex = -1; // it can take the focus, but Tab does not stop here
  heading.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
```

Without `flushSync`, `querySelector` still found the old heading.

A screen reader normally reads the heading aloud when it gets the focus. Else, it often says nothing after the click. After Back, focus the link that was clicked, as the MPA does. During the wait, show a bar above the old page.

Check which part [your router](/react/trivia/react-router-client-side-routing) does. React Router sets the scroll position only with a data router and `<ScrollRestoration />`, and leaves the focus to you.

# Deeper Explanation

## The bugs of an SPA

- **Back lands at the top.** The browser tries to restore the scroll position. In Chromium this worked when the old page stayed during the wait. It failed when our router showed only "Loading", because that page had nothing to scroll. It is safer to keep the list in memory and draw it at once.
- **The slower answer wins.** With the short router, we clicked on Owl, and then on Jay. Jay came first, and then Owl replaced it, under the address of Jay. The longer `showPage` drops old answers and old errors with `mine !== newest`. An `AbortController` can cancel the old request too, but it does not stop an `import()`.
- **Old timers go on.** Each house page asked for the weather twice a second. After ten houses, the SPA sent 60 requests in 3 seconds, and the MPA 6. A new document ends or pauses old timers. In an SPA, each page has to stop its timers, listeners and connections, or memory grows too. In React, use cleanup functions.
- **An old tab after a release.** A release often deletes the old script files. Then somebody clicks on "Book this house" in a tab from yesterday, and the `import()` of the form fails. Keep the old files for some days. And let the button on the error page load the address as a document, with `location.assign(url)`. The new HTML has the new file names, if the browser [asks for it again](/javascript/trivia/http-caching-basics) at each load. `location.reload()` is not enough for routers that change the address only after loading.
- **404 for a real page, 200 for a wrong one.** A server that sends only files has none for `/houses/rowan`, so a reload there gives 404. Without SSR, it must send the HTML of the app for each address. Then a house that does not exist gets status 200: Google calls this a soft 404. Let the server check the address, or keep the error page out of the search with a `noindex` tag.
- **Visits are missing in the statistics.** A script that counts at loading counted three pages in the MPA and one in the SPA. Count after each change of the page, with the new title.

## What we measured

*Medians (the middle values) of ten visits, Chromium 159 on Linux, like a slow phone: 1.6 Mbit/s, processor slowed down 4 times, 150 ms before each answer. The SPA is a repaired version of the short router. "Seen" is the time until the new heading. Sizes are compressed, without pictures.*

| Page | MPA, content from the server | SPA with CSR |
|---|---|---|
| 1. The list. A short visit ends here | 3 requests, 3.7 KB, seen after 0.39 s | 5 requests, 75.6 KB, seen after 1.02 s |
| 2. One house | 1 request, 1.1 KB, 0.24 s | 1 request, 0.7 KB, 0.23 s |
| 3. Its booking form | 1 request, 0.8 KB, 0.25 s | 2 requests, 0.9 KB, 0.23 s |
| All three | 5.6 KB | 77.2 KB |

- **Who reads one page pays for React too.** 72 KB of the SPA are React and our code. Its first heading came 0.6 seconds later.
- **New pages were not clearly faster in the SPA.** Both sites wait for the server.
- **The SPA is fast with data that it already has.** On the same slow line, we went from a house to the list again. The MPA asked the server and needed 0.26 seconds. The SPA had kept the list and needed 0.05.
- **The SPA does not save traffic here.** It loads 0.4 KB less for a house, but 72 KB more for the first page.
- **The late first page comes from CSR, not from the SPA.** With SSR, people should see it about as early as in an MPA. We did not measure this. The number for it is [LCP](/javascript/trivia/web-core-web-vitals), the time until the largest part is painted.

## What has changed

- **View transitions between documents.** An MPA can now fade from page to page, with one CSS rule in both pages: `@view-transition { navigation: auto; }`. It works in Chrome and Edge since version 126, in Safari since 18.2 and in Firefox since 162 (MDN, December 2026).
- **Speculation rules.** A list in the page tells the browser which pages it may load ahead. Our MPA fetched a house while the mouse was on its link, so the click did not wait for the server. So far, this is mainly for Chrome and Edge.
- **Frameworks that do both.** Next.js, and React Router with a server, send the first page as HTML and handle later clicks in the browser. An Astro site is an MPA until you add its router, `ClientRouter`.

## How to choose

How long do people stay? What must survive a click? Do they come from a search?

*Three products, three decisions.*

| Product | Decision | Reason |
|---|---|---|
| An internal tool, used by 40 people all day | SPA | Hundreds of clicks a day, between screens that share the same data. Filters and half-finished work can stay in a store. Save the work in `sessionStorage` too, because a new document empties the store |
| The help pages of a shop | MPA | People come from a search, read one page and leave. Title and Back work without any code, and the server sends a real 404 |
| A shop with a small account area | MPA for both | The shop pages need no framework in the browser. Orders and addresses are a few lists and forms. If the account grows into a tool, it can become an SPA under `/account` |

# Common Pitfall

**"An SPA is faster."** Without SSR, its first page usually comes later. Later clicks are clearly faster when the data is already there, or when the MPA would run a lot of script again.

**"An SPA is bad for SEO."** The click does not matter to a search engine. Google runs JavaScript, but not all crawlers do. So what counts is the HTML of each address, a real `<a href>` and the right status code.

**"An MPA loads everything again with each click."** In our test, a click loaded one document. The CSS and the script came from the cache, but the script ran again. There was no white screen: Chromium kept the old page until the new one had something to show.

**"An MPA cannot keep state."** It can, in the address, in a cookie, in `sessionStorage` or on the server. After a click, only what lives in memory is gone.

# Follow-Up

**"How do you move from one to the other?"** One area at a time, [not with a rewrite](/javascript/trivia/web-take-over-legacy-app). In an MPA, one area becomes an app with its own router. In an SPA, the router leaves the links to the new area to the browser.

**"When does an MPA stop being enough?"** When something must go on during a click, such as a call, a player or an upload.

# Takeaway

An SPA keeps the page alive between clicks. In return, your code has to do the work of the browser.

# Incident Card

**The Voice in the Old Mill.** A mill is a museum now. Its site has 400 pages, and each one is a document. Most visitors come from a search and read one page. Twelve pages are the audio tour, one page for each room. One long recording leads through all twelve rooms. Today, it stops at each click on "Next room". It should go on without a gap. What do you change?

- Rewrite the whole site as one React app with a router. After that, the recording goes on from page to page.
- Keep the documents. A script stores the position of the recording in `sessionStorage`, and the next page starts it again at the same place.
- Turn only the twelve rooms into an app with its own router. The player stays outside of the room that changes. (correct)

Not quite. A new document always ends the sound, so a stored position still leaves a gap. One app for all 400 pages would work, but most visitors read one page and would load it for nothing. Reread Likely follow-ups.
