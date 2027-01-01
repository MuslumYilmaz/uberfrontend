---
title: "What are signals in Angular, and how do they compare with zone.js?"
slug: "angular-signals"
family: "trivia"
tech: "angular"
audience: "Angular candidates who are asked about signals and zone.js, and developers who move an app to zoneless"
intent: "Say in half a minute what a signal is and what zone.js does not know, choose between computed, effect and RxJS, and plan the move to an app without zone.js."
target_words: 1950
primary_keyword: "angular signals"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/angular/trivia.json as a free trivia page. angular-zonejs-change-detection covers the patching by zone.js, angular-change-detection-strategies the visualizer and all triggers of OnPush, angular-onpush-change-detection-debugging-real-bug the stale pages, angular-observables-rxjs the operators, ng-debug-zoneless-shipment-board the exercise. This page links them and does not repeat them."
  - "Runs on 2026-12-31 in Chromium 159.0.8154.112 (headless): Angular 21.2.25 with TypeScript 5.9.3 and Angular 22.3.4 with TypeScript 6.0.3, zone.js 0.16.3, RxJS 7.8.2. The code was compiled ahead of time with the compiler of each version (ngc), the libraries went through the Angular linker, esbuild 0.28.1 made the bundle. No ng build was used. Builds with zone.js lower async functions, as the Angular CLI does. Both versions gave the same results everywhere."
  - "Counts: every template called a function that counted. The counts are from production builds. The first drawing is not in the table: 2 / 2 / 2 with zone.js and Eager, 1 / 1 / 1 in the other versions. In development, the Eager version counts double, the OnPush versions do not. Passes were counted with afterEveryRender."
  - "The boat came back in a timer that the page had started, so with zone.js this timer also caused the pass. Mixed versions: signals with OnPush and zone.js gave 0 / 0 / 0 with 10 passes, 0 / 1 / 0 and 1 / 0 / 0. Signals with Eager and without zone.js gave 0 / 0 / 0, 0 / 1 / 0 and 1 / 1 / 1. Signals with Eager and zone.js gave the same as zone.js with Eager."
  - "Providers, run with zone.js loaded and a normal field that a timer changes: no provider and provideZonelessChangeDetection leave the old text, provideZoneChangeDetection shows the new one, in 21.2.25 and 22.3.4. With both providers, the later one in the list counted, and NG0408 is a warning in development. In Angular 18 and 19 the function was called provideExperimentalZonelessChangeDetection (search excerpts)."
  - "zone.js 0.16.3, bundled and minified with esbuild: 36,043 bytes, 12,946 with gzip."
  - "Stable versions: read from the tags @publicApi and @experimental in the type files of @angular/core and @angular/common 21.2.25 and 22.3.4. For signal and computed the tag 17.0 stands at the types Signal and WritableSignal. resource (19.0) and httpResource (19.2) are experimental in 21.2.25 and have @publicApi 22.0 in 22.3.4."
  - "New projects without zone.js: read in the schema of @schematics/angular (zoneless is false by default in 20.3.43, true in 21.0.0 and 22.3.2). ng update: only its schematics were run, on tiny apps in a virtual workspace. bootstrap-options-migration of 21.2.25 added provideZoneChangeDetection() to bootstrapApplication without options, with a list, with a config file, and to bootstrapModule. change-detection-eager of 22.3.4 added Eager to components without a strategy."
  - "effect: runs in the next pass, before the template of its component. n.update(v => v + 1) and set(untracked(n) + 1) gave no loop, and an effect that sets n to 10 if it is larger stopped after two runs. Our loop was a component effect that sets n to n() + 1. Angular did not stop it, we threw an error after 100,000 runs. The same happened with an effect in a service."
  - "toSignal, httpResource, the search, forms, NG0100, the wake-up list, NgZone.run and NgZone.onStable: each sentence has a run. For httpResource, the server waited 100 ms, and Chromium reported the old request as aborted."
  - "NG0100: a normal field that ngAfterViewInit changes in an Eager component gives the error too. After the change in a timer, the error came with an Eager component under an Eager root component. With an Eager component under an OnPush root there was no error, because the check did not reach it."
  - "Forms: with a validator, a new value that was also invalid did update the text, because the classes of the input changed. This is not on the page."
  - "Quiz: all three options were run, without zone.js. Only the third showed the new number after the timer. With zone.js and Eager, the starting code worked, which is why the team saw no fault before."
  - "angular.dev, dev.to, greatfrontend.com and coddy.tech cannot be opened from the work machine. Statements from the docs that rest on search excerpts: signals are read only in synchronous code, reactive forms do not start change detection by themselves. Both were also run."
  - "Server rendering was run only in 21.2.25, because platform-server 22 is not on the work machine: without zone.js, the HTML was sent before a timer of 40 ms, with zone.js or PendingTasks after it. fakeAsync and waitForAsync without zone.js/testing throw in both versions. Firefox and Safari were not run."
