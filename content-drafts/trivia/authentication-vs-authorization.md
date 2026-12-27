---
title: "What is the difference between authentication and authorization?"
slug: "authentication-vs-authorization"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who mix up the two words, or who know them and now have to say what the page does with a 401 and a 403"
intent: "Tell authentication from authorization in half a minute, react to both answers on the page, and say what only the server can check."
target_words: 2000
primary_keyword: "authentication vs authorization"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-27 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because the reader meets both checks in browser code and in Node, not in one framework."
  - "The server (Express 5.1.0 with cookie-parser 1.4.7) was run in Node 22.24 with the code read from the shipped entry, and the table is what it answered, asked with fetch and with curl. Made from the same code and run as well: a route without a rule (200 for everybody who is signed in), an unknown role (403), and the handover to a new leader while both are signed in (403 for the old leader, 200 for the new one)."
  - "The session holds only the id of the user on purpose. With the whole user in a session store that keeps text, as real stores do, the old leader still removed songs (200), and the new leader got a 403 until the next sign-in. This is also why the page says that signing in again usually does not help after a 403, and not that it never helps."
  - "The code of the page was run in Chromium 159 in front of that server: the way to the sign-in page and back with query and hash, the message after a 403, the request sent from the console, the same server without its two checks, a permission taken away while the page is open, an ended session, a wrong password that goes through send, and thirteen values for back (another site, two slashes, a slash with a backslash, a tab character, javascript:, data:, a broken address and no value at all among them). Without the check, the foreign site opened, and the script of a javascript: address could read the page. The address /.//evil.example passes the check and stays on the same site, but its pathname alone opened the foreign one. The React code was run there with React 19.3.1 and Strict Mode, with five answers to GET /me: nobody, a singer, the leader, a 500 and a lost connection."
  - "The loop: when the code of the page sends a 403 to the sign-in page, Chromium went on for 40 seconds without a stop, with 179 to 257 page loads in every ten seconds. Redirects made by a server ended after 20 with ERR_TOO_MANY_REDIRECTS. The page gives no numbers, because they depend on the machine."
  - "CORS: a script on another origin could not read the answer to a GET and could not send the DELETE. The GET still reached the server with the cookie, and curl got the answer. So CORS is in the list of things that do not replace the check."
  - "The example leaves out the WWW-Authenticate header that the standard asks for with each 401, and a comment in the code says so. What a browser does when that header says Basic is not on the page, because it is far from the question."
  - "www.rfc-editor.org, datatracker.ietf.org, owasp.org, cheatsheetseries.owasp.org, developer.mozilla.org, react.dev and the NIST sites could not be opened from the work machine, because its network settings do not allow them. The sources below were read only as excerpts in a web search. These statements rest on such excerpts and on general knowledge of the texts: the header that belongs to each 401, 404 in place of 403, other credentials after a 403, refusing by default, what CORS tells a browser, the rule in RFC 9068 that a client does not look into an access token, broken access control as number 1 in 2025, and what OAuth 2.0 and OpenID Connect are for. Read them in the full texts before raising the confidence to high."
  - "The pair 401 and 403 is also in http-status-codes. That page tells what each code means for the screen. This one has the code for both, the loop and the check of the back address."
  - "How a sign-in lasts is left to js-jwt-vs-session-cookies, a new page of the same day, and where tokens live to js-spa-oauth-token-storage. The page links both and repeats neither. Do not ship this page before js-jwt-vs-session-cookies."
  - "Internal links point to free pages only: http-status-codes, js-jwt-vs-session-cookies, js-spa-oauth-token-storage, js-secure-cors-handling and react-login-form. react-role-aware-routes is the best practice for the guard, but it is premium and not linked."
