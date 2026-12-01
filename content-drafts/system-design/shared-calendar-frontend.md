---
title: "Design a Shared Calendar App with Week and Month Views"
slug: "shared-calendar-frontend"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on calendar, scheduling and GraphQL-backed apps"
intent: "Teach a concrete shared calendar answer: week and month views fetched as whole weeks, a normalised GraphQL cache that survives paging and edits, recurring events expanded in their own zone, all-day events as plain dates, versioned edits between teammates and recovery after a dropped subscription."
target_words: 1300
primary_keyword: "shared calendar frontend system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the frontend of a calendar app a team shares. People switch between week and month views, page through dates and create repeating events. Teammates in different time zones edit the same calendar at once. The API is GraphQL. Walk through how each view queries its dates, how the cache stays correct through paging and edits, and how repeats and time zones render."
constraints:
  - "Single occurrences of a repeating event can change."
  - "Two teammates can edit one event at once."
  - "A week seen once reappears without a request."
expected_decisions:
  - "Fetch whole weeks in the viewer's zone: the week view asks for one, and the month view asks for its five or six in one request with an alias per week."
  - "Normalise occurrences by type and id, and when an edit moves one to another week, take its reference out of one cached week list and add it to the other."
  - "Let the server expand repeating series in the series' zone, keep all-day events as plain dates, and send each edit with the version it was based on."
prerequisites:
  - "GraphQL fragments"
  - "Normalised caches"
  - "IANA time zones"
core_skills:
  - "Range-based GraphQL queries"
  - "Normalised cache updates"
  - "Recurrence and time zones"
  - "Concurrent edits"
guided_mock: false
evaluation_must_cover:
  - "Week-aligned windows let month and week views share cached results."
  - "Each occurrence has one id, so one edit updates every view."
evaluation_strong_signals:
  - "Series expand on the server in the event's own zone."
  - "A conflict shows the teammate's change instead of overwriting it."
evaluation_expert_stretch: "Evicting only the cached weeks a series edit touches."
evaluation_red_flag: "Storing all-day events as midnight UTC instants."
notes_for_conversion:
  - "Practice version of the calendar design round in Uber frontend loops: two 2025 LeetCode accounts asked for a calendar app like Google Calendar, and in one of them the interviewer pressed on GraphQL queries for paged week and month views and on caching. A 2022 Medium account asked for a collaborative calendar to requirements the interviewer set, which is where the shared edits come from. The design and wording are ours."
  - "Keep the company and the named calendar product out of the case body; they appear only in meta.json sources and evidence."
  - "Keep the GraphQL server and the event service behind contracts; the browser owns week windows, the normalised cache, optimistic edits and the scope question."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a shared calendar app with week and month views, recurring events and concurrent edits over GraphQL."
reader_promise: "The reader can explain week-aligned range queries, a normalised GraphQL cache that survives paging and edits, recurring events expanded in their own zone, all-day dates, versioned edits and recovery after a dropped subscription."
unique_angle: "Follow a viewer in Istanbul through a New York team's calendar: a standup that moves an hour when US clocks change, a month view built from cached weeks, and a drag that collides with a teammate's."
what_this_adds_beyond_basics: "Answers the two follow-ups that sink calendar rounds: how a paged view should query a bounded stretch of time, and how a normalised cache keeps a month and a week consistent while events move between weeks, repeat in another zone and change under a teammate's hand."
competitor_query: "calendar app frontend system design"
competitor_takeaways:
  - "Public calendar design answers agree on week and month views, an event model with start and end times, and recurrence rules from iCalendar."
  - "GraphQL caching guides explain normalisation by type and id, but for lists rather than for time windows that overlap between views."
competitor_gaps:
  - "Few answers say why a month view should not page with cursors, or how its fetched weeks can serve the week view without a second request."
  - "Time zone advice usually stops at storing UTC, which breaks all-day events and recurring meetings across a daylight saving change."
sources:
  - "https://leetcode.com/discuss/post/6820731/"
  - "https://leetcode.com/discuss/post/7322609/"
  - "https://medium.com/@iamjaasi/uber-sde-2-frontend-interview-experience-40c1a7437cc0"
  - "https://graphql.org/learn/pagination/"
  - "https://www.apollographql.com/docs/react/caching/overview"
  - "https://www.rfc-editor.org/rfc/rfc5545"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat"
  - "https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html"
last_fact_checked_at: "2026-12-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This shared calendar frontend system design exercise follows one viewer through a week of a team's calendar. The rounds it practises asked for a calendar application in one line, and in one of them the interviewer kept returning to two things: how GraphQL queries should fetch paged week and month views, and how caching works once those views overlap. A second account asked for a collaborative calendar to requirements the interviewer set. Everything past those lines, from the window shape to the conflict story, is ours to decide and defend.

Candidate prompt: Design the frontend of a calendar app a team shares. People switch between week and month views, page through dates and create repeating events. Teammates in different time zones edit the same calendar at once. The API is GraphQL. Walk through how each view queries its dates, how the cache stays correct through paging and edits, and how repeats and time zones render.

