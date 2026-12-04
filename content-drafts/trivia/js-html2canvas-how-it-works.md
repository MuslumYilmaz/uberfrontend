---
title: "How does html2canvas work, and why isn't its output a real screenshot?"
slug: "js-html2canvas-how-it-works"
family: "trivia"
tech: "javascript"
audience: "Frontend engineers who used html2canvas for an export or share feature, or who are asked in an interview how it works"
intent: "Explain how html2canvas turns a DOM element into a canvas, and connect each limit met in projects to that design."
target_words: 1300
primary_keyword: "how html2canvas works"
status: "converted"
notes_for_conversion:
  - "Convert into cdn/questions/javascript/trivia.json with access free; companies shopee for the row html2canvas-internals."
  - "Tags: dom, rendering, css, images, cors, same-origin, security, fonts, stacking-context, web-apis. Difficulty intermediate, importance 3."
  - "Map the pipeline table to a list block, the capture helper to a code block and the Incident Card section to incidentCard (correct option third)."
  - "Cross-link js-secure-cors-handling, js-base64-inline-images and css-z-index."
  - "Every behavior here was read in the v1.4.1 source; re-read it if a newer release appears."
search_intent: "A developer or candidate wants to know how html2canvas captures an element, and why images, some CSS, fonts or long pages come out wrong."
reader_promise: "You can describe the clone, parse and paint pipeline of html2canvas, and explain each common failure (blank cross-origin images, tainted exports, missing CSS, cut-off scroll areas, empty large canvases) with its fix."
unique_angle: "Walks through the html2canvas 1.4.1 source step by step and ties every project failure to one step of the pipeline, instead of listing options."
what_this_adds_beyond_basics: "The four paths a cross-origin image can take (skipped, CORS, proxy, taint), what object-fit, filter and gradient text look like in the output, how scroll areas and devicePixelRatio decide the canvas, and when a real screenshot API is the better tool."
competitor_query: "how does html2canvas work"
competitor_review_file: "content-reviews/trivia/javascript/js-html2canvas-how-it-works.json"
competitor_takeaways:
  - "The html2canvas documentation states the core idea in a few sentences: the script reads the DOM and builds a representation of the page instead of taking a screenshot, so only the CSS it understands renders."
  - "The GitHub README adds that rendering happens entirely in the browser, that cross-origin content needs a proxy, that the library is not meant for Node.js, and that its author still calls it experimental."
  - "LogRocket's tutorial shows a complete React export: a ref on the element, html2canvas, toDataURL and a download link, plus a workaround for horizontally overflowing layouts."
competitor_gaps:
  - "None of the three explains the clone, parse and paint steps, so none can say why a scroll area is cut off or why fonts and stacking order behave as they do."
  - "None separates the four outcomes for a cross-origin image (skipped, loaded with CORS, proxied, tainting), which is the failure most projects hit first."
  - "LogRocket repeats that box-shadow is unsupported although the 1.4.1 renderer draws box shadows, and GreatFrontEnd has no quiz page on html2canvas or drawing the DOM to a canvas."
sources:
  - "https://html2canvas.hertzen.com/documentation"
  - "https://html2canvas.hertzen.com/configuration"
  - "https://html2canvas.hertzen.com/features"
  - "https://html2canvas.hertzen.com/faq"
  - "https://html2canvas.hertzen.com/proxy"
  - "https://github.com/niklasvh/html2canvas"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/index.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/dom/document-cloner.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/dom/element-container.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/dom/node-parser.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/core/cache-storage.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/css/layout/text.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/css/layout/bounds.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/render/canvas/canvas-renderer.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/render/stacking-context.ts"
  - "https://raw.githubusercontent.com/niklasvh/html2canvas/v1.4.1/src/dom/replaced-elements/iframe-element-container.ts"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image"
  - "https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/font"
  - "https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/ready"
  - "https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia"
  - "https://playwright.dev/docs/screenshots"
last_fact_checked_at: "2026-12-04"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

You used html2canvas in a project: how does the library work? The interviewer wants the mechanism and the limits you hit with it, not the option list.

# Short Answer

`html2canvas(element, options)` returns a promise for a `<canvas>`, but it never reads pixels from the screen: a page's JavaScript cannot do that without asking the user. It rebuilds the element from the DOM instead. It copies the document into a hidden iframe, lets the browser compute styles and layout for the copy, then paints its own picture of every box, image and line of text with the Canvas 2D API. Its documentation says the same thing in other words: the script builds a representation of the page from what it reads in the DOM, so it renders correctly only the CSS properties it understands.

