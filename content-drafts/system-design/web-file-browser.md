---
title: "Design a Web File Browser for Large Shared Folders"
slug: "web-file-browser"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for mid-level system design rounds on data-heavy, interactive web apps"
intent: "Teach a concrete file browser answer: folders that load when they open into one cache keyed by folder id, a listing that renders only the rows in view, selection held as ids with select-all as an exception list, and uploads and moves that return a result per item and ask once about taken names."
target_words: 1300
primary_keyword: "web file browser frontend system design"
status: "converted"
content_schema_version: 2
target_level: "mid"
timebox_minutes: 15
candidate_prompt: "Design the frontend of a web file browser for a shared drive. People open nested folders, some holding tens of thousands of files, and select items by mouse or keyboard. They upload files and folders and move items while colleagues change the same folders. Walk through how folders load, how a big folder stays fast and how selection works. Then cover uploads and moves that hit a taken name, and the API the browser needs."
constraints:
  - "A folder can hold tens of thousands of items."
  - "The server owns names and folder versions."
  - "Every action works from the keyboard."
expected_decisions:
  - "Cache children by folder id with the folder version and a cursor, load a folder only when it opens, and let the tree and the listing read that one cache."
  - "Keep selection as item ids and an anchor, with select-all stored as every item except a list, so paging, sorting and live changes never select the wrong file."
  - "Send moves and uploads with a request id and take a result per item; ask once about taken names, and send Replace with the version of the file it replaces."
prerequisites:
  - "ARIA tree view"
  - "Cursor pagination"
  - "Conditional requests"
core_skills:
  - "Lazy folder loading"
  - "Large listings with stable selection"
  - "Per-item results and name conflicts"
  - "Keyboard paths for drag actions"
guided_mock: false
evaluation_must_cover:
  - "Folders load when opened, cached by folder id."
  - "Selection holds item ids, never row positions."
evaluation_strong_signals:
  - "A move returns a result per item; taken names ask once."
  - "Replace sends the version of the file it replaces."
evaluation_expert_stretch: "Change events patch open folders and mark closed ones stale."
evaluation_red_flag: "Loading the whole drive tree at start-up."
notes_for_conversion:
  - "Practice version of the front-end system design prompt in an October 2024 Front End Engineer II (L5) account on LeetCode: design a file browser for the web. The round started as a backend design question and switched once the candidate mentioned frontend experience, and the account says most follow-up questions were on the backend, so the case spells out the API the browser needs while keeping the file service behind its contract. The design and wording are ours."
  - "Keep the file service, its storage and its naming rules behind contracts; the server owns names, sizes and folder versions, and the browser owns the cache, the selection, focus and the transfer queue."
  - "Stay clear of the neighbours: the react-file-explorer coding task already teaches the in-memory tree widget and its roving focus, image-upload-preview teaches one upload's transfer and progress, and infinite-scroll-list teaches cursor paging and scroll anchoring. This case reuses them as given and spends its words on per-folder caching, selection by id, per-item results and name conflicts."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a web file browser with nested folders, large listings, uploads and moves."
reader_promise: "The reader can explain lazy folder loading with a cache keyed by folder id, a large listing that renders the rows in view, selection by id with select-all exceptions, and uploads and moves that return a result per item with one conflict question."
unique_angle: "Follow one drop of 40 photos and one move of 12 files through taken names, a deleted file and a Replace that meets a newer version, with the file service owning every name."
what_this_adds_beyond_basics: "Goes past drawing a tree widget to the decisions a design round probes once folders are big and shared: what the browser caches and how it revalidates, why selection must survive paging and live changes, what a move request carries so one taken name cannot sink the batch, and how Replace avoids overwriting a file that changed after the question."
competitor_query: "file explorer frontend system design"
competitor_takeaways:
  - "Public file explorer answers agree on a recursive tree, lazy loading of children and virtualizing long listings."
  - "Most answers model uploads as a progress bar per file and stop at a successful upload."
competitor_gaps:
  - "Few answers say what select-all means in a folder that is only partly loaded, or why a row position cannot identify a selection."
  - "Name collisions and moves that race another person are rarely modelled as per-item results, so one taken name sinks the items that did succeed."
sources:
  - "https://leetcode.com/discuss/post/5934170/"
  - "https://www.w3.org/WAI/ARIA/apg/patterns/treeview/"
  - "https://www.w3.org/WAI/ARIA/apg/patterns/grid/"
  - "https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag"
last_fact_checked_at: "2026-12-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This web file browser frontend system design exercise is set on a shared drive, where a folder can hold tens of thousands of files and a colleague can rename or delete something while you look at it. The account it practises gives the prompt in one line, design a file browser for the web, and adds that the round began as a backend question and that most follow-ups went back to the backend. That is why the case spends time on the API the browser needs, while the file service itself stays behind its contract.

Candidate prompt: Design the frontend of a web file browser for a shared drive. People open nested folders, some holding tens of thousands of files, and select items by mouse or keyboard. They upload files and folders and move items while colleagues change the same folders. Walk through how folders load, how a big folder stays fast and how selection works. Then cover uploads and moves that hit a taken name, and the API the browser needs.

