---
title: "How do you write a custom directive in Angular, attribute and structural?"
slug: "angular-custom-directive"
family: "trivia"
tech: "angular"
audience: "Frontend candidates with some Angular practice who have to write a directive live, and developers whose own directive does nothing or builds its block again and again"
intent: "Write an attribute directive and a structural directive from memory, explain the star, and say when @if, hiding with CSS or a ControlValueAccessor is the better answer."
target_words: 1900
primary_keyword: "angular custom directive"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/angular/trivia.json as a free trivia page. Neighbours that it links and does not repeat: angular-directives (the kinds, the version with @Input setter and hasView), angular-structural-vs-attribute-directives, angular-ngif-dom-lifecycle (what ngIf destroys), angular-controlvalueaccessor-vs-custom-two-way-binding, angular-lifecycle-hooks, js-xss-dom-sinks."
  - "Every code block and every message was run on 2026-12-31 in Chromium 159.0.8154.112 (headless). The code was compiled ahead of time with ngc and strictTemplates, the Angular packages were linked with the linker of the compiler, and esbuild made one file for the browser. No ng build. Two versions: Angular 21.2.25 with TypeScript 5.9.3, and Angular 22.3.4 with TypeScript 6.0.3. The order page and the test ran with and without zone.js 0.16."
  - "The table with broken versions: this.left() > 0 in the effect, no clear(), and both. In the second row, Chromium also sent change to the field when it was taken away, so 40 became 45 in the middle of typing. The page does not mention this."
  - "The star: parseTemplate of @angular/compiler gives the same inputs and the same let for both forms, and the page behaved the same with both. Also parsed: let x = total, 18 as x and user() as u with ngIf. A text that begins with else is a parser error (NG5002)."
  - "Messages: NG8116 (warning), NG0303, NG0201, NG8002, NG5002, and TS2339 for as, for let with an unknown name and for toUpperCase. With a missing import of BagSize there is no message at all, and with a selector that does not match there is the warning NG8113. NG8116 needs strictTemplates, NG0303 is printed only in development, and in production NG0201 has no text. They are the same in 21.2.25 and 22.3.4, only the links at the end differ."
  - "Forms: ngModel, reactive forms and Signal Forms (FormField from @angular/forms/signals), each left with Tab and with Enter, each with the input event, with nothing, and with control.setValue of NgControl. In Signal Forms, setValue ended with TypeError: this.form?.control?.setValue is not a function, in both versions. With updateOn: 'blur' in a reactive form, Enter sends the old value also without any directive, so the page does not go into it."
  - "Hide or remove: hidden, display none, @if and OpenUntil around a component with a text field and a timer. The class rule display: flex beats hidden."
  - "Read and not run: that ngIf, ngFor, ngSwitch, ngSwitchCase and ngSwitchDefault are deprecated since 20.0 (type files of @angular/common 21.2.25 and 22.3.4), that effect is stable since 20.0, that host is always preferred over HostBinding and HostListener and that both decorators exist only for backwards compatibility (type files of @angular/core), and that a component is a directive (interface Component extends Directive)."
  - "Also run: a child that reads a signal in its constructor or in onDestroy does not make the effect run again. A static attribute and a binding for an input of a host directive that is not listed. An input that is read in the constructor of BagSize: the compiler refuses it with NG8118."
  - "Run after two readers had seen the page: the arrows with min 1, min 15 and no min; detach and insert; outputs of a host directive; the end of the effect with its page; a setter with view.context; ngIf, ngFor and ngSwitchCase in 22; a FormValueControl; a guard that throws, which nobody calls; and the test for BagSize that the page describes."
  - "Quiz: the first version and the three answers were run. Only the first answer keeps the typed name. With ngModel on a signal, the name comes back, so the scenario says that no signal holds it. Without clear() there were two and then three forms. OnPush changed nothing."
  - "angular.dev cannot be opened from the work machine, so its pages were seen as search excerpts only. Firefox and Safari were not run, and nothing was rendered on a server."
