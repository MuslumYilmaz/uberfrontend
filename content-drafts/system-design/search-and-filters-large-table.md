---
title: "Design Search and Filters for a Large Table: Huge Dropdowns, Rows in Chunks"
slug: "search-and-filters-large-table"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on data tables, filter bars and dropdowns with very many options"
intent: "Teach a concrete answer for search and filters above a large table: one query as data, filtering on the server with rows in parts, lists that belong to their query, a searchable dropdown over 190,000 names, counts that leave out their own filter, and a page that explains an empty result."
target_words: 1500
primary_keyword: "table filters system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the search field and the 14 filters above a table of 640,000 museum objects. One filter lists 190,000 makers, another a tree of places. Rows arrive in parts. About 60 people use the page, some on tablets in the cellar with a weak line. Walk through the filter model, the address, the requests and the large dropdown. Then follow a person who removes a maker while rows are still arriving, and presses Back. Close with a search that finds nothing."
constraints:
  - "Old rows never pass for the new result."
  - "A link opens the same search for a colleague."
  - "Keyboard and screen reader users can do everything."
expected_decisions:
  - "Describe search words, filters and sort order as one query; the page, the address, the server and a saved search all use it."
  - "Let the server filter and send rows in parts, and add a part only to the list that asked for it."
  - "Search the large option lists on the server, and keep the chosen options as ids or as a rule."
prerequisites:
  - "History API"
  - "AbortController"
  - "ARIA combobox"
core_skills:
  - "Filters as data"
  - "Rows that arrive in parts"
  - "Very large option lists"
  - "Counts beside options"
guided_mock: false
evaluation_must_cover:
  - "One query serves page, address and server."
  - "The browser never filters half a list."
evaluation_strong_signals:
  - "The counts of a filter leave out that filter."
  - "Back shows the old list from memory."
evaluation_expert_stretch: "Name the filter that empties the result."
evaluation_red_flag: "Loading 190,000 names into a dropdown."
notes_for_conversion:
  - "Practice version of the system design round in a November 2024 account of a senior staff UI engineer loop on LeetCode Discuss, read in full on 2026-12-31. Only the kind of question is taken over: search and filters above a table whose rows come in parts, with very large dropdowns. The museum, the people, the numbers, the story of one removed maker, the order of the topics and all wording are ours."
  - "Keep the object service, its storage and its search index behind a contract. The page owns the query, the address, the lists in memory, the dropdowns and what people see when a request is late or fails."
  - "This is a Premium page: description, SEO texts, preview, candidate prompt, constraints and teaser name the topics and not the rules. A regression test holds them to that."
  - "Left out in one line on the page: editing, export, rights and changes that colleagues make meanwhile. Column settings and actions on many rows are out of scope, too."
  - "Stay clear of the neighbours: admin-user-management-console teaches roles, masked data and a view in the URL, realtime-search-debounce-cache one search field with a cache, infinite-scroll-list the sentinel and parts of a feed, object-triage-console a live stream. react-virtualized-list-recycling and react-dashboard-with-filters are free and are linked."
  - "The rules for lists, parts and history were played through in a model with the types of the page: 5,000 random runs of 40 steps with changes, letters, Back, Forward, scrolling, lost requests, aborted requests and replies that had been read before the abort. After each step the table held the beginning of the right result or gray rows, the total was the right one or missing, and Back found its list and its top row. Of 14 rules, 13 are needed: with one of them switched off, a check failed. Only abort is not needed for a right result; it saves time and data on the line."
  - "A, B and A again was tested in every order of the late replies of the first A and the replies of the second A, 2,048 cases, with list A kept and with list A thrown away and built anew. With query and cursor no case went wrong. With the query alone 512 cases went wrong, with rows twice or in the wrong place."
  - "The story of the page runs in the same model, with a list A that has been open for ten minutes: 200 of 414 rows, 46 of 96 in the browser alone, 96 rows at 1.0 seconds, 200 rows from memory at 6.0, 300 at 6.6, and 7 of the 96 without a request. After five changes in one visit, Back still finds list A."
  - "The sizes are assumptions that were compared with made-up data: 73 bytes for a maker with id, name, place and years, 259 for a row. Our data shrinks to a fifth with gzip, because made-up names repeat; the page assumes a third."
  - "Facts were checked through search results on 2026-12-31, because the sites of W3C, RFC Editor and WHATWG could not be opened from the working machine: the combobox pattern with a listbox popup and its keys, aria-multiselectable for a listbox, aria-rowcount with -1 for an unknown number, the recommendation in RFC 9110 to support addresses of at least 8,000 octets, and a body that rejects when a fetch is aborted before it was read. Run in Chromium 159: line breaks pasted into a one-line field become spaces, the paste event still has them, and pushState and replaceState fire no popstate."
  - "Two blind readers read the page before the last version. What they found and what became of it stands in the handover report."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for search and filters above a large table, with dropdowns over far more names than a page can load."
