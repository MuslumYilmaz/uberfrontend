---
title: "Design a Shared Text Editor: Typing Together Without Losing Words"
slug: "shared-text-editor"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on rich text, real-time editing and offline work"
intent: "Teach a concrete answer for an editor in which several people write one formatted text: text as data, one change for each input, two edits in one word worked out in four ways, undo that leaves others alone, comments on letters, safe pasting, and a bold sentence that travels from an offline browser into a text that has changed."
target_words: 1500
primary_keyword: "collaborative text editor system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design an editor in the browser for the text of a radio play of 90 minutes. Four writers and a director type in it at the same time, on the evening before the recording. Bold text looks bold while they type. Walk through the form of the text, the way of one key, two edits in one word, undo, comments and pasted text. Then follow a writer on a train who bolds a sentence offline, while the director deletes half of it."
constraints:
  - "Typed words do not get lost."
  - "Typing never waits for the network."
  - "Keyboard and screen reader users can write, too."
expected_decisions:
  - "Keep the text as blocks with marks, not as HTML, and turn each input into one change."
  - "Let one service number all changes, and move the places in a change over those that came before it."
  - "Let undo take back only your own change, also when others have typed since."
prerequisites:
  - "contenteditable"
  - "beforeinput event"
  - "WebSocket"
core_skills:
  - "Text as data"
  - "Merging edits"
  - "Undo among several people"
  - "Input methods and pasting"
guided_mock: false
evaluation_must_cover:
  - "The text is data, and HTML is only drawn."
  - "Two edits in one word both survive."
evaluation_strong_signals:
  - "Undo leaves the work of others alone."
  - "Nothing disturbs an input method inside a word."
evaluation_expert_stretch: "Say when ids for letters are better."
evaluation_red_flag: "Saving the whole text, so the last one wins."
notes_for_conversion:
  - "Practice version of the system design rounds in two accounts on LeetCode Discuss, of September 2024 and May 2025, both read in full on 2027-01-01. Only the kind of question is taken over: an editor in the browser for formatted text, with several people in the same text. The radio play, the people, the numbers, the story of one bold sentence, the order of the topics and all wording are ours."
  - "Keep the text service and its storage behind a contract. The page owns the text as data, the inputs, the moved places, undo, the carets, the comments on their letters and what people see when the connection fails."
  - "This is a Premium page: description, SEO texts, preview, candidate prompt, constraints and teaser name the topics and not the rules. A regression test holds them to that."
  - "Left out in one line on the page: rights, tables, pictures and the printed page."
  - "Stay clear of the neighbours: online-spreadsheet settles conflicts in whole cells, offline-email-client keeps a list of actions, js-text-editor-undo-redo teaches the undo list of one person. None of them merges two edits in one word."
  - "The merging and undo rules were played through in a model with the types of the page: 3,000 random evenings without undo (31,929 changes), 3,000 with undo (31,624 changes, 30,277 undos and redos) and 600 in which the service also refused 166 changes; in all of them connections broke, answers were lost or came twice, numbers were left out, pages were reloaded with waiting steps, and people answered comments. After each run all browsers and the service held the same text, no word was lost and no two words were mixed, and the service had always moved a change to the same form that the browser had shown. Each letter was also checked: a deletion may take only letters that its author saw, and a mark must lie on exactly the letters that its author chose. Sixteen rules were switched off one by one, and each time a check failed. Without the rule that moves a bold range, all texts were still equal, and of the two checks named on the page only the second failed."
  - "The word with two edits and the minute of the story run in the same model, with a made-up play of 900 blocks. All places and results on the page come from there."
  - "An editor page with this model was tried in Chromium 159: letters, Enter, Backspace and Bold can be cancelled in beforeinput, an input method cannot; a click on a button fires no beforeinput, and the text keeps the focus only when mousedown is cancelled; after cancelled inputs alone Ctrl+Z fires no beforeinput, and the command undo is disabled, while after an input method it is enabled and fires historyUndo, which can be cancelled; a selection made backwards turns around when it is set again from two sorted places, and keeps its direction with anchor and head; when a block is drawn anew while an input method is inside a word, the half word stays and the finished word lands at the start of the block; with the rule of the page (leave the block, compare it at a pause and at the end with what was last read there) the half word, the finished word and three changes of somebody else all stood in the right place; the own clipboard type carries kind and speaker; DOMParser runs no script and loads nothing, while innerHTML of an element outside the page does both; headings inside the editor appear in the accessibility tree."
  - "Times on the page: 95 of 100 keys stayed below 11 ms (median 8 ms) and 95 of 100 changes of somebody else below 8 ms (median 6 ms, with 170 entries in the undo list), 150 tries each. This is the slower of two series; in the second one 95 of 100 keys stayed below 8.6 ms. Drawing all blocks took 75 ms, the median of 5 tries between 70 and 93 ms. All with layout, in Chromium 159 with the processor at a sixth of its speed, in our small test editor and not in a library. The first key after the page has loaded took 19 and 22 ms."
  - "Known limits of the model: a word that somebody else deleted and brought back no longer belongs to the undo list of its first author. In 2 of the 3,000 runs with undo letters stayed that somebody had deleted; no letter was lost. One such case, followed step by step, had been deleted, brought back and deleted again by its author before the first deletion had its number. Twice in these runs the caret of somebody else stood in another place than on their own screen until their next message. In the case we followed, it stood exactly where a third person typed, while the watching browser had unsent steps of its own."
  - "Three blind readings came before the last version, and nobody has read the last one blind. What they found and what became of it stands in the handover report."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for an editor in which several people write one formatted text, with merging, undo and offline edits."
