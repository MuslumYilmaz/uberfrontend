---
title: "How does single sign-on (SSO) work when two web apps have different domains?"
slug: "web-single-sign-on"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who have used a sign-in service in a project, and who have to explain what happens between the two redirects"
intent: "Say in under a minute how one sign-in opens two apps on different domains, follow every request, and explain what signing out ends and what it leaves open."
target_words: 2800
primary_keyword: "how does sso work"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-29 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because the reader meets the flow in browser code and in Node, not in one framework."
  - "The three code parts are taken from one program of six parts (163 lines). The page leaves out the imports, the answer to /token, the form and the start of the servers, and says so. The whole program was run in Node 22.24 with Express 5.2.1 and jose 6.2.12, and opened in Chromium 159 (headless). The block of requests and the ID token are what one run gave. Only long random values and repeated parameters were cut, at the mark. The addresses, status codes and cookies come from the network events of the browser, not from the program. That the second app needs four page requests and no form comes from the same run."
  - "Run in Chromium 159 against this program or a small change of it: the second app opens without a password; cookies and localStorage stay apart; an app cannot set a cookie for the other host; a deleted app session comes back after three redirects without a password; both apps stay open when the cookie of the service is deleted; two and four tabs at once; front-channel sign-out and a hidden frame with prompt=none with third-party cookies allowed and blocked, and with Lax and None cookies; back-channel sign-out by sid; a fetch that is redirected to the service; the loop with Secure on plain http, without Path=/ and with SameSite=Strict; the story of the quiz with its wrong options."
  - "Also run: a used code, a wrong verifier, a wrong secret, a code of the other app, four wrong return addresses, tokens with another iss or aud or without exp, an aud that is a list, and clocks that are fast by 5 minutes 20 seconds and by 6 minutes. A link with the code of another browser is refused by the program and accepted when only the check of the attempt cookie is taken out, although PKCE and nonce are still there. When each value is tied to the browser by a cookie, state, PKCE and nonce each stop that link alone."
  - "Run after three test readers: a closed account opens the second app as long as the service keeps its session; a form on another site signs the browser in to the service with a foreign account; a host below the app's own host can set the attempt cookie or the session cookie, and the prefix __Host- stops both; a wrong nonce gets its code and token from the service and is refused only by the app, while a wrong verifier is refused by the service; with Strict on both cookies, sso goes along in the whole loop and session never; a wrong token gives an error page (500) and no session; the typed address in the quiz needs one request."
  - "Cookies with Domain=example.com were tested with a browser rule that sends example.com and co.uk names to this machine. A cookie for co.uk was refused. A cross-site form POST carried a SameSite=None cookie and no Lax cookie. No SAML software was run."
  - "openid.net, www.rfc-editor.org, datatracker.ietf.org, developer.mozilla.org, cheatsheetseries.owasp.org and docs.oasis-open.org could not be opened from the work machine, because its network settings do not allow them. The sources below were read only as excerpts in a web search. These statements rest on such excerpts and on general knowledge of the texts: the return address is compared as an exact string, iss and sub together are the only stable key of a user, an e-mail address is not, the lifetime of the ID token is not that of the session, front-channel sign-out suffers when third-party cookies are blocked, prompt=none answers with login_required, max_age makes the service put auth_time into the ID token, RFC 9700 accepts PKCE or nonce instead of state when they are tied to the browser, and SAML usually sends its answer with a form POST. Read them in the full texts before raising the confidence to high."
  - "\"Often an hour\" for the life of an ID token rests on search excerpts of the documentation of several sign-in services. Most of them give 60 minutes, one gives ten hours. The standard names no value."
  - "The state of the browsers in December 2026 also rests on excerpts (MDN on third-party cookies, and news up to September 2026): Safari blocks by default, Firefox keeps a separate cookie jar for each site, and Chrome blocks only in Incognito or by choice. Firefox and Safari were not run. That is why the paragraph on Strict cookies names Chrome: another browser may also hold the cookie back after a typed address. FedCM is left out, because only browsers based on Chromium had it. Check this section again at the next update of the page."
  - "The page does not say that state is the only protection against a foreign sign-in, because RFC 9700 also accepts PKCE or the nonce for that. It names the main job of each value, and says that the cookie is the tie to the browser."
  - "Strict and Lax: js-spa-oauth-token-storage recommends SameSite=Strict for the cookie of a Backend for Frontend. This page says when Strict loops (the server decides on the page load right after the redirect) and when it works (the page loads first and asks with fetch). Both were run."
  - "The page names no sign-in provider and no company. The library jose and Express are named because the example needs them."
  - "Internal links point to free pages only: js-cookie-options, js-jwt-vs-session-cookies, js-spa-oauth-token-storage, authentication-vs-authorization and js-xhr-withcredentials-fetch-credentials. What they explain is not repeated here."
