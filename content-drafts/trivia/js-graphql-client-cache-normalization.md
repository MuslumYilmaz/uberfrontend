---
title: "How GraphQL client caches work: normalization, cache keys and stale lists"
slug: "js-graphql-client-cache-normalization"
family: "trivia"
tech: "javascript"
audience: "Frontend engineers who use Apollo Client, urql or Relay, or who are asked in an interview how a GraphQL client keeps its cache consistent"
intent: "Explain how a normalized GraphQL cache turns a response into records, references and argument-keyed fields, and tie the three cache bugs interviewers ask about to that design."
target_words: 2000
primary_keyword: "graphql cache normalization"
status: "converted"
notes_for_conversion:
  - "Convert into cdn/questions/javascript/trivia.json with access free. Suggested difficulty intermediate, importance 3."
  - "Tags from tag-registry.json: caching, state-management, pagination, loading-states, mutations, api-calls, async. The registry has no graphql tag; add one only if lint:tags accepts a new registry entry."
  - "Map the GraphQL and JavaScript samples to code blocks, the three tables to table blocks, and the Incident Card section to incidentCard (correct option third)."
  - "The Lab spec section is a build spec for the interactive normalizer, not page copy. Do not render it; the static page must stand without the widget."
  - "The normalizer and every commented value in the Example section were run with Node 22.23.0 on 2026-12-08 by extracting the code blocks from this file; re-run them after any code change."
  - "The Apollo claims and samples were run against @apollo/client 4.3.9 on 2026-12-09: the update function, offsetLimitPagination with fetchMore, keyArgs without merge, cache-and-network loading with cached data, network-only versus no-cache, optimistic update and rollback, evict plus gc, query deduplication and the key rules."
  - "Pinned on 2026-12-08: @apollo/client 4.3.9, urql 5.0.5, @urql/core 6.0.4, @urql/exchange-graphcache 9.0.3, relay-runtime 21.0.1. Re-check fetch policy names, keyArgs, cache.updateQuery, Graphcache updates and the Relay directives if a new major version ships before conversion."
  - "Internal links, all free, in the sitemap and HTTP 200 on 2026-12-08: /system-design/offline-email-client, /system-design/infinite-scroll-list, /react/trivia/react-state-management-redux, /incidents/stale-search-race, /javascript/trivia/js-async-race-conditions, /guides/system-design-blueprint/state-data, /javascript/debug/js-debug-async-race, /react/trivia/react-stale-state-closures, /react/trivia/react-useeffect-purpose. Link only free pages from the body."
  - "Create content-reviews/trivia/javascript/js-graphql-client-cache-normalization.json before moving the draft to editing."
search_intent: "A developer or candidate wants to know how a GraphQL client cache such as Apollo Client, urql or Relay stores data, and why created items, pagination and partial selections leave the UI stale."
reader_promise: "You can explain how a normalized cache turns a response into records, references and argument-keyed fields, reproduce the three common cache bugs with a small normalizer, and pick a fix, a cache type and a fetch policy for each case."
unique_angle: "Vendor-neutral and built on a normalizer of about 60 lines that runs in Node: each bug is reproduced in plain JavaScript first, then mapped to the matching Apollo Client 4.3, urql 5 with Graphcache 9, and Relay 21 API."
what_this_adds_beyond_basics: "Why list membership is the client's decision, the keyArgs-without-merge overwrite and the too-narrow-key mix-up, the empty-list blind spot of invalidation fallbacks, fetch policies read as loading and stale UI states (including Apollo's loading true with cached data), and how optimistic layers roll back."
competitor_query: "how GraphQL client cache normalization works"
competitor_review_file: "content-reviews/trivia/javascript/js-graphql-client-cache-normalization.json"
competitor_takeaways:
  - "Apollo's Demystifying Cache Normalization (July 2020) explains split, key and store clearly with Todo examples, custom keyFields including nested keys, and update functions for additions and deletions."
  - "urql's Graphcache docs show the links and records tables, embedded keys such as Todo:1.image, and exactly when an updater is needed (creates, deletes, nested lists)."
  - "WunderGraph's The case against normalized caching (2020, archived, updated 2026) makes the cost concrete: a second source of truth in the browser and hand-written invalidation, with HTTP caching proposed instead."
  - "GreatFrontEnd's GraphQL interview guide ties mutations to the cache: a mutation should return the changed entity, affected counts and user errors, so screens update without a refetch."
