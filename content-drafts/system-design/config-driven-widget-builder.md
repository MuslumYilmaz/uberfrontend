---
title: "Design a Config-Driven Builder for UI Widgets"
slug: "config-driven-widget-builder"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on platform work: server-driven UI, embeddable runtimes and shared component systems"
intent: "Teach a concrete answer for a config-driven widget builder: a data-only config schema with three kinds of version, a registry of widget types with upgrade steps, validation in the builder, on publish and in the runtime, delivery by runtime capability, and the limits that keep untrusted configs safe."
target_words: 1300
primary_keyword: "config-driven widget builder frontend system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design a builder that lets product teams create UI widgets, such as promo cards and rating prompts, from configuration instead of code. Web apps owned by other teams show those widgets. Walk through the config schema and its versions, the widget registry and where validation happens. Then explain how a client app embeds and upgrades the runtime, and how the system stays safe when a config is wrong or hostile."
constraints:
  - "Client apps upgrade on their own schedules."
  - "A config is untrusted input, even from a colleague."
  - "One broken widget must not break its page."
expected_decisions:
  - "Keep configs to data: a widget type, its typeVersion, props its schema allows, and data sources and actions by name that the host app registers."
  - "Validate in the builder for feedback, on publish as the gate every client trusts, and in the runtime on arrival, with a fallback for each widget."
  - "Send the runtime version and registered types with each fetch, so the service answers with the newest revision that client can render, and upgrade older props forward in memory."
prerequisites:
  - "JSON Schema"
  - "Content Security Policy"
  - "Semantic versioning"
core_skills:
  - "Config schema design"
  - "Versioning and migration"
  - "Untrusted input handling"
  - "Embeddable runtimes"
guided_mock: false
evaluation_must_cover:
  - "Configs carry data and names; the host app supplies all code."
  - "Each fetch gets the newest revision that client can render."
evaluation_strong_signals:
  - "Older widget props upgrade forward in memory on arrival."
  - "One failing widget falls back alone; the page renders on."
evaluation_expert_stretch: "Previewing a revision in every live runtime version."
evaluation_red_flag: "Rendering HTML strings from the config into the page."
notes_for_conversion:
  - "Practice version of the system design round in a September 2025 Uber frontend engineer (L5A) account from India on LeetCode: design a config-driven builder for UI widgets and explain how client applications would integrate it. The design and wording are ours."
  - "Keep the company out of the case body; it appears only in meta.json sources and evidence."
  - "Stay clear of the neighbours: layout editing and dragging belong to dashboard-widgets-draggable-resizable, tokens and package releases to component-design-system-architecture, and component boundaries from a mock to ui-component-state-from-mock."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a config-driven builder of UI widgets that other teams' apps embed."
reader_promise: "The reader can explain a data-only config schema with versions, a registry of widget types with upgrade steps, validation in the builder, on publish and in the runtime, delivery by runtime capability, and the limits that keep untrusted configs safe."
unique_angle: "Follow one promo card through a new props version that one client app can render and another cannot yet, with the config service choosing each revision and the host app supplying every line of code."
what_this_adds_beyond_basics: "Goes past drawing a renderer and a JSON blob: it separates the three things that version independently, shows how a service can serve every app a revision it can render while apps upgrade at different speeds, and draws the line between data a config may carry and code only the host may supply."
competitor_query: "server driven UI frontend system design"
competitor_takeaways:
  - "Public server-driven UI write-ups agree on a component registry on the client and a JSON layout sent by a server."
  - "Most of them describe native mobile apps, where the client version is known at request time and old app versions linger for months."
competitor_gaps:
  - "Few answers say what happens when a config needs a widget version that some client apps do not have yet, which is the normal state when many teams upgrade on their own schedules."
  - "Safety is often reduced to validating JSON, without saying that links, images, styles, data sources and actions each need their own rule."
sources:
  - "https://leetcode.com/discuss/post/7228490/"
  - "https://json-schema.org/"
  - "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements"
  - "https://semver.org/"
last_fact_checked_at: "2026-12-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This config-driven widget builder frontend system design exercise follows one promo card from an author's form to two client apps that run different versions of the runtime. The round it practises asked, in one line, for a config-driven builder for UI widgets and for how client applications would integrate it. The first half of that sentence is a schema and an authoring tool; the second half is a runtime that teams embed and upgrade on their own. Everything past the sentence is ours to decide and defend.

Candidate prompt: Design a builder that lets product teams create UI widgets, such as promo cards and rating prompts, from configuration instead of code. Web apps owned by other teams show those widgets. Walk through the config schema and its versions, the widget registry and where validation happens. Then explain how a client app embeds and upgrades the runtime, and how the system stays safe when a config is wrong or hostile.

The browser-facing scope covers the builder's generated forms and previews, the config document and its versions, the registry of widget types, the runtime's fetch, checks, upgrades and fallbacks, the host adapter that client apps register, and the slot they embed. The config service is a black box behind its publish and delivery contract, and page layout editing is out of scope.