reader_promise: "The reader can explain how formatted text is kept as data, how a key becomes a change, how two edits in one word are merged with OT and with a CRDT, why undo is hard among several people, and what happens to edits that were made offline."
unique_angle: "Follow one bold sentence from a writer on a train to the studio, where the director has just deleted half of it, with the same places and numbers in the text, the types and both diagrams."
what_this_adds_beyond_basics: "Many answers name OT and CRDT and stop there. This page works one word out in four ways, follows one bold sentence through an offline minute, and looks at the places where the parts meet: undo after others have typed, a comment whose passage is gone, a change that arrives while an input method is inside a word."
competitor_query: "design collaborative text editor frontend system design OT vs CRDT"
competitor_takeaways:
  - "Guides compare OT and CRDT in general and recommend a library."
  - "Documentation of editor libraries explains their own data model and their own plugin for several people."
competitor_gaps:
  - "Few work out one example by hand, with the places before and after."
  - "Undo among several people, input methods and comments on deleted passages are often missing."
sources:
  - "https://leetcode.com/discuss/post/6769058/"
  - "https://leetcode.com/discuss/post/5806979/"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Element/beforeinput_event"
  - "https://www.w3.org/TR/input-events-2/"
  - "https://prosemirror.net/docs/guide/#collab"
  - "https://docs.yjs.dev/"
  - "https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This collaborative text editor system design exercise is set in a radio studio. Four writers and a director finish a play of 90 minutes on the evening before the recording. They type in the same speeches, and one of them is on a train. Many products share the problem: a formatted text, several people, and a connection that comes and goes.

Candidate prompt: Design an editor in the browser for the text of a radio play of 90 minutes. Four writers and a director type in it at the same time, on the evening before the recording. Bold text looks bold while they type. Walk through the form of the text, the way of one key, two edits in one word, undo, comments and pasted text. Then follow a writer on a train who bolds a sentence offline, while the director deletes half of it.

The scope is the browser: the text as data, the inputs, the changes and their places, undo, carets, comments, pasted text and the copy on the device. The text service and its storage stay behind a contract. Rights, tables, pictures and the printed page are out of scope.

# Clarifying Questions

- **How long is the text, and how many people write?** 90 minutes are about 13,500 words in 900 blocks, and five people write. With a novel of 200,000 words the page would draw only a part.
- **Do people write in the same sentence?** Yes, on this evening. If each person had a scene, a lock for each scene would do, and nothing would have to be merged.
- **Is there always a service?** Yes, the studio runs one. Without a service, letters with ids are the better choice.
- **How long can a person be offline?** A minute in a tunnel is normal, two hours on a train are possible. After a day the recording is over, but the same steps would work.
- **What formatting is there?** Three kinds of blocks, bold and italics. Nested lists or tables would need a real tree.
- **Does anybody need an exact version?** The studio prints one for the actors, so every state of the text has a number.

# Architecture

The text is a list of blocks. A block has a kind, a speaker and spans of text with marks. This is a tree with one level, which is all that a play needs. A place is the number of letters and block ends before it, so one number names every spot in the play, also one between two blocks. Equal texts have equal data, because neighbours with the same marks are joined. HTML has no such form.

Each input becomes one change: a few steps that are applied together or not at all. Typing over a selection, for example, is a deletion and an insertion in one change, and undo takes both back.

The browser keeps three layers. The confirmed text is the play after the last number that arrived. Above it lies one change that is on its way, and above that the steps that wait. Only one change is on its way at a time. This keeps the service simple, because it never has to guess which changes of one browser build on each other. On a slow connection more steps gather and leave together.

When a numbered change of somebody else arrives, it joins the confirmed text. The steps of this browser move over it, and it moves over them, so the screen is updated by one small change and not drawn anew. All carets and the undo and redo lists move over it as well.

