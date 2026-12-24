---
title: "How Do You Stop a Form From Submitting?"
slug: "js-prevent-form-submission"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who know preventDefault() and are asked for a second way, or for what each way misses"
intent: "Name two ways to stop a form, say at which step each one works and which starts get past it, and write a submit listener that checks with the server before it sends."
target_words: 1000
primary_keyword: "prevent form submission"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-24 into cdn/questions/javascript/trivia.json as a free trivia page. tech stays javascript because the question is about events, although half of the answer is HTML."
  - "Every row of both tables, return false in the attribute, in the property and in addEventListener(), the click listener against the submit listener, the await order, double submits and method=\"dialog\" were run in Chromium 143 with real clicks and key presses against a small local server on 2026-12-24."
  - "The example was run with the code read from the shipped entry: success, a full workshop, an invalid email, a 409, a 500, an HTML answer, a failed connection, a double click, and Enter and requestSubmit() while a request runs."
  - "The framework lines were run with react-dom 19.3.1, @angular/forms 21.2.25 and Vue 3.5.26."
  - "Firefox and Safari were not tried. Where the page speaks of the browser in general, the HTML standard says the same."
  - "The jQuery line was not run. Check it against https://api.jquery.com/on/ before the next update."
  - "Internal links point to free pages only: html-form-default-method, http-status-codes, js-event-delegation, react-controlled-vs-uncontrolled, angular-template-driven-vs-reactive-forms-which-scales, vue-v-bind-v-on-fundamental-template-syntax, html-forms-validation-required and react-article-translations-editor."
search_intent: "A frontend candidate wants a short answer with two different ways to stop a form from submitting, and wants to know what each way still lets through."
reader_promise: "You can name two ways to stop a form, say what each one stops and what still gets through, and write a submit listener that checks with the server before it sends."
unique_angle: "Every way is tied to the step it works at (click, validation or submit event), so the reader can work out what gets through, and every row was tried in Chromium with real clicks and key presses."
what_this_adds_beyond_basics: "What gets past each way: Enter in a form with one text field and only a type=\"button\", a second submit button that a click listener misses, form.submit(), a preventDefault() that comes after an await, and a button disabled in its own click handler, which stops the first submission too."
competitor_query: "prevent form submission"
competitor_review_file: "content-reviews/trivia/javascript/js-prevent-form-submission.json"
competitor_takeaways:
  - "MDN states exactly what fires the submit event, what submit() and requestSubmit() skip or run, and which errors requestSubmit() throws, with links to the standard."
  - "GreatFrontEnd covers preventDefault() for forms, links and the context menu, explains cancelable, defaultPrevented and passive listeners, and ends with two short exercises."
  - "TutorialsPoint asks the same question and answers it with three complete pages that a reader can paste into a file and run."
competitor_gaps:
  - "MDN never puts the ways to stop a form side by side, and the pages read have nothing on type=\"button\", return false, double submits or method=\"dialog\"."
  - "GreatFrontEnd stops at preventDefault(): nothing on Enter, a second submit button, validation, submit() against requestSubmit(), or a check that waits for the server."
  - "TutorialsPoint shows three spellings of the same way, and does not say what gets past them or why return false does nothing in addEventListener()."
sources:
  - "https://html.spec.whatwg.org/multipage/form-control-infrastructure.html"
  - "https://html.spec.whatwg.org/multipage/form-elements.html"
  - "https://html.spec.whatwg.org/multipage/forms.html"
  - "https://html.spec.whatwg.org/multipage/webappapis.html"
  - "https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event"
  - "https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit"
  - "https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/requestSubmit"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/form"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/disabled"
  - "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation"
  - "https://developer.mozilla.org/en-US/docs/Web/API/HTMLObjectElement/setCustomValidity"
  - "https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault"
  - "https://developer.mozilla.org/en-US/docs/Web/Events/Event_handlers"
  - "https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData"
last_fact_checked_at: "2026-12-24"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "How do you stop a form from submitting?" or "How do you prevent form submission in JavaScript?", sometimes with "Name two ways." The follow-ups ask what each way lets through.

# Short Answer

1. **Cancel it.** Add a `submit` listener to the form and call `event.preventDefault()`. The browser then does not send the form.
2. **Never start it.** A button with `type="button"` does not submit. And while a field is invalid, such as an empty `required` one, the browser stops by itself and shows a message at the field.