search_intent: "An Angular candidate wants to write an attribute directive and a structural directive live, say what the star becomes, and know when @if, hiding with CSS or HostListener is the better answer."
reader_promise: "You can write both kinds of directive from memory, explain every line, and find the usual mistakes by the message that Angular prints."
unique_angle: "One order page uses both directives. Three broken versions show what the user sees, and every message comes from a run with Angular 21.2.25 in Chromium 159."
what_this_adds_beyond_basics: "What a short tutorial leaves out: why the effect must read a yes or no and not a number, how a form learns of a value that a directive sets, what each forgotten import, star or letter looks like in the console, and why change is better than blur."
competitor_query: "angular custom directive attribute structural example interview question"
competitor_review_file: "content-reviews/trivia/angular/angular-custom-directive.json"
competitor_takeaways:
  - "The Angular guides explain structural directives with inject, TemplateRef and ViewContainerRef, the short form with its grammar, and the guards for the type check."
  - "GreatFrontEnd has a question that builds an appUnless directive, and says why it needs a flag for the view."
  - "GeeksforGeeks explains what a custom directive is good for and builds a highlight directive step by step."
competitor_gaps:
  - "The excerpts of the Angular guides do not show what the user sees when the block is built again on each change."
  - "The excerpts of GreatFrontEnd use an input setter with a flag, and do not mention forms."
  - "The GeeksforGeeks page has no structural directive, no event and no form."
sources:
  - "https://angular.dev/guide/directives/structural-directives"
  - "https://angular.dev/guide/directives/attribute-directives"
  - "https://angular.dev/guide/directives/directive-composition-api"
  - "https://angular.dev/guide/components/host-elements"
  - "https://angular.dev/api/core/HostListener"
  - "https://angular.dev/api/core/effect"
  - "https://angular.dev/api/common/NgIf"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

This is often a live task: write a directive that shows a block only under one condition, or one that corrects a field. The usual next questions are about the `*`, about `HostListener`, and about the difference to `@if` and to hiding with CSS.

# Short Answer

An Angular custom directive is a class of your own. Angular puts it on an element in a template. (A component is a directive too, with a template of its own.)

- An **attribute directive** works on the element that it stands on. It sets classes, styles or properties, or it listens to events. Most of this goes into `host`.
- A **structural directive** gets a `TemplateRef` (what to show) and a `ViewContainerRef` (where to show it). It decides whether, and how often, the template becomes part of the page.

The `*` in `*appOpenUntil` is a short form. Angular puts an `<ng-template>` around the element, and the directive stands on that `<ng-template>`.

# Example

## Example: a shop for firewood

A shop sells firewood in bags of 15 kg. Its page has two rules:

1. Until 18:00, the form is there and says how many minutes are left. After that, another text takes its place.
2. When you type 40 kg and leave the field, it becomes 45, because the shop sells only whole bags.

Each rule becomes a directive. The page uses both:

```typescript
// order-page.ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BagSize } from './bag-size';
import { OpenUntil } from './open-until';

@Component({
  selector: 'app-order-page',
  imports: [FormsModule, OpenUntil, BagSize],
  template: `
    <form *appOpenUntil="18; let left; else closed">
      <p>Order in the next {{ left() }} minutes.</p>
      <label>
        Firewood in kg
        <input type="number" name="kg" appBagSize="15" [(ngModel)]="kg" />
      </label>
      <p>Your order: {{ kg() }} kg</p>
      <button>Order</button>
    </form>

    <ng-template #closed>
      <p>You can order again tomorrow.</p>
    </ng-template>
  `,
})
export class OrderPage {
  protected readonly kg = signal(15);
}
```

We ran it in Chromium 159, with Angular 21.2.25 and with 22.3.4. `effect` is stable since Angular 20.

## Structural directive: show a block until 18:00

The directive gets the time from a small service:

