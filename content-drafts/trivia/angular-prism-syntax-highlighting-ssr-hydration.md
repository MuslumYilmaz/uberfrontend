---
title: "Syntax highlighting in Angular with Prism.js: SSR and hydration without mismatches"
slug: "angular-prism-syntax-highlighting-ssr-hydration"
family: "trivia"
tech: "angular"
audience: "Angular developers adding Prism.js to a server-rendered or prerendered app, and candidates asked how DOM-mutating libraries coexist with hydration"
intent: "Give a tested Prism.js integration for Angular SSR and hydration plus the reasoning to defend it: why DOM-mutating libraries clash with hydration, what each fix costs, where the XSS boundary sits, and how to re-highlight under OnPush and zoneless without loops."
target_words: 1900
primary_keyword: "syntax highlighting in Angular with Prism.js"
status: "converted"
notes_for_conversion:
  - "Convert into cdn/questions/angular/trivia.json with access free. Suggested tags: ssr, hydration, prism, directives, security, change-detection, signals. Difficulty: intermediate. Importance: 3."
  - "Map the three tables to list blocks, the code samples to code blocks (languages: json, typescript, javascript) and the Follow-Up questions to interviewFocus where the schema allows."
  - "Code samples contain strings such as <img src=x onerror=...>. Keep them inside code blocks, which render through textContent; never move them into text blocks rendered as HTML. Escape inline tags such as <code> and <pre> in text blocks."
  - "Cross-link by URL: /angular/trivia/angular-onpush-change-detection-debugging-real-bug, /angular/trivia/angular-change-detection-strategies, /angular/trivia/angular-lifecycle-constructor-oninit-afterviewinit-dom, /research/angular-onpush-readiness, /javascript/trivia/js-xss-dom-sinks, /javascript/trivia/js-escape-vs-sanitize."
  - "The Lab spec section is for building an optional widget; do not render it."
  - "Our production directive (frontend/src/app/core/directives/prism-highlight.directive.ts) highlights in both ngOnChanges and ngAfterViewInit, so every block is highlighted twice on first render, and output-question-card passes a static lang attribute. Consider aligning them with this page before the page is offered as a Prism tutorial."
  - "Before shipping, re-run the scratch harness or re-read the cited sources if Angular or Prism releases a new minor version; the page states Angular 21.2.25 (tested) and 22.3.2 (source-checked), Prism 1.30.0."
search_intent: "A developer wants Prism.js highlighting in an Angular app that uses SSR or prerendering, sees NG0500, stale code after updates, or a flash of plain code, and wants a correct directive plus the trade-offs between the fixes."
reader_promise: "You can ship a Prism directive that hydrates cleanly and stays XSS-safe, explain why the naive versions break, and choose between client, skip-hydration and build-time highlighting by their measured costs."
unique_angle: "Every failure mode on the page was reproduced with Angular 21.2.25 and Prism 1.30.0 in a real server render followed by hydration in Chromium, including dev NG0500 versus silent production staleness, Prism's automatic pass racing hydration, and the layout shift from the pre class."
what_this_adds_beyond_basics: "Prism.manual set through import order, directive-owned children through host bindings, afterRenderEffect dependency tracking, measured costs of ngSkipHydration and pre-highlighted HTML, the sanitizer and Trusted Types boundary, the autoloader's relative path in bundles, and moving Prism to a lazy chunk with incremental hydration."
competitor_query: "angular prismjs ssr hydration"
competitor_review_file: "content-reviews/trivia/angular/angular-prism-syntax-highlighting-ssr-hydration.json"
competitor_takeaways:
  - "The 2017 Angular and Prism tutorial (auralinna.blog; its dev.to mirror now returns 404, so this comes from the search snippet) wrapped Prism.highlightAll() in a service guarded by isPlatformBrowser, with a flag so it ran once instead of on every check."
  - "Scully's Prism utility page gives a short, copyable recipe: a HighlightService that calls Prism.highlightAll() behind isPlatformBrowser, invoked from ngAfterViewChecked, plus a note that Scully's Markdown pipeline now supports Prism natively."
  - "TanStack Highlight's SSR guide (not Angular, not Prism) states the server-first rule cleanly ('Server-rendered code does not need to be highlighted again'): a client highlighter only for code added after hydration, and one shared language registry for both paths to avoid mismatches."
  - "Packaged wrappers exist (@ngx-tiny/code-highlight lists SSR support; @wizdm/prism renders Prism tokens through Angular directives), which suits teams that want a dependency instead of a directive."
