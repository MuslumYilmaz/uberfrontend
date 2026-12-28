---
title: "Path parameter or query parameter: where does a value belong in a URL?"
slug: "http-path-vs-query-parameters"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who get the question about path and query parameters in a design round or in a talk about their own project"
intent: "Say in a minute which value belongs in the path and which in the query, build the URL without breaking typed text, and explain what the choice means for errors, routing, caches and logs."
target_words: 1800
primary_keyword: "path parameter vs query parameter"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-25 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because the reader builds the URLs in client code, not in one framework."
  - "The example (server with Express 5.3.0, client with fetch) was run in Node 22.24 with the code read from the shipped entry, and the output block is what it printed. Every row of the encoding table and every URL in Common mistakes was run against Express 5.3.0."
  - "The four cache entries, No-Vary-Search, the Referer header (default policy and unsafe-url), the fragment, history entries and the reload were checked in Chromium 159 against two local servers. The router code (sort set, page removed, entry replaced, encoded id) was run there with React Router 6.30.6, 7.18.8 and 8.5.5, Angular Router 21.2.25 and Vue Router 4.6.5. generatePath of React Router does not encode the id in 6.30.6 (run in Node), so the page tells the reader to encode it."
  - "rfc-editor.org, url.spec.whatwg.org and developer.mozilla.org could not be opened from the work machine, and the other sites in the list of sources were not tried after that. All of these texts were read in their official GitHub repositories instead. RFC 3986 was not read; what the page says about path and query rests on RFC 9110, the URL Standard and MDN."
  - "No-Vary-Search for the HTTP cache: Chrome and Edge since 141, Firefox since 154, not Safari (MDN compatibility data, read on 2026-12-25). The page says some browsers. Check it again before the next update."
  - "RFC 10008 (June 2026) defines the QUERY method. Support in servers and CDNs was not checked, and the page tells the reader to check it. How CDNs treat the query was read for Cloudflare only (default key: the whole URL), so the page tells the reader to check the settings."
  - "Internal links point to free pages only: http-status-codes, js-querystring-parse-1, js-window-history-api, react-router-client-side-routing, angular-routing, vue-router-navigation, http-caching-basics and js-spa-oauth-token-storage. js-querystring-stringify-2 and js-querystring-parse-3 are premium and not linked."
search_intent: "A frontend candidate wants a clear rule for path and query parameters, and wants to know what follows from the choice for errors, encoding, routing and caching."
reader_promise: "You can say in a minute where a value belongs, build the URL without breaking what a user typed, and explain what happens to it in the router, the cache and the logs."
unique_angle: "One small shop goes through all of it: the same search glued into a URL and built with URLSearchParams gives two different lists, and what the page says on encoding, routers, the browser cache and the Referer header was run in Node or Chromium."
what_this_adds_beyond_basics: "What a rule of thumb leaves out: a glued URL that returns the wrong list with a 200, a slash or a percent sign in an id, a page number that travels along with a new filter, four cache entries for one list, and the places a URL is copied to."
competitor_query: "path parameter vs query parameter"
competitor_review_file: "content-reviews/trivia/javascript/http-path-vs-query-parameters.json"
competitor_takeaways:
  - "MDN takes a URL apart piece by piece, with a picture for each part, and explains absolute and relative URLs."
  - "GreatFrontEnd shows how to read a query string with URLSearchParams in six short snippets: get, getAll, has and forEach."
  - "Zalando's API guidelines give rules with examples: resources and sub-resources in the path, fixed names for search, sorting and paging parameters, nested or top-level addresses, and one agreed format for lists."
competitor_gaps:
  - "MDN does not say which value belongs in the path and which in the query, and its page has no code that builds a URL."
  - "GreatFrontEnd only reads a query string. It does not build one, and it mentions neither path parameters nor encoding."
  - "Zalando writes for people who design APIs. The chapters on URLs and requests say nothing on putting typed text into a URL, on single-page apps or on the places a URL is copied to."
