---
title: "What is a Content Security Policy (CSP), and what is it not?"
slug: "web-content-security-policy"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked to explain CSP, often together with XSS and CORS, and developers who see an inline script blocked in the console"
intent: "Say in half a minute what a CSP is and what it is not, read a policy, choose between nonce, hash and strict-dynamic, and bring a policy to a running site."
target_words: 2050
primary_keyword: "content security policy"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. js-xss-dom-sinks covers dangerous DOM calls and Trusted Types (not named on this page any more), js-secure-cors-handling the CORS headers and the preflight, js-escape-vs-sanitize the first wall, js-why-eval-function-considered-dangerous the ways around eval, css-inline-internal-external inline CSS. This page links them and repeats none. web-xss-vs-csrf was written at the same time and holds both attacks in detail."
  - "Everything that the page prints was printed by a run on 2026-12-31 in Chromium 159.0.8154.112 (headless), with two servers on Node.js 22.24.0, ports 3000 and 3001 of localhost. Other tools: Vite 7.3.6, React 19.3.1, esbuild 0.28."
  - "Step 2: Chromium printed the message about the event handler twice, once when it read the attribute and once when the code should run. The page therefore speaks of three kinds of messages. The full text of each message names the missing directive, the keywords and, for the script, the hash. In step 3 the image from port 3001 and rink.js load, and one message is left."
  - "The policy of step 2 as a real one: heading right, picture missing, free places ?, and ReferenceError: places is not defined."
  - "Tests behind single sentences: own image under default-src 'self'; img-src of another host; two headers; self without quotes; a subdomain; a data: image; base tag with and without base-uri; a fixed nonce that the note copies; a nonce set by search and replace; unsafe-inline with nonce, with hash and with strict-dynamic; strict-dynamic with 'self' and a host; document.write under strict-dynamic (blocked); an uploaded .js file under 'self' and under a nonce."
  - "Frontend table: onclick, javascript: link, style attribute, setAttribute('style'), element.style, style.cssText, a style element without a nonce, constructed style sheets (work), eval, new Function, setTimeout with a string (blocked, no exception), data: image, worker from a file and from a blob. React 19.3.1 was bundled with esbuild: createRoot, server HTML, and server HTML with hydrateRoot. The Vite 7.3.6 build had a script, a style sheet and a chunk that is loaded later."
  - "ngCspNonce was read in the source of @angular/core 21.2.25, no Angular app was run. Angular also has the build option autoCsp for hashes (schema of @angular/build 21.2.24, still in preview there). The page does not mention it."
  - "CSP and CORS: the server on port 3001 counted the requests. With connect-src 'self' none arrived. A foreign page read our page only after our server had sent Access-Control-Allow-Origin: *."
  - "CSRF: a page on port 3001 sent a form by POST to port 3000 by itself. The answer had the policy default-src 'none'; form-action 'none'; frame-ancestors 'none'. Two ports of localhost are one site, so a SameSite=Lax cookie went along in this test. It would not between two real sites."
  - "Data that leaves: default-src 'none' with a nonce script. fetch, sendBeacon and an image were blocked, a change of location.href arrived. A form is stopped by form-action, which default-src does not cover."
  - "Runs after the readers: foreign text inside a script with the right nonce ran; a JSON POST without a CORS header sent only OPTIONS; with Access-Control-Allow-Origin: * a request with credentials failed; the hash of a file worked only with integrity; import() ran from a script with the nonce; a Vite 7.3.6 build with an image of 70 bytes needed data: in img-src."
  - "report-to together with report-uri: Chromium sent nothing to report-uri. No report arrived over report-to within 75 seconds either, on plain http and in headless mode. So the page says only that report-uri is ignored."
  - "Quiz: the three answers were run. A longer fixed nonce and a nonce with 'self' let the copied script run, a new nonce blocked it."
  - "www.w3.org, developer.mozilla.org and others cannot be opened from the work machine. These statements rest on search excerpts: a server must make a unique nonce each time (W3C, CSP Level 3), report-uri is deprecated and gives way to report-to (drafts of CSP Level 3, MDN), reports from browser extensions (Dropbox)."
  - "The numbers of the study of 2016 on lists of hosts were taken out, because the paper could not be opened."
  - "From general knowledge: nonces and shared caches (also in an excerpt of MDN); SameSite cookies and tokens against CSRF (see web-xss-vs-csrf)."
  - "Firefox and Safari were not run."
