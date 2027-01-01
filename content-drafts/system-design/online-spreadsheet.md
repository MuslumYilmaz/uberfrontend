---
title: "Design an Online Spreadsheet: Cells, Formulas and Two People Typing"
slug: "online-spreadsheet"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on spreadsheets, large grids and shared editing"
intent: "Teach a concrete answer for an online spreadsheet: cells stored by row and column id, formulas that travel with ids, recalculation along a graph, a grid that draws only what is visible, and numbered operations that survive an inserted row, a second author and a lost connection."
target_words: 1500
primary_keyword: "spreadsheet frontend system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the web frontend of a shared ordering sheet for a chain of bakeries. It has 1,200 products in rows, 40 shops in columns, and formulas for totals and flour. Before six in the morning about 15 people type at once, some on a slow line. Walk through how cells are stored, which formulas run after an edit, and what is drawn. Then follow one edit while a colleague inserts a row above it. Close with a connection that is gone for 20 seconds."
constraints:
  - "An edit shows at once, also offline."
  - "No value lands in another product's row."
  - "The grid works by keyboard and screen reader."
expected_decisions:
  - "Store filled cells by row id and column id, not by address."
  - "Note which formulas read each cell, and run only those again."
  - "Make every edit an operation with an id, and let the service give it a number."
prerequisites:
  - "Maps and graphs"
  - "Server-sent events"
  - "ARIA grid pattern"
core_skills:
  - "Cells with stable ids"
  - "Recalculation along a graph"
  - "Drawing a window of a grid"
  - "Shared edits with an offline queue"
guided_mock: false
evaluation_must_cover:
  - "Cells are stored by row and column id."
  - "Only formulas that an edit touches run again."
evaluation_strong_signals:
  - "Formulas travel with ids, not with addresses."
  - "An operation sent twice has one effect."
evaluation_expert_stretch: "Two valid edits can close a circle."
evaluation_red_flag: "Sending the whole sheet after each edit."
notes_for_conversion:
  - "Practice version of the design interview in a November 2024 web developer account on TheWorker (in Hebrew), read in full on 2026-12-31. Only the kind of question is taken over: a spreadsheet as a system. The bakery chain, the people, the numbers, the 05:47 story, the order of the topics and all wording are ours."
  - "Keep the sheet service, its storage and sign-in behind a contract. The page owns the cells, the formulas, the grid, the queue and what people see when two edits meet."
  - "Left out in one line on the page: rights, formats, charts, new columns, copying formulas, cursors of colleagues. Comments, import and several sheets in one file are out of scope, too."
  - "Stay clear of the neighbours: dashboard-widgets-draggable-resizable teaches geometry and collisions, cross-device-preferences-sync one person's settings on several devices, live-chart-high-frequency-updates drawing a stream, shared-calendar-frontend cached weeks and base versions. js-spreadsheet-evaluation asks for the evaluation as code, react-virtualized-list-recycling for the window of rows; the second one is free and is linked."
  - "The counts come from a working model of the sheet with 1,200 products and 40 shops: 10,886 filled cells of 52,932, 2,442 formulas, 1,242 ranges and 2,400 single links, five formulas for one order, four for the inserted row. The engine that runs only the touched formulas was compared with a plain calculation of the whole sheet after 16,000 random edits with circles, inserted and deleted rows. The times come from the same model in Chromium 159 with the processor slowed down six times (DevTools throttling) on the working machine: 6 ms for one edit (12 ms for the first one), 118 to 177 ms for a pasted column of 1,200 orders over three rounds, 350 to 440 ms for all formulas."
  - "The sizes come from the same data as JSON objects with gzip: 136 kB for all cells; 6.8 kB for the first 50 rows plus 6 kB for the order of the rows."
  - "The rules for operations were played through in a second model: the 05:47 story, and 5,000 random runs with three people, a second device, lost requests, lost replies, old requests that arrive late, reloads, undo, inserted, deleted and restored rows and the close at 06:00. All browsers ended with the sheet of the service, no operation counted twice, no edit disappeared, and each value that somebody else replaced or deleted led to exactly one message for its author on each of the author's devices that already had the sheet. Switching off any one of the 14 rules made a check fail."
  - "Sums stand in row 1 and run from the headings in row 2 to an empty last row. With the sums in row 2 and ranges from the first to the last product, a product added at either edge would be missing from the 42 sums."
  - "Facts were checked through search results on 2026-12-31, because the sites of W3C, WHATWG, Figma and web.dev could not be opened from the working machine: row and column counts for a grid that is only partly in the page, the last event id after a reconnect, last writer wins per property in the order of the server at Figma, and a calculation engine in a web worker at a large spreadsheet product."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for an online spreadsheet with formulas, a large grid and several people who edit it at the same time."
