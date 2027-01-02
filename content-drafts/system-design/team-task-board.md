---
title: "Design a Task Board for a Team: Columns, Cards and Moves at the Same Time"
slug: "team-task-board"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on boards with columns and cards that several people change at once"
intent: "Teach a concrete answer for a task board, in the order of the interview: first one person with cards by id and a list of ids in each column, then a team with positions on the cards, one request for each move, waiting moves on top of a confirmed board, and a service that decides about limits and rights."
target_words: 1500
primary_keyword: "kanban board system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the frontend of a task board for the workshop of an opera house. Each card is a job, such as a costume to mend, and moves through five columns. Start with one person and one page: data, state, components, moving a card with and without dragging. Then 25 people share the board, some on phones with a bad connection. Say exactly what changes. Follow a card that is dropped offline while a colleague archives the card below it. Close with 400 finished jobs."
constraints:
  - "A moved card shows at once."
  - "No card is pulled back by accident."
  - "Every move also works without dragging."
expected_decisions:
  - "Keep cards by id, and put the order on the card once a second person joins."
  - "Send one request for each move, and name the card below."
  - "Show waiting moves on top of the confirmed board."
prerequisites:
  - "Maps and sorting"
  - "Server-sent events"
  - "Pointer events"
core_skills:
  - "State by id"
  - "An order that two people change"
  - "Optimistic moves"
  - "Moving without dragging"
guided_mock: false
evaluation_must_cover:
  - "One person first, then what the second one changes."
  - "A move names a card, not a list."
evaluation_strong_signals:
  - "A refused move never brings back an old board."
  - "The service guards the limit of a column."
evaluation_expert_stretch: "Say when positions run out of room."
evaluation_red_flag: "Sending a whole column after each drop."
notes_for_conversion:
  - "Practice version of the system design round in a September 2023 account of a senior frontend loop on LeetCode Discuss, read in full on 2027-01-01. Only the kind of question is taken over: a board with columns and cards, first for one person and then for several. The opera workshop, the people, the numbers, the 14:02 story, the order of the topics and all wording are ours."
  - "The order is the heart of the page: one person first, then a table that says for each part what the second person changes, and what stays as it was."
  - "Keep the board service, its storage and sign-in behind a contract. The page owns the confirmed cards, the waiting moves, the drag, the menu and what people see when two of them want the same thing."
  - "Left out in one line on the page: sign-in, comments, files, and creating or renaming cards and columns. Merging two people's text belongs to shared-text-editor, which is linked."
  - "Stay clear of the neighbours: online-spreadsheet teaches cells, formulas and an operation log, dashboard-widgets-draggable-resizable geometry and collisions, shared-calendar-frontend cached weeks, messaging-inbox-frontend message order. react-drag-drop-board asks for the board as code and is linked as practice."
  - "The rules were played through in a model with the types of the page: 5,000 random runs with lost requests, lost replies, late copies of a request, lost changes, closed and reopened pages, cards archived or moved while a move is on its way, cards that leave and come back, several offline moves of one card, texts with lost replies, older parts of Done, full columns and boards that are loaded again: 600,000 steps without a fault, and 1,230,436 screens that were up to date were compared with plain lists. Each of the 27 rules was switched off once: 24 then fail a check in these runs. The other three (numbering a column anew, doing it with the archived cards too, throwing away an older part when the board is loaded again) fail in a test of their own."
  - "The story of the page runs in the same model and prints the same order, positions, counts and change numbers."
  - "Ten cards into the same gap give 1500, 1750, up to 1999.0234375, with 0.9765625 left. In the same change the service numbers the column anew. Without this rule doubles carry 52 halvings between 1000 and 2000; the next card gets the position of its neighbour, and the order is wrong."
  - "A finger in Chromium 159 (touch events sent by the test): with pointer events alone, a long press and then a movement scrolls the column and ends in pointercancel. Setting touch-action during the press changes nothing. With touchmove cancelled after the long press, the drag goes on, and a quick swipe still scrolls."
  - "Three blind readers read earlier versions of the page, two of them as senior engineers. What they found, what was played in code and what became of it stands in the handover report."
  - "Run in Chromium 159: in React 19.3.1, a card with the same key that is drawn in another list gets a new element, and the focus falls back to the body of the page. So the page sets the focus itself."
  - "The sizes are assumptions: 300 bytes for a card on the board, 2,000 for its text. The numbers on the page are worked out from them."
  - "Facts were checked through search results on 2027-01-01, because the pages could not be opened from the working machine: positions between two neighbours for ordered lists at Figma, and success criterion 2.5.7 of WCAG 2.2, which asks for a way without dragging for a pointer, so that keyboard support alone is not enough."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a board with columns and cards, first for one person and then for a team that works on it at the same time."
