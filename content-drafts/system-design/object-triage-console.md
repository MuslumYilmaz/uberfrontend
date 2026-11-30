---
title: "Design a Live Triage Console for Thousands of Unidentified Objects"
slug: "object-triage-console"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on real-time, data-heavy interfaces"
intent: "Teach a concrete triage console answer: a snapshot plus a resumable stream into one store, a queue that keeps focus still while objects arrive, keyboard flags that carry a version and a request id, conflicts between operators, and an outbox for flags made offline."
target_words: 1300
primary_keyword: "object triage console frontend system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the frontend of a console that receives thousands of unidentified objects from an API as a sensor network reports them. An operator works through the objects and flags each one as known or unknown. Several operators work at once, and new objects keep arriving. Walk through how objects reach the screen, how flagging stays fast, and what happens when two operators flag one object or the connection drops."
constraints:
  - "Objects arrive faster than one operator can review them."
  - "Every object has one flag, and the server keeps it."
  - "Triage works from the keyboard alone."
expected_decisions:
  - "Load a snapshot with the sequence number it reflects, then apply the stream from that number to one store keyed by object id, in batches once per frame."
  - "Keep a stable queue: the focused object stays on its row, new objects join below with a count, and the list renders only the rows in view."
  - "Flag at once with the object's version and a request id; on a conflict, show the other operator's flag and keep the operator's place."
prerequisites:
  - "Server-sent events"
  - "List virtualization"
  - "Optimistic updates"
core_skills:
  - "Live data with a resumable stream"
  - "Virtualized lists with stable focus"
  - "Versioned writes and conflicts"
  - "Keyboard-first accessible triage"
guided_mock: false
evaluation_must_cover:
  - "Arriving objects never move the focused row."
  - "Each flag carries the object version; a conflict shows the other flag."
evaluation_strong_signals:
  - "The stream resumes from the last sequence number."
  - "Flags made while offline wait in an outbox."
evaluation_expert_stretch: "Position updates kept out of the list render path."
evaluation_red_flag: "Locking an object while an operator views it."
notes_for_conversion:
  - "Practice version of the onsite system design prompt in a May 2025 senior front end engineer account on FrontendLead: a frontend that receives thousands of unidentified objects from an API and flags each one as known or unknown. The scale follows an open Anduril frontend posting that asks for real-time, map-based interfaces over large data streams. The design and wording are ours."
  - "Keep the object service, the event stream and the flag API behind contracts; the server owns every flag and the browser owns focus, order, pending flags and the outbox."
  - "Keep the domain neutral: objects reported by sensors, and an operator who marks each one known or unknown."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a console where operators flag thousands of live objects as known or unknown."
reader_promise: "The reader can explain a snapshot plus a resumable stream, one store keyed by object id, a stable virtualized queue, keyboard flags with versions and request ids, conflict handling and an offline outbox."
unique_angle: "Follow one operator through three flags, a conflict with a second operator and a dropped connection, with the server owning every flag and the browser owning focus, order and pending writes."
what_this_adds_beyond_basics: "Turns a one-line prompt about thousands of objects into the decisions a senior round probes: how a snapshot and a stream meet without a gap, why focus must not move while data arrives, what a flag request carries so two operators cannot overwrite each other, and how a console keeps working through a dropped connection."
competitor_query: "real-time triage dashboard frontend system design"
competitor_takeaways:
  - "Public real-time dashboard answers agree on a snapshot followed by incremental updates and on virtualizing long lists."
  - "Collaborative editing answers explain versions and conflicts, but for documents rather than for a queue of items several people work through."
competitor_gaps:
  - "Few answers say what happens to the row the user is on when new data arrives, which is where a fast keyboard workflow breaks."
  - "Reconnection is usually reduced to retrying, without resuming from a sequence number or sending queued writes with idempotent request ids."
sources:
  - "https://frontendlead.com/discuss/t/anduril-senior-front-end-engineer-onsite-interview/1905"
  - "https://boards.greenhouse.io/andurilindustries/jobs/5147775007"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame"
  - "https://www.w3.org/WAI/ARIA/apg/patterns/listbox/"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409"
last_fact_checked_at: "2026-11-30"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This object triage console frontend system design exercise follows one operator through a shift. Objects that a sensor network reports reach the console by the thousands, and the operator works through them, flagging each one as known or unknown, while colleagues do the same and new objects keep arriving. The round it practises was reported in a senior onsite account in one sentence; everything past that sentence, from the data flow to the failure cases, is ours to decide and defend.

Candidate prompt: Design the frontend of a console that receives thousands of unidentified objects from an API as a sensor network reports them. An operator works through the objects and flags each one as known or unknown. Several operators work at once, and new objects keep arriving. Walk through how objects reach the screen, how flagging stays fast, and what happens when two operators flag one object or the connection drops.

