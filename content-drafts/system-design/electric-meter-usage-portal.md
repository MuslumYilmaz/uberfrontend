---
title: "Design an Electric Meter Usage Portal for Customers and Admins"
slug: "electric-meter-usage-portal"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for mid-level system design rounds on data-heavy customer portals and dashboards"
intent: "Teach a concrete answer for the web app of an electric meter system: customer and admin views with server-checked access, usage the server totals at several granularities, days and billing periods cut in the meter's time zone, missing, estimated and revised reads shown as they are, and a chart that works without sight or a mouse."
target_words: 1300
primary_keyword: "electric meter usage portal"
status: "converted"
content_schema_version: 2
target_level: "mid"
timebox_minutes: 15
candidate_prompt: "Design the web app of an electric meter system. Customers see their own electricity usage, and admins look up any customer to answer questions. Meters report every 15 minutes, but people think in days and billing periods, and some reads arrive late or never. Walk through both views, fetching and charting usage at each granularity, and showing gaps and estimates. Treat the screens and their states as part of the design."
constraints:
  - "Customers see only their own meters."
  - "Some reads arrive late or never."
  - "Billing periods do not follow calendar months."
expected_decisions:
  - "Ask the usage service for a series by meter, range and granularity, cut in the meter's time zone, and cache each series with its revision."
  - "Give every point a quality, so a missing read stays a gap, an estimate carries a pattern and a word, and a late read marks the value revised."
  - "Share one chart and table between the customer and admin views, with server-checked permissions deciding the meters and details each can see."
prerequisites:
  - "Time zones and daylight saving"
  - "Role-based access"
  - "Accessible charts"
core_skills:
  - "Usage at several granularities"
  - "Honest gaps and estimates"
  - "Role-scoped views"
  - "Accessible charts and tables"
guided_mock: false
evaluation_must_cover:
  - "A missing read is a gap, never a zero."
  - "Days follow the meter's time zone."
evaluation_strong_signals:
  - "The server totals every granularity."
  - "A late read replaces its estimate as revised."
evaluation_expert_stretch: "Daylight-saving days chart 23 or 25 hourly bars."
evaluation_red_flag: "Summing a year of raw reads in the browser."
notes_for_conversion:
  - "Practice version of a Power Day frontend design round in a June 2021 LeetCode account: the web app of an electric meter system, where customers and admins see their utility usage, with the tip to give the UI and UX design real attention. The case answers that tip by treating gaps, estimates, the summary sentence and the chart's states as part of the design. The design and wording are ours."
  - "Keep the meter data service, billing and tariffs behind contracts; the server computes every total, decides access and owns billing, and the browser owns the views, the series cache, day boundaries in display, and how each read quality is drawn."
  - "Stay clear of the neighbours: credit-card-application-page covers a form, sensitive fields and a submit, and model-training-progress-dashboard covers live metric streams and downsampling. This case has no live stream; it is about periods, time zones, data quality and two roles sharing one chart."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for an electric meter usage web app with customer and admin views."
reader_promise: "The reader can explain server-computed usage at several granularities, day boundaries in the meter's time zone, billing periods, honest display of missing, estimated and revised reads, role-scoped views and an accessible chart with a table."
unique_angle: "Follow one customer comparing two billing periods and one late read that arrives after the bill, with the usage service computing every total and the portal drawing each read's quality."
what_this_adds_beyond_basics: "Goes past a chart on a dashboard to the decisions that make a usage portal trustworthy: who computes totals so the chart matches the bill, which clock defines a day, how a missing or estimated read looks so nobody mistakes it for zero use, how two roles share one chart without sharing data, and how a chart works for someone who cannot see it."
competitor_query: "energy usage dashboard frontend system design"
competitor_takeaways:
  - "Public dashboard answers agree on fetching pre-aggregated data per time range and caching it by range."
  - "Most answers choose a charting library and discuss rendering many points, usually with downsampling."
competitor_gaps:
  - "Few answers say how missing or estimated data is drawn, although drawing it as zero misleads the customer and contradicts the bill."
  - "Time zones and daylight-saving days are rarely addressed, and day boundaries are often left to the viewer's browser."
sources:
  - "https://leetcode.com/discuss/interview-question/1277236/capital-one-power-day-questions/"
  - "https://www.w3.org/WAI/tutorials/images/complex/"
  - "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html"
  - "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat"
last_fact_checked_at: "2026-12-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This electric meter usage portal exercise practises a Power Day design round reported in one line: the web app of an electric meter system, where customers and admins see their utility usage. The same account's tip was to give the UI and UX design real attention, so the case treats the summary sentence, gaps, estimates and the chart's states as design decisions rather than finishing touches.