```typescript
// clock.ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Clock {
  readonly minutes = signal(0); // since midnight; set at once and every minute (not shown)
}

// open-until.ts
import {
  computed, Directive, effect, inject, input, Signal, TemplateRef, ViewContainerRef,
} from '@angular/core';
import { Clock } from './clock';

interface OpenContext {
  $implicit: Signal<number>; // minutes left
}

@Directive({ selector: '[appOpenUntil]' })
export class OpenUntil {
  readonly appOpenUntil = input.required<number>(); // hour of the day
  readonly appOpenUntilElse = input<TemplateRef<unknown>>();

  private readonly clock = inject(Clock);
  private readonly left = computed(() => this.appOpenUntil() * 60 - this.clock.minutes());
  private readonly open = computed(() => this.left() > 0);

  constructor() {
    const template: TemplateRef<OpenContext> = inject(TemplateRef);
    const container = inject(ViewContainerRef);

    effect(() => {
      const wanted = this.open() ? template : this.appOpenUntilElse();
      container.clear();
      if (wanted) container.createEmbeddedView(wanted, { $implicit: this.left });
    });
  }

  static ngTemplateContextGuard(directive: OpenUntil, context: unknown): context is OpenContext {
    return true;
  }
}
```

- **Two things come from Angular.** `template` is the form, not built yet. `container` is the place in the page.
- **The effect builds the block.** `clear()` takes away what stands in this place. `createEmbeddedView` builds the form or the other text.
- **The effect reads a yes or no, and not the minutes.** An effect runs again when a signal that it has read has changed. `left` changes every minute, `open` only at 18:00 and at midnight, when the minutes start at 0.
- **The template gets the signal itself.** The second argument of `createEmbeddedView` is the context: the values that the directive gives to the template. `let left` takes the one with the name `$implicit`. The template calls `left()`, so Angular updates the number without the effect.
- **The guard is only for the type check.** Angular never calls `ngTemplateContextGuard`. Its return type tells the compiler what `left` is. Without it, `left` is `any`, and a mistake such as `left().toUpperCase()` gets through.
- **You clean up nothing here.** When the page around the directive goes away, Angular ends the effect and destroys the block. Only your own timers and listeners need `inject(DestroyRef).onDestroy(...)`.

We opened the page at 17:30, typed 40 and moved the clock. Then we tried two small changes in the effect, alone and together:

*What the user saw.*

| Effect | One minute later | At 18:00 |
|---|---|---|
| No change | The same form with 29 minutes, the cursor is still in the field | Only the other text |
| `this.left() > 0` in place of `this.open()` | A new form. The cursor is gone, and the next digit is lost. Typed text survives only in a signal such as `kg` | Only the other text |
| Without `clear()` | The same form | The old form, and the other text below it |
| Both changes | Two forms | All the old forms, and the other text |

## What the star (*) becomes

These two pieces do the same:

```html
<form *appOpenUntil="18; let left; else closed">...</form>

<ng-template [appOpenUntil]="18" let-left [appOpenUntilElse]="closed">
  <form>...</form>
</ng-template>
```

*How Angular reads the text after the `*`.*

| Short form | Long form | What the directive needs |
|---|---|---|
| `18` | `[appOpenUntil]="18"` | An input with the name from the selector |
| `else closed` | `[appOpenUntilElse]="closed"` | An input with this name plus `Else` |
| `let left` | `let-left` | `$implicit` in the context |
| `let x = total` | `let-x="total"` | `total` in the context |
| `*ngIf="user() as u"` | `[ngIf]="user()" let-u="ngIf"` | `ngIf` in the context, with the value |

The text cannot begin with `else`. If your directive has no value, use the long form: `<ng-template appIfOnline [appIfOnlineElse]="offline">`.

## Attribute directive: only whole bags

