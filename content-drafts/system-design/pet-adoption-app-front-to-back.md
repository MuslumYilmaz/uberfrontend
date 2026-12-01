---
title: "Design a Pet Adoption App from Front End to Back End"
slug: "pet-adoption-app-front-to-back"
family: "system-design"
tech: "frontend"
audience: "Frontend and full-stack engineers preparing for mid-level design rounds that walk an app from its screens to its back end"
intent: "Teach a frontend-first answer for a pet adoption app: search filters in the URL run by a search service, listing photos as sized CDN variants, an application draft saved per step with versions and a local copy, an idempotent submit that checks the pet, and the API boundary to the back-end services."
target_words: 1200
primary_keyword: "pet adoption app frontend system design"
status: "converted"
content_schema_version: 2
target_level: "mid"
timebox_minutes: 15
candidate_prompt: "Design a pet adoption app that people mostly use on their phones. They search for pets nearby, filter by species, age, size and how a pet gets on with children or animals, and browse listings with photos. Applying for a pet takes a form that can run to twenty minutes and must survive interruptions. Walk through the app from its screens to the API and the back-end services behind it."
constraints:
  - "Most visits come from phones on mobile data."
  - "A pet can be adopted while someone applies."
  - "An application takes several sittings."
expected_decisions:
  - "Keep search state in the URL and let a search service filter, sort by distance and page by cursor, cancelling stale requests and ignoring late replies."
  - "Serve each photo as CDN variants that the API names, with srcset, a reserved aspect ratio and lazy loading below the first screen."
  - "Save the application draft to the server at each step with its version, keep a local copy for a dropped connection, and submit once with an idempotency key that also checks the pet's status."
prerequisites:
  - "Responsive images"
  - "REST API design"
  - "Form state"
core_skills:
  - "Search and filter state"
  - "Responsive images"
  - "Resumable multi-step forms"
  - "Frontend and API boundaries"
guided_mock: false
evaluation_must_cover:
  - "Search filters live in the URL and run on the server."
  - "The application draft saves to the server step by step."
evaluation_strong_signals:
  - "Photos come as sized variants with reserved space."
  - "An adopted pet keeps the adopter's answers for another pet."
evaluation_expert_stretch: "Splitting adopter answers from pet answers for reuse."
evaluation_red_flag: "Downloading every listing to filter on the phone."
notes_for_conversion:
  - "Practice version of a Disney row on Taro: in a September 2019 full-stack software engineer loop in Canada, the engineering team manager's session asked for a walk through the design of a pet adoption mobile app from the front end to the back end. The design and wording are ours."
  - "Keep the company out of the case body; it appears only in meta.json sources and evidence."
  - "Keep the case frontend-first: the back end appears as services behind one API contract, named so the walk from front to back is complete, and none of their internals are designed."
  - "Stay clear of the neighbours: holds and prices belong to car-rental-booking-frontend, uploads to image-upload-preview, and component boundaries from a mock to ui-component-state-from-mock."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a pet adoption app, walked from the screens to the API and the back end."
reader_promise: "The reader can explain URL-owned search with server-side filters and cursors, listing photos from sized CDN variants, an application draft saved per step with versions, an idempotent submit that checks the pet's status, and the API boundary to the back-end services."
unique_angle: "Follow one adopter from a search on a phone to an application that starts on a bus, finishes on a laptop and outlives the pet it began with, with the API as the line between the screens and the services."
what_this_adds_beyond_basics: "Turns a front-to-back walkthrough into decisions a mid-level round can probe: where search state lives and who filters, how photos reach a phone on mobile data, how a long application survives a tunnel and a change of device, and what the app does when the shelter places the pet before the adopter submits."
competitor_query: "pet adoption app system design"
competitor_takeaways:
  - "Public answers for adoption and marketplace apps agree on a search with filters, listing pages with photos and an application form."
  - "Most of them spend their time on back-end tables and services and treat the client as a set of screens."
competitor_gaps:
  - "Few answers say how a long application survives interruptions or follows the adopter to another device."
  - "The race between a shelter placing a pet and an adopter submitting is rarely handled, though it is the most likely failure in the product."
sources:
  - "https://www.jointaro.com/interviews/companies/disney/experiences/software-engineer-canada-september-1-2019-no-offer-negative-3505625b/"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img"
  - "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API"
  - "https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/"
  - "https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html"
  - "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"
last_fact_checked_at: "2026-12-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This pet adoption app frontend system design exercise follows one adopter from a search on a phone to a submitted application. The round it practises was a session with an engineering team manager who asked for a walk through a pet adoption mobile app from the front end to the back end. The case keeps the frontend first and walks to the back end as far as the API contract and the services behind it. Everything past that one-line prompt is ours to decide and defend.

