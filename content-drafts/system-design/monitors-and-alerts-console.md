---
title: "Design a Monitors and Alerts Console with Live Status and Charts"
slug: "monitors-and-alerts-console"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on observability and operations tools"
intent: "Teach a concrete monitors console answer: monitor CRUD and its key endpoints, a status list kept current by conditional polling, a chart that draws thresholds, alert bands and gaps from server data, versioned saves between engineers, and alert notices that fire once."
target_words: 1300
primary_keyword: "monitors and alerts console frontend system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the frontend of an app where engineers create monitors on metrics, such as average CPU load above a threshold, and watch their state. A list shows every monitor with its live status. A detail page charts the metric with its thresholds and the periods it alerted. Walk through the key endpoints, how status stays current, how the chart shows thresholds, and how alert state changes reach the user."
constraints:
  - "Monitor evaluation is a backend black box."
  - "A team owns hundreds of monitors."
  - "Two engineers may edit one monitor at once."
expected_decisions:
  - "Keep evaluation on the server: the list and the detail page show the state, transitions and series the API returns, and the browser never recomputes an alert from chart points."
  - "Poll one status snapshot with an ETag at about the evaluation interval, slow down in hidden tabs, and announce only transitions into Alert for monitors the user follows."
  - "Draw thresholds from the definition and alert periods from the transitions over a series the server rolls up to the chart width, with gaps where data is missing."
prerequisites:
  - "HTTP conditional requests"
  - "Time-series charts"
  - "ARIA live regions"
core_skills:
  - "CRUD endpoint design"
  - "Polling with conditional requests"
  - "Time-series chart semantics"
  - "Accessible status changes"
guided_mock: false
evaluation_must_cover:
  - "The server evaluates monitors; the browser never computes alert state."
  - "The chart draws thresholds and alert periods from server data."
evaluation_strong_signals:
  - "Status polling uses ETags and slows down in hidden tabs."
  - "Edits send If-Match, and a 412 shows the newer monitor."
evaluation_expert_stretch: "Previewing a threshold against past data before saving."
evaluation_red_flag: "Treating a missing point as zero on the chart."
notes_for_conversion:
  - "Practice version of two Datadog rows on Taro: a 2024 senior frontend design round that asked for an app that handles monitors, where the candidate kept to the frontend design and its key endpoints and treated the backend as a black box, and a take-home from 2021 loops in New York and Paris, a small web app that monitors load with time-series data in a chart and alerts. The design and wording are ours."
  - "Keep the company and its product names out of the case body, including metric names; the company appears only in meta.json sources and evidence."
  - "Stay clear of the neighbours: high-frequency rendering belongs to live-chart-high-frequency-updates and resumable metric streams to model-training-progress-dashboard; this case polls on the evaluation schedule and focuses on endpoints, state and chart semantics."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for an app that manages monitors, shows their live status and charts their metrics with alerts."
reader_promise: "The reader can explain monitor CRUD endpoints, a status list kept current by conditional polling, a chart that draws thresholds, alert bands and gaps from server data, versioned saves and alert notices that fire once."
unique_angle: "Follow one load monitor through a deploy that pushes it to Warn and Alert, with the server evaluating every state and the console polling, charting and announcing exactly what the server decided."
what_this_adds_beyond_basics: "Separates what the server decides from what the browser draws: why a chart must never be the source of alert state, why polling a status snapshot with an ETag fits a schedule-driven evaluator better than a stream, and how threshold lines, alert bands and gaps each come from a different endpoint."
competitor_query: "monitoring dashboard frontend system design"
competitor_takeaways:
  - "Public monitoring dashboard answers agree on a list of checks, a chart per check and some form of live update."
  - "Most of them start from a WebSocket stream and spend their time on chart rendering performance."
competitor_gaps:
  - "Few answers say who decides that an alert fired, or why a chart of rolled-up points cannot answer that question."
  - "Missing data, muted monitors and two people editing one threshold rarely appear, though each changes what an on-call engineer sees."
sources:
  - "https://www.jointaro.com/interviews/companies/datadog/experiences/senior-software-engineer-frontend-france-october-1-2024-accepted-offer-positive-3bd8f875/"
  - "https://www.jointaro.com/interviews/companies/datadog/experiences/software-engineer-front-end-new-york-ny-july-1-2021-no-offer-positive-2833c42b/"
  - "https://www.jointaro.com/interviews/companies/datadog/experiences/senior-frontend-engineer-paris-april-1-2021-accepted-offer-positive-f33dca98/"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-None-Match"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/412"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API"
  - "https://www.w3.org/WAI/tutorials/images/complex/"
  - "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html"
last_fact_checked_at: "2026-12-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This monitors and alerts console frontend system design exercise follows one load monitor through a bad deploy. The design round it practises asked for an app that handles monitors, and the candidate chose to stay with the frontend and its key endpoints while treating the backend as a black box. Two take-home accounts asked for a small web app that monitors load, with time-series data in a chart and alerts. Everything past those lines is ours to decide and defend.

