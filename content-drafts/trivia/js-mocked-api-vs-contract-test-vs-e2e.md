---
title: "Mocked API, contract test or E2E: which catches a breaking API change?"
slug: "js-mocked-api-vs-contract-test-vs-e2e"
family: "trivia"
tech: "javascript"
audience: "Frontend engineers whose UI consumes an API owned by another team, and candidates preparing for testing-strategy questions in frontend interviews"
intent: "Help the reader pick the test layer that should stop a breaking API change before production, and defend that choice while giving the other two layers their job."
target_words: 1500
primary_keyword: "contract testing vs e2e testing"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-09 into cdn/questions/javascript/trivia.json as a free trivia page instead of a tradeoff battle: the scenario.json schema renders no code blocks, tables or links, and tradeoff-battle-access-policy.mjs would have shipped a new battle as premium."
  - "Written as a tradeoff battle on 2026-12-08 and regrouped into the trivia template on 2026-12-09 without changing the prose: Scenario and Prompt became the Question, Strong Answer the Short Answer, the three options and the gate sections the Deeper Explanation, One Drift Traced Through All Three the Example, Anti-Patterns the Common Pitfall and Pushback the Follow-Up."
  - "Body links are relative paths confirmed in the 2026-12-08 sitemap: /javascript/trivia/js-unit-vs-integration-testing, /javascript/trivia/js-mock-vs-stub-vs-spy and /javascript/trivia/js-testing-edge-cases-strategy (all free)."
  - "The page js-unit-vs-integration-testing still shows MSW 2 code (server.listen with onUnhandledRequest). MSW 3.0.0 renamed the option to onUnhandledFrame; keep the two pages consistent."
  - "Pins checked on 2026-12-08: @pact-foundation/pact 17.1.4 (Node 22+), msw 3.0.10 (Node 22.12+, ESM only), pact-broker-cli 1.0.1, oasdiff 1.42.0, @graphql-inspector/core 9.0.0. Re-run npm view and the release checks before changing the samples."
  - "Pact and MSW are not installed in this repo. The TypeScript samples were type-checked against signatures transcribed from the pinned sources, and the client logic was run in Node against a local server serving the three response shapes; the Pact and MSW calls themselves were not executed."
search_intent: "A frontend engineer or interview candidate wants to know which kind of test actually stops a renamed or newly nullable API field from reaching production: mocked API tests, consumer-driven contract tests such as Pact, or end-to-end tests."
reader_promise: "You can trace one API drift through all three test layers, write a Pact consumer test with matchers that will not turn brittle, explain the broker release gate, and say when contract tests are not worth it."
unique_angle: "One frontend-side drift (a renamed field, then a field that becomes nullable) traced through MSW, Pact and E2E, with the exact point where each one passes, fails or stays silent."
what_this_adds_beyond_basics: "Why a typed MSW fixture is a belief nobody else checks, why Pact only catches nullability when a provider state produces the null, pending and WIP pacts in one place, the open-tab problem record-deployment does not see for single-page apps, and schema-diff alternatives with their caveats."
competitor_query: "contract testing vs mocking vs e2e frontend breaking API change"
competitor_review_file: "content-reviews/trivia/javascript/js-mocked-api-vs-contract-test-vs-e2e.json"
competitor_takeaways:
  - "frontendchecklist.io's contract-testing rule gives TypeScript Pact consumer and provider examples, a broker publish step, a can-i-deploy gate and a matcher reference table."
  - "GitLab's contract-testing guide shows a real frontend acting as the Pact consumer (Jest) of a Rails provider, with provider states grouped by page and a broker for published contracts."
  - "Conceptual comparisons such as the KushoAI pieces on dev.to state the core split well: mocks check your handling of a simulated response, contract tests check that the provider still returns what the consumer needs."
competitor_gaps:
  - "None of them traces one concrete drift through mocks, contract tests and E2E side by side, or shows that the mocked test stays green after the provider change."
  - "frontendchecklist.io presents nullValue as the answer to nullable fields; none explains that Pact is contract by example, so a newly nullable field slips through unless a provider state produces the null."
  - "Pending and WIP pacts, the open-tab gap in record-deployment for single-page apps, and when contract tests are not worth it (one pipeline, a BFF, schema-first APIs) are missing or only mentioned in passing."
  - "The frontendchecklist.io examples pin no Pact version; the KushoAI comparison names no tool at all and ends in product promotion."
