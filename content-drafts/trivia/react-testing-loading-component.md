---
title: "How Do You Test a React Component That Loads Data?"
slug: "react-testing-loading-component"
family: "trivia"
tech: "react"
audience: "Frontend candidates who are asked to test a React component, and engineers who write such tests at work"
intent: "Say in 45 seconds how to test a component that loads data, write its four tests in a good order, and explain the queries, the act warning, fake timers and what to replace."
target_words: 1700
primary_keyword: "test a react component with an api call"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-29 into cdn/questions/react/trivia.json as a free trivia page."
  - "Every code block was run on 2026-12-29, read from the shipped entry, with React 19.3.1, Vitest 5.1.2, jsdom 31.3.0, React Testing Library 16.3.3, user-event 14.6.15, jest-dom 8.0.0 and Node 22.24.0. The four tests also pass in Jest 30.5.2 when vi.mock becomes jest.mock."
  - "The result on the page leaves out the file name and the milliseconds that Vitest prints on each line, and the lines about the start and the duration. The failing message leaves out the part of the source code below it."
  - "The table of broken components comes from one run for each change. Five more changes were tried and all were caught: a request that always asks for the north, no waiting text, a waiting text that stays, a missing street, and a select without onChange."
  - "The green tests for a late answer were run with the bug inside: no wait, act without await, waitFor and findByText all stay green. A test with await act(async) turns red, and so does one with await act without async, which also prints the act warning. With a fake that waits another 20 ms, it stays green too, so the page names this limit. The exercise at the end of the page was run too, with all three options, with the bug and without it."
  - "Added after two readers and run on 2026-12-29: null as the answer, a failure that comes late, a new choice after a failure, a debounce that starts a request, and Vitest without globals but with cleanup and the act flag. After a third reader: a parent that passes a new onSearch in each render. Without useEffectEvent, the field then searched every 300 ms. With it, there is one call. An error boundary around the component keeps the rest of the page when the answer is null. The type of Response in the jsdom environment of Jest 30.5.2 is undefined. Vite 7.3.6 turns JSX into React.createElement, so the plugin for React is needed there."
  - "The kinds of fakes were run against broken copies of api.js: a missing check of response.ok, a wrong address and a wrong parameter. Only MSW 3.0.13 noticed the wrong address and the wrong parameter."
  - "Fake timers in Vitest 5.1.2: user.type hangs with and without advanceTimers, and findBy hangs too, even when the element is already there. The cause is a pause inside React Testing Library that it only skips when a global jest exists. user.type works with a global jest that has advanceTimersByTime, or with vi.useFakeTimers({ shouldAdvanceTime: true }). The page names the last way and uses fireEvent, because the exact check at 299 ms needs a clock that stands still. In Jest 30.5.2 both work."
  - "A test without expect reached 100 percent of statements, branches, functions and lines of the component without the tooLate check, measured with @vitest/coverage-v8 5.1.2."
  - "Not run: the tests in a real browser. The page says only that jsdom does not show the layout."
  - "testing-library.com, react.dev, web.dev and vitest.dev could not be opened from the session. What the page says was run here, and compared with the parts of these pages that a web search shows. The pages of the competitors were compared in the same way."
  - "Internal links point to free pages only: js-async-race-conditions, js-create-deferred-promise, debounce-vs-throttle-search-input, js-unit-vs-integration-testing, js-mocked-api-vs-contract-test-vs-e2e, js-mock-vs-stub-vs-spy, js-create-spy-function, react-error-boundaries-what-they-solve, js-testing-edge-cases-strategy and react-fetch-list-states."
search_intent: "A frontend candidate wants to know how to test a React component that sends a request, with a complete example, and how to answer the usual questions about React Testing Library."
reader_promise: "You can say in 45 seconds how you test a component that loads data, write its four tests in a good order, and explain getBy, queryBy and findBy, the act warning, fake timers and what to replace."
unique_angle: "Four tests for one component, and a table that shows which test turns red when you break the component on purpose. Traps such as a test that stays green with the bug inside were run, not only described."
what_this_adds_beyond_basics: "What most tutorials leave out: a test for an answer that comes too late, a table that shows which test notices which mistake, tests that stay green with a bug inside, and what each kind of fake cannot show."
competitor_query: "test a react component with an api call"
competitor_review_file: "content-reviews/trivia/react/react-testing-loading-component.json"
competitor_takeaways:
  - "The example of the Testing Library docs is complete: a component, a fake network with MSW, a test for the data and one for a server error."
  - "The list of GreatFrontEnd has 30 short answers on testing for beginners and says to replace the network, not the own functions."
  - "The page of web.dev explains how a fake fetch leaks into other tests, and warns about tests that only check that a component renders."
