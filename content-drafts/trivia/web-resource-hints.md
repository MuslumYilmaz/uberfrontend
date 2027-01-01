---
title: "Resource hints: what do preload, prefetch, preconnect and dns-prefetch do?"
slug: "web-resource-hints"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked which hints a page can give the browser, and developers who want to know which of them their page needs"
intent: "Say in half a minute what preload, preconnect, dns-prefetch and prefetch do, name the price of each, and write the head of a page with a font, a large photo and a script from another origin."
target_words: 1900
primary_keyword: "preload vs prefetch"
status: "converted"
notes_for_conversion:
  - "Written on 2027-01-01 for cdn/questions/javascript/trivia.json as a free trivia page. web-core-web-vitals has the LCP and fetchpriority in depth, web-performance-optimize-load-time the order of all repairs, html-parsing-rendering how the browser reads HTML, js-lazy-loading-intersection-observer lazy loading, http-caching-basics the cache headers, web-csr-vs-ssr a preload of data. This page links them and repeats none."
  - "Everything was measured on 2027-01-01 with Chromium 159.0.8154.112 (headless, window 412 by 823, processor not slowed down), Node.js 22.24.0 and our own servers for four names, each with its own address, over HTTP/2 and TLS 1.3."
  - "The network is not the throttling of DevTools. Browser and servers run in two private network namespaces of Linux, joined by a wire of our own (work/lab/net.py): each packet waits 75 ms in each direction, 1.6 Mbit/s towards the browser, 750 kbit/s back. So DNS, TCP, TLS and every request each cost a real trip of 150 ms, and TCP starts slowly as on a real line. The DNS server is ours too and answers at once."
  - "The servers answer by urgency (the priority header that Chromium sends), in pieces of 4 KB. A server that ignores it gives other numbers. Our servers do not hear it when Chromium raises the priority of a picture later. TCP uses the congestion control of the machine, BBR."
  - "Each visit starts a new Chromium with an empty profile. Home page: 7 visits for each version, largest difference between two visits of one version 333 ms. Next page: 7 visits, 97 ms. Page of the decision: 8 visits, 648 ms. The order of the versions changed from round to round. Other programs ran on the computer at the same time, so the processor was often busy. The times depend on the network, which is emulated. The page prints only differences that are larger than the spread, or says that nothing changed."
  - "Heading without a font hint: the visits fall into two groups, around 1.3 and around 1.5 seconds, in every version without that hint. So the cell for no hint is the median of all visits without a font hint (1.3 to 1.7 seconds, with the hint 1.1 to 1.2), and the other cells say no change."
  - "Why the first text comes later with the font hint: the stylesheet was complete at the same time in both versions (work/out/facts3.txt), but Chromium painted 0.1 seconds after it and not at once. A search excerpt (blink-dev, 2020) says that preloaded fonts may block rendering for a short time."
  - "Prerendering was measured in 5 visits without a DevTools session in the tab, because DevTools switches it off (PrerenderingDisabledByDevTools). There, the start page clicks the link itself. The versions without a hint and with both prefetch lines gave the same times with both methods."
  - "Why the photo is late with eleven hints: without the analytics script, the hint for the map script alone costs 0.5 seconds, which is the time for 101 KB. With it, the photo shares the line with 40 KB more. In one of 8 visits, the six small photos went before the large one, and it needed 3.0 seconds. In the others, they came after it, except for one small photo in one visit (work/out/parts.jsonl, club.jsonl)."
  - "The hint for a photo that a script creates stands below the script, because Chromium gives both the same low priority and the server then answers in the order of the requests. Above the script, or with fetchpriority high, the first text was 0.6 seconds later, also in 4 of 5 visits with a script at the end of the body. In the fifth, Chromium asked for the script first. A module script in the head, as Vite writes it, has a high priority. There, the hint above cost 0.2 seconds, and in the body nothing (5 visits each, app.jsonl). A server that mixes such answers gives other numbers."
  - "The exercise: the page before the change and all three answers were measured, 5 visits each. The test page builds itself with a plain script, not with React. The browser finds the photo in the same way."
  - "The photo that a script creates, the six pictures before the photo, the copy of Google Fonts (stylesheet on one server, font on another), no-cache and the prefetch of Speculation Rules: 5 visits each (work/out/app.jsonl, many.jsonl, google.jsonl, next.jsonl, mine.jsonl)."
  - "Throttling of DevTools (work/out/facts5.txt): a fast wire of 20 ms with Network.emulateNetworkConditions, 562.5 ms and 180,000 bytes per second, which are the values of Slow 4G. Search excerpts of debugbear.com and the Lighthouse documentation say the same: DevTools slows down requests, not connections. WebPageTest slows down the packets. The page does not print these numbers."
  - "Cookies and crossorigin, an unknown type, the Timing values and the printed Link header: one visit each (work/out/facts4.txt, facts6.txt)."
  - "After the third reader (work/out/facts7.txt, facts8.txt): document.prerendering is true in a prerendered page. A preload raises the priority of scripts with async or defer, not of normal scripts and modules. With the cache switched off, both prefetched files are loaded again after the click. With max-age=300, a second visit does not ask the server. With a font that needs 6 seconds more, the first text waits 0.1 seconds, and the heading appears in another font 2.0 seconds after the start (3 visits each)."
  - "The hash in the hint of index.html: a build with Vite 7.3.6 (work/vite)."
  - "Three readers checked the page on 2027-01-01, the third one after the large changes. The corrections after the third one were not read by anybody else."
  - "The times: heading = the first picture after the font face has loaded (loadingdone of document.fonts, then the next frame). Places and list = the first picture after the script has changed the text. Photo = renderTime of the Element Timing API."
  - "The sizes are what the servers sent: script 100,677 bytes, font 34,624, script of the next page 150,796, photo 123,127, analytics script about 40,000. The scripts are mostly random text in a comment, so they cost no time to run."
  - "Small tests, one visit each (work/out/facts1.txt, facts1b.txt, facts2.txt, facts2b.txt): a font hint without crossorigin with three cache headers, on the own and on another origin; an unused preload; a preload without as, with a wrong as, for a script tag with crossorigin and for a module; connections after a preconnect with and without crossorigin; a prefetch for another site and for the same site; 103 Early Hints with a server that needs 0.6 seconds; three modules in a chain; an image of another origin in the HTML with and without preconnect; the Link header."
  - "103 Early Hints only over HTTP/2 and HTTP/3: search excerpt of Chromium's own documentation (docs/early-hints.md). The first five large pictures get a medium priority in Chrome: search excerpt of web.dev, and the priority header in our runs."
  - "A preconnect that waited for 15 seconds was still used in our test (HTTP/2). web.dev says that the browser closes an unused connection after about 10 seconds. The page leaves this out."
  - "Where our result differs from most guides: a font hint without crossorigin. With max-age, Chromium 159 sent one request, because the second one waited for the HTTP cache. With no-cache it sent a second one that got 304, with no-store it loaded the file twice."
  - "Support: the package caniuse-lite 1.0.30001814, published on 2026-09-30, which is installed in this repository, for the four hints and modulepreload. Search excerpts of caniuse.com for Speculation Rules, 103 Early Hints and fetchpriority."
  - "html.spec.whatwg.org, web.dev, developer.chrome.com, developer.mozilla.org, caniuse.com and greatfrontend.com cannot be opened from the work machine. These statements rest on search excerpts: must for preload and should for the other three (HTML standard); the end of the five-minute rule in Chrome 133 (release notes, not printed on the page); separate caches for each site (MDN on prefetch); Google Fonts with two preconnect lines (web.dev); Early Hints in Firefox 123 and only preconnect in Safari (caniuse); Mozilla's intent to prototype Speculation Rules (May 2026) and the open work in WebKit (bug 295193)."
  - "DevTools: the panels and words were read in the DevTools that come with Chromium 159 (work/lab/devtools.mjs and pak.mjs), not in Chrome on a desktop."
  - "Firefox and Safari were not run."
