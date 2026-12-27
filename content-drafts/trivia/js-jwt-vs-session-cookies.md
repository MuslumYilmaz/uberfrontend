---
title: "JWT vs session cookies: how does each one keep a user signed in?"
slug: "js-jwt-vs-session-cookies"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked about tokens and sessions, and who have built the page in front of a sign-in but not the server behind it"
intent: "Say in under a minute how a session and a JWT keep a user signed in, follow both from sign-in to sign-out, and choose one for a web app with a reason."
target_words: 2600
primary_keyword: "jwt vs session"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-27 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because the reader meets both ways in browser code and in Node, not in one framework."
  - "The example was run in Node 22.24 with the code read from the shipped entry, and the output block is what it printed. Tokens made by it are accepted by jose 6.2.12 and jsonwebtoken 9.0.2, and the other way round. Every token with one changed character was refused, and so were alg none, another key, a missing exp and a fourth part."
  - "jose and jsonwebtoken accept a token without exp, and one with another iss or aud, unless the options name what is expected (run in Node). Both refuse a token that is signed with the public key as HS256. A small checker that lets the header choose the algorithm accepts it. The years in Common mistakes were calculated in Node: exp in milliseconds gives the year 58956. The billion tries per second for one graphics card was not measured here: it rests on two reports in the hashcat forum (1,000 to 4,350 million per second on an RTX 4090). Plain Node reached 400,000 to 600,000 on one core."
  - "Both flows were run in Chromium 159 against a small server on the same machine: signing out with a copied id and with a copied token, two tabs, the client code with and without navigator.locks, BroadcastChannel, SameSite None, Lax and Strict with a form on another site and on a sibling subdomain, a header from another site, and the cookie on an image, a page load, a download link and EventSource. Also a second reload during a renewal: with a server that refuses the old refresh token at once, 2 to 11 of 12 double reloads ended the sign-in, and none of 12 when it accepted the old one for 10 seconds more."
  - "www.rfc-editor.org, cheatsheetseries.owasp.org and developer.mozilla.org could not be opened from the work machine, because its network settings do not allow them. The sources below were read only as excerpts in a web search. These statements rest on such excerpts and on general knowledge of the texts: exp is optional and counts seconds, the server fixes the algorithm, an HS256 key has at least 256 bits, a refresh token for a browser app works once, a new refresh token keeps the end of the first one, a new session id at each sign-in, an idle and an absolute timeout, a SameSite cookie needs a second check, all sessions end with a new password, OAuth 2 does not ask for a JWT, and some browsers block cookies of another site. Read them in the full texts before raising the confidence to high. That a server may accept a used refresh token for a few seconds more is the documented practice of two sign-in services (30 seconds by default at one, up to 60 at both), read as excerpts. A working group for OAuth still discusses it."
  - "RFC 8725 is being revised (draft-ietf-oauth-rfc8725bis, 2026). Check the list of server checks again when the new RFC is out."
  - "Where tokens live in the browser is left to js-spa-oauth-token-storage and the cookie attributes to js-cookie-options. The page links both and repeats neither."
  - "Internal links point to free pages only: js-cookie-options, js-xhr-withcredentials-fetch-credentials, http-status-codes, js-spa-oauth-token-storage, js-page-iframe-communication, js-secure-cors-handling, js-xss-dom-sinks, js-cookie-sessionstorage-localstorage and react-login-form. react-role-aware-routes and js-web-fundamentals-hour-hotel-booking are premium and not linked."