search_intent: "An Angular candidate wants to explain what a signal is, how it differs from change detection by zone.js, when to use computed, effect or RxJS, and what changes in an app without zone.js."
reader_promise: "You can say in half a minute what a signal knows that zone.js does not know, choose between computed, effect and RxJS, and plan the way of an old app to zoneless."
unique_angle: "One small page is built three times: zone.js with Eager, zone.js with OnPush, and signals without zone.js. The page prints how often Angular checked each template, with the same counts in Angular 21 and 22."
what_this_adds_beyond_basics: "What a short definition leaves out: signals, OnPush and an app without zone.js are three separate steps, a click still marks the parents, forms do not tell Angular anything, an OnPush component hides the error NG0100, and an effect can run for ever."
competitor_query: "angular signals vs zone.js interview question zoneless"
competitor_review_file: "content-reviews/trivia/angular/angular-signals.json"
competitor_takeaways:
  - "The Angular guides explain signals, effects and zoneless on separate pages and list what notifies Angular without zone.js."
  - "GreatFrontEnd answers signals, OnPush and zoneless as separate short interview questions, with the versions of each change."
  - "Syncfusion separates zoneless from OnPush, names reactive forms and foreign libraries as traps, and gives a checklist for the move."
competitor_gaps:
  - "In the excerpts, no page counts how often each template is checked with zone.js, with OnPush and with signals."
  - "The excerpts do not show what happens when only one or two of the three steps are taken."
  - "The excerpts do not say that OnPush can hide the error NG0100, or that a signal alone saves no check in an Eager app with zone.js."
sources:
  - "https://angular.dev/guide/signals"
  - "https://angular.dev/guide/signals/effect"
  - "https://angular.dev/guide/signals/resource"
  - "https://angular.dev/guide/zoneless"
  - "https://angular.dev/api/core/provideZonelessChangeDetection"
  - "https://angular.dev/ecosystem/rxjs-interop"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

The question usually has two parts: "What are signals in Angular?" and "How do they compare with change detection by zone.js?" The next steps are often `computed` against `effect`, signals against RxJS, and how to move an old app.

# Short Answer

Angular signals are values that know who has read them. When a template or a `computed` reads a signal, Angular remembers this. When the signal gets a new value, Angular marks only these readers, so that it checks them next.

zone.js knows less. It tells Angular that something has happened: a click, a timer, an answer from the server. It does not know what has changed. So Angular starts at the top of the page and checks one component after the other. Only OnPush lets it skip some.

If signals tell Angular about every change, it does not need zone.js any more. Since Angular 21, new projects start without it.

# Deeper Explanation

## Two questions: when, and which?

To **check** a component, Angular runs its template again and compares each value with the old one. It changes the page only where they differ. This work is called **change detection**. We call one round of it a **pass**.

A component has one of two [strategies](/angular/trivia/angular-change-detection-strategies):

- **Eager:** it is checked whenever its parent is. Before Angular 22, this was the default, and older code calls it `Default`.
- **OnPush,** the default since Angular 22: it is checked only when it is marked. A new input value marks it. So do an event in its template, the `async` pipe and a signal that the template has read.

*What Angular learns from zone.js, and what it learns from a signal.*