sources:
  - "https://github.com/pact-foundation/pact-js/tree/v17.1.4"
  - "https://github.com/pact-foundation/pact-js/blob/v17.1.4/CHANGELOG.md"
  - "https://github.com/pact-foundation/pact-js-core/blob/v20.2.0/src/verifier/types.ts"
  - "https://github.com/pact-foundation/pact-reference/blob/pact_matching-v2.2.0/rust/pact_matching/src/json.rs"
  - "https://docs.pact.io/consumer"
  - "https://docs.pact.io/getting_started/matching"
  - "https://docs.pact.io/getting_started/matching/gotchas"
  - "https://docs.pact.io/getting_started/provider_states"
  - "https://docs.pact.io/getting_started/what_is_pact_good_for"
  - "https://docs.pact.io/consumer/contract_tests_not_functional_tests"
  - "https://docs.pact.io/consumer/using_pact_to_support_ui_testing"
  - "https://docs.pact.io/faq#why-is-there-no-support-for-specifying-optional-attributes"
  - "https://docs.pact.io/recipes/optional"
  - "https://docs.pact.io/pact_broker/can_i_deploy"
  - "https://docs.pact.io/pact_broker/recording_deployments_and_releases"
  - "https://docs.pact.io/pact_broker/advanced_topics/pending_pacts"
  - "https://docs.pact.io/pact_broker/advanced_topics/wip_pacts"
  - "https://docs.pact.io/pact_broker/advanced_topics/consumer_version_selectors"
  - "https://docs.pact.io/pact_broker/webhooks"
  - "https://github.com/pact-foundation/pact-broker-cli/blob/v1.0.1/README.md"
  - "https://github.com/mswjs/msw/releases/tag/v3.0.0"
  - "https://github.com/mswjs/msw/tree/v3.0.10"
  - "https://github.com/oasdiff/oasdiff/blob/v1.42.0/checker/rules.go"
  - "https://github.com/graphql-hive/graphql-inspector/blob/%40graphql-inspector/core%409.0.0/packages/core/src/utils/graphql.ts"
  - "https://tc39.es/ecma402/#sec-partitiondatetimepattern"
last_fact_checked_at: "2026-12-08"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

You own the order-tracking page of a retail web app. It calls `GET /orders/:id` on an Orders API that another team builds in its own repository and deploys several times a day. Your tests fake that API with Mock Service Worker (MSW), and a nightly Playwright suite runs the main journeys on shared staging. Last month the Orders team renamed `estimatedDelivery` to `estimatedDeliveryDate`. Every frontend test stayed green, and the tracking page broke in production.

Which test would you rely on to stop a breaking API change before production: a mocked API test, a consumer-driven contract test, or an end-to-end test? What job do the other two keep?

# Short Answer

**Lean on the contract test for drift, and keep the other two in their lanes.** With independent deploys, only the contract fails in the provider's build, before the merge, naming the consumer and the field.

- MSW checks my UI against my own fixture: right for UI states, blind to drift.
- The pact binds that fixture to the provider, and `can-i-deploy` blocks incompatible pairs.
- E2E keeps a few journeys for configuration and deploy mistakes; as a drift gate it is late and vague.

Recommendation: Pact on the orders client, MSW handlers fed from the same fixtures (as the Pact docs suggest), a handful of E2E journeys, and a schema diff instead if the API is schema-first.

# Deeper Explanation

## Option A: mocked API test

**Mocked API test (MSW or a stubbed fetch).** The frontend fakes the network and checks how its code handles the responses it expects.

- Wins: fast, deterministic tests of loading, error and empty states, owned by the frontend alone.
- Watch out: the fixture is the frontend's belief about the API. Nothing on the provider side reads it, so it stays green when the API changes.

See also [unit vs integration tests](/javascript/trivia/js-unit-vs-integration-testing) and [mocks vs stubs vs spies](/javascript/trivia/js-mock-vs-stub-vs-spy).

## Option B: consumer-driven contract test

**Consumer-driven contract test (Pact).** The frontend runs its real API client against a Pact mock server, declaring the request and the response fields it relies on. Passing tests produce a contract, the pact, which the provider replays against its real API in its own build; a broker decides which versions may deploy together.

- Wins: separate teams, independent deploys, a few known consumers. Failures name the consumer, request and field, in the provider's build, before the change merges.
- Watch out: it needs the provider team, a broker and CI wiring, and checks only the examples you wrote.

## Option C: end-to-end test