competitor_gaps:
  - "No Angular source explains the hydration mechanics: Angular owning interpolated text nodes, Prism's automatic highlightAll pass racing hydration, or NG0500 in development versus silent stale text in production."
  - "The highlightAll-in-a-lifecycle-hook pattern rescans the whole document and rewrites code elements other components own; none of the sources cover signals, afterRenderEffect, OnPush by default or zoneless, or what ngSkipHydration costs."
  - "None covers the XSS boundary (Prism's own innerHTML write bypasses Angular's sanitizer, plugins that add markup, Trusted Types), the autoloader's relative path inside bundles, grammar sizes, or the layout shift when Prism adds the language class to the pre."
sources:
  - "https://angular.dev/guide/hydration"
  - "https://angular.dev/errors/NG0500"
  - "https://angular.dev/errors/NG0504"
  - "https://angular.dev/errors/NG0103"
  - "https://angular.dev/guide/components/lifecycle"
  - "https://angular.dev/guide/signals/effect"
  - "https://angular.dev/api/core/afterRenderEffect"
  - "https://angular.dev/guide/zoneless"
  - "https://angular.dev/guide/incremental-hydration"
  - "https://angular.dev/guide/templates/defer"
  - "https://angular.dev/best-practices/security"
  - "https://angular.dev/tools/cli/build"
  - "https://github.com/angular/angular/blob/v22.3.2/packages/core/src/render3/instructions/text.ts"
  - "https://github.com/angular/angular/blob/v22.3.2/packages/core/src/application/application_ref.ts"
  - "https://github.com/angular/angular/blob/v22.3.2/packages/core/src/change_detection/constants.ts"
  - "https://github.com/PrismJS/prism/blob/v1.30.0/components/prism-core.js"
  - "https://github.com/PrismJS/prism/blob/v1.30.0/plugins/autoloader/prism-autoloader.js"
  - "https://github.com/PrismJS/prism/blob/v1.30.0/plugins/line-numbers/prism-line-numbers.js"
  - "https://prismjs.com/"
  - "https://prismjs.com/plugins/autoloader/"
  - "https://www.npmjs.com/package/prismjs"
  - "https://w3c.github.io/trusted-types/dist/spec/"
last_fact_checked_at: "2026-12-08"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

You render code samples on a server-rendered Angular page and want Prism.js to color them. How do you wire it so hydration never sees a mismatch, the samples stay safe to render, and the colors keep up when the code changes?

# Short Answer

Syntax highlighting in Angular with Prism.js survives SSR and hydration when three rules hold:

1. The server sends the code as plain, escaped text inside an element that has no children in the template, so Angular never owns the nodes Prism replaces.
2. Prism runs only in the browser, after Angular renders: from `afterRenderEffect`, or `afterNextRender` for code that never changes. Neither runs on the server or during prerendering.
3. `Prism.manual` is `true` before Prism's core loads, so Prism's automatic pass cannot rewrite server HTML before hydration claims it.

The interview version: "Prism rewrites the DOM; hydration expects the server DOM untouched. I give Prism an element Angular does not own, run it after render in the browser only, and choose between a brief flash of plain code and heavier pre-highlighted HTML."

Tested on Angular 21.2.25 with Prism 1.30.0, the current npm release, and checked against the Angular 22.3.2 source. The APIs used are stable since Angular 20.

# Deeper Explanation

## Why Prism and hydration collide

