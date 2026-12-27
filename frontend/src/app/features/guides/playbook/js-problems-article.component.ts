// features/guides/playbook/js-problems-article.component.ts
// -----------------------------------------------------------------------------
// JavaScript Interview Questions and Patterns
// -----------------------------------------------------------------------------

import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { GuideShellComponent } from '../../../shared/components/guide/guide-shell.component';
import { EditorialBylineComponent } from '../../../shared/components/editorial-byline/editorial-byline.component';

@Component({
    imports: [GuideShellComponent, RouterModule, EditorialBylineComponent],
    styles: `
    a {
      color: #4ea1ff;
      text-decoration: none;
      font-weight: 600;
      transition: color 0.2s, text-decoration 0.2s;
    }
    a:hover {
      color: #82c7ff;
      text-decoration: underline;
    }
    .freshness {
      margin: 0 0 16px;
      color: color-mix(in srgb, var(--uf-text-tertiary) 86%, transparent);
      font-size: 12px;
    }
    .practice-proof {
      display: grid;
      gap: 14px;
      margin: 18px 0 24px;
      padding: 14px;
      border: 1px solid var(--uf-border-subtle);
      border-left: 3px solid color-mix(in srgb, var(--uf-accent) 50%, var(--uf-border-subtle));
      border-radius: 8px;
      background: color-mix(in srgb, var(--uf-surface-alt) 82%, transparent);
    }
    .proof-stats,
    .pattern-grid,
    .worked-grid,
    .format-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      padding-left: 0;
      list-style: none;
    }
    .proof-stats {
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    }
    .proof-stat,
    .pattern-card,
    .worked-panel,
    .format-link {
      min-width: 0;
      border: 1px solid var(--uf-border-subtle);
      border-radius: 8px;
      padding: 12px;
      background: color-mix(in srgb, var(--uf-surface-alt) 74%, transparent);
    }
    .proof-stat strong {
      display: block;
      color: var(--uf-text-primary);
      font-size: 1rem;
    }
    .proof-stat span {
      display: block;
      color: color-mix(in srgb, var(--uf-text-secondary) 88%, transparent);
      font-size: 0.86rem;
    }
    .proof-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .proof-cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 40px;
      padding: 8px 12px;
      border: 1px solid var(--uf-border-subtle);
      border-radius: 8px;
      background: color-mix(in srgb, var(--uf-surface) 88%, transparent);
    }
    .proof-cta--primary {
      color: var(--uf-bg);
      background: var(--uf-accent);
      border-color: color-mix(in srgb, var(--uf-accent) 84%, var(--uf-border-subtle));
    }
    .pattern-card,
    .format-link {
      display: grid;
      gap: 8px;
      text-decoration: none;
    }
    .pattern-card:hover,
    .format-link:hover {
      text-decoration: none;
      border-color: color-mix(in srgb, var(--uf-accent) 50%, var(--uf-border-subtle));
    }
    .pattern-card h3,
    .worked-panel h3,
    .format-link strong {
      margin: 0;
      color: var(--uf-text-primary);
    }
    .pattern-card p,
    .worked-panel p,
    .format-link span {
      margin: 0;
      color: color-mix(in srgb, var(--uf-text-secondary) 90%, transparent);
    }
    .pattern-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 0.78rem;
      color: color-mix(in srgb, var(--uf-text-tertiary) 88%, transparent);
    }
    .pattern-meta span {
      padding: 2px 8px;
      border: 1px solid var(--uf-border-subtle);
      border-radius: 999px;
      background: color-mix(in srgb, var(--uf-surface) 82%, transparent);
    }
    .pattern-card__focus {
      font-size: 0.88rem;
    }
    .question-map li {
      margin-bottom: 10px;
    }
    .question-map a {
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .worked-grid {
      margin: 14px 0;
    }
    .worked-panel ul {
      margin-bottom: 0;
    }
    .code-wrap {
      overflow-x: auto;
      margin: 14px 0;
      border: 1px solid var(--uf-border-subtle);
      border-radius: 8px;
      background: color-mix(in srgb, var(--uf-surface-alt) 88%, transparent);
    }
    .code-wrap pre {
      margin: 0;
      padding: 12px;
      min-width: 520px;
      color: var(--uf-text-primary);
      font-size: 0.85rem;
      line-height: 1.55;
    }
    .mini-table {
      overflow-x: auto;
      margin: 14px 0;
    }
    .mini-table table {
      width: 100%;
      min-width: 620px;
      border-collapse: collapse;
      font-size: 0.92rem;
    }
    .mini-table th,
    .mini-table td {
      border: 1px solid var(--uf-border-subtle);
      padding: 10px 12px;
      text-align: left;
      vertical-align: top;
    }
    .mini-table th {
      color: var(--uf-text-primary);
      background: color-mix(in srgb, var(--uf-surface-alt) 86%, transparent);
    }
    /* A phone reads each cheat sheet row as a card, with its column's name over the answer, rather than scrolling sideways. */
    @media (max-width: 640px) {
      .mini-table--cards thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
      }
      .mini-table--cards table,
      .mini-table--cards tbody,
      .mini-table--cards tr,
      .mini-table--cards td {
        display: block;
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
      }
      .mini-table--cards tr {
        margin-bottom: 10px;
        padding: 10px 12px;
        border: 1px solid var(--uf-border-subtle);
        border-radius: 8px;
      }
      .mini-table--cards td {
        padding: 4px 0;
        border: 0;
      }
      .mini-table--cards td:first-child {
        font-weight: 600;
      }
      .mini-table--cards td:not(:first-child)::before {
        content: attr(data-label);
        display: block;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: color-mix(in srgb, var(--uf-text-secondary) 80%, transparent);
      }
    }
  `,
    template: `
  <fa-guide-shell
    title="JavaScript Coding Interview Questions and Patterns for Frontend Engineers (2026)"
    subtitle="A practice-first map for frontend JavaScript coding interview questions: async, promises, closures, DOM utilities, output tracing, and direct drills."
    [minutes]="18"
    [tags]="['javascript','practice','interview-map']"
    [prev]="prev"
    [next]="next"
    [leftNav]="leftNav"
    [readerPromise]="readerPromise || undefined"
  >
    <div class="freshness" data-testid="js-guide-freshness">
      Last updated: December 2026 | <app-editorial-byline></app-editorial-byline>
    </div>

    <p>
      This page is not another JavaScript Q&A dump. Use it as a practice map for the
      frontend JavaScript coding interview questions that engineers are asked to implement,
      trace, and explain under time pressure.
    </p>
    <p>
      The companion <a [routerLink]="['/javascript','interview-questions']">JavaScript interview questions hub</a>
      covers short-answer concept review. This guide points you to direct drills,
      edge cases, and worked examples so you can turn those concepts into interview-ready reps.
    </p>

    <div class="practice-proof" data-testid="js-guide-practice-proof">
      <div class="proof-stats" aria-label="FrontendAtlas JavaScript practice proof">
        <div class="proof-stat">
          <strong>500+</strong>
          <span>practice questions</span>
        </div>
        <div class="proof-stat">
          <strong>JavaScript</strong>
          <span>function drills</span>
        </div>
        <div class="proof-stat">
          <strong>Live</strong>
          <span>editor + checks</span>
        </div>
        <div class="proof-stat">
          <strong>Async + DOM</strong>
          <span>patterns</span>
        </div>
      </div>
      <div class="proof-actions" aria-label="JavaScript guide practice actions">
        <a class="proof-cta proof-cta--primary" [routerLink]="['/coding']" [queryParams]="{ view: 'formats', category: 'js-fn' }">
          Start JavaScript function drills
        </a>
        <a class="proof-cta" [routerLink]="['/javascript','interview-questions']">
          Review JavaScript Q&amp;A
        </a>
      </div>
    </div>

    <h2 id="most-asked-javascript-coding-interview-patterns">Most asked JavaScript coding interview patterns</h2>
    <p>
      These are the patterns that show up repeatedly because they test real frontend work:
      timers, async composition, data shaping, browser events, identity, and edge-case discipline.
    </p>
    <div class="pattern-grid" data-testid="js-guide-pattern-cards">
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-debounce']" data-testid="js-pattern-debounce">
        <div class="pattern-meta"><span>Timers</span><span>Must know</span></div>
        <h3>Debounce</h3>
        <p>Requirement: delay execution until calls stop for a quiet period.</p>
        <p class="pattern-card__focus">Test focus: last args, context, cancellation, leading/trailing policy.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-throttle']" data-testid="js-pattern-throttle">
        <div class="pattern-meta"><span>Timers</span><span>Events</span></div>
        <h3>Throttle</h3>
        <p>Requirement: run at most once per window while high-frequency events continue.</p>
        <p class="pattern-card__focus">Test focus: leading call, trailing call, dropped events, timer cleanup.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-promise-all']" data-testid="js-pattern-promise-all">
        <div class="pattern-meta"><span>Promises</span><span>Async</span></div>
        <h3>Promise.all</h3>
        <p>Requirement: resolve values in input order and reject as soon as one task fails.</p>
        <p class="pattern-card__focus">Test focus: fail-fast, empty input, non-promise values, ordering.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','trivia','js-promise-combinators-all-allsettled-race-any']" data-testid="js-pattern-promise-combinators">
        <div class="pattern-meta"><span>Promises</span><span>Concept</span></div>
        <h3>Promise combinators</h3>
        <p>Requirement: choose between all, allSettled, race, and any for product behavior.</p>
        <p class="pattern-card__focus">Test focus: partial failure, first result, first fulfillment, retries.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','trivia','js-event-loop']" data-testid="js-pattern-event-loop">
        <div class="pattern-meta"><span>Runtime</span><span>Output</span></div>
        <h3>Event loop tracing</h3>
        <p>Requirement: predict output when sync code, promises, timers, and await mix.</p>
        <p class="pattern-card__focus">Test focus: microtasks before timers, await continuation, rendering timing.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','trivia','js-closures']" data-testid="js-pattern-closures">
        <div class="pattern-meta"><span>Scope</span><span>Core</span></div>
        <h3>Closures</h3>
        <p>Requirement: explain retained lexical scope and implement small stateful functions.</p>
        <p class="pattern-card__focus">Test focus: loop capture, stale callbacks, retained memory, factories.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-implement-bind']" data-testid="js-pattern-this-bind">
        <div class="pattern-meta"><span>this</span><span>Polyfill</span></div>
        <h3>this, bind, new, instanceof</h3>
        <p>Requirement: reason about call-site binding and implement native-like helpers.</p>
        <p class="pattern-card__focus">Test focus: constructor calls, prototypes, arrow functions, partial args.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-array-prototype-reduce']" data-testid="js-pattern-array-methods">
        <div class="pattern-meta"><span>Arrays</span><span>Polyfill</span></div>
        <h3>Array map/filter/reduce</h3>
        <p>Requirement: implement or explain array transformations without mutating source data.</p>
        <p class="pattern-card__focus">Test focus: sparse arrays, callback args, initial value, return shape.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-group-by']" data-testid="js-pattern-groupby-flatten">
        <div class="pattern-meta"><span>Data shaping</span><span>Recursion</span></div>
        <h3>GroupBy and flatten</h3>
        <p>Requirement: reshape nested or grouped data into the form a UI can render.</p>
        <p class="pattern-card__focus">Test focus: empty inputs, key coercion, depth, recursion boundaries.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-deep-clone']" data-testid="js-pattern-deep-clone">
        <div class="pattern-meta"><span>Objects</span><span>References</span></div>
        <h3>Deep clone and deep equal</h3>
        <p>Requirement: compare or copy nested values while naming practical limits.</p>
        <p class="pattern-card__focus">Test focus: arrays, dates, cycles, functions, object identity.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-event-emitter-mini']" data-testid="js-pattern-event-emitter">
        <div class="pattern-meta"><span>Pub/sub</span><span>State</span></div>
        <h3>EventEmitter</h3>
        <p>Requirement: subscribe, emit, unsubscribe, and preserve listener ordering.</p>
        <p class="pattern-card__focus">Test focus: once handlers, removal during emit, duplicate listeners.</p>
      </a>
      <a class="pattern-card" [routerLink]="['/javascript','coding','js-delegated-events-2']" data-testid="js-pattern-dom-delegation">
        <div class="pattern-meta"><span>DOM</span><span>Events</span></div>
        <h3>DOM event delegation</h3>
        <p>Requirement: handle dynamic children through one parent listener.</p>
        <p class="pattern-card__focus">Test focus: closest target, containment, bubbling, cleanup.</p>
      </a>
    </div>

    <h2 id="javascript-coding-interview-question-map">25 JavaScript coding interview questions to practice</h2>
    <p>
      Treat this as a checklist, not a memorization list. For each prompt, state the
      requirement, name edge cases, implement a baseline, and verify at least one failing path.
    </p>

    <h3>Async, timers, and runtime ordering</h3>
    <ol class="question-map" data-testid="js-guide-question-map">
      <li id="question-1"><a [routerLink]="['/javascript','coding','js-debounce']">Implement debounce with trailing, leading, and cancel behavior.</a></li>
      <li id="question-2"><a [routerLink]="['/javascript','coding','js-throttle']">Implement throttle for scroll or resize events.</a></li>
      <li id="question-3"><a [routerLink]="['/javascript','coding','js-promise-all']">Implement Promise.all with fail-fast semantics.</a></li>
      <li id="question-4"><a [routerLink]="['/javascript','trivia','js-promise-combinators-all-allsettled-race-any']">Choose between Promise.all, allSettled, race, and any.</a></li>
      <li id="question-5"><a [routerLink]="['/javascript','trivia','js-event-loop']">Trace event loop output with promises and timers.</a></li>
      <li id="question-6"><a [routerLink]="['/javascript','trivia','js-microtasks-vs-macrotasks']">Explain microtasks versus macrotasks.</a></li>
      <li id="question-7"><a [routerLink]="['/javascript','coding','js-sleep']">Implement sleep or delay as a Promise utility.</a></li>
      <li id="question-8"><a [routerLink]="['/javascript','coding','js-concurrency-map-limit']">Build a concurrency-limited async map.</a></li>
      <li id="question-9"><a [routerLink]="['/javascript','coding','js-take-latest']">Implement takeLatest to ignore stale async responses.</a></li>
    </ol>

    <h3>Scope, functions, objects, and arrays</h3>
    <ol class="question-map" start="10">
      <li id="question-10"><a [routerLink]="['/javascript','trivia','js-closures']">Explain closures with a stateful counter or callback example.</a></li>
      <li id="question-11"><a [routerLink]="['/javascript','coding','js-implement-bind']">Implement Function.prototype.bind.</a></li>
      <li id="question-12"><a [routerLink]="['/javascript','coding','js-implement-new']">Implement the new operator.</a></li>
      <li id="question-13"><a [routerLink]="['/javascript','coding','js-implement-instanceof']">Implement instanceof using the prototype chain.</a></li>
      <li id="question-14"><a [routerLink]="['/javascript','coding','js-array-prototype-map']">Implement Array.prototype.map.</a></li>
      <li id="question-15"><a [routerLink]="['/javascript','coding','js-array-prototype-reduce']">Implement Array.prototype.reduce.</a></li>
      <li id="question-16"><a [routerLink]="['/javascript','trivia','js-map-filter-reduce']">Explain when to use map, filter, or reduce.</a></li>
      <li id="question-17"><a [routerLink]="['/javascript','coding','js-group-by']">Implement groupBy for UI-ready data shaping.</a></li>
      <li id="question-18"><a [routerLink]="['/javascript','coding','js-flatten-depth']">Flatten nested arrays to a given depth.</a></li>
      <li id="question-19"><a [routerLink]="['/javascript','coding','js-deep-clone']">Implement deep clone and name unsupported values.</a><p>Warm up with <a [routerLink]="['/javascript','coding','js-shallow-clone']">Implement shallowClone() for objects and arrays.</a></p></li>
      <li id="question-20"><a [routerLink]="['/javascript','coding','js-deep-equal']">Implement deep equal for nested arrays and objects.</a></li>
    </ol>

    <h3>DOM, stateful helpers, and production-grade utilities</h3>
    <ol class="question-map" start="21">
      <li id="question-21"><a [routerLink]="['/javascript','coding','js-event-emitter-mini']">Build a mini EventEmitter.</a></li>
      <li id="question-22"><a [routerLink]="['/javascript','coding','js-delegated-events-2']">Write a delegated event handler for dynamic elements.</a></li>
      <li id="question-23"><a [routerLink]="['/javascript','coding','js-curry-function']">Implement curry for fixed-arity functions.</a></li>
      <li id="question-24"><a [routerLink]="['/javascript','coding','js-memoize-function']">Implement memoize with a clear cache-key policy.</a></li>
      <li id="question-25"><a [routerLink]="['/javascript','coding','js-create-lru-cache']">Build an LRU cache with bounded memory.</a></li>
    </ol>

    <h2 id="javascript-interview-cheat-sheet">JavaScript interview cheat sheet</h2>
    <p>
      The short answers behind the questions above, one row per concept, for a last review before
      the interview. Each topic links to a full explanation with examples and follow-up questions.
    </p>
    <div class="mini-table mini-table--cards" data-testid="js-guide-cheat-sheet">
      <div class="table-scroll" tabindex="0" role="region" aria-label="JavaScript interview cheat sheet">
        <table>
          <thead>
            <tr>
              <th>Topic</th>
              <th>Short answer</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-equality-vs-strict-equality']"><code>==</code> vs <code>===</code></a></td>
              <td data-label="Short answer"><code>===</code> compares value and type with no conversion. <code>==</code> converts types first, so <code>'1' == 1</code> is true, and <code>null == undefined</code> is true while neither equals <code>0</code>. Use <code>===</code> unless you mean <code>x == null</code>, which catches both.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-type-coercion']">Type coercion and falsy values</a></td>
              <td data-label="Short answer">The falsy values are <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>''</code>, <code>null</code>, <code>undefined</code> and <code>NaN</code>; everything else is truthy, <code>[]</code> and <code>&#123;&#125;</code> included. <code>+</code> with a string concatenates, so <code>1 + '2'</code> is <code>'12'</code>, while <code>'3' * 2</code> is <code>6</code>.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-check-data-type-with-typeof']"><code>typeof</code> checks</a></td>
              <td data-label="Short answer"><code>typeof null</code> is <code>'object'</code>, a bug kept for compatibility, and arrays are objects too, so test <code>value === null</code> and <code>Array.isArray(value)</code>. <code>NaN</code> is the only value not equal to itself; test it with <code>Number.isNaN</code>.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-hoisting']"><code>var</code>, <code>let</code>, <code>const</code> and hoisting</a></td>
              <td data-label="Short answer"><code>var</code> is function-scoped and reads as <code>undefined</code> before its line runs. <code>let</code> and <code>const</code> are block-scoped and throw a <code>ReferenceError</code> before their line: the temporal dead zone. <code>const</code> blocks reassignment, not changes to the object it holds.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-closures']">Closures</a></td>
              <td data-label="Short answer">A function keeps access to the variables of the scope it was created in, even after that scope has returned. That gives you private state, factories and memoization; the classic trap is <code>var</code> in a loop, where every callback shares one variable.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-this-keyword']"><code>this</code></a></td>
              <td data-label="Short answer">Set by the call: <code>obj.method()</code> gives <code>obj</code>, a plain call gives <code>undefined</code> in strict mode and the global object otherwise, <code>new</code> gives the new object, and <code>call</code>, <code>apply</code> and <code>bind</code> set it explicitly. Arrow functions have no <code>this</code> of their own and use the enclosing one.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-call-apply-bind']"><code>call</code>, <code>apply</code>, <code>bind</code></a></td>
              <td data-label="Short answer"><code>fn.call(ctx, a, b)</code> and <code>fn.apply(ctx, [a, b])</code> run the function at once with <code>this</code> set to <code>ctx</code>. <code>fn.bind(ctx, a)</code> returns a new function with <code>this</code> and the leading arguments fixed, ready to pass as a callback.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-prototype-vs-proto']">Prototypes and <code>new</code></a></td>
              <td data-label="Short answer">A property lookup that misses on an object continues up its prototype chain. <code>new F()</code> creates an object whose prototype is <code>F.prototype</code>, runs <code>F</code> with <code>this</code> bound to it and returns it, unless <code>F</code> returns another object.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-event-loop']">Event loop</a></td>
              <td data-label="Short answer">Run the synchronous code, then empty the microtask queue (promise callbacks, <code>await</code> continuations, <code>queueMicrotask</code>), then take the next task, such as a timer or an event, and repeat. That is why a <code>setTimeout(fn, 0)</code> callback runs after promise callbacks queued in the same turn.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-promise-combinators-all-allsettled-race-any']">Promise combinators</a></td>
              <td data-label="Short answer"><code>Promise.all</code> fulfils with every result in input order and rejects on the first rejection. <code>allSettled</code> waits for all of them and never rejects; <code>race</code> settles like the first one to settle; <code>any</code> fulfils with the first success and rejects with an <code>AggregateError</code> only when all of them reject.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-promises-async-await']"><code>async</code> and <code>await</code></a></td>
              <td data-label="Short answer">An <code>async</code> function always returns a promise. <code>await</code> pauses only that function and resumes it as a microtask. Catch failures with <code>try</code>/<code>catch</code>, and start independent requests together with <code>Promise.all</code> instead of awaiting them one by one.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-map-filter-reduce']"><code>map</code>, <code>filter</code>, <code>reduce</code></a></td>
              <td data-label="Short answer"><code>map</code> returns a new array of the same length, <code>filter</code> a new array of the items that pass a test, and <code>reduce</code> folds the array into one value. None of them changes the original array; pass <code>reduce</code> an initial value, because on an empty array without one it throws.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-shallow-vs-deep-copy']">Shallow vs deep copy</a></td>
              <td data-label="Short answer">Spread, <code>Object.assign</code> and <code>slice</code> copy one level, so nested objects stay shared. <code>structuredClone</code> copies deeply, including <code>Map</code>, <code>Set</code>, <code>Date</code> and cycles, but throws on functions and DOM nodes; <code>JSON.parse(JSON.stringify(x))</code> drops functions and <code>undefined</code> and turns dates into strings.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','js-event-delegation']">Event delegation</a></td>
              <td data-label="Short answer">One listener on a parent handles events that bubble up from its children, including children added later. Find the item with <code>event.target.closest(selector)</code> and check that the parent contains it; <code>focus</code> and <code>blur</code> do not bubble, so delegate <code>focusin</code> and <code>focusout</code>.</td>
            </tr>
            <tr>
              <td data-label="Topic"><a [routerLink]="['/javascript','trivia','debounce-vs-throttle-search-input']">Debounce vs throttle</a></td>
              <td data-label="Short answer">Debounce waits until calls stop for a quiet period, then runs once: search inputs and autosave. Throttle runs at most once per interval while calls keep coming: scroll, resize and pointer moves.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <h2 id="worked-examples">Worked examples: how to narrate the hard parts</h2>
    <p>
      These examples are intentionally compact. The goal is to show the interview
      shape: clarify the contract, model state, handle edge cases, and link the implementation
      to a direct drill.
    </p>

    <h3>Debounce worked example</h3>
    <p>
      Practice route: <a [routerLink]="['/javascript','coding','js-debounce']">/javascript/coding/js-debounce</a>.
    </p>
    <div class="worked-grid" data-testid="js-guide-worked-examples">
      <article class="worked-panel">
        <h3>Clarify checklist</h3>
        <ul>
          <li>Should the first call fire immediately or only after the quiet period?</li>
          <li>Should the returned function expose <code>cancel</code> or <code>flush</code>?</li>
          <li>Should the wrapper preserve <code>this</code>, arguments, and return value?</li>
        </ul>
      </article>
      <article class="worked-panel">
        <h3>Timer and closure state model</h3>
        <ul>
          <li>Keep one timer id in closure state.</li>
          <li>Replace the timer on every call so the latest call wins.</li>
          <li>Store last args and context before scheduling the trailing call.</li>
        </ul>
      </article>
      <article class="worked-panel">
        <h3>Leading/trailing/cancel policy</h3>
        <ul>
          <li>Define whether leading and trailing can both fire in one window.</li>
          <li>Cancel clears the timer and drops pending args.</li>
          <li>Flush runs a pending trailing call immediately if supported.</li>
        </ul>
      </article>
      <article class="worked-panel">
        <h3>Edge-case tests</h3>
        <ul>
          <li>Call it three times quickly and expect only the last args.</li>
          <li>Use a method to confirm <code>this</code> is preserved.</li>
          <li>Cancel before the wait and expect no call.</li>
        </ul>
      </article>
    </div>
    <div class="code-wrap">
      <pre><code>let timerId: ReturnType&lt;typeof setTimeout&gt; | null = null;

return function debounced(this: unknown, ...args: unknown[]) &#123;
  const context = this;
  if (timerId) clearTimeout(timerId);
  timerId = setTimeout(() =&gt; &#123;
    timerId = null;
    fn.apply(context, args);
  &#125;, wait);
&#125;;</code></pre>
    </div>

    <h3>Promise.all worked example</h3>
    <p>
      Practice route: <a [routerLink]="['/javascript','coding','js-promise-all']">/javascript/coding/js-promise-all</a>.
    </p>
    <div class="worked-grid">
      <article class="worked-panel">
        <h3>Contract</h3>
        <p>Resolve an array of values in the same order as input, regardless of completion order.</p>
      </article>
      <article class="worked-panel">
        <h3>Fail-fast policy</h3>
        <p>Reject immediately when any input rejects; do not wait for slower tasks to settle.</p>
      </article>
      <article class="worked-panel">
        <h3>Boundary cases</h3>
        <p>Empty input resolves to <code>[]</code>. Non-promise values are wrapped with <code>Promise.resolve</code>.</p>
      </article>
      <article class="worked-panel">
        <h3>State model</h3>
        <p>Track <code>results[index]</code> and a settled count. Resolve when count equals input length.</p>
      </article>
    </div>
    <div class="code-wrap">
      <pre><code>const results = new Array(inputs.length);
let settled = 0;

// Without inputs nothing below would ever resolve the promise.
if (inputs.length === 0) resolve(results);

inputs.forEach((input, index) =&gt; &#123;
  Promise.resolve(input).then((value) =&gt; &#123;
    results[index] = value;
    settled += 1;
    if (settled === inputs.length) resolve(results);
  &#125;, reject);
&#125;);</code></pre>
    </div>

    <h3>Event loop worked example</h3>
    <p>
      Concept routes:
      <a [routerLink]="['/javascript','trivia','js-event-loop']">/javascript/trivia/js-event-loop</a>
      and
      <a [routerLink]="['/javascript','trivia','js-microtasks-vs-macrotasks']">/javascript/trivia/js-microtasks-vs-macrotasks</a>.
    </p>
    <div class="mini-table">
      <div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable table">
        <table>
          <thead>
            <tr>
              <th>Queue</th>
              <th>Interview wording</th>
              <th>Common miss</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Sync stack</td>
              <td>Run top-level code first.</td>
              <td>Jumping to timers before finishing normal function calls.</td>
            </tr>
            <tr>
              <td>Microtasks</td>
              <td>Promise callbacks and await continuations run before timers.</td>
              <td>Treating <code>await</code> as if it blocks the whole thread.</td>
            </tr>
            <tr>
              <td>Macrotasks</td>
              <td>Timers run in a later task after microtasks drain.</td>
              <td>Assuming <code>setTimeout(..., 0)</code> means immediate execution.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="code-wrap">
      <pre><code>console.log('sync');
setTimeout(() =&gt; console.log('timer'), 0);
Promise.resolve().then(() =&gt; console.log('microtask'));

(async () =&gt; &#123;
  await null;
  console.log('await continuation');
&#125;)();

// Output: sync, microtask, await continuation, timer</code></pre>
    </div>

    <h2 id="choose-your-practice-format">Choose your practice format</h2>
    <p>
      Stay in the JavaScript function lane when the round is utility-heavy, then move
      into UI or framework surfaces when the interviewer expects a visible component.
    </p>
    <div class="format-grid" data-testid="js-guide-format-links">
      <a class="format-link" [routerLink]="['/coding']" [queryParams]="{ view: 'formats', category: 'js-fn' }">
        <strong>JavaScript functions</strong>
        <span>Debounce, throttle, promises, arrays, objects, DOM helpers, and caches.</span>
      </a>
      <a class="format-link" [routerLink]="['/javascript','interview-questions']">
        <strong>Concepts and Q&amp;A</strong>
        <span>Short-answer review for closures, event loop, promises, this, prototypes, and browser APIs.</span>
      </a>
      <a class="format-link" [routerLink]="['/react','interview-questions']">
        <strong>React UI coding</strong>
        <span>Use this when JavaScript utility prompts turn into hook or component follow-ups.</span>
      </a>
      <a class="format-link" [routerLink]="['/guides','interview-blueprint','coding-interviews']">
        <strong>Frontend coding guide</strong>
        <span>Use the broader UI and machine-coding map for component-heavy rounds.</span>
      </a>
      <a class="format-link" [routerLink]="['/guides','framework-prep','javascript-prep-path']">
        <strong>JavaScript prep path</strong>
        <span>Use the roadmap when misses cluster around async, closures, and runtime behavior.</span>
      </a>
    </div>

    <h2 id="javascript-interview-faq">FAQ</h2>
    <div data-testid="js-guide-faq">
      <h3>What are the most asked JavaScript coding interview questions?</h3>
      <p>
        Common prompts include debounce, throttle, Promise.all, event loop tracing,
        closures, this binding, array helpers, deep clone/equal, EventEmitter, and DOM event delegation.
      </p>
      <h3>How should I practice JavaScript utility function interview questions?</h3>
      <p>
        Start with one direct drill, state the input/output contract, name edge cases, implement
        a baseline, then test cancellation, ordering, context, empty input, and repeated calls.
      </p>
      <h3>Which JavaScript promise interview questions should I practice?</h3>
      <p>
        Prioritize Promise.all, Promise combinators, sleep, concurrency-limited map, takeLatest,
        and stale-response handling because they expose ordering, rejection, and async race behavior.
      </p>
      <h3>How do I prepare for JavaScript event loop output questions?</h3>
      <p>
        Trace sync code first, then microtasks, then macrotasks. Write the expected output before running,
        and explain how await schedules the continuation as promise work.
      </p>
      <h3>Is this different from JavaScript interview questions and answers?</h3>
      <p>
        Yes. The JavaScript interview questions and answers hub is for short-answer concept review.
        This guide is a practice map that connects high-frequency patterns to direct coding and concept drills.
      </p>
    </div>
  </fa-guide-shell>
  `
})
export class JsProblemsArticle {
  @Input() prev: any[] | null = null;
  @Input() next: any[] | null = null;
  @Input() leftNav: any;
  @Input() readerPromise: string | null = null;
}