Each own step counts in the text after the one before it, and the foreign change counts in the text before all of them. So they have to pass each other step by step. Ruth is offline with the line "Old boats creaking." She puts "Fog. " at place 0, and then deletes the s, which now stands at 13. Tom has put "softly " at place 10. First his change meets her first step: her step stays at 0, his change moves to 15. Then it meets her second step, and now 15 lies behind 13: her deletion stays where it is, and the line says "Fog. Old boat softly creaking." If her second step were compared with the old place 10, it would move to 20 and delete the y of "softly". The undo list works in the same way, but from the newest entry to the oldest, because the newest opposite counts in the text on the screen.

The service does the same with a change that was made on an old text. It moves it over all changes since then, gives it the next number and sends it to everybody. So a browser on a slow connection never has to try again because others were faster. The service and the browser run the same function from the same file. If they gave two different results, the browser would still end with the confirmed text, and only its own screen would jump once.

The rules of move are short. An insertion shifts everything behind it. At the same place the order of the tab ids decides, so two words begun there at once stay whole. A word can still be split by a person who types behind its first letters, just as with a single keyboard. The names of the people would not do: one person can type in two tabs. A deletion takes only the letters that its author saw: if somebody typed a word inside, the deletion splits around it. A mark grows over a word that was typed inside its range, and not over one at its edge. If one person sets bold and another removes it, the higher number wins; a mark that came earlier can then be cut in two. Letters that two people delete are gone once. A step that sets a field of a block changes only this field, so one person can change the speaker while another changes the kind. An answer to a comment is a step that only adds, so two answers at the same moment both stay. If a deletion joins two speeches, the editor adds a step that gives the joined block the speaker of the first. The end of the last block is never deleted, because a word behind it would belong to no block. If a whole speech goes while somebody types in it, the typed word stands at the start of the next speech. Each pair of steps needs its rule, and random tests have to play all pairs in both orders.

Input has two roads. For letters, Enter, Backspace, Bold and pasted text the browser fires beforeinput before it changes anything. The editor reads the range, cancels the event, applies a change and draws the touched block. An input method is different. It shows letters that are not final yet, and the page cannot cancel them. So the browser writes into the block, and the editor leaves this block alone. Changes of others go into the data at once, and the other blocks are drawn. When the word is finished, or after a pause of a second, the editor compares the block with the text that stood there when it was last compared. The difference is one change. It counts in that older text, so it moves over what others did since. The pause is needed because some phone keyboards keep one composition open for a long time. If the block were drawn anew in the meantime, the input method would lose its place: in our test the half word stayed, and the finished word landed at the start of the block.

# Tradeoffs

**Moved places versus ids for letters.** With ids, each letter knows its neighbours, and no service has to set an order. Two browsers can merge directly, and a long time offline is nothing special. The price is an id for each letter and a trace of each deleted one. Libraries such as Yjs pack runs of letters into one entry, so this is smaller than it sounds. For the play, a service exists anyway, the text has to have one numbered version for the actors, and plain text with places is easy to read, to store and to search. The service can also check each change before it stores it, because a change is a short list of plain steps. The price of this choice is the move function with its rules and its tests, one service process that gives the numbers, and all old changes, which have to stay. Yjs would bring a tested merge, undo for each person and long work offline. Then the data model follows the library, and the checks of the service and the numbered history have to be built around it. If people often wrote for hours offline, or if there were no service, we would take it. The studio has such hours once in a while, and our steps get through them.

**The service moves versus the browser moves.** Some editors let the service refuse a change that was made on an old text. The browser then gets the missing changes, moves its own and sends again. The service needs no rules then. But a browser on a slow connection can lose this race many times while four others type.

**contenteditable versus own drawing.** With an own drawing, for example on a canvas, each letter stands exactly where the page wants it, in every browser. But the caret, the selection, touch handles, input methods, spelling help and screen readers have to be built again. That pays off for an editor that shows printed pages, not for a play.

**All blocks in the page versus a window.** 900 blocks are little for a browser. All of them in the page means that the search of the browser works and that screen readers find every heading. Drawing only the blocks near the screen is the answer for a text that is ten times longer.

**A comment as a mark versus a range in a list.** A mark moves, splits and comes back together with its letters, and no second rule is needed. A range in a separate list has to be moved over every change, and after a deletion and an undo it no longer knows its letters.

# Failure Modes

**The answer to a change is lost.** The browser sends the same change again, with the same id. The service has already given it a number and sends the same numbered change again. Without the id, a word would stand there twice. The service stores a change before it sends it: otherwise it could forget a number after a crash and give it twice, and two browsers would hold two texts under one number.

