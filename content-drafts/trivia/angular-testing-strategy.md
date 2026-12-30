---
title: "How do you test an Angular app: what to test, and with which tool?"
slug: "angular-testing-strategy"
family: "trivia"
tech: "angular"
audience: "Frontend candidates with some Angular practice who have to say how they test their code, or how they would start in an app that has no tests"
intent: "Say in 45 seconds which tool you use for which code, show it with one small app, and know what a green test does not prove."
target_words: 2850
primary_keyword: "Angular component testing"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-29 for cdn/questions/angular/trivia.json as a free trivia page."
  - "Every code block and every message on the page was run on 2026-12-29. Set-up A: Angular 21.2.25 with Karma 6.4.4, jasmine-core 5.1.2, zone.js 0.16.3 and headless Chrome 159. Set-up B: a new project made with Angular CLI 21.2.24 (no zone.js), Vitest 5.1.2 and jsdom 31.3.0. Set-up C: the packages of Angular 22.3.4, compiled in the test (JIT) with esbuild, Vitest 5.1.2 and jsdom 31.3.0."
  - "Limits of these set-ups: Angular CLI 21.2.24 asks for Vitest 4 (^4.0.8). Vitest 5.1.2 was already on the machine, and it worked, with one trap: it keeps built files in node_modules/.vitest-cache and did not notice when only a file next to the test had changed. So every result of set-up B that the page uses, except the times, was repeated with this folder deleted before the run. Set-up C does not use the Angular 22 CLI, so the tests on Angular 22 were not run with ng test."
  - "The failing output is from set-up A. The browser's name, the stack lines and the times were left out. In set-up B the same two tests fail with 'expected '' to be '1 2 10 11 12'' and 'expected '' to be 'Garlic''."
  - "Other broken versions, each caught by a test of the page: garlic only in January and February, the last month left out, the slider without its listener, the error text missing, the same request sent twice, the note gone after 100 ms or after 5 seconds, and the route renamed (NG04002 here, because the example has no page for unknown addresses)."
  - "The table on waiting was run in set-ups A and B with small components (a signal, a plain field, a plain field with OnPush). With OnPush, a plain field that the test changed after the first render kept the old text after detectChanges, in A, B and C. That components have OnPush as the default since Angular 22 was seen in set-up C: a component without a strategy behaved like OnPush. Before the first render, a changed field shows its new text everywhere. A field that a click handler of the template changes is shown too, also without zone.js. In a small real app, a timer changed a normal property: with zone.js the page showed it, without zone.js it stayed old until something else updated the page (A, B and C)."
  - "Also run: new VegetableApi() outside of injection (NG0203), HttpClient without providers in Angular 21 (it works, so a test would send a real request), fakeAsync without zone.js/testing (error text), whenStable with an open request of HttpTestingController (it does not wait for it), whenStable with the stopped clock of Vitest (the test runs into its limit), a typed and an untyped fake, setInput before and after the first render (after: NG0950 for a required input), an interceptor, a guard, a swapped child component, an own component harness with the CDK 21.2.14, spyOn in Jasmine and vi.spyOn in Vitest, and the width of a box in jsdom (0) and in Chrome (200)."
  - "Not run: Vitest in a real browser (the packages were read in the builder of @angular/build 21.2.24) and Angular Testing Library (named from general knowledge). setInput with a signal input could not be checked in set-up C, because this way of compiling does not know signal inputs."
  - "The factor under 'TestBed for everything' comes from six runs on a busy machine (four in set-up A, two in set-up B), each with two rounds of 200 tests of each kind. In the two first runs, the machine was very busy: function 0.5 to 2.4 ms, component 10 to 43 ms, router 29 to 64 ms. In the four later ones: function 0.1 to 0.8 ms, component 1.7 to 12.3 ms, router 4.2 to 13.4 ms. In each of the 12 rounds, a component test took at least 4.4 times as long as a test of the function, and in 10 of them more than 10 times. These runs used the first version of the component."
  - "The three answers of the quiz were run in A, B and C before and after the route was renamed. Only the third test fails, with 'Expected 'Not found' to be 'Course 3'' in A."
  - "ng new: read in the packages @schematics/angular 20.3.43 (only Karma), 21.0.0, 21.2.24 and 22.3.2 (testRunner vitest or karma, default vitest; zoneless default true) and run with 21.2.24. The tool that rewrites Jasmine tests is the schematic refactor-jasmine-vitest, whose description starts with [EXPERIMENTAL]. That Karma is deprecated was read in the README of the installed package."
  - "angular.dev could not be opened from the work machine. The pages in the sources were seen as search excerpts only. Everything the page says about Angular was therefore checked in the installed packages or by a run."
  - "End-to-end tests are named but not shown, and none was run for this page."