competitor_gaps:
  - "Each page covers one client; none compares a document cache, a normalized cache and Relay's store side by side or says when to choose each."
  - "Apollo's article skips pagination, optimistic updates and fetch policies, and none of the three maps fetch policies to loading and stale UI states."
  - "None explains why a cache cannot add a created item to a list by itself (membership is server logic), or shows the keyArgs-without-merge overwrite next to the too-narrow-key merge."
  - "GreatFrontEnd's 2026 GraphQL interview guide (read in the browser on 2026-12-09) gives caching three short paragraphs: type name plus id, what correctness depends on, and a mutation response without an id. It has no cache code and no answer for created items, paging keys or fetch policies."
sources:
  - "https://graphql.org/learn/caching/"
  - "https://graphql.org/learn/global-object-identification/"
  - "https://graphql.org/learn/pagination/"
  - "https://spec.graphql.org/September2026/#sec-Type-Name-Introspection"
  - "https://www.apollographql.com/docs/react/caching/overview"
  - "https://www.apollographql.com/docs/react/caching/cache-configuration"
  - "https://www.apollographql.com/docs/react/caching/cache-field-behavior"
  - "https://www.apollographql.com/docs/react/pagination/key-args"
  - "https://www.apollographql.com/docs/react/data/mutations"
  - "https://www.apollographql.com/docs/react/data/queries"
  - "https://www.apollographql.com/docs/react/performance/optimistic-ui"
  - "https://github.com/apollographql/apollo-client/blob/%40apollo/client%404.3.9/src/cache/inmemory/helpers.ts"
  - "https://urql.dev/docs/basics/document-caching/"
  - "https://urql.dev/docs/graphcache/normalized-caching/"
  - "https://urql.dev/docs/graphcache/cache-updates/"
  - "https://urql.dev/docs/graphcache/local-resolvers/"
  - "https://github.com/urql-graphql/urql/blob/%40urql/core%406.0.4/packages/core/src/exchanges/cache.ts"
  - "https://github.com/urql-graphql/urql/blob/%40urql/exchange-graphcache%409.0.3/exchanges/graphcache/src/operations/write.ts"
  - "https://relay.dev/docs/guided-tour/reusing-cached-data/fetch-policies/"
  - "https://relay.dev/docs/guided-tour/reusing-cached-data/staleness-of-data/"
  - "https://relay.dev/docs/guided-tour/list-data/updating-connections/"
  - "https://relay.dev/docs/guided-tour/updating-data/graphql-mutations/"
  - "https://github.com/facebook/relay/blob/v21.0.1/packages/relay-runtime/store/defaultGetDataID.js"
  - "https://github.com/facebook/relay/blob/v21.0.1/compiler/crates/relay-transforms/src/generate_id_field.rs"
last_fact_checked_at: "2026-12-08"
reviewed_by: "FrontendAtlas editorial"
confidence: "medium"
---

# Question

A project tracker uses a GraphQL client with a normalized cache. A user renames a project on its detail page, and the sidebar list shows the new name at once. The same user creates a project, and the sidebar ignores it until a reload. How does the cache store data, why do the two cases differ, and how do you fix the second?

# Short Answer

A normalized cache does not store responses. It walks each response with the query, stores every object that has a type and an identity once, under a key such as `Project:7` (`__typename` plus `id`), and replaces nested objects with references. Root fields are keyed by name plus arguments, such as `projects({"status":"ACTIVE"})`. That is GraphQL cache normalization, and it is why the rename works: the detail page and the sidebar read the same `Project:7` record.