| Question | With zone.js | With signals, without zone.js |
|---|---|---|
| When does a pass start? | After a click, a timer or an answer that your code handles, even if nothing has changed | When a signal that a template has read gets a new value, when a template handles a click, and in a few more cases (see below) |
| Which components are checked? | All of them. With OnPush, only the marked ones | After a new value: the ones that have read the signal. After a click: the component and its parents. In both cases also their Eager children |
| What about a normal field? | The next pass finds the new value, but it skips OnPush components that are not marked | Nobody tells Angular. The page stays old until something else marks the component |
| What does it cost? | 36 kB more JavaScript (13 kB with gzip), and passes without a reason | You write `set()` or `update()`, and you read with parentheses: `free()` |

[zone.js](/angular/trivia/angular-zonejs-change-detection) can do this because it wraps functions of the browser, such as `setTimeout` and `addEventListener`.

# Example

## Example: a boat rental at a lake

A small page has two components: the free boats, and the opening hours, which never change. This is the version with signals, without the import lines:

```typescript
@Injectable({ providedIn: 'root' })
export class Boats {
  readonly rented = signal(5);
  readonly free = computed(() => 12 - this.rented());
}

@Component({
  selector: 'app-free-boats',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>{{ boats.free() }} of 12 boats are free</p>`,
})
export class FreeBoats {
  protected readonly boats = inject(Boats);
}

@Component({
  selector: 'app-opening-hours',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>Open from 9 to 18</p>`,
})
export class OpeningHours {}

@Component({
  selector: 'app-root',
  imports: [FreeBoats, OpeningHours], // no NgModule needed
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-free-boats />
    <app-opening-hours />
    <button (click)="print()">Print</button>
  `,
})
export class RentalPage {
  protected print() {
    window.print();
  }
}

bootstrapApplication(RentalPage, { providers: [provideZonelessChangeDetection()] });
```

`rented` is a signal. You read it with `rented()`, and you change it with `rented.set(4)` or `rented.update((n) => n - 1)`.

Angular 20 needs the provider in the last line. Later versions work like this without it.

We built this page three times and counted how often Angular checked each template:

- **zone.js, Eager:** `rented` is a normal field, and the template shows `12 - boats.rented`.
- **zone.js, OnPush:** `rented` is a `BehaviorSubject` from RxJS, and the template reads it with the `async` pipe.
- **Signals, no zone.js:** the code above.

Each cell has three numbers: the page / the free boats / the opening hours. The first check at the start is not counted.

*How often Angular checked each template.*

| What happens | zone.js, Eager | zone.js, OnPush | Signals, no zone.js |
|---|---|---|---|
| A timer runs 10 times and changes nothing on the page | 10 / 10 / 10 | 0 / 0 / 0 | 0 / 0 / 0 |
| A boat comes back, `rented` goes from 5 to 4 | 1 / 1 / 1 | 1 / 1 / 0 | 0 / 1 / 0 |
| A click on "Print" | 1 / 1 / 1 | 1 / 0 / 0 | 1 / 0 / 0 |

The boat came back in a timer. Production builds of Angular 21.2.25 and 22.3.4 gave the same numbers in Chromium 159. In development, Angular checks some templates twice to find mistakes.

- **The timer:** with OnPush, no template was checked, but zone.js still started 10 passes. Without zone.js, there was none.
- **The boat:** the `async` pipe marks its component and all parents. The signal marks only the template that has read it.
- **The click:** a click handler in a template marks its component and all parents, even if it changes nothing.

**Signals, OnPush and "no zone.js" are three steps.** We ran the mixed versions too:

- **Signals, but zone.js and Eager:** the first column again. The signal alone saved no check.
- **Signals and OnPush, but zone.js:** the numbers of the last column, but the timer still started 10 passes.
- **Signals and no zone.js, but Eager:** the numbers of the last column, but the click checked all three templates.

## computed, effect and linkedSignal

**`computed`** makes a value out of other signals:

```typescript
const member = signal(true); // members pay nothing
const hours = signal(2);
const toPay = computed(() => (member() ? 0 : hours() * 15));