search_intent: "An Angular candidate wants to explain what to test in an app, which tool fits which code, and how TestBed, HttpTestingController and the test runner work together."
reader_promise: "You can say in 45 seconds how you test an Angular app, write a component test that survives a clean-up, and name what each kind of test does not show."
unique_angle: "One small app is tested as a function, through its page and across two routes, and one deleted line shows what each test reports. Every test ran with Karma and zone.js and with Vitest without zone.js."
what_this_adds_beyond_basics: "What each tool does not show, a measured table on whenStable and detectChanges with and without zone.js, a green test that never ran its expect, and an order of work for an app without tests."
competitor_query: "Angular component testing"
competitor_review_file: "content-reviews/trivia/angular/angular-testing-strategy.json"
competitor_takeaways:
  - "The Angular testing guide splits the topic by the kind of code (services, components, pipes, directives) and has a scenario for almost every kind of component."
  - "Interview lists ask for single facts: what TestBed is, what detectChanges does, what a spy is."
  - "An article on DEV Community on a testing strategy gives a share for each level (about 70% unit, 20% integration, 10% end-to-end) and says which code to skip."
competitor_gaps:
  - "The excerpts of the guide explain each tool on its own page. None shows an order of choice or what a tool does not show."
  - "The excerpts of interview lists do not mention that waiting works in a different way without zone.js."
  - "The excerpts of the DEV article recommend stand-ins for children and spies for services, and do not say what such a test cannot see."
sources:
  - "https://angular.dev/guide/testing"
  - "https://angular.dev/guide/testing/components-basics"
  - "https://angular.dev/guide/testing/components-scenarios"
  - "https://angular.dev/guide/testing/utility-apis"
  - "https://angular.dev/guide/testing/component-harnesses-overview"
  - "https://angular.dev/guide/testing/migrating-to-vitest"
  - "https://angular.dev/guide/testing/karma"
  - "https://angular.dev/guide/http/testing"
  - "https://angular.dev/guide/routing/testing"
  - "https://angular.dev/guide/zoneless"
  - "https://vitest.dev/guide/mocking/timers"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes in two forms: "What do you test in Angular, and how?", or "Our app has no tests, where would you start?". The follow-ups go to `TestBed`, to requests, to waiting, and to tests that are green for the wrong reason.

# Short Answer

"I use the smallest test that can still show the fault. Rules go into plain functions, and I test those without Angular. A component I test with `TestBed`, through what it shows: I look for the text that a user sees, and I click what a user clicks. My own code stays real, and `HttpTestingController` answers in place of the server. For the way from one page to the next, I use the real routes and `RouterTestingHarness`. A few whole paths, such as signing in and paying, run in a real browser.

In an app without tests, I start with those few paths. After that, every bug gets a test before it gets a fix."

# Deeper Explanation

## Which test for which code

The table starts with the cheapest test.

*All rows between the first and the last use TestBed.*

| Tool | Good for | Does not show |
|---|---|---|
| No `TestBed`: call the function or the pipe | Rules, such as prices, dates and filters | Whether any page uses the rule |
| `TestBed` with a component | What a user sees and clicks: lists, forms, error texts | Other pages, and the real server. Without a real browser, also sizes and layout |
| `HttpTestingController` | The address and body of a request, and what the app does with an answer or an error 500 | Whether the real server answers like this |
| Component harness, a helper class based on Angular CDK | A component that many tests use, such as a date field. The tests call a class and do not know the HTML | Other pages, and the real server |
| `RouterTestingHarness` | The way from one page to the next: links inside the page, parameters, and guards, which can refuse a page | The menu around the page. Whether the server answers when someone opens the inner address directly |
| End-to-end test, for example with Playwright | The built app in a real browser: sign in, pay | Which line is wrong. With a real server, rare errors are also hard to cause |