The browser-facing scope covers the route state, the week windows, the normalised cache and its write rules, the week and month grids, optimistic edits with versions, the recurrence scope question, the subscription and its recovery, and accessibility. Invitations, reminders, free and busy search and room booking stay out, and the GraphQL server with everything behind its schema is a black box that stores events, expands series and settles competing edits.

# Clarifying Questions

- **Which views, and how far do people page?** Week and month, with today one key away. People page a week or a month at a time and often go back to a week they have just seen.
- **Who expands repeating events?** The server, in the series' own zone. The client never expands a rule; it receives occurrences for the window it asked for.
- **Can one occurrence of a series differ from the rest?** Yes. A single occurrence can move or be cancelled, and a change can also cover this and later occurrences or the whole series.
- **Can two people edit the same event?** Yes, and nothing stops them from dragging it at the same moment. The first saved edit wins, and the second person sees it.
- **Do events need to work offline?** Reading cached weeks offline is useful. Editing offline is not offered, because a queued edit would rest on versions that teammates have changed since.

# Architecture

A calendar view is a bounded stretch of time, not an endless list, so the occurrences query takes a start and an end. Every request covers whole weeks in the viewer's zone. The week view needs one; the month grid shows five or six and asks for the missing ones in one document with an alias per week, and the neighbouring weeks load while the browser is idle.

The cache is normalised. Each occurrence is stored once under its type and id, and each fetched week is a list of references stored under the query's arguments. An alias only names the response, and both views select the same fragment, so a week the month view fetched serves the week view without a request. A recurring occurrence's id combines the series and its original start, so it survives edits and an override of one occurrence rewrites one record.

Edits are optimistic. A drag writes the new span into the cache at once and sends the mutation with the version it started from and a mutation id. The server answers saved, conflict with the current record, series-changed with a date, or gone. Every answer, and every change pushed over the subscription, goes through the same writer. When an occurrence's start crosses a week boundary, the writer takes its reference out of the old week's list and adds it to the new week's list if that week is cached; it knows each list's bounds from the query arguments.

Time stays in the right zone. A timed event is an instant plus the zone it was planned in; an all-day event is a plain date. A weekly 09:30 New York standup is 17:30 for a viewer in Istanbul until the US changes its clocks on 8 March 2026, and 16:30 after it, while New York sees 09:30 throughout. Week bounds come from zoned date arithmetic, because a week with a clock change lasts 167 or 169 hours.

# Tradeoffs

**Time windows versus cursor pages.** [Cursor connections](https://graphql.org/learn/pagination/) suit endless feeds. A month is a closed set that has to be complete, and cursors differ from request to request, so a cache could never match the week view to the month view's results.

**Week-sized windows versus one window per view.** Asking for the exact month range would be one field, but its arguments would never match a week view's. Week-sized windows cost an alias per week and give every view the same cache keys.

**One shared fragment versus a slim month fragment.** A slimmer chip fragment saves a few bytes per event, but the week view would then find partial records and fetch again. One fragment for both grids, with attendees and notes loaded when an event opens, keeps every cached week useful.

**Server expansion versus client expansion.** Expanding [recurrence rules](https://www.rfc-editor.org/rfc/rfc5545) in the browser needs the rule engine and the time zone database to agree exactly with the server's. Letting the server expand keeps one answer for every viewer, at the price of a refetch after a series edit.

**Evicting weeks versus patching lists after a series edit.** A series edit can add, remove and renumber many occurrences. Evicting the cached weeks from the edit's date and refetching the visible ones is simpler and always correct; patching each list by hand is where caches drift.

# Failure Modes

**A teammate saved first.** The mutation returns a conflict with the current record. The optimistic record is replaced, a notice names who changed it, and focus stays on the event so the person can decide again.

**The subscription drops.** A GraphQL subscription over a WebSocket does not replay what it missed. On reconnect, every cached week is marked stale; visible weeks refetch at once and the rest when shown, so a missed change costs a request and never a wrong grid.

**A series changes from a date on.** Cached weeks from that date are evicted and the visible ones refetched; occurrences of the old series leave with their lists, and unreferenced records are collected when the browser is idle.

**The viewer changes their display zone.** Week keys change, so windows load again; records stay valid because they hold instants and dates, not wall-clock times.

**An all-day event in another zone.** It stays a date, so viewers in Los Angeles and Istanbul both see 12 March, where a midnight UTC instant would put it on 11 March in Los Angeles.

**A keyboard or screen-reader user moves an event.** Every drag has a path without dragging, the event dialog with typed date and time fields, as [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) asks. Events are buttons named with title, day, time in the viewer's zone and calendar, and a polite live region announces the new range after paging and each conflict once.

# Metrics

Track the share of paging that needs no request, the time from a paging key to a painted grid, conflicts per hundred edits, refetches after reconnects and the number of cached weeks per session. A low share of cached paging means windows do not line up between views; many conflicts mean a calendar needs clearer ownership. Time formatting should be spot-checked with [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat) in several zones during tests, not only in the developer's own.

# Rollout

Ship read-only week and month views first, with week windows, the shared fragment and a test that switches from a week to its month and back with one request. Add moving and editing single events with versions next, behind a flag for one team, and watch the conflict rate. Add series edits and the scope question after that, with the eviction rule and a test across the March clock change. Keep keyboard and screen-reader passes, and a test with an all-day event viewed from two zones, in every step.
