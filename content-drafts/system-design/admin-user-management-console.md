---
title: "Design an Admin Console for Managing 20,000 Users"
slug: "admin-user-management-console"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for a system design round on internal tools, roles and large lists of users"
intent: "Teach a concrete admin console design: roles as permission names that the server checks, a searchable list whose view lives in the URL, a late search reply, a taken email, masked personal data, a history of changes and growth to 200,000 users."
target_words: 1300
primary_keyword: "admin console system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the frontend of an admin console. Support staff look up one person among 20,000 users, add new users and suspend accounts, and each role sees and does different things. Walk through the roles, the searchable list and the form that adds a user. Then cover an email that is already taken, a slow search that replies late, and personal data on the screen. Close with what changes at 200,000 users."
constraints:
  - "The server checks every action."
  - "The browser never holds all users."
  - "Personal data is masked by default."
expected_decisions:
  - "Send the signed-in person's permissions with the session, hide what they cannot do, and have the server check the same permission on each request."
  - "Keep search, filters, sort and page in the URL, let the server reply with one page of rows and a total, and show a reply only if it still fits the URL."
  - "Save a new user with a request id, turn a taken email into a link to the existing user, and record who changed what."
prerequisites:
  - "Query strings"
  - "HTTP 403 and 409"
  - "Request cancellation"
core_skills:
  - "Role-based screens"
  - "Server-side search and paging"
  - "Errors that come from the server"
  - "Privacy and audit records"
guided_mock: false
evaluation_must_cover:
  - "The server searches, sorts and pages; the URL keeps the view."
  - "Hidden buttons are tidy; the server refuses."
evaluation_strong_signals:
  - "A late reply never replaces a newer search."
  - "A taken email leads to the existing user."
evaluation_expert_stretch: "A cursor replaces page numbers before 200,000 users."
evaluation_red_flag: "Loading all users once and filtering in the browser."
notes_for_conversion:
  - "The task, the people, the numbers and the wording are ours."
  - "Keep the status codes, the request id and the names of the contract fields out of every public text; the locked page names the topics only."
  - "Keep the user service behind its contract; the browser owns the URL, the query cache, the form, the masked view and the messages."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design interview on an admin console with roles and a large, searchable list of users."
reader_promise: "The reader can settle roles and permissions first, leave the long list on the server, keep the view in the URL, treat a taken email as a normal reply, and say what changes at ten times the users."
unique_angle: "Follow one search with a late reply, one email that is shown and recorded, and one new user who turns out to be a suspended one, then grow the same console from 20,000 to 200,000 users."
what_this_adds_beyond_basics: "Goes past a table with a search field: a view that survives a reload and can be shared, a rule that keeps a late reply away from the list, a taken email that leads to an existing account, two people who change one user, and personal data that is shown only on request and on record."
competitor_query: "admin console frontend system design"
competitor_takeaways:
  - "Table exercises in one component agree on filtering, sorting and paging an array that the browser already holds, as our own React exercises do."
  - "Security checklists explain authorization and logging on the server one by one."
competitor_gaps:
  - "A table in one component leaves out roles, late replies, a taken email and data that a colleague has just changed."
  - "The checklists do not say what the screen shows after a refusal, or how it treats an email that is masked."
sources:
  - "https://www.postgresql.org/docs/current/queries-limit.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html"
  - "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html"
  - "https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/"
  - "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"
  - "https://www.rfc-editor.org/rfc/rfc9110"
last_fact_checked_at: "2026-12-25"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This admin console system design exercise follows Dana, a support agent, and Tom, a lead, through one shift. The screen looks simple: a search field, a table of users and a form. The work lies in the size and in the trust. 20,000 people are too many to send to a browser, each role may do different things, and every row is about a real person.

Candidate prompt: Design the frontend of an admin console. Support staff look up one person among 20,000 users, add new users and suspend accounts, and each role sees and does different things. Walk through the roles, the searchable list and the form that adds a user. Then cover an email that is already taken, a slow search that replies late, and personal data on the screen. Close with what changes at 200,000 users.

The browser-facing scope covers roles as permission names, the list with its search, filters, sort and pages, the form that adds a user, the status of an account, personal data on the screen, the history of changes, failures and growth. Billing, password resets and the sign-in itself stay out. The user service is a black box behind its contract.

# Clarifying Questions

