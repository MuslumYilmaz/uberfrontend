---
title: "Where should a single-page app keep its OAuth tokens?"
slug: "js-spa-oauth-token-storage"
family: "trivia"
tech: "javascript"
audience: "Frontend engineers who build, or interview about, SPAs that sign in through an OAuth 2.0 or OpenID Connect provider"
intent: "Answer the token-storage question the way RFC 10017 frames it: pick the architecture first, then the storage, and know which attacks each choice leaves open."
target_words: 1700
primary_keyword: "where to store OAuth tokens in a single-page app"
status: "converted"
notes_for_conversion:
  - "Convert into cdn/questions/javascript/trivia.json with access free; the page is proposed as a More resources entry on oauth.net/2/browser-based-apps/."
  - "Suggested tags: oauth, authentication, security, cookies, tokens, spa. Difficulty: intermediate."
  - "Map the four tables to list blocks, the two code samples to code blocks and the Incident Card section to incidentCard."
  - "Cross-link js-cookie-options, js-secure-cors-handling, js-xhr-withcredentials-fetch-credentials, js-cookie-sessionstorage-localstorage and js-xss-dom-sinks."
  - "Before shipping, re-read every RFC 10017 section cited here against the live text (last read 2026-12-04)."
search_intent: "A developer or candidate asks where a SPA should keep access and refresh tokens (localStorage, a cookie or memory) and wants the current best practice with the reasons."
reader_promise: "You can name the three RFC 10017 architectures, say which attacks each one leaves open, and give a BFF checklist from the frontend side."
unique_angle: "Built on RFC 10017 (August 2026) section by section instead of the usual localStorage-versus-cookie comparison, including the attack that no storage choice can fix."
what_this_adds_beyond_basics: "The fresh-token attack (RFC 10017 section 5.1.3), the token-mediating backend as the middle option, what the RFC says about service workers and web workers, and the exact cookie and CSRF requirements for a BFF."
competitor_query: "where to store oauth tokens spa localstorage vs cookie"
competitor_review_file: "content-reviews/trivia/javascript/js-spa-oauth-token-storage.json"
competitor_takeaways:
  - "Auth0's Token Storage page settles the common case in one sentence: a SPA that calls only a cookie-sharing API needs no tokens at all, and OAuth would add attack surface without value."
  - "Curity's Token Handler article treats the BFF as a production pattern with an OAuth agent and OAuth proxy split, diagrams and deployment advice."
  - "The top Stack Overflow thread shows the exact cross-origin cookie setup: a specific Access-Control-Allow-Origin plus Access-Control-Allow-Credentials: true, and the client credentials flag."
competitor_gaps:
  - "None of the three explains the fresh-token attack of RFC 10017 section 5.1.3, so they still argue about where the token sits."
  - "None names the token-mediating backend as the middle option or quotes the RFC's MUST and SHOULD levels for the BFF cookie and CSRF rules."
  - "GreatFrontEnd has no directly relevant page; its storage quiz compares cookies, sessionStorage and localStorage only."
sources:
  - "https://www.rfc-editor.org/rfc/rfc10017"
  - "https://www.rfc-editor.org/rfc/rfc9700"
  - "https://www.rfc-editor.org/rfc/rfc7636"
  - "https://oauth.net/2/browser-based-apps/"
last_fact_checked_at: "2026-12-04"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

Your single-page app signs users in through an OAuth 2.0 authorization server and receives an access token and a refresh token. Where should it keep them: localStorage, a cookie, or memory? And what would you change about the question before answering it?

# Short Answer

Interviewers ask where to store OAuth tokens in a single-page app because the usual answers are all wrong starting points. Start one level up. The storage API is the last decision, not the first. RFC 10017, the IETF best current practice for OAuth 2.0 in browser-based applications (published August 2026), describes three architectures in decreasing order of security:

1. Backend for Frontend (BFF). A small server component is the OAuth client. It holds the access and refresh tokens, and the browser holds only an HttpOnly session cookie. Every API call goes through the BFF, which swaps the cookie for the access token.
2. Token-mediating backend. The server is still the OAuth client and keeps the refresh token, but it hands the access token to the browser, which calls the APIs directly.
3. Browser-based OAuth client. The JavaScript app is the OAuth client. It runs Authorization Code with PKCE and holds both tokens itself.

The storage question only exists in the second and third patterns, and no storage choice closes the biggest hole: script running in your origin can start a silent authorization flow and obtain fresh tokens, exactly as your app does (RFC 10017, section 5.1.3). That is why the RFC calls the BFF "strongly recommended" for business applications, sensitive applications and applications that handle personal data, and calls the browser-only client "not recommended" for the same set.