search_intent: "A frontend candidate is asked which resource hints there are and what each one does, and wants to say when to use preload, prefetch, preconnect or dns-prefetch, and what can go wrong."
reader_promise: "You can say in half a minute what each of the four hints does, name its price, and write the head of a page that needs a font, a large photo and a script from another origin."
unique_angle: "Each hint was added alone to the same small page on a slow network with real connections. The page shows what it saved, and where a hint does nothing or harm."
what_this_adds_beyond_basics: "What a list of definitions leaves out: what each hint saved on one page and what it cost the rest, why a font hint without crossorigin is not always loaded twice, that the cache headers decide whether a prefetch counts, and which files deserve no hint at all."
competitor_query: "preload vs prefetch vs preconnect resource hints interview question"
competitor_review_file: "content-reviews/trivia/javascript/web-resource-hints.json"
competitor_takeaways:
  - "web.dev has a lesson on all four hints, with the advice to preconnect only to the most important servers, and says that fonts need crossorigin in the hint."
  - "GreatFrontEnd says in its performance guides that a hint changes when the browser finds a file, and that many preloads make the important path noisier."
  - "GeeksforGeeks explains what DNS is and how dns-prefetch and preconnect differ."
competitor_gaps:
  - "The excerpts of web.dev show no page on which every hint is measured alone."
  - "The excerpts of GreatFrontEnd do not say what cache headers and the separate caches of the sites mean for prefetch."
  - "The GeeksforGeeks page does not mention preload, prefetch or crossorigin, and has no number."
