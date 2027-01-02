---
title: "Design a Link Shortener: Form, Redirect and Click Counts"
slug: "link-shortener-front-to-back"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for system design rounds that go from a form in the browser to the reply of a server"
intent: "Teach a concrete answer for a link shortener whose addresses are printed: what the form checks, a random code whose length follows from typing mistakes, a redirect that no browser keeps, counts without tracking, edits that cannot replace each other unseen, and a stop for a harmful domain."
target_words: 1500
primary_keyword: "url shortener system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design a link shortener for a city office. About 400 people turn long web addresses into short ones and print them on posters and letters, also as QR codes. Paper on a wall cannot be corrected. Walk through the form, the short code, the function that makes it, the redirect and the click counts. Then follow one poster: its target page moves while two people edit the same link. Close with a target that turns harmful."
constraints:
  - "A printed address is never given to another link."
  - "People who scan a code are not followed."
  - "The form works with a keyboard and a screen reader."
expected_decisions:
  - "Keep the code for good and let only its target change; a code never passes to another link."
  - "Draw the code at random and let a unique index in the database refuse one that is taken."
  - "Redirect with a 302 that no browser keeps, so that a new target and every scan come through the service."
prerequisites:
  - "HTTP redirects"
  - "Cache-Control"
  - "Clipboard API"
core_skills:
  - "Codes for print"
  - "Redirects and browser caches"
  - "Repeated requests"
  - "Two editors, one record"
guided_mock: false
evaluation_must_cover:
  - "The target changes, the code never does."
  - "Each scan asks go.example again."
evaluation_strong_signals:
  - "The code length follows from wrong typing."
  - "A late save shows both changes."
evaluation_expert_stretch: "Explain why a 410 needs no-store, too."
evaluation_red_flag: "A 301 on a printed poster."
notes_for_conversion:
  - "Practice version of the last technical round in a February 2025 account of a senior (UI) loop on LeetCode Discuss, read in full on 2027-01-01. Only the kind of question is taken over: a link shortener with both its sides, browser and server, and its shortening function. The city office, the posters, the people, the numbers, the order of the topics and all wording are ours."
  - "Keep the database, its backups, the sign-in and the printing behind the contract. The page owns the form, the code, the redirect with its cache header, the counts and what happens when two people edit one link."
  - "This is a Premium page: description, preview, candidate prompt, constraints and teaser name the topics and not the rules. A regression test holds them to that."
  - "Stay clear of the neighbours: resilient-checkout-payment-flow teaches idempotency keys in depth, help-center-publishing teaches caches at the edge and how to empty them, infinite-scroll-list teaches cursors, admin-user-management-console teaches roles. The first two are free and are linked."
  - "The short host and all other hosts are names under .example, so no real service is named. Do not add the names of real link shorteners, and do not bring in the large numbers of links and redirects that other texts use. Our numbers are small on purpose."
  - "Run in Chromium 159.0.8154.112: each status was opened three times in new tabs of one context, and the server counted. Without a cache header 301, 308 and 410 made one request, and 302, 307 and 404 made three. With no-store or no-cache all made three, and the third open followed a changed target."
  - "Run in Node 22.24: the function of the page, 200,000 codes with each letter within 1.1 percent of the same share; five draws when every code is taken; one try in small letters for a chosen ending. 40 times 150,000 random codes gave 23.25 clashes on average, the formula says 23.3. 150,000 links with made-up targets took 31 MB, or 206 bytes for each."
  - "The rules were played through in a model that implements the contract of the page (Store and LinkService): 300 random runs of 35 minutes with five people in two departments, the web team, lost requests and replies, second tries while the first one still runs, saves that others see up to 262 seconds late, clocks that differ by up to two minutes, redirect servers that restart from an old copy, a service that is down for a while, two stopped domains, a stopped link on a shared site, a stop that is taken back, and pages in between that stay open for up to 90 seconds. The hour of the full read was shortened to ten minutes. 15,817 links, 8,313 edits, 2,833 refused edits, 413,924 scans, no fault. 22 rules were switched off one by one, among them the look for the request id after a clash, small letters, compare and write in one step, the minute before, the time of the service, the full read, the stop as a record of its own, the whole list of stops in each reply, the whole domain, the tap that asks again and the id for the sums of scans. Each time a check failed."
  - "The address rules were run with 35 inputs, among them addresses with a port and no scheme, with an address in the query, with a name before an @, with a letter of another alphabet, with a number that means an address inside the office, and with hosts under a stopped domain."
  - "In Chromium 159 Enter in a text field gave the events change and submit and no blur, and a check that pulls the focus back on blur held the person in the field over four presses of Tab. A check letter was tried with 3,240,000 single wrong letters, and all were caught; 6.5 percent of the swaps of two neighbours were not. 20 times 150,000 links with five random letters gave 655 clashes on average. One Node process with 150,000 links in memory answered about 3,000 redirects a second on a busy machine, with a new connection for each."
  - "Checked through search results on 2027-01-01, because the sites of MDN and the RFC Editor could not be opened from the working machine: 301 and 308 can be cached by default, 302 and 307 cannot; 410 can be cached by default (MDN); RFC 9110 calls 410 likely to be permanent and lets a cache keep a 404 and a 410 without a header (text seen in a copy on another site); 301 and 302 allow a change from POST to GET, 307 and 308 do not (RFC 7538); Safari can reject a write to the clipboard after an awaited call (WebKit bugs 222262 and 244812). The sizes of the QR codes were worked out by hand from the capacity tables of the standard as we remember them, and stand only in this draft."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a system design answer for a link shortener that starts at the form in the browser and goes on to the code, the redirect and the click counts."
