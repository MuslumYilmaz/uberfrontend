---
title: "What is the Content-Type header, and which content types does a frontend developer meet?"
slug: "http-content-types"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked what HTTP content types are and which ones they have used in their own projects"
intent: "Say in 40 seconds what the header is for, name the types from your own work with a place for each, and explain what fetch, the server and the browser do with a missing or wrong type."
target_words: 1800
primary_keyword: "Content-Type header"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-27 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because the page looks at the header from fetch and the browser, not from one framework."
  - "The example (server and client, no packages) was run in Node 22.24 and 24.24 with the code read from the shipped entry, and the output block is what Node 22.24 printed. The number in the boundary is random. The File class is global since Node 20, so the page asks for Node 20 or newer. Node 20 itself was not on the machine."
  - "Run in Node 22.24: Express 5.2.1 and 5.3.0 with express.json() (JSON without the header, text/json, the 500 page and the message it causes), Express 4.22.3 (an empty object for JSON without the header), res.json(), express.static (type by file ending), multer 2.5.0 (hand-written multipart header), readJson against ten kinds of response, and what Axios 1.19.0 and the HttpClient of Angular 21.2.25 send for an object."
  - "Measured in Chromium 159 against local servers: the header for each kind of body, which requests get a preflight and that Access-Control-Allow-Headers: Content-Type lets JSON through, no-cors, the table about nosniff (the same for files of the own site and of another origin), the Console messages, the silent stylesheet (Console, Log and Issues were read), a module that arrives as text/html, an uploaded file with HTML inside, an SVG with a script, a form with a file with and without enctype, EventSource with another type, the Accept header of an img, charset, the file type taken from the name, and a form on another site that sends JSON as text/plain. Firefox and Safari were not tested, so the table names Chromium."
  - "text/json and image/jpg are not in mime-db 1.54.0, the list that Express installs and that takes in the official IANA list. The registry itself was not opened."
  - "The stylesheet row holds for a page with a doctype. On a page without one, Chromium takes a stylesheet of the same origin with any type unless nosniff is set."
  - "rfc-editor.org, fetch.spec.whatwg.org and developer.mozilla.org could not be opened from the work machine, and the other sites in the list of sources were not tried after that. RFC 9110, RFC 7578, RFC 8259, RFC 9239, the Fetch Standard and the MDN pages were read only as far as search results quote them. Open them once before the next update."
  - "The answers 415 (JSON labelled text/plain) and 406 (an Accept that the server cannot meet) were run with the HTTP server of the MCP SDK 1.30.0, which is installed with the Angular tools. Express sends a 415 of its own only for a charset or a compression that it does not know, not for a type."
  - "Internal links point to free pages only: http-path-vs-query-parameters, sse-vs-websocket-real-time, js-axios-vs-ajax-fetch-xhr, js-secure-cors-handling, http-status-codes, js-blank-page-on-load and http-rest-api. http-rest-api is a new page of the same day, so both have to go live together."
search_intent: "A frontend candidate wants to say what the Content-Type header does, know the types that come up in daily work, and tell Content-Type from Accept."
reader_promise: "You can say in 40 seconds what the header is for, name the types you have worked with and where, and explain what fetch, the server and the browser do with a missing or wrong one."
unique_angle: "One lost umbrella goes out as five requests, and the page prints what a server really receives. Then it follows the wrong labels to the place where the mistake shows up: JSON sent as text/plain, a form without its boundary, and a stylesheet that Chrome ignores without a message."
what_this_adds_beyond_basics: "What a list of MIME types leaves out: which header fetch writes for each kind of body, why a hand-written multipart header breaks an upload, how one missing header ends as an error about a \"<\", what nosniff changes for scripts and styles, and a stylesheet that is ignored without a message."
competitor_query: "Content-Type header"
competitor_review_file: "content-reviews/trivia/javascript/http-content-types.json"
competitor_takeaways:
  - "MDN gives the exact rules for the header, its two parameters and the boundary, with one raw request or response for assets, both kinds of form and a JSON API."
  - "GreatFrontEnd puts Content-Type and Accept into a list of REST questions, warns against setting the header for FormData, and has a fetch helper that parses JSON only when the header says so."
  - "freeCodeCamp answers one question, the right type for JSON, in a few paragraphs: application/json, because IANA has registered it."
