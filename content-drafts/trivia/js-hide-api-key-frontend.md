---
title: "How do you hide an API key in a frontend app?"
slug: "js-hide-api-key-frontend"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who call a paid API from a page and are asked how the key stays out of the browser"
intent: "Say in under a minute why code in the browser cannot keep a key, show the small server that takes over the call, name what that server has to check, and know what to do first when a key has leaked."
target_words: 1900
primary_keyword: "hide an API key"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-27 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because the question is about code in the browser and a small Node server, not about one framework."
  - "The example (page, server, stand-in for the paid service, check script) was run in Node 22.24 with Express 5.2.1, express-rate-limit 8.7.0 and cookie-parser 1.4.7, with the code read from the shipped entry. The first version was built with Vite 7.3.6, and the line from the finished file and all three runs of the check are real output. Both versions were also opened in Chromium 159, where all requests, answers and headers were recorded and searched for the keys."
  - "Also run: the answers 400, 401, 429, 502 and 504 of the server, a redirect of the paid service to another origin (fetch in Node 22.24 sent X-Api-Key along, but not Authorization or Cookie), a service that refuses the key and repeats it, one that is down and one that is too slow, two servers with a counter each (40 calls instead of 20), a server that passes the error of the paid service on (the check finds the key), a page that loads a second file with import (the check misses the key in it, a search over the finished folder finds it), 200 requests at the same moment for one answer (200 paid calls if only finished answers are kept, none if the server fetches by itself), a count by IP address behind a proxy with and without trust proxy, new URL with a path that starts with two slashes, a proxy that takes an address from the page (the other server received the key), a CORS header, an Origin check and a Referer check against curl, Origin and Referer set by page code in Chromium, a GET and a POST to the own server in Chromium (only the POST carries Origin), a fetch from another site with SameSite=Lax and None, a WebSocket that outlasts its token, .gitignore for a file that git already tracks, a React component that prints a variable while it is rendered on the server, Vite without the prefix, a value under define, a key in Base64, a key loaded from the own server, a key in localStorage, and the proxy of the Vite dev server against the finished build."
  - "The sites of Vite, Next.js, React, Create React App, Angular, MDN, OWASP and Git, and the documentation of the maps, payment, hosting and storage providers in the list of sources, could not be opened from the work machine. Only excerpts from a web search were read. Of the Express guide on proxies, too, only an excerpt was read. nodejs.org could be opened, and the readme of express-rate-limit was read in the installed package."
  - "The Next.js cases were built by a second reader of the draft, with Next.js 16.5.3: a variable without the prefix that a Client Component prints is in the HTML, a prop is sent to the browser, env in next.config.js needs no prefix, and server-only stops the build. The same reader built the first version with Vite 8.4.6, which writes the same values with other quotation marks. That is why the page names Vite 7."
  - "Not run, because they are not installed: Create React App and an Angular build. The rows about them rest on the excerpts. For Angular, a file with an environment object was bundled with esbuild, and the unused values stayed in the bundle."
  - "Fake keys are made of letters and hyphens only (fake-old-key, fake-new-key), so that the secret scan of this repository does not take them for real ones."
  - "Internal links point to free pages only: http-status-codes, js-cookie-options, js-structure-new-repository, http-path-vs-query-parameters, js-secure-cors-handling and js-spa-oauth-token-storage."
search_intent: "A frontend developer wants to know how to keep an API key out of the browser, whether an environment variable is enough, and what to build instead."
reader_promise: "You can say in under a minute why the browser cannot keep a key, show the small server that takes over the call, and name what that server has to check."
unique_angle: "The same page is built twice, and one script searches both versions: it finds the key in the first and not in the second. The page then deals with the question that comes next, which is who may use the server that now holds the key."
what_this_adds_beyond_basics: "What a short answer leaves out: the ways around the prefix in Next.js, the endpoint that adds the key for anyone who asks, an address or a path from the page that sends the key to a stranger, a counter that does not work across two servers, a website restriction that a script gets around, and the order of the steps after a leak."
competitor_query: "hide an API key"
competitor_review_file: "content-reviews/trivia/javascript/js-hide-api-key-frontend.json"
competitor_takeaways:
  - "MDN tells beginners to protect an API key like a password, to keep it out of frontend code unless the vendor allows it, and to put a server of their own in between."
  - "GreatFrontEnd sorts keys into two groups: public ones that the provider limits by website, scope and quota, and private ones that stay on the server."
  - "Smashing Magazine takes a React app from a .env file to a small Express proxy, step by step."