sources:
  - "https://www.rfc-editor.org/rfc/rfc9110.html"
  - "https://www.rfc-editor.org/rfc/rfc9111.html"
  - "https://www.rfc-editor.org/rfc/rfc10008.html"
  - "https://url.spec.whatwg.org/"
  - "https://w3c.github.io/webappsec-referrer-policy/"
  - "https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURI"
  - "https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/No-Vary-Search"
  - "https://learn.openapis.org/specification/parameters.html"
  - "https://owasp.org/www-community/vulnerabilities/Information_exposure_through_query_strings_in_url"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html"
  - "https://httpd.apache.org/docs/trunk/mod/core.html"
  - "https://nginx.org/en/docs/http/ngx_http_core_module.html"
  - "https://developers.cloudflare.com/cache/how-to/cache-keys/"
  - "https://reactrouter.com/api/hooks/useSearchParams"
  - "https://angular.dev/guide/routing/read-route-state"
  - "https://router.vuejs.org/guide/essentials/navigation.html"
last_fact_checked_at: "2026-12-25"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "When do you use a path parameter, and when a query parameter?", often in a design round, next to questions about REST and about the candidate's own projects. The follow-ups ask what each request answers when nothing is there, how a typed value gets into a URL, and what must stay out of it.

# Short Answer

A **path parameter** says which one: in `/teas/42`, the `42` names one tea. A **query parameter** usually says which of many, and in what order: `/teas?kind=green&sort=price&page=2` filters the list, sorts it and picks a page.

To decide, take the value away. If the URL no longer says which thing you mean, the value belongs in the path. If a default steps in instead, such as every kind, the usual order or page 1, the value belongs in the query.

As a rule, a path parameter is required and a query parameter is optional. An unknown id in the path gets a `404`. A filter without a match gets a `200` with an empty list.

# Deeper Explanation

## Path parameter vs query parameter, side by side

One URL of a small tea shop, taken apart:

```text
https://tea.example/teas/42/reviews?sort=new&page=2#review-7

/teas/42/reviews   path: the reviews of tea 42
?sort=new&page=2   query: newest first, the second page
#review-7          fragment: a place on the page, never sent to the server
```

*The same shop, both kinds of parameter.*

| Question | Path parameter | Query parameter |
|---|---|---|
| What does it say? | Which one: `/teas/42` | Which of many, and in what order: `/teas?kind=green&sort=price` |
| What if you leave it out? | You get another address, often the whole list | The default applies: every kind, the usual order, page 1. With no good default: `400` |
| What about several values? | Each has a fixed place, and the order shows what belongs to what: `/shops/7/teas/42` | Each has a name, so the server rarely cares about the order. A name can repeat |
| What if nothing is there? | `404`: there is no such tea | `200` with an empty list: no tea matches |
| What if the value makes no sense? | `404` or `400` | `400`, or the server uses the default |
| Is it part of the route? | Yes: `/teas/:id` | No. The route is `/teas`, with or without filters |

The two answers for "nothing" lead to two screens. After a `404`, say that this tea does not exist. With an empty list, say that nothing matches and offer to remove a filter. The path in front of the query still counts: if there is no shop 99, `/shops/99/teas?kind=green` is a `404`, not an empty list. See also [HTTP status codes](/javascript/trivia/http-status-codes).

A query parameter can also sit on one thing: `/teas/42?currency=eur` is still tea 42, now with its price in euros. And a filter can become a thing: if green tea gets a page of its own, `/green-tea` is a good address for it.

HTTP does not force this split. Path and query together name what you ask for, and a server could read `/teas?id=42` just as well. But a path is made for a hierarchy, and a query for loose pairs of name and value. REST APIs, routers and other developers count on that. With the id in the path, a typo also does less harm. On `DELETE /teas?ids=42`, a server that ignores unknown names may delete every tea. `DELETE /teas/42` has no name to misspell.

# Example

## Example: a tea shop and the code that builds its URLs

The article numbers of this shop, called `sku` in the code, contain a slash, such as `LG/100`. Customers type whatever they like. The server has two routes:

```javascript
// server.mjs, with Express 5
import express from 'express';

const teas = [
  { sku: 'LG/100', name: 'lemon & ginger', kind: 'herbal', price: 6 },
  { sku: 'LV/50', name: 'lemon verbena', kind: 'herbal', price: 4 },
  { sku: 'SE/100', name: 'sencha', kind: 'green', price: 9 },
  { sku: 'AS/250', name: 'assam', kind: 'black', price: 8 },
];
const app = express();

// The path says which tea.
app.get('/teas/:sku', (req, res) => {
  const tea = teas.find((item) => item.sku === req.params.sku);
  if (tea) res.json(tea);
  else res.status(404).json({ error: 'No such tea' });
});

// The query says which of them, and in what order.
app.get('/teas', (req, res) => {
  const { q = '', kind = [], sort } = req.query;
  const kinds = [kind].flat(); // one value arrives as text, several as an array
  const found = teas.filter((tea) =>
    tea.name.includes(q) && (kinds.length === 0 || kinds.includes(tea.kind)));
  if (sort === 'price') found.sort((a, b) => a.price - b.price);
  res.json(found); // [] is a normal answer
});

app.listen(4000);
```

The client has one function for each kind of address:

```javascript
// client.mjs
const SHOP = 'http://localhost:4000';

function teaUrl(sku) {
  if (!sku) throw new Error('No article number');
  return new URL(`/teas/${encodeURIComponent(sku)}`, SHOP);
}

function teaListUrl({ q, kinds = [], sort } = {}) {
  const url = new URL('/teas', SHOP);
  if (q) url.searchParams.set('q', q); // what is empty stays out
  for (const kind of kinds) url.searchParams.append('kind', kind);
  if (sort) url.searchParams.set('sort', sort);
  return url;
}

async function show(url) {
  const response = await fetch(url);
  const body = await response.json();
  const { pathname, search } = new URL(response.url);
  console.log(response.status, pathname + search);
  console.log('   ', Array.isArray(body) ? body.map((tea) => tea.name) : body);
}

await show(teaListUrl({ kinds: ['black', 'green'], sort: 'price' }));
await show(teaListUrl({ kinds: ['white'] }));
await show(teaUrl('LG/100'));
await show(teaUrl('LG/200'));

const typed = 'lemon & ginger'; // from the search field
await show(`${SHOP}/teas?q=${typed}`); // glued together
await show(teaListUrl({ q: typed })); // built
```

Install Express with `npm install express` and start `node server.mjs`. Then `node client.mjs` prints:

```text
200 /teas?kind=black&kind=green&sort=price
    [ 'assam', 'sencha' ]
200 /teas?kind=white
    []
200 /teas/LG%2F100
    { sku: 'LG/100', name: 'lemon & ginger', kind: 'herbal', price: 6 }
404 /teas/LG%2F200
    { error: 'No such tea' }
200 /teas?q=lemon%20&%20ginger
    [ 'lemon & ginger', 'lemon verbena' ]
200 /teas?q=lemon+%26+ginger
    [ 'lemon & ginger' ]
```

The last two requests look for the same words. The glued URL gets a `200` and causes no error, but the list holds a tea that does not match. The `&` ended the value. The server searched only for the part before it and took the part after it for the name of a second parameter. `searchParams.set` writes the `&` as `%26`, so it stays part of the text.

The slash in `LG/100` is the same problem in the path. Glued together, the request goes to `/teas/LG/100`. No route fits, and Express answers with its own `404` page in HTML, for a tea that exists. `encodeURIComponent` writes the slash as `%2F`, and the number stays in one piece.

## What breaks without encoding

Some characters have a job in a URL. Inside a value, encode them, so that they count as text.

*Five values, glued in and encoded, sent to the server above.*

| Value | Glued into the URL | Encoded |
|---|---|---|
| `lemon & ginger` in the query | The `&` ends the value | `/teas?q=lemon+%26+ginger` |
| `mint + lime` in the query | The server reads the `+` as a space | `/teas?q=mint+%2B+lime` |
| `blend #4` in the query | The `#` starts the fragment, so the `4` never reaches the server | `/teas?q=blend+%234` |
| `LG/100` in the path | The `/` makes two parts, and no route fits | `/teas/LG%2F100` |
| `100% organic` in the path | A lone `%` cannot be decoded, and Express answers `400` | `/teas/100%25%20organic` |