reader_promise: "The reader can explain how a search is described as data, where the filtering runs, how a dropdown with 190,000 options works, what happens to rows of an old search, and what the page says when nothing is found."
unique_angle: "Follow one person in the cellar of a museum who removes a maker while the third part of the old rows is on its way, and then presses Back, with the same numbers in the text, the types and both diagrams."
what_this_adds_beyond_basics: "Debounce, paging and a virtual list are only the start. The page looks at the places where they meet: a part of rows that arrives for a query nobody looks at, a list that comes back from memory, a filter over half a list that gives a wrong answer, a choice of 9,120 options as a rule, and an empty result that names the filter in the way."
competitor_query: "frontend system design data table filters multi select dropdown thousands of options"
competitor_takeaways:
  - "Component documentation shows dropdowns with a virtual list and with options that load while the user scrolls."
  - "Pattern pages agree on or inside a filter, and between filters, and on counts that leave out the own filter."
competitor_gaps:
  - "Few say what happens to a part of the old rows that arrives after a filter has changed, or what the Back button shows."
  - "The dropdown, the address, the counts and the rows are treated one by one, not as one query that all of them read."
sources:
  - "https://leetcode.com/discuss/post/5984935/"
  - "https://www.w3.org/WAI/ARIA/apg/patterns/combobox/"
  - "https://www.w3.org/WAI/ARIA/apg/patterns/listbox/"
  - "https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/"
  - "https://developer.mozilla.org/en-US/docs/Web/API/History_API"
  - "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal"
  - "https://www.rfc-editor.org/rfc/rfc9110.html"
  - "https://www.elastic.co/docs/reference/elasticsearch/rest-apis/filter-search-results"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This table filters system design exercise is set in the stores of a museum. The catalog has 640,000 objects, and 60 people look for them every day: at a desk, or with a tablet between the shelves of a cellar where the line is weak. Many products share the problem: a table that is far too large for the browser, filters with far too many options for a dropdown, and people who change their mind faster than the replies come in.

Candidate prompt: Design the search field and the 14 filters above a table of 640,000 museum objects. One filter lists 190,000 makers, another a tree of places. Rows arrive in parts. About 60 people use the page, some on tablets in the cellar with a weak line. Walk through the filter model, the address, the requests and the large dropdown. Then follow a person who removes a maker while rows are still arriving, and presses Back. Close with a search that finds nothing.

The scope is the browser: the search as data, the address, the lists in memory, the requests, the dropdowns and the messages. The object service, its storage and its search index stay behind a contract. Editing, export, rights and changes that colleagues make meanwhile are out of scope.

# Clarifying Questions

- **How many rows and options are there?** 640,000 objects and 190,000 makers. With 5,000 objects the browser could load all of them once and filter alone.
- **Do people share searches?** Yes, by mail and chat, and they keep some for months. So the address has to hold the search, and old links have to be treated with care.
- **How exact must the numbers be?** An exact 0 and small numbers matter, because people act on them. Nobody needs to know whether it is 38,412 or 38,000.
- **What does the line carry?** A desk has a fast one. In the cellar a request takes half a second before the first byte is here.
- **How many values does one person choose?** Usually one to five. Now and then a whole group, such as all workshops, or a list of 200 inventory numbers from a spreadsheet.
- **Do people act on the rows?** They open one object at a time. If they moved many objects at once, old rows on the screen would be dangerous, and the page would have to empty the table.

# Architecture

There is one query. It holds the search words, at most one condition for each filter, and the sort order. The page reads its filters from it, the address is its text form, each request carries it, and a saved search is a name together with a query. A new filter therefore needs a new kind of condition and no second model.