# Example

## Angular component testing: one worked example

A garden club has a page with vegetables. You move a slider to a month, and the page lists what you can plant. Each name links to a page of its own. The rule stands in its own file. The code needs Angular 19 or later.

```typescript
// can-plant.ts
export interface Vegetable {
  id: number;
  name: string;
  from: number; // first month for planting, 1 to 12
  to: number; // last month
}

export function canPlant({ from, to }: Vegetable, month: number): boolean {
  if (from > to) return month >= from || month <= to; // past New Year
  return month >= from && month <= to;
}
```

The component loads the vegetables through a small service and keeps them in signals:

```typescript
// vegetable-api.ts
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Vegetable } from './can-plant';

@Injectable({ providedIn: 'root' })
export class VegetableApi {
  private readonly http = inject(HttpClient);

  load() {
    return this.http.get<Vegetable[]>('/api/vegetables');
  }
}

// planting-calendar.ts
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { canPlant, Vegetable } from './can-plant';
import { VegetableApi } from './vegetable-api';

@Component({
  selector: 'app-planting-calendar',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label>
      Month
      <input #box type="range" min="1" max="12" value="1" (input)="month.set(+box.value)" />
    </label>
    {{ month() }}
    @if (failed()) {
      <p role="alert">We could not load the vegetables.</p>
    }
    <ul>
      @for (vegetable of shown(); track vegetable.id) {
        <li><a [routerLink]="['/vegetables', vegetable.id]">{{ vegetable.name }}</a></li>
      }
    </ul>
  `,
})
export class PlantingCalendar {
  protected readonly month = signal(1);
  protected readonly failed = signal(false);
  private readonly all = signal<Vegetable[]>([]);
  protected readonly shown = computed(() => this.all().filter((v) => canPlant(v, this.month())));

  constructor() {
    inject(VegetableApi).load().pipe(takeUntilDestroyed()).subscribe({
      next: (list) => this.all.set(list),
      error: () => this.failed.set(true),
    });
  }
}
```

The rule gets a plain test. The component gets a test that uses its page, with a made-up answer from the server:

```typescript
// can-plant.spec.ts
import { canPlant, Vegetable } from './can-plant';

describe('canPlant', () => {
  const year = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const months = (vegetable: Vegetable) => year.filter((m) => canPlant(vegetable, m)).join(' ');

  it('stays inside one year', () => {
    expect(months({ id: 2, name: 'Carrots', from: 3, to: 6 })).toBe('3 4 5 6');
  });

  it('goes past the end of the year', () => {
    expect(months({ id: 1, name: 'Garlic', from: 10, to: 2 })).toBe('1 2 10 11 12');
  });
});

// planting-calendar.spec.ts
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlantingCalendar } from './planting-calendar';

