---
title: "Design a Zoomable Map in the Browser: Tiles, Gestures and Markers"
slug: "zoomable-map-in-the-browser"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on maps, plans and other surfaces that people drag and zoom"
intent: "Teach a concrete answer for a map in the browser: vector tiles by number, one view, a short list of requests that survives a fast pinch, coarser tiles that stand in, markers as buttons above a canvas, clusters in a worker, and a saved area that tells how old its news is."
target_words: 1500
primary_keyword: "map tiles system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the browser map of a national park with 1,900 km of paths and 26,000 places, such as huts and springs. People plan a walk at a desk and open the map again on the mountain, on a phone with a weak line or none. They drag the map and zoom between nine levels. Walk through tiles, view, gestures and markers. Then follow a pinch from zoom 9 to zoom 12 while tiles of zoom 10 are still on their way. Close with a walk without a connection."
constraints:
  - "After the first load, missing tiles leave no holes."
  - "People can see how old the news about closed paths is."
  - "Keyboard and screen reader users can find every place."
expected_decisions:
  - "Draw vector tiles on one canvas, and place the markers above it as buttons."
  - "Ask for the tiles in sight first, two at a time on a weak line, and let a coarser tile stand in until they arrive."
  - "Keep closed paths out of the tiles, and show how old their list is."
prerequisites:
  - "Pointer events"
  - "AbortController"
  - "Service workers"
core_skills:
  - "Tile numbers"
  - "Loading while the view moves"
  - "Markers and clusters"
  - "Maps without a connection"
guided_mock: false
evaluation_must_cover:
  - "Position and zoom give the tile number."
  - "Every gap is filled."
evaluation_strong_signals:
  - "Limits the requests."
  - "Closed paths stay out of the tiles."
