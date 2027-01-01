---
title: "CSR vs SSR: what is the difference, and when do you choose which?"
slug: "web-csr-vs-ssr"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked to compare client-side with server-side rendering, and developers who have to choose one of them for a page"
intent: "Say in half a minute who builds the HTML in CSR, SSR and SSG, name what each way costs, and choose one for a given page with a reason."
target_words: 2100
primary_keyword: "csr vs ssr"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. react-ssr-hydration has the steps of hydration and the mismatches, web-core-web-vitals the numbers LCP, INP and CLS, js-what-happens-when-you-type-a-url the way of a request, html-parsing-rendering how the browser reads HTML, react-nextjs-slow-page the same subject inside Next.js, help-center-publishing the design of a site with prebuilt pages. This page links the first four and the last one and repeats none."
  - "The example was built and measured on 2026-12-31 with React 19.3.1 (production build, bundled with esbuild 0.28.1), Node.js 22.24.0 and headless Chromium 159.0.8154.112 through Playwright: a window of 412 by 823 pixels, processor slowed down 4 times (Emulation.setCPUThrottlingRate), 1.6 Mbit/s (Network.emulateNetworkConditions)."
  - "Our own server waits 150 ms before it handles a request, and the booking system needs 300 or 3000 ms more. Opening the connection (DNS, TCP, TLS) is not part of the numbers, because everything ran on one computer."
  - "Six rounds, each one alone in the queue for measurements of this computer. Nine were planned, but the queue became too long. No visit was thrown away. In each round every version got a new browser context, a first visit and, for the four main versions, a second visit with a filled cache. The order of the versions changed from round to round. A script in the page clicked the button every 20 ms until it answered. These clicks are not from a visitor, so they do not end the LCP."
  - "The script is 491 KB, 271 KB with gzip. 200 KB of random bytes as text stand for the rest of a real app. They are not run, so hydration is cheap here. In a real app, the time between seeing and using can be longer. At 1.6 Mbit/s, these 200,916 bytes take 1.0 second. This is a calculation, no visit without them was measured. The largest difference between two visits of one version was 188 ms."
  - "The dead button was also tapped with a real tap of Playwright, 0.8 seconds after the start: six tours stayed, also 2.5 seconds later. A second tap then left four."
  - "Small tests: window.innerWidth in renderToString; the sign with the server in UTC and the browser in New York, both at 11:00 UTC, in the development and in the production build (there the message is the short error 418); a cache of our own that keeps what Cache-Control allows; a tour text with a closing script tag, with and without the replacement; a plain link and a form while the script is still loading; a service worker that keeps the page, the script and the data, with the server switched off; stale-while-revalidate in the cache of Chromium."
  - "Tests after the two readers: how much React builds again after a mismatch (heading and list were new elements), and the sign in an effect with the time zone of the cave (no error); the stream with an await before the rendering (first part after more than a second) and with use (at once); the stream without scripts (only the loading text is visible, although the tours are in the HTML); the script tag without defer (heading after 2.4 seconds, one visit); one or two backslashes in the replacement; one variable for all requests; the preload without crossorigin (two requests); a late stylesheet; the third answer of the exercise with the name as data in the same HTML."
  - "Streaming: renderToPipeableStream with Suspense, script tag with async. After the first text, React 19.3 can hold back the next part for up to 300 ms, so that parts which arrive close together show at once."
  - "RenderMode and withEventReplay were read in the types of @angular/ssr 21.2.24 and @angular/platform-browser 21.2.25. No Angular app was run. Next.js is not installed here."
  - "developers.google.com, developer.apple.com, react.dev, nextjs.org, web.dev and developer.mozilla.org cannot be opened from the work machine. These statements rest on search excerpts: Google's queue for rendering, no clicks and no scrolling, not all bots run scripts (Google Search Central); status 200 for missing pages and the name soft 404 (Google Search Central); Applebot may render a page in a browser (support.apple.com/en-us/119829); a minimum time in CloudFront keeps an answer in spite of no-store and private (docs.aws.amazon.com); previews in Messages run no JavaScript (Apple TN2444 and a talk of Apple); Server Components (react.dev); ISR (nextjs.org); private, no-store and stale-while-revalidate (MDN)."
  - "AI crawlers: searched on 2026-12-31. No page of OpenAI, Anthropic or Perplexity says whether their bots run scripts. Tests by others, for example Vercel, say that they do not. The page says this, and names Applebot as the exception."
  - "From general knowledge: the table row on CDNs, the hash in the name of the script file, the reasons in the table of decisions."
  - "Firefox and Safari were not run."