reader_promise: "The reader can explain which addresses the form refuses, how long a short code is and why, what each redirect status means for the cache and the counts, and what happens when two people change one link."
unique_angle: "Every decision follows from paper: a short address on 300 posters cannot be corrected, so follow one poster whose target page moves while two people of the city office edit its link."
what_this_adds_beyond_basics: "Codes, a redirect and a counter are only the start. The page looks at what paper changes: why a browser must not keep the redirect, why the length of a code follows from typing mistakes, what a form does after a lost reply, what the second of two editors sees, and how a harmful target is stopped."
competitor_query: "url shortener system design"
competitor_takeaways:
  - "Most texts start with very many links a month and go on to counters, base 62, caches and sharding."
  - "They agree that a permanent redirect hides later clicks and that clicks are counted apart from the redirect."
competitor_gaps:
  - "Few say anything about the form: refused addresses, a lost reply, a taken ending, copying."
  - "Few ask what happens to a printed address when its target moves, or when two people change it at the same time."
sources:
  - "https://leetcode.com/discuss/post/6402515/"
  - "https://www.rfc-editor.org/rfc/rfc9110.html"
  - "https://www.rfc-editor.org/rfc/rfc9111.html"
  - "https://datatracker.ietf.org/doc/rfc7538"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API"
  - "https://bugs.webkit.org/show_bug.cgi?id=244812"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This link shortener system design exercise is set in the office of a city. About 400 people there put short addresses and QR codes on posters, letters and signs, for swimming courses, road works and elections. Most answers to this question start with a huge number of links. Here the number is small, and the hard part is the paper: what is printed once cannot be corrected, and the pages behind it move all the time.

Candidate prompt: Design a link shortener for a city office. About 400 people turn long web addresses into short ones and print them on posters and letters, also as QR codes. Paper on a wall cannot be corrected. Walk through the form, the short code, the function that makes it, the redirect and the click counts. Then follow one poster: its target page moves while two people edit the same link. Close with a target that turns harmful.

The scope goes from the form to the reply that a phone gets. The link service is given as a contract. Its database has to keep codes and request ids unique. The database product, its backups, the sign-in of the staff and the printing are out of scope.

# Clarifying Questions

- **How many links?** About 30 on a working day, so 7,500 a year and 150,000 in 20 years. All of them fit into the memory of a small server.
- **Are the addresses clicked or typed?** Both. Many people scan the QR code, some type the address from a poster, and some hear it on the phone. So the code has to survive a human eye and a human finger.
- **How long does paper live?** A poster hangs for weeks, a sign at a park for ten years. So nothing is ever deleted, and a code is never used again.
- **How exact must the counts be?** Good enough to compare two posters. Nobody is paid by the click.
- **Who creates and edits links?** Only signed-in staff create them. Only the department that owns a link edits it, because a new target behind 300 posters does more harm than a new link. The web team, which looks after go.example, may edit every link. It also stops links and domains, and it moves a link to another department.
- **May the service follow people?** No. The city wants numbers and not persons.