Candidate prompt: Design the frontend of an app where engineers create monitors on metrics, such as average CPU load above a threshold, and watch their state. A list shows every monitor with its live status. A detail page charts the metric with its thresholds and the periods it alerted. Walk through the key endpoints, how status stays current, how the chart shows thresholds, and how alert state changes reach the user.

The browser-facing scope covers the monitor list and its counts, the status poller, the detail page with its chart and transitions timeline, the editor with its preview, muting, notices for followed monitors, and accessibility. Evaluation, metric storage and notification delivery sit behind the endpoints as a black box.

# Clarifying Questions

- **Who decides a monitor's state?** The evaluator on the server, about once a minute, from raw points averaged over the monitor's window. The console shows that state and never computes one.
- **How many monitors does a person look at?** A team owns hundreds; the list is filtered by team and the status snapshot covers one team.
- **How fresh must the list be?** Within about one evaluation cycle. Seconds matter less than never looking live while being stale.
- **What does a muted monitor do?** It keeps being evaluated and shown, but its changes raise no notices until the mute ends.
- **Can two engineers edit one monitor?** Yes, usually during an incident, which is the worst moment to overwrite a colleague's threshold.

# Architecture

The key endpoints are few. CRUD lives under /monitors: a list filtered by team with a cursor, one monitor, a create that carries an idempotency key, and updates and deletes that carry If-Match with the version the editor loaded. The detail page reads the series, which the server rolls up to the chart's width, and the transitions, each a change of state with its time. A preview endpoint evaluates an unsaved monitor against the past day so the editor can show where a threshold would have fired.

Status is polled, not streamed. The evaluator works on a schedule, so the list asks for one status snapshot of the team every 30 seconds with If-None-Match. Most polls come back 304 and cost almost nothing; a 200 carries every state with a new ETag. The store compares the snapshot with what it had by monitor id: changed states become transitions, an unknown id reloads the list, and a missing id removes its row. A hidden tab polls every few minutes and polls at once when it is shown again, following the [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).

The chart draws what the server evaluated. Points come from the series endpoint at a step the server chose; a null is a gap. Threshold lines come from the definition and are drawn at their values. Shaded bands come from the transitions, from each Warn or Alert to the next change. The text summary above the chart and the table view come from the same data.

Notices fire once. When a transition enters Alert for a monitor the user follows, the console raises one in-app notice and one polite announcement. Returns to OK update the row quietly, and muted monitors raise nothing.

# Tradeoffs

**Polling versus a stream.** A WebSocket or server-sent events would deliver a change sooner, but the evaluator only produces changes once a minute, and hundreds of open consoles would hold connections for very little. Conditional polls with [If-None-Match](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-None-Match) are simple to cache, retry and debug. A stream earns its place only if users need changes faster than the evaluation cycle.

**A full snapshot versus a list of changes.** A delta since a cursor would send less data, but it needs cursor expiry and a reload path. A snapshot of a team's states is small, comes back 304 most of the time, and lets the browser derive transitions by comparing ids.

**Server rollups versus client aggregation.** Sending raw points and aggregating in the browser would let the chart zoom freely, but a week of raw points is heavy and the browser's aggregation would drift from the evaluator's. The server picks the step from maxPoints, so the chart draws about one point per pixel.

**Drawing state from points versus from transitions.** Colouring the line where it crosses a threshold looks natural, but the evaluator averages over a window, so the line and the state disagree near the threshold. Bands from the transitions show exactly what paged people.

# Failure Modes

**Polls fail.** The list keeps the last states, dims them and says Status as of with the time, and the poller retries with backoff and jitter. A console that admits it is stale is safer than a green list during an outage.

**Two engineers save one monitor.** The second save carries an older version and gets [412 Precondition Failed](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/412) with the current monitor. The editor shows the colleague's change beside the unsaved edits and keeps them, so the engineer can apply theirs on top.

**A metric stops reporting.** The evaluator reports no-data after the minutes the definition sets, the list shows that state with its own icon and word, and the chart leaves a gap rather than a zero.

**A create is retried.** The idempotency key makes the retry return the same monitor instead of a duplicate.

**A screen-reader or keyboard user checks status.** Each state is an icon and a word, row names include the state and since when, the chart has a text summary and a table view following the [complex images tutorial](https://www.w3.org/WAI/tutorials/images/complex/), and changes into Alert are announced once as [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

# Metrics

Track the time from a state change to its row updating, the share of polls answered 304, notices per engineer per day, stale saves, and how often the list shows Status as of. A low 304 share means the snapshot changes for reasons nobody sees, such as a timestamp that moves every poll. Rising notices usually point at thresholds, which the preview helps tune before saving.

# Rollout

Ship the list with conditional polling first, with a test that answers 304 for an hour and asserts no render. Add the detail chart with server rollups, gaps and bands next, then the editor with versioned saves and the preview. Add notices for followed monitors last, once the announcement fires exactly once per transition in tests. Keep keyboard and screen-reader passes over the list, the chart's table view and the editor in every step.