**A number comes twice, or not at all.** After a lost connection the browser asks for everything after its number and also sends its own change again. So the same numbered change can arrive twice: once in the list and once as an answer. One rule covers all cases. The browser applies only the next number, skips older ones, asks again after a gap, and knows its own change by the id. In the model, a word stood there twice as soon as older numbers were not skipped.

**The service refuses a change.** This means a fault in one of the two sides, or that the person may no longer write. The change can never get a number, so everything behind it would wait for ever. The page takes this change and the waiting steps off the screen, empties the undo list, says "Not saved" and offers the words to copy.

**The tab closes while steps wait.** Steps are written to IndexedDB when they are made, before they are sent, and a change on its way is kept with its id. Without the id, a word that the service already has would be sent a second time under a new one. The tab's id and its counter are kept, too. If the counter started again, the service would know the id from hours ago and answer with the old number, and the new words would never reach anybody. With a new tab id, the order at the same place could change in the middle of a word. A duplicated tab copies sessionStorage and would have the same id, so a tab holds a Web Lock with its id and takes a new one if the lock is taken. The page says "Saved" only after the number has arrived. After a reload the browser applies the kept steps to the kept confirmed text. The undo list starts empty.

**Back after two hours offline.** In two hours four others make 4 × 7,200 ÷ 4 × 2 = 14,400 changes. The browser does not play them one by one on its old text. It takes the newest saved text, moves only its own steps over the list, and puts them on top. Typing that goes on at the same place is joined into one step first. In the model, 100 joined steps moved over 14,400 changes in about 0.4 seconds on our machine. The same typing as 3,600 single steps took 11 seconds, with the same text at the end. So a long list runs in a worker or in pieces. The undo list starts empty here.

**A passage with a comment is deleted.** The thread stays, with the words as they were when it was written. It moves to the list "Without a passage". If the letters come back through undo, they bring their mark with them, and the thread hangs on them again. A speech that is cut and pasted elsewhere loses its comments, because a copy carries no comment: two passages for one thread would be worse. The thread then stands in that list, too.

**Two people write the same speech anew.** Both deletions count once, and both new versions stand side by side. No merging can know which one is right. Only the browser with the higher number can see the clash: its own deletion is still on its way when the other one arrives. So it shows a note and asks its writer to choose. The browser with the lower number gets a new speech and nothing else.

**Undo after others have typed.** The opposite of a change is moved over everything that came later. For a change that has no number yet, the opposite is worked out anew each time something arrives, because the change itself may do less than before. If two people delete the same words, only the first deletion takes them away. If the second entry were only moved, both could undo, and the words would stand there twice. If others have deleted the letters meanwhile, nothing is left to take back, and undo goes to the change before. Letters typed without a pause share one entry, also when they have left in several changes, and so does a word from an input method. Answers to comments are not part of undo. A word that somebody else deleted and brought back counts as their change. Two weak places stay. If Tom typed a word inside a sentence that Oscar deleted, the sentence comes back in one piece, and Tom's word stands beside it. And if nothing is left of Vera's bold because Oscar deleted the whole sentence, the sentence comes back without bold. The same happens if he deletes the full stop as well: then his entry lies at the edge of her range and not inside it.

**Pasted HTML carries code.** An image with an onerror handler runs its code even in an element that is not in the page, if it is put there with innerHTML. DOMParser makes a document in which nothing runs and nothing loads. The editor walks through it, takes what it knows, and builds text nodes. The editor's own copies use a clipboard type of their own, which carries kind and speaker, so a moved speech keeps its speaker. Comments are left out of a copy. The page checks this type like everything else from the clipboard. The service checks the steps as well, because not every sender is our editor.

# Metrics

Track the time from a key to the next frame, by device and length of the text. Track how long a change waits for its number, how many steps wait, and how often a browser comes back after more than an hour. Count how often the screen and the confirmed text differ after a change got its number: this should be zero, and each case is a fault in move. Count notes about a speech that two people wrote anew, because many of them mean that people need to see each other earlier.

# Rollout

Start with one person: blocks, marks, beforeinput, an input method, pasting and undo. Test with a Japanese input method, a phone keyboard and a screen reader in this step, because later steps rely on it. Then add the service with its numbers, and the move function with random tests that play thousands of evenings: several simulated browsers that type, delete, undo, lose the connection, lose an answer and reload. At the end all texts have to be equal. That is not enough, because a wrong rule puts a word in the same wrong place for everybody. So each change is also checked against the letters that its writer saw. Switch each rule off once to see that a test notices it. Carets and comments follow. A caret is sent only when nothing of its person waits, and while somebody types, the others set it behind the letters that arrive. Then comes the copy on the device. Keep four tests in every step: two edits in one word both survive, undo leaves the work of others alone, a repeated change counts once, and pasted code never runs.