competitor_gaps:
  - "The excerpts of the MDN lesson show no code for that server and do not say who may call it."
  - "The excerpts of the GreatFrontEnd articles give the rule in a few sentences, without a server that a reader could run."
  - "According to the excerpts, the proxy in the Smashing Magazine article answers every origin and has no sign-in and no limit on the number of calls."
sources:
  - "https://vite.dev/guide/env-and-mode"
  - "https://vite.dev/config/shared-options"
  - "https://vite.dev/config/server-options"
  - "https://nextjs.org/docs/app/guides/environment-variables"
  - "https://nextjs.org/docs/app/api-reference/config/next-config-js/env"
  - "https://nextjs.org/docs/app/guides/data-security"
  - "https://nextjs.org/docs/app/getting-started/server-and-client-components"
  - "https://create-react-app.dev/docs/adding-custom-environment-variables/"
  - "https://react.dev/blog/2025/02/14/sunsetting-create-react-app"
  - "https://angular.dev/tools/cli/environments"
  - "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_APIs/Third_party_APIs"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Origin"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html"
  - "https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/"
  - "https://owasp.org/API-Security/editions/2023/en/0xa2-broken-authentication/"
  - "https://wstg.owasp.org/latest/4-Web_Application_Security_Testing/01-Information_Gathering/05-Review_Web_Page_Content_for_Information_Leakage/"
  - "https://git-scm.com/book/en/v2/Git-Tools-Rewriting-History"
  - "https://developers.google.com/maps/api-security-best-practices"
  - "https://developers.google.com/maps/billing-and-pricing/manage-costs"
  - "https://docs.stripe.com/keys"
  - "https://docs.stripe.com/keys-best-practices"
  - "https://firebase.google.com/docs/projects/api-keys"
  - "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html"
  - "https://expressjs.com/en/guide/behind-proxies.html"
  - "https://nodejs.org/api/cli.html"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question often comes as a small situation: a page calls a paid API that wants a key, and the interviewer asks how you keep the key out of the browser. The follow-ups ask about environment variables, about the server that takes over the call, about keys that are public on purpose, and about a key that has already leaked.

# Short Answer

You cannot hide an API key in code that runs in the browser. Anyone who opens the page can read its files and its requests. An environment variable in the frontend build does not help either: if the page can read it, its value is in those files.

So the key stays on a server. The page calls your own address, such as `/api/tides`. Your server checks who is asking, limits how often, adds the key and sends back only what the page needs.

Some keys, such as a maps key, are meant to be public. Restrict them as far as the provider allows, for example to your website. A secret key that was ever in a page counts as leaked, so revoke it.

# Deeper Explanation

## Why you cannot hide an API key in the browser

A rowing club shows the times of today's high water on its website. A paid service knows them and wants a key in the header `X-Api-Key`, which tells it whose account pays. In the first version, the page sends the key itself:

```javascript
// src/main.js. The file .env holds VITE_TIDES_KEY=fake-old-key
const response = await fetch('https://tides.example/high-water?station=07', {
  headers: { 'X-Api-Key': import.meta.env.VITE_TIDES_KEY },
});
const { times } = await response.json();
document.querySelector('#times').textContent = times.join(' and ');
```

Vite 7 builds the page. This is the call in the finished file, which every visitor downloads:

```text
fetch("https://tides.example/high-water?station=07",{headers:{"X-Api-Key":"fake-old-key"}})
```

The browser needs the key to send the request, and what the browser has, its user can read. The **Network** tab of the developer tools shows each request with its headers. So these attempts do not work either:

*Six more attempts to hide a key in a page.*

| Attempt | Why the key can still be read |
|---|---|
| Split it, or write it in Base64 | The page has to put it together again, and the Network tab shows the result |
| Let the page fetch it from your own server | The Network tab shows that answer too |
| Keep it in `localStorage` or in a cookie | The developer tools show both |
| Use HTTPS | It protects the request between browser and server, not inside the browser |
| Allow only your site with [CORS](/javascript/trivia/js-secure-cors-handling) | CORS tells browsers which sites may read an answer. It hides nothing from the user, and a program such as `curl` ignores it |
| List `.env` in `.gitignore` | This keeps the file out of the repository, unless it was committed before. The build still uses the value |

## Environment variables end up in the bundle

On a server, an environment variable is a common place for a key. A browser has no environment variables. So the build tool writes the values into the bundle, the finished files for the browser. React has no rule for this, but the build tools have one:

*What common tools write into the bundle.*

