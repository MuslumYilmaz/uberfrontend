---
title: "What's New in the Latest Angular Versions (19 to 22)?"
slug: "angular-latest-features"
family: "trivia"
tech: "angular"
audience: "Angular candidates who are asked which features the latest versions brought, and developers whose app is on an older version"
intent: "Say in 40 seconds where Angular is going, name three features with what each changes in daily code, and explain how to move an old app."
target_words: 1650
primary_keyword: "latest Angular features"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/angular/trivia.json as a free trivia page. It links and does not repeat: angular-signals (written at the same time, everything on how signals behave), angular-ngmodules-vs-standalone, angular-appmodule-standalone-changes, angular-zonejs-change-detection, angular-change-detection-strategies, angular-ngfor-trackby, angular-testing-strategy and the debug task ng-debug-zoneless-shipment-board."
  - "Everything was run on 2026-12-31 with @angular/core 21.2.25 (CLI 21.2.24, TypeScript 5.9.3, zone.js 0.16.3) and @angular/core 22.3.4 (TypeScript 6.0.3), compiled ahead of time with strict templates, in headless Chromium 159.0.8154.112. A Node.js server on localhost answered the requests. The Angular 22 CLI was not used."
  - "Where the versions come from: the comments in the type files of the npm packages. @angular/core 14.0.0 (standalone: developer preview), 15.0.0 (no such mark any more), 16.0.0 (signal, computed: developer preview), 17.0.0 (stable; effect still a preview), 17.1.0 and 17.2.0 (input, model, viewChild: preview), 18.0.0 (output: preview; zoneless: experimental), 19.0.0 (input, model, output, viewChild stable; linkedSignal preview; resource experimental), 20.0.0 (effect, linkedSignal stable; zoneless preview), 20.2.0 (zoneless stable), 21.0.0 (resource and signal forms experimental), 22.0.0 (resource, httpResource, signal forms: publicApi 22.0; withIncrementalHydration deprecated, because it is on by default). *ngIf, *ngFor and *ngSwitch are deprecated since 20.0 in @angular/common."
  - "Only from search excerpts: @if, @for and @defer became stable in 18 (excerpt of the post of the Angular team, the packages carry no mark for them); one major version a year and 23 in June 2027 (articles on 22.1, no official page seen). angular.dev and blog.angular.dev could not be opened from the work machine."
  - "Dates of the versions: the time field of @angular/core in the npm registry. 19.0.0 2024-11-19, 20.0.0 2025-05-28, 20.2.0 2025-08-20, 21.0.0 2025-11-19, 22.0.0 2026-06-03, 22.3.4 2026-12-17. The registry has no 23."
  - "New projects: @schematics/angular 20.3.43 makes Karma projects and asks about zoneless (default no). 21.0.0, 21.2.24 and 22.3.2 have the defaults vitest and zoneless true."
  - "What ng update does was run with the schematics of the packages: bootstrap-options-migration of 21 (NgModule app and bootstrapApplication), and change-detection-eager, http-xhr-backend, strict-templates-default, safe-optional-chaining and incremental-hydration of 22. The last one adds withNoIncrementalHydration() and is not on the page. The control flow command runs in the update to 21 (migrations.json, not optional there; in 20 it was optional)."
  - "The migration commands were run with ng generate of CLI 21.2.24 in a small project with an AppModule: control-flow, signals, inject, and standalone with the modes convert-to-standalone, prune-ng-modules and standalone-bootstrap (short names of control-flow-migration, inject-migration and standalone-migration). The rewritten component was then compiled: with zone.js it works, without zone.js it stays at Loading (21 and 22). With the three fields as signals, as the page shows, it works without zone.js in 21 and 22. The list of commands was read in schematics/collection.json of 21.2.25 and 22.3.4. The CLI also has an MCP server with a tool for AI assistants that helps with zoneless (onpush_zoneless_migration). The page does not mention it."
  - "An Eager child below an OnPush parent stayed at Loading, in 22 with zone.js and provideZoneChangeDetection()."
  - "Common mistakes: effect against linkedSignal and computed, the three ways to track, timers with a plain field, a signal, toSignal, the async pipe and markForCheck were run in 21 and 22. In 21 without zone.js, a plain field also appeared when another component on the page was updated. In 22 it did not, only after a click in the same component."
  - "menu.value() throws an error when the request has failed. So the template asks hasValue() first."
  - "guest?.name in a template: null in 21, undefined in 22. $safeNavigationMigration() keeps null. This point was on the page and was cut for length."
  - "*ngFor without trackBy loses a typed text at each reload, exactly like @for with track dish (21 and 22). So the command does not break anything there."
  - "The old component with the async pipe works in 21 and 22, with and without zone.js."
  - "Router: with the default settings, a child route has only its own parameters in 21, and also those of its parents in 22 (paramsInheritanceStrategy is always). No migration of 22.3.4 changes this back. canMatch functions have a required third parameter in 22, and a migration for it. That is not on the page."
  - "HttpClient with reportProgress: with fetch no UploadProgress event, with withXhr() the event comes (22.3.4)."
  - "Angular Aria: developer preview in 21, stable in 22. Only from search excerpts, the package was not run."
  - "Checks were counted in production builds of 21.2.25 and 22.3.4, with one function in each template: 240 with zone.js, provideZoneChangeDetection() and Eager; 60 with OnPush; 60 without the provider or without zone.js, also with Eager. A development build shows more, because it checks twice. The page had a root and three children, and a timer in one child changed one signal 60 times. A measurement of another reader gave the first two numbers as well."
  - "zone.js loaded without provideZoneChangeDetection(): the app is zoneless (21 and 22, warning NG0914). Both providers together: zoneless, with the warning NG0408. provideZonelessChangeDetection() has this name since 20, before it was provideExperimentalZonelessChangeDetection() (18 and 19)."
  - "zone.js 0.16.3: fesm2015/zone.min.js has 36,166 bytes, 12,910 with gzip -9."
  - "The signal form was compiled and run in 22: empty name, error text after leaving the field, 0 meals. debounced() was run in 22.3.4 too, it returns a resource and the type file marks it as experimental 22.0. @boundary (error details: developer preview 22.2) was run, and was cut for length."
  - "@Service() was run in 22. It refuses constructor injection (NG2028), so it needs inject(). The page calls it a short form."
  - "Quiz: the three answers were run in 22 without zone.js. provideHttpClient() and Eager in the component and its parent leave the list empty, the signal fills it."