evaluation_expert_stretch: "Say what a screen reader gets."
evaluation_red_flag: "Redrawing on every pointer event."
notes_for_conversion:
  - "Practice version of the system design round in a November 2025 account of a Salesforce frontend loop on LeetCode Discuss, read in full on 2027-01-01. Only the topic is taken over: a zoomable map as a system design round. The park, the people, the numbers, the story of one pinch, the order of the topics and all wording are ours."
  - "Keep the map service, the making of the tiles and the survey of the paths behind a contract. The page owns the view, the gestures, the list of wanted tiles, the two layers, the worker with the places, the saved area and what people see when something is missing."
  - "This is a Premium page: description, SEO texts, preview, candidate prompt, constraints and teaser name the topics and not the rules. A regression test holds them to that."
  - "Left out in one line on the page: finding a route, the position of the phone, turning the map, land outside the park. Only in this draft, for lack of room: placing the names, measuring live, the WebGL memory that the phone takes back, a button for the whole park, more than two requests while the view rests."
  - "Stay clear of the neighbours: live-chart-high-frequency-updates teaches a stream of samples and one paint for a burst, online-spreadsheet cells as elements and edits that meet, infinite-scroll-list parts of a feed, offline-email-client changes that are made without a connection. web-canvas-vs-svg-vs-dom is a theory page on the choice between canvas, SVG and elements and is linked once; it is new, so both pages have to ship together."
  - "Three readers saw earlier versions on 2027-01-01. Two waiting times were dropped on the way, and so were most of the times in the story of the pinch: each printed time has to come from one run of the model, and a reader adds them up. Keep it that way."
  - "The rules for loading were played through in a model with a line of 1 Mbit/s that running downloads share, 0.3 seconds to the first byte, and bytes that come for one more trip after a stop. 200 random walks of 6 moves (pinch, two quick pinches, slow pinch, drag, flick). No limit and no stop: 96.8 MB, the picture 0.98 zoom levels behind on average. Two at a time: 65.5 MB, 0.76 levels, complete 0.22 seconds after the last move. With the rule for stopping as well: 62.5 MB, 0.74 levels, 0.19 seconds. One at a time: 52.4 MB, 0.84 levels, 0.38 seconds. Three: 66.6 MB, 0.73 levels, 0.17 seconds, so three would be as good as two. Stopping everything that is not wanted, also when bytes are here, is the worst rule: 0.90 levels behind."
  - "Zooming in and out at once, with one silent request in ten: complete 0.66 seconds after the last move, and 1.39 if a request is stopped only when its land has left the screen. A limit of 8 seconds for silence in place of 3: 2.16 against 1.03 seconds in the mixed walks."
  - "The same rules ran with failing, stalled and silent requests and with 60 milliseconds for unpacking: 860 walks, about 618,000 frames, with a warm start, a cold start, 40 moves in a row with a memory of 30 tiles, and a fast line. Once the four tiles of zoom 9 were here, no part of the park was blank. No part was drawn from the wrong land, a finer tile that was here was never overlooked, never more than two requests ran, no tile was asked for twice at a time, and the centre never left the park."
  - "The story of the page and every tile on its second drawing come from the same model, with an even speed and without the time for unpacking: zoom 10 begins at 0.06 seconds and asks for two tiles, zoom 11 begins at 0.37 and zoom 12 at 0.67, the fingers lift at 0.70, both tiles of zoom 10 arrive at 0.84, the tiles of zoom 12 at 1.62 and 2.40. Without the limit twelve tiles are asked for, and the middle is sharp at 2.38 in place of 1.62 seconds; the last tile comes at the same time if the rule for stopping stays, and 0.8 seconds later without it. In a slower pinch of 1.1 seconds two tiles of zoom 11 are asked for."
  - "Sizes are assumptions that were compared with made-up mountain land: contour lines, paths, streams and woods as a vector tile weigh 8 to 13 kB after gzip, without buildings and with few names; the same land as a picture of 512 pixels weighs 45 to 104 kB as WebP and 194 to 673 kB as PNG. The page assumes 30 and 60 kB, which favours the pictures. The code of the page with its library and fonts, 300 kB, is an assumption without a measurement."
  - "Clusters were built from 26,000 made-up places along 1,900 km of paths: 0.1 seconds for all nine zoom levels on the working machine, 40 markers at most in a map of 390 × 700 pixels, 149 in one of 1,440 × 900. A phone is slower, and its worker was not measured."
  - "Run in Chromium 159 with touch events: with touch-action none the land under the two fingers moved by 0.000 pixels over three zoom levels, and lifting one finger moved nothing. With touch-action auto the browser sent two pointercancel events and the pinch ended at zoom 9.97. With a pointer capture at pointerdown a mouse click on the marker went to the map. 24 pointer moves in one task led to one drawing."
  - "Facts were checked through search results on 2027-01-01, because MDN, W3C and webkit.org could not be opened from the working machine: wheel events with ctrlKey for a pinch on a trackpad in Chrome and Firefox, the map with arrow buttons as the W3C example for dragging movements, best-effort and persistent storage, preventDefault on webglcontextlost, listeners for the wheel that are not passive, the cap of seven days in Safari (WebKit 2020: seven days of Safari use without user interaction on the site, for storage that scripts can write, service worker registrations and cache included), 512 pixels for vector tiles in MapLibre. Left out for lack of a current source: what Safari sends for a pinch on a trackpad, and whether a map on the home screen of iOS shares stored data with Safari."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a map that people drag and zoom, with tiles, gestures, markers and offline areas."
reader_promise: "The reader can explain how a tile number follows from position and zoom, which tiles are loaded while the fingers still move, what fills the gaps, how markers and clusters work, and what a walker needs to take along for a day without a connection."
unique_angle: "Follow one pinch over three zoom levels on a weak mountain line, while two tiles of a zoom level in between are still on their way, with the same numbers in the text, the types, both diagrams and the model behind them."
what_this_adds_beyond_basics: "Tiles, markers and a cache are only the start. The page looks at the places where they meet: a zoom level that passes while both requests are busy, a stop that comes too late to save much, a finger that lifts later than the other one, a stand-in that is right but coarse, a closed path on a map that was saved on Tuesday, and a list for people who cannot read a canvas."
competitor_query: "map tiles frontend system design interview"
competitor_takeaways:
  - "Public answers explain the tile pyramid, loading what is in sight, and clusters of markers."
  - "Library documentation shows sources, zoom limits and tile sizes, and how a layer of vector tiles is styled."