search_intent: "A frontend candidate wants to explain how one sign-in opens two web apps on different domains, what the browser sends in each step, and how OpenID Connect, OAuth and SAML relate to it."
reader_promise: "You can explain single sign-on in under a minute, name every request between the two apps and the sign-in service, and say why signing out is the harder half."
unique_angle: "One small sign-in service and two apps were built and opened in Chromium. The page prints every answer for the first app with its status, address and cookie, and says what is different for the second one."
what_this_adds_beyond_basics: "What a diagram of the flow leaves out: every answer of the first app as the browser got it, and what is different for the second one, a deleted app session that comes back without a password, a sign-out through hidden frames that fails with blocked cookies, a redirect loop with its cause, and a stranger's link that opens the wrong account when nothing is compared."
competitor_query: "how does sso work"
competitor_review_file: "content-reviews/trivia/javascript/web-single-sign-on.json"
competitor_takeaways:
  - "MDN explains federated sign-in in general, walks through the two parts of the OpenID Connect flow with PKCE, and places FedCM as the way without third-party cookies."
  - "BFE.dev asks what single sign-on is and how to implement it, and wants the pros and cons of each approach."
  - "GeeksforGeeks defines SSO for beginners, lists its kinds from Kerberos to smart cards, and names the single point of failure as the main drawback."
competitor_gaps:
  - "The excerpts of the MDN page say nothing on signing out, and do not follow a second app that finds the user signed in already."
  - "The excerpts of the BFE.dev page show the question, but no answer."
  - "The excerpts of the GeeksforGeeks page show no request, cookie or code, and say that a sign-out from one service usually ends all of them."
sources:
  - "https://www.rfc-editor.org/rfc/rfc6749.html"
  - "https://www.rfc-editor.org/rfc/rfc7636.html"
  - "https://www.rfc-editor.org/rfc/rfc9700.html"
  - "https://openid.net/specs/openid-connect-core-1_0.html"
  - "https://openid.net/specs/openid-connect-rpinitiated-1_0.html"
  - "https://openid.net/specs/openid-connect-frontchannel-1_0.html"
  - "https://openid.net/specs/openid-connect-backchannel-1_0.html"
  - "https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-rfc6265bis"
  - "https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Federated_identity"
  - "https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies"
  - "https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/SAML_Security_Cheat_Sheet.html"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question comes as "A user is signed in to our first app. How do we sign them in to the second one, on another domain, without asking again?" or as "How does SSO work?". The follow-ups ask who holds which cookie, what the browser carries in the address, what signing out does, and how OAuth, OpenID Connect and SAML differ.

# Short Answer

Two apps on different domains cannot share a cookie. So each one sends the browser to the same **sign-in service**.

**On the first app,** the service asks for the password and sets a cookie on its own domain. It sends the browser back with a code. The app's server exchanges the code for a signed ID token, checks it, and opens its own session.

**On the second app,** the browser already has the cookie of the service. So the service sends the browser back without a question, and the second app opens a session of its own.

That makes three sessions: one at the service and one in each app. The usual standard for new apps is OpenID Connect.

# Deeper Explanation

## SSO step by step

The example is a small zoo. Its keepers use two web apps: the feeding plan, and the health notes of the animals. Each app has its own domain, and so has the sign-in service. Ines, one of the keepers, opens the feeding plan first.

1. **The app does not know this browser.** There is no session, so the app redirects the browser to the service.
2. **Ines signs in, once.** The service shows its form. Only the service ever sees the password. It sets a cookie on its own domain.
3. **The browser comes back with a code.** The service redirects it to the return address of the app, with a code in the address. The code works once, and only for a short time.
4. **The server exchanges the code.** The app's server sends the code straight to the service, not through the browser. It gets an **ID token**: a signed text that says who signed in, and for which app.
5. **The app opens its own session.** Its server checks the token and sets its own session cookie. Until this session ends, the app does not need the service.

