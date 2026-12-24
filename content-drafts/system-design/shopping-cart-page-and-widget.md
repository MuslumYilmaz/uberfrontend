---
title: "Design a Shopping Cart Page and Cart Widget"
slug: "shopping-cart-page-and-widget"
family: "system-design"
tech: "frontend"
audience: "Frontend engineers preparing for senior system design rounds on shops, carts and other personal data on cached pages"
intent: "Teach a concrete cart design: one server cart behind a page and a header widget, a number on cached pages, quantity changes that stay in order, a guest cart that joins the account, lines that the shop changes, several tabs and a silent cart service."
target_words: 1300
primary_keyword: "shopping cart frontend system design"
status: "converted"
content_schema_version: 2
target_level: "senior"
timebox_minutes: 20
candidate_prompt: "Design the cart page of an online shop and the cart widget in its header, which shows the number of items and opens a short list. Shop pages come from a cache, and many guests sign in later. Shoppers keep several tabs open while prices and stock change. Explain where the cart lives, how the header gets its number, and how a changed quantity is saved. Then cover sign-in and a silent cart service."
constraints:
  - "Shop pages are cached and the same for everybody."
  - "The server decides prices, discounts and stock."
  - "The work ends at the checkout button."
expected_decisions:
  - "Keep the HTML of cached pages free of the number: an empty slot of fixed width, filled from a cookie the server sets and corrected by one small request."
  - "Let the cart page and the header read one store per tab that holds the confirmed cart and the pending quantities; each request sets a final number and names the version it is based on."
  - "Let the server merge the guest's cart once at sign-in and decide prices and stock, and ask the shopper before checkout when a line costs more or runs short."
prerequisites:
  - "HTTP caching"
  - "Cookies"
  - "Idempotent requests"
core_skills:
  - "Personal data on cached pages"
  - "Pending and confirmed state"
  - "Versioned writes"
  - "Sync between tabs"
guided_mock: false
evaluation_must_cover:
  - "Both views read one store; the server owns the cart."
  - "Cached HTML holds a fixed slot, never the number."
evaluation_strong_signals:
  - "A request sets the quantity and names its cart version."
  - "The server merges a guest's cart once, by a stated rule."
evaluation_expert_stretch: "Comparing versions only within one cart, across tabs."
evaluation_red_flag: "Computing the final total in the browser."
notes_for_conversion:
  - "The task, the shop, the names, the numbers and the wording are ours."
  - "Keep the merge rule, the handling of changed lines and the order of two changes out of every public text; name them as topics only."
  - "Keep the cart service behind its API; the browser owns the slot, the store, the order of changes, the panel and the messages between tabs."
  - "Maintain exact V2 practice parity across the draft, index and metadata, and ship exactly two local SVG diagrams."
search_intent: "Prepare a frontend system design answer for a shopping cart page and a header cart widget that show one cart on cached pages."
reader_promise: "The reader can explain where the cart lives, how a cached page gets its cart number without a layout shift, how quantity changes are saved in order, how a guest's cart joins the account, and how changed prices, stock and other tabs are handled."
unique_angle: "Follow one shopper from two bowls added as a guest through sign-in, a refused quantity, a second tab and a price rise, with the same numbers in every table and diagram."
what_this_adds_beyond_basics: "Goes past a cart in one component: a personal number on a page that a cache sends to everybody, rules for lost, late and refused replies, a stated rule for two carts at sign-in, and lines that change while the shopper reads them."
competitor_query: "shopping cart frontend system design"
competitor_takeaways:
  - "Cart exercises in one component agree on lines, quantities and derived totals, as our own React exercise does."
  - "Browser documentation explains caching, cookies, popovers and messages between tabs one by one."
competitor_gaps:
  - "A cart in one component leaves out guests, other tabs, lost replies and prices that change."
  - "The documentation of the single parts does not combine them into rules for one cart that several views and tabs show."
sources:
  - "https://www.rfc-editor.org/rfc/rfc9111"
  - "https://www.rfc-editor.org/rfc/rfc9110"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API"
  - "https://html.spec.whatwg.org/multipage/web-messaging.html"
  - "https://html.spec.whatwg.org/multipage/interaction.html"
  - "https://web.dev/articles/bfcache"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Popover_API"
  - "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html"
last_fact_checked_at: "2026-12-24"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Prompt

This shopping cart frontend system design exercise follows one shopper, Nora, through an online shop for tableware. The task looks small: one cart page and one widget in the header. The work lies in what surrounds them. Shop pages come from a shared cache and are the same for everybody, the shopper may be a guest, several tabs are open, and prices and stock change while the cart is full.

Candidate prompt: Design the cart page of an online shop and the cart widget in its header, which shows the number of items and opens a short list. Shop pages come from a cache, and many guests sign in later. Shoppers keep several tabs open while prices and stock change. Explain where the cart lives, how the header gets its number, and how a changed quantity is saved. Then cover sign-in and a silent cart service.

The browser-facing scope covers the slot in the header and the source of its number, the store in each tab, quantity changes and their order, the merge at sign-in, lines that the shop changes, messages between tabs, the widget as a component, failures and measurements. Payment, shipping costs, recommendations and wish lists stay out. The cart service is a black box behind its API, and the work ends at the checkout button.

# Clarifying Questions

- **Can a guest have a cart?** Yes. The server creates it at the first add. A guest may sign in later, also at the checkout button.
- **Does a cart line hold stock?** No. The cart shows what is left, and only an order takes it. Holding stock for every open cart would make products look sold out that nobody buys.
- **Who decides prices and discounts?** The server. A cached product page can still show an old price, so an add sends the price that the page showed.
- **Does one shopper use several tabs or devices?** Yes. Tabs of one browser agree within moments. Another device sees a change at its next look.
- **How old may the number in the header be?** It may be old for a moment after a change on another device. It must not move the header when it arrives.

