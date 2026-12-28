---
title: "What is a REST API? Explained for frontend developers"
slug: "http-rest-api"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked what a REST API is, in a first talk or as a follow-up on their own project"
intent: "Explain a REST API in about 40 seconds with one example, name what each method promises, and say what the browser does with the requests."
target_words: 1800
primary_keyword: "what is a rest api"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-27 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because the page looks at REST from the client side, with fetch, and not from one framework."
  - "The example (server with Express 5.3.0, client with fetch) was run in Node 22.24 with the code read from the shipped entry, and the output block is what it printed. The POST request and its answer were recorded on the wire. The headers that the page leaves out are connection, accept, accept-language, sec-fetch-mode, user-agent, accept-encoding and content-length in the request, and X-Powered-By, Content-Length, ETag, Date, Connection and Keep-Alive in the answer."
  - "The section about the browser was measured in Chromium 159 against two local servers: prefetching sends the GET of a link that nobody clicked, a form with the method put, patch or delete sends a GET, OPTIONS goes out before PUT, PATCH, DELETE and a POST with JSON to another origin, the request itself stays away when the server does not agree, Location is null on another origin until the server exposes it, and a successful PATCH, PUT, DELETE or POST drops the saved copy of that one address only. Chromium remembers the answer to OPTIONS for about five seconds, which the page leaves out. When a used connection closed without an answer, Chromium sent a POST a second time by itself, and a look at the list can come too early or from an old copy. The page therefore advises a key for a repeated POST. Firefox and Safari were not tested."
  - "The sites of the RFC Editor, the IETF, MDN, GraphQL, Roy Fielding (roy.gbiv.com and ics.uci.edu), restfulapi.net and GreatFrontEnd could not be opened from the work machine. RFC 9110, RFC 9111, RFC 5789, chapter 5 of the dissertation, the post of 2008, the Fetch Standard, the HTML Standard and the MDN and GraphQL pages were read only as far as search results quote them. Open them once before the next update."
  - "GraphQL: the specification for GraphQL over HTTP had its first release in November 2026 and names other status codes than 200 for failed requests. The page therefore says nothing about the status codes of GraphQL servers, only usually one address and mostly POST."
  - "The page about status codes already covers what each code means for the screen and which requests may be sent again, and the page about path and query parameters covers addresses. This page names both topics in a sentence or two and links to them."
  - "Internal links point to free pages only: http-path-vs-query-parameters, http-status-codes, http-caching-basics, html-form-default-method, js-secure-cors-handling, js-xhr-withcredentials-fetch-credentials, react-fetch-list-states and react-rest-and-graphql-list. A page about JWT and session cookies is planned for the same day. When it is live, link it from the follow-up about signing in."
search_intent: "A frontend candidate has to explain in simple words what a REST API is, with an example, and to say which methods they used in a project and why."
reader_promise: "You can explain a REST API in about 40 seconds with one small example, say what each method promises, and tell an interviewer what the browser does with the requests your app sends."
unique_angle: "One box goes through six real requests, where the same body keeps the label with PATCH and loses it with PUT. After that the page looks from the browser side: early GET requests, forms, the OPTIONS request, hidden headers and old copies, each one measured in Chromium."
what_this_adds_beyond_basics: "What a definition with a list of methods leaves out: a label that is lost because PUT got one field, a GET that the browser sends before anyone clicks, a form that turns DELETE into GET, a Location header that is hidden on another origin, and a list that stays old after a PATCH."
competitor_query: "what is a rest api"
competitor_review_file: "content-reviews/trivia/javascript/http-rest-api.json"
competitor_takeaways:
  - "MDN keeps the definition short, says that many HTTP APIs are called RESTful although they do not follow all the rules, and tells beginners what the word means in daily work."
  - "GreatFrontEnd collects 30 questions for frontend candidates and starts from product situations, such as a profile form or a double click on a pay button."
  - "restfulapi.net explains every rule of REST one by one, separates REST from HTTP, and shows what links in an answer are for."