search_intent: "An Angular candidate wants to know which features the latest versions brought, since which version each one is stable, and how to say it in an interview."
reader_promise: "You can say in 40 seconds where Angular is going, name three features with what they change in your code, and explain how to move an old app step by step."
unique_angle: "One old component goes through Angular 21, the update to 22, the migration commands and a rewrite, and a table shows in which app its page still works. Everything was run in Chromium."
what_this_adds_beyond_basics: "What a list of features leaves out: what ng update writes into an old app, what each migration command leaves for you, and why old code stays at Loading in a new app."
competitor_query: "latest angular features interview question"
competitor_review_file: "content-reviews/trivia/angular/angular-latest-features.json"
competitor_takeaways:
  - "The Angular blog has one post for each major version, with code for each new feature."
  - "GreatFrontEnd has 30 questions for Angular 22 with a timeline from 16 to 22, and warns against the answer that signals replace RxJS."
  - "An article on DEV Community on the way from 19 to 22 explains the new state functions and advises to move to OnPush one component at a time."
competitor_gaps:
  - "The excerpts of the posts on the Angular blog cover one version each, and do not follow one component through several versions."
  - "The excerpts of the GreatFrontEnd list do not show what the migration commands leave behind."
  - "The excerpts of the DEV article show no result of a run in an app without zone.js."
sources:
  - "https://blog.angular.dev/announcing-angular-v22-c52bb83a4664"
  - "https://blog.angular.dev/announcing-angular-v21-57946c34f14b"
  - "https://blog.angular.dev/announcing-angular-v20-b5c9c06cf301"
  - "https://blog.angular.dev/angular-v18-is-now-available-e79d5ac0affe"
  - "https://angular.dev/reference/versions"
  - "https://angular.dev/reference/releases"
  - "https://angular.dev/guide/zoneless"
  - "https://angular.dev/guide/incremental-hydration"
  - "https://angular.dev/reference/migrations/standalone"
  - "https://angular.love/angular-new-release-cycle-release-schedule-change-explained"
  - "https://registry.npmjs.org/@angular/core"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question is "Which features did the latest Angular versions bring?" or "What are the latest Angular features?". Interviewers do not expect the whole list. They want to hear whether you follow the tool you work with, and what you have used yourself. The usual next steps: what broke, and how you would move a large old app.

# Short Answer

All recent versions go in one direction: **your code tells Angular what has changed**, so Angular can leave the rest of the page alone. Three features show it:

- **[Signals](/angular/trivia/angular-signals):** a signal is a value that knows who reads it. With `input()` and `httpResource()`, you need less code in `ngOnChanges` and `subscribe`.
- **No zone.js:** new apps come without it since Angular 21. A timer has to tell Angular about its new value, best with a signal, or the page stays old.
- **OnPush by default:** since Angular 22, a component without a [strategy](/angular/trivia/angular-change-detection-strategies) is no longer checked each time something happens in the app.

Components need no NgModule any more, and templates have their own `@if` and `@for`. At the end of 2026, the newest version is 22.

End your answer with a feature from your own work, and say what went wrong with it.

# Deeper Explanation

## The latest Angular features: what you write now

*The last column still works in 22. A feature that is not stable is called experimental or developer preview, and may still change.*

| Feature | Stable since | What you write now | What you wrote before |
|---|---|---|---|
| [Standalone components](/angular/trivia/angular-ngmodules-vs-standalone) | 15. The default since 19 | `imports: [LunchMenu]` in the component that uses it | A list in an NgModule. Such old components now need `standalone: false` |
| Blocks in templates | 18 | `@if`, `@for` and `@switch`. `@defer` loads the code of a part later | `*ngIf`, `*ngFor` and `*ngSwitch`. Deprecated since 20 |
| Signals | 17. `effect()` and `linkedSignal()`: 20 | `signal()`, `computed()` | Normal fields, or a `BehaviorSubject` |
| Inputs and outputs as functions | 19 | `input()`, `output()`, `viewChild()`, and `model()` for two-way binding | `@Input`, `@Output`, `@ViewChild` |
| Angular without zone.js | 20.2. The default since 21 | Nothing extra in a new app. In 20: `provideZonelessChangeDetection()` | zone.js, which started a check after each click, timer and request |
| Requests as signals | 22 | `httpResource()` for reading from a server, `resource()` for other promises | `HttpClient` with `subscribe` or the `async` pipe |
| Signal forms | 22 | `form()` from `@angular/forms/signals` | `FormGroup` and `FormControl` |
| Incremental hydration: a page from the server starts part by part | 20. Switched on since 22 | `@defer (hydrate on viewport)`: this part starts when the user scrolls to it | The browser started everything at once |

## Angular 19, 20, 21 and 22

*The newest version on 31 December 2026 is 22.3.4.*

| Version | Date | What to remember |
|---|---|---|
| 19 | November 2024 | Standalone is the default. Inputs and outputs as functions are stable |
| 20 | May 2025 | `effect()` and `linkedSignal()` are stable. `*ngIf` and `*ngFor` are deprecated. Zoneless is stable in 20.2 |
| 21 | November 2025 | New apps have no zone.js, and they test with [Vitest](/angular/trivia/angular-testing-strategy) instead of Karma. |
| 22 | June 2026 | OnPush is the default, and the old default is called `Eager`. Signal forms, `resource()` and `httpResource()` are stable. `HttpClient` uses `fetch`. `@Service()` is a short form of `@Injectable({ providedIn: 'root' })`, but without injection in the constructor. Angular Aria is stable: menus, tabs and lists without styles |

A major version came about every six months. Now the plan is one a year, so 23 is expected in June 2027.

**An update alone makes only your templates modern.** Otherwise, `ng update` writes the old behavior into your code:

- **To 21:** it changes `*ngIf` and `*ngFor` to `@if` and `@for`. It adds `provideZoneChangeDetection()`, so the app still uses zone.js. Without this line, Angular ignores zone.js, even if the file is loaded.
- **To 22:** it adds `ChangeDetectionStrategy.Eager` to each component without a strategy, and `withXhr()` to `provideHttpClient()`. Templates are checked strictly by default now, so it adds `strictTemplates: false` where the setting is missing.
- **Not covered:** in 22, a child route also gets the parameters of its parent routes.

# Example

## Example: one component, before and after

A school shows its lunch menu. The component gets a day and loads the dishes. A `Dish` has an `id` and a `name`. This is the old version, for an app with zone.js:

```typescript
// Before
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnChanges, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Dish } from './dish';

@Component({
  selector: 'app-lunch-menu',
  standalone: false, // it belongs to an NgModule
  template: `
    <p *ngIf="loading">Loading</p>
    <p *ngIf="failed" role="alert">We could not load the menu.</p>
    <ul *ngIf="!loading && !failed">
      <li *ngFor="let dish of dishes">{{ dish.name }}</li>
      <li *ngIf="dishes.length === 0">No lunch on this day</li>
    </ul>
  `,
})
export class LunchMenu implements OnChanges, OnDestroy {
  @Input() day = '';
  dishes: Dish[] = [];
  loading = true;
  failed = false;
  private request?: Subscription;

  constructor(private http: HttpClient) {}

  ngOnChanges() {
    this.request?.unsubscribe();
    this.loading = true;
    this.failed = false;
    this.request = this.http.get<Dish[]>(`/api/menu/${this.day}`).subscribe({
      next: (dishes) => {
        this.dishes = dishes;
        this.loading = false;
      },
      error: () => {
        this.failed = true;
        this.loading = false;
      },
    });
  }

  ngOnDestroy() {
    this.request?.unsubscribe();
  }
}
```

```typescript
// After: Angular 22
import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import { Dish } from './dish';

@Component({
  selector: 'app-lunch-menu',
  template: `
    @if (menu.isLoading()) {
      <p>Loading</p>
    } @else if (menu.hasValue()) {
      <ul>
        @for (dish of menu.value(); track dish.id) {
          <li>{{ dish.name }}</li>
        } @empty {
          <li>No lunch on this day</li>
        }
      </ul>
    } @else if (menu.error()) {
      <p role="alert">We could not load the menu.</p>
    }
  `,
})
export class LunchMenu {
  readonly day = input.required<string>();
  protected readonly menu = httpResource<Dish[]>(() => `/api/menu/${this.day()}`);
}
```

`httpResource` takes a function, so that it can read the signal `day` again after each change. Then it stops the old request and sends a new one. It also knows whether the request is running or has failed. So both `ng` methods, the subscription and the three fields are gone. Ask `hasValue()` first, because `value()` throws after an error. An empty list is a value too.

We ran both versions in Chromium 159, each in its own app. They showed the same texts for a normal day, a day without lunch, an error 500 and a quick change of the day. Then we copied the old component:

*What the page shows after the server has answered. Angular 21.2 and 22.3.*

| Component | App | The page shows |
|---|---|---|
| Old | 21 with zone.js | The dishes |
| Old | 22 with zone.js | Still "Loading". The component is OnPush now |
| Old, and `Eager` in every component | 22 with zone.js | The dishes. This is what `ng update` does |
| Old, and `Eager` in every component | 22 without zone.js | Still "Loading". Nothing tells Angular that the fields have new values |
| New | 22 without zone.js | The dishes |

A version with the `async` pipe worked in all these apps, because the pipe tells Angular about each new value.

## What the migration commands do

We ran four commands on the old component with Angular 21.2. Each one starts with `ng generate @angular/core:`.

*The three modes of the last command run in this order.*

| Command | What it changed | What to check |
|---|---|---|
| `control-flow` | `*ngIf` and `*ngFor` became `@if` and `@for` | It wrote `track dish`, the whole object, which works like the old `*ngFor`. Change it to `track dish.id` |
| `signals` | `@Input() day` became `input('')`. It also changes outputs, and queries such as `@ViewChild` | It does not touch an input that the class itself changes |
| `inject` | The constructor became `inject(HttpClient)` | Tests that call `new LunchMenu(...)` do not work any more |
| `standalone`, three times: `--mode=convert-to-standalone`, `prune-ng-modules`, `standalone-bootstrap` | The NgModule is gone, and `main.ts` calls [`bootstrapApplication()`](/angular/trivia/angular-appmodule-standalone-changes) | Old modules stay inside `importProvidersFrom()`. Look for a function such as `provideRouter()` that replaces them |

After all four commands, the component still needed zone.js. No command turns fields such as `loading` into signals. This part is your own work:

```typescript
// Before: loading = true;
loading = signal(true);
// Before: this.loading = false;
this.loading.set(false);
// In the template: @if (loading())
```

## How do you move an app with 200 components?

1. **Update one major version at a time.** `ng update` refuses to do more. Move your libraries along, and run your tests after each step.
2. **Run the migration commands,** one folder at a time, with `--path`. Run `control-flow` before the update to 21, or the update changes all templates at once.
3. **Turn values into signals, component by component.** Take all values that the template reads, also those from services. Look for arrays that are changed in place: after a `push()` in the parent, an OnPush child still shows the old list. Then delete `Eager`. In 21 or older, set `OnPush` instead.
4. **Remove [zone.js](/angular/trivia/angular-zonejs-change-detection) last,** because normal fields need it. First look for `subscribe`, timers and library callbacks that change such fields. Then delete `provideZoneChangeDetection()`, and take `zone.js` out of the `polyfills` in `angular.json`. Tests with `fakeAsync` still need it.