search_intent: "A frontend candidate is asked to compare client-side with server-side rendering, often together with static generation and ISR, and wants to say which one fits which page and why."
reader_promise: "You can say in half a minute who builds the HTML in CSR, SSR and SSG, name the price of each, and choose one for a given page with a reason."
unique_angle: "The same small React page is sent as CSR, SSR, SSG and as a stream. We measured when the content is there and when a click works, also with a slow query."
what_this_adds_beyond_basics: "What a short comparison leaves out: the time in which the button is there but dead, the slow query that makes SSR later than CSR, the second visit, a name that a shared cache gives to somebody else, and which SEO statements come from an official source."
competitor_query: "csr vs ssr interview question when to use ssg isr"
competitor_review_file: "content-reviews/trivia/javascript/web-csr-vs-ssr.json"
competitor_takeaways:
  - "web.dev explains every way of rendering with its effect on TTFB, FCP and INP, and warns that hydration sends the data twice."
  - "GreatFrontEnd names the price of SSR: server work, a later first byte, hydration and mismatches, and says not to call SSR always faster."
  - "GeeksforGeeks has a short table with advantages, disadvantages and uses of SSR, CSR and SSG."
competitor_gaps:
  - "The GeeksforGeeks pages name no numbers, do not mention hydration or streaming, and call SSR pages less interactive."
  - "The excerpts of the GreatFrontEnd answers are about React and show no measured page."
  - "In the excerpts of the web.dev article, no single page is sent in every way and measured. It names mixed ways in general, not a decision for each of several pages."
sources:
  - "https://web.dev/articles/rendering-on-the-web"
  - "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"
  - "https://developers.google.com/search/docs/crawling-indexing/javascript/lazy-loading"
  - "https://developer.apple.com/library/archive/technotes/tn2444/_index.html"
  - "https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors"
  - "https://support.apple.com/en-us/119829"
  - "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-cache-policies.html"
  - "https://react.dev/reference/react-dom/client/hydrateRoot"
  - "https://react.dev/reference/rsc/server-components"
  - "https://nextjs.org/docs/app/guides/incremental-static-regeneration"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question comes as "Compare client-side with server-side rendering", "CSR vs SSR" or "SSR vs SSG vs CSR vs ISR". The usual next steps are search engines, hydration, and which one you would take for a given page.

# Short Answer

The question is who turns the data into a page, and when.

- **CSR**, client-side rendering: the browser does it. It gets an almost empty page and a script that asks for the data.
- **SSR**, server-side rendering: the server does it, for each request. The browser can show the content before the script has arrived.
- **SSG**, static site generation: the same as SSR, but once and ahead of time. Everybody gets the same file.

On a first visit, SSR and SSG usually show the content earlier. They also give it to readers that run no scripts, such as many link previews. But a finished page is not yet a working page: most buttons still wait for the script. With SSR, the server also has work for each request. So I choose for each page, not for the whole app.

# Example

## Example: one page, sent in three ways

A cave shows its opening hours and the tours of the day. The tours come from a booking system that needs 0.3 seconds. We built the page with React 19.3. This component is the same in all versions:

```jsx
export function CavePage({ tours }) {
  return (
    <main>
      <h1>Whispering Cave</h1>
      <p>Open every day from 10 to 17.</p>
      {tours ? <Tours tours={tours} /> : <p>Loading the tours…</p>}
    </main>
  );
}
```

`Tours` shows six tours and the button "Only short tours", which hides the long ones.

**CSR.** The server sends the same small file to everybody. The rest happens in the browser:

```jsx
function App() {
  const [tours, setTours] = useState(null);
  useEffect(() => {
    fetch('/api/tours').then((answer) => answer.json()).then(setTours);
  }, []);
  return <CavePage tours={tours} />;
}

createRoot(document.getElementById('root')).render(<App />);
```

**SSR.** The server gets the tours first and then sends the finished page:

```jsx
// On the server, for each request
async function sendPage(response) {
  const tours = await loadTours(); // asks the booking system
  const html = renderToString(<CavePage tours={tours} />);
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end(fullPage(html, tours));
}

// In the browser (another file), when the script has arrived
const tours = JSON.parse(document.getElementById('tours').textContent);
hydrateRoot(document.getElementById('root'), <CavePage tours={tours} />);
```

`fullPage` puts the HTML into a template and adds the tours as data, in a script tag with the id `tours`. `hydrateRoot` connects the component to the finished HTML and needs the same data for it. So the tours are in the file twice. Error handling is left out.

**SSG.** A build script runs `renderToString` once and saves the page as a file.

Here is the content of `<body>`, cut at `[...]`, with line breaks added:

```html
<!-- CSR -->
<div id="root"></div>

<!-- SSR and SSG -->
<div id="root"><main><h1>Whispering Cave</h1>
<p>Open every day from 10 to 17.</p>
<button aria-pressed="false">Only short tours</button>
<ul><li>10:30 Lantern walk, 45 minutes, 12 places free. [...]</main></div>
<script type="application/json" id="tours">[{"time":"10:30",[...]</script>
```