sources:
  - "https://html.spec.whatwg.org/multipage/links.html"
  - "https://web.dev/learn/performance/resource-hints"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/prefetch"
  - "https://developer.chrome.com/release-notes/133"
  - "https://developer.chrome.com/docs/web-platform/early-hints"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API"
  - "https://caniuse.com/link-rel-preload"
  - "https://caniuse.com/link-rel-prefetch"
  - "https://caniuse.com/mdn-http_status_103_preload"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question comes as "What are resource hints?", "preload vs prefetch" or "How can a page tell the browser which files it will need?". The usual next steps are `crossorigin`, the price of too many hints, and how you would load a font.

# Short Answer

The browser finds the files of a page step by step: first in the HTML, then in the stylesheets, then in the scripts. A resource hint is a `<link>` that tells it earlier.

- `preload` loads a file for **this page**, now.
- `preconnect` opens a connection to another server for this page.
- `dns-prefetch` only looks up the address of a server that this page may need.
- `prefetch` loads what most visitors need on the **next page**, with low priority.

Only `preload` is a command: the HTML standard says that the browser must load the file. The others are advice. A preloaded stylesheet or script still needs its normal tag.

A hint does not make the network faster. It changes what comes first, and other files may have to wait. So I use `preload` and `preconnect` only for what this page needs soon and the browser finds late. The other two are for what may come later: a request to another server, or the next page.

# Example

## Example: one page, one hint at a time

A club sells balloon rides. Its home page has these two lines in the `<head>`:

```html
<link rel="stylesheet" href="/site.css">
<script src="/site.js" defer></script>
```

The browser finds two things late:

- **The font of the heading.** Only `site.css` names it, and the browser loads a font only when a text needs it.
- **The free places of today.** `site.js` gets them with `fetch` from `https://booking.test`. This is another **origin**: another protocol, name or port. Before the first request, the browser looks up the address (DNS), connects (TCP) and agrees on the encryption (TLS). In our network, each of the three costs one trip there and back.

We added one of these lines at a time, above the stylesheet:

```html
<link rel="preload" href="/fonts/basket.woff2" as="font" type="font/woff2" crossorigin>

<link rel="dns-prefetch" href="https://booking.test">

<link rel="preconnect" href="https://booking.test" crossorigin>

<link rel="preload" href="https://booking.test/places" as="fetch" crossorigin>
```

- `as` names the kind of file, so the browser knows how urgent it is. Without `as`, Chromium loads nothing.
- `type` names the format. A browser that does not know it skips the line.
- `crossorigin` stands for a request under the rules for other origins (CORS), which sends them no cookies. Browsers ask for every font in this way, even on your own server. A normal `fetch` to another origin does the same. The hint and the later request must match.

*Medians (the middle values) of 7 first visits with Chromium 159 over HTTP/2 and TLS 1.3. We slowed down the whole line: each trip there and back takes 150 ms, also for DNS and connections, and 1.6 Mbit arrive per second. The script has 101 KB, the font 35 KB. Without `font-display` in the CSS, Chromium hides the heading until its font is there, at most until 2.0 seconds.*

| Hint | First text | Heading | Free places |
|---|---|---|---|
| None | 0.90 s | 1.35 s | 2.28 s |
| `preload` of the font | **1.04 s** | **1.15 s** | no change |
| `dns-prefetch` | no change | no change | 2.14 s |
| `preconnect` | no change | no change | **1.81 s** |
| `preload` of the places | no change | no change | **1.66 s** |

- **The font came earlier in every visit.** The price: Chromium holds back the first text for a preloaded font, but even for a very slow one only for about 0.1 seconds.
- **The connection came earlier.** `dns-prefetch` saved one trip, and `preconnect` all three. `preload` also saved the trip for the request. But it needs the exact address, and a request without a header of its own.

# Deeper Explanation

## The four hints in one table

*Support: data of caniuse from 30 September 2026. Edge is like Chrome.*