competitor_gaps:
  - "As far as the search shows it, the example of the Testing Library docs has no test for the waiting state or for an answer that comes too late."
  - "As far as the search shows it, the list of GreatFrontEnd explains the queries in words, without a component and its tests."
  - "As far as the search shows it, the page of web.dev has no test for a request that fails."
sources:
  - "https://testing-library.com/docs/react-testing-library/example-intro"
  - "https://testing-library.com/docs/react-testing-library/cheatsheet"
  - "https://testing-library.com/docs/react-testing-library/setup"
  - "https://testing-library.com/docs/queries/about"
  - "https://testing-library.com/docs/using-fake-timers"
  - "https://testing-library.com/docs/user-event/options"
  - "https://react.dev/reference/react/act"
  - "https://react.dev/link/wrap-tests-with-act"
  - "https://vitest.dev/guide/mocking"
  - "https://vitest.dev/api/vi"
  - "https://web.dev/learn/testing/get-started/component-testing"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question is "How do you test a React component that loads data?", or "Write unit tests for this component". Interviewers want to see what you check first, what you replace, and how you wait for the answer.

# Short Answer

You can say this in about 45 seconds:

- **What I do:** I render the component, act like a user, and check what a user can see.
- **What I replace:** only the function that sends the request. The component itself stays real.
- **What I test:** waiting, data, failure, and one thing that the user does.
- **How I find elements:** by role, label or text, not by class names.
- **How I wait:** with `findBy`, not with a fixed pause. The test decides when the request ends, so I can also check a late answer.
- **What is missing:** these tests do not show that the real server answers like my fake.

# Example

## Example: test a React component with an API call

This component shows which pharmacy is open tonight. The user can choose another district.

```jsx
// NightPharmacy.jsx
import { useEffect, useState } from 'react';
import { loadPharmacy } from './api.js';

export function NightPharmacy() {
  const [district, setDistrict] = useState('north');
  const [result, setResult] = useState({ status: 'waiting' });
  const { status, pharmacy } = result;

  useEffect(() => {
    let tooLate = false;

    async function load() {
      let next;
      try {
        next = { status: 'found', pharmacy: await loadPharmacy(district) };
      } catch {
        next = { status: 'failed' };
      }
      if (!tooLate) setResult(next);
    }

    load();
    // Runs before the next request and when the component is removed
    return () => {
      tooLate = true;
    };
  }, [district]);

  function chooseDistrict(event) {
    setDistrict(event.target.value);
    setResult({ status: 'waiting' });
  }

  return (
    <section>
      <label>
        District
        <select value={district} onChange={chooseDistrict}>
          <option value="north">North</option>
          <option value="south">South</option>
        </select>
      </label>
      <p role="status">
        {status === 'waiting' && 'Looking for the open pharmacy…'}
        {status === 'found' && `${pharmacy.name}, ${pharmacy.street}`}
      </p>
      {status === 'failed' && (
        <p role="alert">We could not find the open pharmacy.</p>
      )}
    </section>
  );
}
```

```js
// api.js
export async function loadPharmacy(district) {
  const response = await fetch(`/api/open-tonight?district=${district}`);
  if (!response.ok) throw new Error(`Status ${response.status}`);
  return response.json();
}
```

A user can choose South while the answer for North is still on its way. If the old answer arrives last, `tooLate` makes the component ignore it. This is a [race condition](/javascript/trivia/js-async-race-conditions).

## The four tests

Vitest runs the tests. jsdom is a page in memory, without a browser. React Testing Library renders the component and finds elements. `user-event` acts like a user, and `jest-dom` adds checks such as `toBeVisible`.

```js
// vitest.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Before Vite 8, add plugins: [react()] from @vitejs/plugin-react
  test: {
    environment: 'jsdom',
    globals: true, // test, expect, vi and beforeEach without an import
    setupFiles: './setup.js',
  },
});

// setup.js has one line:
// import '@testing-library/jest-dom/vitest';
```