competitor_gaps:
  - "In what could be read, the MDN glossary entry has no request, no answer and no code, so a beginner still does not see a REST API at work."
  - "GreatFrontEnd answers many separate questions. In what could be read, no single example goes through all methods, and the browser cache and early GET requests do not come up."
  - "restfulapi.net writes for people who design APIs. In what could be read, it does not say what the browser does with a method, what a form can send or which copies stay old after a change."
sources:
  - "https://www.rfc-editor.org/rfc/rfc9110.html"
  - "https://www.rfc-editor.org/rfc/rfc9111.html"
  - "https://www.rfc-editor.org/rfc/rfc5789.txt"
  - "https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm"
  - "https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven"
  - "https://fetch.spec.whatwg.org/"
  - "https://html.spec.whatwg.org/multipage/form-control-infrastructure.html"
  - "https://developer.mozilla.org/en-US/docs/Glossary/REST"
  - "https://developer.mozilla.org/en-US/docs/Glossary/Idempotent"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/PATCH"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/201"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Expose-Headers"
  - "https://graphql.org/learn/serving-over-http/"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

A colleague who builds user interfaces wants to know what a REST API is. What do you say, which small example do you pick, and what does each HTTP method promise to the browser and to your code?

# Short Answer

A **REST API** gives each thing an address, its URL, and you work with it through plain HTTP requests.

Take an app for moving to a new home, where every box has a number. `/boxes` is the list, and `/boxes/3` is one box. The method says what should happen: `GET` reads a box, `PATCH` changes its room, `DELETE` removes it, and `POST` to the list adds one. The server answers with a status code and usually JSON. Each request is complete on its own, so the server does not have to remember the last one.

If an interviewer asks "What is a REST API?", this is enough for a start. An API (application programming interface) is the agreed way for one program to use another. REST is short for Representational State Transfer. It is a style, a set of rules for client and server, not a protocol and not a library.

# Deeper Explanation

## The main ideas, shown on one request

You pack a box with old photos, put it in the hall and press Save. The app sends this request, shown without some headers:

```http
POST /boxes HTTP/1.1
Host: localhost:4000
Content-Type: application/json

{"label":"Old photos","room":"hall"}
```

The server answers with this **response**, also without some headers:

```http
HTTP/1.1 201 Created
Location: /boxes/3
Content-Type: application/json; charset=utf-8

{"id":3,"label":"Old photos","room":"hall"}
```

- **Address.** It names a **resource**, which is anything the API can talk about: one box, the list of boxes, a room. By convention it is a noun, `/boxes` and not `/getBoxes`. A filter goes behind the `?`, as in `/boxes?room=hall`. See [path or query parameter](/javascript/trivia/http-path-vs-query-parameters).
- **Method.** The first word says what should happen. A `GET` reads at every address, `/boxes` as well as `/rooms`, and a `DELETE` removes, if the address allows it. This is one part of what REST calls a **uniform interface**. A method and an address together, such as `GET /boxes`, are often called an **endpoint**.
- **Representation.** The box itself stays in the hall. What travels is a note about it, here the JSON in the body, and REST calls this note a **representation**. The long name says the same: the state of the box is transferred as a representation. `Content-Type` names its format. The same box could also arrive as an HTML page.
- **Status code.** It says how it went. You will meet these most: `200` (fine), `201` (created), `204` (done, nothing to send), `400` or `422` (something is wrong with what you sent), `401` (not signed in), `403` (not allowed), `404` (not there) and `500` (the server failed). What the screen does with each one is in [HTTP status codes](/javascript/trivia/http-status-codes).
- **Stateless.** Every request brings all that the server needs to understand it. "The next page, please" is not enough, `GET /boxes?page=2` is. The server does store the boxes, but it does not remember where you are in the app. So any machine that uses the same data can answer the next request.
- **Caching.** An answer can say that it may be used again, and for how long. During that time, the browser can answer the next `GET` for this address itself. See [HTTP caching](/javascript/trivia/http-caching-basics).