The interview version: "For anything sensitive I would not keep tokens in the browser at all. I would put a BFF in front of the APIs and hold a cookie session. If a BFF is not possible, I would keep the refresh token on a token-mediating backend and only short-lived access tokens in memory. localStorage is the last choice, and it fixes nothing against malicious script."

# Deeper Explanation

## The threat the RFC designs around

Section 5 of the RFC starts from one assumption: at some point malicious JavaScript will run in your page, through XSS, a compromised dependency or a hijacked third-party script. That code has the same privileges as yours. The RFC lists four things it can do to an OAuth client:

| Attack (RFC 10017) | What the script does | Why the usual defenses fail |
|---|---|---|
| Single-execution token theft (5.1.1) | Reads the current tokens from wherever the app stores them and sends them out. | Short lifetimes and refresh token rotation reduce the damage but do not prevent it. |
| Persistent token theft (5.1.2) | Installs a timer and exfiltrates every new token for as long as the tab is open. | Rotation does not help: the attacker can make sure the app never uses the newest refresh token, so no reuse is ever detected. |
| Acquisition of new tokens (5.1.3) | Opens a hidden iframe, runs a silent Authorization Code flow inside the user's session, reads the code from the same-origin frame and exchanges it. | Storage isolation, short lifetimes, rotation and even DPoP are irrelevant: these are brand-new tokens. The RFC says there is no practical frontend defense. |
| Proxying requests via the browser (5.1.4) | Calls the API from inside your app, so the browser attaches the cookies or tokens itself. | Cannot be stopped at the application level, HttpOnly cookies included. |

Consequences, in the RFC's order of severity: a stolen refresh token means long-term impersonation until it expires or is revoked (5.2.1); a stolen access token means short-term impersonation (5.2.2); client hijacking means the attacker drives your app from inside the page (5.2.3).

The row that matters is the third one. Every "where do I store the token" debate assumes the attacker wants your token. The attacker can simply get their own.

## Three architectures, three different exposures

| Pattern (RFC section) | OAuth client | What the browser holds | Still open with malicious script | RFC's verdict |
|---|---|---|---|---|
| BFF (6.1) | Confidential client on the server | An HttpOnly session cookie, no tokens | Proxying via the browser, so client hijacking (6.1.4.1) | "Strongly recommended" for business, sensitive and personal-data apps (6.1.4.3) |
| Token-mediating backend (6.2) | Confidential client on the server | The access token only; the refresh token never leaves the server | Access token theft, both kinds, and proxying (6.2.4.1) | Consider it only when a proxying BFF is not viable (6.2.4.4) |
| Browser-based OAuth client (6.3) | Public client in the browser | Access and refresh tokens | All four attacks (6.3.4.1) | "Not recommended" for business, sensitive and personal-data apps (6.3.4.3) |

Two details from the RFC that candidates usually miss:

- The confidential client is what defeats the fresh-token attack in the first two patterns. Even if the script steals an authorization code, it has no client credentials to exchange it (6.1.4.2, 6.2.4.2).
- If you do run a browser-based client, PKCE is a MUST, and refresh tokens are allowed only when the authorization server rotates them or sender-constrains them, either caps their lifetime or expires them when idle, and never extends the original lifetime on rotation (6.3.2.1, 6.3.2.3). The RFC's own example: a refresh token issued for 8 hours keeps shrinking on each rotation and dies at the 8-hour mark however active the user is.

## What the RFC rules out

- Implicit grant. Browser clients MUST NOT use it, and authorization servers MUST NOT issue access tokens from the authorization endpoint. A token in the URL fragment leaks through browser history, synced history and third-party scripts (7.2).
- Resource owner password grant. MUST NOT (7.3).
- Running the whole OAuth flow inside a service worker. Not recommended. The worker can hide the tokens it holds, but the attacker can unregister it, open a frame that has no worker, and run a new flow there (7.4.1.1).
- Section 7.1 is the one to quote when the app and its API live on one domain: OAuth between your own frontend and your own backend is often unnecessary. A cookie session plus OpenID Connect for login is simpler, and the only remaining attack is client hijacking.

## If a token must live in the browser (section 8)