toPay(); // runs the function: 0
toPay(); // gives back the stored value
hours.set(3); // toPay has not read hours, so nothing happens
member.set(false);
toPay(); // runs the function: 45
```

A new value only marks the `computed` as "maybe old". The function runs later, when somebody reads it. With each run, it notes again which signals it reads. The first run read only `member`.

**`effect`** is for the world outside your signals: `localStorage`, a chart library, the title of the tab. It runs again after a signal that it has read has changed.

```typescript
constructor() {
  effect(() => {
    document.title = `${this.boats.free()} boats free`;
  });
}
```

It never runs immediately: Angular runs it in the next pass, also the first time. We set a signal to 1, 2 and 3 in one go, and the effect ran once, with 3. Write it in a constructor or a field. In a click handler, `effect()` throws the error NG0203.

**`linkedSignal`** follows another signal, but you can also set it by hand:

```typescript
readonly kind = signal('rowing boat');
// Without <number>, TypeScript would allow only 4 and 1
readonly hours = linkedSignal<number>(() => (this.kind() === 'sailing boat' ? 4 : 1));
```

The page suggests 1 hour, and the visitor can change it with `hours.set(2)`. Each time `kind` changes, the suggestion replaces the visitor's choice, even if it is 1 again.

*The first version in which each function was stable. Before that, it could still change.*

| Version | Functions |
|---|---|
| 17 | `signal`, `computed` |
| 19 | `input`, `model`, `viewChild`: inputs, two-way binding and elements of the template as signals |
| 20 | `effect`, `linkedSignal`, `toSignal`, `toObservable` |
| 20.2 | `provideZonelessChangeDetection` |
| 22 | `resource`, `httpResource` |

## Signals vs RxJS

- **A signal always has a value,** and you can read it at any time. It fits what the page shows now.
- **An [observable](/angular/trivia/angular-observables-rxjs) sends values over time,** and maybe there is none yet. It fits text that somebody is typing, messages from a server, and work with waiting, cancelling or trying again.

This search in a component uses both. It waits until the visitor stops typing, and cancels the old request when a new one starts. At the start, it asks with an empty text:

```typescript
private readonly http = inject(HttpClient);
readonly text = signal('');
readonly found = toSignal(
  toObservable(this.text).pipe(
    debounceTime(300),
    switchMap((text) =>
      this.http.get<Boat[]>('/api/boats', { params: { text } }).pipe(catchError(() => of([]))),
    ),
  ),
  { initialValue: [] },
);
```

- **`toObservable` sends only the newest value.** Three changes in one go gave one value. So do not use a signal for events that all count.
- **`toSignal` subscribes at once** and stops when the component is destroyed. Without `initialValue`, it is `undefined` until the first value comes. An error ends the stream, and then each read throws. So `catchError` stands inside `switchMap`.
- **`httpResource` is shorter for a simple request.** It loads again when a signal in its address changes, and it cancels the old request. After an error, `value()` throws, so ask `hasValue()` first. Use it to load data, not to save it.

## What signals do not see

**A change inside an object or array:**

```typescript
const names = signal(['Heron']);
names().push('Swan'); // the same array: nobody is told
names.update((list) => [...list, 'Swan']); // a new array: all readers are marked
```

A signal compares the old and the new value with `Object.is`, almost the same as `===`. With the option `equal`, you can give it your own rule.

**A read after `await`.** An `effect` notes only what it reads before the first `await`. So read all signals first.

**A normal field.** Without zone.js, mainly these start a pass:

- a new value in a signal that a template has read
- the `async` pipe, or `markForCheck()`, which marks a component by hand
- an event that is bound in a template or in `host`: `(click)`, or the output of a child component

No pass starts when a normal field changes in a timer, in `subscribe()`, after an `await`, or in a handler that you add with `addEventListener`. `NgZone.run()` does not help: without zone.js, it only calls your function.

**Forms** can surprise you. In our test, a timer called `name.setValue('Ben')`. The input field showed Ben, but `{{ name.value }}` next to it still said Ana. Show a signal instead: `toSignal(name.valueChanges, { initialValue: name.value })`.

## The error NG0100 without zone.js

NG0100, or `ExpressionChangedAfterItHasBeenCheckedError`, comes only in development. It says that a value has changed after Angular had checked it. One cause is code that changes a field during a pass, for example in `ngAfterViewInit`. Without zone.js, look first for another one: a normal field has changed, and nobody told Angular. We did this in a timer. Nothing happened. Then another signal started a pass:

- **In an Eager component** with an Eager parent, the error came now.
- **In an OnPush component,** no error came, and the page kept the old value.

Put the value into a signal. To find such fields, add `provideCheckNoChangesConfig({ exhaustive: true, interval: 1000 })` to the providers. Angular then looks for them every second, also in OnPush components. It works only in development and is still a developer preview.

## How to move an old app

1. **Keep zone.js at first.** Since Angular 21, an app uses zone.js only if you ask for it with `provideZoneChangeDetection()`, also an app with an `AppModule`. `ng update` to version 21 adds this line if it is missing.
2. **Begin with the leaves,** the components that contain no others. Turn the fields that their templates show into signals. First look for fields that change in timers, in `subscribe()` and in callbacks of libraries. `ng generate @angular/core:signals` can rewrite inputs, outputs and `@ViewChild`. A `BehaviorSubject` with the `async` pipe can stay.
3. **Switch to OnPush,** one component after the other, and test each page. The update to version 22 writes `Eager` into components without a strategy: delete it. See [the usual bugs](/angular/trivia/angular-onpush-change-detection-debugging-real-bug).
4. **Look for what else needs zone.js.** `NgZone.onStable` never fires without it: use `afterNextRender()`. Old component libraries may need an update. With server rendering, Angular does not wait for your own timers any more, unless you use `PendingTasks`.
5. **Take zone.js out.** In Angular 20, replace `provideZoneChangeDetection()` with `provideZonelessChangeDetection()`. Later versions need neither. With both, the last one counts, and in development you see the warning NG0408. Then remove zone.js from `polyfills` in `angular.json`. Keep it for the tests as long as they use `fakeAsync` or `waitForAsync`.

Practice with [a shipment board that stopped after such a move](/angular/debug/ng-debug-zoneless-shipment-board).

# Common Pitfall

**Copying one signal into another with an `effect`:**

```typescript
readonly rented = signal(5);
readonly free = signal(7);