The browser-facing scope covers loading and resuming the data, the store, the triage queue and its focus, the flag keys, pending flags and their confirmation, conflicts, the offline outbox, the optional map and accessibility. How sensors fuse their reports, the map tile service and roles beyond reading and flagging stay behind service contracts.

# Clarifying Questions

- **How many objects, and how fast?** Thousands unreviewed at a time, new ones every second, and position updates many times a second. The console has to stay smooth at that rate on an ordinary laptop.
- **Who decides an object's flag?** The server. The console proposes a flag and then shows what the server kept, so every operator sees the same answer.
- **Can two operators flag the same object?** Yes, and nothing stops them from looking at it at the same moment. The first stored flag wins, and the second operator sees it.
- **Is there an order to work in?** Oldest first, so nothing waits forever. The operator can jump to the newest arrivals when they choose.
- **Mouse or keyboard?** Keyboard first: an operator flagging all shift cannot reach for a mouse on every row, and the same keys must work with a screen reader.

# Architecture

The loop is simple to state. A snapshot loads everything unreviewed with the sequence number it reflects, and an event stream continues from that number. Both feed one store keyed by object id, and the store keeps a report only when its version is newer than the one it holds. That rule makes the overlap between the snapshot and the stream harmless, and it means a replayed event can never undo a newer flag.

Stream events arrive in bursts, so the store buffers them and applies a whole batch in one [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) callback. Positions change far more often than flags, so they live in a separate tracks map that only the map layer and the visible rows read; a burst of position updates then never re-derives the queue.

The queue is derived from the store: unreviewed objects in first-seen order. The row the operator is on stays where it is while objects arrive. New objects join below it, a count says how many came since the last jump, and the list renders only the rows in view with a fixed row height. An object that someone else flags leaves the queue, and focus moves on only when the focused object itself leaves.

A flag key sets a pending flag at once, dims the row and moves focus to the next object. The flag client sends the status with the version the operator saw and a request id. The server answers with the stored record, or with a 409 and the record it already holds when another operator was first. A stored reply or the stream echo confirms the pending flag; a conflict replaces it with the other operator's flag and leaves the operator's place alone.

# Tradeoffs

**Versioned flags versus locks.** A lock taken when an operator focuses an object prevents conflicts, but every move then waits for a round trip, a closed tab leaves stale locks, and a colleague scrolling past is blocked. Sending each flag with the version it was based on keeps everyone at full speed, and the rare [409 Conflict](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409) costs one announcement.

**A stable queue versus a live sort.** Re-sorting the list on every update looks current, but the row under the operator's keys moves and they flag the wrong object. Holding the focused row still and showing arrivals as a count keeps every key press on the object the operator was reading.

**Server-sent events versus WebSockets.** The console mostly listens, and its writes are ordinary HTTP requests that can carry versions and request ids. [Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) give event ids and Last-Event-ID on reconnection for free; a WebSocket would need its own resume protocol.

**Applying every event versus batching.** Applying each event as it arrives re-renders the list hundreds of times a second. One batch per frame bounds the work and still feels live.

**DOM markers versus a canvas map.** Thousands of DOM nodes for map points make panning slow. Drawing on a canvas and hit-testing clicks against the tracks map keeps the map cheap, and the selection is shared with the queue through the store.

# Failure Modes

**The stream drops.** The browser retries on its own and sends Last-Event-ID, and the console shows Reconnecting meanwhile. If the server no longer holds that sequence number, or sends a reset event, the console reloads the snapshot and keeps focus when the object is still unreviewed.

**Another operator was first.** The flag request returns 409 with the current record. The row shows the stored flag and who set it, the live region announces it once, and focus stays so the operator can read it.

**The connection is lost while the operator keeps working.** Flags go into an outbox with their request ids, their rows show as pending, and they are sent in order once the connection returns. Because each carries a request id, a retry of a flag the server already stored does not store it twice.

**The object is gone.** A 410 or a removed event takes the row away and tells the operator if it had focus.

**The operator may not flag.** A 403 stops flagging and keeps the queue readable with an explanation.

**A screen reader user triages.** The queue is a listbox that keeps focus while aria-activedescendant follows the active row, rows carry aria-setsize and aria-posinset, each key is listed in aria-keyshortcuts and in a visible legend, flags show as an icon and a word, and the live region announces results and conflicts once, following the [listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/).

# Metrics

Track flags per minute per operator, the time from an object's arrival to its first flag, the share of flags that end in a conflict, how often and how long the outbox holds flags, reconnect counts and snapshot reloads, and the frame time of stream batches. A rising conflict rate means operators are working the same objects, and the queue may need splitting by sensor or area. None of these needs the objects' positions.

# Rollout

Ship the read-only console first: the snapshot, the stream with resume, the store and the stable queue, with a test that streams objects while focus sits mid-list and asserts nothing moves. Then add flagging with versions and request ids behind a flag for a few operators, and watch the conflict rate. Add the outbox once flags are proven online, and the map layer last, since the queue alone is enough to triage. Keep keyboard and screen-reader passes in every step.