In step 3, start with components that have no children. Below a parent with OnPush, even our `Eager` child stayed at "Loading".

## What stays the same

- **[Dependency injection](/angular/trivia/angular-dependency-injection):** services, providers and injectors work as before.
- **[RxJS](/angular/trivia/angular-observables-rxjs):** never say that it is gone. Angular 22 needs the package, and `HttpClient` returns an Observable. For events over time, such as typing, RxJS still fits better.
- **The router:** you write routes, guards and lazy loading in the same way.
- **Much old code:** NgModules, `@Input` and reactive forms are not deprecated in 22.

## When your project is on an old version

Say so, and show that you know what is next. For example: "We are on Angular 16, because our table library supports nothing newer. New components are standalone already. I know signals and zoneless only from a small app of my own. My clock stood still until I put the time into a signal. At work, I would first look for a new version of the library, and then update step by step."

# Common Pitfall

- **Copying state with `effect()`.** Right after `day.set('tuesday')`, our copy still said `monday`, because the effect runs later. Use `computed()`. If the user may also change the value, use `linkedSignal()`.
- **`@for` with a weak `track`.** We typed a text into a row and reloaded the list. With `track dish`, the text was gone, because every object was new. With `track $index`, it moved to another dish when a new one came first. Use [an id](/angular/trivia/angular-ngfor-trackby).
- **Removing zone.js while timers still change normal fields.** The page stays old until something else starts a check, such as a click in the component. [Practice it here](/angular/debug/ng-debug-zoneless-shipment-board).
- **Saving data with `httpResource()`.** It is made for reading: it may stop a request and send a new one. Save with `HttpClient`.

# Follow-Up

**"Which one did you use, and what did it break?"** For example: "After the update to 22, I deleted `withXhr()`, because `fetch` is the new default. Then the progress bar of our file upload stood still. `HttpClient` with `fetch` reports no upload progress, so I put `withXhr()` back."

**"Without zone.js, what starts a check?"** A new value in a signal that the template reads, an event handler in a template, or a call of `markForCheck()`. The `async` pipe makes this call for you.

**"What are signal forms?"** The values of the form live in a signal, and the rules stand in one function:

```typescript
// In a component with imports: [FormField]
// form, FormField, required and min come from '@angular/forms/signals'
readonly model = signal({ name: '', meals: 1 });
readonly order = form(this.model, (path) => {
  required(path.name, { message: 'Please enter your name.' });
  min(path.meals, 1);
});
// In its template: <label>Name <input [formField]="order.name" /></label>
```

`order.name()` gives you the state of the field. Its value and its errors are signals: `order.name().errors()`.

**"What is not stable yet?"** In 22.3, for example, `debounced()` is still experimental. It passes on the value of a signal only after the user stops typing.

**"What do you gain without zone.js?"** The browser loads 36 kB less (13 kB with gzip). `Eager` components are checked less often. In our test, a page had four of them, and a clock changed one signal 60 times. That made 240 checks with zone.js, and 60 without it (production build). With OnPush, it was 60 in both cases. The signal alone saved nothing: the clock had it in the slow case too.

# Takeaway

Put the values that a template reads into signals, and most of the way to OnPush and to an app without zone.js is done. `ng update` does not do this step for you.

# Incident Card

**The Book Bus Without Stops.** A town has a bus full of books. For its page, a developer starts a new app with Angular 22 and its default settings, and copies a component from an Angular 19 app. It loads the stops of the bus with HttpClient and keeps them in the normal field stops. In the old app, this works. In the new app, the list stays empty, but the network tab shows the right answer. Which change repairs it?

- The new app has no provider for HttpClient, so the answer does not reach the component. Add provideHttpClient() to the providers of the app.
- Nothing tells Angular that the field has a new value. Make stops a signal, and set it when the answer comes. (correct)
- Components are OnPush by default in Angular 22. Give this component and all its parents ChangeDetectionStrategy.Eager, so that they work as in the old app.

Not quite. The request works, so HttpClient is there. Eager is only one half of the old behavior: a new app has no zone.js, so nothing starts a check when the answer comes. A signal that the template reads starts one. Reread Example: one component, before and after.