search_intent: "A frontend candidate wants to compare a JWT with a session cookie, follow both from sign-in to sign-out, and know which one to choose for a web app."
reader_promise: "You can say in under a minute how each way works, show with a small token why nobody can change it and why it is hard to take back, and choose one for your app with a reason."
unique_angle: "Two choices that are often mixed are taken apart: what the browser holds decides how signing out works, and how it travels decides which attack to think of. The token was made, changed and refused in Node, and sign-out, tabs and requests from another site were run in Chromium."
what_this_adds_beyond_basics: "What a table of pros and cons leaves out: a token that you change in one character and see refused, a copy that works after the sign-out, two tabs that use the same refresh token, the second person who signs in in another tab, and a JWT in a cookie that needs the protection of a cookie."
competitor_query: "jwt vs session"
competitor_review_file: "content-reviews/trivia/javascript/js-jwt-vs-session-cookies.json"
competitor_takeaways:
  - "MDN calls the two ways centralized and decentralized session management, describes three timeouts (idle, absolute, renewal), and lists events after which a session should end."
  - "GreatFrontEnd recommends a narrow session cookie for browser apps and shows library code that checks a token with a fixed algorithm, issuer and audience."
  - "Auth0 starts from the question where the state lives and says for which kinds of app each way fits."
competitor_gaps:
  - "The excerpts of the MDN page show no code and no request, and say nothing on several tabs."
  - "The excerpts of the GreatFrontEnd answer do not follow a user through expiry and sign-out, and do not renew a token in the client."
  - "The excerpts of the Auth0 page show no token that a reader can make or break, and do not set XSS and CSRF against the way a token travels."
sources:
  - "https://www.rfc-editor.org/rfc/rfc7519.html"
  - "https://www.rfc-editor.org/rfc/rfc8725.html"
  - "https://www.rfc-editor.org/rfc/rfc7518.html"
  - "https://www.rfc-editor.org/rfc/rfc9700.html"
  - "https://www.rfc-editor.org/rfc/rfc10017.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html"
  - "https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Session_management"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question comes as "How does sign-in with a JSON Web Token work, in detail?" or as "JWT or sessions, which one would you take?". The follow-ups ask what is inside a token, what the server checks, how signing out works, and what happens when a token is stolen.

# Short Answer

With a **session**, the server remembers you. The browser holds a random id in a cookie, and with each request the server looks up who that is.

With a **JWT** (JSON Web Token), the browser holds a text, signed by the server, that says who you are and until when. The server checks the signature and the time, and needs no lookup.

So signing out differs. The server can end a session at once. A token works until its time is up, so it lives only for minutes, and a refresh token gets the next one.

For a normal web app, start with a session in an `HttpOnly` cookie. Choose tokens when several services need to know who is calling.

# Deeper Explanation

## JWT vs session cookies, side by side

The examples come from a small site where the people of one house book their washing machine. Tara signs in at 9:00. Sara lives there too.

*The two ways in their usual form.*

| Question | Session in a cookie | JWT in a header |
|---|---|---|
| Who remembers that Tara is signed in? | The server. It keeps a record | The access token says it. The server keeps a record only of the refresh token |
| What does the browser hold? | A random id that means nothing by itself | A signed text: this is Tara, until 9:10 |
| How does it get to the server? | In a cookie. The browser attaches it | In the `Authorization` header. Your code adds it |
| What does the server check? | Is there a record for this id, and is there time left? | Does the signature fit, and is there time left? |
| Can the server end it at once? | Yes. It deletes the record | Not without extra work. The token is good until its time is up |

People call the first way stateful, because the server keeps the state, and the second one stateless. With a refresh token, it is stateless only between two renewals.

The table shows the two usual combinations. Behind them are two separate choices:

- **What does the browser hold?** An id that the server looks up, or a signed text that it can check alone. This decides how hard it is to sign out.
- **How does it travel?** In a cookie that the browser attaches, or in a header that your code adds. This decides which attacks you have to think of.

A JWT can also travel in a cookie, up to about 4,000 characters. Then it needs the protection of a cookie, and signing out stays hard.

## How a session works, step by step

1. **Sign in.** Tara sends name and password. The server checks them, writes a record under a new random id and answers with `Set-Cookie: sid=h4Qx…; Path=/; HttpOnly; Secure; SameSite=Lax`.
2. **The next request.** Your code calls `fetch('/bookings')` and nothing more. The browser attaches the cookie, and the server finds Tara's record. Your code cannot read the id: that is what `HttpOnly` does.
3. **The time is up.** The record has an end. Many servers push it back with each request, so the session ends only after a pause (idle timeout). It should also have a maximum age, however busy Tara is (absolute timeout). After the end, the next request gets a `401`, and your page shows the sign-in form.
4. **Sign out.** Your page sends `POST /logout`. The server deletes the record and tells the browser to drop the cookie. The id is now worth nothing, and so is every copy of it.