Then Ines opens the health notes. Steps 1, 3, 4 and 5 happen again. Step 2 is not needed, because the browser sends the cookie of the service along. Usually, Ines sees no page of the service at all.

You will meet other names. The service is the identity provider (IdP). An app is a client, a relying party (RP) or, in SAML, a service provider (SP).

## Why the two apps cannot share a cookie

A host can set a cookie for itself or for a domain above it. It cannot set one for a foreign domain: see [cookie options](/javascript/trivia/js-cookie-options). `localStorage` is even stricter: it belongs to one origin (scheme, host and port). So the second app cannot read a token that the first one has stored there.

But both apps can send the browser to the same service. The service has a cookie of its own. The apps never see it, but the service gets it back on every visit, whichever app sent the browser.

# Example

## Example: what the browser gets

We built the service and both apps in Node and opened them in Chromium 159. For cookies, the three `.localhost` names count as three different sites, like three different domains. Chrome accepts `Secure` cookies on them without `https`.

These are all page requests when Ines opens **the feeding plan**, each with its answer. Port 4000 is the service, 4001 the feeding plan. The mark `…` shows where we cut something out.

```text
1 Browser to app
   GET http://feeding.localhost:4001/
   Answer: 302
      Set-Cookie: attempt-AcaW…=started; …
      Location: http://login.localhost:4000/authorize?…&state=AcaW…&…

2 Browser to service
   GET http://login.localhost:4000/authorize?…&state=AcaW…&…
   Answer: 200, page: "Name Password Sign in"

3 Browser to service
   POST http://login.localhost:4000/authorize?…&state=AcaW…&…
   Answer: 303
      Set-Cookie: sso=ot3b…; …
      Location: /authorize?…&state=AcaW…&…

4 Browser to service
   GET http://login.localhost:4000/authorize?…&state=AcaW…&…
   Cookie: sso=ot3b…
   Answer: 302
      Location: http://feeding.localhost:4001/callback?code=qHam…&state=AcaW…

5 Browser to app
   GET http://feeding.localhost:4001/callback?code=qHam…&state=AcaW…
   Cookie: attempt-AcaW…=started
   (App to service, not in the browser: POST http://localhost:4000/token, answer 200)
   Answer: 302
      Set-Cookie: attempt-AcaW…=; …; Expires=Thu, 01 Jan 1970 …
      Set-Cookie: session=p02V…; …
      Location: /

6 Browser to app
   GET http://feeding.localhost:4001/
   Cookie: session=p02V…
   Answer: 200, page: "Feeding plan for ines"
```

Answer 3 sets the cookie `sso` of the service. Request 4 carries it, and only then does the service give out a code. In answer 5, after the exchange, the app sets its own cookie `session` and deletes `attempt`.

A moment later, Ines opens **the health notes**. Now there are only four page requests, and no form. The request to the service carries the same `sso` cookie, so the service answers with a code at once. The `session` cookie is a new one, for this app only.

You can watch this with any sign-in of your own. Open the network tab of the developer tools and tick "Preserve log". The exchange of the code is missing there, because it goes from server to server.

## The code that matters

These are three parts of our program (Node 22, Express 5, jose 6). We left out the form, the start of the servers and the answer to `/token`. These names come from there:

- `random()` returns a long random text, and `cookiesOf(req)` the cookies of a request. `LOGIN` is the address of the service.
- `apps` holds a secret and one return address for each app. `attempts` and `sessions` are Maps on the server of the app.
- `COOKIE` is `{ httpOnly: true, secure: true, sameSite: 'lax' }`.
- `keys` belongs to the service. A real app loads the public keys from a list that the service publishes (JWKS).

**This is a model for learning.** For example, its sessions never end on the server, and its form accepts posts from other sites. In a real project, take an existing service and a current OpenID Connect library.

```javascript
// The app sends the browser to the service
function signIn(id, attempts, res) {
  const state = random();
  const nonce = random();
  const verifier = random();
  attempts.set(state, { nonce, verifier });
  setTimeout(() => attempts.delete(state), 600_000); // ten minutes to fill in the form
  // One cookie per attempt, so that two tabs do not disturb each other
  res.cookie(`attempt-${state}`, 'started', { ...COOKIE, maxAge: 600_000 });

  const question = new URLSearchParams({
    response_type: 'code',
    scope: 'openid',
    client_id: id,
    redirect_uri: apps.get(id).back,
    state,
    nonce,
    code_challenge: sha256(verifier),
    code_challenge_method: 'S256',
  });
  res.redirect(`${LOGIN}/authorize?${question}`);
}
```