**End-to-end test.** The built app runs in a real browser against deployed services.

- Wins: it sees what lower layers cannot: configuration, routing, auth and deploy mistakes.
- Watch out: it runs only after both sides deploy, depends on shared data and timing, and reports a symptom, not a cause.

Most contract testing vs E2E testing comparisons stop at speed; the sharper difference is what a failure tells you, and who sees it first.

## Matchers instead of exact values

A matcher states what the consumer relies on, and verification accepts any value that fits: here `like` takes any string, `integer` any integer, `date` any `yyyy-MM-dd` string, and `eachLike` one or more matching items. With a bare `'2026-12-10'`, the provider must return exactly that date; its handler seeds an order shipped today, so verification fails tomorrow with nothing broken, and the provider team learns to ignore the contract. Use exact values only where the consumer branches on them. Keep examples fixed, not random: the broker reuses a verification when the pact content is unchanged. Requests are the exception: match them exactly, since the consumer controls them.

## The release gate

The broker (for example the open-source Pact Broker) stores pacts and verification results by application version.

1. Consumer CI publishes the pact with its commit and branch.
2. A `contract_requiring_verification_published` webhook triggers provider verification when a pact changes.
3. Provider CI verifies each consumer's main-branch and deployed or released pacts, seeding state before each interaction.
4. Every pipeline runs `can-i-deploy` before deploying and `record-deployment` after.

With pact-broker-cli 1.0.1 (the legacy Ruby `pact-broker` takes the same subcommands) and the broker URL and token in `PACT_BROKER_BASE_URL` and `PACT_BROKER_TOKEN`:

```bash
pact-broker-cli publish ./pacts --consumer-app-version "$GIT_SHA" --branch "$GIT_BRANCH"
pact-broker-cli can-i-deploy --pacticipant order-tracking-web --version "$GIT_SHA" --to-environment production
pact-broker-cli record-deployment --pacticipant order-tracking-web --version "$GIT_SHA" --environment production
```

`can-i-deploy` fails unless the version has a successful verification with every integrated version already in the environment. Two settings keep the gate livable:

- Pending pacts (`enablePending`): a pact the provider has never verified successfully cannot fail its build; once it has passed, a failure means the provider broke it.
- WIP pacts (`includeWipPactsSince`): consumer feature-branch pacts get verified automatically, as pending.

Single-page apps add a gap: `record-deployment` marks the old frontend version as gone while open tabs still run it. Keep old fields through a grace window, prompt stale tabs to reload, or record the app with `record-release`, which keeps old bundles' pacts in verification until `record-support-ended`.

## When contract tests are not worth it

- **One team, one repository, one pipeline.** Shared or generated response types plus an integration test against the real handler catch the rename first.
- **A frontend-owned BFF.** It changes in lockstep with the UI, so put the contract one hop down, with the BFF as the consumer; the Pact docs also advise against pact-testing pass-through endpoints.
- **Schema-first APIs whose server is checked against the schema.** Diff the schema in CI: oasdiff 1.42.0 flags a removed required response property or a newly nullable one as errors, and GraphQL Inspector 9.0.0 marks a removed field or a non-null field turning nullable as breaking. Caveats: oasdiff reports a removed optional property only as info, and an unchecked schema is documentation, not a gate.
- **Public APIs, or a provider that will not run verification.** Use versioning, schema diffs and a few E2E checks.

## Evaluation dimensions

| Dimension | Mocked API | Contract test | E2E |
|---|---|---|---|
| Feedback time | Seconds, in the frontend PR | Seconds for the consumer test, minutes for provider verification | Hours, after both sides reach staging |
| Ownership | Frontend alone | Frontend writes, provider verifies | Shared suite; failures land on whoever looks first |
| Flakiness | Very low | Low: each interaction gets freshly seeded state | Highest: shared data, timing, unrelated deploys |
| Setup cost | Low | Highest at the start: broker, CI wiring, state handlers | Medium to high: environments and test data |
| What it catches | UI behavior for the responses you imagined | Drift in the fields and states the consumer relies on | Broken journeys from any cause, as symptoms |

## Decision matrix

| Case | Mocked API | Contract test | E2E |
|---|---|---|---|
| One team, one repository, one pipeline, or a frontend-owned BFF | Best fit, with types shared with the API | Stretch: no independent deploy to protect | Reasonable for a few journeys |
| The exact prompt: separate teams, independent deploys, few known consumers | Reasonable for UI states; blind to drift | Best fit: fails in the provider build and gates both deploys | Stretch as the drift gate |
| Schema-first API with schema diffs in CI | Reasonable, with fixtures generated from the schema | Reasonable: adds which consumer uses which field | Stretch as the drift gate |