| Hint, and what the browser does | Take it for | It needs | If it is wrong | Works from |
|---|---|---|---|---|
| `preload`: loads the file now | A file that this page needs soon and the browser finds late, such as a font | `as`. For a font or a normal `fetch`, also `crossorigin` | It slows down more important files | Chrome 50, Firefox 85, Safari 11.1 |
| `preconnect`: looks up the address, connects, agrees on the encryption | The few other servers that this page needs soon. DevTools warns above four | `crossorigin`, if fonts or a `fetch` without cookies use the connection | Work for a connection that nobody uses | Chrome 46, Firefox 115, Safari 11.1 |
| `dns-prefetch`: only looks up the address | Other servers that this page may need | Only the address | Almost nothing is lost | Firefox 127, Chrome and Safari long before |
| `prefetch`: loads the file for later, with low priority | A page, script or stylesheet of your own site that most visitors need next | Headers that let the browser use the file again without asking, such as `max-age=300` | The visitor loads data for nothing | Chrome and Firefox: old versions too. Safari: switched off |

## prefetch: the next page

The next page, a list of flights, needs 0.3 seconds on the server, and then a script of 151 KB:

```html
<link rel="prefetch" href="/flights">
<link rel="prefetch" href="/flights.js">
```

*Medians of 7 visits, in the same network. We clicked after three seconds. The time runs until the list is on the screen.*

| On the home page | The list after the click |
|---|---|
| No hint | 1.69 s |
| `prefetch` of the page | 1.23 s |
| `prefetch` of its script | 0.69 s |
| `prefetch` of both | **0.26 s** |
| Both, the page with `Cache-Control: no-cache` | 0.72 s |
| Both with `no-store` | 1.68 s |

`prefetch` puts a file into the [HTTP cache](/javascript/trivia/http-caching-basics), so the headers decide. With `no-store`, Chromium loaded both files twice. With `no-cache`, it asked the server for the page again. But `max-age=300` has a price too: the list may be five minutes old.

**Speculation Rules** are the newer way for whole pages. In January 2027, Firefox and Safari ignore them:

```html
<script type="speculationrules">
  { "prerender": [{ "urls": ["/flights"] }] }
</script>
```

- With `prerender`, the browser opens the next page in the background and runs it. The list was there 0.03 seconds after the click. But scripts that count visits or change data run too early, unless they check `document.prerendering`.
- With `prefetch` instead of `prerender`, it only loads the HTML. In our test, this worked even with `no-store`.

## The decision: a font, a large photo, a script from another origin

"Your page needs a font, a hero image and an analytics script from another origin. What do you write?" Ask for each file: does the page need it soon, and does the browser find it late?

- **The font:** soon and late. It gets a `preload`. The price is 0.1 seconds for the first text.
- **The photo (the hero image):** soon, but it stands in the HTML, so the browser [finds it by itself](/html/trivia/html-parsing-rendering). It needs no hint. `fetchpriority="high"` says that it is urgent.
- **The script:** nobody waits for it. `async` is enough.

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Balloon rides</title>
  <link rel="preload" href="/fonts/basket.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css">
  <script src="https://stats.test/count.js" async></script>
</head>
<body>
  <h1>Over the lake before breakfast</h1>
  <img src="/lake.jpg" fetchpriority="high" width="1200" height="600"
    alt="Four balloons over a lake">