search_intent: "A frontend candidate wants to explain what a Content Security Policy does, how it differs from CORS, what a nonce is for, and what to do when the console says that an inline script violates the policy."
reader_promise: "You can say in half a minute what a CSP is and how it differs from CORS, read a policy directive by directive, and bring one to a running site without breaking it."
unique_angle: "One small page with a hole goes through three steps: no policy, report-only, strict. Every console message and result comes from a run in Chromium 159."
what_this_adds_beyond_basics: "What a short definition leaves out: what breaks when the policy is switched on at once, why base-uri belongs next to a nonce, what happens to inline styles after server rendering, which request leaves the browser when CSP or CORS says no, and how data still gets out."
competitor_query: "content security policy interview question csp vs cors nonce"
competitor_review_file: "content-reviews/trivia/javascript/web-content-security-policy.json"
competitor_takeaways:
  - "MDN has a full guide with nonces, hashes, strict-dynamic, framing and report-only, and advises a strict policy instead of a list of hosts."
  - "GreatFrontEnd calls CSP defense in depth, says that a header is better than a meta tag, and advises nonces or hashes and a report-only start."
  - "GeeksforGeeks lists the directives by group, with a short line for each and the browser versions."
competitor_gaps:
  - "The GeeksforGeeks page does not cover nonces, report-only or CORS."
  - "The excerpts of the GreatFrontEnd answer show no console message and do not compare CSP with CORS."
  - "The excerpts of the MDN guide do not follow one page from no policy to a strict one."
sources:
  - "https://www.w3.org/TR/CSP3/"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/report-to"
  - "https://web.dev/articles/strict-csp"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question comes alone ("What is CSP?") or in a group of three: "Explain XSS, CSP and CORS." The usual next steps are the nonce, the message about an inline script in the console, and how to bring a policy to a site that is already live.

# Short Answer

The browser cannot see who wrote a script. When foreign text gets into your page as HTML, its code runs with the same rights as your own. This attack is called [XSS](/javascript/trivia/web-xss-vs-csrf). A CSP gives the browser a list, and most foreign code is not on it.

By default, foreign pages cannot read the answers of your server. This rule is called the **same-origin policy**.

- **CORS** loosens this rule: a server says which **foreign pages** may read its answers.
- **CSP** adds limits: your server says what **your own page** may load and run, and who may show it in a frame.

# Deeper Explanation

## Two walls against XSS

- **First wall:** your code shows foreign text as text and never as HTML. React, Angular and Vue do this by default when you put text into a template.
- **Second wall:** a strict CSP. When the first wall has a hole, the browser still refuses most foreign code.

The word "strict" matters. A policy that allows every inline script (code that stands directly in the HTML) stops very little.

# Example

## Example: the page of an ice rink

An ice rink has a small page. Visitors can leave notes, and the server puts them into the HTML as they are. That is the hole:

```html
<h1>Open until 9 pm</h1>
<p>Free places: <b id="free">?</b></p>
<img src="http://localhost:3001/ice.png" alt="The ice this morning">

<h2>Notes from visitors</h2>
<p>Great ice today!</p>
<p><img src="" onerror="document.querySelector('h1').textContent = 'Closed today'"></p>

<script>const places = 40;</script>
<script src="/rink.js"></script>
```

The second note is an attack. Its image has no address, so the browser runs the code in `onerror`. The file `rink.js` has one line, which writes `places` into the page.

We ran each step in Chromium 159 with two small Node.js servers. Our page comes from port 3000, the picture from port 3001. Scheme, host and port make up the **origin** of a page. The ports differ, so these are two origins.

**Step 1: no policy.** The heading says `Closed today`. The console is empty.

**Step 2: a policy that only reports.** Our server adds this header to the page:

```text
Content-Security-Policy-Report-Only: default-src 'self'; report-uri /reports
```