# Architecture

There are two hosts. The staff work on one, with sign-in, a form and a list. Readers come to the short one, which knows only codes. Without a code it shows its start page, where readers report a harmful link. This has two advantages. A chosen ending can never take the place of a page, because the start page has no ending, so no list of reserved words is needed. And the cookie of the sign-in is never sent to the host that everybody calls.

One service writes the record of a link. A link has a code, a target, a name for the staff, a state, an owner and a version. The code never changes. Everything else may change, and each change makes the version one higher. Sums of scans are kept apart from the record, one for each link. If a scan changed the version, every open form would be refused for a reason that nobody can see.

Codes have only small letters. The form, the service and the redirect make capitals small, because people type what they see on a poster, and some QR codes hold the address in capitals. An ending may use a to z, digits and hyphens. Letters such as ü are refused, since they arrive in several spellings.

Two redirect servers answer the phones. Each keeps all links in memory: 150,000 links take about 30 MB, measured in Node with made-up targets of 60 characters. Every two seconds each one asks what has changed, and it sends only one question at a time. The service puts its own time into the reply, and the next question goes back to one minute before that time. So the clock of a redirect server does not matter. The minute is there because the time of a change is written before the change becomes visible to others. Asking twice for the same minute does no harm, since a server takes a link only if its version is higher than the one it has.

A minute is a guess, and a save can be later than that. So each server reads all links once an hour and after each start, and replaces its whole copy. At 30 MB this costs nearly nothing. The service gives its time as the moment in which it began to read, or a change made during a long read would be missed. The full read repairs three things at once: a save that came later than a minute, an old copy on disk, and a database that came back from a backup with lower versions. In the worst case a change is an hour late, and not late for ever.

An hour is too long for a stop. So a stop is not a change of a link. It is a record of its own, for one link or for a domain, and each reply to the redirect servers brings the whole list. It is short, because there are few stops in a year. A stop that becomes visible late comes with the next reply. The list of trusted domains travels in the same way. The copies need only the code, the target, the state and the version of each link.

A new link works at once. If a code is not in memory, the server asks the service for it before it says 404. Otherwise a person who makes a link and tries it in the same second would see an error. A limit on unknown codes for each network address keeps people from trying codes by the thousand, and it protects the database behind this question. These addresses stay in memory for a minute and are not stored.

The form does not show a short address before the service has saved the link. Other lists can show a new row at once and correct it later. Here somebody could copy the address into a print job in that second.

Creating carries a request id that the browser makes when Create is pressed for the first time. The database keeps it beside the link, and it is unique. After a lost reply the form sends the same id, and the service finds the link that it has already made. Looking for the id first is not enough. After ten seconds without a reply the first request may still be running, and the second one sees nothing of it. Then the second insert waits until the first one is through, and it breaks both unique indexes. The database reports one of them, and it may be the one of the code. So after any clash the service looks for the request id first and returns its link. Without this rule a second try for the ending "swimming" can be told that the ending is taken, by its own link. A change in the form makes a new id, because the request is another one. Then two links can exist, and the list shows both.

An edit names the version that the form was opened with. The service compares and writes in one step, so two saves in the same moment cannot both pass. If the link has changed since, the service refuses and sends the newest one. The form now has three sets of values: what it loaded, what the person typed and what is saved now. A field that only the person changed keeps the typed value. A field that only the other person changed takes the saved one. If both changed it to the same value, there is nothing to ask. Only if both changed it to different values, the form shows both and waits. Nothing is saved until the person presses Save again, this time with the newest version.

The reply to a scan is a 302 with `Cache-Control: no-store`. In Chromium 159 a 302 without that header is asked for again as well. The header is there for a proxy, or for a server setting that adds a lifetime to every reply. It is also needed for the 410 and the 404, which the standard allows a cache to keep without being told.