```typescript
// bag-size.ts
import { Directive, ElementRef, inject, input, numberAttribute } from '@angular/core';

@Directive({
  selector: 'input[type=number][appBagSize]',
  host: {
    '[step]': 'appBagSize()', // one press of an arrow key is one bag
    '(change)': 'fillUp()', // when you leave the field, press Enter or use the arrows
  },
})
export class BagSize {
  readonly appBagSize = input.required({ transform: numberAttribute }); // the text '15' becomes 15
  private readonly field: HTMLInputElement = inject(ElementRef).nativeElement;

  protected fillUp() {
    const typed = this.field.valueAsNumber;
    if (Number.isNaN(typed)) return; // empty, or not a number
    const size = this.appBagSize();
    const whole = String(Math.ceil(typed / size) * size);
    if (whole === this.field.value) return; // nothing to change
    this.field.value = whole;
    this.field.dispatchEvent(new Event('input', { bubbles: true })); // tell the form
  }
}
```

- **Everything for the element stands in one place.** `host` takes classes too: `'[class.full]': 'isFull()'`.
- **The event is change, not blur.** With `blur`, Enter sent the form with 40, because `blur` comes only when you leave the field.
- **The arrows count from the minimum.** With `min="1"`, the arrow down got stuck at 30. Leave `min` out, or set it to 15.

**Tell the form about a new value.** The value stands in two places: in the field, and in the form or a signal behind it. When code sets `field.value`, the browser sends no event, so the second place stays old. Without the last line of `fillUp`, the field showed 45, and the page still said `Your order: 40 kg`.

Many examples use `inject(NgControl).control?.setValue(45)`. That works with `ngModel` and reactive forms, but it failed in the newer Signal Forms: the control has no `setValue` there. The `input` event worked in all three.

Three limits:

- The directive sees only what people type, so the server has to check the amount, and the time too.
- With Enter, 45 goes out before anybody has seen it. A real shop asks once more.
- If the field shows one thing and the form should store another, write a [ControlValueAccessor](/angular/trivia/angular-controlvalueaccessor-vs-custom-two-way-binding), or a `FormValueControl` for Signal Forms.

# Deeper Explanation

## Hide or remove?

*A component with a text field and a timer, in a block that goes away and comes back.*

| Way | The block in the DOM | The component inside | Good for |
|---|---|---|---|
| `[hidden]`, or `display: none` | Stays | Lives on. The typed text stays, the timer runs on | A block that comes back often or must keep its state |
| `@if`, or a directive that calls `clear()` | Gone | Is destroyed. `ngOnDestroy` runs, and there you stop the timer. Later a new one starts, with an empty field | A block that is rarely needed, or whose timer must stop |

`[hidden]` is weak: with the class rule `display: flex`, the element stayed visible. A directive can also do what `@if` cannot: `detach()` takes a block out and keeps it alive, `insert()` brings it back. More on [what happens when `*ngIf` removes a component](/angular/trivia/angular-ngif-dom-lifecycle).

## Your own directive or @if?

If the component already knows the answer, write `@if (left() > 0)` and `@else`. That is shorter, and it builds a new block only when the answer changes.

Your own directive is worth it when many templates need the same rule, and the rule needs something from outside. Examples are the clock and the rights of the user. (The server must still refuse the data.) You cannot write your own `@` blocks.

`*ngIf`, `*ngFor` and `*ngSwitchCase` are deprecated since Angular 20, but still work in 22. The `*` is not deprecated.

## Test it with a small page

A directive needs a template, so the test brings a small component of its own:

```typescript
// open-until.spec.ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Clock } from './clock';
import { OpenUntil } from './open-until';

@Component({
  imports: [OpenUntil],
  template: `
    <p *appOpenUntil="18; let left; else closed">{{ left() }} min</p>
    <ng-template #closed>closed</ng-template>
  `,
})
class TestPage {}

it('keeps the same block until the shop closes', async () => {
  const clock = TestBed.inject(Clock);
  clock.minutes.set(17 * 60 + 58);
  const fixture = TestBed.createComponent(TestPage);
  fixture.autoDetectChanges(); // needed only in apps with zone.js
  await fixture.whenStable();
  const page: HTMLElement = fixture.nativeElement;
  const block = page.querySelector('p');
  expect(page.textContent.trim()).toBe('2 min');

  clock.minutes.set(17 * 60 + 59);
  await fixture.whenStable();
  expect(page.textContent.trim()).toBe('1 min');
  expect(page.querySelector('p')).toBe(block); // not a new one

  clock.minutes.set(18 * 60);
  await fixture.whenStable();
  expect(page.textContent.trim()).toBe('closed');
});
```

