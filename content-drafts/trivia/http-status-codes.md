---
title: "HTTP Status Codes for Frontend Developers"
slug: "http-status-codes"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who get a question about status codes, or have to pick codes while designing the API for a screen"
intent: "Say what each common status code tells the interface to do, separate the pairs interviewers ask about, turn a fetch response into the states of a screen, and pick codes in an API design round."
target_words: 1300
primary_keyword: "http status codes"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-24 into cdn/questions/javascript/trivia.json as a free trivia page. tech stays javascript because the reader handles the codes in fetch code, not in one framework."
  - "What fetch does on each status and redirect, the method after 301, 302, 303, 307 and 308, a 304 with and without an own If-None-Match, a 204 with response.json(), a refused connection, a missing CORS header, Retry-After on the same and on another origin, and a stale If-Match were run against a small local server in Node 22.23 and Chromium 143 on 2026-12-24."
  - "The example function passed 35 cases in Node and 40 in Chromium, with the code read from the shipped entry."
  - "The meaning of each code, safe and idempotent methods and unknown codes come from RFC 9110; 429 from RFC 6585; PATCH from RFC 5789; problem details from RFC 9457."
  - "Idempotency-Key was an active Internet-Draft (version 09) on 2026-12-24. Check it again before the next update."
  - "Internal links point to free pages only: http-caching-basics, js-axios-vs-ajax-fetch-xhr, js-secure-cors-handling, react-fetch-list-states and js-retry-with-delay."
search_intent: "A frontend candidate wants to know what the common HTTP status codes mean, how the often confused pairs differ, and which code to pick in an API design round."
reader_promise: "You can say what each common status code tells the interface to do, separate the pairs interviewers ask about, turn a fetch response into the states of a screen, and pick codes when you design an API."
unique_angle: "Every code is tied to what the screen does next and to whether the request may be sent again, and what fetch does on each status and redirect was run against a local server in Node and Chromium."
what_this_adds_beyond_basics: "The failures a list of codes leaves out: a 301 that turns a saved form into a GET, a 502 that the page never sees because CORS hides it, an ended session that looks like a 200, and a 504 after which the work may be done."
competitor_query: "http status codes"
competitor_review_file: "content-reviews/trivia/javascript/http-status-codes.json"
competitor_takeaways:
  - "MDN lists about 60 codes in five classes, one or two sentences each, and gives every code a page of its own with a link to the specification."
  - "GreatFrontEnd's REST API questions map seven groups of codes to what the interface shows, start with five product scenarios, and add a typed fetch helper, sentences to say and a timed drill."
  - "Pusher's two-part tutorial explains about 45 codes and lets the reader run a small server and watch a 301 or 302 turn a POST into a GET."
competitor_gaps:
  - "MDN does not say what an interface should do on a status, nor that fetch resolves on 4xx and 5xx, and it does not compare 502, 503 and 504 with each other."
  - "GreatFrontEnd has no redirect codes apart from the list of classes, no 410, 412, 502, 503 or 504, and does not say how 400 and 422 differ."
  - "Pusher has nothing on 422, Retry-After, sending a request again or an error format, and never says that fetch resolves on error statuses."
sources:
  - "https://www.rfc-editor.org/rfc/rfc9110.html"
  - "https://www.rfc-editor.org/rfc/rfc9111.html"
  - "https://www.rfc-editor.org/rfc/rfc6585.html"
  - "https://www.rfc-editor.org/rfc/rfc5789.html"
  - "https://www.rfc-editor.org/rfc/rfc9457.html"
  - "https://fetch.spec.whatwg.org/"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Expose-Headers"
  - "https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/"
  - "https://graphql.github.io/graphql-over-http/draft/"
last_fact_checked_at: "2026-12-24"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

HTTP status codes come up as a direct question, such as "401 or 403?", and in a design round, where you design the API for a screen and pick a code for every outcome. Both test whether you know what each code tells the interface to do next. The examples use one product, a tool for booking meeting rooms.

# Short Answer

- **2xx: it worked.** Show the data or confirm the action.
- **3xx: look somewhere else.** The browser handles this by itself, so your code normally sees only the final answer.
- **4xx: the request is the problem.** Something has to change first: the user signs in, corrects a field or opens something else. After a 429, waiting is enough.
- **5xx: the server failed.** The user did nothing wrong, and the same request may work later.