A server counts after the reply. It sends its sums every ten seconds, and each parcel has an id. If the reply is lost, the same parcel goes again with the same id and counts once. Known bots, HEAD requests and requests that a browser sends ahead get their reply but do not count. An address that was typed counts like a scan. The server reads the browser name to find known bots, and does not store it. It stores no day and no kind of device, because nothing on the page needs them. Other servers of the city, such as a load balancer, must not keep an access log either. We cannot speak for the phone company or for the target page. Below ten the service sends only "under 10", because a link may be printed for one household. The exact number never reaches the browser.

# Tradeoffs

**302 versus 301.** Without a cache header, Chromium 159 kept a 301, a 308 and a 410: three opens made one request. It asked again for a 302, a 307 and a 404. With no-store, all six were asked for three times. So a 301 with no-store would also work in this browser. It still promises that the target stays, and search engines may put the target in the place of the short address. A 307 is as good as a 302 here. The two differ only for a POST: a browser may turn it into a GET after a 302, and must not after a 307. Nobody sends a form to a poster.

**Random versus counter versus hash.** A counter needs no check for a clash, and its first codes are very short. But codes that are in use then stand side by side. A wrong last letter nearly always opens another link, and a reporter can open tomorrow's poster today by adding one. A hash of the target looks clever, because the same target always gets the same code. But two posters need two codes, and a target changes later. A hash that is cut to six letters also clashes as often as a random code, so the check is needed anyway.

**Six characters versus five or seven.** Five characters have room for 17 million codes, a hundred times more than needed. The reason for the sixth is the finger of the reader. After 20 years a wrongly typed code of five characters is another link in 1 of 115 cases, with six in 1 of 3,213. The other way is a check letter. Five random letters and one that is computed from them are six characters, too. With the weights 1, 3, 5, 9 and 11 this letter catches any one wrong letter and about 19 of 20 swaps of two neighbours. Any other wrong code still hits with 1 in 3,213. For wrong typing this way is never worse. It makes about 650 clashes in 20 years instead of 23, but a clash only means a new draw. The real price is guessing: whoever knows the rule tries only codes that fit it, and one of 115 is a link, not one of 3,213. We keep six random letters because of this, and because the function stays short. Where a wrong page does harm, such as on a medicine, the check letter is the better choice.

Why are there 23 clashes? 150,000 links make 150,000² ÷ 2 pairs. Each pair is equal once in 481,890,304 cases. The division gives 23.3.

**28 characters versus 62.** Capital and small letters together would make the codes shorter. But nobody can say on the phone whether a K is a capital, and c and C look the same on a poster. Vowels are out because six letters with vowels spell words, and some of them are rude. The y stays in, so a word such as rhythm is still possible, but hardly ever drawn. In capitals the whole address can go into a QR code in a denser form. `HTTPS://GO.EXAMPLE/K7M2XP` has 25 characters. At error correction level Q it fits into 25 by 25 squares; in small letters it needs 29 by 29. At level M both need 25 by 25.

**One link for each target versus one for each request.** One link would keep the list short. But the school and the pool could not change their targets apart, and nobody could say which poster works. The form shows the links that exist, so a person who only forgot the address can copy it.

**A page in between.** It tells the reader where the link goes, which a QR code on paper does not. It costs a tap, and people get used to pressing Continue. So it is kept for hosts that the web team has not checked. The redirect servers hold the list of trusted domains. When the web team adds one, the page in between goes away for all its links, and no link changes. The page is sent with no-store, too. Its button asks go.example again and does not lead to the target directly. So the tap counts as the scan, and a stop also reaches a page that is already open. It shows the host in the form that the browser uses for other alphabets, such as xn--pple-43d.example, because a letter of another alphabet can look like an a.

# Failure Modes

**The database is down.** The redirect servers go on with what they have. After a restart they read their last copy from the disk. They cannot know whether a code that is missing there is new, so the reply is a 503 with "try again" and not a 404. The form says that saving is not possible and keeps the typed text. No link can be stopped in that time. The sums of scans wait in memory, so a crash in this hour loses more than ten seconds. Normally a crash of one server loses half of 25 × 10 scans, about 125, or all 250 if the other server is down.