## What we measured

*Medians (the middle values) of six first visits with Chromium 159, set up like a slow phone: 1.6 Mbit/s, a processor slowed down 4 times, and 150 ms on the way for each request, without opening the connection. The script has 271 KB, compressed. 200 KB of it do nothing. They stand for the download of a real app, not for its work, and cost about 1 second.*

| Version | First byte | Heading | Tours | A click works | HTML, not compressed |
|---|---|---|---|---|---|
| CSR | 0.15 s | 1.81 s | 2.31 s | 2.31 s | 0.4 KB |
| SSR | 0.45 s | 0.51 s | **0.51 s** | 2.11 s | 2.3 KB |
| SSG | 0.15 s | 0.22 s | **0.22 s** | 1.82 s | 2.3 KB |

The same as a picture. Each character is 0.1 seconds. `.` is an empty screen, `-` only the heading, `o` tours with a dead button, `#` a page that works:

```text
     0 s       1 s       2 s
CSR  ..................-----##
SSR  .....oooooooooooooooo####
SSG  ..oooooooooooooooo#######
```

These times have names. The first byte is TTFB, Time to First Byte. The heading is FCP, First Contentful Paint. The largest text is a tour, so the tours are the [LCP](/javascript/trivia/web-core-web-vitals), Largest Contentful Paint.

- **SSR shows the tours 1.8 seconds earlier.** The browser can [show HTML while it reads it](/html/trivia/html-parsing-rendering). It does not wait for our script, because its tag has `defer`.
- **But SSR is not usable much earlier.** For 1.6 seconds, the button does nothing. We tapped it in this time, and the tap was lost.
- **SSG does not wait for the booking system.** But its data are as old as the last build.
- **On the second visit, the script comes from the cache of the browser.** Now CSR shows the heading first, after 0.35 seconds, but the tours only after 0.83. SSR needs 0.52 for both.

**What if the booking system is slow?** The same visits with 3 seconds instead of 0.3:

*Medians of six first visits. "Streamed" means that the server sends the heading at once and the tours later.*

| Version | Heading | Tours | A click works |
|---|---|---|---|
| CSR | 1.81 s | 4.99 s | 5.00 s |
| SSR | 3.22 s | 3.22 s | 4.82 s |
| SSR, streamed | 0.21 s | 3.20 s | 3.21 s |

Now the screen stays empty longer with SSR than with CSR. One slow query holds back the whole page, unless you stream it or leave it to the browser. With the stream, the button also works first: the script loads during the wait.

# Deeper Explanation

## CSR vs SSR vs SSG: the table to say aloud

*For the first page of a visit. In an interview, say the first five rows.*

| Question | CSR | SSR | SSG |
|---|---|---|---|
| What is in the first HTML? | Almost nothing | The content | The content |
| Who asks for the data? | The browser, after the script | The server, for each request | The build |
| What does the first text wait for? | The script | The data on the server | Only the HTML and its CSS |
| When does a click work? | After the script. Buttons that need the data work after the data | After the script | After the script |
| May a [CDN](/javascript/trivia/http-caching-basics), a cache for all visitors, keep the HTML? | Yes, until the next release | Only without data of one visitor, and only as long as the data may be old | Yes, until the next build |
| What does the server do? | Sends a file and the data | Builds the page | Sends a file |
| Search engines and previews | It depends on the reader | They get the content | They get the content |
| Private data | The browser asks for them after the login | In the HTML. The server must know the visitor, usually by a cookie | A finished file cannot know the visitor |
| Offline, with a [service worker](/javascript/trivia/js-service-workers-modern-web-apis) | The app, if its files and data are stored | Stored pages | Stored pages |

## SEO: what is documented

- **Google runs JavaScript, but in a second step.** It reads the HTML first. Later, a browser without a window runs the scripts. Google says that this may take a few seconds, or longer.
- **Google does not click or scroll.** Text that is loaded only after a tap can be missed.
- **Not all bots run scripts.** Google says so in its own guide, and still advises rendering on the server or ahead of time. Applebot may render pages in a browser, says Apple. For most AI crawlers, we found no official statement (December 2026). Plan as if they run no scripts.
- **A missing page** should have the status 404. Many CSR apps send 200 for every address. Google calls this a soft 404.
- **Link previews** read the title, text and picture from meta tags in the HTML, such as `og:title`. Apple says that its previews in Messages run no JavaScript. So if a CSR app sends the same HTML file for all addresses, they all get the same preview.

SSR alone does not make a page rank well.

## Hydration, streaming, Server Components, ISR