competitor_gaps:
  - "In what could be read, MDN does not say on this page what fetch writes by itself or how the mistake looks when a label is missing."
  - "In what could be read, GreatFrontEnd prints no real request, and wrong types of scripts and stylesheets do not come up next to these questions."
  - "freeCodeCamp covers JSON only: no forms, no files, no Accept, and nothing on what a browser or a server does with a wrong type."
sources:
  - "https://www.rfc-editor.org/rfc/rfc9110.html"
  - "https://www.rfc-editor.org/rfc/rfc7578.html"
  - "https://www.rfc-editor.org/rfc/rfc8259.html"
  - "https://www.rfc-editor.org/rfc/rfc9239.html"
  - "https://www.iana.org/assignments/media-types/media-types.xhtml"
  - "https://fetch.spec.whatwg.org/"
  - "https://html.spec.whatwg.org/multipage/form-control-infrastructure.html"
  - "https://mimesniff.spec.whatwg.org/"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/415"
  - "https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API/Using_FormData_Objects"
  - "https://expressjs.com/en/5x/api.html"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "What are HTTP content types?", often followed by "Which ones have you worked with?" The follow-ups ask who sets the header, how it differs from Accept, and what happens when it is missing or wrong.

# Short Answer

`Content-Type` is the HTTP header that says what kind of data the body holds, so the other side knows how to read it. `application/json` is JSON, `text/html` is a page. Whoever sends the body sets the header: the client on a request, the server on a response.

`Accept` is another header. It is the client's wish: the types it would like to get back.

A frontend developer mostly meets `application/json` in API calls, `multipart/form-data` in uploads, `application/x-www-form-urlencoded` from plain HTML forms, and the types of the files a page loads, such as `text/css`, `text/javascript` and `image/svg+xml`.

# Deeper Explanation

## The content types a frontend developer meets

The value is also called a media type or MIME type. It has a type, a subtype and sometimes a parameter, such as the character set:

```text
Content-Type: text/html; charset=utf-8

text           the type, a family
html           the subtype, the format
charset=utf-8  a parameter
```

When a subtype ends in `+json` or `+xml`, the body is written in JSON or XML. An SVG picture is XML, so its type is `image/svg+xml`.

*Ten types of many. The first three are the ones you send most; the others mostly come from a server.*

| Type | What the body holds | Where you meet it |
|---|---|---|
| `application/json` | JSON | Calls to a [REST API](/javascript/trivia/http-rest-api), in both directions |
| `multipart/form-data` | Several parts, each with headers of its own | `FormData`, and HTML forms with `enctype="multipart/form-data"`. A form needs it to send a file |
| `application/x-www-form-urlencoded` | Names and values, written like a [query string](/javascript/trivia/http-path-vs-query-parameters) | HTML forms with `method="post"` and no `enctype` |
| `text/html` | A page | Every page you open, and many error pages |
| `text/css` | A stylesheet | `<link rel="stylesheet">` |
| `text/javascript` | A script | `<script>` and `import`. `application/javascript` is an outdated name that still works |
| `image/svg+xml` | An SVG picture | `<img>`. An SVG shows only with this type. Photos are mostly `image/jpeg`, `image/webp` or `image/avif` |
| `text/event-stream` | Messages that arrive one after the other | [Server-Sent Events](/javascript/trivia/sse-vs-websocket-real-time). `EventSource` accepts no other type |
| `text/plain` | Plain text | Text files, and a string that you pass to `fetch` without a header |
| `application/octet-stream` | Bytes of an unknown kind | Files of a type the server does not know. If you open one, the browser saves it. For a download on purpose, use the real type with `Content-Disposition: attachment` |