The address leads. A click builds a new query, writes it into the address and calls the function that shows a query. It has to call it itself, because pushState and replaceState fire no event. Back, a pasted link and a saved search end in the same function. It aborts requests for other queries, takes the list of this query from memory or starts an empty one, and asks for what is missing: rows, if fewer than three screens are left below, and the total.

A list belongs to one query. It keeps its rows, its next cursor, its total and its running request. A part of rows joins a list only if it was asked for the query of that list and for the cursor that is next there. These two comparisons are enough. A part that comes late goes to the right list, a part that comes twice is ignored, and a gap cannot appear. Aborting is a help on top: it frees a weak line at once, but the result would be right without it.

The hard case is A, B and A again, with a late reply of the first A. Its query is the right one, so the query alone would let it in twice. The cursor decides. If list A is still at that cursor, the rows are the right next ones, and the second reply is refused. If list A has gone on, or was thrown away and starts anew, the late part does not fit and is dropped. This works because the cursor names the last row and not a count: the same cursor always stands for the same place. The mark for a running request is the AbortController itself, so a late failure of the first A cannot show a Retry button while the second request is running.

The page knows which list is on the screen. Between a change and the first new rows this is not the list of the query, and then the rows are gray. After several quick changes the gray rows are still those of the last list that was really shown.

Lists are kept for the last five history entries, not for the last five queries. Otherwise five makers ticked in one visit would push out the very list that Back needs. The five minutes start when the person leaves a list, so a list that was read for ten minutes is still there. The top row belongs to the history entry and is stored in its state, because the same query can stand in two entries.

While the first part of a new query is on its way, the table keeps the old rows in gray, and they cannot be opened. The status line says "Searching" in place of the total, and the table is marked with aria-busy, because gray alone tells a screen reader nothing. If the request fails, or nothing has come after ten seconds, the gray rows go, because they are not the answer to the question in the address. The message with the Retry button takes their place.

One visit to a filter makes one entry in the browser history. The first change in the dropdown adds the entry, and later changes in the same visit replace it; the same holds for letters in the search field. Closing the dropdown or pressing Back ends the visit, so the next change never replaces an old search. So Back takes back a decision and not a letter. Letters that still wait for their pause belong to the next click; Back drops them, or the timer would write a new entry and cut off Forward.

An address over 2,000 characters is replaced by a short key. Browsers take longer ones, but some servers and mail programs may not. The browser makes the key from the query with a digest, which is asynchronous and needs HTTPS, so the address changes a moment after the click. Storing the same query twice does no harm. If storing fails, the page tries again and says that the link does not work for others yet. The service keeps these queries for good, because people keep links. Conditions without values are removed and spaces around the words are cut, so one query has one address. In the address a rule is written as its letters with a star, exceptions follow with a minus, and years are written as 1890-1910.

The rows come with POST requests, because a query can be long and the address of the page is not the address of the request. The price is that the HTTP cache does not help; the lists in memory do this work.

# Tradeoffs

**Filtering on the server versus in the browser.** The browser answers at once and without a request. It gives a right answer only when it has all rows, when the change can only remove rows, and when the row alone can decide as the service does. Search words read the full description, which a row does not have. A place filter reads a tree: the row names its shelf, but not the room above it. A rule such as "all with workshop" is decided by the service. All three always go to the server. The shortcut is a second implementation of a filter, so keep it to exact comparisons of ids and numbers.

**Search on the server versus all names in the browser.** Loading 190,000 names once would make each key press fast and would work without a connection. It costs 36 seconds on the weak line, a copy that has to be kept up to date, and the numbers beside the options would still come from the server. For the 800 materials the answer is the other way round.

**At once versus with a button.** With a button that names the total, three changes cost four requests in place of six, three totals and one part; without the number it is two. But the first two changes are blind, and the service can carry 12 requests a second, or perhaps 30 with dropdowns and scrolling. On a phone, where the filters cover the table, a button with the total is better, because nobody can see the rows meanwhile. It is also better for people who always set five filters in a row.

**Gray rows versus an empty table.** An empty table is honest, but the page changes twice. Gray rows change once and have to be marked well: gray, not to be opened, and with a word in the status line. Gray bars of the same height keep the place, too, and nobody can take them for the result. They are the better choice when the first rows often take seconds.