Candidate prompt: Design a pet adoption app that people mostly use on their phones. They search for pets nearby, filter by species, age, size and how a pet gets on with children or animals, and browse listings with photos. Applying for a pet takes a form that can run to twenty minutes and must survive interruptions. Walk through the app from its screens to the API and the back-end services behind it.

The browser-facing scope covers the search page and its filters, the result list, the pet page and its photos, saved pets, the application steps with their draft, submit and status, and accessibility on a small screen. Behind one API sit a search index, the listings shelters publish, an applications service and notifications; each back-end service stays a black box behind the API contract, and the shelter's own tools are out of scope.

# Clarifying Questions

- **Web or native?** A mobile-first web app, over the same API a native app would call. Most visits come from phones on mobile data.
- **How big is the catalogue?** Thousands of pets across many shelters, so search runs on the server with filters, distance and a cursor.
- **How long is the application?** Five steps: about you, home, household, experience and this pet. It can take twenty minutes and is rarely finished in one sitting.
- **Can several people apply for one pet?** Yes. A pet stays available while applications are reviewed, and once the shelter approves one family the pet is adopted.
- **Must people sign in?** Browsing and saving pets work without an account; applying needs one, because the draft must follow the adopter between devices.

# Architecture

Search state lives in the URL. Species, age, size, distance and good with children, cats or dogs are query parameters, so the back button and a shared link restore the search. The search service filters, sorts by distance and pages by cursor, and the phone never downloads every pet. A new filter cancels the request in flight with an [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController), and a late reply for an older query is ignored. Results end with a Show more button, and the result pages stay in memory by query key so that going back from a pet page lands on the same list.

Photos come from a CDN. The API names each photo's variants with their widths, alt text and aspect ratio, and the cards use srcset and sizes on the [img element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img), so a phone downloads a 320 or 640 pixel image while a laptop gets more. Width and height reserve the space, images below the first screen load lazily, and the first card and the main photo on a pet page load first.

The application is a draft on the server. Moving to the next step saves that step with the version the draft had; a 409 means another device saved first, and the app keeps the newer draft and shows which answers differ. While the connection is down, the step's answers wait in [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) and save when it returns. Each answer is tagged as about the adopter or about this pet, so the adopter's answers can be filled in on the next application.

Submit is one command. It carries an [idempotency key](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/), so a double tap or a retry after a lost reply creates one application, and the server checks in the same call that the pet is still available. After submit, a status page reads the application by id.

# Tradeoffs

**A server draft versus a draft on the phone.** Keeping answers only in browser storage saves a request per step, but the draft is lost when the browser clears site data and cannot follow the adopter to a laptop. A server draft with versions costs a request per step and a conflict rule, and it is the only version that survives a real week of applying.

**Saving per step versus saving every keystroke.** Saving on every change would lose less on a crash, but it sends many requests on mobile data and multiplies conflicts between devices. Saving per step, with a local copy of the current step, loses nothing that matters.

**Show more versus endless scrolling.** Endless scrolling suits browsing, but it hides the footer and makes the position hard to return to. A Show more button keeps both and announces the new total.

**Rendering on the server versus only in the browser.** Pet pages are shared between friends and family, so rendering them on the server gives a link preview and a fast first view on a slow phone. Search results can render in the browser from the URL.

# Failure Modes

**The pet is adopted before submit.** The search index catches up with the listings after a delay, so a card can still show a pet adopted minutes ago. The pet page reads live status, and submit checks again: the reply is pet-unavailable with similar pets, every answer stays, and moving the draft to another pet keeps the adopter's answers and empties only the step about this pet.

**The connection drops mid-step.** The step's answers wait locally and save on reconnect; the adopter sees that the step is saved on this device and not yet on the server.

**A submit reply is lost.** The app retries with the same key and the server returns the application it already created.

**Two devices edit one draft.** The second save gets a 409 with the current draft, and the app shows the differences instead of overwriting either.

**Private answers leak.** Address, phone and household answers go to the applications endpoints only, never into URLs, analytics or crash reports, and signing out on a shared device clears the local copies.

**A screen-reader or keyboard user applies.** Filters sit in a sheet that keeps focus and returns it, each step has one heading and labelled fields with linked errors, the step indicator is text, and earlier answers are filled in rather than asked again, following [WCAG 2.2 on redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html).

# Metrics

Measure the time to the first results, photo bytes per session on mobile data, completion and drop-off per step, drafts resumed on another device, submits that meet an adopted pet, and retries the idempotency key absorbed. A steep drop-off at one step usually points at its questions, which the shelter can shorten, rather than at the code.

# Rollout

Ship search with URL state, server filters and responsive photos first, with a test that changes a filter mid-request and asserts the old reply never wins. Add the application with per-step saves next, then the local copy for dropped connections, then submit with the idempotency key and the pet check. Add moving a draft to another pet last, once the adopter and pet answers are tagged. Keep keyboard and screen-reader passes over the filters, the results and every step in each release.