# Example

## Example: one umbrella, five requests

Somebody has left an umbrella on bus 12, and the app of the bus company reports it. This small server prints the `Content-Type` and the body of every request:

```javascript
// server.mjs
import { createServer } from 'node:http';
import { text } from 'node:stream/consumers';

createServer(async (request, response) => {
  console.log('Content-Type:', request.headers['content-type']);
  console.log(`${await text(request)}\n`);
  response.end();
}).listen(4000);
```

The client reports the umbrella five times. Only the second call sets the header itself:

```javascript
// client.mjs
const found = { item: 'umbrella', bus: 12 };
const json = JSON.stringify(found);

const form = new FormData();
form.append('item', 'umbrella');
form.append('note', new File(['Blue, with a wooden handle'], 'note.txt', { type: 'text/plain' }));

async function send(body, headers) {
  await fetch('http://localhost:4000/found', { method: 'POST', body, headers });
}

await send(json);
await send(json, { 'Content-Type': 'application/json' });
await send(new URLSearchParams(found));
await send(form);
await send(new Blob(['item,bus\numbrella,12'], { type: 'text/csv' }));
```

Start `node server.mjs`, then run `node client.mjs` in a second terminal (Node 20 or newer). Node 22.24 printed this. The number in the boundary is new in every run:

```text
Content-Type: text/plain;charset=UTF-8
{"item":"umbrella","bus":12}

Content-Type: application/json
{"item":"umbrella","bus":12}

Content-Type: application/x-www-form-urlencoded;charset=UTF-8
item=umbrella&bus=12

Content-Type: multipart/form-data; boundary=----formdata-undici-004261721054
------formdata-undici-004261721054
Content-Disposition: form-data; name="item"

umbrella
------formdata-undici-004261721054
Content-Disposition: form-data; name="note"; filename="note.txt"
Content-Type: text/plain

Blue, with a wooden handle
------formdata-undici-004261721054--


Content-Type: text/csv
item,bus
umbrella,12
```

- **The first two bodies are the same, byte for byte.** Only the header differs, and it decides whether a server reads the text as JSON.
- **In the third body, everything is text.** The server gets the `12` as `'12'`. JSON keeps it a number.
- **The fourth body has two parts.** The boundary separates them, and the file brings a `Content-Type` of its own.

## What fetch sets by itself

In Node and in the browser, the value you pass as `body` decides:

*What goes out if you do not set Content-Type.*

| `body` | Header that goes out | What is left for you |
|---|---|---|
| A string, also from `JSON.stringify` | `text/plain;charset=UTF-8` | For JSON, set `application/json` |
| `URLSearchParams` | `application/x-www-form-urlencoded;charset=UTF-8` | Nothing |
| `FormData` | `multipart/form-data; boundary=...` | Nothing. Do not set the header |
| `Blob` or `File`, such as a file from an `<input>` | Its `type`. No header if the type is empty | Give a `Blob` a type when you create it |
| `ArrayBuffer` or `Uint8Array`, raw bytes | No header | Set the type of the data |

A plain object is none of these: it goes out as the text `[object Object]`. [Axios](/javascript/trivia/js-axios-vs-ajax-fetch-xhr) and Angular's `HttpClient` turn an object into JSON and set the header for you.

**Never set the header for a `FormData` yourself.** The boundary is the text that separates the parts. `fetch` makes up a new one for every request and writes it in two places, into the header and between the parts. If you write `multipart/form-data` into the header, the boundary is missing there, and the server cannot find the parts. Multer, an upload package for Express, then reports `Multipart: Boundary not found`. `JSON.stringify(form)` does not help either: it returns `{}`.

```javascript
// In the browser. For JSON, you write the header.
await fetch('/found', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(found),
});

// For a FormData, fetch writes it, with the boundary.
await fetch('/found', { method: 'POST', body: form });
```