- **One path segment,** the part between two slashes: `encodeURIComponent(value)`. The `URL` constructor cannot do this for you. A slash is allowed in a path, so it does not know that yours belongs to a name. Only `.` and `..` cannot be saved this way: they are steps in a path, even when they are encoded.
- **A value in the query:** `url.searchParams.set(name, value)`, with the text as it was typed. If you encode it first, it is encoded twice, and the server reads `lemon%20%26%20ginger`.
- **Several values of one name:** `append` in a loop gives `?kind=black&kind=green`. `getAll('kind')` reads both, `get('kind')` only the first. Usually this means black or green. A second filter narrows the list further: `kind=green&maxPrice=8` means green teas for 8 or less. Some APIs want `kind=black,green` or `kind[]=black` instead, so check.
- **A space:** `URLSearchParams` writes `+`, `encodeURIComponent` writes `%20`. In a query, servers normally read both as a space. In a path, a `+` is a plus.

If you can, use ids without special characters. Some servers refuse `%2F` in a path, for example Apache with its default settings.

To practice the other direction, write [a function that reads a query string](/javascript/coding/js-querystring-parse-1).

## In a single-page app

The address bar of your own app follows the same rule. `/teas/LG%2F100` says which screen and which tea. `?kind=green&sort=price` says how the list looks right now. Filters in the query survive a reload, can be sent to a friend and come back with the Back button. Without a router, `new URLSearchParams(location.search)` reads the query.

- **Push or replace?** Add a history entry for a step people want to undo with Back, such as a filter or the next page. Replace the entry while someone types in a search field, or Back goes through every letter. See [pushState and replaceState](/javascript/trivia/js-window-history-api).
- **When a filter or the sorting changes, remove `page`.** The old page may not exist in the new list, and many servers then send an empty one.
- **Keep the other filters.** In a router, a new query replaces the old one. If you pass only `sort`, the kind is gone.
- **Check what you read,** in the app and on the server. Everything in a URL is text, and anyone can change it. Turn `page` into a number, and use the default unless it is a whole number from 1 up. The text `'false'` counts as true.

Here three routers set `sort` to `price`. The kind stays, and the page goes:

```javascript
// React Router: setSearchParams comes from useSearchParams()
setSearchParams((old) => {
  old.set('sort', 'price');
  old.delete('page');
  return old;
});

// Angular
router.navigate([], {
  queryParams: { sort: 'price', page: null },
  queryParamsHandling: 'merge',
});

// Vue Router
router.push({ query: { ...route.query, sort: 'price', page: undefined } });
```

To replace the entry instead, React Router takes `{ replace: true }` as a second argument, Angular takes `replaceUrl: true`, and Vue has `router.replace()`.

Angular's `router.navigate(['/teas', sku])` and Vue's `{ name: 'tea', params: { sku } }` encode the id for you. In React Router you write the path as text, so put `encodeURIComponent(sku)` in it.

More on [React Router](/react/trivia/react-router-client-side-routing), [Angular routing](/angular/trivia/angular-routing) and [Vue Router](/vue/trivia/vue-router-navigation).

## Caches see the whole URL

A browser tells its cache entries apart by the whole URL up to the `#`. These four hold the same list, and still they are four requests and four entries:

```text
/teas?kind=green&sort=price
/teas?sort=price&kind=green
/teas?kind=green&sort=price&page=1
/teas?kind=green&sort=price&utm_source=mail
```

So build the URL in one place, leave out defaults such as `page=1`, and call `url.searchParams.sort()` at the end. It sorts by name. Two values of one name keep their order, so add those in a fixed order.

`utm_source` is a tracking parameter. Whoever sends the link adds it, so it reaches your server anyway. A CDN, the cache servers in front of your site, can be told to ignore it, and the response header `No-Vary-Search` tells some browsers the same. But check what else the CDN ignores. If it leaves out the whole query, every filter gets the same list. For how long an entry may be used, see [HTTP caching](/javascript/trivia/http-caching-basics).

## What does not belong in a URL

URLs get copied: into the browser history, the logs of the server and the CDN, monitoring tools, and the chat where someone shares the link. HTTPS protects them on the way, not in these places. So keep tokens, passwords, email addresses and similar details out of the query, and out of the path too. An accepted exception is the link to reset a password. It carries a token, so that token must work only once and for a short time.