```

*Medians of 8 first visits. The photo has 123 KB. The page also has a script of 101 KB for a map, with `defer`, and six small photos far below, with `loading="lazy"`.*

| Version | First text | Heading | Photo complete |
|---|---|---|---|
| No hints, no `fetchpriority` | 0.94 s | 1.46 s | 1.89 s |
| `preload` for all eleven files, no `fetchpriority` | 1.02 s | 1.17 s | **2.57 s** |
| The code above | 1.03 s | 1.15 s | 1.85 s |

With eleven hints, the photo came 0.7 seconds later. For a script with `defer` or `async`, a `preload` also raises the priority. The script of the map was now as urgent as the font, so its 101 KB went before the photo: 0.5 seconds on this line. Then the analytics script also took a share. The six small photos, which should wait, were loaded too.

`fetchpriority` changed almost nothing here: without it, the code above needed 1.87 seconds. Chromium puts the first large pictures of the HTML before a script with `defer`. With six other pictures before the photo, it saved 0.5 seconds.

**What if a script or the CSS brings in the photo?** Then the browser finds it late, as in a React app [without SSR](/javascript/trivia/web-csr-vs-ssr), and it needs a hint:

```html
<script src="/app.js" defer></script>
<link rel="preload" href="/lake.jpg" as="image">
```

In our test, the hint brought the photo from 2.27 to 2.11 seconds. Put it below the script. Above it, or with `fetchpriority="high"`, the photo went first, and the first text came 0.6 seconds later.

Vite 7 puts a hash into file names, such as `basket-DMj2W1qZ.woff2`, and also into the hints of `index.html`. It moves the script into the `<head>`, so put your hint into the `<body>`.

## Which hint pays? Three steps in DevTools

1. Open the Network panel, switch on "Disable cache", choose a slow network, and reload the page. Look at the waterfall (the bars): which file starts late, although the page needs it soon?
2. Look at the column "Initiator". It names what asked for the file. If it is a stylesheet or a script, the file is found late. A right click on the column names switches on "Priority".
3. Add one `preload` and load a few times. Does the file start earlier, and does the Performance panel show something earlier? If not, take the line out.

**The other hints need another test.** For a `prefetch`, switch "Disable cache" off, or Chromium loads both files again after the click.

For a `preconnect`, do not trust the slow network of DevTools: it slows down requests, but not DNS, TCP and TLS. Open a new private window and look at the tab "Timing" of the request. "DNS lookup" and "Initial connection" must be gone. To measure the gain, slow down the whole line, as WebPageTest does.

# Common Pitfall

**A font hint in the wrong mode.** Without `crossorigin`, the hint does not match the request for the font, so the browser asks a second time. Chromium warns that the preload "is not used because the request credentials mode does not match". With `no-store`, our font was loaded twice. With `max-age=3600`, the second request found the copy in the HTTP cache. Do not count on that: write `crossorigin`.

**The wrong kind of connection.** Browsers use one connection for requests that may send cookies, and another for requests that may not. With a `preconnect` without `crossorigin`, our `fetch` needed a second connection: 2.15 seconds instead of 1.81.

Normal images and scripts, and a `fetch` with `credentials: "include"`, need a `preconnect` without `crossorigin`. A `preload` for such a `fetch` needs `crossorigin="use-credentials"`.

**A hint for a file that nobody uses.** Three to four seconds after the page had loaded, Chromium warned: our photo "was preloaded using link preload but not used within a few seconds".

**Loading ahead for another site.** Browsers keep a separate cache for each site that you visit. After our `prefetch` for a page of another site and its script, Chromium loaded both again.

# Follow-Up

**"What else changes the order of loading?"**

- `fetchpriority` says how urgent a file is, but does not help the browser find it. See [the main picture of a page](/javascript/trivia/web-core-web-vitals).
- `loading="lazy"` is the opposite: a picture waits until it is [near the screen](/javascript/trivia/js-lazy-loading-intersection-observer).
- `<script defer>` loads while the browser reads the HTML, so it needs no `preload`.
- `modulepreload` is the `preload` for JavaScript modules. It helps when modules import each other in a chain.

**"Can the server give the hints?"** Yes, with a header: `Link: </fonts/basket.woff2>; rel=preload; as=font; crossorigin`. With the status **103 Early Hints**, it can send this before the page is ready. Chrome needs HTTP/2 or HTTP/3 for this. Chrome and Firefox accept `preload` here, Safari only `preconnect`.

**"What do you write for Google Fonts?"** The stylesheet, and `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` for the font files, because you do not know their names. Google's own second line, for `fonts.googleapis.com`, saved nothing in our copy.

**"When do you use no hints at all?"** When the problem is [elsewhere](/javascript/trivia/web-performance-optimize-load-time): a large file, a slow server or too much script.

# Takeaway

`preload` and `preconnect`: only for what this page needs soon and the browser finds late. `dns-prefetch`: for servers that it may need. `prefetch`: for what most visitors open next. Measure whether it helped.

# Incident Card

**The Waiting Salt Mine.** React builds the page of a salt mine in the browser. Its script creates the large photo with `fetchpriority="high"`. It also asks `https://times.test` for the free times, with `credentials: "include"`. The `<head>` has one hint: `<link rel="preconnect" href="https://times.test" crossorigin>`. Still, the photo and the times come late. What do you change so that both come earlier?

- Add a `preload` for the photo below the script, and take `crossorigin` out of the `preconnect`. (correct)
- Add a `preload` for the photo below the script. The `preconnect` is right, because a `fetch` to another origin needs `crossorigin`.
- Take `crossorigin` out of the `preconnect`. The photo needs no hint, because it is an `<img>` and already urgent.

Not quite. Only the script creates the `<img>`, so the browser finds the photo late. A high priority does not change that. And this `fetch` may send cookies, so it cannot use a connection that was opened with `crossorigin`. Reread The decision and Common mistakes.