The first way catches clicks, Enter and scripts that call `form.requestSubmit()`. Only `form.submit()` gets past it, because it fires no `submit` event.

# Deeper Explanation

## What starts a submission

Before the request goes out, there are up to three steps: a `click` on the submit button, the browser's validation, and the `submit` event. Some starts skip steps.

*Five ways a submission starts, and what happens before the request.*

| Start | Steps before the request |
|---|---|
| Click on a submit button | `click`, validation, `submit` event |
| Enter in a text field, with a submit button in the form | `click` (the browser clicks the first submit button), validation, `submit` event |
| Enter in the only text field, without a submit button | Validation, `submit` event |
| A script calls `form.requestSubmit()` | Validation, `submit` event |
| A script calls `form.submit()` | None, the request goes out at once |

- **A `<button>` without a `type`** is a submit button.
- **Without a submit button,** Enter still sends a form that has only one text field. With two or more, it does nothing. Email, password and number fields count too.
- **If the first submit button is disabled,** Enter does nothing, even when an enabled one follows.
- **In a `<textarea>`,** Enter adds a line and never submits.

How the data is sent: [the default method of a form](/html/trivia/html-form-default-method).

## What each way stops, and what gets through

Each way works at one step: `type="button"` and a disabled button at the `click`, an invalid field at the validation, `preventDefault()` at the `submit` event. A start that skips this step gets through.

*Four ways, what they stop, and which starts get past them.*

| Way | What it stops | What still gets through |
|---|---|---|
| `event.preventDefault()` in the form's `submit` listener, or `return false` in `onsubmit` | Clicks, Enter and `requestSubmit()` | `form.submit()` |
| `type="button"` | Clicks on this button | Enter in a form with one text field, a click on another submit button, `requestSubmit()` and `form.submit()` |
| An invalid field: `required`, `type="email"` or `setCustomValidity()` | Clicks, Enter and `requestSubmit()` | `form.submit()`. With `novalidate` on the form, every start |
| A disabled submit button | Clicks on it, and Enter if it is the first submit button | A click on another submit button, `requestSubmit()` and `form.submit()` |

- **`form.submit()` skips the event and the validation.** `form.requestSubmit()` runs both.
- **`setCustomValidity('Taken')` blocks the form until you clear it** with an empty string, for example on `input`.
- **A disabled button does not say what is missing,** and the Tab key skips it. Leave it enabled, so a click shows the message at the field.

A form with `method="dialog"` closes the `<dialog>` it is in and sends nothing.

None of this replaces the check on the server, because a request can reach it without your page.

## Where return false works

- **In the HTML attribute, yes:** `onsubmit="return check()"`. Without the word `return`, the form is sent.
- **As a property, yes:** `form.onsubmit = () => false`. An `async` function returns a promise, so the form is sent.
- **In `addEventListener`, no.** The browser ignores what a listener returns.
- **In jQuery's `.on('submit', ...)`, yes.** jQuery then calls `preventDefault()` and `stopPropagation()`.

# Example

## Example: check with the server, then send

The listener stops the browser, asks the server for a free seat, and then sends the form itself.

```html
<form id="signup" action="/api/signups" method="post">
  <label>Email <input name="email" type="email" required></label>
  <label>Workshop
    <select name="workshop">
      <option value="clay">Clay</option>
      <option value="wood">Wood</option>
    </select>
  </label>
  <button>Sign up</button> <!-- no type, so it submits -->
  <p role="status"></p>
</form>
```

```javascript
const form = document.querySelector('#signup');
const message = form.querySelector('[role="status"]');
let sending = false;

form.addEventListener('submit', async (event) => {
  event.preventDefault(); // first, before any await
  if (sending) return; // a second click, Enter or requestSubmit()
  sending = true;
  message.textContent = 'Signing you up...';
  try {
    message.textContent = await signUp(new FormData(form));
  } catch {
    message.textContent = 'That did not work. Please try again.';
  } finally {
    sending = false;
  }
});

async function signUp(data) {
  const check = await fetch(`/api/workshops/${data.get('workshop')}`);
  if (!check.ok) throw new Error(`Check failed: ${check.status}`);
  const { freeSeats } = await check.json();
  if (freeSeats === 0) return 'This workshop is full. Please pick another one.';

  const response = await fetch('/api/signups', { method: 'POST', body: data });
  if (response.status === 409) return 'The last seat has just been taken.'; // since our check
  if (!response.ok) throw new Error(`Sign-up failed: ${response.status}`);
  return 'You are signed up.';
}
```