## application/json vs text/plain: one missing header

`fetch` sees only a string, so JSON without the header goes out as `text/plain`. Some servers refuse it with `415 Unsupported Media Type`, and you see the problem at once. Others leave the body unread and do not say so. In Express 5, a server framework for Node, the reader `express.json()` does that:

1. `req.body` is `undefined`, although the JSON has arrived. So `req.body.item` throws a `TypeError`.
2. Express answers `500` with an error page in HTML.
3. In Chrome, `response.json()` then fails with `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`.

That sounds like a problem with the response, but the cause is a missing header in the request. The Network tab shows it: `text/plain` under Request Headers. Express 4 is even quieter: `req.body` is `{}`, nothing fails, and a server without a check saves an empty record.

**The type also decides whether the browser asks first.** Before a request with `application/json` goes to another origin (another domain, protocol or port), the browser sends an extra `OPTIONS` request, the preflight. Your request follows only if the server allows the header there, with `Access-Control-Allow-Headers: Content-Type`. `text/plain`, `multipart/form-data` and `application/x-www-form-urlencoded` cause no preflight, because a plain HTML form can send these three to any site anyway. The method `PUT` or an `Authorization` header causes one with any type. See [CORS](/javascript/trivia/js-secure-cors-handling).

## Reading the response

The server sets the header of a response. In Express, `res.json()` does it. In plain Node, you call `response.setHeader('Content-Type', 'text/csv')`.

`response.json()` in the browser does not look at it. It parses whatever has arrived. JSON with the label `text/html` works, and an HTML page with the label `application/json` fails.

HTML in place of JSON is usually an error page, a sign-in page or the start page of a single-page app. So look at the header before you parse:

```javascript
async function readJson(response) {
  const body = await response.text();
  if (body === '') return null; // a 204, or a 201 without a body
  const type = response.headers.get('Content-Type') ?? 'no type';
  if (!/\bjson\b/i.test(type)) {
    throw new Error(`Expected JSON, got ${type}, status ${response.status}`);
  }
  return JSON.parse(body);
}
```

For the `500` above, the message is now `Expected JSON, got text/html; charset=utf-8, status 500`. The helper does not check whether the request worked, so look at the [status](/javascript/trivia/http-status-codes) too.

**`charset`** says how bytes become letters. With a wrong one in the header of a page, `café` can turn into `cafÃ©`, even when `<meta charset>` is right. JSON does not need one: `fetch` always reads it as UTF-8.

## Scripts, styles and nosniff

For the files of a page, the browser does look at the header. How strict it is depends on the tag, and sometimes it guesses the type from the content, which is called sniffing. The response header `X-Content-Type-Options: nosniff` says: go by my label, and do not guess.

*What Chromium 159 does with the type of a file, on a page with a doctype.*

| Where the file is used | Without `nosniff` | With `nosniff` |
|---|---|---|
| `<script src="...">` | Runs, even as `text/html` or without a type. Only image, audio, video and `text/csv` types are refused | Runs only with a JavaScript type, such as `text/javascript` |
| `<script type="module" src="...">` | Runs only with a JavaScript type | Runs only with a JavaScript type |
| `<link rel="stylesheet">` | Works only with `text/css` or without any type | Works only with `text/css` |

- **Without `nosniff`, a stylesheet with a wrong type fails in silence.** Chrome ignores it and writes nothing to the Console. The Network tab shows a normal `200`, and the page has no styles. Servers often choose the type by the ending of the file name, so check that setting first.
- **With `nosniff`, the Console tells you:** `Refused to apply style from '...' because its MIME type ('text/plain') is not a supported stylesheet MIME type`. For a script of your own site, it starts with `Refused to execute script from`. Repair the type and leave `nosniff` on.
- **A module needs the right type in both cases.** Otherwise Chrome reports `Failed to load module script`. If that message names `text/html`, the file is often missing after a release, and the server sent its start page instead. It should send a `404`. See [why a page stays blank](/javascript/trivia/js-blank-page-on-load).
- **Why servers send `nosniff`:** an uploaded file can contain HTML. Without a type, Chromium opens it as a page of your site and runs its script. With `nosniff`, it shows the text.