Knowing how html2canvas works explains each complaint about it: cross-origin images that come out blank or break the export, CSS effects that are missing, text in an unexpected font, scroll areas that are cut off, and long pages that produce an empty canvas.

# Deeper Explanation

## The pipeline in version 1.4.1

| Step | What it does | What follows |
|---|---|---|
| Clone | Copies the whole document into a hidden iframe as large as the window, without `<script>` elements and without elements marked `data-html2canvas-ignore` or matched by `ignoreElements`. Pseudo-elements become real elements, canvases are copied pixel by pixel, a video becomes its current frame, and scroll positions are restored. | Your page is never modified, and `onclone` can change the copy before anything is drawn. |
| Wait | Waits for `document.fonts.ready` in the copy, then calls `onclone(clonedDocument, clonedElement)`. | Text is measured after the copy has finished loading fonts. |
| Parse | Walks the copy, reads `getComputedStyle` for every visible element into its own style object, measures boxes with `getBoundingClientRect` and each word with a DOM range, and starts loading images. | Layout comes from the browser, but any property without a parser is ignored. |
| Order | Sorts elements into stacking contexts by position, `z-index`, `opacity` and `transform`. | Overlapping elements follow the CSS painting order. |
| Paint | Draws backgrounds, borders, shadows, images and text (`fillText`) on a canvas of the element's size times `scale`, which defaults to `window.devicePixelRatio`. | Output is sharp on high-density screens, and the canvas is two or three times larger in each direction. |
| Clean up | Removes the iframe and resolves the promise with the canvas. | Call `toBlob` or `toDataURL` to turn the canvas into a file. |

The order step follows the CSS painting order: the stacking context's own background first, then layers with a negative `z-index`, block content, floats, inline content, and positioned layers last. It forms stacking contexts only from position with `z-index`, from `opacity` and from `transform`; it does not read `filter` or `isolation`, which also create stacking contexts in the browser, so layering that depends on them can differ in the output. The z-index answer covers how stacking contexts form.

## Cross-origin images: skipped, loaded with CORS, or tainting

A canvas that has drawn image data from another origin without CORS approval is tainted: after that, `getImageData()`, `toDataURL()` and `toBlob()` throw a `SecurityError`. html2canvas cannot get around that rule, so each image from another origin takes one of four paths:

- Default: with `allowTaint: false` and no `useCORS` or `proxy`, the image is not drawn at all. The capture succeeds and shows an empty box where the picture was.
- `useCORS: true`: html2canvas loads the image again with `crossOrigin = 'anonymous'`. That works only when the image server answers with an `Access-Control-Allow-Origin` header that allows your page; otherwise the load fails and the image is left out.
- `proxy`: html2canvas requests the image through your own endpoint, as `proxy?url=…`, and draws the result as same-origin data.
- `allowTaint: true`: the image is drawn without CORS. The canvas looks right on screen, and the first `toBlob` or `toDataURL` call throws; Chrome's message is "Tainted canvases may not be exported".

Two related cases come from the same-origin rules. A canvas on the page that already holds cross-origin pixels cannot be copied, and an `<iframe>` from another origin cannot be read, so it comes out as an empty box. html2canvas loads data URLs and blob URLs directly. The CORS answer covers the server side of the header.

## CSS that never reaches the canvas

Each CSS feature has to be written into html2canvas by hand, and its FAQ says it will never have full CSS support. The features page lists `filter`, `mix-blend-mode`, `background-blend-mode`, `object-fit`, `writing-mode`, `border-image`, `zoom` and `repeating-linear-gradient()` as unsupported, `transform` as partly supported, and `background-clip: text` as not supported. The list is not fully current: it also names `box-shadow`, which the 1.4.1 renderer does draw. In practice:

- A product photo with `object-fit: cover` is drawn stretched to fill its box, because the whole image is scaled into the content box.
- A blur or a drop shadow made with `filter` is missing.
- Gradient text made with `background-clip: text` turns into a gradient that fills the whole box.

Check the features list before you design a component that has to export well, or fix the copy in `onclone`: swap the stretched image for a pre-cropped one, or replace an effect with a property that html2canvas draws.

## Fonts, scroll areas and size