| Tool | What goes in | What about other variables? |
|---|---|---|
| Vite | Variables that start with `VITE_` | In the page, they are `undefined` |
| Next.js | Variables that start with `NEXT_PUBLIC_` | Only code on the server can read them |
| Create React App (deprecated) | Variables that start with `REACT_APP_` | They are ignored, except `NODE_ENV` |
| Angular | The values in the `environment` object | There is no filter. The file is ordinary code |

Read the prefix as "this value is public". Without it, the variable is missing in the page, and that is on purpose. A typical leak starts when somebody adds the prefix, because then the call works.

The prefix is not the only way in. A value under `define` in the Vite config or `env` in `next.config.js` ends up in the bundle wherever the page uses it.

In Next.js, there are two more ways. A Client Component also runs on the server, for the first HTML, so a key that it prints is in the HTML that every visitor gets. And its props are sent to the browser. With `import 'server-only'` in the file that uses the key, the build stops when a Client Component imports that file.

# Example

## Example: the same page with the key on a server

The page no longer talks to the paid service. The club's own server does:

```text
Before
page -- key --> tide service

Now
page -- session --> club's server
club's server -- key --> tide service
```

The page sends the name of a place, but no key. Its `index.html` has a `<p id="times">` and loads this file with `<script type="module" src="/page.js"></script>`:

```javascript
// public/page.js
const response = await fetch('/api/tides?place=north-pier');
const answer = await response.json();
document.querySelector('#times').textContent =
  response.ok ? answer.times.join(' and ') : answer.error;
```

The server adds the key. It is a new one, because the old one was in the page:

```javascript
// server.mjs, in a new folder, with Express 5. The .env next to it holds two lines:
//   TIDES_URL=http://localhost:5001/high-water
//   TIDES_KEY=fake-new-key
import express from 'express';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';

const sessions = new Map([['test-session', 'ada']]); // test only, your sign-in fills this
const stations = new Map([['north-pier', '07'], ['old-harbour', '12']]);
const app = express();
app.use(express.static('public')); // the page. The file .env is not in this folder
app.use(cookieParser());

// 1. Who is asking?
function checkMember(req, res, next) {
  req.member = sessions.get(req.cookies.session);
  if (req.member) next();
  else res.status(401).json({ error: 'Please sign in' });
}

// 2. How often?
const limitCalls = rateLimit({
  windowMs: 60 * 60 * 1000, // one hour
  limit: 20,
  keyGenerator: (req) => req.member, // one counter for each member
  message: { error: 'Too many requests' },
});

app.get('/api/tides', checkMember, limitCalls, async (req, res) => {
  // 3. Which call? The page sends a name from our list, never an address.
  const station = stations.get(req.query.place);
  if (!station) return res.status(400).json({ error: 'Unknown place' });

  try {
    const answer = await fetch(`${process.env.TIDES_URL}?station=${station}`, {
      headers: { 'X-Api-Key': process.env.TIDES_KEY },
      redirect: 'error', // a redirect would take the key along
      signal: AbortSignal.timeout(5000),
    });
    if (!answer.ok) throw new Error(`Tide service: ${answer.status}`);
    const { times } = await answer.json();
    res.json({ times }); // 4. Only what the page needs
  } catch (error) {
    console.error(error.message); // for our log
    const status = error.name === 'TimeoutError' ? 504 : 502;
    res.status(status).json({ error: 'No tide times right now' }); // for the page
  }
});

app.listen(4000);
```

This small server stands in for the paid service:

```javascript
// tide-service.mjs stands in for the paid service
import express from 'express';

const app = express();
app.get('/high-water', (req, res) => {
  const key = req.get('X-Api-Key');
  if (key !== 'fake-new-key') return res.status(401).json({ error: `Wrong key: ${key}` });
  res.json({ times: ['05:12', '17:38'], account: 'rowing-club' });
});
app.listen(5001);
```

Does the key reach the browser now? This script requests the page, the script files named in its HTML and the calls you list. It searches the headers and the body of each answer:

```javascript
// check.mjs
const key = process.env.TIDES_KEY;
if (!key) throw new Error('Set TIDES_KEY, or the search has nothing to find');
const [site, ...calls] = process.argv.slice(2);

async function look(path) {
  const response = await fetch(site + path, { headers: { Cookie: 'session=test-session' } });
  const body = await response.text();
  const received = JSON.stringify([...response.headers]) + body;
  console.log(response.status, path, received.includes(key) ? 'KEY FOUND' : 'no key');
  return body;
}

const html = await look('/');
for (const [, file] of html.matchAll(/src="([^"]+)"/g)) await look(file);
for (const call of calls) console.log('   ', await look(call));
```