```jsx
// NightPharmacy.test.jsx
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadPharmacy } from './api.js';
import { NightPharmacy } from './NightPharmacy.jsx';

vi.mock('./api.js'); // runs before the imports: loadPharmacy is a fake

const bridge = { name: 'Bridge Pharmacy', street: '4 Mill Street' };
const station = { name: 'Station Pharmacy', street: '19 Park Road' };
let answers;

beforeEach(() => {
  // Each test decides when a district gets its answer
  answers = {
    north: Promise.withResolvers(),
    south: Promise.withResolvers(),
  };
  loadPharmacy.mockImplementation((district) => answers[district].promise);
});

test('1 says that it is looking, then shows the pharmacy', async () => {
  render(<NightPharmacy />);
  expect(screen.getByRole('status')).toHaveTextContent('Looking for');

  answers.north.resolve(bridge);

  expect(
    await screen.findByText('Bridge Pharmacy, 4 Mill Street'),
  ).toBeVisible();
  expect(screen.queryByText(/Looking for/)).not.toBeInTheDocument();
});

test('2 says so when the request fails', async () => {
  render(<NightPharmacy />);

  answers.north.reject(new Error('no connection'));

  expect(await screen.findByRole('alert')).toHaveTextContent('could not find');
  expect(screen.queryByText(/Looking for/)).not.toBeInTheDocument();
});

test('3 loads the district that the user chooses', async () => {
  const user = userEvent.setup(); // can click, choose and type
  render(<NightPharmacy />);
  answers.north.resolve(bridge);
  await screen.findByText(/Bridge Pharmacy/);

  await user.selectOptions(screen.getByLabelText('District'), 'South');
  expect(screen.getByRole('status')).toHaveTextContent('Looking for');

  answers.south.resolve(station);
  expect(await screen.findByText(/Station Pharmacy/)).toBeVisible();
});

test('4 ignores a late answer for the old district', async () => {
  const user = userEvent.setup();
  render(<NightPharmacy />);
  await user.selectOptions(screen.getByLabelText('District'), 'South');
  answers.south.resolve(station);
  await screen.findByText(/Station Pharmacy/);

  await act(async () => answers.north.resolve(bridge)); // too late

  expect(screen.getByRole('status')).toHaveTextContent('Station Pharmacy');
});
```

- **`vi.mock`** replaces the functions in `api.js` with fakes. In Jest with Babel, write `jest.mock`. The rest of the test file stays the same.
- **`Promise.withResolvers()`** (Node 22 or newer) gives you a promise and the functions that end it, so the test decides when the answer comes. A fixed pause makes every run slower and can still be too short. You can also [write it yourself](/javascript/coding/js-create-deferred-promise).
- **`act` in test 4:** nothing on the page should change, so there is no new text to wait for. `await act(async () => …)` delivers the answer and lets React finish. Without `await`, test 4 passed with the bug inside. `act` does not wait for a timer or a real request.

The result:

```text
 ✓ 1 says that it is looking, then shows the pharmacy
 ✓ 2 says so when the request fails
 ✓ 3 loads the district that the user chooses
 ✓ 4 ignores a late answer for the old district

 Test Files  1 passed (1)
      Tests  4 passed (4)
```

Versions: React 19.3.1, Vitest 5.1.2 with Vite 8.4.6, jsdom 31.3.0, React Testing Library 16.3.3, user-event 14.6.15, jest-dom 8.0.0 and Node 22.24.0. The four tests also pass in Jest 30.5.2.

## Break the component on purpose

A green test shows little until you have seen it fail:

*Each change was made alone, and all four tests were run.*

| Change in the component | Red tests |
|---|---|
| Remove `if (!tooLate)`, so that a late answer counts | Only test 4 |
| Remove `setResult({ status: 'waiting' })`, so that the old pharmacy stays on the page | Only test 3 |
| Write `[]` instead of `[district]` | Tests 3 and 4 |
| Remove `try` and `catch` | Only test 2. Vitest also reports an unhandled error |
| Close the `<label>` before the `<select>` | Tests 3 and 4 |

This is the message after the first change:

```text
 FAIL  NightPharmacy.test.jsx > 4 ignores a late answer for the old district
Error: expect(element).toHaveTextContent()

Expected element to have text content:
  Station Pharmacy
Received:
  Bridge Pharmacy, 4 Mill Street
```

The name of the test says what is broken for the user. The last lines say how: the page shows the pharmacy in the north, not the one in the south.

# Deeper Explanation

## getBy, queryBy or findBy?

*All three fail when several elements match. For lists, use getAllBy, queryAllBy or findAllBy.*