reader_promise: "The reader can explain how cells and formulas are stored, which formulas run after an edit, what the page draws, and what happens when two people edit at once or a connection is lost."
unique_angle: "Follow one cell at 05:47: 60 loaves are typed, a colleague inserts a row above, the reply is lost for 20 seconds, and a second edit meets the edit of a third person."
what_this_adds_beyond_basics: "Goes past the usual list of map, graph and virtual grid to the place where they meet: a formula has to leave the browser with ids, a reply is not the same as the stream, an edit that waited offline is asked about and does not silently win, a sum has to include a product added at its edge, and two valid edits can close a circle."
competitor_query: "design google sheets frontend system design interview"
competitor_takeaways:
  - "Public answers agree on a map of filled cells, a graph from cells to the formulas that read them, an order of evaluation with an error for circles, and a grid that draws only the visible part."
  - "They name OT or CRDT for shared editing, often without a decision for the case at hand."
competitor_gaps:
  - "Few say what an address such as H214 means while somebody else inserts a row, neither for the edit nor for the text of a formula."
  - "The lost reply, the edit that waited offline and the notice for the person whose value was replaced are rarely followed to the screen."
sources:
  - "https://www.theworker.co.il/company/interviews/Wix/Wix/%D7%9E%D7%A4%D7%AA%D7%97%20WEB"
  - "https://www.w3.org/WAI/ARIA/apg/patterns/grid/"
  - "https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/"
  - "https://html.spec.whatwg.org/multipage/server-sent-events.html"
  - "https://www.figma.com/blog/how-figmas-multiplayer-technology-works/"
  - "https://web.dev/case-studies/google-sheets-wasmgc"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This spreadsheet frontend system design exercise is set at a chain of bakeries. Every night 40 shops type into one sheet how many pieces of 1,200 products they need, and the office reads from it how much flour the dough makers have to weigh. The question behind it is a common one: many cells, formulas that read other formulas, and several people who type at the same time.

Candidate prompt: Design the web frontend of a shared ordering sheet for a chain of bakeries. It has 1,200 products in rows, 40 shops in columns, and formulas for totals and flour. Before six in the morning about 15 people type at once, some on a slow line. Walk through how cells are stored, which formulas run after an edit, and what is drawn. Then follow one edit while a colleague inserts a row above it. Close with a connection that is gone for 20 seconds.

The scope is the browser: how cells and formulas are kept, which formulas run after an edit, what the page draws, and what happens to an edit between the key press and the other screens. The sheet service, its storage and sign-in stay behind a contract. Charts, comments, import, several sheets in one file and the cursors of colleagues are out of scope.

# Clarifying Questions

- **How big is the sheet, and how full is it?** 1,203 rows and 44 columns, of which about a fifth is filled. A sheet with a million rows would need a different plan, because the browser could not hold it.
- **What do the formulas look like?** Sums along rows and columns, and a product of two cells. Every order touches a handful of them.
- **Who types where?** Each shop has its own column, the office keeps products and formulas. Two people in one cell are therefore rare, but they happen inside a shop.
- **May a typed value be lost?** No. The last value may win, but the person who loses has to know it.
- **What about a bad line?** Some shops have one. Typing has to go on, and nothing may count twice.
- **Is there a deadline?** At 06:00 the sheet closes. An edit that arrives later has not been ordered, and the shop has to see that.

# Architecture

The browser keeps two layers. The lower one holds the confirmed cells, exactly as the service has them up to a certain number. The upper one holds the operations of this browser that the confirmed cells do not contain yet. The grid shows both, the upper one on top. Because of these two layers a refused edit needs no repair: it is taken away, and the confirmed value below it appears.

A reply and the stream do different work. The reply to a request says that the operation is safe and which number it has. It does not change the confirmed cells: Marta's reply may say 8804 while 8803 is still on its way. The stream brings all operations in the order of their numbers, and after the first load only it changes the confirmed cells. So every browser runs through the same list and ends with the same sheet. An operation leaves the upper layer once the confirmed cells have reached its number.

IndexedDB keeps the confirmed cells, the last number, the queue and the open questions together. After a reload the page goes on from there and reads what it missed, so no waiting edit meets a newly loaded sheet, and no message about a replaced value is skipped. Opening the page itself without a connection also needs a service worker. The first load comes in parts, all as of the same number. The first rows can be read at once; typing and the stream start after the last part.

Cells are named by a row id and a column id. The order of the rows is a list of its own. A typed formula has addresses such as AQ214, and these mean something only on the screen of the person who typed them. Before the formula leaves the browser, each address is replaced by the ids behind it; when somebody opens the cell, the ids are turned back into the addresses of that screen. A deleted row keeps its id and its cells, but it is not shown and does not count. So a range that ends there still has an end, an insert after it still has a place, and restoring the row brings the values back.

The calculation works on what is shown. It knows the links in both directions. A parsed formula says what it reads, which is also needed to remove its old links when it changes. The map of readers says which formulas read a cell. A range is one entry there, under its row or its column, and the positions of its two ends decide whether a cell belongs to it. Without this check the sum in H1, which stands in column H itself, would find itself and show a circle. After an edit the engine collects the touched formulas, runs those that wait for no other, and goes on from there: the topological order. What cannot run stands in a circle or reads one.

The sums stand in row 1. They run from the headings in row 2 to an empty last row that nobody can delete. Text adds nothing to a sum, so the headings do no harm, and a product added above the first or below the last one is inside every sum without any change to the formulas.