search_intent: "A frontend candidate wants to say in a few sentences how authentication and authorization differ, and what each of them means for the page: the sign-in, 401 and 403, hidden buttons and the check on the server."
reader_promise: "You can explain both words in half a minute, say what the page does after a 401 and after a 403, and show why only the server can protect a button, a row or an id in the address."
unique_angle: "One small choir page goes through all of it: the answers of a real server for two users and three routes, the function on the page that reacts to each, and what the browser does when a 403 is sent to the sign-in page."
what_this_adds_beyond_basics: "What a pair of definitions leaves out: a 403 that is sent to the sign-in page and never stops, a request that somebody types without the button, a role that is taken away while the page is open, a wrong password that goes through the same function, and the id of somebody else that gets a 200."
competitor_query: "authentication vs authorization"
competitor_review_file: "content-reviews/trivia/javascript/authentication-vs-authorization.json"
competitor_takeaways:
  - "Auth0 puts both words next to each other in one table, with the status code for each, and ends with a list of things to do on the server."
  - "GreatFrontEnd starts from a proven identity provider and a narrow session cookie, and says that a route guard on the client enforces nothing."
  - "freeCodeCamp explains both words with one story, a dinner party with a list of guests and a part for some of them only, and needs no code for it."
competitor_gaps:
  - "The excerpts of the Auth0 page do not say what the page in the browser does after a 401 or a 403, and mention neither hidden buttons nor the id of somebody else."
  - "The excerpts of the GreatFrontEnd answer have no rule for 401 and 403, and nothing on permissions that change while the page is open."
  - "The excerpts of the freeCodeCamp page stay with the story and show no request, no status code and no page."
sources:
  - "https://www.rfc-editor.org/rfc/rfc9110.html"
  - "https://www.rfc-editor.org/rfc/rfc9068.html"
  - "https://www.rfc-editor.org/rfc/rfc6749.html"
  - "https://openid.net/specs/openid-connect-core-1_0.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html"
  - "https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/"
  - "https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html"
  - "https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403"
  - "https://nextjs.org/docs/app/guides/data-security"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question comes as "What is the difference between authentication and authorization?", or as "401 or 403?". Then it moves to the frontend: what does the page do after each of the two, is a hidden button enough, and what happens when somebody changes an id in the address?

# Short Answer

**Authentication** checks who you are. **Authorization** checks what you may do.

A woman wants to take Leo home from kindergarten. The teacher knows her: she is Leo's aunt. That is authentication. Then the teacher looks at the list of people who may take Leo home. His aunt is not on it. That is authorization. She can say who she is as often as she likes. Leo stays.

In a web app, you sign in once. After that, the server asks both questions for every request: who is this, and may this person do this? If it has to know who is asking and does not, it answers `401`, and signing in helps. If it knows, but the answer is no, it says `403`, and signing in again usually changes nothing.

The page can hide a button. Only the server can say no.

# Deeper Explanation

## Authentication vs authorization, side by side

The two checks fail in different ways, and then the user needs a different next step:

*Both checks in the same web app.*

| Question | Authentication | Authorization |
|---|---|---|
| What does it ask? | Who is this? | May this person do this, with this thing? |
| What do you see of it? | The sign-in form, your name in the corner, `Sign out` | Which pages, buttons and rows are there for you |
| What does the server look at? | At the sign-in: a password, a passkey or a code. Later: the session cookie or the token | Your permissions, and who the thing belongs to |
| What does it answer when the check fails? | `401` | `403`, or `404` if you should not even know that the thing exists |
| What helps then? | Signing in | Somebody has to give you the permission |

Two names in HTTP are misleading: both say authorization, and both are about authentication. `401 Unauthorized` means that you are not signed in. And the `Authorization` header tells the server who is asking. The other codes are in [HTTP status codes](/javascript/trivia/http-status-codes). In code, you will also see the short forms authn and authz.

Nobody types a password for every click. After the sign-in, each request carries a session cookie or a token, and with it the server finds out who is asking. How that works and how it ends is in [JWT vs session cookies](/javascript/trivia/js-jwt-vs-session-cookies).

# Example

## Example: the web page of a choir

The singers of a choir record songs at home and send them to their leader. Their web page has two rules:

- A recording is only for the singer who made it and for the leader.
- Only the leader may remove a song from the next concert.

Hanna is a singer, and Owen is the leader. The server has three routes: `/me` says who is asking and what this person may do, and the other two remove a song and send a recording.