describe('PlantingCalendar', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<PlantingCalendar>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PlantingCalendar);
    fixture.autoDetectChanges(); // needed only with zone.js
    page = fixture.nativeElement;
  });

  afterEach(() => http.verify());

  // the texts of all rows, as one text
  const names = () => Array.from(page.querySelectorAll('li'), (row) => row.textContent).join(', ');

  it('shows what you can plant in the chosen month', async () => {
    http.expectOne('/api/vegetables').flush([
      { id: 1, name: 'Garlic', from: 10, to: 2 },
      { id: 2, name: 'Carrots', from: 3, to: 6 },
    ]);
    await fixture.whenStable();
    expect(names()).toBe('Garlic');

    const month = page.querySelector<HTMLInputElement>('label input')!;
    month.value = '3';
    month.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(names()).toBe('Carrots');
  });

  it('tells the user when the list does not load', async () => {
    http.expectOne('/api/vegetables').flush('', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    expect(page.querySelector('[role=alert]')?.textContent).toContain('could not load');
  });
});
```

- **The test knows the page, not the class.** It looks for a field inside a label, for rows and for the role `alert`. The signals are `protected`, so `componentInstance.month` in a test does not even compile.
- **Fake server, no routes.** `VegetableApi` and `canPlant` are real. The links only need some router, so `provideRouter([])` is enough.
- **`expectOne` finds the request, `flush` answers it.** `expectOne` fails if there is no request to this address, or more than one. Then the test waits for the page.
- **The test moves the slider as a browser does.** It sets the value and sends the event `input`.
- **`verify()` finds requests that nobody planned.** If the component also saves a visit, the test fails with `Expected no open requests, found 1: POST /api/visits`.

All four tests pass. Then a colleague finds the first line of `canPlant` odd and deletes it. Two tests fail:

```text
canPlant goes past the end of the year FAILED
  Expected '' to be '1 2 10 11 12'.
PlantingCalendar shows what you can plant in the chosen month FAILED
  Expected '' to be 'Garlic'.
Executed 4 of 4 (2 FAILED)
```

The first message names the broken rule. The second one says what is gone from the page: garlic in January. So put the many cases of a rule into cheap tests, and one or two into a test with the page.

You can also test the service alone. It calls `inject()`, so `new VegetableApi()` in a test throws the error NG0203. `TestBed.inject(VegetableApi)` gives you the service. Add the HTTP providers from this example, so that no real request goes out.

Two texts are missing in the calendar: one while the list loads, and one when nothing fits the month. A real app needs both, with tests.

We ran the tests with Angular 21.2.25, in Karma with zone.js and in Vitest without it. In Vitest, they also passed with the packages of Angular 22.3.4. The output above is from Karma, without the lines about files, browser and time.

## From one page to the next

A component test alone cannot tell whether a link leads anywhere. This test uses the routes of the app, clicks the link and reads the next page:

```typescript
// vegetable-page.ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-vegetable-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h1>Vegetable {{ id }}</h1>`,
})
export class VegetablePage {
  // read once: fine as long as no link leads from one vegetable to the next
  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
}

// app.routes.ts
import { Routes } from '@angular/router';
import { PlantingCalendar } from './planting-calendar';
import { VegetablePage } from './vegetable-page';

export const routes: Routes = [
  { path: '', component: PlantingCalendar },
  { path: 'vegetables/:id', component: VegetablePage },
];

// app.routes.spec.ts
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

it('opens the page of a vegetable from the calendar', async () => {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
  });
  const harness = await RouterTestingHarness.create('/');
  harness.fixture.autoDetectChanges(); // needed only with zone.js
  const http = TestBed.inject(HttpTestingController);
  http.expectOne('/api/vegetables').flush([{ id: 7, name: 'Garlic', from: 10, to: 2 }]);
  await harness.fixture.whenStable();

  harness.routeNativeElement!.querySelector('a')!.click();
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement!.querySelector('h1')!.textContent).toBe('Vegetable 7');
  http.verify();
});
```

## Waiting: whenStable, detectChanges and fakeAsync

Angular updates the page a moment after your code has run, so a test has to wait.

- `await fixture.whenStable()` waits until Angular has finished the work that it knows about.
- `fixture.detectChanges()` updates the page at once.

Both work differently with **zone.js**, the library that tells Angular about clicks, timers and answers. Since Angular 21, new projects work without it.

*Each row was run with Angular 21.2.25.*

| In the test | With zone.js | Without zone.js |
|---|---|---|
| A signal changes, then `await fixture.whenStable()` | Old text. New text if you have called `fixture.autoDetectChanges()` | New text |
| A click starts a timer of 30 ms, then `await fixture.whenStable()` | Waits for the timer | Does not wait for the timer |
| After the first render, the test changes a normal property, then `fixture.detectChanges()` | New text | Old text, and the error NG0100 |
| The same in a component with OnPush, the default since Angular 22 | Old text | Old text |

With zone.js, Angular does not update the component of a test by itself. `fixture.autoDetectChanges()` switches that on. Without zone.js, it is always on. So call it once if the project has zone.js, and then wait with `await fixture.whenStable()`.

NG0100 says that a value changed after Angular had checked it. Here nobody told Angular about the new value. In an app without zone.js, a user would not see such a change either, until something else updates the page. More on [OnPush and pages that stay old](/angular/trivia/angular-onpush-change-detection-debugging-real-bug).

**Do not use a fixed pause.** A real pause of five seconds makes every run slower, and on a busy machine it may still be too short. For a timer, stop the clock and move it by hand. This note goes away after four seconds:

```typescript
// saved-note.ts
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-saved-note',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (visible()) { <p>Saved</p> }`,
})
export class SavedNote {
  protected readonly visible = signal(true);