The grid draws the visible rows and columns and a small margin. Headings, sums and product names are sticky, so the browser moves them without a script. The editor is one input over the active cell. If a colleague changes the cell while the editor is open, the typed text stays, and the operation later says which number its author had seen. The selection is a frame in a layer of its own, given by two cell ids, so dragging it draws no cell again; the selected cells also carry `aria-selected`.

# Tradeoffs

**Ids versus addresses.** Addresses are what people type and see, and a sheet for one person can use them as keys. With several authors every address becomes wrong as soon as somebody inserts a row, for cells, formulas and edits on their way. Operational transformation repairs this by rewriting the addresses in each operation, with a rule for each pair of operation kinds. Ids avoid the repair. Their price is a translation when a formula is typed and when it is shown.

**Main thread versus worker.** In the model one order takes 6 ms on a processor that is slowed down six times, and a pasted column of 1,200 orders less than 200 ms. A worker would keep the page free during that paste. It also needs its own copy of the cells, and each value comes back with a message, after the frame in which the person typed. With five formulas for an edit this is not worth it. The engine does not touch the page, so it can move later. All formulas together take about 400 ms under the same conditions; the service therefore sends the values with the first load, and the browser never has to run them all.

**DOM versus canvas.** Real elements bring text, zoom, focus, high contrast and roles. The price is work while scrolling, because every step fills cells again. A canvas draws thousands of cells faster and is empty for a screen reader, so it needs a hidden grid next to it that has to match at every moment. Measured scrolling decides, not the number of cells in the sheet.

**Last one wins versus merging.** A cell is one whole value: 60 and 55 cannot be merged. The number of the service decides which one is last, not the clock of a device. OT or a CRDT is needed when two people write inside one text, and a CRDT when devices have to come together without a service.

**Winning versus asking.** While both people are online, the later edit wins, because both see the sheet and can talk. An edit that has waited is different: it may be old, and the other person has long gone on. The browser therefore sends it, also when it is a repeated one, with the note to refuse it if somebody else changed the cell, and asks its author. Undo and deleting a row carry the same note.

**Telling always versus telling only when the author did not know.** The number that an author had seen could decide whether the other person gets a message. Then Selin would hear nothing when Marta answers the question and takes 150. So the message does not depend on that number: whoever loses a value to somebody else is told.

**Server-sent events with requests versus a WebSocket.** One edit every few seconds for each person needs no two-way connection. Requests have replies and status codes, and the page asks for the stream from its last number after a reconnect. A WebSocket would be fine too, but then the page has to match replies and repeat lost messages by its own rules. With HTTP/1.1 a browser opens only a few connections to one host, so many open tabs need HTTP/2 or one shared stream.

# Failure Modes

**The reply is lost.** The service has the operation, the browser does not know it. After the gap the browser first reads what it missed and finds its own id there. If the operation is not there, the browser sends it again with the same id. The service looks up the id before any other check, so an order accepted at 05:59 stays accepted when it is repeated at 06:01. It also keeps refusals, so an old request that arrives late cannot win after its author has decided otherwise.

**The line is gone for longer.** Edits stay on the screen with a mark, and the queue is kept in IndexedDB. After 06:00 the service answers "closed", and the person sees a list of the edits that were not ordered. A silent success would leave a shop without bread.

**The stream is open but silent.** Some networks keep a dead connection open. The service sends an alive message every five seconds, as a real event, because a comment line in the stream would not reach the page. The browser connects again if none comes for twelve.

**Two waiting edits of one cell.** Marta types 150 and then 160 while Selin types 140. The first refusal takes both out of the queue, and there is one question: keep 140 or use 160? The question is stored, so a reload does not lose the 160.

**A pasted block meets one changed cell.** The block is one operation and is refused as a whole. The reply lists the changed cells, and the person decides once.

**A row disappears under an edit.** The service refuses the edit and names the row, and the person sees the typed value with a button that restores the row. The other way round, a row is not deleted when somebody has typed a value into it that its deleter could not know.

**Two valid edits close a circle.** Each author saw a correct sheet. Both operations are taken, and every browser shows the same error in the same cells. Refusing the second one would need the service to run the formulas before it answers.

**An undo meets a newer edit.** Undo is a new operation with the old input, and it names the number of the edit that it takes back. The service looks through all operations after that number, not only at the last author of the cell. So also a second undo never takes back the work of a colleague.

# Metrics

Track the time from the key press to the new sums, the time from an edit to the other screens, the number of waiting operations and how long they wait, messages about replaced values, questions after a gap, and edits that arrive after 06:00. Watch frames while scrolling on the slowest tablets in the shops, because this number decides between DOM and canvas. Compare a checksum of the confirmed cells with the service now and then: two browsers with the same number must have the same sheet.

# Rollout

Start with a read-only sheet for the office: load the first rows, then the rest, draw the window and check it with a keyboard and a screen reader. Add typing for one shop with operations, numbers and the queue, and test the lost reply before the first night. Then add inserting and deleting rows, undo and the question after a gap. Run it beside the old way of ordering for a week, compare the two lists every morning, and move the shops over in groups.
