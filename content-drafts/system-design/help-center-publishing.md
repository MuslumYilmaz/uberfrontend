---
title: "Design a Help Center: A Few Writers, Many Readers From Search"
slug: "help-center-publishing"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for mid-level system design rounds on content sites, blog platforms and content management systems"
intent: "Teach a concrete answer for a site that few people write and many read: finished pages built at publish time, a rule for the pages one change renews, the order of storing and purging, addresses that outlive a title, a clear fallback for a missing language, and failures that stay away from the reader."
target_words: 1300
primary_keyword: "content management system frontend system design"
status: "converted"
content_schema_version: 2
target_level: "mid"
timebox_minutes: 15
candidate_prompt: "Design the web frontend of a help center for a bicycle sharing service. About 40 people write 3,000 articles in five languages, and most readers come from a search engine or the app, often on a phone. Walk through how an article becomes a page and how a correction reaches readers within a minute. Then cover drafts and review, a renamed article and a missing language. Close with what happens when one part fails at a peak of 20,000 readers a minute."
constraints:
  - "Reading works without JavaScript."
  - "Old links still help after a rename or removal."
  - "An outage of the writing app never reaches readers."
expected_decisions:
  - "Build finished pages when an article is published, and renew every page that showed it before or shows it now."
  - "Store new files first, purge (delete) old copies second, and number the publishes so that a slow job cannot win."
  - "Put an id in every address, and show a marked English text where a translation is missing."
prerequisites:
  - "HTTP caching"
  - "Static and server rendering"
  - "Semantic HTML"
core_skills:
  - "Pages built on publish"
  - "Cache purging"
  - "Versions and approvals"
  - "Lasting addresses and language fallback"
guided_mock: false
evaluation_must_cover:
  - "Readers open finished pages, not an app."
  - "A publish also renews languages, lists and search."
evaluation_strong_signals:
  - "New files are stored before old copies are deleted."
  - "An approval belongs to one version."
evaluation_expert_stretch: "A late build never replaces a newer page."
evaluation_red_flag: "Rebuilding the whole site for one correction."
notes_for_conversion:
  - "Practice version of the frontend design round in a July 2025 SDE 2 Frontend account on LeetCode, read in full on 2026-12-29: a platform on which a few people publish articles and many people read them. Only the kind of question is taken over. The help center of a bicycle sharing service, the people, the numbers, the 08:12 story, the order of the topics and all wording are ours."
  - "Left out on purpose, because the account lists them: news articles, Markdown files as the store, SQL against NoSQL, the sitemap, sign-in tokens and an estimate of readers, articles and storage as a topic of its own."
  - "Keep the content service, its storage, sign-in and the search engine behind contracts. The page owns the reading side, the writing app's rules and what happens between publish and phone."
  - "Stay clear of the neighbours: news-feed-timeline teaches a personal feed, hotel-search-page-frontend a results page, admin-user-management-console roles and a large list, multi-step-form-autosave saving while somebody types. Theory pages on HTTP caching, CDN layers, server rendering and head metadata are left to stand; this case uses them as given."
  - "Facts were checked through search results on 2026-12-29, because the sites of Fastly, MDN and Google could not be opened from the working machine: purge twice and store before purging (Fastly), purge by tag with Cache-Tag or Surrogate-Key (Cloudflare, Fastly, CloudFront), stale-if-error (RFC 5861), CDN-Cache-Control (RFC 9213) and the headers that some CDNs use in its place, 308 and 301 cacheable by default (RFC 7538, RFC 9110), hreflang and canonical for untranslated pages, no redirect by browser language (Google), Language of Parts (WCAG 2.2)."
  - "The metadata carries no sources field, because the company guide names no source on its page; the account stands in editorial.companyEvidence and at the top of the sources below."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a blog platform, help center or content management system with few writers and many readers."
reader_promise: "The reader can explain why pages are built at publish time, which pages one change renews, in which order files are stored and copies purged, and what readers see when a language is missing or a build fails."
unique_angle: "Follow one correction at 08:12 through seven pages in five languages, second by second, with one language that fails to build and tabs that are already open."
what_this_adds_beyond_basics: "Goes past the choice between static pages and server rendering to what follows from it: which pages a change touches, why the new files come before the purge, how a slow job is kept from bringing old text back, why the browser and the edge get different lifetimes, and what a reader of a missing or broken language sees."
competitor_query: "content management system frontend system design"
competitor_takeaways:
  - "Public answers for blog and content platforms agree on drafts with versions, a publish workflow, a cache in front of the readers and an invalidation on publish."
  - "Explainers on static generation and server rendering agree that content read by many and changed by few fits pages made ahead of time, and name stale pages and long builds as the price."