- Fonts. The browser lays out the text in the copy, and html2canvas measures each word there with a DOM range. It then paints the words with `fillText` and a font string built from the computed family, size, weight and style. It keeps `small-caps` but drops other `font-variant` values, and with `letter-spacing` it draws one character at a time. It waits for `document.fonts.ready` in its copy, and the usual canvas advice still applies: load web fonts before drawing with them, for example by awaiting `document.fonts.ready` in the page before the capture.
- Scroll areas. The copy is laid out in an iframe as wide and tall as the window (`windowWidth` and `windowHeight`, which also decide which media queries match). Scroll positions are copied, so a scrolling panel is drawn as it is scrolled, clipped to its box, and the rows outside it are missing. To capture them, remove the height limit in `onclone`, as in the example. Capturing `document.body` covers the whole document, not only the viewport, and `scrollX` and `scrollY` set the scroll position used for elements with `position: fixed`.
- Size. The canvas is the element's size times `scale`. Browsers cap canvas dimensions; the html2canvas FAQ lists 32,767 pixels per side for Chrome and Firefox, and a capture over the cap comes back empty or cut off. A page 20,000 pixels tall at a device pixel ratio of 2 needs a canvas 40,000 pixels tall, so lower `scale` or capture in parts.

# Example

The options that matter in production are about images, scale and the copy:

```js
import html2canvas from 'html2canvas';

export async function captureCard(card) {
  const canvas = await html2canvas(card, {
    useCORS: true, // request cross-origin images with CORS
    backgroundColor: null, // keep transparent corners transparent (default: white)
    scale: Math.min(window.devicePixelRatio, 2), // cap the pixel count
    ignoreElements: (element) => element.classList.contains('share-button'),
    onclone: (clonedDocument, clonedCard) => {
      // Runs on the copy only: show every row of the scrolling list
      const rows = clonedCard.querySelector('.order-rows');
      if (rows) {
        rows.style.maxHeight = 'none';
        rows.style.overflow = 'visible';
      }
    },
  });

  // toBlob throws a SecurityError on a tainted canvas, which rejects this promise
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
```

# Common Pitfall

- Turning on `allowTaint` to make a missing image appear. The preview looks fixed, and the export or upload then throws. Fix the image host's CORS header and use `useCORS`, or load the image through a proxy.
- Trusting it for bug-report screenshots. A feedback widget that attaches an html2canvas capture shows the library's rendering, not the user's screen, so a missing image or effect in the report can come from html2canvas rather than the page.
- Capturing a tall page on a high-density screen. At the default `scale`, the canvas can pass the browser's size cap and come back empty.
- Capturing a WebGL canvas created without `preserveDrawingBuffer: true`. It can come out blank, and html2canvas logs a warning about it.

# Follow-Up

Why not take a real screenshot from JavaScript? The web platform has no silent screenshot API. `getDisplayMedia()` records what is actually on screen, but the user has to pick a screen, window or tab and grant permission, and the call needs a user gesture. On a server, a headless browser renders with a real engine: Playwright's `page.screenshot({ fullPage: true })` or `locator.screenshot()`. html2canvas trades accuracy for working without a prompt and without a server.

useCORS or allowTaint? `useCORS`, when you can make the image host send `Access-Control-Allow-Origin`, or a proxy when you cannot. `allowTaint` only helps when nobody reads the canvas back, which rules out saving or uploading the image.

How do you debug an export with a blank picture? Keep `logging` on (it is on by default) and read the console, then check the image request in the Network panel. A missing CORS header means a server change or a proxy, and a slow image can hit `imageTimeout`, 15 seconds by default.

toBlob or toDataURL? `toBlob`: it gives you binary data for an upload or an object URL, while `toDataURL` builds a base64 string about a third larger. The base64 answer covers why.

Is it a safe choice for production? Its README still calls the script experimental and does not recommend it for production, and the latest release, 1.4.1, is from January 2022. It suits exports where an approximate picture is acceptable; test the exact components you export in the browsers you support. The FAQ also advises against it in browser extensions, which have native screenshot APIs, and the README says it is not suitable for Node.js.

# Incident Card

Scenario: a "Share as image" button runs html2canvas on a product card and uploads the result of `canvas.toBlob()`. Text and prices come out fine, but the product photo, served from a separate image CDN domain, is an empty box. Turning on `allowTaint` makes the photo appear in the preview, and then the upload fails with a `SecurityError`. What is the right fix?

- The photo has not loaded when html2canvas starts; set `imageTimeout` to 0 so html2canvas waits as long as the image needs, and keep `allowTaint` on.
- `toBlob` runs on the main thread and the browser blocks it for large canvases; move the export to an `OffscreenCanvas` in a Web Worker so the `SecurityError` goes away.
- Correct: the photo is cross-origin, so html2canvas skips it by default, and `allowTaint` only lets it taint the canvas, which blocks `toBlob`. Serve the image with an `Access-Control-Allow-Origin` header and set `useCORS: true`, or load it through a same-origin proxy.