Hydration walks the server DOM in template order and claims nodes instead of creating them. The text of `{{ snippet }}` becomes a node Angular keeps and updates later. `Prism.highlightElement()` reads the element's `textContent`, builds `<span class="token ...">` markup and assigns it through `innerHTML`, discarding those nodes.

Prism can also strike first. When a browser bundle loads Prism without `Prism.manual`, Prism schedules `Prism.highlightAll()` for the next animation frame: the "third-party script that changes the DOM before hydration" from the Angular hydration guide. Whether it lands before or after hydration depends on timing. We ran each variant through a server render and hydration in Chromium:

| What touched the code | Dev build | Production build |
|---|---|---|
| Prism's automatic pass ran first, because a 100 ms async app initializer delayed bootstrap | NG0500 "expected a text node but found `<span>`", bootstrap fails | No error. The binding points at a node Prism created, and later updates never show |
| `highlightElement` in a directive constructor in the browser, before hydration claimed the text | NG0500, bootstrap fails | The same silent failure |
| Prism after hydration on interpolated text (`afterNextRender`, or the automatic pass when bootstrap won the race) | No error | First render looks right; updates go to a detached text node |
| Prism after hydration on an element whose children the directive writes | No error, server nodes reused, updates re-highlighted | The same |

Production builds skip the node check (it sits behind `ngDevMode` in 21.2.25 and in 22.3.2), which is why this bug "works" in production and fails in development.

## Three fixes and what each costs

| Fix | What you write | Cost |
|---|---|---|
| Highlight after render, browser only | The directive in the Example section | Plain code is visible until hydration finishes, then the colors appear. Prism and its grammars ship in the client bundle. |
| Skip hydration for one component | `host: { ngSkipHydration: 'true' }` on the component that renders the block | Only component hosts accept it (NG0504 elsewhere). Angular discards that component's server DOM and renders it again (in our run every node inside was new), so DOM reuse is lost, and interpolated text that Prism replaces still goes stale. The docs call it a last resort. |
| Highlight on the server or at build time | `Prism.highlight()` in a pure pipe bound with `[innerHTML]`, or HTML from a build script | No flash. The HTML was about 6 times the escaped text in our samples (1.5 times gzipped). The sanitizer runs on every binding, and hydration rebuilt the element's children once. A pipe that also runs in the browser still ships Prism; only build-time HTML keeps it out. DOM plugins such as line numbers never run. |

One cost hides in the first row. Prism's themes style `pre[class*="language-"]` (padding, margin, background), and `highlightElement` adds that class to the parent `<pre>` in the browser. With the Tomorrow theme, a `<pre>` without the class grew from 48 to 80 px when Prism ran. Put the class on the `<pre>` in your template and the server HTML is already laid out as Prism leaves it.

## The XSS boundary

- `textContent` never parses markup. The server serializes the code as escaped text, so a `</code>` inside a sample arrives as characters, not as a closing tag, and Prism reads it back as text.
- `Prism.highlight()` escapes `&` and `<` in and between tokens. It leaves `>` and quotes, which is safe in element content, and attributes that `wrap` hooks add get only `"` escaped. It escapes; it never sanitizes.
- `highlightElement()` assigns `innerHTML` itself, so Angular's sanitizer never sees that string and Prism's escaping is the whole defense. Plugins that turn code into markup move the line: autolinker turns URLs and Markdown links in comments into `<a>` elements, and keep-markup preserves elements already inside the code. Keep them off for code you do not control.
- `[innerHTML]` is sanitized by Angular. Prism's core output (spans with classes) passed unchanged with no dev-mode warning; `style` attributes would be stripped. Reserve `bypassSecurityTrustHtml` for HTML your own build produced.