`'self'` means the origin of the page. The browser blocks nothing, it only says what it would block. The page looks as in step 1, and the console has three kinds of messages. We cut them at `[...]` and added line breaks:

```text
Loading the image 'http://localhost:3001/ice.png' violates the following
Content Security Policy directive: "default-src 'self'". [...]

Executing inline event handler violates the following
Content Security Policy directive 'default-src 'self''. [...]

Executing inline script violates the following
Content Security Policy directive 'default-src 'self''. [...]
```

The picture and the inline script are ours, so the policy has to allow them. The event handler belongs to the note and should be blocked.

**What if we block at once?** With the same list in the header `Content-Security-Policy`, the heading was right again. But the picture was missing, and the number of free places stayed `?`.

**Step 3: a strict policy.** This function sends the page:

```javascript
import { randomBytes } from 'node:crypto';

function sendPage(response) {
  const nonce = randomBytes(16).toString('base64'); // 128 random bits, new for each answer
  response.setHeader('Content-Security-Policy', [
    "default-src 'self'", // for what has no line of its own
    `script-src 'nonce-${nonce}'`, // only script tags with this value
    "img-src 'self' http://localhost:3001",
    "object-src 'none'", // no <object>, also not with an uploaded file
    "base-uri 'none'", // no <base> tag
    "form-action 'self'", // no form may send data to another server
    "frame-ancestors 'none'", // no page may show ours in a frame
    'report-uri /reports',
  ].join('; '));
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end(page(nonce));
}
```

A **nonce** is a random value that belongs to one answer only. Our function `page` returns the HTML, with the same value in our two script tags and nowhere else:

```html
<script nonce="kPxYsErGYpmwoZpWk4TZmg==">const places = 40;</script>
<script nonce="kPxYsErGYpmwoZpWk4TZmg==" src="/rink.js"></script>
```

Now the heading says `Open until 9 pm`, the picture is there, and 40 places are free. One message is left:

```text
Executing inline event handler violates the following
Content Security Policy directive 'script-src 'nonce-kPxYsErGYpmwoZpWk4TZmg==''.
[...] The action has been blocked.
```

This message is good news: the code of the note did not run. But another note, `<h1>Closed today</h1>`, needs no script, so the policy let it through. The real repair is to [show notes as text](/javascript/trivia/js-escape-vs-sanitize).

## How to read a policy

A policy is a list of directives with a `;` between them. A directive has a name and then its sources. One source that fits is enough, with two exceptions in the next section.

*Common directives. The last column says whether `default-src` is used when the directive is missing.*

| Directive | What it controls | Uses `default-src`? |
|---|---|---|
| `script-src` | Script files, inline scripts, event handlers in HTML, `eval` | Yes |
| `style-src` | CSS files, `<style>` tags, `style` attributes in HTML | Yes |
| `img-src`, `font-src` | Images, fonts | Yes |
| `connect-src` | Connections that scripts open, such as `fetch` and WebSocket | Yes |
| `worker-src` | Files for a [worker](/javascript/trivia/js-web-workers-basics) | Yes, but `script-src` comes first |
| `object-src` | `<object>` and `<embed>`, once used for plugins | Yes |
| `frame-src` | Pages that your page shows in an `<iframe>` | Yes |
| `frame-ancestors` | Pages that may show your page in an `<iframe>`. It replaces the older header `X-Frame-Options` | No |
| `base-uri` | The `<base>` tag, which changes where relative addresses lead | No |
| `form-action` | Where forms may be sent | No |

- **A directive replaces `default-src`, it does not add to it.** With `default-src 'self'; img-src http://localhost:3001`, our own images were blocked. So step 3 names `'self'` again.
- **Without `default-src`, almost everything that is not named is open.** A policy with only `img-src` does not limit scripts.
- **Two policies both count.** A script must pass both, so a second header can only make the rules stricter.
- **`'self'` is narrow.** It fits neither a subdomain nor `data:` images. The quotes belong to it: without them, `self` is the name of a host.

`base-uri` is easy to forget. In a test with a nonce but without `base-uri`, we let a note add `<base href="http://localhost:3001/">` above our scripts. Then `/rink.js` came from the other server and ran, because our own tag had the right nonce.