## How to answer it

1. Name the failure: an assumption only one side sees.
2. Ask about ownership, deploy coupling, schemas and consumers.
3. Pick the gate: verification plus `can-i-deploy`, or a schema diff.
4. Give mocks the UI states and E2E a few journeys.
5. Close with expand and contract, one interaction per state.

Three answers to the same prompt:

- **Weak:** "E2E tests, because they test the real system." It makes the slowest, flakiest layer the gate.
- **Decent:** "Pact, because mocks drift." The direction is right, but it names no verifier, no deploy gate and no limits.
- **Strong:** "My fixtures encode assumptions the Orders team never sees. With independent deploys, I would add Pact consumer tests with type matchers, verify them in the Orders build with pending pacts on, and gate both deploys with can-i-deploy. MSW stays for UI states, E2E for a few journeys; a schema-first API gets a schema diff instead."

# Example

The samples assume @pact-foundation/pact 17.1.4 (Node 22 or later) and msw 3.0.10 (Node 22.12 or later, ESM only). The client:

```ts
// orders-client.ts: the one module that knows the shape of the Orders API
export interface Order {
  id: number;
  status: string;
  estimatedDelivery: string; // "2026-12-10"
  items: { sku: string; quantity: number }[];
}

export async function getOrder(baseUrl: string, id: number): Promise<Order> {
  const res = await fetch(`${baseUrl}/orders/${id}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`GET /orders/${id} failed: ${res.status}`);
  return (await res.json()) as Order; // a cast records a belief; it checks nothing
}

const dayFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export function deliveryLabel(order: Order): string {
  return `Arrives ${dayFormat.format(new Date(order.estimatedDelivery))}`;
}
```

**The mocked test passes, wrongly.**

```ts
// orders-client.msw.test.ts (msw 3.0.10, Vitest)
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest';
import { deliveryLabel, getOrder } from './orders-client';

const API = 'https://orders.example.com';

const server = setupServer(
  http.get(`${API}/orders/:id`, ({ params }) =>
    HttpResponse.json({
      id: Number(params.id),
      status: 'shipped',
      estimatedDelivery: '2026-12-10', // the frontend's belief; no one else checks it
      items: [{ sku: 'LAMP-01', quantity: 2 }],
    }),
  ),
);

beforeAll(() => server.listen({ onUnhandledFrame: 'error' })); // onUnhandledRequest before MSW 3
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

it('shows the delivery day', async () => {
  const order = await getOrder(API, 1001);
  expect(deliveryLabel(order)).toBe('Arrives Thursday, Dec 10');
});
```

After the rename this test still passes, because the handler returns the shape the frontend wrote. In production `order.estimatedDelivery` is `undefined`, `new Date(undefined)` is an invalid date, and `format` throws a `RangeError`. Typing the fixture changes nothing: the interface and the cast hold the same belief.

**The contract test fails in the provider's build.**

```ts
// orders-client.pact.test.ts (@pact-foundation/pact 17.1.4, Vitest)
// Since Pact JS 16, Pact and Matchers are aliases of PactV4 and MatchersV3;
// the object-style API from older tutorials is now PactV2.
import { MatchersV3, PactV4 } from '@pact-foundation/pact';
import { expect, it } from 'vitest';
import { deliveryLabel, getOrder } from './orders-client';

const { like, eachLike, integer, date } = MatchersV3;

const pact = new PactV4({ consumer: 'order-tracking-web', provider: 'orders-api' });

it('gets an order that is in transit', () =>
  pact
    .addInteraction()
    .given('order 1001 is in transit')
    .uponReceiving('a request for order 1001')
    .withRequest('GET', '/orders/1001', (req) => {
      req.headers({ Accept: 'application/json' });
    })
    .willRespondWith(200, (res) => {
      res.jsonBody({
        id: integer(1001),
        status: like('shipped'),
        estimatedDelivery: date('yyyy-MM-dd', '2026-12-10'),
        items: eachLike({ sku: like('LAMP-01'), quantity: integer(2) }),
      });
    })
    .executeTest(async (mockServer) => {
      const order = await getOrder(mockServer.url, 1001); // the real client, not a bare fetch
      expect(deliveryLabel(order)).toBe('Arrives Thursday, Dec 10');
    }));