DOMPurify still has three jobs: code that arrives as HTML (Markdown or CMS output), which you sanitize before inserting and then highlight; pre-highlighted HTML from a pipeline you do not control; and Trusted Types. Under `require-trusted-types-for 'script'`, Prism's own `innerHTML` assignment throws a TypeError; in our test a default policy that runs DOMPurify let it through (your `trusted-types` directive must allow `default`). Background: [escaping vs sanitizing](/javascript/trivia/js-escape-vs-sanitize) and [DOM XSS sinks](/javascript/trivia/js-xss-dom-sinks).

## Re-highlighting under OnPush and zoneless, without loops

`afterRenderEffect` tracks the signals it reads. The directive reads `code()` and `language()`, so the effect runs after the first render and then only after renders in which one of them changed. DOM writes do not notify Angular, so highlighting never schedules another pass: in our run, one change meant one highlight.

This holds under OnPush (the default since Angular 22) and zoneless change detection (the default since Angular 21), because new values arrive through the parent's template binding. If the parent writes a plain field from a subscription, neither the text nor the colors update. That is an [OnPush staleness bug](/angular/trivia/angular-onpush-change-detection-debugging-real-bug), not a Prism bug; asynchronous writes to plain fields were the most common blocker in the [OnPush readiness report](/research/angular-onpush-readiness).

Three ways to build a loop:

- An `afterRenderEffect` that writes a signal it also reads. Angular reran ours ten times in one tick, then threw NG0103 in dev; production stops at the same cap silently.
- A `MutationObserver` that re-highlights the element on `childList` changes. Prism's own write triggers it again; ours ran until a guard stopped it at 50.
- `afterEveryRender` with an unconditional highlight: it runs after every render of the whole app.

Plain `effect()` is the wrong tool too: the docs say it runs before Angular updates the DOM; `afterRenderEffect` runs after.

## Grammar imports, the autoloader and bundle size

- `import Prism from 'prismjs'` loads the core plus markup, CSS, C-like and JavaScript. Other grammars are separate imports that must follow the grammars they extend (`components.json` lists them); loading `prism-tsx` before `prism-jsx` and `prism-typescript` threw.
- Prism 1.x is CommonJS with a global. The Angular CLI warns that `prismjs` "is not ESM" until you list it in `allowedCommonJsDependencies`, which also covers `prismjs/components/...`.
- `Prism.manual` needs its own module, imported first: imports are hoisted, so an assignment in the same file runs after Prism has scheduled its pass. The `data-manual` attribute does not help, because inside a bundle Prism cannot see which `<script>` loaded it.
- The autoloader plugin fetches a missing grammar as a `<script>` when a block first needs it, then highlights the block again. Inside a bundle its path stays relative: a page under `/docs/` requested `/docs/components/prism-rust.min.js` and got a 404. Set `Prism.plugins.autoloader.languages_path` to an absolute URL you serve. It costs a request per language, a `script-src` CSP entry and a second repaint, and it does nothing on the server.
- To keep Prism out of the initial bundle without losing server HTML, wrap below-the-fold blocks in `@defer (hydrate on viewport)`. Incremental hydration is on by default in Angular 22 and needs `withIncrementalHydration()` in 21. In our 21.2.25 build, the server HTML kept the plain code and Prism arrived as its own chunk when the block scrolled into view. A `@defer` without a hydrate trigger renders only its placeholder on the server.

Sizes for Prism 1.30.0, minified and then gzipped:

| What | Gzipped |
|---|---|
| `prismjs` main entry: core, markup, CSS, C-like, JavaScript | 7.1 KB |
| Core only | 3.1 KB |
| TypeScript, JSON, Bash grammars | 0.6, 0.3 and 3.0 KB |
| Autoloader plugin | 2.4 KB |
| Every grammar file in the package | 201 KB |

# Example

Install `prismjs` and `@types/prismjs`, then add a theme and the CommonJS allowance to the build options in `angular.json`:

```json
"styles": ["node_modules/prismjs/themes/prism-tomorrow.css", "src/styles.css"],
"allowedCommonJsDependencies": ["prismjs"]
```

Two small modules decide when and what Prism loads:

```typescript
// prism-manual.ts: Prism reads window.Prism.manual once, when its core first runs.
// It has to be a separate module: imports are hoisted, so an assignment written
// in prism.ts itself would run after Prism had already scheduled its automatic pass.
Object.assign(globalThis, { Prism: { manual: true } });
```

```typescript
// prism.ts: the only module that imports Prism; it decides which grammars ship.
import './prism-manual';
import Prism from 'prismjs'; // core plus markup, css, clike and javascript
import 'prismjs/components/prism-typescript'; // extends javascript, so it comes after the core
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';

export type PrismLanguage = 'markup' | 'css' | 'javascript' | 'typescript' | 'json' | 'bash';
export { Prism };
```

The directive writes the children of `<code>` through host bindings and highlights after render:

```typescript
// prism-highlight.directive.ts
import { Directive, ElementRef, afterRenderEffect, computed, inject, input } from '@angular/core';
import { Prism, type PrismLanguage } from './prism';

@Directive({
  selector: 'code[prism]',
  host: {
    '[class]': 'languageClass()', // Prism reads the grammar from this class
    '[textContent]': 'code()', // escaped plain text: what the server sends and crawlers read
  },
})
export class PrismHighlight {
  readonly code = input.required<string>();
  readonly language = input<PrismLanguage>('typescript');

  protected readonly languageClass = computed(() => `language-${this.language()}`);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // Never runs on the server or during prerendering. In the browser it runs after
    // the first render, then only after a render in which code or language changed.
    afterRenderEffect({
      write: () => {
        this.code(); // read both inputs so the effect tracks them
        this.language();
        Prism.highlightElement(this.host.nativeElement);
      },
    });
  }
}
```

Use it with the language class on the `<pre>` too:

```typescript
// snippet-demo.component.ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PrismHighlight } from './prism-highlight.directive';

@Component({
  selector: 'app-snippet-demo',
  imports: [PrismHighlight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pre class="language-typescript"><code prism [code]="snippet()" language="typescript"></code></pre>
    <button type="button" (click)="next()">Next sample</button>
  `,
})
export class SnippetDemo {
  protected readonly snippet = signal(`const total: number = items.length;`);

  protected next(): void {
    // Rendered as text, never parsed as HTML.
    this.snippet.set(`const html = '<img src=x onerror="alert(1)">';`);
  }
}
```

In this setup the server HTML carried `<code prism="" language="typescript" class="language-typescript">` with escaped text, hydration reused the server nodes, and each change caused exactly one highlight with no change in the size of the `<pre>`. Three notes:

- The directive is standalone by default. For code that never changes, `afterNextRender({ write: ... })` does the job once.
- The line-numbers plugin reads computed styles, and line heights when lines wrap, right after it inserts its markup. If you enable it, use the `mixedReadWrite` phase instead of `write`.
- With decorator inputs, the same split works in `ngOnChanges` behind an `isPlatformBrowser` check. Do not highlight in `ngAfterViewInit` too: in our run that highlighted every block twice on first render.

For build-time HTML, the same call runs in Node, where `loadLanguages` resolves dependencies (Prism's docs warn against it inside a bundler):

```javascript
// highlight-content.mjs: a build step that stores highlighted HTML next to the source text.
import Prism from 'prismjs';
import loadLanguages from 'prismjs/components/index.js';

loadLanguages(['typescript', 'tsx']); // tsx pulls in jsx in the right order

export function toHtml(code, language) {
  return Prism.highlight(code, Prism.languages[language], language);
}
```

Inside the app, a pure pipe produces the same string on the server and in the browser:

```typescript
// prism-html.pipe.ts
import { Pipe, type PipeTransform } from '@angular/core';
import { Prism, type PrismLanguage } from './prism';