competitor_gaps:
  - "Few say how many requests may run on a weak line, and when stopping one is worth it."
  - "Work without a connection is often one sentence: no size, no word on deleted storage, and no word on a closed path."
sources:
  - "https://leetcode.com/discuss/post/7369785/"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Pinch_zoom_gestures"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria"
  - "https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements"
  - "https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/"
  - "https://maplibre.org/maplibre-style-spec/sources/"
last_fact_checked_at: "2027-01-01"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This map tiles system design exercise is set in a national park. Walkers plan a day at a desk and open the same map again on a ridge, where the line is weak or gone. Many products share the problem: a surface far larger than the screen, a view that changes many times a second, data that arrives more slowly than the fingers move, and thousands of points that have to stay findable.

Candidate prompt: Design the browser map of a national park with 1,900 km of paths and 26,000 places, such as huts and springs. People plan a walk at a desk and open the map again on the mountain, on a phone with a weak line or none. They drag the map and zoom between nine levels. Walk through tiles, view, gestures and markers. Then follow a pinch from zoom 9 to zoom 12 while tiles of zoom 10 are still on their way. Close with a walk without a connection.

The scope is the browser: the view, the gestures, the list of wanted tiles, the two layers, the places, the search, the saved area and the messages. The map service makes the tiles and stores places and closed paths behind a contract. Finding a route, the position of the phone, a map that turns and land outside the park are out of scope.

# Clarifying Questions

- **How large is the land, and how deep do people zoom?** 60 × 45 km, from the whole park at zoom 9 on a desk to one hut at zoom 17. A phone of 390 pixels shows 41 km at zoom 9. A whole continent would change the saved area, not the loading.
- **Is it a drawn map or an aerial photo?** A drawn map. A photo has no lines to send, so its tiles stay pictures.
- **Where is it used?** At a desk before the walk, on a phone during it. So the weak line and the day without a connection belong to the first version.
- **What changes, and how often?** The land and the places a few times a year, in one edition; closed paths every day.
- **How many points?** 26,000, and nobody moves them. Buses that move every second would ask for another answer.
- **Who reads the map without seeing it?** People with a screen reader who look for a hut, a distance or a closed path. They need a list, not a picture.

# Architecture

There is one view: centre, zoom and size. The centre is stored as a part of the world, from 0 to 1, so no number depends on the zoom. Fingers, wheel, keys and buttons only change the view. The first change asks for an animation frame, later ones change the view again, and the frame draws what is true at that moment. When nothing changes, no frame runs.

The view decides which tiles are wanted. The world is a square that is cut into four at each level, so the number of a tile follows from position and zoom, and nobody has to ask a server which tile comes next. Between two levels the tiles of the lower one are drawn up to twice as large. With vector tiles only the shapes grow; the width of a line and the size of a name are set for the exact zoom, so nothing is blurred. Above zoom 14 there are no further tiles, and the shapes of 14 are drawn at a larger scale.

Requests come from the list of wanted tiles and never from an event. Two run at a time on the weak line. One at a time would leave the line empty for 0.3 of every 0.54 seconds, while it waits for the next first byte. With two it is empty for 0.3 of every 0.78 seconds. More than two share the line, so the tile in the middle comes later, and every request that has left is bytes that nobody can take back when the finger moves on. The limit has a price when the view rests: six missing tiles take 2.3 seconds in pairs and 1.7 at once. The middle is sharp first in pairs, at 0.8 seconds. Somebody who wants both lets more start as soon as the fingers are up; in our pinch the screen is then complete at 2.0 instead of 2.4 seconds, and the middle at 2.0 instead of 1.6.