constructor() {
  effect(() => this.free.set(12 - this.rented())); // do not do this
}
```

Right after `rented.set(4)`, `free` was still 7, because the effect runs later. A `computed` gives 8 at once.

**An `effect` that reads a signal and gives it a new value each time,** such as `n.set(n() + 1)`, starts itself again and again. We stopped ours after 100,000 runs. `n.update()` and `untracked(n)` do not count as a read.

**Changing a signal inside a `computed`.** Angular throws NG0600.

**One big signal for the whole page.** Each change marks every template that reads it, also when it shows another part. Give each part its own signal, or read it through a `computed`: if the result stays the same, Angular does not check the template.

# Follow-Up

**"Do signals replace change detection?"** No. Angular still runs a template and compares the values. Signals tell it when to start, and which templates to check.

**"`computed` or `effect`?"** Do you need a value? Take `computed`. Must something outside follow a signal? Take `effect`. Is a click on "Save" the reason? Use the click handler.

# Takeaway

zone.js says: something has happened. A signal says: this value has changed, and these templates have read it. Keep what the page shows in signals, and take zone.js out last.

# Incident Card

**The Thermometer of the Aquarium.** A screen in an aquarium shows the newest water temperature. A timer reads the sensor and calls readings().push(value). readings is a signal with an array. The template shows readings().at(-1). Since the team took zone.js out, the number stands still. When somebody clicks "Feed the fish" in the same component, the newest number appears. What do you change?

- Without zone.js, Angular does not see the timer. Put the push into NgZone.run(), so that Angular hears about each new reading.
- Angular skips the component. Set it to Eager, so that it is checked after each new reading.
- The signal still holds the same array, so it tells nobody. Use update() and give it a new array each time. (correct)

Not quite. Without zone.js, NgZone.run() only calls your function. Eager does not help either, because the timer starts no pass that could reach the component. The click works because its handler in the template marks the component. A signal tells its readers only about a different value, and push() leaves the same array in it. Reread What signals do not see.
