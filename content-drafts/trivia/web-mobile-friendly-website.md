---
title: "How do you build a website that works well on phones?"
slug: "web-mobile-friendly-website"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who know media queries and have to explain to a manager what else a phone needs"
intent: "Give an order that is easy to keep in mind, show one page before and after the repair, and say what each step costs and what can wait."
target_words: 2500
primary_keyword: "mobile friendly website"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-30 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript, as for the other pages about websites in general."
  - "The farm, its visitors and its numbers are invented. The hours in the table of costs are our guess, and the page says so."
  - "The old and the new page were built and opened in Chromium 159.0.8154.112 (headless) with a layout of 360 by 740 CSS px, three device pixels for each CSS px, mobile emulation and touch. The new page has the CSS that the text prints and no other CSS. Its HTML is the printed HTML, with the content of the farm in place of the marks. It was also opened at 320, 991, 992 and 1280 px. Every size in the first two tables was measured in that run, and the pictures of the pages were looked at."
  - "Also run: step 1 without the viewport line (980 px, shrunk), without the box and the styles (960 px), without the rule for img (1,616 px), without the box (672 px) and with 1fr instead of minmax(0, 1fr) (672 px, because the box stands in a section; without the section it was 360 px), step 1 alone (360 px), without the line for body (button and photo 312 px wide instead of 328), all text twice as large (360 px wide, and 413 px without overflow-wrap; also with a long mail address, at 360 and 320 px), the box reached with Tab and scrolled with the arrow key, a tap on the button of the page with and without (hover: hover), the downloads in the table on mobile first, a CSS file for wide screens that came two seconds late (the text did not wait for it), srcset with one to four device pixels, picture with WebP and with a type that the browser does not know, 100vh, 100svh, 100lvh and 100dvh (all 740 px)."
  - "The 1,100 visits in the follow-ups come from the usual formula for two shares (2 and 4 of 100, 5 percent error, 80 percent power): 1,141 visits before and as many after."
  - "The quiz was run with a picture of 4,000 px and 1.2 MB: hidden with max-width, hidden in the base with min-width, and hidden with a second CSS file, the phone loaded 1,218 KB each time. With srcset it loaded 104 KB. An img that is hidden and also has loading=\"lazy\" was not loaded in Chromium 159, so the page says that hidden pictures can still be loaded, and not that they always are."
  - "The specification of this page asked why phones load less when the base styles are the small ones. The run shows that the order of the rules changes nothing, also for a background picture that only wide screens get, so the page says that."
  - "A CSS file whose media attribute does not match was loaded in the run. MDN says so in its guide on media queries and says the opposite in its page on the rel attribute (search excerpts)."
  - "Not run, because no phone and no Safari were at hand: the zoom of Safari into fields below 16 px (search excerpts of several guides and bug reports), the keyboards for type=tel, inputmode and autocomplete, the keyboard over the page, the address bar with 100vh and dvh, the safe area on an iPhone, and pages that are thrown away when memory is short."
  - "The sites of the W3C, MDN, web.dev, WebKit, Chrome for Developers and the search documentation of Google were not opened. The network of the work session allows only a few hosts, so the sources below were read as excerpts in a web search on 2026-12-30: target sizes and their exceptions, 320 px and the exception for tables, 48 px, the values of LCP, INP and CLS at the 75th percentile, 980 px without the viewport line, the units dvh, svh and lvh, device mode without address bar, viewport-fit=cover with the safe area (a bug report of WebKit says that the bottom value can be there without it), USB debugging with chrome://inspect, formats in picture, and that the search reads the phone version of a page. That remote debugging of an iPhone needs a Mac is general knowledge."
  - "The page does not mention interactive-widget=resizes-content, which lets the keyboard shrink the layout in Chrome 108 and Firefox. The excerpts say that Safari does not have it."
  - "The page names Bootstrap, Chrome, Safari and Firefox, because candidates name them. It names no company."
  - "Internal links point to free pages only. What they explain is not repeated: css-make-element-responsive has the CSS techniques, html-img-srcset the attribute, and web-performance-optimize-load-time the loading."