Candidate prompt: Design the web app of an electric meter system. Customers see their own electricity usage, and admins look up any customer to answer questions. Meters report every 15 minutes, but people think in days and billing periods, and some reads arrive late or never. Walk through both views, fetching and charting usage at each granularity, and showing gaps and estimates. Treat the screens and their states as part of the design.

The browser-facing scope is the customer view, the admin view with account search and read details, the series cache, the chart, the table and the summary, billing periods, and the empty and failure states. Collecting reads, estimating missing ones, tariffs and billing stay behind the usage service's contract; payments and outage maps are out of scope.

# Clarifying Questions

- **What does a customer come for?** How much they used this billing period, how it compares with last year, and why a bill looks high. The first screen answers that before offering controls.
- **Who are the admins?** Support staff who look up a customer during a call and see the same chart, plus where each read came from and which meters report late.
- **How fine is the data?** A read every 15 minutes, 35,040 a year per meter. Nobody wants them all at once, and the browser should not add them up.
- **What happens when a meter goes quiet?** The usage service estimates the missing reads, bills may be based on those estimates, and the real reads can arrive days later.
- **Whose clock defines a day?** The meter's. A customer and an admin in different time zones must see the same days.

# Architecture

The browser asks the usage service for a series: one meter, a range and a granularity, 15-minute, hourly, daily or billing period. The service returns the points, the totals it computed, the meter's time zone, how recent the data is and a revision. A series cache keys each series by meter, granularity and range and revalidates it with the revision. The summary card, the chart and the table render from the same series, so the sentence, the bars and the rows always agree with each other and with the bill.

Every point carries a quality: actual, estimated, missing or revised. The chart draws each one differently: a filled bar, a hatched bar marked estimated, a gap marked No read, and a filled bar with a small revised marker. Totals carry the counts of estimated and missing points, so the summary can say a total includes two estimated days.

Days, hours and billing periods are cut in the meter's time zone. Labels are formatted with Intl.DateTimeFormat in that zone rather than by adding offsets by hand, and the URL holds local dates rather than instants, so a shared link means the same days to everyone. A daylight-saving day has 23 or 25 hours, and the hourly view draws exactly that many bars.

The viewer's role comes from the session. A customer reads only their own meters; an admin searches for an account, gives a reason that is logged, and then sees the customer's chart plus read sources and meter health. The server enforces all of it, and a 403 shows a plain explanation and clears any cached copy.

# Tradeoffs

**Server totals versus browser sums.** Summing raw reads in the browser costs a large download, gets daylight-saving days and estimates wrong, and drifts from the bill. Server totals match the bill and arrive small.

**Gaps versus zeros.** Zeros make the chart and totals simple, but a customer reads them as days of no use and then distrusts the bill. Gaps and estimates drawn as what they are tell the same story as the bill.

**One chart for both roles versus two apps.** Two apps drift apart, and support staff end up describing a screen they cannot see. One chart, with the scope deciding the extra details, keeps them looking at the same thing.

**Fixed granularity versus letting the service cap it.** Letting the browser ask for 15-minute data over a year produces tens of thousands of bars nobody can read. The service suggests a coarser granularity for long ranges, and the portal explains the switch.

**A chart alone versus a chart with a table.** A chart is quick to scan but hard for some people to use. A summary sentence, a keyboard path through the bars and a table of the same points serve everyone, and the table doubles as a download view.

# Failure Modes

**A meter goes quiet.** Missing points show as gaps marked No read, and the summary says how many days are missing.

**A bill is based on estimates.** The billing period carries an estimate flag; the hatched days and the summary explain the bill.

**A late read arrives after the bill.** The series gets a new revision, the next request returns it, the bars turn into revised values and the total changes. Whether the bill changes is billing's decision; the portal shows the status billing reports.

**The usage service is down.** The cached series stays on screen with its date and a Retry button, never an empty chart.

**A request is out of scope.** A 403 shows no data and a plain explanation, and any cached copy for that meter is cleared.

**A screen reader or keyboard user reads the chart.** The chart's caption is the summary sentence, the bars are one tab stop with arrow keys and each bar announces its date, value and quality. Patterns and words, not fill alone, separate estimates and gaps, and bars keep 3:1 contrast, as WCAG 2.2 asks for graphics that convey meaning.

# Metrics

Measure the time to the summary sentence, how often people open the table, series that change revision after their period was billed, 403s by role, admin lookups per call, and support calls that mention zero usage. Those calls should fall once gaps stop looking like zeros.

# Rollout

Ship the customer view first, with daily usage for the current billing period, the summary sentence, the table and the quality drawing, tested on a period with missing days and on the daylight-saving days. Add other granularities and the period comparison next, then the admin view with search, logged reasons and read details. Run keyboard and screen-reader passes on the chart in every step, and watch zero-usage calls to support as each change reaches more customers.