```javascript
// server.mjs, with Express 5
import express from 'express';
import cookieParser from 'cookie-parser';

// A role is a name for a group of permissions. An unknown role may do nothing.
const permissions = { singer: [], leader: ['songs:remove', 'recordings:read-all'] };
const permissionsOf = (user) => permissions[user.role] ?? [];
const may = (user, permission) => permissionsOf(user).includes(permission);

const users = new Map([
  [1, { id: 1, name: 'Hanna', role: 'singer' }],
  [2, { id: 2, name: 'Owen', role: 'leader' }],
]);
// Both are signed in already. A real session id is long and random.
// The session holds only the id of the user, so a new role counts at once.
const sessions = new Map([['hanna-session', 1], ['owen-session', 2]]);

const songs = new Map([['3', 'Nine Lanterns'], ['4', 'The Paper Boat']]);
// Recording 7 is Hanna's. Recording 8 is from Nils, another singer.
const recordings = new Map([['7', { singerId: 1 }], ['8', { singerId: 5 }]]);

const app = express();
app.use(cookieParser());

// Authentication: this middleware runs before every route. Who is asking?
app.use((req, res, next) => {
  req.user = users.get(sessions.get(req.cookies.session));
  if (req.user) next();
  else res.sendStatus(401); // the HTTP standard also asks for a WWW-Authenticate header
});

app.get('/me', (req, res) => {
  res.json({ name: req.user.name, permissions: permissionsOf(req.user) });
});

// Authorization by permission: may this person do this?
app.delete('/songs/:id', (req, res) => {
  if (!may(req.user, 'songs:remove')) return res.sendStatus(403);
  songs.delete(req.params.id);
  res.json([...songs.values()]);
});

// Authorization by owner: is it theirs, or may they hear every recording?
app.get('/recordings/:id', (req, res) => {
  const recording = recordings.get(req.params.id);
  if (!recording) return res.sendStatus(404);
  const isOwn = recording.singerId === req.user.id;
  if (!isOwn && !may(req.user, 'recordings:read-all')) return res.sendStatus(403);
  res.json(recording);
});

app.listen(4000);
```

Install the packages with `npm install express cookie-parser` and start `node server.mjs`. This request comes from Hanna: `curl -i -b session=hanna-session http://localhost:4000/recordings/8`. And this is what each request gets back:

*Four requests, sent three times each to the server above.*

| Request | Nobody signed in | Hanna, a singer | Owen, the leader |
|---|---|---|---|
| `GET /me` | `401` | `200` | `200` |
| `GET /recordings/7`, made by Hanna | `401` | `200` | `200` |
| `GET /recordings/8`, made by Nils | `401` | `403` | `200` |
| `DELETE /songs/3` | `401` | `403` | `200` |

- **Nobody signed in: that is authentication.** Every route answers `401`.
- **Hanna and Owen: that is authorization.** The server knows who is asking, and still the answers differ.
- **The two recordings use the same route.** To decide, the server has to load the recording and look at whose it is.

For a recording that does not exist, the answer is `404`. So a `403` tells Hanna that recording 8 exists. If even this is a secret, answer `404` for other people's recordings too.

## What the page does with a 401 and a 403

Every request of the page except `GET /me` goes through one function, so both reactions stand in one place. A click on `Remove`, for example, calls `send('/songs/3', { method: 'DELETE' })`. `message` and `removeButton` are two elements of the page. In the HTML, the button is `hidden`.

```javascript
// Every request of the page except GET /me goes through send().
// null means: already handled.
async function send(path, options) {
  message.textContent = ''; // an old message has to go
  const response = await fetch(path, options);
  if (response.status === 401) {
    // Nobody is signed in, or the session has ended: sign in, then come back here.
    const here = location.pathname + location.search + location.hash;
    location.assign(`/sign-in?back=${encodeURIComponent(here)}`);
    return null;
  }
  if (response.status === 403) {
    // Usually signed in, but not allowed: stay, say so, and load the permissions again.
    message.textContent = 'You may not do this. The choir leader can help you.';
    await showPermissions();
    return null;
  }
  if (!response.ok) throw new Error(`Status ${response.status}`);
  return response.json();
}

// The name and the permissions, or null if nobody is signed in.
async function loadMe() {
  const response = await fetch('/me');
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Status ${response.status}`);
  return response.json();
}

// Shows the button only to people who may use it. Without an answer, it is hidden.
async function showPermissions() {
  const me = await loadMe().catch(() => null);
  removeButton.hidden = !me?.permissions.includes('songs:remove');
}