  constructor() {
    const timer = setTimeout(() => this.visible.set(false), 4000);
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }
}

// saved-note.spec.ts, with zone.js
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { SavedNote } from './saved-note';

it('hides the note after four seconds', fakeAsync(() => {
  const fixture = TestBed.createComponent(SavedNote);
  const text = () => {
    fixture.detectChanges();
    return fixture.nativeElement.textContent;
  };

  tick(3999);
  expect(text()).toContain('Saved');
  tick(1);
  expect(text()).not.toContain('Saved');
}));
```

Without zone.js, `fakeAsync` throws an error that asks for `zone.js/testing`. In Vitest, use its own clock:

- Take away `fakeAsync`. Call `vi.useFakeTimers()` before you create the component. In a project made with the Angular CLI, `vi` needs no import.
- Write `vi.advanceTimersByTime(3999)` in place of `tick(3999)`, and the same for the last millisecond.
- Call `vi.useRealTimers()` in `afterEach`.

Keep `detectChanges()` in this test. While the clock stands still, `whenStable()` does not come back, and the test runs into its time limit.

## Karma or Vitest?

Both start with `ng test`.

- **New projects get Vitest.** `ng new` in Angular 21 and 22 sets it up. In Angular 20, it was Karma with Jasmine. `ng new --test-runner=karma` still exists.
- **Older projects can stay with Karma for now.** But its README says that it is deprecated and takes no new features. For the move, the Angular CLI has an experimental tool that rewrites many Jasmine calls.
- **In the Angular CLI, Vitest starts without a browser.** It uses jsdom, a page in memory without layout. For sizes, use the option `browsers` with `@vitest/browser-playwright` and Playwright, or write an end-to-end test.
- **Most test code stays the same.** The clock differs, and so does watching a method: `spyOn` in Jasmine replaces it, `vi.spyOn` still calls it.

## What not to test, and what to fake

**Leave these out:**

- **Private methods.** Test them through the public function or the page. Otherwise a test breaks when you only tidy up.
- **Angular itself.** You do not have to prove that `@for` repeats a row.
- **A copy of the template.** A saved copy of the whole HTML breaks with every new word, and soon people accept each change unread.
- **A coverage number as the goal.** Coverage shows which lines ran. It does not show that anybody checked the result.

**Fake what you do not control:** the server, the clock, the payment provider. Keep your own functions and services real where you can. Never fake the class that you test, because then you only test your fake. More on [mocks, stubs and spies](/javascript/trivia/js-mock-vs-stub-vs-spy).

A heavy child, such as a map, is worth a fake too. Write a small component with the same selector and inputs, and swap it in before you create the page:

```typescript
TestBed.overrideComponent(GardenPage, {
  remove: { imports: [BigMap] },
  add: { imports: [FakeMap] },
});
```

If you do fake a service of your own, Angular does not compare the fake with the real class. With `useValue`, a fake compiles even if its method is called `fetch()` and the real one `load()`. A type prevents that. `Pick` takes only the named method from the class, and `of` comes from RxJS:

```typescript
const api: Pick<VegetableApi, 'load'> = { load: () => of([]) };
TestBed.configureTestingModule({
  providers: [{ provide: VegetableApi, useValue: api }],
});
```

## An app without tests: where to start

1. Write one to five end-to-end tests for what must never break, such as signing in and paying. The old code stays as it is. But the tests need a running server, a test user and test data.
2. Run them on every pull request. Repair or remove a test that fails now and then without a reason. Otherwise people stop reading the results.
3. For each bug, first write a test that fails. Then fix the bug.
4. When you change a component, first write a test for what it shows today. Then move its rules into functions and test those.
5. After that, add component tests to other screens that change often.

Leave old code that works and that nobody changes for last. Here is more on [the first weeks with an old app](/javascript/trivia/web-take-over-legacy-app).

# Common Pitfall

**A green test that never ran its `expect`.** This one has the HTTP providers from above, but no `verify()`. It passes, although 99 is wrong. Nobody answers the request, so the callback never runs:

```typescript
it('loads the vegetables', () => {
  TestBed.inject(VegetableApi).load().subscribe((list) => {
    expect(list.length).toBe(99);
  });
});
```

`firstValueFrom` from RxJS sends the request and gives you a promise to wait for:

```typescript
it('loads the vegetables', async () => {
  const answer = firstValueFrom(TestBed.inject(VegetableApi).load());
  TestBed.inject(HttpTestingController).expectOne('/api/vegetables').flush([]);
  expect(await answer).toEqual([]);
});
```

- **A promise that nobody waits for.** With `whenStable().then(() => expect(...))` and no `await`, the test is over before its `expect` fails. In our runs, Jasmine blamed another test, or reported the error after all tests. In Vitest, the test passed, but the whole run failed with an unhandled error, an error outside of any test.
- **`NO_ERRORS_SCHEMA`.** It tells Angular to accept unknown tags and inputs. In our Karma run, a test with it accepted `[label]` on a component whose input is called `name`. Without it, the same test failed with NG0303, the error for an unknown input.
- **`TestBed` for everything.** In our runs, a test with a small component took at least 4 times as long as a test of the function. Mostly, it was more than 10 times.
- **CSS classes in tests.** `.btn-primary` changes with the design. Look for labels, roles and texts instead. The package Angular Testing Library has searches for this, such as `getByRole`.

# Follow-Up

**"Is a component test a unit test or an integration test?"** Ours is in between, because the service and the rule are real. The name matters less than what is fake. See [unit vs integration testing](/javascript/trivia/js-unit-vs-integration-testing).

**"How do you test a component with an input?"** Call `fixture.componentRef.setInput('name', 'Garlic')` before the first render, so before `autoDetectChanges()`. Then wait and read the page.

**"And a guard, or an interceptor?"** For a guard, open the address with `RouterTestingHarness` and check which page appears. An interceptor can change every request. Put `withInterceptors([auth])` into `provideHttpClient()`, send a request and read `expectOne(...).request.headers`.

**"Your tests are green, but the server has renamed a field. Why?"** The made-up answer still has the old name. A [contract test or an end-to-end test](/javascript/trivia/js-mocked-api-vs-contract-test-vs-e2e) can find that.

**"What does `TestBed` really do?"** For each test, it sets up a small Angular environment with its own [injector](/angular/trivia/angular-dependency-injection), the part that hands out services. That is why you can swap a service there. For services that return streams, see [observables in Angular](/angular/trivia/angular-observables-rxjs).

# Takeaway

Ask first: what could break, and what is the smallest test that would show it? Then break the code once on purpose. If every test stays green, nobody checks that line.

# Incident Card

**Broken Link Check**

A music school has a page with its courses. Each name links to /courses/3 or another number. A colleague renames the route from courses/:id to course/:id and forgets the links. Now every link opens "Not found", but all tests are green. Which of these tests would have failed?

1. A test of the list that finds the first link and checks that its address is /courses/3.
2. A test of the course page that gets a made-up ActivatedRoute with the id 3 and checks the heading.
3. A test with the app's own routes that clicks a link and checks the next heading.

Correct: option 3. Not quite. The link still says /courses/3, and the course page still shows course 3 when a test hands it the number. Each of the two tests passes alone. Only a test with the real routes sees that link and route no longer fit. Reread the part "From one page to the next".