Treat a code you do not know like the first code of its class: an unknown 4xx like 400, an unknown 5xx like 500.

# Deeper Explanation

## What each code means for the screen

*2xx: it worked. Nothing here has to be sent again.*

| Status | What it means | What the interface does |
|---|---|---|
| `200` OK | The request worked, and the answer normally has a body | Show the data. An empty list is a 200 too: show the empty state |
| `201` Created | A new item exists. `Location` can hold its address | Show the new item or open its page |
| `202` Accepted | The server took the job but has not finished it | Show that the work is running, and ask a status address for the result |
| `204` No Content | It worked, and there is no body | Update the screen with what you already have. Do not parse a body |

*3xx: look somewhere else. The browser follows redirects by itself, so there is nothing to send again.*

| Status | What it means | What the interface does |
|---|---|---|
| `301`, `308` | Moved for good | Change the address in your code |
| `302`, `307` | Moved for now | Keep using the old address |
| `303` See Other | The result is at another address, to be read with a GET | Nothing. Typical after a normal form submit |
| `304` Not Modified | The browser's saved copy is still good | Nothing. `fetch` normally returns the saved copy as a 200 |

*4xx: the request is the problem.*

| Status | What it means | What the interface does | Send it again? |
|---|---|---|---|
| `400` Bad Request | The server cannot or will not process the request as sent | If the body names fields, mark them. If not, show a general error and log it: it is usually a bug in the page | Only after a fix |
| `401` Unauthorized | Not signed in, or the session has ended | Ask for sign-in, then bring the user back | Yes, after sign-in |
| `403` Forbidden | This user may not do this | Say that access is missing. Do not open the sign-in page | No |
| `404` Not Found | Nothing at this address, or the server does not want to say | Say that it was not found, and offer a way back | No |
| `409` Conflict | The request does not fit the current state of the data | Show the conflict and let the user decide | After the user has decided |
| `410` Gone | It was here and is gone for good | Say that it was removed, and drop saved links to it | No |
| `412` Precondition Failed | A condition such as `If-Match` failed: the data changed after the page loaded it | Load the new version and keep the user's text | With the new version |
| `422` Unprocessable Content | The server can read the request, but a value breaks a rule | Show the message next to the field | After a correction |
| `429` Too Many Requests | Too many requests in a short time | Wait, and tell the user | Yes, after the time in `Retry-After` |

*5xx: the server failed. The key for a POST is explained under Which requests may be sent again.*

| Status | What it means | What the interface does | Send it again? |
|---|---|---|---|
| `500` Internal Server Error | The server's own code failed | Say that the problem is on our side, and offer another try | GET yes, POST only with a key |
| `502` Bad Gateway | A gateway got no usable answer from the server behind it | The same message | GET yes, POST only with a key |
| `503` Service Unavailable | Too much load, or maintenance | Say when to come back, if `Retry-After` tells you | After the wait, POST only with a key |
| `504` Gateway Timeout | A gateway got no answer from the server behind it in time | The same message. The work may already be done | GET yes, POST only with a key |

On a 304, the server confirms that the browser's saved copy is still good and sends no body. How the two agree on that is in [HTTP caching: Cache-Control, ETag and 304](/javascript/trivia/http-caching-basics).

## The pairs interviewers ask about

**401 or 403?** After a 401, signing in helps. After a 403, signing in again does not. The names mislead: 401 is called Unauthorized but means not signed in.

- The session ends while someone fills in the booking form: 401. Ask for sign-in and bring them back to the filled form.
- A guest opens the page for managing rooms: 403. If you send them to the sign-in page, they sign in and get the same 403 again.
- Some services answer 404 instead, because a 403 can confirm that the item exists. Use a text that fits both: "This booking does not exist, or you cannot open it."

**301 or 302, and what do 307 and 308 add?** After a 301 or 302, the browser sends a POST on as a GET without its body. After a 307 or 308, method and body stay. A browser may save a 301 or 308 and skip the old address next time, so test a move with 302 or 307 first.

*Moved for good or for now, and what happens to a POST. A 303 always means: read the result with a GET.*