The app makes three random values. Their jobs overlap, but each one has a main job:

- **`state`** guards the way back. It comes back in the address, and the app looks for the cookie that belongs to it. So the app only accepts a sign-in that this browser has started.
- **PKCE** guards the code. The service first gets only a hash of `verifier`, made with SHA-256 (`S256`). The app sends `verifier` itself when it exchanges the code. A stolen code is useless without it.
- **`nonce`** guards the ID token. The service copies it into the token. So the app knows that the token belongs to this attempt.

The cookie `attempt` ties all three to one browser. On a real domain, start the name of every cookie here with `__Host-`. Otherwise another host below your domain could set it.

```javascript
// The service looks for its own cookie
const service = express();
const people = new Map(); // value of the cookie sso -> person
const codes = new Map();

service.get('/authorize', (req, res) => {
  const { client_id, redirect_uri, state, nonce, code_challenge } = req.query;
  const app = apps.get(client_id);
  if (!app || app.back !== redirect_uri) return res.status(400).send('Unknown app');

  const person = people.get(cookiesOf(req).sso);
  if (!person) return res.send(FORM); // not signed in yet: ask for the password

  const code = random();
  codes.set(code, { client_id, redirect_uri, person, nonce, code_challenge });
  setTimeout(() => codes.delete(code), 60_000);
  res.redirect(`${redirect_uri}?${new URLSearchParams({ code, state })}`);
});
```

This is the heart of SSO: `people.get(cookiesOf(req).sso)`. If the service knows the cookie, it skips the form. It does not matter which app is asking.

The return address has to be the registered one, letter by letter. Otherwise a stranger could have the code sent to their own site.

```javascript
// The app's server turns the code into a session of its own
async function callback(id, attempts, sessions, req, res) {
  const { code, state } = req.query;
  const attempt = attempts.get(state);
  attempts.delete(state);
  if (!attempt || !cookiesOf(req)[`attempt-${state}`]) {
    return res.status(400).send('This browser did not start this sign-in');
  }

  // From server to server: the browser sees neither the secret nor the answer
  const answer = await fetch('http://localhost:4000/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: apps.get(id).back,
      client_id: id,
      client_secret: apps.get(id).secret,
      code_verifier: attempt.verifier,
    }),
  });
  if (!answer.ok) return res.status(400).send('Please sign in again');
  const { id_token } = await answer.json();

  // Throws when a check fails. The visitor then gets an error page, and no session.
  const { payload } = await jwtVerify(id_token, keys.publicKey, {
    algorithms: ['RS256'],
    issuer: LOGIN, // iss
    audience: id, // aud
    requiredClaims: ['exp', 'sub'],
    clockTolerance: 30, // seconds
  });
  if (payload.nonce !== attempt.nonce) throw new Error('A token of another attempt');

  const session = random();
  sessions.set(session, payload.sub);
  res.clearCookie(`attempt-${state}`, COOKIE);
  res.cookie('session', session, COOKIE);
  res.redirect('/');
}
```

Before the service answers `/token`, it checks four things. The code is unused, it belongs to this app and this return address, the secret is right, and the hash of `verifier` fits.

The app ends with a normal session of its own. A real app also remembers which page Ines wanted, and goes there instead of `/`. It must allow only its own pages. Otherwise a link to your sign-in could end on a foreign site.

## What the app checks in the ID token

An ID token is a JSON Web Token (JWT). This is what the feeding plan found inside:

```text
{
  "nonce": "8HT5…",
  "iss": "http://login.localhost:4000",
  "aud": "feeding",
  "sub": "ines",
  "iat": 1798582992,
  "exp": 1798583292
}
```

- **The signature** shows that the service wrote it. Your code names the algorithm. The token must not choose it.
- **`iss`** (issuer) has to be the service that you trust.
- **`aud`** (audience) has to name your app. Otherwise a token for another app would work here too.
- **`exp`** is the end, in seconds since 1970. Here it is five minutes after `iat`, the time when it was made.
- **`nonce`** has to be the value that you sent.
- **`sub`** (subject) says who it is. Store `iss` and `sub` together as the key of the user, not the e-mail address. An address can change, or go to another person later.