This limit is the main rule for a fast pinch. At zoom 10 the page asks for two tiles, and no more may start. Zoom 11 passes before they are here, so nothing of it is asked for. Without the limit the same pinch asks for twelve tiles: four of zoom 10, two of zoom 11, six of zoom 12. No timer is needed, and the same rule holds for the wheel, a trackpad and the plus button. A slower pinch does ask for tiles of zoom 11, and that is right, because there is time to see them.

Stopping requests saves less than many people expect. The bytes of a small tile leave the service almost at once, and a stop needs half a trip to get there. So a request is stopped only if nothing of it has come yet, and if its land has left the screen or its level is now too fine. The second case is needed for zooming out, because then no land leaves the screen. The four tiles of zoom 9 are never stopped, since every view can need them. In our model this saves about 5% of the bytes; its real use is that the next request may start. When one request in ten stays silent and people zoom in and out, the screen is complete 0.7 seconds after the last move, and 1.4 without the second case. A tile whose bytes are arriving is finished: it may be needed when the finger comes back. To know that, the page needs the moment when a reply begins, so the call for a tile settles then and not with the last byte.

A reply or an error counts only if its request is still the one noted for the tile. Without this check the error of a stopped request arrives late and marks the next request for the same tile as failed. The request stays noted until a worker has unpacked the tile. If it were given up with the last byte, the next look at the list would find no request and no shapes, and ask again: in a small test 64 requests for four tiles.

The address holds centre and zoom, so a link shows the same land. It is written with replaceState half a second after the last change, because browsers limit how often a page may change its address, and because nobody wants to go back through forty small drags. Opening a place adds one entry to the history, with the id of the place, so the back button closes the card. The size of the screen stays out: a friend has another phone.

What is missing is filled. The nearest coarser tile that is here is cut and drawn larger. When people zoom out, finer tiles that are here lie on top of it. The four tiles of zoom 9 cover the park and are never thrown away. Once they are here, every part of the park has something to draw. The centre of the view cannot leave the park, so a flick does not end on empty land. At zoom 9 a screen still shows land outside the park; it stays plain. The key of a tile says where it belongs, so a tile that comes late can only be drawn in its own place. The key also holds the edition of the map, so an old tile never lands between new ones.

The first visit has no stand-in. On the weak line the page takes 0.3 seconds and the code 2.7, if it weighs 300 kB; opening the connection comes on top. The page itself names the edition of its tiles. If only the list of closed paths named it, one failed call would leave the whole map empty. So the first two tiles leave at once, together with the small list of closed paths: the first picture comes after 3.8 seconds, a sharp screen at zoom 12 after 5.4. Only then the 0.5 MB of places follow, because they would take a large part of the line from the tiles. The first markers stand on the map after 10.6 seconds. Until the first tile is here, the map is a plain area with the words Loading the map.

Two layers lie above each other. The canvas holds the land, the paths, the names and the closed paths. The markers are buttons in a second layer. A drag moves this layer as a whole; a zoom gives each button a new position. Both are changed in the same frame, so a marker does not swim behind the land.

The places are loaded once for each edition, all 26,000. A worker builds the clusters for each zoom level from fine to coarse: what is a cluster at zoom 13 is one point for zoom 12. Since the clusters belong to the park and not to the screen, a marker does not jump when the map is dragged. The markers of the old level stay on their land until those of the new one are here. The request to the worker names a zoom level, and a reply for a level that has passed is thrown away.

# Tradeoffs