- **Hydration.** The HTML from the server has no click handlers. When the script runs, React [builds the same page again](/react/trivia/react-ssr-hydration) in memory and connects it to the elements that are already there. Only now "I see it" becomes "I can use it".
- **Streaming.** The server sends one answer in parts: first the heading, later the tours. In React, you use `renderToPipeableStream` and put `<Suspense>` around the slow part. This part must wait for its data itself, for example with `use`. Without scripts, a late part stays hidden. The status code goes out with the first part. If the tours fail later, it cannot become a 500 any more.
- **Server Components** run on the server or in the build, and the browser never gets their code. SSR is something else: the browser still gets the code of the components, for hydration.
- **ISR**, incremental static regeneration, is a name from Next.js. A static page gets an age limit, for example 60 seconds. The first visitor after it still gets the old page, however old it is. Meanwhile, the server builds a new one. The general name is stale-while-revalidate.

## How to choose: by the page, not by the app

Must people find the page or share it? Is it the same for everybody? How old may it be?

*One decision for each page.*

| Page | Decision | Reason |
|---|---|---|
| A shop page with price and stock | SSR without cart and name, and a CDN keeps the page for a minute | People find it by search and share it. A price that is a minute old does little harm if the order checks it again |
| A dashboard behind a login | CSR | No search engine needs it, people stay long, and no server has to build pages |
| A document that changes once a week | SSG, with a new build after each change | It is the same for everybody. [A help center](/system-design/help-center-publishing) works like this |
| A map editor | CSR | It is empty without its script. HTML from the server could show only a frame |

**And the cave?** A mix. Every night, we would build the opening hours and the tours of the day. The browser would ask for the free places, and the page would keep room for them.

Frameworks let you choose for each route. In Angular, this is `RenderMode.Client`, `RenderMode.Server` or `RenderMode.Prerender`.

# Common Pitfall

**Reading the browser on the server.** We used `window.innerWidth` in a component, and Node.js stopped with `ReferenceError: window is not defined`. Read `window`, `document` and `localStorage` in an effect or a click handler. Both run only in the browser.

**A clock or a random number in the page.** A sign used `new Date().getHours()`. At 11:00, our server in the time zone UTC wrote "Open now". The browser in New York said "Closed now". In development, React reported `Hydration failed because the server rendered text didn't match the client`, and built the whole page again, not only the sign. Always compute such a value in the time zone of the cave. With SSR, do it once on the server, and send it along as data. If the page is built ahead or cached, do it in an effect.

**A name in a shared cache.** The server wrote "Hello, Ada!" into the page, with `Cache-Control: public, max-age=60`. In our test, a shared cache gave Ada's page to Ben. HTML with data of one visitor needs `Cache-Control: private` (only their own browser may keep it) or `no-store` (nobody may). Check that no CDN rule overrides it. Or leave the data out, and let the browser ask for them. Even without a cache, a name in one variable for all requests does the same harm.

**Data in a script tag without care.** `JSON.stringify` does not change `<`. We put `</script>` and an image with an `onerror` into the text of a tour, and the code ran. Our `fullPage` therefore uses `JSON.stringify(tours).replace(/</g, '\\u003c')`. With only one backslash, this changes nothing.

# Follow-Up

**"How do you make a CSR page faster?"** Send [less script for the first page](/react/trivia/react-code-splitting-module-federation), and let the browser cache it for long, with a hash in the file name. Start the data request early: with `<link rel="preload" href="/api/tours" as="fetch" crossorigin>`, our tours came after 1.87 seconds instead of 2.31. Without `crossorigin`, Chromium asked twice.

**"The page is there, but the button is dead. What do you do?"** Send less script, for example with Server Components, and load large parts later. Use real links and forms: the browser [follows them](/javascript/trivia/js-what-happens-when-you-type-a-url) without your script. Angular can also repeat early clicks after hydration, with `withEventReplay`.

# Takeaway

On a first visit, finished HTML is usually seen earlier, but the script decides when it can be used.

# Incident Card

**The Greeting of the Chess Club.** The server of a chess club builds the home page for each request. At the top stands "Hello" with the name of the member, below are the dates of the next evenings. Since yesterday, a CDN keeps each page for five minutes, and the server has much less work. Today, Lena reads "Hello, Tom!". The dates should stay in the HTML, and the server should not get its old work back. What do you change?

- Let the CDN keep the page for only five seconds. Then nobody gets the page of another member any more.
- Take the name out of the HTML. The browser asks for it afterwards, with a request that no shared cache may keep. (correct)
- Keep the HTML as it is, and send the right name to the browser as data. During hydration, React then puts the right name in place of the wrong one.

Not quite. Five seconds are enough to give Tom's page to Lena. Hydration comes too late: Tom's name is already in the HTML that Lena got. And if the data are in the same HTML, they are Tom's too. A shared cache must not keep the data of one person. Reread Common mistakes.