The browser copies them too. In the `Referer` header, it tells a server which page a request came from. By default, a request to another origin carries at most `https://tea.example/`. A request to the same origin carries the path and the query as well, and a loose `Referrer-Policy` such as `unsafe-url` sends them to other sites too.

A request has two more places for a value. **Headers** carry facts about the request, such as who is asking (`Authorization` or a cookie) and which language they want. The **body** carries the data itself, such as a new order, or a search by email address that you send as a `POST`. For sign-in tokens, see [where a single-page app keeps its tokens](/javascript/trivia/js-spa-oauth-token-storage).

# Common Pitfall

- **Filters in the path,** such as `/teas/green/50/price`. Nobody can tell what `50` means. If you leave one out, the next one takes its place, and each new filter changes the route.
- **A verb in the path,** such as `/getTea?id=42`. The method already says what happens: `GET /teas/42`.
- **A fixed word in the place of an id.** `/teas/new` also fits `/teas/:sku`. In Express and Angular, the first route that fits wins, so put the fixed one first. React Router and Vue Router pick it on their own.
- **An empty id.** With an empty `sku`, `/teas/${sku}` is `/teas/`. Some servers, Express among them, ignore the last slash and answer with the whole list. With `undefined`, it asks for a tea called `undefined`. So check the id first, as `teaUrl` does.
- **Arrays and missing values.** `new URLSearchParams({ kind: ['black', 'green'] })` makes one value, `black,green`, and `{ q: undefined }` becomes `q=undefined`.
- **`encodeURI` for a value.** It is made for a whole URL and leaves `&`, `/`, `+`, `?` and `#` as they are.
- **A lost base path.** `new URL('/teas', 'https://tea.example/shop/')` drops `/shop`. Write `'teas'` without the slash, and end the base with one.

# Follow-Up

**"`/customers/7/orders` or `/orders?customer=7`?"** Both are fine. Take the first if an order makes sense only inside its customer. Take the second if people also search the orders of all customers, because then the customer is one filter of several.

**"Which requests may be sent twice?"** `GET`, `PUT` and `DELETE` are idempotent, `POST` is not: sending one of the first three twice is meant to have the same effect as sending it once, so a client may repeat it after a lost connection. The second `DELETE` may answer `404`, which is fine, because the tea is gone either way.

**"What if the filters get too long for a URL?"** The HTTP standard recommends support for at least 8,000 bytes, and nginx and Apache stop at about that length by default. Beyond that, send the search as the body of a `POST`. The link then no longer holds the search, unless the server stores it under an address of its own. The `QUERY` method (RFC 10008, June 2026) is a read with a body, but check that your server and CDN know it.

**"Can I change the id in the URL and see someone else's order?"** Not if the server does its job. It has to check on every request whether this person may see that order. If not, it answers `403`, or `404` if even the existence of the order is private. An id is an address, not a permission.

**"Show me a URL from your own project."** Take a list with filters. Say what the path names and what each query parameter does, then what happens on a reload, on Back and when nothing matches.

# Takeaway

A value that names the thing goes into the path, and a missing thing is a `404`. A value that filters, sorts or pages goes into the query, and no match is an empty list. Encode every value, and keep out of the URL what a stranger must not read.

# Incident Card

**Twelve Teas Found, None Shown.** A tea shop keeps its filters in the address bar. Some customers write that the page says "12 teas", but the list below it is empty. It happens when they pick a kind of tea, and only after they have paged through the full list. The network tab shows GET /teas?kind=green&page=7 with status 200, a total of 12 and an empty list. What is the right fix?

- There is no page 7 of green tea. A 404 from the server solves the problem, because the app then shows its error page instead of an empty list.
- The 7 belongs to the list without a filter. The code that adds kind to the query has to take page out, so the green teas start at their first page. (correct)
- The page number is required, so it belongs in the path. With /teas/pages/7?kind=green, the server knows which page of the green teas is meant.

Not quite. The server answered the question it got: page 7 of a list with 12 teas is empty. Neither a 404 nor another place for the number gives the customer the 12 teas. The old page must not travel along with the new filter. Reread In a single-page app.