```

A passing test writes the pact under `./pacts`. CI publishes it to the broker, and the Orders build verifies it against the real API:

```ts
// In the orders-api repository (a Node provider in this sketch)
import { Verifier } from '@pact-foundation/pact';
import { it } from 'vitest';
import { seedOrder, startApp } from './test-support'; // the provider's own helpers

it('honors the contracts of its consumers', async () => {
  const app = await startApp(); // the real HTTP layer on a free port, test database
  try {
    await new Verifier({
      provider: 'orders-api',
      providerBaseUrl: app.url,
      pactBrokerUrl: process.env.PACT_BROKER_BASE_URL,
      pactBrokerToken: process.env.PACT_BROKER_TOKEN,
      providerVersion: process.env.GIT_SHA,
      providerVersionBranch: process.env.GIT_BRANCH,
      publishVerificationResult: process.env.CI === 'true',
      consumerVersionSelectors: [{ mainBranch: true }, { deployedOrReleased: true }],
      enablePending: true,
      includeWipPactsSince: '2026-11-01',
      stateHandlers: {
        'order 1001 is in transit': () =>
          seedOrder({ id: 1001, status: 'shipped', shippedAt: new Date() }),
      },
    }).verifyProvider();
  } finally {
    await app.close();
  }
});
```

On the rename branch, the verifier seeds the state, replays `GET /orders/1001` and reports the missing key `estimatedDelivery`. This pact was verified long ago, so it is not pending: the build fails before the rename merges. The safe path is expand and contract: add the new field beside the old one (extra response fields never break a pact), move the frontend over, and remove the old field once `can-i-deploy` agrees.

**E2E catches it late and noisily.** It fails only after both sides reach staging, only if a journey opens an order in transit and asserts the delivery text, and only when shared data cooperates. It reports a missing element, perhaps after the rename shipped.

**The twist: the field becomes nullable.** The old client now shows "Arrives Thursday, Jan 1", because `new Date(null)` is the Unix epoch: wrong data, no error. The mocked test still passes. The matchers reject null, but only if a provider state produces one; a handler that seeds a scanned order returns a date and passes. Pact is contract by example, with no "string or null" matcher by design, so give the variant its own interaction:

```ts
// The same test file, after the change: Order.estimatedDelivery is now string | null,
// and deliveryLabel returns 'Delivery date pending' for null.
const { nullValue } = MatchersV3;

it('gets an order the carrier has not scanned yet', () =>
  pact
    .addInteraction()
    .given('order 1002 is awaiting carrier pickup')
    .uponReceiving('a request for order 1002')
    .withRequest('GET', '/orders/1002', (req) => {
      req.headers({ Accept: 'application/json' });
    })
    .willRespondWith(200, (res) => {
      res.jsonBody({
        id: integer(1002),
        status: like('processing'),
        estimatedDelivery: nullValue(),
        items: eachLike({ sku: like('LAMP-01'), quantity: integer(1) }),
      });
    })
    .executeTest(async (mockServer) => {
      const order = await getOrder(mockServer.url, 1002);
      expect(deliveryLabel(order)).toBe('Delivery date pending');
    }));
```

The UI must now render that state too: [edge-case testing](/javascript/trivia/js-testing-edge-cases-strategy) at a boundary the other team can see.

# Common Pitfall

- Reading green MSW tests as proof that the API still matches.
- Recording pacts from UI tests; the Pact docs warn of brittle tests and near-duplicate interactions.
- Exact values everywhere in the response expectations.
- Calling `fetch` directly in the Pact test instead of the real client.
- Asserting the provider's business rules, like validation messages, in the contract.
- Letting a nightly E2E run be the only drift gate.

# Follow-Up

- **"Why not generate MSW fixtures from the OpenAPI document?"** That fixes drift between fixtures and spec, not between spec and server. If CI both checks the server against the spec and diffs the spec, I would skip Pact.
- **"The Orders team will not run verification."** Then Pact is the wrong tool. I would diff their schema if published, validate responses at the client boundary (for example with zod) so drift becomes a logged error, and keep E2E on critical journeys.
- **"Would the contract catch the nullable field?"** Only if a provider state produces the null, so I would add that interaction.
- **"We deploy frontend and API together."** Then shared types catch it sooner, but open tabs still run the old bundle, so renames still need expand and contract.