**Vector tiles versus pictures.** Pictures need one image element for each tile and no drawing code, and every old phone can show them. Between two levels they are stretched and blurred; a map that always comes to rest at a whole level avoids that, but then a pinch does not end where the fingers end. They need a second set for a dark map, and 60 kB is a low guess for a picture that is sharp on a screen with three dots for each pixel. They also need levels above 14, where the vector tiles end. If they stop at 16, the view that Nadia saves, 9 × 16 km, is 1,182 pictures or 71 MB in place of 104 tiles or 3.1 MB. Vector tiles need a worker that unpacks them and WebGL that draws them, and every phone pays with its battery. The names are the hardest part: a worker has to place them so that none covers another and none is cut at the edge of a tile. A library such as MapLibre GL does the drawing, the names and the gestures. It has its own rules for which tiles are asked for and when a request is stopped. To get ours, we would put our own loading in front of it. The markers, the closed paths, the search, the list, the saved area and the address are ours in any case. In an interview, explain the part of the library too.

**Two requests versus six.** The number follows from the line: what it carries during one trip, divided by the size of a tile, plus one. On a line of 50 Mbit/s with a trip of 0.05 seconds that would be eleven, and six are enough. The page does not trust the name of the network: it takes the time and the size of its last tiles. If the server sends one reply after the other, as HTTP/2 and HTTP/3 allow, all six can be asked for at once with the middle first; whether it does depends on the server.

**A ring around the screen versus nothing.** A ring would make short drags smooth. On a phone it is 14 tiles for 6 that are seen: 420 kB of data and battery for land that may never be looked at. At a desk with a fast line the ring is right.

**Clusters on the phone versus on the server.** On the phone they cost 0.5 MB once, and then every filter and every zoom works without a request and without a connection. With millions of places, or places that move, the server has to send clusters for the box in view.

**Buttons versus markers on the canvas.** Buttons have a name, a focus, a large area for the finger and a place in the tree that a screen reader walks through. They stay out of the Tab order, because forty stops that change with each zoom help nobody, but they are not hidden. The search and the list come first in the page, for people who read it from top to bottom. On a phone people with a screen reader slide a finger over the screen and hear "Larch Hut" or "12 places". That says where something is, which no list can. On a canvas all of this has to be built again. The price is a new position for each button in every frame of a zoom. With the 40 of a phone or the 150 of a large window that is little. With many hundreds, draw them on the canvas and keep the list.

**A waiting time while the zoom changes versus none.** The page could ask for nothing while the zoom changes. In our model that saves about a fifth of the bytes, but the picture stays coarser while the fingers move, and it is complete a little later. With only two requests at a time the gain is not worth a timer. Who pays for each megabyte may decide otherwise.

**One area versus the whole park.** The whole park is 1,439 tiles (4 + 9 + 25 + 80 + 285 + 1,036 from zoom 9 to 14), 43 MB and a little more with places and cards. At home that is less than a minute, on the weak line more than six minutes. So why not always take all of it? Many phones are full, some people pay for each megabyte, and the area is the one that still works at the parking place. A second button for the whole park is a fair addition.

# Failure Modes

**A tile fails, or stays silent.** The coarser tile stays. When no byte has come for three seconds, ten times the usual wait, the page gives up the request, because two silent requests would hold up all others. Eight seconds would be too long: with one silent request in ten, the screen was complete 2.2 seconds after the last move in our model, and 1.0 with three seconds. The page asks again after 2 seconds, then 4, 8, 16 and 30. After these five it waits for the next touch. A 404 is an answer, so that tile is never asked for again. The time is noted for each tile, so a drag does not repeat anything: in the model a service that failed at once got 8 requests in three seconds of dragging, and 91 without this rule. A failed tile of zoom 9 has nothing coarser. There the map is a plain area with its markers. A failed tile is not an error message: at most the corner of the map says that details are missing.

**The line is gone outside the saved area.** The coarser tiles stay, and the map says "Not saved here". The tiles wait and ask again as above. The online event of the browser tells of a network and not of a line that works, so the first reply decides that the line is back.

**A path is closed after the area was saved.** This is the dangerous case. If closed paths were part of the tiles, a tile from June would show a path as open in August. So they are a small list, drawn above the land, with the time at which the service made it. A time set by the phone would give a list from the cache the date of today. Without a connection the map cannot know better, and it says so, with the date: "Closed paths: Tue 29 Dec, 18:10". When the line is back, this list is asked for before any tile, and also when somebody comes back to an open page. Two requests can overtake each other, so a list that is older than the one on the map is thrown away.