[Cookie options](/javascript/trivia/js-cookie-options) explains each part of `Set-Cookie`. If the API has another origin, see [fetch and credentials](/javascript/trivia/js-xhr-withcredentials-fetch-credentials).

## How JWT authentication works, step by step

1. **Sign in.** The same form, but usually two tokens come back. The **access token** is the JWT: this is Tara, until 9:10. It comes as JSON, and your code keeps it in a variable. The **refresh token** lasts for days and comes in a cookie: `Set-Cookie: refresh=k9Rw…; Path=/token; HttpOnly; Secure; SameSite=Strict`. The server keeps a record of it, as it does for a session.
2. **The next request.** Your code adds a header: `Authorization: Bearer eyJhbGci…`. Bearer means that whoever carries the token may use it. The server checks the signature and the time, and knows that this is Tara.
3. **The time is up.** The API answers `401`, [not signed in](/javascript/trivia/http-status-codes). Your code sends `POST /token`, the browser attaches the refresh token, and a new access token comes back. Then your code repeats the request. Tara notices nothing.
4. **Sign out.** Your page sends `DELETE /token` and forgets the access token. The server ends this sign-in, with all its refresh tokens, so no new access token comes. But until 9:10, every copy of the old one still works.

## What is inside a token

A signed JWT (many people say "jot") has three parts with a dot between them. These are the parts of Tara's token:

```text
Header
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
{"alg":"HS256","typ":"JWT"}

Payload
eyJzdWIiOiJ0YXJhIiwiZXhwIjoxODAzODkyMjAwfQ
{"sub":"tara","exp":1803892200}

Signature
43 characters, made with the server's key
```

The header names the algorithm. The payload holds the facts, called claims: `sub` says who, and `exp` until when, in seconds since 1970. You will also see `iat` (made at) and `nbf` (not valid before). The signature is calculated from both parts and the key, here with HMAC and SHA-256. If a part or the key changes, another signature comes out. So it shows that someone with the key wrote both parts, and that nobody has changed them since.

**The payload is encoded, not encrypted.** It is plain JSON, written in another alphabet (Base64URL). Everyone who holds the token can read it, without a key. So passwords, secrets and private details have no place in it. Encrypted tokens (JWE) exist too, but the usual access token is only signed.

# Example

## Example: one letter changed, and one token too old

This makes and checks a token in Node, without any package:

```javascript
// token.mjs, Node only
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const key = randomBytes(32); // a real server loads a stored key

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString());
const sign = (text) => createHmac('sha256', key).update(text).digest('base64url');

function createToken(claims) {
  const text = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}`;
  return `${text}.${sign(text)}`;
}

function checkToken(token, now) {
  const parts = token.split('.');
  if (parts.length !== 3) return 'refused, this is not a token';
  const [header, payload, signature] = parts;

  // The server always uses HS256, whatever the header says.
  const given = Buffer.from(signature);
  const right = Buffer.from(sign(`${header}.${payload}`));
  // timingSafeEqual does not show by its speed how much was right.
  if (given.length !== right.length || !timingSafeEqual(given, right)) {
    return 'refused, the signature does not fit';
  }

  const { sub, exp } = decode(payload);
  if (!(exp > now)) return 'refused, the time is up';
  return `accepted, this is ${sub}`;
}

// Tara signs in at 9:00. The token is good for ten minutes.
const nine = Date.parse('2027-03-01T09:00:00Z') / 1000; // JWT times count seconds
const token = createToken({ sub: 'tara', exp: nine + 10 * 60 });
const [header, payload, signature] = token.split('.');