**One redirect server does not get changes.** It goes on with old targets, which is right for almost every link and wrong for the one that has just changed. After 30 seconds an alarm goes off and the other server takes all scans, but only if that one still gets changes. If the database is down, both go on.

**The reply to an edit is lost.** The second try names the old version and is refused. The form looks only at the fields that this person has changed. If the newest version holds all of them, the first try has worked, and the form says so, also if somebody else has changed another field after that. In every other case the comparison of fields from above does the rest. The form always says who saved last and when. Without this, one case would be silent: the first try was saved, somebody has put the old target back since, and the comparison sees no other change.

**The target is gone.** A nightly check opens the targets and writes to the department if one answers with an error. 150,000 links in a day are 1.7 a second; in an hour they would be 42. The check does not see an old address that now leads to a start page. The addresses come from people, so the check runs outside the network of the city. Inside, somebody could use it to reach machines that are not public.

**The target turns harmful.** The usual way is not an attack on the service. A club gives up its domain, and somebody else buys it. The page still answers, so the nightly check sees nothing. Readers report it on the start page of go.example, staff report it in the list, and a list of harmful sites may know it. A report stops nothing by itself, or anybody could switch off a poster. The web team looks first.

It then stops the domain and not only one link, because whoever buys a domain gets every host under it. www.club.example and shop.club.example are stopped with club.example. On a site that many people share, such as one for online forms, this would close hundreds of good links. There the web team stops only the one link.

A stop is a record of its own. Changing each link would leave a gap: a new link is checked, then the domain is stopped, then the new link is saved as live, and nobody looks at it again. With the record the redirect servers compare each target with the list, so this link is stopped, too. Normally each scan gets a 410 two seconds later, with a page that explains it, and the owners get a mail. It takes longer if a redirect server gets no changes, and while the database is down no stop can be saved.

Only the web team opens a stopped link again. An edit by the owner is refused, or a stolen account could send the link to the next bad page. The owner sends a new address, and the web team puts it in. A wrong stop is taken back, and then all links are as they were.

**The link has ended.** The reply is a 410 with the message of the department, such as "The course is over, the next one starts in May". The code stays taken for good. Without no-store, a browser that has seen the 410 could go on showing it after the link is live again.

**A code is typed wrong.** The page shows what was typed, large and in a field, and says that codes have no vowels, no l, 0 or 1. It does not guess what was meant.

**The address field.** The form reads the address when the person leaves the field, so nothing changes under the cursor. Enter sends a form without leaving the field, so the form reads the address then, too. A message never pulls the focus back when the person only leaves the field: with Tab nobody would get out of it. Only Create moves the focus to the first wrong field. The rule for a missing scheme looks only at the start of the text, because a target can hold another address after a question mark. `javascript:alert(1)` and `data:text/html,hi` get https:// in front and are then no addresses. `javascript://pool.example/%0aalert(1)` is refused, because its scheme is not http or https. `mailto:` with an address turns into a name before an @. A host without a dot is refused, and a dot at the end of the host is removed before it is compared with go.example. Names and numbers that only work inside the office are refused, too, because they open at the desk and fail on every phone. If the person pastes a second address while the links to the first one are still looked up, the older reply is dropped. Each of these was run.

# Metrics

Count the scans that end at a target with an error, and the minutes until the link is corrected. Count unknown codes, because many of them on one day mean that a poster has a printing mistake. Measure the time of the redirect at the slow end, since each scan pays it before the real page starts. Count the minutes from a report to a stop. Count refused edits and how they end, second tries of a create, and links that were made although the form showed an older one.

# Rollout

Start with one department, the form, random codes, the 302 and an edit with versions. These cannot be added later without trouble: a printed 301 or a code that was used twice stays in the world. Then add the second redirect server, the counts and the nightly check. The page in between, the reports and the stop for a host come before the second department, because more people bring more hosts. Chosen endings come last, since they start arguments about good names. Keep four tests in every step: a second try makes no second link, a late save is refused, an ended code is never given out again, and a phone that scanned yesterday gets today's target.
