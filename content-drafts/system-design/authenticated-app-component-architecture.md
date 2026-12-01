---
title: "Design the Component Architecture of an Authenticated Web App"
slug: "authenticated-app-component-architecture"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds that probe application structure and authentication"
intent: "Teach a concrete answer to walking through an app's component architecture with authentication: one session provider above the router, guards that shape the screen while the API enforces access, a refresh token in an HttpOnly cookie and an access token in memory, one shared refresh across requests and tabs, and an expired session that keeps the user's work."
target_words: 1300
primary_keyword: "authenticated app component architecture"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the component architecture of a project tracker web app. People sign in, browse projects, edit tasks and write long comments, and some pages are for project admins only. Walk through the component tree, where the session lives and how routes are guarded. Then cover where tokens are stored and refreshed, a session that expires while someone saves a comment, and signing out with several tabs open."
constraints:
  - "The API checks every request on its own."
  - "Page scripts never read a refresh token."
  - "People keep several tabs open for hours."
expected_decisions:
  - "Put one session provider above the router that holds status, user and permissions but no token, with layout routes as guards and a permission gate for actions."
  - "Keep the refresh token in an HttpOnly cookie and the access token in the API client's memory, and share one refresh between concurrent 401s and, through a lock, between tabs."
  - "Treat an expired session as an interruption that keeps the page and replays the paused request after sign-in, and a sign-out as a broadcast that clears every tab."
prerequisites:
  - "Cookies and SameSite"
  - "Client-side routing"
  - "HTTP 401 and 403"
core_skills:
  - "Component boundaries for auth state"
  - "Token storage and refresh"
  - "Recovering from expiry mid-action"
  - "Cross-tab session coordination"
guided_mock: false
evaluation_must_cover:
  - "The session lives once, above the router, without tokens."
  - "Guards shape the screen; the API enforces access."
evaluation_strong_signals:
  - "Concurrent 401s share one refresh, and tabs take turns."
  - "Expiry keeps the user's work and replays it after sign-in."
evaluation_expert_stretch: "A refresh that returns another user reloads the tab."
evaluation_red_flag: "Tokens in localStorage, read by components."
notes_for_conversion:
  - "Practice version of a loop round in an October 2021 front end engineer account on LeetCode that walked through the component architecture of an application, with questions on authentication. The account gives no product, so the project tracker, its pages and every design choice are ours."
  - "Keep the identity service and the project API behind contracts; the server decides access and issues tokens, and the frontend owns where session state lives, the guards, token handling in the browser, re-authentication and cross-tab coordination."
  - "Stay clear of the neighbours: component-design-system-architecture covers a shared component library, tokens in the design sense and theming, and cross-device-preferences-sync covers syncing settings with revisions. This case is about application structure and the session."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer on the component architecture of a web app with sign-in, guarded routes and token refresh."
reader_promise: "The reader can explain where the session lives in the component tree, why route guards shape the screen while the API enforces access, how tokens are stored and refreshed once across requests and tabs, and how an expired session differs from a sign-out."
unique_angle: "Follow one long comment through an expired session, a failed refresh, a sign-in and a replay, then two tabs that refresh at once and a sign-out that reaches both."
what_this_adds_beyond_basics: "Goes past drawing a component tree with a login page to the questions a senior round asks next: where the session lives so no component touches a token, why a guard is not a security boundary, what happens to three requests that hit a 401 at once, why two tabs refreshing together can sign a user out everywhere, and how to keep a long comment alive through re-authentication."
competitor_query: "frontend authentication architecture system design"
competitor_takeaways:
  - "Public answers agree on an auth context or service at the root, protected routes and an HTTP interceptor that attaches the token."
  - "Most answers compare localStorage with cookies for token storage and mention XSS and CSRF."
competitor_gaps:
  - "Few answers say what happens to the user's unsaved work when the session expires mid-action, or how the failed request is replayed safely."
  - "Concurrent refreshes, within one tab and across tabs with rotating refresh tokens, are rarely covered, although they cause real sign-outs."
sources:
  - "https://leetcode.com/discuss/post/1503301/"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API"
  - "https://datatracker.ietf.org/doc/html/rfc9700"
  - "https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html"
last_fact_checked_at: "2026-12-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This authenticated app component architecture exercise starts from a one-line report: a loop round that walked through the component architecture of an application, with questions on authentication. The account names no product, so the case picks one with long-lived pages and real stakes for a lost session: a project tracker where people write long comments on tasks and some pages belong to project admins.

Candidate prompt: Design the component architecture of a project tracker web app. People sign in, browse projects, edit tasks and write long comments, and some pages are for project admins only. Walk through the component tree, where the session lives and how routes are guarded. Then cover where tokens are stored and refreshed, a session that expires while someone saves a comment, and signing out with several tabs open.