console.log(payload);
console.log(decode(payload)); // works without the key
console.log('9:05', checkToken(token, nine + 5 * 60));

// Somebody turns tara into sara and keeps the old signature.
const forged = encode({ sub: 'sara', exp: nine + 10 * 60 });
console.log(forged);
console.log('9:05', checkToken(`${header}.${forged}.${signature}`, nine + 5 * 60));

// Nobody touched this one. It is only too old.
console.log('9:10', checkToken(token, nine + 10 * 60));
```

`node token.mjs` prints:

```text
eyJzdWIiOiJ0YXJhIiwiZXhwIjoxODAzODkyMjAwfQ
{ sub: 'tara', exp: 1803892200 }
9:05 accepted, this is tara
eyJzdWIiOiJzYXJhIiwiZXhwIjoxODAzODkyMjAwfQ
9:05 refused, the signature does not fit
9:10 refused, the time is up
```

In this output:

- **Line 2** is the payload in plain text, read without the key.
- **Line 4** differs from line 1 in one character: `0YXJh` has become `zYXJh`. That turns `tara` into `sara`. The old signature does not fit this text, and without the key nobody can make a new one.
- **The last line** refuses a token that nobody has changed. At 9:10 its time is up.

`checkToken` asks nobody, no database and no other server. That makes a token cheap to check, and hard to take back.

In a real project, use a maintained library such as `jose`, and add the claims `iss` and `aud`, which this short example leaves out.

## What the server checks

`HS256` uses one key for signing and checking, so every service that can check a token could also make one. With `RS256` or `ES256`, only the sign-in server has the private key, and the others check with the public one. The sign-in server publishes a list of its public keys at a fixed address (JWKS), and the header of a token names the one to use (`kid`). That is why tokens suit a group of services.

Your server has to tell the library what it expects:

1. **The algorithm.** The header must not decide, because whoever sends the token can write anything there. `none` means no signature at all. And with `HS256` in place of `RS256`, a careless server takes its public key, which everybody can get, as the secret one. Then it accepts tokens that anybody can make.
2. **The signature.** It has to fit a key that the server trusts.
3. **The time.** `exp` is still ahead. The standard allows tokens without `exp`, and common libraries accept them by default. They never end, so refuse them. Allow a few seconds, because clocks differ.
4. **Who made it, and for whom.** `iss` names the sign-in server, `aud` the API that the token is for. A library compares them only if you give it the right values. Without them, a token for another API can work here too.

All this says who is asking. What Tara may do is a second question.

## Why signing out is hard with a token

The token says what was true at 9:00. If Tara signs out at 9:02, or the account gets blocked or loses a role, the token does not know. Deleting it in the browser removes only one copy. There are three common ways to deal with it:

- **A short life.** With ten minutes, the gap is ten minutes at most. Many apps can live with that.
- **A list of ended tokens** (a denylist). Each token carries an id (`jti`). The server keeps the ids of signed-out tokens until their `exp`, and looks there on each request.
- **A version number for each user,** in the token and in the user's record. The server compares the two on each request, and raises the one in the record to end all tokens of this user.

The last two bring back a lookup. For one app, a session then does the same with less code.

A session can have this gap too: when signing out only deletes the cookie in the browser, or when a framework keeps the whole session in a signed cookie.

## Short access token, long refresh token

The access token goes along with every request, needs no lookup and lives for minutes. The refresh token goes to one address only and lives for days, and the server looks it up each time. So every few minutes the server can say no, for example after a sign-out. In effect, the refresh token is a session id that is used less often. For a single server, that gains little.

For apps in the browser, a refresh token usually works only once: each renewal brings a new one (rotation). The new one should keep the end of the first, so that this sign-in has a maximum age too. The server remembers which tokens belong to one sign-in. If an old one comes back, it may be a stolen copy, so the server ends the whole sign-in.

But an answer can also get lost. The access token is only in a variable, so every page load renews. A quick second reload is then enough: the server has used up the old token, and the browser never got the new one. So the server should accept the old one for a few more seconds. The price: a thief who is that fast goes unnoticed.

On the page, the code looks like this:

```javascript
let accessToken = ''; // in memory: each tab has its own, and a reload empties it
let renewing = null;