@Pipe({ name: 'prismHtml' })
export class PrismHtmlPipe implements PipeTransform {
  transform(code: string, language: PrismLanguage): string {
    return Prism.highlight(code, Prism.languages[language], language);
  }
}
// <pre class="language-typescript"><code class="language-typescript" [innerHTML]="snippet() | prismHtml: 'typescript'"></code></pre>
```

Prism's escaping, run in Node against 1.30.0:

```javascript
Prism.highlight(`'</code><img src=x onerror="alert(1)">' // a & b > c`, Prism.languages.javascript, 'javascript');
// <span class="token string">'&lt;/code>&lt;img src=x onerror="alert(1)">'</span> <span class="token comment">// a &amp; b > c</span>
```

# Common Pitfall

Weak answers interviewers hear, and why they fail:

- "Call `Prism.highlightAll()` in `ngAfterViewInit` behind `isPlatformBrowser`." It scans the whole document, rewrites code elements other components own, and repeats for every component that does it.
- "Interpolate the code inside `<code>` and let Prism color it." The first render looks right; every later update is lost.
- "Highlight in the constructor; the browser check makes it SSR-safe." The check keeps Prism off the server. It does not stop NG0500.
- "Put `ngSkipHydration` on the `<code>` element." That throws NG0504: only component hosts accept it.
- "Pass Prism's output through `bypassSecurityTrustHtml` to quiet the sanitizer." That removes the only check on whatever reaches the pipe.
- "Name the input `lang`." A static `lang="ts"` also lands in the DOM as the global `lang` attribute, which screen readers use to choose pronunciation, and `ts` is the language code for Tsonga. That is why the directive's input is `language`.

# Follow-Up

**"Why does the code block flash or jump right after hydration?"** The server sends plain text and the colors arrive after hydration. If the `<pre>` lacks the language class, the theme's padding and background arrive then too, so the block jumps. Put the class on the `<pre>`; to remove the flash entirely, pre-highlight on the server or at build time.

**"It throws NG0500 in development, but production looks fine. Is it?"** No. Production skips the check and binds to whatever node is there, so later updates to that text never appear. Find the early writer, usually Prism's automatic pass or a constructor, set `Prism.manual`, and give Prism an element Angular does not own.

**"Where does `ngSkipHydration` go, and what does it cost?"** On the component that renders the block, never on a plain element. The block is still server-rendered, but Angular discards that DOM and renders it again, trading the mismatch for a re-render.

**"Is binding Prism's output with `[innerHTML]` safe?"** With Angular's sanitizer on, yes: the spans and classes survive, and anything a plugin adds still goes through the sanitizer. The risk starts when you bypass it.

**"Your highlight effect runs ten times and Angular reports NG0103. Why?"** It writes a signal it also reads, so each run dirties it again. Keep render effects to DOM writes and derive state with `computed()`. Background: [lifecycle hooks and DOM work](/angular/trivia/angular-lifecycle-constructor-oninit-afterviewinit-dom) and [change detection strategies](/angular/trivia/angular-change-detection-strategies).

**"How do you keep Prism off the critical path?"** Import only the grammars you render, put below-the-fold blocks behind `@defer (hydrate on viewport)`, and pre-highlight static content at build time so the browser gets CSS and no Prism code.

# Lab spec

A hydration timeline lab for this page. The static content above stands without it.

- Inputs: strategy (interpolated text with Prism's automatic pass, constructor highlight, directive with `afterRenderEffect`, `ngSkipHydration` wrapper, server-highlighted pipe), bootstrap timing (fast, or a 100 ms async initializer), `Prism.manual` on or off, build mode (dev or production), and a "change the code" button.
- States: server HTML received, Prism pass, hydration claim, first render, update.
- What the user sees: a timeline of those steps, the console outcome (NG0500, NG0103 or none), whether the server nodes were reused, the highlight count, whether the update reached the screen, and the height of the `<pre>` before and after highlighting.
- Acceptance checks: outcomes match the table in "Why Prism and hydration collide"; the directive strategy shows one highlight per change and no size change when the `<pre>` has the class; the `ngSkipHydration` strategy shows new nodes and "1 component(s) were skipped"; with the lab missing or JavaScript off, the page still reads fully because the tables carry the findings.
