---
title: "XSS vs CSRF: what is the difference, and how do you stop each one?"
slug: "web-xss-vs-csrf"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked what XSS and CSRF are, how they differ, or why one protection does not help against the other"
intent: "Say in half a minute where each attack starts and what it can do, show both on one small site, and name the right repair for each."
target_words: 1700
primary_keyword: "xss vs csrf"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. Neighbours are linked and not repeated: js-xss-dom-sinks (sources, sinks, Trusted Types), js-escape-vs-sanitize (encoding for each context), js-cookie-options (all attributes), js-secure-cors-handling (CORS), js-spa-oauth-token-storage and js-jwt-vs-session-cookies (tokens), web-content-security-policy (written at the same time, both pages have to go live together)."
  - "Everything that the page reports was run on 2026-12-31 on 127.0.0.1 only: Node.js 22.24.0, Express 5.2.1, cookie-parser 1.4.7, DOMPurify 3.5.1, Chromium 159 (headless). The test program takes the code blocks out of the finished entry, builds both sites from them and compares the two log lines with the printed ones."
  - "Hosts: club.localhost:4000, quiz.localhost:5000 and news.club.localhost:4001. Chromium names the first two cross-site and the last one same-site (Sec-Fetch-Site). Two ports of one host would have been the same site, so SameSite would have shown nothing. Chromium took a Secure cookie on http://club.localhost."
  - "The attacks are harmless on purpose: they make a test booking. The sister page web-content-security-policy uses a note that changes a heading, so this one does something else. The code reads no cookie and sends nothing to another host. That a form can go out without a click was tried, but the page does not print it."
  - "Table of cookies: the row with fetch stands for fetch with GET, fetch with POST and a picture. A frame gave the same result. With third-party cookies blocked in the settings, that row had no cookie at all, and the form still brought the None cookie."
  - "Cookie without SameSite: right after it was set, Chromium 159 sent it with a form (POST) from the quiz. After 125 seconds it did not. The link brought it both times. The FAQ of the Chromium project calls this exception temporary."
  - "Origin null: tried with a frame with sandbox=allow-forms and with the club's own form under Referrer-Policy: no-referrer. With that policy, fetch of the club's own page still sent the right origin. With same-origin, the own form sent the right origin and was accepted. That Helmet sets no-referrer by default stands in its README (search excerpt, version 8.3.0)."
  - "Token: the club wrote one random value for each session into a meta element and accepted a POST only with it. The printed fetch booked the court, the quiz got 403, the old note got 403, and the note with one more line booked. With the token of another session in the quiz, the server refused. A second version that accepted every issued token let it book."
  - "Sign-in from another site: a form of the quiz signed the browser in with Omar's account. With the Origin check above the sign-in, it got 403."
  - "X-Club: tried with a server that demands the header (the quiz got 403) and with one that does not (the quiz booked). DOMPurify 3.5.1 with its defaults kept a form with its method and action. One click on it booked the court in spite of Strict and the Origin check. A list of two allowed tags removed the form."
  - "javascript: in a link: run with React 19.3.1, which replaced the address. The behaviour of React 18 and earlier is taken from the upgrade notes and was not run. Clickjacking: the quiz showed the club in a frame, and a click there booked with the right Origin. With frame-ancestors 'none' the frame stayed empty. The reflected and the DOM example (search page) were run as well."
  - "Angular: read in the source of @angular/common 21.2.25, not run. The header is added for requests to the own origin that are not GET or HEAD, if the cookie is there."
  - "The exercise was run in four versions: the link deletes the offer as it is, with CORS headers for the own site and with textContent. With POST only, neither the link nor a form of the forum deletes it."
  - "Only GeeksforGeeks could be opened from the work machine. These statements rest on search excerpts: no Lax default in Firefox (bug 1617609, closed as WONTFIX) and Safari (caniuse table), Sec-Fetch-Site in Firefox 90 and Safari 16.4, the null origin, tokens and the order of the protections (OWASP, MDN). From general knowledge: Safari blocks third-party cookies by default, many server frameworks have tokens built in, React, Vue and Angular show text as text."
  - "The cookie draft (rfc6265bis) was in the queue of the RFC Editor in October 2026, so no RFC number is given."