competitor_gaps:
  - "Few say which pages one publish renews, so lists, borrowed translations and language links are left with old text."
  - "The order of storing and purging, a build that finishes late, a tab that is already open and a single language that fails are rarely followed to what the reader sees."
sources:
  - "https://leetcode.com/discuss/post/6948180/okta-sde-2-frontend-interview-experience-ex20/"
  - "https://www.rfc-editor.org/rfc/rfc9213"
  - "https://www.rfc-editor.org/rfc/rfc5861"
  - "https://www.fastly.com/documentation/guides/full-site-delivery/purging/purging-best-practices/"
  - "https://developers.google.com/search/docs/specialty/international/localized-versions"
  - "https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html"
  - "https://developers.cloudflare.com/cache/how-to/purge-cache/purge-by-tags"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This content management system frontend system design exercise is set at a bicycle sharing service. Its help center has 3,000 articles in five languages, written by about 40 people. Most readers arrive from a search engine or from a link in the app, often on a phone next to a bicycle that does not open. The question behind it is a common one: a few people publish, very many people read, and a change has to reach them quickly.

Candidate prompt: Design the web frontend of a help center for a bicycle sharing service. About 40 people write 3,000 articles in five languages, and most readers come from a search engine or the app, often on a phone. Walk through how an article becomes a page and how a correction reaches readers within a minute. Then cover drafts and review, a renamed article and a missing language. Close with what happens when one part fails at a peak of 20,000 readers a minute.

The scope is the reading side, the rules of the writing app, and everything between a publish and the phone: which pages are built, where they are kept, how old copies disappear and what an address means. The content service, its storage, sign-in for writers and the engine behind the search box stay behind contracts. Payments, accounts and a chat with support are out of scope.

# Clarifying Questions

- **How fast must a correction arrive?** Within a minute for a new visit. In a disturbance a wrong step sends people the wrong way, so waiting for a nightly build is not an option.
- **Is the page the same for everybody?** Yes. No name, no account data and no cookie changes it, so one copy can serve all readers.
- **What happens to an article without a translation?** The reader gets the English text inside a page in the chosen language, with a notice. An empty page or a silent switch to another language would be worse.
- **May an address change?** The words in it may, the id may not. Links stand in search engines, chats, printed stickers and old versions of the app.
- **Who may publish?** Writers save, a second person approves one version, and only that version can go live.
- **Must reading work without JavaScript?** Yes. Search and the vote work as plain forms; scripts only add comfort.

# Architecture

Two sides share finished files (pages, images, CSS) and search entries, and nothing else. On the writing side stand the writing app, the content service and the publish job. On the reading side stand the edge and the phone. The page store lies between them. If the writing side stops, new publishes wait, and readers go on with the pages that are already finished.

A publish is one transaction in the content service: check the approval, move the live pointer, write a job. The builder notes for each page which texts it uses, by language and id. From these notes and the new state the job takes every page that used the text before or uses it now. A note by article alone would be too wide: a correction in English would then renew the German, French and Spanish topic lists as well. A page that the notes miss stays old, because the store itself still holds the old file; no purge and no lifetime helps there. That covers a first translation, whose siblings have to link to it, and an article that is taken away, whose lists have to lose it. In the example this makes seven pages: five article pages and two topic lists. The German, French and Spanish pages belong to them, because their warning depends on the English text.

The job builds the page of the changed text first. It tries again after a failure. As long as it fails, nothing else goes live, because the other pages would point to text that is not there. Then it stores the files, purges their copies at the edge, reads each page through one edge location to check it, and purges a second time once the edge's time limit for a fetch has passed. The second purge is for a request that left for the store just before the new file arrived and comes back with the old one. A job is finished only after that purge. If its worker dies, another one repeats the whole job, which is safe because the store accepts an equal number.

