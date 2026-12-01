---
title: "Design Schema-Driven Forms for a Back-Office Console"
slug: "schema-driven-admin-forms"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for mid-level system design rounds on internal tools, forms and admin consoles"
intent: "Teach a concrete answer for back-office forms rendered from schemas: a schema that is data with no code, a renderer with a field registry, the same rules evaluated in the browser and on the server, conditional fields that are neither validated nor sent while hidden, and schema versions that redraw an open form with values kept by path."
target_words: 1300
primary_keyword: "schema-driven admin forms"
status: "converted"
content_schema_version: 2
target_level: "mid"
timebox_minutes: 15
candidate_prompt: "Design the frontend of a back-office console whose forms come from schemas, not hand-written pages. Staff use it to set up promotions, edit seller details and approve refunds, and new forms ship without a frontend release. Walk through the schema, the renderer and its field registry, and how validation runs in the browser and on the server. Then cover fields shown only for some answers, and a schema that changes while someone fills it in."
constraints:
  - "New forms ship without a frontend release."
  - "The server re-checks every submitted value."
  - "Every field works with a screen reader."
expected_decisions:
  - "Describe each form as data: typed fields, a closed set of rules and declarative conditions, with no code in the schema."
  - "Render through a field registry that maps each type to a component with one shared contract, and fall back for unknown types without allowing submit."
  - "Submit with the schema version; the server applies the same conditions and rules, and an outdated version returns the current schema to redraw with values kept by path."
prerequisites:
  - "JSON data structures"
  - "Accessible form errors"
  - "Server-side validation"
core_skills:
  - "Schema design without code"
  - "Renderer and field registry"
  - "Shared validation rules"
  - "Schema versioning"
guided_mock: false
evaluation_must_cover:
  - "The schema is data that browser and server both read."
  - "Hidden fields are neither validated nor sent."
evaluation_strong_signals:
  - "Unknown field types render a fallback that blocks submit."
  - "An outdated version redraws with values kept by path."
evaluation_expert_stretch: "One fixture file keeps both rule evaluators in step."
evaluation_red_flag: "Running code strings stored in the schema."
notes_for_conversion:
  - "Practice version of a subject reported in a March 2020 frontend engineer account on Juejin, which ended in an accepted offer: the second technical interview asked about schemas for back-office forms. The account names only the subject, not the prompt, so the prompt, the promotion and refund forms and every design choice are ours."
  - "Keep the forms service, schema authoring and approval behind contracts; the server stores schemas and records and runs the final check, and the browser owns rendering, the field registry, form state, the first pass of the rules and the redraw after a version change."
  - "Stay clear of the neighbours: multi-step-form-autosave covers drafts, autosave and migrating a saved draft, and credit-card-application-page covers one hand-built form with sensitive fields and an idempotent submit. This case is about forms described by data and the rules both sides share."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for back-office forms rendered from schemas, with validation and versions."
reader_promise: "The reader can explain a form schema with no code in it, a renderer with a field registry, rules evaluated in the browser and on the server, conditional fields that are neither validated nor sent while hidden, and schema versions that redraw a form with values kept."
unique_angle: "Follow a promotion form through a type switch and a server-only check, then a refund form whose schema changes mid-edit, with the forms service owning schemas and the final check."
what_this_adds_beyond_basics: "Goes past rendering fields from JSON to the questions that decide whether a schema-driven console holds up: what may live in a schema and what must stay in code, how the browser and the server agree on the same rules, what happens to a value whose field is hidden, how an unknown field type fails, and how a form survives a schema change while someone is typing."
competitor_query: "json schema form renderer system design"
competitor_takeaways:
  - "Public answers agree on a JSON description of fields, a mapping from field types to components and validation rules declared next to each field."
  - "Most answers show conditional fields as a visibility flag computed from another field's value."
competitor_gaps:
  - "Few answers say what happens to a hidden field's value, or that the server must evaluate the same conditions so it does not reject a field the user never saw."
  - "Schema versions are rarely covered, although a form can change under someone who is filling it in."
sources:
  - "https://juejin.cn/post/6880722165982429197"
  - "https://json-schema.org/understanding-json-schema/reference/conditionals"
  - "https://www.w3.org/WAI/tutorials/forms/validation/"
  - "https://www.w3.org/WAI/tutorials/forms/grouping/"
  - "https://www.w3.org/WAI/WCAG22/Understanding/error-identification"
last_fact_checked_at: "2026-12-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This schema-driven admin forms exercise practises a subject, not a reported prompt. The account behind it says only that the second technical interview asked about schemas for back-office forms, so the console, its promotion and refund forms and every decision here are ours. What the subject reliably leads to is a short list of questions: what a schema may hold, how one renderer draws any form, where validation runs, how fields depend on each other and what happens when a schema changes.