The end of the token is not the end of the session. The token only has to be good at the moment of signing in. How long the session lasts is up to the app. See also [JWT vs session cookies](/javascript/trivia/js-jwt-vs-session-cookies).

## What is shared, and what is not

Each cookie and each token has its own place and its own end:

*Neither app can read what the other one holds. They share only the service.*

| What | Who holds it | How long | What a sign-out does to it |
|---|---|---|---|
| Cookie of the service | The browser, for the domain of the service only | The service decides, often hours or days | Ends with a sign-out from the service, not from one app |
| Session of the feeding plan | The browser has the id in a cookie, the server of this app has the record | This app decides | Ends with a sign-out from this app |
| Session of the health notes | The same, but for this app | This app decides | Stays open after a sign-out from the feeding plan or from the service |
| ID token | The server of the app. It checks it once, at the sign-in | Here five minutes, often an hour | Nothing. It keeps nobody signed in |
| Access token (not in our example) | The server of the app, if there is one. It calls an API with it | Often minutes to an hour | It may work until its time is up |

## Signing out: three different things

**1. Out of one app.** The app deletes its own session. But the service still knows the browser. We deleted the cookie `session` of the feeding plan and loaded the page again. Three redirects later the plan was open again, without a password.

**2. Out of the service.** The app ends its session and sends the browser to the sign-out address of the service. The service then ends its own session, sometimes after a question. The next sign-in needs the password. But the health notes stay open, because their session does not depend on the cookie of the service.

**3. Out of everything** (single logout). The service has to tell every app in which Ines is signed in. OpenID Connect has two ways:

- **Front channel:** the service shows a page with a hidden frame for each app. Each frame loads the sign-out address of its app. But that is a frame on another site. A `Lax` cookie of the app never comes along there, and a `SameSite=None` cookie only where the browser allows third-party cookies. In our tests without the cookie, both apps stayed signed in.
- **Back channel:** the server of the service sends a signed message to the server of each app. No browser is needed. The app checks the message like an ID token. Then it deletes the sessions of Ines, so they have to be records on the server.

**What do people expect?** There is a shared computer in the keepers' kitchen. When Ines presses "Sign out" there, it should mean: nobody after me gets in as me. A button that ends only one app does not keep this promise. The next person opens the page and is Ines again.

So offer a sign-out from everything, or say what stays open: "You are still signed in to the zoo. Anyone at this computer can open the feeding plan again."

## One cookie, OpenID Connect or SAML

There are three common ways to sign in once for several apps:

*The idea is the same in the last two: one service, and one session in each app.*

| Way | How it works | When you meet it |
|---|---|---|
| One cookie for `*.example.com` | A cookie with `Domain=example.com` reaches this domain and every host below it. All apps look up the same session, for example in one database | Your own apps below one parent domain. It never reaches another domain. And every host below it gets the cookie, also the weakest one |
| OpenID Connect (OIDC) | Redirects and a code, as above. The ID token is signed JSON | New web apps and phone apps, and many "Sign in with ..." buttons |
| SAML 2.0 | Older, from 2005. The answer is signed XML, and usually a form brings it through the browser | Staff accounts in large organizations, and business software |

**OAuth 2.0 and OpenID Connect.** OAuth alone is about access: this app may read that calendar. It does not say how the app learns who the person is. OpenID Connect adds exactly this: the app also gets an ID token. So "sign in with OAuth" often means OpenID Connect.

SSO only says who Ines is. What Ines may do in each app is a second question: see [authentication vs authorization](/javascript/trivia/authentication-vs-authorization).

## What changed in browsers

Many single-page apps used to renew a sign-in with a **hidden frame**. The frame opens the service with `prompt=none`, which means: answer without showing anything. If the cookie of the service comes along, a new code comes back.

But inside a frame on another site, that cookie is a **third-party cookie**. This is the state of December 2026:

- **Safari** blocks third-party cookies by default.
- **Firefox** gives them a separate storage for each site by default. So the frame does not see the cookie that the service set before.
- **Chrome** blocks them in Incognito mode, or when the user turns this on. The plan to block them for everybody was dropped.

We tried it with a changed copy of our program and blocked third-party cookies. The frame got the error `login_required`, although Ines was signed in at the service. The normal redirect still worked. So do this instead:

- **Redirect the whole page** to the service when the session of the app has ended.
- **Keep a refresh token on your server.** It lives long and is only good for getting new access tokens. A sign-out has to cancel it. The browser has only a session cookie. This way is called Backend for Frontend (BFF): see [where a single-page app keeps its tokens](/javascript/trivia/js-spa-oauth-token-storage).

# Common Pitfall

- **Tokens in the address or in `localStorage`.** Addresses end up in the history and in log files, and every script on your page can read `localStorage`. Send the code through the address, never an access token.
- **`state` is missing, or nobody compares it.** Someone signs in with their own account, stops before the last step and sends Ines the link with their code. We took only the check of the `attempt` cookie out of the program, and that link opened the other account in Ines's browser.
- **A return address that is only partly checked.** `https://feeding.example.evil.example` also starts with `https://feeding.example`. Compare the whole address.
- **An ID token used to call an API.** Its `aud` names your app, not the API. For the API, there is the access token.
- **An API that redirects.** When the session has ended, `fetch` follows the redirect to the service, and CORS blocks the answer. Let the API answer `401`, and let the page go to the sign-in. For cookies in `fetch`, see [fetch and credentials](/javascript/trivia/js-xhr-withcredentials-fetch-credentials).
- **A wrong clock.** When the clock of the app is six minutes fast, a token that lives for five minutes always looks too old. Keep the clocks right, and allow a few seconds, as `clockTolerance` does.
- **An endless loop.** The app does not get its session cookie, so it asks the service. The service knows Ines and sends the browser straight back. Chromium stops after 20 redirects with `ERR_TOO_MANY_REDIRECTS`. We got this loop in three ways, each time with only the `session` cookie set wrongly: `Secure` on a plain `http` address, no `Path=/` on a cookie set at `/auth/callback`, and `SameSite=Strict`.

**Why does `Strict` loop?** The chain of redirects started on another site: on the form of the service, or on a link in another app. Then Chrome keeps the `Strict` cookie of the app back in the whole chain, even right after the app has set it. Use `Lax` when your server decides on the page load. `Strict` works when the page loads first and then asks with `fetch` who is signed in, because that request starts on your own page.

# Follow-Up

**"Why a code, and not the token at once?"** The way back goes through the address, which others may read. The code alone is worth nothing: the exchange also needs the secret of the app and the `verifier`.

**"Do you still need `state` when you have PKCE?"** Not always. The security advice for OAuth (RFC 9700) also accepts PKCE, if the service checks it, or `nonce`, if the app checks it. Both have to be tied to the browser, here by a cookie. Sending all three costs little.

**"What happens when the service is down?"** Nobody can start a new session. People who have one in an app can go on until it ends, or until the app needs a new access token.

**"A keeper leaves the zoo. Is it enough to close the account at the service?"** No. The service has to end its session too. In our program, a closed account could still open the second app with the old `sso` cookie. And open sessions in the apps go on, until they run out or a back-channel message ends them.

**"How does an app ask for the password again, before something dangerous?"** It sends `max_age` along: how old a sign-in may be, in seconds. If it is older, the service asks again. Then the app checks `auth_time` in the ID token, the time of the sign-in.

# Takeaway

Think of three sessions: one at the service and one in each app. This explains why the second app needs no password. It also explains why signing out takes more work than signing in.

# Incident Card

**Round and Round Without a Password.** The zoo has a new version of its health notes. The keepers open them with a link in the feeding plan, where they are signed in already. Now the browser shows no notes, only the error "too many redirects". The log of the sign-in service shows that Ines came back again and again within one second, and got a new code each time. The log of the health notes shows six new sessions for Ines in the same second. Someone types the address of the health notes by hand, and they open at once. The app sets this cookie: session=…; Path=/; HttpOnly; Secure; SameSite=Strict. What do you change?

- The service sends the browser back without asking anything, and that keeps the circle going. Let it show the password form each time someone comes from the health notes.
- The sessions are there, but the browser holds the Strict cookie back, because this chain began on another site. Set SameSite=Lax for the session cookie. (correct)
- A code that works only once is used up after the first round, so the app needs another one. Let each code work for a whole minute, as often as the app sends it.

Not quite. Each round had a new code, and the app made a session with it, so the codes are fine. A form in each round only makes the circle slower: after the password, the session cookie is still missing. The hint is the typed address. Then no other site is involved, and the browser sends the Strict cookie at once. Reread the endless loop in Common mistakes.