# Clarifying Questions

- **Who writes configs?** Product and operations people, not engineers. They need forms with clear errors and a preview, and they will make mistakes.
- **Who owns the client apps?** Other teams, on different release trains and sometimes different frameworks. Nobody can force them to upgrade on the same day.
- **What can a widget do?** Show content, read data the host already exposes, and trigger a small set of actions: navigate, open a link, record an event. Anything else needs a new widget type, which is code that ships in a runtime release.
- **Can a config change a widget's behaviour?** Only through props the type's schema allows. Behaviour lives in the widget code.
- **How fast must a change reach users?** Minutes for a config, a release cycle for a new widget type.

# Architecture

Two products share one contract. Authors use the builder: pick a widget type, fill a form generated from that type's JSON Schema, preview, and publish to a placement such as checkout.sidebar. Client apps embed the runtime: it fetches the document for a placement, checks it, and renders each widget with code from its registry.

The document is data. A WidgetDocument has a schemaVersion and a list of WidgetNodes; each node has a type, a typeVersion, props, an optional data source by name and actions by name. The host app registers everything that runs: widget components through the registry, data source functions, navigation, link opening and tracking through a host adapter, plus theme tokens and locale.

Three versions move independently. The document format has a schemaVersion; each widget type has typeVersions for its props; the runtime package follows semantic versioning. Each WidgetDefinition lists the typeVersions it renders and keeps one upgrade step per version, so a stored version 1 config renders on a newer runtime after an in-memory upgrade. A runtime never downgrades props.

Delivery follows capability. Each fetch carries the runtime version and the registered types, such as promo-card@2 and promo-card@3. The service stores every revision with the capability it needs and answers with the newest revision this caller can render, or with none-compatible. When promo-card gains a countdown in version 3, the checkout app on runtime 4.3 receives revision 8 at once, while the help centre on 4.1 keeps revision 7 until it upgrades, and nobody edits the config twice.

Validation happens three times. The builder validates while the author types, for feedback. The service validates on publish, because every client trusts it, and checks the type schema, the link allowlist and the size limits. The runtime checks once more on arrival, since a document crosses the network and the service's registry can be ahead of an app's.

# Tradeoffs

**Data-only configs versus script in configs.** Script or HTML in a config would ship features without a release, but it would skip code review, type checks and the host's [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP), and one bad revision could run in every app at once. Data-only configs make new behaviour a code change, which is the point.

**Delivery by capability versus forcing upgrades.** Blocking a publish until every app upgrades would freeze authors behind the slowest team. Serving each app the newest revision it can render lets authors move and lets teams upgrade when they are ready, at the cost of storing a capability with each revision.

**A custom element versus framework packages only.** A React package is the most natural fit for React apps, but other teams use other frameworks. A widget-slot [custom element](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements) works everywhere, and a thin React wrapper keeps the idiomatic API where it matters.

**Rendering in the host DOM versus an iframe per widget.** An iframe would isolate a widget's failures and styles, but focus order, screen-reader context, theming and sizing would all need bridging. Widgets here are code the runtime team reviewed, so they render in the host DOM with an error boundary each; only untrusted third-party code would justify an iframe.

# Failure Modes

**A config is invalid.** The builder catches most mistakes at the field. The service rejects the rest with field paths, and the builder marks them.

**A config is hostile.** Text renders as text, following the [OWASP guidance on cross-site scripting](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html). Links must be app routes or https addresses on an allowlist, images come only from the media host, styles are token names, data sources and actions are names the host registered, and caps on widget count, string length and depth stop a document from stalling a page.

**A valid revision throws.** A widget's code can fail on a value the schema allows, such as a date in one locale. The error boundary shows that widget's fallback, the page renders on, and the runtime reports the placement, revision and type version, so a spike points at one revision and the author rolls it back.

**An app has not upgraded.** It keeps receiving the newest revision it can render. If none fits, the slot collapses rather than showing something broken.

**The config service is down.** Each app renders the last good document it cached for a bounded time, then collapses the slot. A host page never waits on widgets.

**A keyboard or screen-reader user meets a widget.** Widgets render in the host DOM, so tab order and names follow the page, and each widget type passes keyboard and screen-reader tests before a runtime release registers it. The builder's forms label every field and link each error to it.

# Metrics

Track widget errors per thousand renders by revision and runtime version, the share of fetches answered none-compatible, the time from publish to first render, rollbacks per month and how many apps run each runtime version. A growing share of none-compatible answers means apps lag behind the types authors want; a revision with errors and no rollback means the alerting does not reach authors.

# Rollout

Start with one widget type, one placement and one client app, with the runtime's checks and the per-widget fallback in place before anything renders in production. Add the builder's preview for every live runtime version next, then delivery by capability once a second runtime version exists. Add new widget types only with keyboard and screen-reader tests, and keep rollback one action away from the first publish onward, following [semantic versioning](https://semver.org/) for every runtime release.