**Exact counts versus about.** An exact count over half of the catalog costs more than the first rows, and it is old a minute later. The page counts exactly up to 10,000 and rounds above. An option is never hidden because of a rounded number, and only an exact 0 moves it to the end.

**A rule versus a list of ids.** "All makers with workshop in the name" as 9,120 ids would add 100 kB to each request and could not stand in an address. As a rule it is one word. The price: the result can change tomorrow, when a workshop is added or a maker is renamed. The button therefore names the rule and not a number of makers, and a saved search says that it holds a rule. A second rule, such as "studio", stands beside the first one. An option that is taken back leaves the ids and enters the exceptions of each rule that it fits. A person who wants exactly these makers has to choose them one by one or export the list.

**A combobox versus a list of checkboxes.** The combobox keeps the focus in the field, so people type and choose without moving. The ARIA guide describes it for one choice; with several, the list needs aria-multiselectable, and aria-selected marks the chosen options and not the active one. It needs tests with the screen readers of the tablets, where people swipe and have no arrow keys and no Escape. While an input method composes a letter, Enter belongs to it. If these tests go badly, a search field above plain checkboxes is the safer form, with more Tab stops.

# Failure Modes

**A part of the old rows arrives late.** After an abort the download ends, and the body rejects. An abort is not a failure and shows no Retry button. A part that had been read before the abort still joins its own list. The table does not change.

**Several quick changes.** Each change aborts the requests of the one before. Only the last reply is shown, and the gray rows stay until then.

**The list is no longer in memory.** Five minutes after she left it, or after five other history entries, Back loads the first part again and starts at the top. The same happens after a reload. Opening an object and coming back is the most frequent Back on such a page and follows the same rules.

**Options arrive late.** "ad" is asked, then "adl", and the reply to "ad" comes last. Options carry the letters and the query they were asked for, and others are thrown away. When comparing, the filter of the dropdown itself is left out of the query, because its own changes do not change its numbers.

**A short or a shared name.** "Li" stands in thousands of names, and eighty people can have one name. Exact names come first, and the letters are also looked up in town and years, so there is always something more to type. One Chinese character is a whole name; the limit of two letters is for alphabets.

**The tree of places.** A level is loaded 50 places at a time, and letters find the rest, each with its path. "The cellar, but not shelf 12" cannot be said; if people need it, a place condition gets exceptions like a rule.

**A maker was merged or deleted.** Catalogs merge double entries all the time. The request for names returns the new id for a merged maker, and the page corrects the address in place. With the old id the service would find nothing, and if both makers were chosen, the new one stands there once. A deleted maker keeps its condition and says so, because dropping it would show more objects than the person asked for.

**A link names a filter that the page no longer has.** The page keeps the names of removed filters. It names the missing filter and waits, because a wider result that looks like the old one is worse than a question. Parameters that were never filters are ignored, because mail and chat tools add their own.

**A key that the service does not know.** The page says that the search was not kept and asks for no rows. All 640,000 objects would be a wrong answer.

**The total fails.** The rows stay, and the number is missing. A complete list knows its own total.

**Nothing is found.** Only then the page asks for the number of objects without each condition and without the words. That is one count for each, and each count may stop at 10,000. With every change it would be up to 15 counts for a number that is almost never shown. An option with an exact 0 already warns before the click; the usual way to an empty table is a search word, which has no number. If every count is 0, only removing two or more filters helps, and the page says so.

**A colleague moves an object while the rows are loading.** The cursor names the last row by its sort value and its id, so no other row is skipped. A row that moves behind the cursor can come a second time; the page keeps one row for each id and takes the newer one.

# Metrics

Track the time from a click to the first rows of the new query, by line and device, because this number decides between at once and a button. Track aborted requests for each change, searches that find nothing and which suggestion people press, how often Back finds its list in memory, dropdown searches without a choice, and links with a missing maker or filter. Read the length of the addresses once a month: many short keys mean that people paste lists, and that the filter for numbers needs more room.

# Rollout

Start with the query, the address and three short filters over the server, with parts of rows and the total. Test the late part and the Back button in this first step, because everything later relies on them. Then add the maker filter with its search, names for ids and the keyboard, and let people with a screen reader try it. Counts, rules such as "all with workshop", the pasted list and saved searches come next. The shortcut in the browser comes last, if the measured times ask for it. Keep three tests in every step: a part of the old query never reaches the table, a deleted maker never widens a result, and one query has one address.