showPermissions(); // when the page opens
```

- **After a `401`, sign in and come back.** The browser leaves the page, so first save what the user has typed, for example in `sessionStorage`. Or ask for the password in a dialog on the same page. If your app uses tokens that last only minutes, it first asks the server for a new one, and the user signs in only if that fails.
- **Check `back` before you go there.** Without a check, a link with `?back=https://evil.example` leads from your sign-in page to a foreign site (an open redirect). One with <code>?back=javascript:...</code> even runs a script in your page. Turn it into a URL with `const target = new URL(back ?? '/', location.origin)`, and go to `target` only if `target.origin` is `location.origin`. If not, or if `new URL` throws, go to the start page. Do not use `target.pathname` alone: for `/.//evil.example`, it is `//evil.example`, and that leads to a foreign site again.
- **After a `403`, stay.** Say what is not allowed and who can help. Give the message `role="status"`, so that a screen reader reads it out. Some people have two accounts: give them a link that signs out and opens the sign-in page.
- **Do not send people to the sign-in page after a `403`.** That page sees that Hanna is signed in and sends her straight back, to the same `403`. So the browser jumps between the two pages until she closes the tab. And if the sign-in page asks for the password again, Hanna types it, comes back and gets the same `403`.

To practice the sign-in part, build [a React login form](/react/coding/react-login-form).

## Hiding a button is not authorization

Hanna does not see the `Remove` button. That is good, because the page does not offer what will fail. But it stops nobody. She can open the console of the browser and send the request herself: `fetch('/songs/3', { method: 'DELETE' })`.

She gets a `403`, because the server checks. Take the `if` out of that route, and she gets a `200`. The song is gone, although she never saw a button for it.

The same is true for everything else that runs in the browser:

- **A route guard** in React, Angular or Vue is code that decides which page the browser shows. The hidden page is usually in JavaScript files that any visitor can download.
- **Hidden rows** have already arrived. If the server sends all recordings and the page shows only Hanna's, the others are in the network tab of the developer tools. So the server has to leave out what she may not see, single fields as well.
- **CORS** says which other sites may read an answer, not which people ([more about CORS](/javascript/trivia/js-secure-cors-handling)). And only browsers obey it. `curl` does not.
- **A function on the server** that your form calls, as in Next.js, can also be called without the form. So it needs a check of its own.

## Where the page gets the permissions from

From the server. `GET /me` answers with the name and the permissions, and the page uses only these.

- **Not from a role in the code.** A role is a name for a group of permissions. With `if (user.role === 'leader')` in twenty places, you have to find all twenty when a deputy may remove songs too. If the page asks for `songs:remove`, you change one line on the server. So people get roles, and the code asks for permissions.
- **Not from a token.** Whoever has a signed JWT can decode it and read the role in it. But that role is a copy from the moment when the token was made. If the token is in an `HttpOnly` cookie, the page cannot read it at all. And an access token is written for the server that gets it: the standard for JWT access tokens (RFC 9068) forbids the app to look inside. See [where a single-page app keeps its tokens](/javascript/trivia/js-spa-oauth-token-storage).
- **Not before the answer is there.** Until `/me` has answered, show that the page is loading. If "not known yet" counts as "signed out", everybody sees the sign-in page for a moment at each reload.

## Authentication and authorization in React

A guard around a page asks both questions, one after the other. The app loads `me` once, with `loadMe` from above:

```jsx
function App() {
  const [me, setMe] = useState(); // undefined: GET /me has not answered yet
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadMe().then(setMe, () => setFailed(true));
  }, []);

  if (failed) return <p>This did not work. Please try again later.</p>;
  return <Guard me={me} permission="songs:remove"><EditConcert /></Guard>;
}

function Guard({ me, permission, children }) {
  if (me === undefined) return <p>Loading</p>; // decide nothing yet
  if (me === null) return <SignIn />; // authentication: the answer was 401
  if (!me.permissions.includes(permission)) {
    return <p>You may not open this page.</p>; // authorization
  }
  return children;
}
```

If `SignIn` is a form of your own, it appears in the place of the page. The address stays the same, and you need no `back`. After the sign-in, load `me` again, and the page appears.