**The list of closed paths does not come.** The map works without it, but it says "Closed paths: not known". An empty list would look like good news.

**A new edition of the tiles.** The list of closed paths names the newest edition, because it is asked for most often. The edition is part of the key and of the address of each tile, so old and new tiles never mix, and the browser cache may keep each tile for a year. The page changes when the four tiles of zoom 9, the screen and the saved area are here in the new edition, because paths of two editions would not meet at the edge of a tile. Until then it asks for tiles of the old one, so the service has to keep that for some weeks.

**The area was saved on the wrong device.** Stored data belongs to one browser on one device. Who plans at the desk gets a link for the phone, and the button to save is on the phone.

**There is no room for the area.** The page deletes the part that it had and says how much room is missing. Half an area would look like a whole one.

**The browser deletes the saved area.** Stored data is best effort by default and can be deleted when space is short, usually for the whole site at once. The page asks for persistent storage; whether it gets it depends on the browser. Safari deletes what a page has stored after seven days of Safari use in which nobody has tapped or clicked on the site. Opening the page is not enough. After that the service worker is gone as well, and the page does not open on the mountain. No message can help there, so the check has to come before the walk, and it is a button: the tap itself counts.

**An old answer hides a new one.** The service worker answers tiles, places, cards and the page from the cache first; their edition belongs to their address. The list of closed paths comes from the network first. From the cache first it would stay at the day of saving, also at home.

**The browser takes the finger.** Without touch-action the browser scrolls or zooms the page after the first pixels and sends pointercancel. The gesture then ends like a lifted finger, and the pointer leaves the list of fingers, or the next touch would be taken for a pinch. For a wheel or a trackpad touch-action does nothing. There the listener has to call preventDefault, and it has to be registered with passive: false.

**A pinch ends as a tap.** Two fingers never lift in the same moment. The one that stays goes on as a drag from where it is. It moves two pixels and lifts, and a page that counts from there would see a tap and open a card. So a finger that was part of a pinch can no longer tap or flick.

**Two fingers report the same point.** The distance is then 0, and 0 divided by 0 breaks the view for good. No distance counts as less than 10 pixels.

**A click is lost.** With the pointer captured at pointerdown, the click of a mouse goes to the map and not to the marker. So the capture waits until the finger has moved eight pixels.

**The phone takes back WebGL memory.** This happens to pages in the background. The canvas is empty after the webglcontextlost event. The browser gives the memory back only if the page calls preventDefault on that event. The page keeps the unpacked shapes, so it can fill the memory again.

**The zoom runs against its limit.** The limit has to come before the new centre is worked out. Cut off afterwards, the land jumps: in one test by 131 pixels.

**Two hundred places at one point.** A cluster that does not open even at zoom 17 shows its places as a list.

# Metrics

Track the time from the last finger to a complete screen, by line and device, the share of frames in which a coarser tile stands in, and the time to the first picture on a first visit. Track bytes for each minute of use, requests that were stopped, and bytes that came for nothing. Count saved areas that were found incomplete or gone at the check before a walk; this number says more than the number of downloads. Track how old the list of closed paths is when somebody opens the map. Ask people who use the list how long they need to find a hut.

# Rollout

Start with the view, the wanted tiles, the stand-ins and the plus and minus buttons, without places. Test the fast pinch on a slowed line in this first step, because everything else relies on it. Then add the places with the list beside the map, and only after that the markers: in this order the list cannot be forgotten. Closed paths come next, with their time. The saved area comes last, first for a few people who walk anyway, with the check on the evening before. Keep five tests in every step: once zoom 9 is here no part of the park is blank, the land under the fingers does not move, never more than two requests run on the weak line, a late error does not touch the next request, and a closed path is shown on an old tile.