search_intent: "A frontend candidate wants to know what XSS and CSRF are, how they differ, which cookies SameSite holds back, and which protection helps against which attack."
reader_promise: "You can explain both attacks in half a minute, say from the server's log which one it was, and pick the protection that really helps."
unique_angle: "One small club site is attacked in both ways and repaired. Every log line, every table of cookies and every failed protection comes from a run in Chromium."
what_this_adds_beyond_basics: "What a short comparison leaves out: the two log lines that differ only in the origin, which cookies go along with which kind of request, the case of the own subdomain, the two minutes without SameSite, and a run that shows the booking behind a CORS error."
competitor_query: "xss vs csrf difference interview question"
competitor_review_file: "content-reviews/trivia/javascript/web-xss-vs-csrf.json"
competitor_takeaways:
  - "PortSwigger says it in one pair of words: XSS works in both directions, CSRF in one. It also explains why a token does not hold after XSS."
  - "MDN lists tokens, Fetch metadata and requests that need a preflight as the main protections against CSRF, and calls SameSite an addition."
  - "GreatFrontEnd has both questions in one article on web security and says that CORS and HttpOnly do not stop CSRF."
competitor_gaps:
  - "The excerpts show no page that attacks one site in both ways and compares what the server saw."
  - "The excerpts explain SameSite in words. None shows which cookies went along with a link, a form and fetch."
  - "GeeksforGeeks, read in full, has a table of ten differences, but no code, no word on SameSite, Origin or CORS. It says that a site with XSS is open to CSRF as well, and does not say why."
sources:
  - "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html"
  - "https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Origin"
  - "https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-rfc6265bis"
  - "https://www.chromium.org/updates/same-site/faq"
  - "https://bugzilla.mozilla.org/show_bug.cgi?id=1617609"
  - "https://caniuse.com/mdn-http_headers_set-cookie_samesite_lax_default"
  - "https://www.w3.org/TR/fetch-metadata/"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has several forms: what XSS and CSRF are, how they differ, or which of the two a certain protection stops. The usual next step is: "And how do you stop each one?"

# Short Answer

Both attacks act in the name of your user. The difference is where they start.

- **XSS** (cross-site scripting): someone else's code runs **in your page**. The browser treats it like your own code. So it can read the page, send requests and read the answers.
- **CSRF** (cross-site request forgery, also written XSRF): **another site** makes the user's browser send a request to yours. If the browser adds your cookie, your server takes the request for the user's own. The other site cannot read the answer.

Against XSS, show text as text, and clean the HTML that you have to accept. Against CSRF, set `SameSite=Lax` on the session cookie, and let the server check where each change comes from.

# Deeper Explanation

## XSS vs CSRF, side by side

*The two attacks next to each other.*

| Question | XSS | CSRF |
|---|---|---|
| What is the mistake? | The page treats someone's text as HTML or code | The server accepts a change and does not check which site sent it |
| What does the user do? | Opens your page, sometimes with a prepared link | Opens a page or a link from someone else while signed in to yours |
| What can it do? | Read and change the page, send requests and read the answers | Send a request that changes something. It cannot read the answer, unless your CORS settings allow it |
| Does the user have to be signed in? | No, but then there is usually less to gain | Usually yes, or your server does not know the user |
| What stops it? | Text stays text, and HTML is cleaned. A second wall is a CSP: rules for which scripts may run | `SameSite=Lax` or `Strict`, plus a check on the server (`Origin` or a token). And no `GET` changes anything |

# Example

## Example: one club site, attacked in both ways

Lena is a member of a badminton club. On its site, members book courts and leave notes on a board. Another site has a quiz. We built both with Node.js 22 and Express 5.2, and opened them in Chromium 159:

- the club: `http://club.localhost:4000`
- the quiz: `http://quiz.localhost:5000`

In Chromium, both names lead to your own computer. They count as two different sites, like two names below `.com`.

When Lena signs in, the club sets this cookie with a random id:

```text
Set-Cookie: sid=…; Path=/; HttpOnly; Secure; SameSite=None
```

The club chose `None` so that the town's site can show Lena's bookings in a frame. Chromium takes such a cookie only with `Secure`, and on `localhost` it takes `Secure` without HTTPS. This is how the server books a court:

```javascript
app.post('/bookings', (req, res) => {
  const member = sessions.get(req.cookies.sid); // undefined: nobody is signed in
  if (!member) return res.status(401).send('Please sign in');
  const court = Number(req.body.court);
  bookings.push({ member, court });
  res.status(201).json({ member, court });
});
```

`sessions` is a `Map` from each cookie value to a member. `cookie-parser` fills `req.cookies`, and `express.urlencoded()` puts the data of a form into `req.body`. A real server also checks the court number.

## XSS: a note that runs as code

The page shows the notes with this code:

```javascript
for (const note of notes) {
  const item = document.createElement('li');
  item.innerHTML = `${note.member}: ${note.text}`; // the mistake
  board.append(item);
}
```

Omar, another member, writes this note:

```html
See you on Friday! <img src="none.png" onerror="
  fetch('/bookings', { method: 'POST', body: new URLSearchParams({ court: 3 }) });
">
```

`innerHTML` reads the text as HTML. The picture does not exist, so the browser runs the code in `onerror`. It sends the same data as a form. When Lena opens the board, court 3 is booked in her name.