The browser-facing scope is the folder tree, the listing of the open folder, the breadcrumb, selection, the transfer queue for uploads and moves, the conflict question and keyboard use. Storage, naming rules, permissions and how bytes reach the store stay behind service contracts; search, previews and sharing are out of scope.

# Clarifying Questions

- **How big do folders get?** Some hold 40,000 files or more, and the drive as a whole can hold hundreds of thousands. The browser cannot hold all of it, and should not try.
- **Who decides a file's final name?** The file service. The browser shows names as returned and never invents a final name, even for a copy kept with Keep both.
- **Can two people change one folder at once?** Yes. Moves, renames and deletes race each other, and the service decides the outcome for each item.
- **What does select-all mean in a folder that is only partly loaded?** Every item in the folder except the ones the person unticked, expanded by the server when the action runs.
- **Does everything have to work without a mouse?** Yes, including moving files, which means drag and drop needs a keyboard and single-click path.

# Architecture

One cache keyed by folder id holds each folder the person has opened: its loaded pages of children, the folder version they reflect and a cursor for the next page. The tree and the listing both render from it and never fetch on their own, so opening a folder that is already cached shows rows at once while a request with the version revalidates it. A reply with a newer version replaces the pages; a not-modified reply keeps them.

The listing renders only the rows in view at a fixed row height and asks for the next page before the last loaded row scrolls into view. Sorting is a request parameter, so a new sort starts a new cursor on the server; sorting a partial list in the browser would show a wrong order the moment the next page arrives. The header shows the server's total, not the number loaded.

Selection is a set of item ids with an anchor for Shift ranges. Select all becomes a rule rather than a list: every item in this folder except these ids. The move request can carry that rule, and the server expands it, so nobody downloads 40,000 ids to move them.

A transfer queue sends uploads and moves. Each carries a request id, and the service answers per item: done, name taken, gone, not allowed, or a refusal to move a folder into itself. Done items update the cache from the stored record. Taken names wait for one question, Replace, Keep both or Skip with an option for all, and Replace sends the version of the file it would overwrite. A change feed patches open folders and marks closed ones stale.

# Tradeoffs

**Per-folder loading versus the whole tree.** Loading the whole drive at start makes later clicks instant but delays the first screen, holds memory for folders nobody opens and goes stale at the first rename. Per-folder loading with versions keeps the first screen fast and lets each folder refresh on its own.

**Server sort versus browser sort.** Sorting loaded rows is free but wrong for a partly loaded folder. The server sorts, and a new sort costs one request for the first page.

**A select-all rule versus a list of ids.** A list is simple but large and stale; the rule is small and lets the server act on the folder as it is when the move runs, minus the exceptions.

**Per-item results versus all-or-nothing batches.** An all-or-nothing move would fail 12 files because one name is taken. Per-item results keep the 10 that worked, explain the gone file and ask about the one conflict.

**A version check on Replace versus last write wins.** Without the version, a Replace chosen against version 7 would silently overwrite a colleague's edit at version 8. With it, the service refuses and the browser asks again.

**A change feed versus polling every open folder.** One feed with a cursor scales with the changes rather than the number of open folders, and a gap simply means reloading the first page of the affected folder.

# Failure Modes

**A name is taken.** The service answers name taken with the existing file and its version. The item waits for the question and the rest of the batch continues.

**A file disappears during a move.** The service answers gone for that item. The row leaves the listing with a short note, and the other items are unaffected.

**Replace meets a newer version.** The service answers version changed with the current file. The browser asks again instead of overwriting.

**The open folder is deleted.** The listing request returns 404. The browser opens the nearest cached parent and says why.

**The connection drops during uploads.** The queue pauses and resumes with the same request ids, so an upload the service already accepted is not created twice.

**A folder is moved into itself.** The browser blocks the drop when it can see the path, and the service answers into-itself when it cannot.

**The change feed has a gap.** An event more than one version ahead means changes were missed, so the browser reloads that folder's first page.

**The keyboard and screen reader.** The tree follows the ARIA tree view pattern and the listing is a grid with aria-selected rows, each pane with one tab stop. Move to and Cut and Paste give a path that needs no dragging, which WCAG 2.2 asks for, and a polite live region gives one summary per write.

# Metrics

Track the time to first rows by folder size, pages fetched per session, the share of uploads and moves that meet a taken name, how often Replace is refused because the file changed, and how often a change-feed gap forces a reload. A high taken-name rate on uploads suggests Keep both as the default; frequent Replace refusals suggest people are working in the same folders and need to see each other's changes sooner.

# Rollout

Ship the read-only browser first: the folder cache with versions, the virtualized listing with server sort, and selection by id, tested by loading pages and re-sorting while three files stay selected. Add moves with per-item results next, then uploads with the conflict question, then the change feed. Keep keyboard and screen-reader passes over both panes and Move to in every step, and watch the taken-name and Replace-refusal rates as each write path opens to more people.