reader_promise: "The reader can explain how a board is kept and drawn for one person, what exactly changes when a second person joins, and what happens to a move that is late, refused or made without a connection."
unique_angle: "Follow one cloak in the workshop of an opera house: dropped on a phone without a connection, while a colleague archives the boots that lay below it."
what_this_adds_beyond_basics: "Components, drag events and a socket are the start. The page looks at the places where they meet: a move that names a card which is gone, a refusal that must not bring back an old board, a reply that is faster than the stream, a position that runs out of room, and a drop between cards that a filter hides."
competitor_query: "kanban board frontend system design interview"
competitor_takeaways:
  - "Public answers agree on cards by id, an update on the screen before the reply, and a socket for the changes of other people."
  - "Several name fractional positions, so that a move changes one card."
competitor_gaps:
  - "Few start with one person and say exactly what has to change for the second one."
  - "The refused move, the archived neighbour, the move from a menu and the spoken message are rarely followed to the screen."
sources:
  - "https://leetcode.com/discuss/post/4026651/"
  - "https://www.figma.com/blog/realtime-editing-of-ordered-sequences/"
  - "https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements"
  - "https://html.spec.whatwg.org/multipage/server-sent-events.html"
  - "https://react.dev/learn/preserving-and-resetting-state"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This kanban board system design exercise is set in the workshop of an opera house. Costumes, wigs and boots come in, are cut, sewn, tried on and finished, and every job is a card on a board. The question is common because it starts small: one person, five columns, some cards. It becomes interesting with the second person, because then two people change the same order.

Candidate prompt: Design the frontend of a task board for the workshop of an opera house. Each card is a job, such as a costume to mend, and moves through five columns. Start with one person and one page: data, state, components, moving a card with and without dragging. Then 25 people share the board, some on phones with a bad connection. Say exactly what changes. Follow a card that is dropped offline while a colleague archives the card below it. Close with 400 finished jobs.

The scope is the browser: cards, columns, the drag, the way without dragging, waiting moves, messages and the stream of changes. How the board service stores its cards, and how people sign in, is not part of it. Comments, files, creating or renaming cards and columns, and merging two versions of a text are out of scope.

# Clarifying Questions

- **Does the order inside a column mean something?** Yes, the top card is next. Without an order a card would only need the name of its column, and positions would not be needed.
- **How many cards are there?** 60 in the open columns and 400 in Done. With thousands of open cards the page would load and draw a part of each column.
- **Who may move what?** Everybody may move cards between the open columns. Some people may not put a card into Done. The right belongs to the column where the card goes, so they can still take one out, and then they cannot put it back. The service knows who.
- **What is the limit of a column for?** Fitting has six stands. A seventh costume has no place, so the limit has to hold, also when two people drop at the same moment.
- **What about a bad connection?** The dye room has none. Moving has to go on there. Archiving may wait until the phone is back.
- **Who looks at the board without touching it?** Two screens on the wall. Nobody presses reload there, so the page has to notice by itself that it is out of date.

# Architecture

For one person the board is two things: a map of cards by id, and a list of ids for each column. A card is stored once, so a new title appears everywhere, and a move touches two lists. There is one function for a move. Dragging calls it at the drop, and the menu calls it at the choice. Both name the card, the column and the card below. The page checks the limit of a column and saves the changed lists after each move. That is enough, and it would be wrong to start with more.

The second person breaks one thing: the lists. A list of ids belongs to all cards of a column. If two pages send their lists, the second one overwrites the work of the first, although the two people moved different cards. So the order goes to the card, as a position. A move then changes one card, and the service can take moves from everybody one after the other.

The page does not choose the position. It names the card below, and the service looks up the two neighbours and takes the middle. Two pages can therefore never choose the same position, and a page with an old order still says what the person meant: above the boots. An archived card keeps its column and its position, so it still marks the place for a move that was made before. It also counts as a neighbour. Otherwise a card between Masks at 1000 and the veil at 3000 would get 2000, the number of the archived boots, and the order would depend on chance.

The browser holds the board as the service confirmed it, and above it the moves that still wait. Each column is worked out from both, and the heading of an open column counts what came out. This is why a refusal needs no repair. The waiting move is taken away, and the card stands where everybody sees it. The usual other way, a copy of the board from before the move, would also take back what colleagues did in the meantime.