There are three kinds of XSS, and they can overlap:

- **Stored:** the code lies in the database, like Omar's note.
- **Reflected:** the code comes with the request, mostly in a link, and the server puts it into its answer. Example: a search page answers "No results for …" and writes the words from the address into its HTML.
- **DOM XSS:** the page's own JavaScript makes the mistake. Example: a script takes those words from the address and shows them with `innerHTML`. Omar's note is DOM XSS too. See [the functions that turn text into HTML](/javascript/trivia/js-xss-dom-sinks).

We opened the board again, each time with one change:

*What happened to Omar's note. Each row is one run in Chromium 159.*

| Change | Result |
|---|---|
| `item.textContent = …` in place of `innerHTML` | The whole note shows as text. Nothing is booked |
| `item.innerHTML = DOMPurify.sanitize(…)` | The picture stays, but `onerror` is gone. Nothing is booked |
| A CSP with `script-src 'self'`, and the mistake still in the code | The browser does not run `onerror`. Nothing is booked |
| `HttpOnly` on the cookie (there from the start) | The code cannot read the cookie, but the court is booked |
| `SameSite=Strict` and the `Origin` check from the next section | The court is booked. It comes from the club's own page |

- **`textContent` is the repair.** React does the same with `{note.text}`, and Vue and Angular with `{{ note.text }}`. So look for the places that switch this off: `dangerouslySetInnerHTML`, `v-html`, and `bypassSecurityTrustHtml` in Angular.
- **DOMPurify, a library that cleans HTML,** is for pages that have to accept some, such as bold text. Allow only the few tags that you need. By default it keeps `<form>`: in our test, one click on a cleaned form booked a court. See [escaping vs sanitizing](/javascript/trivia/js-escape-vs-sanitize).
- **A CSP is a second wall** for the place that you forgot. See [what a Content Security Policy does](/javascript/trivia/web-content-security-policy).

## CSRF: a quiz that books a court

This is the first page of the quiz:

```html
<h1>Which sport fits you?</h1>
<form method="post"
      action="http://club.localhost:4000/bookings">
  <input type="hidden" name="court" value="3">
  <button>Start the quiz</button>
</form>
```

Lena clicks the button. A form may send its data to any site. The browser adds the club's cookie, because `SameSite=None` allows it. This is the log of the club, first for Omar's note and then for the quiz:

```text
POST /bookings  Origin: http://club.localhost:4000  cookie: yes  201  Lena, court 3
POST /bookings  Origin: http://quiz.localhost:5000  cookie: yes  201  Lena, court 3
```

The first line looks like a booking by Lena herself. The second one has another origin: the scheme, the host and the port of the page that sent the request. So the server has to look at the origin too. This code stands above the routes:

```javascript
app.use((req, res, next) => {
  // next() passes the request on to the routes
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('Origin') === 'http://club.localhost:4000') return next();
  res.status(403).send('This request does not come from our pages');
});
```

Now the quiz gets a `403`. Current browsers send `Origin` with every `POST`. A page can turn it into `null`, but it cannot put the name of another site there.

If you have several addresses, compare with a list of whole origins, never with a part of the text. Phone apps usually send no `Origin`. They need a route above this check, with its own protection.

## SameSite: which cookies go along?

`SameSite` is one of the [cookie options](/javascript/trivia/js-cookie-options). It tells the browser when to add a cookie to a request from another site. We let the club set three cookies, one for each value:

*Did Chromium 159 send the cookie to the club? Third-party cookies were allowed.*

| Request | `Strict` | `Lax` | `None` |
|---|---|---|---|
| The quiz has a link to the club | No | Yes | Yes |
| The quiz sends a form with `POST` | No | No | Yes |
| The quiz uses `fetch` with `credentials: 'include'`, or shows a picture from the club | No | No | Yes |
| A page on `news.club.localhost` does any of these | Yes | Yes | Yes |

With `Lax` or `Strict`, the quiz got a `401` for its form. For most session cookies, `Lax` is a good start: with `Strict`, Lena would look signed out after a link from another site. The frame on the town's site then needs a second cookie with `None`, only for reading.

`SameSite` alone has gaps:

- **`Lax` lets links through.** The `Origin` check above lets a `GET` pass too. So a `GET` must never change anything.
- **Your own subdomains are the same site.** A site is the scheme and the main domain, for example `https` and `club.example`. If someone takes over one of its subdomains, requests from there bring even `Strict` cookies. The `Origin` check refuses them.
- **Blocked third-party cookies do not stop a form.** Third-party cookies belong to another site than the one in the address bar. Safari blocks them by default, and Firefox keeps them apart for each site. When we blocked them in Chromium, `fetch` came without the `None` cookie. The form still brought it, because it opens the club as the whole page.
- **Without the attribute, it depends on the browser.** Chrome treats the cookie like `Lax`. But for two minutes after it was set, a form with `POST` still brings it. Firefox and Safari have no such default (December 2026). So always write `Lax` or `Strict`.