## Nonce, hash and strict-dynamic

*Four ways to allow scripts in `script-src`.*

| Source | What it allows | When it fits |
|---|---|---|
| `'nonce-...'` | A script tag with this value in its `nonce` attribute | The server writes the HTML for each request |
| `'sha256-...'`, a hash | An inline script with exactly this text. The hash is a short fingerprint of the text | The HTML is built ahead of time |
| `'strict-dynamic'`, next to a nonce or hash | Also scripts that an allowed script adds with `createElement` | An allowed script loads more files, for example a map |
| `'unsafe-inline'` | All inline scripts and event handlers, also foreign ones | Better not at all |

**Why must a nonce be new for each answer?** If it stays the same, an attacker copies it from the source of your page into a note. We tried it, and the script of the note ran. So a CDN must not store such a page.

**Pages that are built ahead of time.** Every visitor gets the same file, often from a CDN, so a nonce does not fit. Three ways out:

- Have no inline scripts, and use `script-src 'self'`. A small app built with Vite 7.3 ran under `default-src 'self'`. With a small image it also needed `data:` in `img-src`.
- Let the build compute a hash for each inline script. Chrome also prints the hash in its message. Copy it only if the script is yours.
- Write the nonce in later, on a server that answers each request.

**`'unsafe-inline'`** in `script-src` makes the message go away, and most of the protection too: the note of our example ran again. Current browsers ignore `'unsafe-inline'` when a nonce or a hash stands in the same list.

**`'strict-dynamic'`** switches off `'self'` and all host names in `script-src`. So your own files need the nonce too. If you use hashes, Chromium wants the hash of a file also in the `integrity` attribute of its tag.

**A list of hosts is weaker than a nonce.** With `script-src 'self'`, a note could load a `.js` file that somebody had uploaded to our server. The nonce stopped it.

## What changes in frontend code

*What our policy from step 3 does to common code.*

| Code | Result | What to do |
|---|---|---|
| `onclick="..."` in HTML, and code in the `href` of a link | Blocked, a nonce does not help | `addEventListener`. The `onClick` of React works |
| `style="..."` in HTML | Ignored, a nonce does not help | A class, [not inline CSS](/css/trivia/css-inline-internal-external) |
| `element.style.color = 'red'` | Works. The `style` prop of React does the same in the browser | Nothing |
| A tool that adds `<style>` tags | Ignored | Add `style-src 'self' 'nonce-...'` and give the tool the nonce, for example with `ngCspNonce` in Angular |
| `eval(text)`, `new Function(text)` | `EvalError` | [Write it without `eval`](/javascript/trivia/js-why-eval-function-considered-dangerous) |
| `<img src="data:...">` | Blocked | Add `data:` to `img-src` |
| `new Worker('/worker.js')` | Blocked, because `worker-src` is missing and `script-src` has only the nonce | Add `worker-src 'self'` |

- **React on the server** writes `style` attributes into the HTML. They stayed ignored after React had started in the browser.
- **`import()`** ran without a change, because the script that calls it had the nonce.

## CSP vs CORS: one request, two checks

Now our page calls an API on port 3001. For the API, our page is the foreign one. Both sides have to allow the call.

*The same `GET` with `fetch` in Chromium 159, three times.*

| `connect-src` of our page | `Access-Control-Allow-Origin` from the API | What happened |
|---|---|---|
| `'self'` | Yes | The browser sent nothing. The message names `connect-src 'self'` |
| `http://localhost:3001` | No | The API got the request, but our page could not read the answer |
| `http://localhost:3001` | Yes | Our page read the answer |

A `POST` with JSON is different. The browser first asks with an `OPTIONS` request, the **preflight**. Without the CORS header, the API got only that one.

So read the message first. In Chrome, look for these words:

- **"Content Security Policy":** your own page forbids it. If the request is yours, add its address to the policy. If not, change nothing: the policy did its job.
- **"CORS policy":** the API has to [change its answer](/javascript/trivia/js-secure-cors-handling).