## The methods and what they promise

Each method has a fixed meaning, except `POST`: what it does is up to the address, and at a list it usually adds something. Together they cover create, read, update and delete, in short **CRUD**. Two words say what you can rely on: safe and idempotent.

*What HTTP promises for each method.*

| Method | In the app | Safe (only reads) | Idempotent (twice is like once) |
|---|---|---|---|
| `GET` | Read the list or one box | Yes | Yes |
| `POST` | Add a box to the list | No | Not promised: sent twice, there are two boxes |
| `PUT` | Replace a box with the one you send | No | Yes |
| `PATCH` | Change some fields of a box | No | Not promised |
| `DELETE` | Remove a box | No | Yes: sent twice, the box is still gone |

HTTP does not check these promises. The server has to keep them, because browsers and your own code act on them:

- **Safe:** the request only reads. A browser may therefore send a `GET` before anyone clicks, so a `GET` must not add, change or remove a box.
- **Idempotent:** a request sent twice leaves the same data as a request sent once. So an app may repeat a `PUT` or a `DELETE` after a lost connection.

Only the data on the server counts here, not the response. The first `DELETE /boxes/3` gets a `204`, the second one a `404`, and the box is gone after both. With `PATCH`, it depends on the change: "the room is the office" can be sent twice, "one shelf higher" cannot.

You will meet two more safe methods: `HEAD` works like `GET` but gets no body back, and `OPTIONS` asks what is allowed.

# Example

## Example: one box, from packing to unpacking

This server keeps the boxes in memory and does not check what you send. Compare `put` and `patch`. In this code, they differ in one point: what happens to a field that was not sent.

```javascript
// server.mjs, with Express 5
import express from 'express';

const app = express();
app.use(express.json()); // reads a JSON body into req.body

const boxes = new Map();
function save(id, { label, room }) {
  const box = { id, label, room };
  boxes.set(id, box);
  return box;
}
save(1, { label: 'Plates', room: 'kitchen' });
save(2, { label: 'Coats', room: 'hall' });
let nextId = 3;

// The list
app.get('/boxes', (req, res) => res.json([...boxes.values()]));
app.post('/boxes', (req, res) => {
  const box = save(nextId++, req.body);
  res.status(201).location(`/boxes/${box.id}`).json(box);
});

// One box. For every address with an id, find the box first.
app.param('id', (req, res, next, id) => {
  req.box = boxes.get(Number(id));
  if (req.box) next();
  else res.status(404).json({ error: 'No such box' });
});
app.get('/boxes/:id', (req, res) => res.json(req.box));

// PUT: what was sent is the whole new box.
app.put('/boxes/:id', (req, res) => {
  res.json(save(req.box.id, req.body));
});
// PATCH: the old box, with the sent fields on top.
app.patch('/boxes/:id', (req, res) => {
  res.json(save(req.box.id, { ...req.box, ...req.body }));
});
app.delete('/boxes/:id', (req, res) => {
  boxes.delete(req.box.id);
  res.status(204).end();
});

app.listen(4000);
```

The client sends six requests and prints each one with its answer:

```javascript
// client.mjs
async function send(method, path, data) {
  const options = { method };
  if (data) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(data);
  }
  const response = await fetch(new URL(path, 'http://localhost:4000'), options);
  console.log(`${method} ${path} ${options.body ?? ''}`.trim());
  console.log(`   ${response.status} ${await response.text()}`.trimEnd());
  return response;
}

await send('GET', '/boxes');
const created = await send('POST', '/boxes', { label: 'Old photos', room: 'hall' });
const box = created.headers.get('Location'); // its address, in some APIs a full URL
await send('PATCH', box, { room: 'office' });
await send('PUT', box, { room: 'office' });
await send('DELETE', box);
await send('GET', box);
```

Install Express with `npm install express` and start `node server.mjs`, which prints nothing. In a second terminal, the first run of `node client.mjs` prints:

```text
GET /boxes
   200 [{"id":1,"label":"Plates","room":"kitchen"},{"id":2,"label":"Coats","room":"hall"}]
POST /boxes {"label":"Old photos","room":"hall"}
   201 {"id":3,"label":"Old photos","room":"hall"}
PATCH /boxes/3 {"room":"office"}
   200 {"id":3,"label":"Old photos","room":"office"}
PUT /boxes/3 {"room":"office"}
   200 {"id":3,"room":"office"}
DELETE /boxes/3
   204
GET /boxes/3
   404 {"error":"No such box"}
```

- **`POST`:** the answer brings the new box with its number, so the app can show it at once, without another request. `Location` brings its address, so the client above never writes `/boxes/3` itself.
- **`PATCH` and `PUT`:** both sent only the room. `PATCH` kept the label. `PUT` replaced the whole box, so the label is gone, and nobody knows what is inside. A stricter server would answer `422`, because the label is missing. With `PUT`, send every field.
- **`DELETE`:** a `204` has no body, so `response.json()` would throw. Afterwards, the address gives a `404`. `fetch` does not throw for that, so check `response.ok`.

## What the browser does with the method

The browser reads the method too. It acts before and after your request, as tested here in Chromium 159:

- **It may send a `GET` without a click.** A page can ask the browser to load its links ahead of time, so that they open faster. Search engines open links too, and so do chat apps that show a preview. This is one practical reason why a `GET` must only read.
- **A plain form can send only `GET` and `POST`.** `<form method="delete">` sends a `GET`, the [default of a form](/html/trivia/html-form-default-method). For the other methods you need JavaScript, for example `fetch`.
- **It asks another origin first.** If the API lives on another origin, such as another domain or port, the browser asks before it sends a `PUT`, a `PATCH`, a `DELETE` or a `POST` with `Content-Type: application/json`. The question is an `OPTIONS` request, called a **preflight**. If the server does not agree, your own request is never sent. One click can therefore be two lines in the network tab. The rules behind this are called [CORS](/javascript/trivia/js-secure-cors-handling).
- **It hides most headers that come from another origin.** With such an API, `response.headers.get('Location')` is `null`, unless the server lists `Location` in `Access-Control-Expose-Headers`. The id in the JSON does the same job.
- **It saves answers by address.** Suppose the answers may be used again for ten minutes. After a successful `PATCH /boxes/3`, the browser drops its copy of `/boxes/3`. But the list is another address, and its old copy stays. So put the box from the answer into your list, or load the list with `fetch('/boxes', { cache: 'no-cache' })`, which asks the server first.

## The methods in your own project

The next question is often which methods you have used yourself. Take one screen, and for each request say why you chose the method and what your code did with the answer. For the boxes:

*One screen of the app, told as four requests.*

| On the screen | Request | Why this method | What the code does with the answer |
|---|---|---|---|
| Open the list | `GET /boxes` | It only reads | Shows the boxes, or a message if there are none |
| Save a new box | `POST /boxes` | The server picks the number | Adds the box from the answer to the list, now with its number |
| Pick another room | `PATCH /boxes/3` | Only one field changes | Shows the room from the answer. If it failed, shows the old room again |
| Click Unpacked | `DELETE /boxes/3` | The box is no longer needed | Removes the row. After a `204` there is no JSON to read |

There is no `PUT`, because no screen replaces a whole box. Say that too: it shows that you made a choice. Name only methods that you really used, and have one problem ready that you solved, such as a list that stayed old after a `PATCH`.

To practice the first row, build [a list with loading, error and empty states](/react/coding/react-fetch-list-states).

## Compared with GraphQL and with any JSON API

**GraphQL** usually has one address, and a query in the body names the fields you want. One request can bring a box together with its room and its owner, where REST may need several. In return, a REST answer can be saved under its own address, while GraphQL queries mostly go out as a `POST` to that one address, so many GraphQL clients bring their own cache. To see the difference in code, build [the same list from REST and GraphQL](/react/coding/react-rest-and-graphql-list).