| Query | Nothing is there | Use it for |
|---|---|---|
| `getBy` | Throws an error at once and prints the page | Something that must be there now |
| `queryBy` | Returns `null` | Something that must **not** be there |
| `findBy` | Returns a promise. By default, it fails after about one second | Something that comes later. Always write `await` |

`findBy` looks at once and stops as soon as it finds the element.

**Look for elements like a user does.** Start with `getByRole('button', { name: 'Save' })` or `getByLabelText('District')`. Use `getByTestId` only when nothing else fits. When we closed the `<label>` before the `<select>`, the field had no name for a screen reader. `getByLabelText` failed, but a test with `getByTestId` stayed green.

**Use `user-event` before `fireEvent`.** `user.type` sends the events of a real key press. `fireEvent.change` sends one single event. It even calls `onChange` of a disabled field, which no user can do.

## The warning "not wrapped in act(...)"

```jsx
test('says that it is looking', () => {
  loadPharmacy.mockResolvedValue(bridge); // an answer that is ready at once
  render(<NightPharmacy />);
  expect(screen.getByText(/Looking for/)).toBeVisible();
});
// Passes, but prints:
// An update to NightPharmacy inside a test was not wrapped in act(...).
```

- **What it means:** React changed the page when the test was not waiting for it. Usually, the test ended or went on before the request was done.
- **The repair:** wait for what the user sees next, here `await screen.findByText(/Bridge Pharmacy/)`. To check only the waiting text, use a promise that you do not resolve.
- **When you need `act` yourself:** when nothing new appears that you could wait for, as in test 4, or when you move fake timers. `render`, `findBy` and `user-event` already take care of it.

In Vitest, set `globals: true`, as above. Without it, the page of one test is still there in the next one, and the warning does not appear. If you do not want globals, call `cleanup` in `afterEach` and set `globalThis.IS_REACT_ACT_ENVIRONMENT = true` in `setup.js`.

## Fake timers for a debounce

`StreetField` calls `onSearch` 300 ms after typing stops. This is a [debounce](/javascript/trivia/debounce-vs-throttle-search-input).

```jsx
// StreetField.jsx
import { useEffect, useEffectEvent, useState } from 'react';

export function StreetField({ onSearch }) {
  const [street, setStreet] = useState('');
  // A new onSearch must not start the timer again (React 19.2 or newer)
  const search = useEffectEvent(onSearch);

  useEffect(() => {
    if (!street) return;
    const timer = setTimeout(() => search(street), 300);
    return () => clearTimeout(timer);
  }, [street]);

  return (
    <label>
      Your street
      <input
        value={street}
        onChange={(event) => setStreet(event.target.value)}
      />
    </label>
  );
}
```

With fake timers, the test moves the clock itself:

```jsx
// StreetField.test.jsx
import { fireEvent, render, screen } from '@testing-library/react';
import { StreetField } from './StreetField.jsx';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('searches once, 300 ms after the last change', () => {
  const onSearch = vi.fn();
  render(<StreetField onSearch={onSearch} />);
  const field = screen.getByLabelText('Your street');

  fireEvent.change(field, { target: { value: 'Mi' } });
  vi.advanceTimersByTime(200);
  fireEvent.change(field, { target: { value: 'Mill' } });

  vi.advanceTimersByTime(299);
  expect(onSearch).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(onSearch.mock.calls).toEqual([['Mill']]); // one call: onSearch('Mill')
});
```

- **Why 299 and then 1:** without the check at 299, the test also passes when the field searches after 250 ms.
- **Why `fireEvent` here:** in Vitest 5.1.2, `user.type` and `findBy` hang with these fake timers until the test times out. `vi.useFakeTimers({ shouldAdvanceTime: true })` helps, but then the clock also moves by itself.
- **If the timer changes the page or starts a request,** write `await act(async () => vi.advanceTimersByTime(300))`.

## What should you replace?

*We put mistakes into api.js and ran the tests with each kind of fake.*

| Replace | Fits when | What it does not show |
|---|---|---|
| The function `loadPharmacy` | You test what the component does with the answer | Mistakes in `api.js`. All four tests stayed green without the check of `response.ok` |
| `fetch` | You also want to test your own code around the request | That the address is wrong. A simple fake answers every address in the same way |
| The network, with MSW, a library that answers instead of the server | You also want to check the address. Your fake must read `?district=` itself | Whether the real server answers like this |

`vi.stubGlobal` puts a fake in the place of `fetch`:

```jsx
// In a test file without vi.mock('./api.js')
afterEach(() => vi.unstubAllGlobals());

test('treats status 500 as a failure', async () => {
  // For the data: async () => Response.json(bridge)
  vi.stubGlobal('fetch', async () =>
    Response.json({ reason: 'busy' }, { status: 500 }),
  );
  render(<NightPharmacy />);
  expect(await screen.findByRole('alert')).toBeVisible();
});
```

Give the answer with status 500 a JSON body. Without one, `response.json()` throws, and the test passes even if you forgot to check `response.ok`. In Jest 30.5.2 with jsdom, you must add `fetch` and `Response` yourself.

For MSW, see the example in [unit and integration tests](/javascript/trivia/js-unit-vs-integration-testing). No fake notices when the real API changes. For that, you need [a contract test or an E2E test](/javascript/trivia/js-mocked-api-vs-contract-test-vs-e2e).

## What not to test

- **State and names inside the component.** We rewrote it with `useReducer`, and all four tests stayed green.
- **The library itself,** for example that `useState` keeps a value.
- **Snapshots of a whole page.** One new class name turned ours red, although the user sees no error.
- **A coverage number as the goal.** A test without a single `expect` reached 100 percent of our component, with the bug of the late answer inside.

# Common Pitfall

Each of these tests is green for the wrong reason:

- **Forgotten `await`.** `expect(screen.findByText('Moon Pharmacy')).toBeTruthy()` passes, although no such text is there. A promise always counts as true. If this file still runs one second later, Vitest reports an unhandled error.
- **Checked too early.** Directly after `render`, `expect(screen.queryByRole('alert')).not.toBeInTheDocument()` passes, although the request will fail. Wait for the end of the request first.
- **Two tests share state.** The first test tells the fake what to answer. The second one passes only because of that. Put what all tests need into `beforeEach`.
- **Only answers in the right order.** If every fake answers at once, no test sees a late answer. Hold one answer back, as in test 4.
- **Checking the call, not the page.** `expect(loadPharmacy).toHaveBeenCalledWith('south')` stayed green while the page showed the pharmacy in the north.

# Follow-Up

1. Say what you replace, and name the tests before you write them.
2. Write waiting and data in one test. It also proves that your setup works.
3. Write the failure, then the choice of the user.
4. Break the component once and show that a test turns red.

Leave out the late answer, because it is the hardest one to get right. But say aloud that you would test it.

**"When is it right to check a call?"** When the user sees no result in this component, as in `StreetField`. Read more on [mocks, stubs and spies](/javascript/trivia/js-mock-vs-stub-vs-spy), or [write a spy](/javascript/coding/js-create-spy-function).

**"What do these tests not see?"** Layout. In our run, `user-event` could click a button behind another element. Use a real browser for that.

**"Which tests would you add?"** Three examples:

- **An empty answer.** With `null`, `pharmacy.name` throws. Without an [error boundary](/react/trivia/react-error-boundaries-what-they-solve), the whole page goes blank. Decide first what the page should say.
- **A late failure.** If `catch` calls `setResult` without checking `tooLate`, all four tests stay green. But an old error then takes the place of the right pharmacy.
- **A new choice after a failure.** The error must disappear.

For practice, write these three, or test [this list with loading, error and empty states](/react/coding/react-fetch-list-states). More on [edge cases](/javascript/trivia/js-testing-edge-cases-strategy).

# Takeaway

Replace only what sends the request, wait for what the user sees, and break the component once to see the test fail.

# Incident Card

**The Snow Report That Stays Green.** A page shows the snow at a mountain hut. A user switches from Eagle Hut to Fox Hut. Sometimes the answer for Eagle Hut comes last, and the page shows the wrong hut. The team writes a test. It waits until "Fox Hut: 40 cm" is on the page. Then it resolves the promise for Eagle Hut. The last line is await screen.findByText('Fox Hut: 40 cm'). The test is green, but the bug is still there. Which change makes the test notice it?

- Give findByText five seconds instead of one. The late answer then has enough time to arrive before the test ends.
- Also check that the fake was called for Eagle Hut first and for Fox Hut second. That shows which answer is the newest.
- Resolve the promise inside await act(async () => …), and check the text after that. React has then finished its work. (correct)

Not quite. findByText stops as soon as it finds the text, so more time changes nothing. The order of the calls is right even when the page is wrong. The component must have received the late answer before the test looks. Reread The four tests and getBy, queryBy or findBy.