The line with `toBe(block)` fails when the directive builds a new block every minute. A test of the text alone would pass.

For `BagSize`: set the field to 40, send a `change` event, and expect 45 in the signal.

# Common Pitfall

*What Angular 21 and 22 say in development, with `strictTemplates`. Only the last mistake stops the build.*

| Mistake | What you see |
|---|---|
| `OpenUntil` is missing in `imports` | A warning in the build (NG8116). The block never appears, and the console says NG0303: `Can't bind to 'appOpenUntil'` |
| `BagSize` is missing in `imports` | Nothing at all. `appBagSize="15"` is then a normal HTML attribute, and 40 stays 40 |
| A wrong word: `otherwise closed` | NG0303 for `appOpenUntilOtherwise` in the console. At 18:00, the page is empty |
| No `*`, in a block without `let`: `<form [appOpenUntil]="18">` | The page stays empty. NG0201 in the console: `No provider for TemplateRef found`. The selector `ng-template[appOpenUntil]` makes it a build error |
| No `type="number"`, so the selector does not match | A warning in the build (NG8113): `BagSize is not used within the template`. 40 stays 40 |
| Two `*` on one element | NG5002: `Can't have multiple template bindings on one element`. Put one of them on an `<ng-container>` around it, or use `@if` |

**Writing text from users as HTML.** With `nativeElement.innerHTML = note`, code in a note ran. Bind `[textContent]` in `host`. More on [dangerous DOM calls](/javascript/trivia/js-xss-dom-sinks).

# Follow-Up

**"Why host, and not HostListener?"** The decorators `@HostListener` and `@HostBinding` still work, but they exist only for backwards compatibility. The Angular documentation says to always prefer `host`.

**"And without signals?"** Then the input is a setter with `@Input()`, and a field remembers the view. A new value goes into `view.context.$implicit`, so the block stays. The page on [directives](/angular/trivia/angular-directives) has a short version.

**"How often can a template be shown?"** As often as you call `createEmbeddedView`. With a loop in the effect, `*appTimes="3; let i"` made three items.

**"Can a component bring its own directives?"** Yes: `hostDirectives: [{ directive: Tracked, inputs: ['appTracked'] }]` in `@Component`. The template that uses the component does not import them. It sees only the inputs and outputs that you list.

More basics: [structural and attribute directives](/angular/trivia/angular-structural-vs-attribute-directives) and [lifecycle hooks](/angular/trivia/angular-lifecycle-hooks).

# Takeaway

An attribute directive works on its element, with `host` where it can. If it changes the value of a field, it tells the form. A structural directive builds a template into a container. Let its effect read only what decides about the block.

# Incident Card

**The Empty Name Field.** A sailing club sells places for a trip. The form stands under *appWhileFree="free()", and free is the number of free places. The name stands only in the field, no signal holds it. Visitors complain: each time somebody else buys a place, the name that they are typing is gone. The directive has the input appWhileFree. Its effect calls container.clear(). Then it builds the form if appWhileFree() is above 0. Which change repairs it?

- The effect depends on the number. Put appWhileFree() > 0 into a computed, and let the effect read only that. (correct)
- The effect takes the old form away. Remove the line with container.clear(), so that the form and the typed name stay on the page.
- Angular checks the page too often. With OnPush, it leaves the form alone when only the number of free places changes.

Not quite. Without clear(), the old form stays, but each sold place adds one more form below it. OnPush changes nothing here: the directive still gets a new number, so its effect still runs. The effect has to depend on yes or no, not on the number. Reread Structural directive: show a block until 18:00.