Publishes commit one after another, and each gets the next number at that moment. A number handed out before the commit would not do: a topic list built for a later number could then miss an earlier publish, and the right list would be refused. A job builds from what is live when it runs, so a later number always contains the earlier ones, and the store refuses a file with a lower number. Two publishes in a row can therefore finish in any order. A rebuild for a new design keeps the old numbers. The number stands in the page as well, where an open tab compares it with the current one and says that the page has changed.

The edge keeps one copy for each address, and every copy carries a tag with language and id. An address with other words gets a redirect to the right ones, an address without words gets the page at once, and one purge by tag covers them all. A copy filed under language and id alone would mix up the page and its own redirect.

# Tradeoffs

**Pages made ahead of time versus server rendering.** Rendering on request behind the same edge is close to this design, and for a site with pages per person it is the better choice. Here the difference is the miss: a page that is not at the edge would need the content service, so an outage would reach some readers. A page that fails to render has no old file to fall back on either, unless the purge only marks copies as old. The price of building ahead is the rule that has to name every page a change touches.

**A purge versus a short lifetime.** With copies that live for 60 seconds there is no rule and no purge, and nothing can get lost. But a copy fetched just before the new file arrives lives until second 64, and on average the old step stays for 34 seconds, about 11,000 loads at the peak. A life of ten seconds comes close, with about 3,000 loads, but the edge then asks the store six times as often, and most visits to a quiet page have to wait for the store. A purge takes more work and can get lost, so every copy also expires after five minutes. For a busy page that is one request in five minutes from each of 60 locations.

**Two lifetimes versus one.** A copy in a browser cannot be called back. The browser therefore asks on every new visit and gets a short 304 if nothing changed, while the edge may keep the page for five minutes.

**The English page versus the old page when a build fails.** Leaving the old page up is right for a typing error. For a wrong step it is not, so the address leads to the English page until the build works. The price is that Polish readers lose the Polish menu around the text for that time.

**Blocks versus free HTML.** Free HTML gives writers every option and gives the reader's browser every mistake, including a pasted script. A small set of blocks covers a help article, keeps headings in order and makes a new design possible without touching 3,000 articles.

# Failure Modes

**The writing app or the content service is down.** Every page stays as it is. Accepted publishes wait, because their jobs were written down in the same transaction. New ones are not possible.

**One language fails to build.** The others go live. If the old page shows a wrong text, the job stores a temporary redirect to the English page in its place; otherwise the old page stays. A German page with the old step gets a redirect too if it cannot be built, because it would stand there without its warning. Once it is built, it shows the old step under the warning: many readers prefer their own language, and the link is there for the new step. The job keeps trying and alerts a developer.

**The corrected page itself fails to build.** The old pages stay in every language. The job retries and then tells the writer. Version 8 still counts as live in the content service, so a topic list that is built meanwhile would show its date. The writer therefore corrects the text or goes back. Going back to the earlier version is a publish like any other, with a new number, so it cannot undo a newer one by accident.

**A location misses the purge.** Its copy lives until the five minutes are over. The check reads through one location only, so the measured time from publish to check does not prove all of them.

**The page store does not answer.** Fresh copies are served at once, without a question to the store. For an expired one the edge waits two seconds and then shows the old copy, for up to a day. A page without a copy shows a short error page.

**Two writers edit one article.** The second save names an older version than the current one, and the app shows what changed instead of overwriting it.

**A tab is already open.** No purge reaches it. When its reader comes back, a small request compares the publish number. If it is higher, a status message says that the page has changed, and a screen reader announces it without moving the focus. The message does not promise new text, because a new language link raises the number too. The check also runs when the page comes back through the Back button.

# Metrics

Track the time from publish to check for each page, failed builds by language and reason, pages that stand on a temporary redirect, visits to addresses that are gone, searches without a result, and the time until the text is visible on phones. Count votes per version of the text, so that complaints about a corrected step do not count against the correction. Compare the number of pages renewed per publish with the number of pages that readers report as old; a rule that forgets a list shows up there first.

# Rollout

Start with the reading side alone: build all pages once from the existing articles, compare them with the old help center, and move one language at a time. Keep the old addresses and answer each with a permanent redirect to the new one. Then add the publish job with its rule, tested with the seven pages of the example, a late job and a build that fails. Bring the writing app with versions, preview and approval last, team by team. Watch the time from publish to check before the first disturbance, not during it.