A list is different. `projects({"status":"ACTIVE"})` holds references that the server chose with filters, sort order, permissions and page size the client never sees. The create mutation adds a `Project:12` record, but nothing tells the cache which lists should contain it. The cache knows what a project is, not where it belongs.

The 30-second version: "The cache keeps one record per entity and stores lists as arrays of references keyed by arguments. An entity update reaches every view. A new item is a membership decision, so I refetch the affected lists, write the reference into the right ones, or use a connection directive."

# Deeper Explanation

Versions checked on 2026-12-08: Apollo Client 4.3.9, urql 5.0.5 (@urql/core 6.0.4) with Graphcache 9.0.3, and Relay 21.0.1.

## How a response becomes records

The sidebar sends this query:

```graphql
query Sidebar($status: Status!) {
  projects(status: $status) {
    id
    name
    owner { id name }
  }
}
```

The server returns two active projects with one owner. Apollo Client and urql add `__typename`, a meta-field every GraphQL server supports, to each nested selection set. The store then holds four entries (built in the Example section):

```js
{
  ROOT_QUERY: {
    'projects({"status":"ACTIVE"})': [ { __ref: 'Project:7' }, { __ref: 'Project:9' } ]
  },
  'User:u1': { __typename: 'User', id: 'u1', name: 'Ada' },
  'Project:7': { __typename: 'Project', id: '7', name: 'Checkout v2', owner: { __ref: 'User:u1' } },
  'Project:9': { __typename: 'Project', id: '9', name: 'Search revamp', owner: { __ref: 'User:u1' } }
}
```

Four rules produce that shape:

1. **Identify.** An object with a type and a key field becomes a record. The key uses both because ids are often unique only per table: `User:7` and `Project:7` can coexist. GraphQL has no URL to name an object, so [graphql.org's caching guide](https://graphql.org/learn/caching/) asks APIs for a stable identifier that clients can join with `__typename`. Apollo Client and Graphcache do that with `id` or `_id`. Relay keys records by `id` alone and expects it to be globally unique, as in [global object identification](https://graphql.org/learn/global-object-identification/); Graphcache's `globalIDs` option does the same.
2. **Reference.** A nested object with a key becomes a pointer. Ada appears twice in the response and once in the store, just as one message in an [offline email client](/system-design/offline-email-client) can sit in the inbox, a search and its thread.
3. **Key fields by arguments.** `projects(status: ACTIVE)` and `projects(status: ARCHIVED)` are separate arrays, and `project(id: "7")` is another entry pointing at the same record. Apollo writes `projects({"status":"ACTIVE"})` under `ROOT_QUERY`, Graphcache the same key under `Query`, and Relay `projects(status:"ACTIVE")` under `client:root`.
4. **Merge.** Writing an existing record merges field by field: incoming fields win, omitted fields stay.

Reads run the other way: the client walks the query's selection from the root and follows references. A missing field makes the read a cache miss, and the fetch policy decides whether a request goes out.

## Bug 1: records that never merge

A feed query selects `actor { name }` without `id`. The actor gets no key, so it is stored as a copy inside its event. When `updateUser` renames `User:u1`, the sidebar updates and the feed keeps the old name; no entity write will ever reach that copy.

Apollo Client and urql add `__typename` for you, and the Relay compiler adds `id` to any selection whose type has one, so the missing half is usually `id`, or either half in a hand-written cache. The fixes:

- Select `id` everywhere. A shared fragment per type makes it hard to forget.
- Declare another key: `keyFields: ['slug']` in an Apollo type policy, or `keys: { Label: (data) => data.slug }` in Graphcache.
- Mark value types without identity, such as a money amount, as embedded: `keyFields: false` in Apollo, a `keys` function that returns `null` in Graphcache, which also silences its "Invalid key" warning.

## Bug 2: a new item missing from a list

The `createProject` result is stored as `Project:12`, and the sidebar array still holds 7 and 9. Appending automatically would often be wrong: the project might be archived, sort last, or belong on page three. Pick a fix:

| Fix | API | Cost |
|---|---|---|
| Refetch the lists | Apollo `refetchQueries: ['Sidebar']`; Graphcache `cache.invalidate('Query', field.fieldKey)` for each `projects` field from `cache.inspectFields('Query')`; Relay `invalidateRecord()` on the list's parent (refetched on next evaluation) | A round trip, always correct |
| Write the reference yourself | Apollo `update` with `cache.updateQuery`; Graphcache `updates.Mutation.createProject`; Relay an `updater` with `ConnectionHandler` | Instant, but repeats the server's filter and sort rules |
| Declare it | Relay `@prependEdge`, `@appendEdge`, `@prependNode` or `@appendNode` with the target `connections` | Declarative; you still choose the connections |

The Apollo version writes the project into the one list it belongs to:

```js
// Apollo Client 4.3. CREATE_PROJECT selects the Sidebar fields plus status.
import { useMutation } from '@apollo/client/react';

const [createProject] = useMutation(CREATE_PROJECT, {
  update(cache, { data }) {
    const created = data?.createProject;
    if (!created || created.status !== 'ACTIVE') return;
    cache.updateQuery({ query: SIDEBAR_QUERY, variables: { status: 'ACTIVE' } }, (current) =>
      current && !current.projects.some((p) => p.id === created.id)
        ? { ...current, projects: [created, ...current.projects] }
        : undefined, // undefined leaves the cache as it is
    );
  },
});
```

Relay declares it on the mutation's edge field:

```graphql
mutation CreateProjectMutation($input: CreateProjectInput!, $connections: [ID!]!) {
  createProject(input: $input) {
    projectEdge @prependEdge(connections: $connections) {
      cursor
      node { id name }
    }
  }
}
```

urql's default document cache avoids the bug by over-invalidating: a mutation result containing a `Project` drops every cached result containing one, and active queries refetch. Its blind spot is an empty list, which carries no typename; give that query a memoized `context` with `additionalTypenames: ['Project']`. Graphcache 7 and later invalidates cached entities of the returned type when a mutation without an updater returns one it has not cached yet, with the same blind spot: it finds lists only through their entities.

## Bug 3: pages that overwrite each other

Paging arguments are arguments, so by default each page gets its own key and the list on screen never grows. The usual first fix, dropping paging arguments from the key, makes it worse without a merge function: page 2 writes the same field and replaces page 1.

The real fix separates two jobs. Key arguments say which list (status, sort, search text); paging arguments say where in it (offset and limit, or first and after). A merge function places each page by its paging arguments, so a repeated or late page adds no duplicates. Drop a real filter from the key and the reverse happens: archived and active pages share one array. The Example reproduces all four cases.

```js
// Apollo Client 4.3
import { InMemoryCache } from '@apollo/client';
import { offsetLimitPagination } from '@apollo/client/utilities';

const cache = new InMemoryCache({
  typePolicies: { Query: { fields: { projects: offsetLimitPagination(['status']) } } },
});
```

- Apollo Client: `keyArgs` plus `merge` in a field policy, or helpers such as `offsetLimitPagination` and `relayStylePagination`.
- Graphcache: pages stay in separate fields, and a resolver joins them on read: `simplePagination({ offsetArgument: 'offset' })` (the default name is `skip`) or `relayPagination()`, both from `@urql/exchange-graphcache/extras`.
- Relay: `@connection(key: "ProjectList_projects")` with `usePaginationFragment`. The connection record accumulates edges; `first`, `last`, `before` and `after` never count toward its identity, and other arguments do unless narrowed with `filters`.
- urql's document cache keeps each page as its own result, so render one component per page.

The [graphql.org pagination guide](https://graphql.org/learn/pagination/) describes the cursor connections these helpers expect, and the [infinite scroll design](/system-design/infinite-scroll-list) applies the same split to a feed.

## Normalized or document cache

A document cache stores one result per query and variables, like an HTTP cache keyed by request, and invalidates instead of updating in place. It is the model of the query cache that [When does a React app need Redux?](/react/trivia/react-state-management-redux) recommends for server data.

| Cache | Stores | After a mutation | Choose it when |
|---|---|---|---|
| Document: urql's default `cacheExchange` | One result per query and variables | Drops results that contain a returned typename; active queries refetch | Content pages, few shared entities, rare mutations |
| Normalized: Apollo `InMemoryCache`, urql Graphcache | One record per entity, fields keyed by arguments | Entities update in place; lists need a refetch, an updater or invalidation | Shared entities on many screens; edits must show everywhere |
| Relay store | One record per global id, connections as records | Records update; directives or updaters change connections | You can adopt its conventions: global ids, a `node` field, connections and a compiler step |

## Fetch policies are loading states

A fetch policy answers two questions: may the first render use the cache, and does a request go out anyway?

| UI state | Apollo `fetchPolicy` | urql `requestPolicy` | Relay `fetchPolicy` |
|---|---|---|---|
| Cache if complete, else spinner and request (default) | `cache-first` | `cache-first` | `store-or-network` |
| Cached data now, refreshed in the background | `cache-and-network` | `cache-and-network` | `store-and-network` |
| Always wait for the server | `network-only` | `network-only` | `network-only` |
| Cache only, never a request | `cache-only` | `cache-only` | `store-only` |

The background-refresh row hides most bugs. Apollo returns cached `data` with `loading: true` (`networkStatus` 1), so `if (loading) return <Spinner />` throws away data you already have: render `data` first with a small refreshing hint. urql reports that moment as `fetching: false` with `stale: true`, and Relay renders from the store without suspending. Apollo's `network-only` still writes to the cache; `no-cache` does not.

"Stale" is a decision, not a clock. Apollo Client and Graphcache keep data until it is overwritten, evicted or invalidated, and Relay treats it as fresh unless it was invalidated or is older than an optional expiration time. A cached and a network result racing for one list is a separate bug: see [the stale search race](/incidents/stale-search-race) and [async race conditions](/javascript/trivia/js-async-race-conditions).

## Optimistic updates and rollback

An optimistic update writes a guessed result before the server answers, and all three clients keep it in a layer above confirmed data:

1. On mutate, the guess goes into a new layer and every view reading those records re-renders.
2. When the server answers, the layer is removed and the real result is written.
3. When it fails, the layer is removed and nothing replaces it, so views fall back to confirmed data: that is the rollback.

Apollo Client and Relay replay pending layers over new data; Graphcache pauses queries that could overwrite optimistic data and reverts its layers together. For a create, give the guess a temporary id (`Project:temp-1`) and let the list update run for it: Apollo calls `update` for the guess and again for the real result, Graphcache runs your updater on the guess, and Relay applies connection directives to it.

Two traps: a temporary id must never leave the cache (a link to `/projects/temp-1` breaks once the layer is gone), and a value computed from the store, like `likes + 1`, can overcount while two optimistic mutations overlap. Relay's docs suggest an optimistic updater there. The [data model guide](/guides/system-design-blueprint/state-data) covers rollback at system design level.

# Example

The module below applies the four rules. It walks the response rather than the query document and takes root-field arguments from a plain object, enough to reproduce every bug above. Each comment shows what Node 22 printed.

```js
// normalize.mjs: a teaching normalizer, not a library. Node 18 or later.
const sortKeys = (args) =>
  Object.fromEntries(Object.entries(args).sort(([a], [b]) => (a < b ? -1 : 1)));

// A root field is stored under its name plus its arguments: projects({"status":"ACTIVE"}).
// A policy with keyArgs keeps only the arguments that pick a different list.
export function fieldKey(name, args = {}, policy) {
  const kept = policy?.keyArgs
    ? Object.fromEntries(Object.entries(args).filter(([arg]) => policy.keyArgs.includes(arg)))
    : args;
  return Object.keys(kept).length ? `${name}(${JSON.stringify(sortKeys(kept))})` : name;
}

const identify = (obj) =>
  typeof obj.__typename === 'string' && obj.id != null ? `${obj.__typename}:${obj.id}` : null;

function writeValue(store, value) {
  if (Array.isArray(value)) return value.map((item) => writeValue(store, item));
  if (value === null || typeof value !== 'object') return value;
  const fields = {};
  for (const [name, child] of Object.entries(value)) fields[name] = writeValue(store, child);
  const key = identify(value);
  if (key === null) return fields; // no identity: a copy embedded in the parent
  store[key] = { ...store[key], ...fields }; // same key: merge, incoming fields win
  return { __ref: key };
}

export function writeResult(store, data, { args = {}, policies = {}, root = 'ROOT_QUERY' } = {}) {
  const parent = (store[root] ??= {});
  for (const [name, value] of Object.entries(data)) {
    const policy = policies[name];
    const key = fieldKey(name, args[name], policy);
    const incoming = writeValue(store, value);
    parent[key] = policy?.merge ? policy.merge(parent[key], incoming, args[name] ?? {}) : incoming;
  }
  return store;
}

// A read follows a selection: true for a scalar, an object for a sub-selection.
// Any missing field makes the read incomplete, which is a cache miss.
export function read(store, selection, { args = {}, policies = {} } = {}) {
  let complete = true;
  const pick = (value, sel) => {
    if (value === undefined) {
      complete = false;
      return undefined;
    }
    if (value === null || sel === true) return value;
    if (Array.isArray(value)) return value.map((item) => pick(item, sel));
    const record = value.__ref ? store[value.__ref] : value;
    if (record === undefined) {
      complete = false;
      return undefined;
    }
    return Object.fromEntries(Object.entries(sel).map(([name, sub]) => [name, pick(record[name], sub)]));
  };
  const data = {};
  for (const [name, sub] of Object.entries(selection)) {
    data[name] = pick(store.ROOT_QUERY?.[fieldKey(name, args[name], policies[name])], sub);
  }
  return { data, complete };
}
```

Write the sidebar result and a rename. Both views read one record, and a never-fetched field makes a read incomplete:

```js
import { read, writeResult } from './normalize.mjs';

const store = {};
const SIDEBAR = { projects: { id: true, name: true, owner: { id: true, name: true } } };
const active = { args: { projects: { status: 'ACTIVE' } } };
const ada = { __typename: 'User', id: 'u1', name: 'Ada' };
writeResult(store, {
  projects: [
    { __typename: 'Project', id: '7', name: 'Checkout v2', owner: ada },
    { __typename: 'Project', id: '9', name: 'Search revamp', owner: ada },
  ],
}, active); // the store shown in Deeper Explanation

const DETAIL = { project: { id: true, name: true } };
const detail = { args: { project: { id: '7' } } };
writeResult(store, { project: { __typename: 'Project', id: '7', name: 'Checkout v2' } }, detail);
writeResult(store, { renameProject: { __typename: 'Project', id: '7', name: 'Checkout v3' } }, { root: 'ROOT_MUTATION' });
read(store, SIDEBAR, active).data.projects[0].name; // 'Checkout v3'
read(store, DETAIL, detail).data.project.name; // 'Checkout v3'
read(store, { projects: { id: true, dueDate: true } }, active).complete; // false
```

Bug 1, a selection without `id`:

```js
const FEED = { activity: { id: true, text: true, actor: { name: true } } };
writeResult(store, {
  activity: [{ __typename: 'Event', id: 'e1', text: 'renamed Checkout', actor: { __typename: 'User', name: 'Ada' } }],
});
writeResult(store, { updateUser: { __typename: 'User', id: 'u1', name: 'Ada L.' } }, { root: 'ROOT_MUTATION' });
read(store, SIDEBAR, active).data.projects[0].owner.name; // 'Ada L.'
read(store, FEED).data.activity[0].actor.name; // 'Ada'
store['Event:e1'].actor; // { __typename: 'User', name: 'Ada' }
```

Bug 2, a created project. The partial `owner` merges into `User:u1` and keeps its name:

```js
writeResult(store, {
  createProject: { __typename: 'Project', id: '12', name: 'Billing', owner: { __typename: 'User', id: 'u1' } },
}, { root: 'ROOT_MUTATION' });
'Project:12' in store; // true
read(store, SIDEBAR, active).data.projects.map((p) => p.id); // ['7', '9']
store['User:u1'].name; // 'Ada L.'
```

Bug 3, pages: default keys, `keyArgs` alone, `keyArgs` with a merge function, and a key that is too narrow:

```js
const project = (id, name) => ({ __typename: 'Project', id, name });
const page1 = { projects: [project('7', 'Checkout v3'), project('9', 'Search revamp')] };
const page2 = { projects: [project('12', 'Billing'), project('15', 'Audit log')] };
const at = (offset, status = 'ACTIVE') => ({ projects: { status, offset, limit: 2 } });

const a = {};
writeResult(a, page1, { args: at(0) });
writeResult(a, page2, { args: at(2) });
Object.keys(a.ROOT_QUERY);
// ['projects({"limit":2,"offset":0,"status":"ACTIVE"})', 'projects({"limit":2,"offset":2,"status":"ACTIVE"})']

const keyOnly = { projects: { keyArgs: ['status'] } };
const b = {};
writeResult(b, page1, { args: at(0), policies: keyOnly });
writeResult(b, page2, { args: at(2), policies: keyOnly });
b.ROOT_QUERY; // { 'projects({"status":"ACTIVE"})': [{ __ref: 'Project:12' }, { __ref: 'Project:15' }] }

const paged = {
  projects: {
    keyArgs: ['status'], // which list
    merge(existing = [], incoming, { offset = 0 }) { // where in that list
      const merged = existing.slice();
      incoming.forEach((item, i) => {
        merged[offset + i] = item;
      });
      return merged;
    },
  },
};
const c = {};
writeResult(c, page1, { args: at(0), policies: paged });
writeResult(c, page2, { args: at(2), policies: paged });
writeResult(c, page2, { args: at(2), policies: paged }); // a repeated page changes nothing
read(c, { projects: { id: true } }, { args: at(0), policies: paged }).data.projects.map((p) => p.id);
// ['7', '9', '12', '15']

const tooNarrow = { projects: { keyArgs: [], merge: paged.projects.merge } };
const d = {};
writeResult(d, page1, { args: at(0), policies: tooNarrow });
writeResult(d, { projects: [project('3', 'Old site')] }, { args: at(0, 'ARCHIVED'), policies: tooNarrow });
d.ROOT_QUERY; // { projects: [{ __ref: 'Project:3' }, { __ref: 'Project:9' }] }
```

# Common Pitfall

Weak answers to avoid:

- "The cache stores each query's response." That describes a document cache. A normalized cache stores entities and uses the query only to read them.
- "`keyArgs: false` fixes pagination." Not without a merge function, and dropping a real filter from the key mixes different lists.
- "Use `network-only` everywhere." It pays a spinner on every visit and still leaves a mounted list stale after a create.
- "Optimistic UI is a cache write plus a manual undo." The client keeps the guess in a removable layer; writing it into confirmed data yourself is what makes rollback hard.
- `if (loading) return <Spinner />` with `cache-and-network`, which hides cached data.

# Follow-Up

Likely follow-ups, with the answer to give:

- "How do you delete an item?" Remove the record and its references. Apollo: `cache.evict({ id: cache.identify(project) })`, then `cache.gc()`; list fields skip the dangling reference when read. Graphcache: `cache.invalidate({ __typename: 'Project', id })`. Relay: `@deleteRecord` on the returned id, or `@deleteEdge` for chosen connections.
- "Two components run the same query at once: how many requests?" One. Apollo Client (`queryDeduplication`, on by default) and urql share an in-flight request between identical operations, the idea behind the [fetchWithCache debug lab](/javascript/debug/js-debug-async-race).
- "Is a stale list the same as a stale closure?" No. A [stale closure](/react/trivia/react-stale-state-closures) reads an old render's variables, a stale list is old data in the store, and a race is an older response arriving last, which [useEffect data fetching](/react/trivia/react-useeffect-purpose) guards against.

# Incident Card

Scenario: an infinite-scroll project table uses Apollo Client with `keyArgs: ['status']` on `Query.projects`. When page 2 loads, the rows of page 1 vanish. What is the fix?

1. Switch to `network-only` so every page comes fresh from the server.
2. Remove `keyArgs` so each page is cached under its own arguments.
3. Keep `status` as the only key argument and add a merge function that places incoming items by offset, for example `offsetLimitPagination(['status'])`.

Correct: 3. Option 1 still writes every page into the same field, so page 2 still replaces page 1. Option 2 stores the pages separately, so the table never grows.

# Lab spec

An interactive normalizer next to the Example section. The static page above must stand without it.

Inputs:
- A response editor: a JSON text area for one operation result, a root switch (Query or Mutation), and an arguments field per root field (a JSON object).
- Presets that load a response with its arguments: Sidebar query, Detail query, Rename project, Feed without actor id, Update user, Create project, Page 1, Page 2, Archived page.
- Policy controls for `projects`: key-argument checkboxes for every argument seen so far, and a merge switch (off, or place by offset).
- Buttons: Write, Undo last write, Reset store.
- Optimistic mode: a "Write as optimistic layer" checkbox, then "Server confirms" or "Server fails". It extends the module with one layer object that reads see before the base store; dropping the layer is the rollback.

What the user sees:
- Store panel: one row per record key, roots first, with fields listed. References render as buttons that move focus to the target record. Embedded objects carry an "embedded copy, no key" chip. After a write, added and changed rows are highlighted, and a summary line reads, for example, "1 record changed, 0 added".
- Views panel: four fixed views with their selection and arguments shown: Sidebar (projects, ACTIVE), Detail (project 7), Feed (activity) and Table (projects, ACTIVE, current policy). Each shows its read result, a "complete" or "cache miss" chip, and a highlight when the last write changed it.
- Optimistic band: records that exist only in the layer, listed above the store until the layer is confirmed or dropped.

States:
- Empty store: every view shows "cache miss" and one sentence saying a client would send a request.
- Invalid JSON: an inline error under the editor; store and views stay unchanged.
- An object without `__typename` or `id`: written as embedded, with the chip and a one-line reason.
- Policy change: applies to later writes only; existing keys stay, so both forms are visible.

Acceptance checks:
1. Sidebar, then Rename: only `Project:7` is marked changed; Sidebar and Detail both show "Checkout v3".
2. Feed without actor id, then Update user: Sidebar shows "Ada L.", Feed still shows "Ada", and `Event:e1` shows the embedded chip on `actor`.
3. Create project: `Project:12` is added and the Sidebar view does not change. An "Add to list" action asks which list and inserts the reference only there.
4. Page 1, then Page 2 with default keys: two `projects(...)` keys and two Table rows. Key argument `status` with merge off: one key with rows 12 and 15. With merge on: rows 7, 9, 12 and 15, and writing Page 2 again changes nothing. No key arguments plus Archived page: the archived row replaces the first active row in the Table.
5. Optimistic create, then "Server fails": the temporary record and its list entry disappear and every view returns to its previous output. "Server confirms" replaces `Project:temp-1` with `Project:12`.
6. Keys and printed values match the Example section's normalizer exactly; the lab imports the same module.
7. Keyboard: every control is reachable with Tab, Ctrl or Cmd plus Enter writes from the editor, and a polite live region announces the summary line.
8. At 360 px wide the panels stack as editor, views, store; long keys wrap, and only the JSON editor scrolls sideways.

Build notes: no network calls and no GraphQL library. Reads follow each view's selection, so cyclic references cannot loop. Use the shared UI primitives in frontend/src/app/shared/ui/ and the tokens in frontend/src/styles/tokens.scss.