- **`preventDefault()` comes before the first `await`.** Later is too late: while the code waits for the answer, the browser sends the form and leaves the page.
- **The fields are already checked.** The listener does not run while the email is empty or not an address.
- **`fetch` does not fail on a 409 or a 500,** so the code reads [the status](/javascript/trivia/http-status-codes).

## Listen on the form, not on the button

A `click` listener on the submit button seems to work, because Enter fires a `click` there too. It misses:

- `requestSubmit()`, which clicks nothing.
- A second submit button, such as "Join the waiting list".
- Enter in a form with one text field, if your button has `type="button"`.
- The validation, which runs after the `click`. If the listener calls `preventDefault()`, the fields are never checked.

A `submit` listener on the form catches the first three, and it runs after the validation. `event.submitter` is the button that was used, or `null`.

## Double submits

While the first request runs, a second click sends a second one. A normal form does the same until the next page arrives.

- **A flag,** like `sending` in the example, stops clicks, Enter and `requestSubmit()`. Reset it in `finally`, or an error blocks the next try.
- **Disabling the button** shows that a request is running. Do it in the `submit` listener. In the button's `click` handler it stops the first submission too, because the browser submits only after that handler.
- **A key for each sign-up,** checked by the server, also covers a second try after a lost connection. See [which requests may be sent again](/javascript/trivia/http-status-codes).

## In React, Angular and Vue

- **React:** call `event.preventDefault()` in `onSubmit`. `return false` does nothing there. Since React 19, a form also takes a function: `<form action={save}>`. React then stops the browser, passes the `FormData` to `save`, and resets [uncontrolled fields](/react/trivia/react-controlled-vs-uncontrolled) when it is done.
- **Angular:** in a [template-driven or reactive form](/angular/trivia/angular-template-driven-vs-reactive-forms-which-scales), `(ngSubmit)` already stops the browser. The browser's validation is off there, so check `form.invalid` yourself.
- **Vue:** `@submit.prevent="save"` calls `preventDefault()` for you, after the browser's validation. See [v-on and its modifiers](/vue/trivia/vue-v-bind-v-on-fundamental-template-syntax).

Practice with [a sign-up form with required fields](/html/coding/html-forms-validation-required) and [an editor that checks before it saves](/react/coding/react-article-translations-editor).

# Common Pitfall

- A "Show password" button without a `type`. It is a submit button, so a click sends the form.
- Code that can fail above `preventDefault()`. If it throws, the form is sent.
- A button with the name `submit`. It hides the method, and `form.submit()` throws a `TypeError`.

# Follow-Up

**"The server says yes. How do you let the browser send the form now?"** Call `form.submit()`. It fires no `submit` event, so your listener does not run again. The name and value of the clicked button are not sent. `requestSubmit()` would start your listener again.

**"A click does nothing, and no message appears. Where do you look?"** In the console. A `required` field hidden with CSS blocks the form, and the browser cannot show its message there. Chromium logs that the field is not focusable. An error below `preventDefault()` shows nothing on the page either. If the console is empty, check for a disabled button.

**"Does `stopPropagation()` stop the form?"** No. It only keeps the event from elements further up. `preventDefault()` stops the form, and the event still goes up. See [bubbling and event delegation](/javascript/trivia/js-event-delegation).

# Takeaway

Cancel the `submit` event on the form, give every button that should not send `type="button"`, and know which starts each way misses.

# Incident Card

**The Sign-Up That Reloads the Page.** A sign-up form has one email field and a button with type="button". A click on the button sends the email with fetch, and the page stays. For some users the page reloads instead, and their sign-up is missing. The server log shows GET /workshops?email=... for them, and no POST. What went wrong?

- They pressed Enter. With one text field, the browser submits the form without any button. The code belongs in a submit listener that calls preventDefault(). (correct)
- The click handler does not call preventDefault(), so on a slow connection the browser submits the form before fetch is done. It has to come first in the handler.
- They clicked before the script had loaded, so the browser submitted the form by itself. The button has to stay disabled until the listener is attached.

Not quite. A button with type="button" never submits the form, whether the script has loaded or not, so no click can cause this GET. Enter can: a form with one text field and no submit button is sent when the user presses Enter. Reread What starts a submission.