// The requests of one tab share a renewal, and the tabs take turns.
// navigator.locks needs HTTPS or localhost.
function renew() {
  renewing ??= navigator.locks
    .request('renew', async () => {
      const response = await fetch('/token', { method: 'POST' }); // with the refresh cookie
      if (!response.ok) throw new Error('No new token', { cause: response.status });
      accessToken = (await response.json()).accessToken;
    })
    .finally(() => { renewing = null; });
  return renewing;
}

// For your own API only: the token goes wherever path points.
async function api(path) {
  const send = () => fetch(path, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!accessToken) await renew(); // after a reload
  const used = accessToken;
  const response = await send();
  if (response.status !== 401) return response;
  if (used === accessToken) await renew(); // unless another request has done it
  return send(); // once more, not in a loop
}
```

After a reload the variable is empty, but the refresh cookie is still there. So the code asks `/token` first, and Tara stays signed in. If `renew` fails with the cause `401`, the sign-in is over: show the form. After any other error, try again later. With a session, all of this is `fetch(path)`. For other places to keep the two tokens, see [where a single-page app keeps its tokens](/javascript/trivia/js-spa-oauth-token-storage).

## Several tabs

The tabs of a browser share their cookies, but each tab has its own variables.

- **Tara signs out in one tab.** The other one still shows the bookings, until its next request gets a `401`. With an access token of its own, it can go on for some minutes more.
- **In the second tab, Sara signs in.** The first one still shows Tara's page. With a session, its next request already counts as Sara's. With tokens, this happens at its next renewal.
- **Two tabs renew at the same moment,** with the same refresh token. The second one looks like a thief, and a strict server ends the sign-in for both. `navigator.locks` in the code above prevents this: one tab renews, the other waits and then sends the new cookie. Against a lost answer it does not help, because the lock ends together with the page.

For the first two, send a message through a `BroadcastChannel` after each sign-in and sign-out, so that the other tabs clear their data and load again. See [pages of one origin that talk to each other](/javascript/trivia/js-page-iframe-communication).

## Which attack fits which storage

XSS (cross-site scripting) means that someone else's script runs in your page. CSRF (cross-site request forgery) means that another site makes the browser send a request to yours, and the browser attaches the cookie.

*What counts is where it is and how it travels, not whether it is a JWT.*

| Where it is | Script in your page (XSS) | Request from another site (CSRF) |
|---|---|---|
| `HttpOnly` cookie, with an id or a JWT in it | Cannot read it. But while your page is open, the script can send requests, and the cookie goes along | Possible. Set `SameSite`, and add a second check to requests that change something |
| `localStorage`, sent in a header | Can copy it and use it on another computer | Not possible. The other site does not have the token, and the browser adds nothing |
| A variable, sent in a header | Harder to copy, and gone after a reload. But the script can ask `/token` for a new one | Not possible, for the same reason. For `/token`, the first row counts |

- **`SameSite=Lax` alone is not enough.** The cookie still goes along when someone follows a link to your site, so a `GET` must not change anything. And a page on another subdomain of yours counts as the same site, so `SameSite` does not stop its requests.
- **The second check,** for the sign-in too, can be a CSRF token: a secret value that the server puts into your page, and that your code sends back with each change. Or the server asks for a custom header. A page of another origin, your own subdomains included, can add it only if [your CORS settings](/javascript/trivia/js-secure-cors-handling) allow it.
- **No storage protects you from XSS.** Keep such scripts out: see [dangerous sinks and safe APIs](/javascript/trivia/js-xss-dom-sinks).
- **Both ways need HTTPS.** Without it, anyone between the browser and the server can copy the id or the token.

The storages themselves are compared in [localStorage, sessionStorage and cookies](/javascript/trivia/js-cookie-sessionstorage-localstorage).

## JWT or session: which one to choose

**Start with a session in an `HttpOnly` cookie** when your web app talks to its own server. The server looks at its own data on each request, so a sign-out, a blocked account or a new role can count at once. Your code stores nothing and renews nothing. Page loads, images and download links carry the cookie too, while a header from your `fetch` code does not reach them. The price is one lookup per request, in a store that all your servers share, such as a database or a cache.

**Choose tokens** when several services have to know who is calling and should not all ask one store, or when callers without a browser use the API: a phone app, a command-line tool, another company's server.

**A page and an API on two different sites** are trouble for both ways: some browsers block cookies of another site, and the refresh token sits in one too. Put both under one site, for example with a proxy.

**"Sign in with ..." is no reason to keep tokens in the browser.** The other service usually sends your server a signed token (the ID token of OpenID Connect). Your server checks it once and starts a normal session.

**Many apps use both:** a session between the browser and your server, and tokens between your server and the services behind it. See [how a Backend for Frontend works](/javascript/trivia/js-spa-oauth-token-storage).

# Common Pitfall

- **Milliseconds in `exp`.** JWT times count seconds, `Date.now()` counts milliseconds. A token with `exp: Date.now() + 600_000` is good for more than 50,000 years, and nobody notices, because everything works.
- **A word as the key.** Whoever has one `HS256` token can try words on their own computer. One good graphics card tries about a billion per second. Take at least 32 random bytes, and keep them out of the frontend and the repository.
- **Trusting the payload in the page.** People can change what runs in their own browser, so a role that your code reads from a token protects nothing. The server has to decide.
- **The same id before and after signing in.** The server must give out a new session id at each sign-in. Otherwise someone who knew the old one is signed in too (session fixation).

# Follow-Up

**"A token was stolen. What now?"** It works until its `exp`, on any computer, unless the server has a denylist or a version number. End the sign-in on the server, so that no new one comes. A stolen session id is as useful to a thief, but one deleted record ends it.

**"And if the key was stolen?"** Then the thief can make tokens for everybody. Change the key at once. All access tokens end, and the pages get new ones with their refresh tokens.

**"How do you sign Tara out on every device?"** On the server, delete all of Tara's session records, or all of Tara's refresh tokens. The access tokens then run out within minutes. Do the same when Tara changes the password.

**"Is JWT the same as OAuth?"** No. A JWT is a format for tokens. OAuth 2 is a set of rules that lets an app use another service in a user's name, and it does not ask for JWTs. An access token can also be a random text (an opaque token) that the API looks up at the sign-in server. Then it can be ended at once, like a session.

To practice the first step, build [a login form in React](/react/coding/react-login-form).

# Takeaway

Ask two questions. Does the server look up an id, or check a signature? This tells you how signing out works. Does the browser attach it, or your code? This tells you whether CSRF is a topic. The default for a web app with its own server is a session.

# Incident Card

**Signed Out With Two Tabs Open.** The people of one house book their washing machine on a small site. It has moved from sessions to tokens: an access token lives for ten minutes, and a refresh token in an HttpOnly cookie works once, so that a stolen copy gets noticed. Now some people are suddenly signed out. All of them had the site open in two tabs and had opened their laptop again a moment before. The server log shows two POST /token with the same refresh token, 40 milliseconds apart. The first got a 200. The second got a 401, and the server ended the sign-in. What is the right fix?

- The access token runs out too early. If it lives for a day instead of ten minutes, two tabs hardly ever need a new one at the same moment.
- A refresh token that works once does not suit a site that people open in several tabs. If it works until it ends, the second tab gets its 200 as well.
- Both tabs sent the same refresh token, and the second one looked like a thief. Let one tab renew while the other waits, for example with navigator.locks. Then the other tab sends the new one. (correct)

Not quite. The rule did its job: the server cannot tell a second tab from a thief. With a longer access token, a copy works for a whole day after signing out. With a refresh token that works again and again, a theft stays hidden. So let the tabs take turns. A server that accepts the old token for a few more seconds helps as well. Reread Several tabs.