| Storage | What it buys | What it does not |
|---|---|---|
| A cookie written by JavaScript | Nothing. | NOT RECOMMENDED (8.1): the browser also sends that cookie to your own host on every request, including the next page load. The BFF's HttpOnly cookie is a different thing: JavaScript never reads it, and it is meant to reach the backend. |
| Service worker | Isolates tokens from page script. | No isolated persistent storage exists: IndexedDB is shared with the window, so the worker MUST NOT persist tokens there (8.2). Does not stop the fresh-token attack. |
| Web worker | The common pattern: the worker keeps the refresh token in memory and hands the page short-lived access tokens (8.3). | Protects the refresh token only. The access token and the fresh-token attack remain. |
| Memory, ideally a closure | Limits exposure to the current execution context (8.4). | Lost on reload. Prototype poisoning of toString or the networking functions the closure calls can leak its arguments. |
| localStorage, sessionStorage, IndexedDB | Survives reloads. sessionStorage is per tab, which slightly reduces exposure; IndexedDB is asynchronous (8.5). | None of them resists same-origin script. |

Section 8.6 adds the disk: browser storage is not guaranteed to be encrypted at rest, and a WebCrypto non-exportable key protects the key from your JavaScript, not from malware reading the profile folder.

# Example

## A BFF seen from the frontend

The flow of section 6.1.1 in frontend terms:

1. The app loads from static hosting and calls the BFF's check-session endpoint.
2. No session: the app navigates (a full navigation, not a fetch) to the BFF's login endpoint. The BFF redirects to the authorization server with PKCE.
3. The authorization server redirects back to the BFF, which exchanges the code using its client credentials, stores the tokens against a session and sets the cookie.
4. The BFF redirects the browser to the app, which loads again (usually from cache) and now finds an active session.
5. Every API call goes to the BFF. The BFF strips the cookie, attaches the access token, forwards the request and returns the response. When the access token has expired, the BFF refreshes it inline (6.1.2.2).

The frontend code becomes plain on purpose. Nothing in it ever sees a token:

```javascript
// api.js: every request goes to the BFF, which lives on the same origin.
// Same-origin requests carry cookies by default. A BFF on another origin
// would need credentials: 'include' and a matching CORS policy.
const STATIC_HEADER = { 'X-Requested-By': 'spa' };

export async function api(path, init = {}) {
  const response = await fetch(`/bff${path}`, {
    ...init,
    headers: { ...STATIC_HEADER, ...(init.headers ?? {}) },
  });

  if (response.status === 401) {
    // The session is gone. A full navigation starts a new flow;
    // callers treat this 401 as "we are leaving the page".
    const back = encodeURIComponent(location.pathname + location.search);
    location.assign(`/bff/login?return_to=${back}`);
  }

  return response;
}
```

The static header is not decoration. Section 6.1.3.3.2 says the BFF SHOULD require a custom request header so that every cross-origin call has to pass a CORS preflight, and that the BFF MUST check the header on every incoming request. Without it a bodiless POST is a CORS-safelisted request and reaches the BFF with the cookie attached, preflight or not.

And the server side, as a sketch. Libraries supply the login and callback endpoints, as the RFC notes in 6.1.2.1; what you write by hand is the session check, the header check, the allowlist and the cookie-to-token swap:

```javascript
// bff.js (sketch). The BFF is the OAuth client and the only place that sees a token.
// It is a confidential client: it holds a client secret or a private key on the server.
const UPSTREAMS = {           // 6.1.3.6: an explicit allowlist, never a URL taken from the request
  orders: 'https://orders-api.example.com',
  profile: 'https://profile-api.example.com',
};

function requireStaticHeader(req, res, next) {   // 6.1.3.3.2: every request must carry it
  if (req.get('X-Requested-By') !== 'spa') return res.sendStatus(403);
  next();
}

app.get('/bff/session', requireStaticHeader, (req, res) => {
  const session = sessions.get(req.cookies['__Host-Http-session']);
  res.json({ active: Boolean(session), user: session?.user ?? null });
});

// /bff/login and /bff/callback come from the OAuth library: Authorization Code with PKCE,
// code exchange with client authentication, tokens stored against the session, and the
// cookie set as Secure; HttpOnly; SameSite=Strict; Path=/ (6.1.2.1, 6.1.3.2).

app.use('/bff/api/:upstream', requireStaticHeader, async (req, res) => {
  const session = sessions.get(req.cookies['__Host-Http-session']);
  const base = UPSTREAMS[req.params.upstream];
  if (!session) return res.sendStatus(401);
  if (!base) return res.sendStatus(404);
  const accessToken = await freshAccessToken(session); // refreshes inline when expired (6.1.2.2)
  // forward() is your proxy helper: same method, path, query and body, the cookie dropped,
  // Authorization: Bearer <accessToken> added.
  const upstream = await forward(req, base, accessToken);
  res.status(upstream.status).send(upstream.body);
});
```

Each hand-written piece maps to a row in the checklist below.

## What to ask of the BFF (section 6.1.3)

This half of the answer shows you understand the whole system even when you only own the frontend:

| Requirement | RFC wording | Section |
|---|---|---|
| Cookie flags Secure and HttpOnly | MUST | 6.1.3.2 |
| SameSite=Strict, Path=/, no Domain attribute | SHOULD | 6.1.3.2 |
| A cookie name that starts with __Host-Http- | SHOULD | 6.1.3.2 |
| Encrypted cookie contents when the tokens live in the cookie itself (client-side session) | SHOULD | 6.1.3.2 |
| A CSRF defense: SameSite alone is not enough when sibling subdomains exist; use CORS plus the custom header, or a double-submit token | MUST | 6.1.3.3 |
| An allowlist of destination hosts and paths for the proxy, so nobody can steer the BFF into sending the access token elsewhere | MUST | 6.1.3.6 |
| A session lifetime equal to the refresh token's lifetime, and session invalidation when the refresh token dies | Advice without a keyword | 6.1.2.2 |
| A logout endpoint | Optional | 6.1.2.1 |

A compliant Set-Cookie header looks like this:

```http
Set-Cookie: __Host-Http-session=<opaque id>; Path=/; Secure; HttpOnly; SameSite=Strict
```

The __Host-Http- prefix comes from the newer cookies draft the RFC cites, which rejects such a cookie unless it is HttpOnly. Because the name also starts with __Host-, every current browser already enforces Secure, Path=/ and no Domain on it.

For the attributes themselves see the cookie options question; for the credentials flag and withCredentials see the fetch credentials question; for CORS as a mechanism see the CORS handling question.

# Common Pitfall

The classic wrong answers, each with the section that corrects it:

- "HttpOnly cookie, so XSS cannot steal it. Done." HttpOnly stops the script from reading the cookie, which prevents the escalation from client hijacking to session hijacking (6.1). It does not stop the script from calling your API with the cookie attached (5.1.4). The RFC accepts that limit; say it out loud.
- "We keep the token in memory, so there is nothing to steal." The script can request its own tokens (5.1.3), and a closure is only as private as the built-ins it calls (8.4).
- "SameSite=Strict solves CSRF." Not when a.example.com and b.example.com share a site: a subdomain takeover gives you a same-site, cross-origin attacker (6.1.3.3.1).
- "We put the JWT in a cookie, read it from JavaScript and send it as a Bearer header." The browser also sends that cookie to your host on every page load; the RFC marks the practice NOT RECOMMENDED (8.1).
- "No backend, so implicit flow." Implicit is a MUST NOT for browser clients; Authorization Code with PKCE works without a backend (7.2, 6.3.2.1).
- "A service worker will guard the tokens." It guards the ones it holds; it cannot stop a new flow in a frame that has no worker (7.4.1.1).

# Follow-Up

Likely follow-ups and the direction of each answer:

- "We cannot run a BFF. What then?" A token-mediating backend: the server stays the confidential client and keeps the refresh token, the browser gets short-lived access tokens, ideally down-scoped per resource (6.2.2.3, 9.1). Keep the access token in memory or a web worker; nothing needs persistent storage, because the cookie session can always fetch a new one (6.2.4.3.1).
- "Does DPoP fix the browser-only client?" It binds tokens to a non-exportable key, so exfiltrated tokens are useless on their own (6.3.4.2.2). It does not stop the fresh-token attack, because the attacker binds the new tokens to a key they control. The RFC says the same about every extra defense in 6.3.4.2.
- "Our SPA and API are on one domain. Do we need OAuth between them at all?" Often not (7.1). Use OpenID Connect to log in and a cookie session for your own API; the only attack left is client hijacking.
- "What else limits the damage?" Short access token lifetimes, minimal scopes, resource indicators (RFC 8707) and one application per origin (9.1, 9.4).

# Incident Card

Scenario: a teammate proposes keeping the access and refresh tokens in localStorage "so the user stays logged in across tabs", with a 15-minute access token and refresh token rotation as the safety net. The app handles customer payment data. What is the strongest objection?

Options:

1. localStorage is fine as long as the tokens are encrypted with WebCrypto before they are stored. A non-exportable key means the script cannot read them back, so the main risk is gone.
2. Use sessionStorage instead. It is per tab and cleared when the tab closes, so a stolen token affects one tab only and rotation handles the rest.
3. Rotation and short lifetimes stop mattering once malicious script runs in the page: it can exfiltrate every new token, or run a silent flow for tokens of its own. For payment data the RFC's answer is a BFF, with no tokens in the browser at all.

Correct: 3. Why the others fail: 1 moves the problem to the key, which the same script can use (8.6, 9.2); 2 narrows exposure slightly and changes nothing about same-origin script (8.5).