Run `npm install express cookie-parser express-rate-limit`. Then start `node tide-service.mjs` and `node --env-file=.env server.mjs`. The first check looks at the new version. For the second one, `npx vite preview` runs in the folder of the first version:

```text
$ node --env-file=.env check.mjs http://localhost:4000 '/api/tides?place=north-pier'
200 / no key
200 /page.js no key
200 /api/tides?place=north-pier no key
    {"times":["05:12","17:38"]}

$ TIDES_KEY=fake-old-key node check.mjs http://localhost:4173
200 / no key
200 /assets/index-DlU8liFm.js KEY FOUND
```

The second run shows that the check can fail. For a larger app it is not enough: it misses a key in Base64, and files that another script loads.

In Chromium, the old page shows its key in two places, the file and the request header. With the new page, no request and no answer holds the key. The example has no sign-in, so to see the times in your own browser, set the cookie in the console: `document.cookie = 'session=test-session'`.

One answer needs a test of its own: the tide service repeats a wrong key in its error. So put a wrong key into `.env` and restart the server:

```text
$ node --env-file=.env check.mjs http://localhost:4000 '/api/tides?place=north-pier'
200 / no key
200 /page.js no key
502 /api/tides?place=north-pier no key
    {"error":"No tide times right now"}
```

With a server that passes the error on, the check prints `KEY FOUND` here. Ours answers with a [502](/javascript/trivia/http-status-codes) and its own text, and only its log says why.

## What the server still has to do

The key is safe now, but your bill is not. If anyone may call `/api/tides`, nobody needs your key any more, because your server adds it for them. The first four points are in the code above. Without the last two, 100 members can still cause 48,000 paid calls a day (100 x 20 x 24):

1. **Check who is asking.** Without a valid session, the answer is `401`. If only some members may make this call, the others get `403`. Give the session cookie `HttpOnly`, `Secure` and `SameSite=Lax`, see [cookie options](/javascript/trivia/js-cookie-options). Then a `fetch` from another website goes out without the cookie.
2. **Limit how often,** also called rate limiting. Each member gets 20 calls an hour, then `429`. The counter lives in the memory of one server. In a test with two servers, the same member got 40. Several servers need one counter that all of them share, for example in a database. If calls have different prices, limit the cost. With a language model, the server also sets the model and the maximum length, or your endpoint becomes a free chatbot.
3. **Allow only the calls you need.** The page sends `north-pier`, and the server builds the address. Never take an address from the page, as in `/proxy?url=...`. That is an open proxy. Somebody could name their own server, and yours would send it the key. Or they name an address that only your server can reach, such as an internal service. This is called server-side request forgery (SSRF). A path alone is not safe either: `new URL('//evil.example', 'https://tides.example')` leads to `evil.example`. The code also refuses redirects, because `fetch` in Node sends `X-Api-Key` along to the new address.
4. **Send back only what the page needs.** The tide service also sends the name of the account. The server picks `times` and writes its own error text.
5. **Reuse answers,** also called caching, if the provider allows it. High water is the same for all members, so the server can fetch it once an hour by itself. For two places, that is 48 paid calls a day (2 x 24), and no visitor can cause another one.
6. **Limit the bill.** Set a maximum number of calls a day, at the provider (a quota) or in your own code. An alert does not stop any calls. The maximum protects your bill, not your page: somebody can use it up on purpose.

Such a server is called a proxy, or a backend for frontend (BFF) if it serves one app only. A route handler in Next.js can do the same work, and so can a serverless function, which the host starts only when a call comes in. It needs a shared counter too.

## When an API key may be public

Is it ever safe to put an API key in the frontend? Yes, if the provider made it for the browser. Such a key only says whose account is used. It is no secret, so its protection comes from limits:

*Three kinds of key that may be in a page.*

| Key | What it does | What protects you |
|---|---|---|
| A maps key | Loads maps, and you pay for them | Allow only your website and only the services you use. Set a daily quota |
| The publishable key of a payment provider | Names your account while the page sends card details to the provider | On its own, it cannot take money or read payments. That needs the secret key on your server |
| The web key of a hosted backend, such as a database with sign-in | Names your project | Access rules that you set on the backend: who may read and write what |

The restriction to your website is weak on its own. The provider looks at the `Referer` header, and a program such as `curl` can write any address there. So the restriction stops other websites, and the quota limits the rest.