The reply to a move does not move the card, and a refusal does not either. Every reply names a change: the new change that the move became, or the last change of the service when it refused. With the last change before the move, 3118 in the story, the card would jump back for a moment. The move leaves the waiting list when the board has reached this change. If it left with the reply, the card would jump back to its old column for a moment, under a message that says it is in Done. The stream can also be faster than the reply, or the reply can be lost. The event therefore carries the id of the move, and the move leaves with it.

A person who moves a card twice without a connection has two waiting moves. The page sends one move at a time, in the order of the drops. Sent together, the second could arrive first, and the first would then pull the card back, or two cards could change places. Each move is checked on its own. A hat goes from Sewing to Fitting and an hour later to Done. Fitting is full, so the first move is refused, but the second is taken, and the finished hat is in Done. Nobody has to be told about the first one. Only when the last move of a card is refused does a message come, and it asks about the column of this last move.

Each move carries the last change that the page had at the drop. The service keeps one number for each card: the change that last brought it into another column. If this number is higher than the one in the move, a colleague has moved the card in the meantime. A second drop on a card that still waits keeps the number of the first. The screen shows the card where Nora put it, not where Emil put it, so the newer number of the board would claim that she had seen his move. When her first move is taken, the second gets its change, or the service would take her own move for that of a colleague.

The stream is a series of changes with numbers. Each one carries the changed cards complete and the new count of Done. The page expects the next number. If a number is missing, or an alive message names a higher one, the page asks for everything after its last number. A number that it already has is skipped. If more than 80 changes are missing, the service says so, and the page loads the board again: that is as many bytes, and simpler. Waiting moves go out before that. A loaded board has no archived cards, so the archived boots could no longer mark the place, and a card from an older part of Done would not be on the board at all. A board that arrives after the next drop is not used, and the page asks again.

While somebody holds a card, changes wait until it is let go: by a drop, by Escape or by pointercancel. The same holds while the Move menu is open, because it lists cards. The list under the finger stands still, and the drop goes where the line was. The move names a card, so it stays right when the waiting changes are put in afterwards. A refusal that arrives meanwhile waits, too.

Done is different. Nobody sorts it, it grows, and people look at the newest cards. The position of a card there is the change that brought it, the newest on top. The page loads 20 and asks for the next 20 before the last one. The count comes from the service, plus or minus the waiting moves, so that the headings together always have the same sum. Nobody chooses a place in Done, so the menu offers only the column. A card that is taken out and put back is the newest one again. So Undo, which is a new move, does not bring back its old place there, and a person without the right for Done cannot undo it at all. A part of old cards may arrive after a card of it has moved back to Sewing; a card that the page already knows is therefore not replaced by such a part. If the board is loaded again meanwhile, the late part is thrown away.

# Tradeoffs

**A list of ids versus a position on the card.** The list is simpler, has no gaps and never runs out of room. For one person it is the better choice. With several it is the thing that everybody writes at once. A position belongs to one card, and the price is a number that looks odd and has to be cleaned up now and then.

**Numbers versus strings as positions.** A number between two others runs out after about 50 halvings. A string can get longer, so a page can choose one without asking. The price is that it does get longer, and that two pages can choose the same string for the same gap. Strings are the better choice when the pages set the positions themselves. Here the service does, and it can number a column of 60 cards anew in a single change. Archived cards get new numbers, too, or they would mark a wrong place.

**Naming the card below versus naming a row.** A row number is short, and it is wrong as soon as somebody else has added a card. The card below is usually still there. If it has gone to another column, the service puts the card at the end. The status line then gives the new place. This is the usual case, because cards leave Fitting for Done more often than they are archived there. A move could name the card above as well, as a second mark.

**Last move wins versus asking.** There is one rule. The service takes a move if the card is already in the column where it goes, or if the card has not changed its column since the change that the page had seen. So two people who sort the same column do not fight, and two people who move the cloak to Fitting both succeed: the last move decides the place. In every other case the second person was looking at a board that is no longer true, and the move could pull a finished job out of Done. So the service refuses, and the page asks. Nora can still say yes, and this is a new move. To compare only the column is not enough. Emil moves the cloak to Fitting, finds a torn seam and moves it back to Sewing. It is where Nora saw it, and her old move would take it to Fitting again.

**One version for the card versus one for the text.** With a single version for the whole card, a move by Emil would refuse Nora's text, although both changes fit together. So only the text has a version. Title and person are short; for them the last change wins.

**Server-sent events with requests versus a WebSocket.** In a busy hour people change the board five times a minute, and every move needs its own answer. Requests have answers and status codes. A WebSocket is the better choice when pages also send all the time, for example to show who holds which card.