## How to stop CSRF on a real site

Take `SameSite=Lax` or `Strict`, and at least one check on the server:

- **`Origin`,** as in the code above. Or `Sec-Fetch-Site`, which current browsers send over HTTPS and on `localhost`. For a change, accept only its value `same-origin`.
- **A header of your own,** such as `X-Club: 1`. The server refuses a change without it. A form cannot add one. With `fetch`, the browser of the visitor first asks your server (a preflight), and your server says no.
- **A CSRF token.** The server makes a random secret value for each session and writes it into the page. The other site cannot read your page, so it does not know the value. Your code sends it along:

```javascript
// The server wrote <meta name="csrf-token" content="…"> into the page
const token = document.querySelector('meta[name="csrf-token"]').content;
fetch('/bookings', {
  method: 'POST',
  headers: { 'X-CSRF-Token': token },
  body: new URLSearchParams({ court: 1 }),
});
```

The server compares it with the token of this session. If it accepted every token that it ever made, Omar could put his own one into the quiz.

Many server frameworks have tokens built in. On your own origin, Angular's `HttpClient` copies the cookie `XSRF-TOKEN`, which your server sets, into the header `X-XSRF-TOKEN`.

# Common Pitfall

- **"Our CORS settings stop CSRF."** They do not. We let the quiz send the booking with `fetch` and `credentials: 'include'` (cookie with `None`, third-party cookies allowed). The quiz got `TypeError: Failed to fetch`. But the court was booked. [CORS](/javascript/trivia/js-secure-cors-handling) decides who may read the answer. The request is held back only when the browser has to ask first and gets a no, for example for `Content-Type: application/json`.
- **"We have CSRF tokens, so XSS cannot book anything."** We gave the club a token too. One more line in Omar's note read it from the page, and the court was booked.
- **Locking out your own forms.** If your page has the header `Referrer-Policy: no-referrer`, its forms send `Origin: null` and get a `403`. Helmet, a common package for Express, sets this header by default. Change its value to `same-origin`. Do not allow `null`, because other sites can send it too.

# Follow-Up

**"Which one is worse?"** Usually XSS. Its code can send the same requests, and it can also read the answers. The usual protections against CSRF do not stop it. So repair XSS first.

**"Does React protect you from both?"** From most XSS, because it shows text as text. But look at links that users write: an address with `javascript:` runs code after a click. React 19 blocks it, older versions do not. React does nothing against CSRF, because the server decides which requests it accepts.

**"Does an API with a token in the `Authorization` header need protection against CSRF?"** Not for these requests: your code adds the header, and another site does not have the token. But the request for a new token often uses a cookie. And code from XSS can copy a token out of `localStorage` and use it on another computer. See [JWT vs session cookies](/javascript/trivia/js-jwt-vs-session-cookies) and [where to keep tokens](/javascript/trivia/js-spa-oauth-token-storage).

**"Can CSRF hit someone who is not signed in?"** Yes, at the sign-in form. Another site can sign Lena in with Omar's account. Omar can then read what she saves. So the check belongs in front of the sign-in too.

**"And what is clickjacking?"** Another site shows your page in a frame and leads the user to click in it. The `Origin` is then your own. The header `Content-Security-Policy: frame-ancestors 'none'` forbids such frames.

**"How do you test your own site?"** For XSS, write `<b>hello</b>` into each field. If it shows up in bold, check that this place cleans its HTML. Test links on their own. For CSRF, repeat a change with the cookie, but with another `Origin` and without the token. The server should refuse it.

# Takeaway

Ask whether someone else's code runs in your page. If it does, it is XSS, and text has to stay text. If someone only makes the browser send a request, it is CSRF, and the server has to check who sent the change.

# Incident Card

**The Vanishing Plant Offers.** On a site for swapping plants, members delete their own offers with the link /offers/81/delete. Since yesterday, offers vanish. The log says that the owners deleted them. Each owner had just clicked a link that someone sent them in a garden forum. The session cookie has HttpOnly, Secure and SameSite=Lax. What do you change first?

- The forum is another origin. Send CORS headers that allow only your own site, so that the browser blocks the requests from the forum.
- Someone has put code into an offer, and it runs when the owner opens the page. Show the text of all offers with textContent.
- A Lax cookie goes along when someone follows a link. Delete only after a POST, which your own page sends with a button. (correct)

Not quite. The owners came by a link from another site, so this is CSRF. No code ran in your page, so textContent changes nothing here. CORS plays no part when someone follows a link: the browser opens the address as a new page. Look at the first row of the cookie table, and reread SameSite: which cookies go along?