## When permissions change while the page is open

Owen hands the choir over to a new leader. His page is still open, and the `Remove` button is still there. The server looks up his role for every request, so his next click gets a `403`. The page shows the message, asks `/me` again, and the button goes.

That is why every action needs an answer for a `403`, also behind a button that was there for a good reason. It also helps to ask `/me` again when the user comes back to the tab (the event is `visibilitychange`).

Often the role is copied into a token or into the session at the sign-in. Then the old role counts until the copy is renewed or ends. This also hits people who have just got a role: they may get a `403` until they sign in again. So look the role up for every request, as our server does, or let the copy live only for a short time.

## Somebody else's id in the address

Hanna's own recording is at `/recordings/7`. She changes the 7 into an 8. A server that asks only whether she is signed in sends her the recording of Nils, with a `200`. Nobody sees an error, and a test with one user finds nothing.

The server has to check this in the route that loads the recording: whose is it, and who is asking? The page cannot do it. It only passes the number on, and Hanna can change the page. A long random id is harder to guess, but ids end up in links, logs and screenshots, so it does not replace the check.

This hole is called insecure direct object reference (IDOR), and for APIs also broken object level authorization. It belongs to broken access control, number 1 in the OWASP Top 10 of 2025, a well-known list of risks for web apps.

# Common Pitfall

- **Believing the request.** A `singerId` in the address or in the body is only what somebody has sent. Who is asking comes from the session.
- **The sign-in form behind `send`.** Many servers answer a wrong password with a `401` too. If that request goes through `send`, the sign-in page loads again, and nobody reads what was wrong. Use a plain `fetch` there.
- **One forgotten route.** `GET` has a check, and `DELETE` has none. On the server above, such a route is open to everybody who is signed in. In a real app, let the server refuse every route that has no rule yet (deny by default).

# Follow-Up

**"Which one comes first?"** Usually authentication, because most rules depend on who is asking. But a rule can also be "everyone may see the songs of the next concert" or "whoever has this link may open the file". Then nobody has to sign in.

**"Is OAuth authentication or authorization?"** Authorization. With OAuth 2.0, a user lets an app use another service in their name, with limits, for example to read a calendar. OpenID Connect adds the sign-in: its ID token says who the user is.

**"Does a `403` always mean that a permission is missing?"** No. A firewall can answer `403` too, and so can a check against requests that another site sends in the user's name (CSRF). So the server should write the reason into the body, and the page should read it before it says "You may not do this". Our small server has only one reason, so it leaves this out.

**"What is RBAC?"** Role-based access control: people get roles, and each role brings its permissions. That answers "may a leader remove songs?", but not "is this recording Hanna's?". For the second question, the rule has to look at the recording. This is called attribute-based access control (ABAC).

**"How do you test authorization?"** With a table like the one above: every route without a session, with each role, and with somebody else's id. In code, that is one test that runs over a list of requests, sessions and expected answers. The cells with a `401` or a `403` matter most. If such a check is missing, no user complains.

# Takeaway

Authentication: who is asking? If the server does not know, it says `401`, and signing in helps. Authorization: may this person do this? If not, it says `403`, and signing in again usually does not help. The page decides what to show. The server decides what happens.

# Incident Card

**Sign In, Come Back, Sign In.** A choir sends all its singers a link to the page where the next concert is edited. The leader can open it. For everybody else, the address bar jumps between /sign-in and /concert/edit until they close the tab. All of them are signed in. The log of the server shows the same two answers again and again: 403 for the concert and 200 for GET /me. What is the right fix?

- The mistake is in the page: it opens the sign-in page after a 403 too. It should do that only after a 401. After a 403, it should stay and say that only the leader may edit the concert. (correct)
- The mistake is an old session. After a 403, the page should end the session first, so that the sign-in page asks for the password and does not send people straight back.
- The mistake is the code from the server. It should send a 401 in place of the 403, so that the page knows that these people have to sign in before they may edit the concert.

Not quite. The 200 for GET /me says that the server knows these people. What they lack is the permission, and a sign-in does not give it to them: if they type the password again, or if the server answers 401, they are refused again. Reread What the page does with a 401 and a 403.