search_intent: "A frontend candidate wants to answer what to plan for when a website has to work well on phones, and what mobile first and responsive design mean in practice."
reader_promise: "You can answer in under a minute in five steps, say what comes first when there is one day only, and name what a test in the browser does not show."
unique_angle: "One small page is opened at 360 px, before and after the repair. The page gives the sizes and downloads that we measured in Chromium, says which parts must go live together, and what each step costs."
what_this_adds_beyond_basics: "What a list of tips leaves out: which parts of the repair must go live together, why 1fr lets a table push the page wide, that a hidden img is still loaded in either order of the rules, what each step costs, and which part of a phone the device mode does not show."
competitor_query: "mobile friendly website"
competitor_review_file: "content-reviews/trivia/javascript/web-mobile-friendly-website.json"
competitor_takeaways:
  - "GreatFrontEnd separates the goal (responsive) from the way to it (mobile first), and says that mobile first is not faster by itself."
  - "MDN lists what to check for people on phones: targets, zoom, pointer events, menus and pictures for small screens."
  - "BrowserStack gives a list of steps from the viewport line to a test on real devices."
competitor_gaps:
  - "The excerpts of the GreatFrontEnd answer stay with layout and breakpoints. They do not mention fields, keyboards or the bars of a phone."
  - "The excerpts of the MDN pages give advice point by point, without an order for a team with little time."
  - "The excerpts of the BrowserStack guide show no page before and after, and do not say what a step costs."
sources:
  - "https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html"
  - "https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html"
  - "https://www.w3.org/WAI/WCAG21/Understanding/reflow.html"
  - "https://web.dev/articles/accessible-tap-targets"
  - "https://web.dev/articles/vitals"
  - "https://web.dev/blog/viewport-units"
  - "https://web.dev/articles/responsive-web-design-basics"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Viewport_meta_element"
  - "https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries/Using_media_queries"
  - "https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/inputMode"
  - "https://developer.chrome.com/docs/devtools/device-mode"
  - "https://developer.chrome.com/blog/viewport-resize-behavior"
  - "https://webkit.org/blog/7929/designing-websites-for-iphone-x/"
  - "https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing"
  - "https://web.dev/articles/defining-core-web-vitals-thresholds"
  - "https://developer.chrome.com/docs/devtools/remote-debugging"
  - "https://web.dev/learn/design/picture-element"
last_fact_checked_at: "2026-12-30"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

A manager asks: "Our website has to work well on phones. What do you plan for?" It also comes as "How do you make a website mobile friendly?" or "What is mobile first?". The follow-ups ask what comes first when time is short, how mobile first differs from desktop first, whether a native app would be better, and how you test.

# Short Answer

I start with the people. Who opens the site on a phone, where are they, and what do they want to finish? I take one number to watch, such as reservations per 100 phone visits.

Then I plan five steps, in this order:

1. **Layout.** One column that fits the screen. Only a wide table may scroll sideways, in its own box.
2. **Fingers.** Large fields and buttons, the right keyboard, and nothing that shows only on hover.
3. **Speed.** Small pictures and little JavaScript, for cheap phones and weak connections.
4. **Bars.** The address bar and the keyboard cover a part of the screen. Nothing important may hide there.
5. **A real phone.** Somebody uses the page on it, and I watch. Then I look at my number again.

# Deeper Explanation

## Start with the people and one number

A mobile friendly website is one on which people with a phone finish what they came for.

The example is invented. On a farm, visitors pick their own strawberries. The website shows when the fields are open, and people can reserve a time. Many open it on the way there: in the sun, with one free hand and a weak connection.

Ask the manager three questions first:

- **What do people come for?** Here: is a field open, and is there a free place?
- **Which phones do they have?** The visitor statistics show a part of it: system, browser and size of the screen. Test with a cheap phone too.
- **Which number should change?** Here, 7 of 10 visits come from a phone. But only 2 of 100 phone visits end with a reservation. On a laptop, it is 9 of 100.

Of 1,000 visits, 700 come from a phone. If 4 of 100 end with a reservation instead of 2, the farm gets 14 more. And the largest search engine uses the phone version of a page for its results.

## One day only: what comes first?

First what stops people, then what annoys them. The hours are our guess for this small page:

*One day with the five steps*

| Step | What it costs | In the one day? |
|---|---|---|
| **Before you start** | Half an hour. Watch somebody use the old page | Yes |
| **1. Layout** | Three hours. Check the wide page again too | Yes, all of it |
| **2. Fingers** | One and a half hours. Text that showed on hover needs a place | Yes |
| **3. Speed** | One hour. From now on, each photo needs several files | Only the first photo |
| **4. Bars** | Nothing here: no full-screen menu, nothing fixed to the edge | Look at it in step 5 |
| **5. A real phone** | Two hours | Yes, always |