**A JSON API over HTTP** can work well without being REST. With `POST /service` and `{ "action": "moveBox", "id": 3, "room": "office" }`, the address does not name the box, and the method does not say what happens. This style is often called **RPC** (remote procedure call). For the browser, a cache and the list in the network tab, every action is the same `POST /service`.

# Common Pitfall

- **A verb in the address,** such as `/moveBox` or `/boxes/3/delete`. By convention, the method is the verb: `PATCH /boxes/3` moves the box, and `DELETE /boxes/3` removes it. If no method fits, name the thing that the action creates: `POST /boxes/3/reminders` for a reminder.
- **`200` for an error.** With `200` and `{ "error": "No such box" }`, `response.ok` is `true`, and the screen shows a box without a label.
- **`POST` for everything.** The browser then has to load every list again, and your code cannot tell which requests it may repeat.
- **`PUT` with only the changed fields.** The others are lost. This can also start months later, when boxes get a new field such as `weight` and an old form still saves without it. Use `PATCH`. If you read the whole box first and send it all back, you undo what someone else changed in between.
- **`method: 'patch'` in small letters.** `fetch` turns `'delete'` into `DELETE`, but it sends `patch` as it is. Node's server answers `400`, and with an API on another origin you see a CORS error. Write `PATCH`.

# Follow-Up

**"`POST` or `PUT` for something new?"** `POST` to the list, if the server picks the number. `PUT` to the final address, if the client picks the name, such as `PUT /rooms/garage`. Sent twice, it still makes one garage.

**"How can it be stateless if I am signed in?"** Each request proves again who you are, with a cookie that the browser adds or an `Authorization` header that your code adds. Strictly speaking, a session that the server stores breaks the rule, because the request is not complete without it. Many APIs do it anyway. For [cookies to another origin](/javascript/trivia/js-xhr-withcredentials-fetch-credentials), `fetch` needs `credentials: 'include'`.

**"The connection broke after Save. May the app send the request again?"** A `PUT` or a `DELETE`, yes, and a `404` for the second `DELETE` means done. A `POST` only if client and server agreed on a key, such as an `Idempotency-Key` header, by which the server spots the repeat. Otherwise you can get two boxes, as with a double click on Save. So switch the button off while the request runs.

**"What are the rules of REST, and does your API follow them?"** There are six:

1. Client and server are separate.
2. Each request is stateless.
3. Answers say whether they may be cached.
4. All resources share one uniform interface.
5. There may be layers in between, such as a cache server.
6. Optional: the server may send code that the client runs.

Rule 4 also asks for links, known as **HATEOAS**: a response tells the client where it can go next, as an HTML page does. Most APIs skip this. Roy Fielding, who described REST in 2000, does not count them as REST. In daily work the word is used more loosely, so say which meaning you use.

# Takeaway

In a REST API, the address names the thing, the method says what should happen, and the status code says how it went. The promises matter most: a `GET` only reads, and a `PUT` or a `DELETE` may be sent twice. The server has to keep them, because the browser and your own code rely on them.

# Incident Card

**The Boxes That Unpacked Themselves.** In an app for people who move, each box has a link called Unpacked. For box 12 it leads to /boxes/12/unpack, and the server then takes the box off the list. A developer turns on prefetching: the browser now loads linked pages ahead of time, so that they open faster. The next morning, many boxes that are still packed are missing from the list. No one clicked, but the server log shows GET /boxes/12/unpack with status 200. What went wrong, and what is the right fix?

- A GET promises only to read, so the browser may send it early. Take the box off the list with a button that sends, for example, a DELETE. (correct)
- A browser must not send anything before a click. Prefetching breaks that rule, so turn it off, and the link is correct again.
- The server still has the boxes, but prefetching left an old copy of the list in the browser. Send the list with Cache-Control: no-store.

Not quite. The log shows that the server did what the request asked, and one GET was enough. Browsers, search engines and chat previews all open links without a click, so turning one of them off does not make this link safe. Reread The methods and what they promise.