# Architecture

The HTML of a shop page holds a cart link with an empty slot of fixed width, wide enough for "99+". The number comes from a small cookie that the cart service sets with each reply and that a script can read. A few lines of inline script directly after the slot fill it while the page is parsed, so the number is normally there with the first paint and nothing moves. A cached page cannot carry a fresh nonce, so a content security policy allows these lines by their hash. After load, GET /api/cart/summary checks the number once. A visitor without a cart has no cookie, and the page sends no request.

A second cookie, HttpOnly, holds the guest's cart id. Both cookies come only from API replies that no shared cache stores. A shop page sets none: [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111) says that Set-Cookie does not inhibit caching, so a stored page could give one shopper's cart to everybody.

CartStore, one per tab, holds the last cart the server confirmed and, per line, the number the shopper wants. HeaderCount, CartPanel and CartPage compute what they show from both. The cart page is private and rendered per request, so it brings its lines with it. The panel loads its code when the pointer or the focus reaches the button, and its lines when it opens.

A click on plus changes the wanted number at once and marks the line as saving. 400 ms after the last click the store sends one request. It sets the final number and names the cart and the version that was shown at the first click. The server refuses the change if that same line changed after that version, if the stock is too low or if the product is no longer sold. Every reply to a write brings the whole cart with its version and its total.

At sign-in the server merges the guest cart into the account's cart and retires it in the same step. For the same product the larger number stays, and the cart page names each line that the account brought.

The numbers of the example: as a guest, Nora has two blue bowls at €14.00 and linen napkins at €9.00, version 3. Her account holds one blue bowl and an oak board at €32.00, version 31. After the sign-in, version 32 has 4 items. Three clicks ask for 5 bowls, but only 4 are left, so the line returns to 2 with the reason. She sets 4, which makes version 33 with 6 items. When the napkins rise to €11.00 she accepts the price: version 34, total €99.00.

# Tradeoffs

**A cookie versus a request versus localStorage for the number.** A request alone shows the number late on every page, and visitors without a cart send it too, because the page cannot know that they have none. A number in localStorage can only be corrected by a script on the same origin, not by the redirect after a sign-in. The cookie costs some bytes per request, an inline script, and a number that is old for a moment after a change on another device.

**Setting a quantity versus adding to it.** PUT is idempotent in [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110), so a request that sets 5 can be repeated after a lost reply. "Plus one" cannot. The cost is a short pause before saving, because the store waits for the last click. Add to cart does add, because a product page does not know the current number, so it carries a request id that the server counts once.

**One version per cart versus one per line.** Discounts and the total depend on all lines, so the version belongs to the cart, and an older cart never replaces a newer one. A conflict is still decided per line. If every newer version counted as a conflict, two quick changes to two lines would refuse each other.

**The larger number versus a sum versus a question.** A guest cannot see the account's cart and may add the same bowl again, so a sum would count it twice. A question would delay checkout. The larger number can bring back a quantity that was lowered earlier, and that is why the page names the lines that came back.

**Asking versus changing silently.** A higher price, less stock or a product no longer sold waits for the shopper's decision before checkout. It costs one more click. A lower price only gets a note, because nobody has to agree to pay less.

**A panel versus a link on a phone.** A panel would fill a small screen like a second cart page, but without an address. The [HTML standard](https://html.spec.whatwg.org/multipage/interaction.html) lets Back close such a panel on platforms like Android; on other phones Back leaves the page. A plain link to the cart page has neither problem and costs one page load.

**Messages versus polling.** Eight tabs that ask every 30 seconds send 16 requests a minute for numbers nobody looks at. A message costs no request, but it does not reach another device.

# Failure Modes

**The cart service is silent.** Shop pages keep working with the link and the last number, and the check ends after two seconds. The cart page shows an error with a retry button. It never shows an empty cart, because that would tell the shopper that everything is gone.

**The reply to an add is lost.** The page cannot know whether the add arrived, so it says that it could not confirm it. The next attempt repeats the same request id and counts once.

**Replies arrive in the wrong order.** Each reply counts for its own line. Its cart replaces the stored one only if its version is not older.

**Another tab changed the line first.** The server answers 409 with the reason and the current cart. The line shows the other number and says where it came from.

**A tab sleeps or waits behind the Back button.** It gets no message from the [Broadcast Channel API](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API). The [article on the back/forward cache](https://web.dev/articles/bfcache) names a changed cart as an example of old data on such a page. The tab asks again when it becomes visible.

**A message comes from the guest cart after a sign-in.** Versions of two carts cannot be compared, so a message with another cartRef makes the tab read the cart from the server.

**The shopper leaves during the pause.** The store sends the change at once with a fetch that may outlive the page.

**A screen reader user changes the cart.** Focus stays on the button after an add, and a polite status names the product and the number. The explanation of [WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) uses an add to a shopping cart as its example. The status speaks once per saved or refused quantity. The panel is a [popover](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API): Escape closes it and returns the focus to the button.

# Metrics

Track failed adds by reason, the time until the number is visible, the share of page views where the check corrects the cookie, refused changes per hundred and, in browsers that report it, layout shift that starts in the header. Many corrections mean that carts change on other devices. Many "changed-elsewhere" refusals mean that tabs miss each other's messages. A checkout that often comes back with a cart to review means that shoppers see a changed price or stock too late.

# Rollout

Ship the slot, the cookie and the check first, while the old cart page stays, and compare the layout shift and the number of requests. Add the store and the new cart page next, with quantity requests that name their version, and watch refusals by reason. Add the messages between tabs and the panel after that. Keep three tests in every step: three quick clicks make one request, a late reply never brings an older cart back, and a lost reply to an add never adds twice.