Candidate prompt: Design the frontend of a back-office console whose forms come from schemas, not hand-written pages. Staff use it to set up promotions, edit seller details and approve refunds, and new forms ship without a frontend release. Walk through the schema, the renderer and its field registry, and how validation runs in the browser and on the server. Then cover fields shown only for some answers, and a schema that changes while someone fills it in.

The browser-facing scope is loading schemas, rendering sections and fields, the field registry, form state, conditional fields, the first pass of validation, submission and the redraw after a version change. Storing schemas and records, authoring tools and the approval of schema changes stay behind the forms service's contract.

# Clarifying Questions

- **Who writes schemas?** Schema owners in each operations team, through a publishing step that the forms service controls. Engineers add new field types; schema owners do not write code.
- **How many forms and fields?** Dozens of forms, a few with more than a hundred fields, and new ones every week.
- **Where does validation have to hold?** On the server, always; the browser repeats it for quick feedback.
- **Can a form change while someone is using it?** Yes. Publishing is independent of who has a form open.
- **What must accessibility cover?** Every field type, including ones added later, so the registry contract has to carry labels, help and errors.

# Architecture

A schema is data: sections, and fields with a path, a type, a label, help text, a default, rules from a closed set and optional conditions. A condition is data too, equals, one of or filled, combined with all or any. The forms service serves the current version of each schema and every older version, and checks a schema when it is published: every condition names a real path, every type is known and every rule kind exists on both sides.

The renderer loads a schema through SchemaClient and builds a dependency map from the conditions, so a change recomputes visibility only for the fields that depend on it. For each field it asks the field registry for the component that renders that type. Every registered component takes the same props, value, errors, label, help, required, disabled and change and blur callbacks, so the renderer never needs to know a type's details. A type the registry lacks renders a fallback that names the field and blocks submit.

FormState holds values, touched paths, errors by path, the visible set and the phase. Hidden fields keep their values in memory, so switching an answer back restores them, but they are never validated or sent. The browser evaluator runs the rules on blur and on submit. On submit the server runs the same rules and conditions, plus checks only it can run, and answers with the saved record, errors by path, or a 409 that carries the current schema when the version sent is outdated. The renderer redraws with values kept by path, marks new required fields and names removed ones.

# Tradeoffs

**A closed rule vocabulary versus code in the schema.** Code strings make any condition possible, but they run with the admin's access in every browser, the server cannot run them unless it is JavaScript too, and typos break forms at runtime. A closed vocabulary is checked at publish time and means the same thing everywhere; a rule that does not fit becomes a new rule kind or a named server check.

**A field registry versus a renderer that knows every type.** A switch over types grows with every team's needs and every change touches the renderer. A registry with one contract lets teams add types without touching it, and the contract carries accessibility with it.

**Keeping hidden values versus clearing them.** Clearing loses work when someone toggles an answer back. Keeping them in memory but never sending them gives both comfort and correctness, as long as the server ignores them too.

**Two evaluators versus one shared package.** One package is possible only if both sides run JavaScript. Two evaluators held together by one fixture file work with any server language.

**JSON Schema versus a form-specific schema.** JSON Schema brings validators and conditionals, but layout, field types and options still need a second layer. A small form schema covers both in one document and can still export JSON Schema for the data where that helps.

# Failure Modes

**An unknown field type.** The fallback renders, names the field and blocks submit, and the type is reported so the missing component is added.

**Remote options fail.** The field stays, offers Retry, and blocks submit only if it is required.

**The schema changed mid-edit.** The server answers 409 with the current version, and the form redraws with values kept by path.

**The browser passes and the server fails.** The server's error is shown at its path, and the rule is logged as evaluator drift, which the fixture file should have caught.

**An invalid schema.** Publishing refuses it, and the previous version stays live.

**A screen reader user meets a conditional field.** It appears right after the field that controls it, so Tab reaches it next and focus never jumps; a failed submit focuses an error summary that links to each field, and errors are text, never only a red border.

# Metrics

Track 409 submissions, errors the server found that the browser missed, by rule, fallback renders by type, time to first field per form, and the fields with the most errors. Evaluator drift should stay at zero. A field with many errors usually needs clearer help text, not a stricter rule.

# Rollout

Ship the renderer, the registry and three common types behind one low-risk form, with the fixture file running in both test suites from the first day. Add conditions and remote options next, then schema versions with the 409 redraw. Move forms over one at a time, keeping the hand-written page until the schema version matches it, and run keyboard and screen-reader passes on every new field type before it is registered.