A CSP does not decide who may read your page. When our server sent `Access-Control-Allow-Origin: *`, a page on port 3001 could read ours, although our policy was very strict. But with `*`, the browser allows this only without cookies.

## How to bring a policy to a running site

The header comes from your server, or from the settings of your static host or CDN.

1. **Clean up.** Replace inline handlers and `style` attributes. Move inline scripts into files, or give them a nonce.
2. **Report only.** Send the policy that you want as `Content-Security-Policy-Report-Only`. The browser sends violations as JSON to the address in `report-uri`. For our picture, the object `csp-report` names `img-src` and the blocked address.
3. **Sort the reports.** Allow or repair what is yours. Filter out those that come from browser extensions of your visitors.
4. **Switch.** Send the same policy as `Content-Security-Policy` and keep the reports. Later you can send a stricter one next to it that only reports.

We used `report-uri` because it needs only one header and works in Chromium 159. But it is deprecated. The new way is `report-to` with a second header, `Reporting-Endpoints`. A browser that knows `report-to` ignores a `report-uri` next to it.

## What a CSP does not do

- **It does not repair the hole.** Foreign text can still add headings and links to the page.
- **It does not check the code that you allowed.** If your server writes foreign text into a script with the right nonce, that text can run as code. The same goes for an allowed script that [builds code or addresses from foreign text](/javascript/trivia/js-xss-dom-sinks).
- **It does not stop CSRF** (cross-site request forgery). There, a foreign page sends the request, and your policy does not count for that page. In our test, a form on port 3001 sent a booking to our server, although our policy had `form-action 'none'`. The defense is [a token or a `SameSite` cookie](/javascript/trivia/web-xss-vs-csrf).
- **It does not close every way out.** If foreign code runs anyway, it can still send data away. In a test with `default-src 'none'` and a nonce for one script, Chromium blocked `fetch` and an image. But `location.href = 'http://localhost:3001/?data=...'` went through.
- **A `<meta>` tag cannot do everything.** `<meta http-equiv="Content-Security-Policy" content="...">` helps where you cannot set headers. But `frame-ancestors`, `report-uri` and report-only do not work there, and a script above the tag still ran.

# Common Pitfall

**Writing the nonce into the finished HTML with search and replace:**

```javascript
html.replaceAll('<script', `<script nonce="${nonce}"`); // do not do this
```

A script tag in a note gets the nonce too. In our test it ran. Write the nonce only into the tags of your own template.

**Sending the header only with the API or the script files.** The policy of a page comes with its HTML.

# Follow-Up

**"Explain XSS, CSP and CORS."** XSS is an attack: foreign code runs in your page. CSP is the second wall against it. CORS is no defense against XSS. It opens answers that the same-origin policy keeps closed.

**"Which policy would you start with in a new app?"** The one from step 3, if you know what the page loads. In a large app, begin with scripts only: `script-src 'nonce-...' 'strict-dynamic'; object-src 'none'; base-uri 'none'`. Allowed scripts may then load more scripts, and styles, images and connections stay open for now.

# Takeaway

A CSP tells the browser what your own page may load and run. Start with report-only, use a new nonce for each answer, and leave out `'unsafe-inline'`. Still show foreign text as text, because the policy is only the second wall.

# Incident Card

**The Message Board of the Harbor.** A harbor shows the water level and short messages from boat owners. The server writes the page for each visitor, with script-src 'nonce-mT4xQ2'. The value stands in the config file of the server and changes with each release. In a test, a message with a script tag and this nonce ran. From now on, the server shows messages as text. What do you change in the policy, as the second wall?

- The nonce is too short and can be guessed. Put a longer one into the config file, made from 32 random bytes.
- The nonce stays the same for weeks, so a message can copy it. Make a new one for each answer. (correct)
- The nonce opens the page for every script tag. Write 'self' next to it, so that only files from the harbor's own server can run.

Not quite. Six characters are too few, but a longer value can be copied in the same way: everybody can read it in the source of the page. The sources in a list add up: with 'self' next to it, a script tag with the nonce still runs. A stored message cannot know a nonce that is made for the next answer. Reread Nonce, hash and strict-dynamic.