In step 5, ask somebody who does not know the page to make a reservation, and say nothing. Then repair the first thing that stops them.

## Mobile first or desktop first?

**Mobile first:** the base styles are for the small screen, and `min-width` rules add things for wide ones. Step 1 does this. **Desktop first:** the base is the wide page, and `max-width` rules take things back.

Mobile first often needs fewer rules, because one column is what a page does by itself.

Does a phone load less with mobile first? Not because of the order. We tried it:

*What Chromium 159 loaded at 360 px*

| What we wrote | What the phone loaded |
|---|---|
| A small background picture for phones and a large one for wide screens, in either order | Only the small one |
| A background picture only for wide screens, in either order | No picture |
| An `<img>` with `display: none` on phones | The whole picture |
| A CSS file with `media="(min-width: 62rem)"` | The whole CSS file, but the page did not wait for it |

So the pictures matter, not the order of the CSS. For an `<img>`, choose the file in the HTML, with [srcset](/html/trivia/html-img-srcset). One exception: Chromium did not load a hidden `<img>` that also had `loading="lazy"`.

Choose mobile first for shorter CSS, not for fewer bytes.

## Responsive, adaptive, m. site, PWA or native app

The farm needs the first one. Most people visit it once a summer, and few install an app for that:

*Five ways to reach a phone*

| Way | What it is | When to choose it |
|---|---|---|
| **Responsive** | One page at one address. CSS fits it to every width. | Almost always. Start here. |
| **Adaptive** | A few fixed layouts. The browser or the server picks one. | One part must be really different on a phone, such as a seating plan. |
| **Separate m. site** | A second website for phones, with its own address. | Hardly ever. You look after two sites, and shared links can open the wrong one. |
| **Progressive web app (PWA)** | A website that people can install, with its own icon and window. A script in the background, the [service worker](/javascript/trivia/js-service-workers-modern-web-apis), lets parts work without a connection. | People come back often, and the connection breaks a lot. |
| **Native app** | A program from the app store, for iPhone, Android or both. | People use it every week, or the browser cannot do what you need. You pay for one or two more programs. |

# Example

## Example: one page, before and after

We built the farm's page twice: an old one, 960 px wide, and a new one with the code of steps 1 to 3 and no other CSS. All our measurements come from Chromium 159, the browser that Chrome is built on, set up as a phone. We did not use a real phone.

The screen was 360 CSS pixels wide. A CSS pixel is the `px` of your styles.

*What we saw and measured at 360 px*

| What we looked at | Old page | Old page with the viewport line | New page |
|---|---|---|---|
| **What you see** | The whole page, and most of it tiny | The photo and the table are cut off. The form is outside the screen | One column. Only the table is cut off, and it slides sideways |
| **Text of 16 px looks like** | 6 px | 16 px | 16 px |
| **The button in the form looks like** | 24 by 8 px | 64 by 21 px | 328 by 44 px |
| **Width of the page** | 980 px, shrunk to 37% | 960 px | 360 px |

## Step 1: layout

Step 1 has three parts, and **they must go live together**. Steps 2 and 3 can follow later, one at a time.

**The viewport line** goes into the `<head>`:

```html
<meta name="viewport"
  content="width=device-width, initial-scale=1">
```

Without it, a phone lays the page out for a wide screen, usually 980 px, and shrinks the result. With it, the layout gets the real width. Do not add `maximum-scale=1` or `user-scalable=no`: people with low vision need the zoom.

**The table gets a box** that slides, inside a `<section>`:

```html
<main class="page">
  <nav class="wide">…</nav>
  <h1 class="wide">Pick your own strawberries</h1>
  …
  <section>
    <h2 id="open">Open this week</h2>
    <div class="times" tabindex="0"
      role="region" aria-labelledby="open">
      <table>
        …
        <tr>
          <th scope="row">Long Field</th>
          <td>8:00 to 18:00</td>
          …
        </tr>
        …
      </table>
    </div>
    …
  </section>
  …
</main>
```

**The styles** replace the old ones:

```css
body { margin: 0; font: 1rem/1.5 sans-serif; }
.page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
  max-width: 60rem;
  margin: 0 auto;
  padding: 1rem;
  overflow-wrap: break-word; /* for long words */
}
img { max-width: 100%; height: auto; }

/* The table slides in its own box. Its first
   column stays, and hides what slides below it */
.times { overflow-x: auto; }
th, td { padding: 0.5rem; text-align: left; white-space: nowrap; }
.times th:first-child {
  position: sticky;
  left: 0;
  background: #fff;
}
/* A second column, where there is room for it */
@media (min-width: 62rem) {
  .page { grid-template-columns: minmax(0, 1fr) 17rem; }
  .wide { grid-column: 1 / -1; } /* over all columns */
}
```

The page is now 360 px wide. Then we left out one part at a time:

*How wide the page gets at 360 px*

| What is missing | Width of the page | Why |
|---|---|---|
| The viewport line | 980 px, shrunk to 37% | The phone lays it out for a wide screen |
| The box and the styles | 960 px | The old widths still count |
| The rule for `img` | 1,616 px | The photo is 1,600 px wide, plus 16 px of padding |
| The box `.times` | 672 px | The table is 656 px wide and sticks out |
| `minmax(0, 1fr)`, with `1fr` in its place | 672 px | A column of `1fr` does not get narrower than its content. Here, this is the `<section>` with the table |

With `tabindex="0"`, people without a mouse can reach the box and scroll it with the arrow keys. `role="region"` and the label give it a name for screen readers.

The other way is **cards**: each row becomes a small block of its own. The task decides:

- **Let it scroll** when people compare rows: which field is open on Sunday? The price: Sunday is out of sight at first.
- **Make cards** when people read one row at a time. The price: a longer page.

More ways are in [making an element responsive](/css/trivia/css-make-element-responsive) and [Grid or Flexbox](/css/trivia/css-grid-vs-flexbox).

## Step 2: fingers

This goes into the `<form>`:

```html
<label for="name">Name</label>
<input id="name" name="name" autocomplete="name">

<label for="phone">Phone number</label>
<input id="phone" name="phone"
  type="tel" autocomplete="tel">

<label for="people">How many people?</label>
<input id="people" name="people" inputmode="numeric">

<button>Reserve</button>
```

```css
/* 1rem is 16px, unless the page changes
   the text size of html */
input, button {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 0.75rem;
  font-size: 1rem;
}
button { background: #a3132a; color: #fff; border: 0; }

/* A plain link ignores min-height */
nav a { display: inline-flex; align-items: center; }

/* 2.75rem is 44px */
input, button, nav a {
  min-width: 2.75rem;
  min-height: 2.75rem;
}
/* Only for a mouse: a finger cannot hover */
@media (hover: hover) {
  button:hover { background: #5d0b18; }
}
```

- **The keyboard.** `type="tel"` and `inputmode="numeric"` ask the phone for a keyboard with digits. With `autocomplete`, the phone can fill in the name and the number.
- **The size of the text.** When you tap a field with text below 16 px, Safari on the iPhone usually zooms in. Then the page is too wide. More about [rem and px](/css/trivia/css-units-em-rem-percent-px).
- **The size of the target.** If you name one number, name 44 px. This is the strict size in WCAG 2.2, the standard for accessible websites. Its minimum is 24 px. The guide web.dev, by the makers of Chrome, advises 48 px.
- **Hover.** Without `(hover: hover)`, the button stayed dark after a tap, until we tapped somewhere else. The old page also had text that showed only on hover. The new page always shows it.

## Step 3: speed

The browser gets a list of files for the photo, and picks one:

```html
<img class="wide"
  src="field-800.jpg"
  srcset="field-480.jpg 480w, field-800.jpg 800w,
          field-1200.jpg 1200w, field-1600.jpg 1600w"
  sizes="(min-width: 62rem) 60rem, calc(100vw - 2rem)"
  width="1600" height="900"
  alt="Rows of strawberry plants">
```

`480w` says that this file is 480 px wide. `sizes` says how wide the photo will be on the page: here the screen minus both edges, 328 px. This phone has three real pixels side by side for each CSS pixel, and 328 × 3 is 984. So it loaded the file with 1,200 px. Other browsers may choose differently.