The browser-facing scope is the component tree, session state, route guards, permission checks inside pages, token handling, re-authentication, the idle warning and coordination between tabs. The identity service, the project API and how they issue and check tokens stay behind contracts; password reset and single sign-on setup are out of scope.

# Clarifying Questions

- **Who enforces access?** The project API, on every request. The frontend shows or hides things for a clear screen, but a hidden button is not a permission check.
- **What kind of session?** A short-lived access token for API calls and a longer refresh token that rotates on each use, with an idle limit and an absolute limit set by the server.
- **How long do people stay?** Hours, often with several tabs open, and a laptop that sleeps over lunch.
- **What is the worst outcome?** Losing a long comment because the session ended while it was being written, or a write going out as the wrong user after someone switched accounts in another tab.
- **Is there a single sign-on redirect?** Not for this case. Sign-in posts to the app's own auth endpoints, so re-authentication can happen in a dialog without leaving the page.

# Architecture

AppRoot renders SessionProvider above the router. SessionProvider holds the status (unknown, authenticated, refreshing, expired or signed out), the user, their permissions and when the session ends, and nothing else; there is no token in it. Pages read it through useSession. The router renders a PublicLayout for the landing page and sign-in, and a ProtectedLayout that acts as the guard: while the status is unknown it renders a skeleton, so a signed-in user never sees a flash of the sign-in page and a signed-out visitor never sees protected data; when signed out it redirects to sign-in with a same-origin returnTo. Inside pages, a PermissionGate hides admin actions the user lacks.

ApiClient sits beside the tree and is the only code that sends requests. It holds the access token in a closure. The refresh token is an HttpOnly, Secure, SameSite cookie scoped to the refresh path, so no script reads it and only the refresh request carries it. On a 401, ApiClient parks the request and starts a refresh; every other request that gets a 401 meanwhile waits on the same promise, and a Web Lock named for the session makes refreshes from different tabs take turns.

ReauthDialog is mounted once at the root. When a refresh answers expired, SessionProvider sets the status and the dialog opens over the current page, which stays mounted with all its state, including the comment being written. A sign-in as the same user lets ApiClient replay the paused requests; a different user reloads the tab. AuthChannel, a BroadcastChannel, tells other tabs about sign-in, sign-out and an extended session.

# Tradeoffs

**HttpOnly cookie plus memory versus localStorage.** localStorage keeps every tab signed in and survives reloads, but any injected script can read the refresh token and use it elsewhere. The cookie keeps reloads signed in too, and an injected script can no longer carry the session away.

**A guard as presentation versus a guard as security.** Treating guards as security tempts the team to skip server checks. Treating them as presentation keeps the screen tidy and leaves access to the API, which answers 403 when a permission is missing.

**One shared refresh versus a refresh per failed request.** Separate refreshes multiply load and, with rotating refresh tokens, can revoke the session. One promise per tab and one lock per browser cost a few lines.

**A re-authentication dialog versus a redirect to sign-in.** A redirect unmounts the page and loses the comment unless it was saved somewhere first. A dialog keeps the page and its state, and the paused request replays after sign-in.

**Replaying paused requests versus asking the user to redo them.** Replaying is safe because a 401 means the server did not act, and each request carries a request id. Asking the user to press Save again works but is easy to miss.

# Failure Modes

**Three requests hit a 401 together.** One refresh runs and all three replay.

**The refresh token expired.** The status becomes expired, the dialog opens and the page keeps its state until the user signs in.

**Two tabs refresh at the same moment.** Without the lock, rotation sees the old refresh token twice, treats it as theft as RFC 9700 describes, and revokes the session. With the lock, the second tab waits and refreshes with the rotated cookie.

**The network drops during a refresh.** The request fails without a status, so the app shows offline and retries; a network error never signs anyone out.

**Another user signs in in a second tab.** The cookie now belongs to that user. The first tab's next refresh returns a different user id, and it reloads before sending anything, so no write goes out as the wrong person.

**A permission is removed.** The API answers 403, the app explains it, hides the action and refreshes permissions.

**The idle limit approaches.** An alert dialog warns in time and one key press extends the session, which WCAG 2.2 asks of time limits; extending in one tab tells the others.

# Metrics

Track refreshes per session, refresh failures by reason, how often ReauthDialog opens and how often it ends in a replay, sessions revoked for token reuse, network failures during refresh, and tabs reloaded because the user changed. Reuse revocations should be near zero once the lock is in place; a rise after a release usually means a code path refreshes outside it.

# Rollout

Ship SessionProvider, the layouts and ApiClient with the in-memory access token first, behind the existing sign-in. Move the refresh token into the HttpOnly cookie next, with the single shared refresh and a test that fires five requests with an expired token. Add ReauthDialog and request replay, then the Web Lock and AuthChannel, and finally the idle warning. Keep keyboard and screen-reader passes over both dialogs in every step, and watch reuse revocations as each change reaches more users.