| Moved | A POST becomes a GET | The method stays |
|---|---|---|
| For good | `301` | `308` |
| For now | `302` | `307` |

Example: the booking endpoint moves from `/book` to `/bookings` with a 301, and the form still posts to `/book`. The server receives `GET /bookings` and answers 200 with a list. The page shows success, and nothing was booked. With a 308, the POST would have arrived.

**400 or 422?** 400: the server cannot read the request, for example because the JSON is broken. That is a bug in our code. 422: it can read the request, but a value breaks a rule, such as a booking that ends before it starts. That message belongs next to the end time. Many APIs use 400 for both, so let the body decide: if it names fields, mark them.

**404 or 410?** 404: nothing is here, and the server does not say whether that will change. 410: it was here and will not come back. A typing error in the address is a 404. For a cancelled booking, a 410 lets the page say "This booking was cancelled" and remove it from the recent list.

**500, 502, 503 or 504?** They say who failed:

- 500: the server's own code failed.
- 502: the server behind a gateway gave no usable answer.
- 504: the server behind a gateway did not answer in time.
- 503: the server is overloaded or down for maintenance.

The user can fix none of these. For 500, 502 and 504, say: "We could not load your bookings. Please try again." For a 503 with `Retry-After`, say when to come back. The number belongs in your log, where it tells the team which server to look at. After a 502 or 504, the booking may have been saved anyway, so load the list before you send it again.

# Example

## From a status to a screen

A screen needs only a few states: data, nothing there, sign in, not allowed, conflict, fix the form, wait, and try again later. One function can turn every outcome into one of them.

```javascript
// Turns every outcome of a request into one of the few states a screen can show.
export async function requestState(url, options) {
  let response;
  let text;
  try {
    response = await fetch(url, options); // resolves on 404 and 500 too
    text = await response.text(); // '' for a 204, where response.json() would throw
  } catch (error) {
    if (error.name === 'AbortError') throw error; // cancelled by our own code
    return { state: 'tryLater' }; // offline, timed out or blocked by CORS: there is no status
  }

  const { status, headers } = response;
  const body = parseJson(text);

  if (response.ok && body !== undefined) return { state: 'data', data: body };
  if (status === 401) return { state: 'signIn' };
  if (status === 403) return { state: 'notAllowed' };
  if (status === 404 || status === 410) return { state: 'notFound' };
  if (status === 409 || status === 412) return { state: 'conflict' };
  if ((status === 422 || status === 400) && body?.errors) return { state: 'fixForm', errors: body.errors };
  if (status === 429 || status === 503) return { state: 'wait', ms: waitTime(headers.get('Retry-After')) };
  return { state: 'tryLater', status }; // 500, 502, 504, an unknown code, or a 200 with an HTML page
}

function parseJson(text) {
  if (text === '') return null; // no body is fine
  try {
    return JSON.parse(text);
  } catch {
    return undefined; // not JSON, for example the error page of a gateway
  }
}

// Retry-After holds a number of seconds or a date.
function waitTime(value, fallback = 5_000) {
  if (!value) return fallback; // not sent, or hidden by CORS
  const ms = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
  return Number.isNaN(ms) ? fallback : Math.max(0, ms);
}
```

The traps it handles:

- **`fetch` resolves on 404 and 500.** It rejects only when there is no answer your code may read. See [fetch and Axios compared](/javascript/trivia/js-axios-vs-ajax-fetch-xhr).
- **`response.json()` throws when the body is not JSON.** A 204 has no body, and a gateway can send an HTML page with its 502. So read the text first.
- **Some failures have no status.** A refused connection and a CORS failure both arrive as a `TypeError`. [Why CORS hides the answer](/javascript/trivia/js-secure-cors-handling).
- **A redirect to a sign-in page looks like success.** If the server answers an ended session with a 302 to an HTML page, your code sees a 200 with HTML. An API should answer 401.
- **`Retry-After` has two forms:** a number of seconds, such as `120`, or a date. On another origin, your code can read it only if the server lists it in `Access-Control-Expose-Headers`.

The form has two jobs around this function. While the request runs, it turns the button off, so a double click sends one booking. After an error, it keeps what the user typed.