- **`<picture>`** can offer smaller formats such as WebP or AVIF, with a JPEG for old browsers, and a different file for phones.
- **`width` and `height`** keep the place free, so the text below does not jump.
- **`loading="lazy"`** is for pictures far below the screen. It would make the first photo slower.
- **JavaScript** costs a cheap phone more than a picture with the same number of bytes, because the phone also has to run it. Load a map only when somebody asks for it. The rest is in [load time](/javascript/trivia/web-performance-optimize-load-time).
- **A connection that breaks.** Keep what people typed, and tell them whether the reservation was made.

## Step 4: the bars of the phone

The farm's page needs no code for this step, but others do:

- **The address bar** slides away when you scroll. `100vh` is the full height, as if the bar were not there. So the last entry of a menu with this height can hide below the edge. Write `height: 100vh; height: 100dvh;`. The second value follows the bar, and an old browser keeps the first.
- **The keyboard** usually covers the lower part of the page. So the button of the form stands right below the last field.
- **Rounded corners** can cut off a menu that you fix to the bottom edge: look up `env(safe-area-inset-bottom)` together with `viewport-fit=cover`.

## Step 5: a real phone, and what device mode does not show

The device mode of the browser is a small window on a strong computer. It is good for layouts. These things are missing:

- **The address bar.** In Chromium set up as a phone, `100vh` and `100dvh` were both 740 px.
- **The keyboard,** and the zoom into small fields on the iPhone.
- **Another browser.** Chrome stays Chrome, also when the menu says iPhone.
- **Speed and memory.** You can slow the processor down, but that is a rough guess. A phone with little memory can throw away a page in the background. Then the form can be empty.

So connect a phone with a cable. On Android, turn on USB debugging. Then `chrome://inspect` in Chrome on your computer opens the developer tools for the page on the phone. For an iPhone, you need a Mac. Without one, borrow an iPhone and use the page on it.

# Common Pitfall

- **"I use Bootstrap" or "I use media queries."** This is only step 1 of five. Say first who uses the site, and what stops them today.
- **"I hide the big things on phones."** People on a phone want the same things, and hidden pictures can still be loaded. Change the order instead.
- **"I check it at the size of my own phone."** Look at 320 px too, and with text twice as large. Without `overflow-wrap`, our title made the page 413 px wide.
- **"The speed test gives us 95 points."** This is one visit on a simulated phone. Your number from real visitors says more.

A strong answer names the people and a number, gives an order with a reason, and says what can wait.

# Follow-Up

**"How do you choose the breakpoints?"** From the content, not from a list of phones. Make the window wider until there is room for the next column. Our 62rem is a little more than the table and the form need side by side.

**"Which numbers do you aim for?"** As of December 2026: no sideways scrolling at 320 px, a rule of [WCAG](/html/trivia/web-accessibility-make-page-accessible) with an exception for data tables. Then the Core Web Vitals, three goals of web.dev for 75 of 100 phone visits:

- **LCP:** the largest picture or text shows within 2.5 seconds.
- **INP:** the page reacts to a tap within 200 ms.
- **CLS:** the page hardly jumps, with a value of 0.1 at most.

**"How do you know that it worked?"** The number from the start goes up. To tell 2 of 100 from 4 of 100, I need roughly 1,100 phone visits before and as many after. If laptops go up as much, it was probably the weather.

# Takeaway

Think of one person in the sun, with one free hand. Does the page fit, can they tap it, does it load, and is nothing covered?

# Incident Card

**The Pumpkins That Nobody Sees.** In October, the farm puts a large photo of its pumpkins at the top of the page. It is an `<img>`, 4,000 px wide, and the file has 1.2 MB. The connection in the field is weak, so a developer hides the photo on phones: `@media (max-width: 40rem) { .photo { display: none; } }`. Now phones show no photo. But the network panel shows that they still load all 1.2 MB. What do you change?

- The rule for phones comes too late in the CSS. Write mobile first: hide the photo in the base styles, and show it only under `min-width`. Then a phone knows early enough that it does not need the file.
- The phone also reads the CSS for wide screens, and there the photo is visible. Put these rules into a second file with `media="(min-width: 40rem)"`.
- CSS only hides the photo, and the HTML still asks for the file. Show the photo again, and offer smaller files with `srcset` and `sizes`. (correct)

Not quite. The browser finds the `<img>` in the HTML and loads its file, although a style hides it. We tried the other order of the rules and the second CSS file. The phone still loaded 1.2 MB, because neither of them changes the `<img>`. With `srcset`, it loaded a file of 0.1 MB. Reread Mobile first or desktop first.