**Dragging with pointer events versus the drag and drop of HTML.** Pointer events work with a mouse, a pen and a finger, and the page decides what the line between two cards shows. On a phone a drag starts after a long press, so that a quick swipe still scrolls the column. Pointer events alone are not enough there: the browser starts to scroll and sends pointercancel. The page has to cancel touchmove as soon as the drag has started, in a listener that is not passive. The board also scrolls when the finger is near its edge, because five columns do not fit on a phone. A library can do this part. The Move button stays in any case, because dragging is not possible for everybody.

# Failure Modes

**The reply is lost.** The service has taken the move, and the page does not know it. The event with the id of the move ends the waiting. If there is no event either, the page sends the move again with the same id, and the service gives the old answer. It looks for the id before any other check, or the repeated move would be taken a second time and change what a colleague did in between. It also keeps refusals: a repeated request must not win an hour later, when a stand happens to be free. The same holds for a text. Without the old answer a repeated save would be refused, and Nora would read that she herself had changed the text. The answers are kept for 30 days, counted from the answer. The page counts from the drop, which is earlier. What has waited longer is not sent; the page asks first.

**The service refuses.** It checks in one order: whether the card is archived, whether it has changed its column, whether the person may use the new column, whether a stand is free. With the limit first, Nora would read that Fitting is full and the cloak is in Sewing, while it is in Done. The card goes to where everybody else sees it, and a message says why, with the name of the card and the column. Both happen at the same moment. A question, such as whether to move the card after all, stays on the card until somebody answers it, because the status line is overwritten by the next message.

**The card below was archived.** The archived card keeps its position, and the page takes archived cards out only after the waiting moves were put in. So the cloak stands in the same place before and after the reply.

**The moved card itself was archived.** It keeps its column, so a check of the column alone would take the move and put an archived cloak into Fitting. This is the first check of the service. Nora reads that Emil archived it.

**Two cards for one free stand.** Each page saw 5 of 6. The service takes the moves one after the other and refuses the second. A card that is already in Fitting needs no stand, so the order inside a full column can still be changed. The page checks the limit too, but only to warn earlier.

**Two people write in the same text.** The second save carries an old version and is refused, and the reply holds the new text. The page shows both, and the second person joins them. Unsaved text is kept in IndexedDB, together with the version that it started from, because a phone may drop the page in the background. If the card was archived meanwhile, the reply says so, and the text stays readable.

**The stream is open and silent.** On a wall nobody notices an old board. The service sends a short alive message with the number of the last change every five seconds. After 15 seconds without one, the page shows the time of the last news and connects again. The requests can still work while the stream is dead. Then the move has been taken, but the board does not show its change yet, so the status line says "not confirmed yet" and not "not sent yet".

**The page is closed with a waiting move.** The confirmed board and the waiting moves are kept in IndexedDB. A service worker opens the page without a connection. When it opens, it first works out which waiting moves may leave, because an answer can have come while a card was held. Nothing goes out while the page is closed, so nobody else sees the cloak before Nora opens the board again. A browser may clear the storage of a page that nobody has opened for some days, so the page promises days, not weeks.

**A filter hides cards.** With Only mine, two visible cards may have two hidden ones between them. The card lands directly above the visible card below it, and the gap says that two are hidden. The filter runs on the finished column and never before, or a hidden card could not mark a place. Below the last visible card, the card goes to the end of the column. Without this rule two people would expect two different places. In Done the filter can only find the cards that are loaded.

**The focus gets lost.** In another list the card is a new element, and the focus falls to the body of the page. The page sets it after the move and again after a refusal, but only if it was on this card. If the card was archived, the focus goes to the next card. The status line changes after the focus has moved, so that a screen reader reads both.

# Metrics

Track the time from the drop to the reply, the number of waiting moves and how long they wait, refused moves by reason, moves that end at the end of a column because the card below was gone, and how often a page loads the whole board again. Count how many moves come from the Move button: zero may mean that nobody finds it. Compare a checksum of the confirmed cards with the service now and then: two pages at the same change must have the same board.

# Rollout

Start with one person: cards, columns, the move function, the menu, and then the drag on top. Check it with a keyboard and a screen reader before anybody else joins. Then put positions on the cards and send each move as a request, still for one workshop table. Add the stream and a second page, and test the lost reply, the refused move and the archived neighbour. Add the phones of the dye room last, with IndexedDB and the service worker. Keep the paper board on the wall for two weeks, and compare the two every evening.