## Picking codes when you design the API

List what can happen on the screen, including the bad outcomes, and give each one a code. Then the page can decide what to show without reading the text of a message.

*One screen for booking rooms, and the code for each outcome.*

| What happens | Answer | Why |
|---|---|---|
| A booking is created | `201` with `Location` and the booking | The page can show it without another request |
| A booking is cancelled | `204` | There is nothing to send back |
| No room is free at that time | `200` with an empty list | The search worked. A 404 would say that the address is wrong |
| A report over a whole year is exported | `202` with the address of the job | The page asks that address until the file is ready |
| The end is before the start | `422` that names the field | The form marks the field |
| Someone else took the room a moment ago | `409` | The server found the conflict itself. The user picks another time |
| Two people edit the same booking | `412` | The page sent a condition: the `ETag` it had loaded, as `If-Match`. The second save carries an old one |
| Too many searches in a row | `429` with `Retry-After` | The page knows how long to wait |

Error bodies have a standard format, problem details (RFC 9457). It defines members such as `type`, `title`, `status` and `detail`, and you may add your own. Here, `errors` names the field:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://rooms.example/problems/invalid-booking",
  "title": "The booking is not valid",
  "status": 422,
  "errors": [
    { "pointer": "#/endsAt", "detail": "The end must be after the start." }
  ]
}
```

**Why not 200 with `{ "error": ... }`?** Everything that reads the status then takes the failure for a success: `response.ok` is `true`, a cache may store the answer, and monitoring counts no error. GraphQL is the known exception: its servers often answer 200 and list problems under `errors`, because one answer can hold data and errors together.

## Which requests may be sent again

- **GET, HEAD and OPTIONS are safe.** They only read, so you may repeat them.
- **PUT and DELETE are idempotent.** Two identical requests leave the server in the same state as one. A second DELETE may answer 404, and the booking is still gone.
- **POST and PATCH are neither by default.** After a lost connection, a 502 or a 504, you do not know whether the work was done. A second POST can book the room twice.

Before you repeat a POST, give it a key: create one per user action with `crypto.randomUUID()`, send it with every try, and let the server answer a known key with the first result. The usual header, `Idempotency-Key`, is still a draft, so client and server have to agree on it.

Your code may repeat a request by itself after a failed connection, 429, 502, 503 or 504. Wait longer each time, respect `Retry-After`, and stop after a few tries. After a 500, leave the next try to the user: the same request often fails the same way again.

Practice with [a list with loading, error and empty states](/react/coding/react-fetch-list-states) and [a retry with a delay](/javascript/coding/js-retry-with-delay).

# Common Pitfall

- Handling errors only in `catch`. A 404 never gets there; check `response.ok`.
- Sending every 403 to the sign-in page.
- Answering 404 for a search without results.
- Showing one red message for everything. A 401, a 422 and a 503 need different next steps.

# Follow-Up

**"The server log says 502, but the page gets only `TypeError: Failed to fetch`. Why?"** The 502 came from a gateway that did not add the CORS headers, so the browser hides the status from your code. The developer tools still show it in the details of the request. The fix belongs on the gateway.

**"Several requests get a 401 at the same moment. What do you do?"** Renew the session once while the others wait, then send each request again, once. If that fails, ask for sign-in. Without the limit, the page can loop.

# Takeaway

The first digit says who has to act, the exact code picks the state of the screen, and the method decides whether the request may be sent again.

# Incident Card

**Booking Saved, but Not There.** The team moved the booking endpoint from /api/book to /api/bookings and left a 301 on the old address. The form still posts to the old one. It now shows "Booking saved", but no booking exists, and the server log shows GET /api/bookings with status 200. What went wrong?

- fetch does not follow a redirect for a POST, so the form took the 301 itself for success. It has to read Location and send the POST again.
- After a 301, the browser sends the POST on as a GET without its body. The old address needs a 308, and the form needs the new address. (correct)
- The new endpoint answered 200 instead of 201, so the new booking was treated as a read and dropped. It has to answer 201 with Location.

Not quite. fetch follows redirects by itself, and the status in the answer does not decide what the server stores. The log shows a GET: after a 301, a POST is sent on as a GET without its body. Reread The pairs interviewers ask about.