- **Who uses the console, and what may each role do?** Three staff roles. Agents look people up, leads also add and suspend users, and administrators change roles. Most of the 20,000 are customers; staff accounts sit in the same list.
- **Who decides whether an action is allowed?** The server, on each request. The screen hides what a person cannot do. That keeps it tidy and protects nothing.
- **How much personal data may be on the screen?** A masked email in the list. The full email is shown on request, and the request leaves a record.
- **How old may the list be?** A moment. An account that was suspended a minute ago must not look active, which rules out a copy of all users in the browser.
- **Do staff share views?** Yes. A lead sends a colleague a link to a filtered list, so the view needs an address.
- **How much growth is planned?** Ten times the users. The first version may be simple if it says what changes then.

# Architecture

The URL holds the view: the search text, the filters, the sort and the page. The search field holds only the text that is still being typed. After a short pause the text goes into the URL, and the URL starts the request. A reload keeps the view, the back button returns to it, and a colleague can open the link.

A query cache holds one entry per query. Each reply is filed under its own query, and the list reads only the entry that matches the URL. A new search also cancels the request before it, but that only saves work. The safety comes from the filing, because a cancel can come too late.

The server searches, sorts and pages. A reply holds 50 rows and a total. A row carries what the table shows, so its email is masked. It also carries a version, and each write sends that version back.

Permissions arrive with the session as names such as user.suspend. Routes and buttons read that list, and the server checks the same name again on each request.

The form for a new user checks the shape of a name and an email; the server checks the truth. A save carries a request id, so a retry after a timeout adds one user, not two. If the email belongs to someone, the form keeps each value and links to that person, because the next step is often to reactivate an account.

The example runs through all of it. Dana types maria and sees 14 users, while the slower reply for mar is filed under mar and changes nothing. She opens user u_2041, whose email reads m...@example.com, and asks for the full one, which adds a line to the history. Tom fills in the form for a new customer and learns that the email belongs to u_877, a suspended user. He opens that account and reactivates it: version 6 becomes version 7, and the history keeps the status from before.

# Tradeoffs

**One page from the server versus all users in the browser.** With all users in memory, a search never leaves the page. At about 250 bytes a user, though, 20,000 users are 5 MB before the first row, each laptop holds personal data of all customers, and the copy goes stale. One page costs a request per search, which an agent on the phone hardly notices.

**A view in the URL versus a view in the component.** State in the component is less code. It is lost on a reload, and nobody can send it to a colleague. The URL has one limit: it ends up in logs and in the browser history, so an email typed in full travels in a request body instead.

**A masked email versus a full one.** The full email would save a click. It would also show thousands of addresses to people who need one. The extra request is the price for a record of who saw what.

**Page numbers versus a cursor.** Page numbers let staff jump, and they are fine at 20,000 users. With LIMIT and OFFSET, the [PostgreSQL documentation](https://www.postgresql.org/docs/current/queries-limit.html) notes that the skipped rows still have to be computed, so late pages cost more. A cursor has a flat cost and gives up the jump, so good filters have to replace it.

**Refusing an old version versus the last save wins.** The last save is simpler, but one lead's change disappears without a word. A version in the request lets the server refuse, and the screen shows both values and asks.

# Failure Modes

**A search replies late.** Its reply is filed under its own query. The list does not move, because the URL names a different one.

**Save is pressed twice, or the reply is lost.** The server knows the request id and returns the first result.

**The email is taken.** This is a normal reply, not an error page. The form keeps each value and offers a link to the existing user.

**Two leads change one user.** The second request names an older version and is refused. The screen shows both values, and the second lead chooses.

**A role is taken away during a shift.** The next request comes back with the missing permission. The console says so, hides the action and loads the permissions again. The [OWASP cheat sheet on authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) asks for this check on each request.

**The session ends while a form is half full.** The console asks for sign-in in a dialog, so the form survives.

**The user service is down.** The last rows stay on the screen with their time, and a button tries again.

**A screen reader user searches.** Focus stays in the field, and a [status message](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) says how many users were found. The list is a real table, and the [sortable table example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) shows the header with a button and aria-sort.

# Metrics

Track the time from the last key press to the first row, searches that find nothing, refused requests by reason, and how many full emails are opened per person and day. More refusals for a missing permission after a release usually mean that the screen shows a button the role does not have. More refusals for an old version mean that two people work on the same accounts.

# Rollout

Ship the list first, with one role that only reads. It proves the permissions, the URL and the search without any risk for an account. Add the masked email and the record of each request for the full one before the first write. Then add the form for new users, and suspending last, because it does the most harm when it goes wrong.

At ten times the users, change one thing at a time: a cursor for the late pages, a total that stops counting at 1,000, a search index that runs a moment behind the database, and a job for work on many users. Keep three tests in every step: a late reply never changes the list, the server refuses an agent who calls the suspend endpoint without the screen, and one save sent twice adds one user.