Restrict the key to the services you use as well. Otherwise, it may open a service that somebody turns on in the same project later. If the documentation calls a key secret, or does not mention browsers at all, keep it on the server.

## Short-lived access for uploads and live connections

A large video or a live audio connection should not go through your server. The key still stays there, but the page gets access for a short time:

- **An upload.** Your server checks the member and signs an address for this one file, called a presigned URL. The page sends the file straight to the storage. You choose how long the address works, and a few minutes are enough. Sign the size and the type as well if the storage allows it.
- **A live connection.** Your server exchanges the key for a token that is valid for a few minutes. The page connects with that token. The time often counts only for the start: a running connection goes on. So limit its length as well.

Anyone who has the address or the token can use it until it runs out, often even several times. So give it out only after the same checks.

## What to do when a key has leaked

Treat a secret key as leaked as soon as it was in a page, in a repository or in a chat. Work in this order:

1. **Revoke the key.** Only this makes it worthless. Everything that uses it stops, which is better than strangers who use your account. If your servers use it too, give them a new key first, but only if that takes minutes.
2. **Check the usage log and the bill** for calls that are not yours.
3. **Move the call to the server,** and give the new key to the server only.
4. **Clean up last.** Old files stay in caches. A new commit does not remove the key from the git history. Even after you rewrite the history, clones and forks still have it.
5. **Catch the next one early.** Turn on secret scanning in your [repository](/javascript/trivia/js-structure-new-repository). Before each deploy, search every file of the finished build for the key, and stop if you find it.

# Common Pitfall

- **Relying on the proxy of the dev server.** Vite's `server.proxy` can add the key while you work. The finished build is only files, so in production this proxy is gone.
- **Writing the key into the address,** as in `?key=...`. [Addresses get copied](/javascript/trivia/http-path-vs-query-parameters) into logs, even when one server calls another. Use a header if the service accepts one.
- **Checking `Origin` instead of the session.** A program such as `curl` can write your address into it. And when the page sends a GET to its own server, the browser leaves this header out.
- **One key for everything.** Use a separate key for each app, and for development and production. Then you can revoke one without stopping the others. If the provider allows it, let the secret key work only from the address of your server and only for the service you use.

# Follow-Up

**"The page has no sign-in. What now?"** Then anyone may call your endpoint, so you keep the damage small. Count calls for each IP address, reuse answers, put a bot check in front of expensive calls and set a limit for all calls of a day. The count by IP address is not exact: an office shares one address, and an attacker can have many. Behind a load balancer, your server sees only the address of the balancer. In Express, set `trust proxy` to the number of proxies in front, not to `true`.

**"How does the key get onto the server?"** Often as an environment variable in the settings of the host. A secrets manager, a service that stores keys and passwords, is safer, because environment variables can end up in logs and crash reports. On your own machine, a `.env` file outside git is enough.

**"What does the extra step cost?"** Each call takes a little longer, and there is one more part that can fail. In return, you can reuse answers and change the provider without touching the page.

**"I can still copy your request from the Network tab. What did you gain?"** You can repeat what this member may do: two places, 20 calls an hour. You do not get the key, so you cannot use the service for anything else, and the club can end that session.

**"Is an access token the same thing?"** No. An API key usually stands for an app or an account, and here it is the same for all visitors. An access token usually stands for one user, and it runs out. Where to keep it is a question of its own: [tokens in a single-page app](/javascript/trivia/js-spa-oauth-token-storage).

# Takeaway

What the browser has, its user can read. Keep a secret key on a server, and let that server decide who may ask, how often and for what. Restrict the keys that have to be public.

# Incident Card

**The Key Is Gone, the Bill Still Grows.** A rowing club moved the key of a paid tide service from the page to its own server and revoked the old key. A search finds no key in the build. A week later, the service charges for 300,000 calls in one night, all sent by the club's server with the new key. The log of that server shows GET /api/tides?place=north-pier ten times a second, from hundreds of addresses that never open the page. What is the right fix?

- The endpoint serves anyone who asks. It has to check who is asking, limit the calls and reuse the answer it already has. (correct)
- The new key has leaked too. Revoke it, and load the next one from a secrets manager, where nobody outside the team can read it.
- Another website is using the endpoint. Set the CORS headers so that only the club's own origin is allowed, and foreign pages get no answer.

Not quite. Nobody had to know the key: the club's server added it to every call, and it would do the same with a newer one. CORS does not help either. A program such as curl ignores it, and for a simple GET like this one it only hides the answer from a foreign page. The call to the paid service is made anyway. Reread What the server still has to do.