## Which ones have you worked with?

Say in one sentence what the header is for. Then pick three or four types that you have really used, each with the place and what you learned:

"Mostly `application/json`, in both directions. For photos we used `multipart/form-data`. The first try failed, because I had set the header by hand and the boundary was missing. For live bus positions I read a `text/event-stream`. And once a page lost its styles on a new server: the CSS came as `text/plain`, and the Console was empty."

Expect a question about each sentence, so name only what you can explain.

# Common Pitfall

- **`Content-Type: application/json` on a `GET`.** There is no body to describe, and to another origin it still causes a preflight.
- **`mode: 'no-cors'` against a CORS error.** The browser then drops your `application/json` and sends `text/plain`, and your code cannot read the response.
- **Names that are not official:** `text/json` (right: `application/json`) and `image/jpg` (right: `image/jpeg`). Express does not read a body with the label `text/json`.

# Follow-Up

**"`Content-Type` vs `Accept`: what is the difference?"** `Content-Type` describes the body that is sent, `Accept` the types that the client wants back. A request can have both. If a server cannot read the type of your body, the right status is `415`. Express leaves the body unread instead. A server that has nothing you accept can answer `406`, or send what it has. By default, `fetch` sends `Accept: */*`, which means anything. For an `<img>`, Chrome names `image/avif` and `image/webp`, so one address can send AVIF or JPEG.

**"`multipart/form-data` vs `application/x-www-form-urlencoded`: when do you use which?"** `multipart/form-data` as soon as there is a file, because it sends the bytes as they are. `application/x-www-form-urlencoded` is fine for a few short fields. It writes most bytes as three characters, such as `%C3`, so a photo would become more than twice as big. It is also the default of an HTML form, which then sends only the name of a file.

**"Can the server trust the `Content-Type` of an upload?"** No. The browser takes it from the file name, and anyone can write any header. The server has to look at the bytes and accept only the types it needs. When it sends the file out again, it sets the type itself, plus `nosniff`. An SVG can hold a script, which runs when somebody opens its address. So refuse SVG, or send it with `Content-Disposition: attachment`.

**"Why not send JSON as `text/plain` and save the preflight?"** Because then a form on a stranger's site can send it too, and the browser does not ask your server first. If your user's cookies are sent along, the server takes it for a request of your user. This attack is called CSRF. A server that accepts only `application/json`, and no body without a type, makes the browser ask first. Use `SameSite` cookies and CSRF tokens too.

# Takeaway

`Content-Type` is the label on the body, and whoever sends the body writes it. `fetch` writes it for forms. For JSON, you write it. When a script, a stylesheet or a response does not work, read this header first.

# Incident Card

**Dashes in Place of the Photo.** People report things that they found on a bus. In the app, every request goes through one fetch helper, which sets Content-Type: application/json. Reports with text are saved. Now people can add a photo, and the app sends text and photo as FormData through the same helper. The Express server is ready for uploads, but it answers 400: Unexpected token '-', "------WebK"... is not valid JSON. What is the right fix?

- The label is wrong. When the body is a FormData, the helper has to set Content-Type: multipart/form-data, so that the server reads it as an upload.
- The helper must not set the header for a FormData at all. fetch then writes it, together with the boundary that separates text and photo. (correct)
- The server expects JSON and gets a form. The helper has to pass the FormData through JSON.stringify first, so that body and header fit.

Not quite. JSON.stringify turns a FormData into {}, so text and photo are gone. And multipart/form-data written by hand has no boundary, so the server cannot tell where the photo begins. Only fetch knows the boundary it has made up. Reread What fetch sets by itself.
