---
title: "What is tRPC, and when do you choose it over REST or GraphQL?"
slug: "js-trpc-vs-rest-graphql"
family: "trivia"
tech: "javascript"
audience: "Frontend and full-stack candidates who know fetch and some TypeScript, and who have to set up a small app with tRPC or explain why a team uses it"
intent: "Say in half a minute what tRPC is and when it fits, set up a small Next.js app with it, and name what the types do not check."
target_words: 2200
primary_keyword: "what is trpc"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-29 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript, like the other pages on HTTP and APIs."
  - "Run on 2026-12-29 in an own folder outside the repository, and again after each round of changes: @trpc/server and @trpc/client 11.37.2, Zod 4.6.7, TypeScript 5.9.3, React and react-dom 19.3.1, esbuild 0.28.1, Node 22.24.0, Chromium 159. Every request, answer, status, error text and time on the page comes from these runs."
  - "Next.js was not installed. A small Node server passed each request to GET or POST of the route file. An async server component that calls createCaller was rendered with prerender from react-dom/static, without a request. So the page prints no output of Next.js, and says so."
  - "trpc.io, nextjs.org, react.dev, graphql.org and grpc.io could not be opened from the work machine. The tRPC documentation was read in the copies that ship inside @trpc/server and @trpc/client 11.37.2 (skills folder, made from the pages of trpc.io) and in the source code of both packages."
  - "These sentences rest on search excerpts only: read data in a server component directly from its source, and next build stops at type errors (nextjs.org), server functions are not recommended for loading data (react.dev), queries mostly go out as POST and old fields are marked as deprecated (graphql.org). In the competitor notes: protocol buffers over HTTP/2 belong to gRPC (grpc.io)."
  - "Read in the shipped documentation, not run: superjson. The option transformer was run with a small transformer of our own. Known, not run: GraphQL, a client in another language, tRPC inside Express, Fastify, Angular or Vue."
  - "The sentence on esbuild and Vite (they remove types and do not check them) was run with esbuild 0.28.1: a call of a procedure that does not exist builds without a message. With TypeScript 5.9.3, tsc --noEmit finds nothing in a project whose tsconfig.json has only references, as the templates of Vite have it. tsc -b --noEmit finds the error there and in a project with one plain file."
  - "createTRPCClient with a type argument is marked as deprecated in the source of @trpc/client 11.37.2, to be removed in version 12. routerType is missing in the npm packages 11.30.0, 11.31.8 and 11.32.2 and present in 11.33.0 (30 November 2026). Look at this line and at the versions again before the next update of the page."
  - "Internal links point to free pages only: http-rest-api, react-rest-and-graphql-list, js-graphql-client-cache-normalization, http-content-types, js-typescript-interface-vs-type and authentication-vs-authorization."
search_intent: "A developer who knows fetch wants to know what tRPC is, how it differs from REST and GraphQL, and how to use it in a small Next.js app."
reader_promise: "You can explain tRPC in half a minute, set it up with four files, read its requests in the network tab, and say when REST or GraphQL fits better."
unique_angle: "One small app was really run, and the page shows its HTTP: address, method, body and answer of a query, a mutation, a batch and a refused input."
what_this_adds_beyond_basics: "What most comparisons leave out: the real requests, what a type-only import keeps out of the bundle, a string that gets past a procedure that only names a type, a save whose answer gets lost, and the open tab that still calls a renamed procedure."
competitor_query: "what is trpc"
competitor_review_file: "content-reviews/trivia/javascript/js-trpc-vs-rest-graphql.json"
competitor_takeaways:
  - "The tRPC documentation is complete and current: a quickstart, every adapter and link, and an exact description of the HTTP requests."
  - "The Better Stack guide compares tRPC and GraphQL point by point, with setup steps for both, and closes with a clear recommendation."
  - "The LogRocket article shows both tools with code and lists pros and cons in a form that is quick to read."
competitor_gaps:
  - "The tRPC documentation spreads the topic over many pages and does not say when REST or GraphQL fits better."
  - "The excerpts of the two comparisons show neither a real request nor a real answer, and nothing on open tabs after a release."
  - "The LogRocket article gives tRPC a binary format and HTTP/2, which belongs to gRPC. In our run it was JSON over ordinary HTTP."
sources:
  - "https://trpc.io/docs/quickstart"
  - "https://trpc.io/docs/rpc"
  - "https://trpc.io/docs/client/links/httpBatchLink"
  - "https://trpc.io/docs/server/validators"
  - "https://trpc.io/docs/server/error-handling"
  - "https://trpc.io/docs/server/server-side-calls"
  - "https://trpc.io/docs/server/context"
  - "https://trpc.io/docs/server/authorization"
  - "https://trpc.io/docs/server/data-transformers"
  - "https://trpc.io/docs/server/caching"
  - "https://trpc.io/docs/client/nextjs/app-router-setup"
  - "https://nextjs.org/docs/app/getting-started/route-handlers"
  - "https://nextjs.org/docs/app/guides/backend-for-frontend"
  - "https://nextjs.org/docs/app/guides/server-actions"
  - "https://nextjs.org/docs/app/api-reference/config/typescript"
  - "https://react.dev/reference/rsc/use-server"
  - "https://graphql.org/learn/serving-over-http/"
  - "https://graphql.org/learn/performance/"
  - "https://grpc.io/docs/what-is-grpc/introduction/"
last_fact_checked_at: "2026-12-29"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The task can be practical: set up a small Next.js app that gets its data through tRPC. Then the questions follow. What does tRPC do that `fetch` does not? Why not REST or GraphQL? What happens to a wrong input, to a mobile app, or to a tab that was open before the release?

# Short Answer

**tRPC** is a TypeScript library for the API between your own frontend and server. You write functions on the server and call them from the browser. The editor knows what each one takes and returns, because the client code imports the types of the server code. So it marks a wrong call before the app runs. Over the wire, it is normally still HTTP and JSON.

Choose it when one team writes both sides in TypeScript. Choose REST when others call the API, in any language. Choose GraphQL when several apps or screens need different parts of the same data.

# Deeper Explanation

## What is tRPC, if you only know fetch?

With `fetch`, you name an address and get JSON back. TypeScript does not know what is in it. Here the field is called `portions`, but the code asks for `portion`:

```typescript
const answer = await fetch('/api/food?fridge=Station');
const list = await answer.json(); // the type is any
list[0].portion; // undefined, and no error in the editor
```

For REST and GraphQL, tools can generate types for the answers. tRPC does not need this step. You call a function of the server, and the same mistake is an error while you type:

```typescript
const food = await trpc.listFood.query({ fridge: 'Station' });
food[0].portion;
// error TS2551: Property 'portion' does not exist on type '{ id: number;
// fridge: string; name: string; portions: number; }'. Did you mean 'portions'?
```

tRPC has its own words for the parts:

- **Procedure:** a function on the server that a client may call. The idea is old and is called **RPC**, remote procedure call.
- **Query:** a procedure that only reads.
- **Mutation:** a procedure that changes something.
- **Subscription:** a procedure that keeps sending new values.
- **Router:** an object that holds the procedures under their names.

## tRPC vs REST vs GraphQL

With all three, a page gets its data from a server. They differ in who can call the server, and in how both sides agree on the data.

*Six questions that show the difference.*

| Question | REST | GraphQL | tRPC |
|---|---|---|---|
| Who can call it? | Anyone who can send HTTP, in any language | The same | In practice your own TypeScript code. Others can send the requests, but they get no types |
| What do both sides agree on? | Addresses, methods and JSON fields, often described in an **OpenAPI** file, which tools can read | A schema, which lists all types and fields. The client names the fields it wants | The TypeScript type of the router. By default, there is no other description |
| Several things in one request? | Often one address for each kind of data. Some APIs add related data on request, such as `?include=author` | One query can ask for many things | The client can pack several calls into one request, a **batch** |
| Can a **CDN**, a cache close to the visitors, keep the answers? | Yes, for `GET`, if the server allows it | Seldom, because queries mostly go out as `POST`. Many [clients have a cache of their own](/javascript/trivia/js-graphql-client-cache-normalization) | Yes, for a single query, if the server allows it. A batch is kept only as a whole, so one private call keeps a CDN out |
| Which tools are there? | `curl`, the network tab, tools for OpenAPI | Tools that read the schema, such as GraphiQL, a page for trying out queries | TypeScript and the editor |
| What if an old client meets a new server? | New answer fields disturb nobody. A change that breaks old clients gets a new address, such as `/v2` | New answer fields disturb nobody. Old fields are marked as deprecated and removed later | New answer fields disturb nobody. Old procedures stay for a while |

None of the three is best everywhere:

- **Choose tRPC when** one team owns the frontend and the server, and both are TypeScript in one repository.
- **Choose REST when** other people or other languages call the API. See [What is a REST API?](/javascript/trivia/http-rest-api)
- **Choose GraphQL when** several apps or many screens need different parts of connected data, and someone looks after the schema. To see it in code, build [the same list from REST and GraphQL](/react/coding/react-rest-and-graphql-list).

Do not choose tRPC for a public API, or when the server is not written in TypeScript. An app in another language that joins later gets no types. But a product can use tRPC for its own app and offer a few REST addresses to partners.

# Example

## Example: tRPC with Next.js in four files

A town has public fridges. Whoever cooked too much puts food in, and whoever is hungry takes it. The page lists what is in the fridge at the station, and a form adds something. The app needs three packages: `npm install @trpc/server @trpc/client zod`.

The server comes first. Each procedure checks its input with a **schema** from Zod, a library that checks values while the app runs.

```typescript
// server/router.ts
import { initTRPC } from '@trpc/server';
import { z } from 'zod';

const t = initTRPC.create();

// Stands in for a database, which a real app needs.
const food = [
  { id: 1, fridge: 'Station', name: 'Lentil soup', portions: 4 },
  { id: 2, fridge: 'Library', name: 'Apple cake', portions: 6 },
];

export const appRouter = t.router({
  listFood: t.procedure
    .input(z.object({ fridge: z.string() }))
    .query(({ input }) => food.filter((item) => item.fridge === input.fridge)),

  // A real app also checks here who is asking.
  addFood: t.procedure
    .input(z.object({
      fridge: z.string(),
      name: z.string().trim().min(1),
      portions: z.number().int().min(1),
    }))
    .mutation(({ input }) => {
      const item = { id: food.length + 1, ...input };
      food.push(item);
      return item;
    }),
});

export type AppRouter = typeof appRouter;
```

In Next.js, one route file answers every call. The folder `[trpc]` is a placeholder for the name of the procedure. So this file gets `/api/trpc/listFood` and `/api/trpc/addFood`:

```typescript
// app/api/trpc/[trpc]/route.ts
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '../../../../server/router';

const handler = (req: Request) =>
  fetchRequestHandler({ endpoint: '/api/trpc', req, router: appRouter });

export { handler as GET, handler as POST };
```

`endpoint` is the part of the address before the name of the procedure. If it does not fit the folders, the calls end with a `404`.

The client needs the address and the type of the router, nothing else:

```typescript
// client/trpc.ts
import { createTRPCClient, httpLink, routerType } from '@trpc/client';
import type { AppRouter } from '../server/router';

export const trpc = createTRPCClient({
  router: routerType<AppRouter>(),
  links: [httpLink({ url: '/api/trpc' })],
});
```

`httpLink` sends every call as a request of its own. `routerType` is new in version 11.33, from November 2026. Older code writes `createTRPCClient<AppRouter>({ links })`.

The component calls both procedures like local functions:

```tsx
// client/StationFridge.tsx
'use client';
import { useEffect, useState } from 'react';
import { TRPCClientError } from '@trpc/client';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '../server/router';
import { trpc } from './trpc';

type FoodList = inferRouterOutputs<AppRouter>['listFood']; // the type of the answer

export function StationFridge() {
  const [food, setFood] = useState<FoodList>();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    trpc.listFood.query({ fridge: 'Station' })
      .then(setFood, () => setMessage('The list could not be loaded. Reload the page.'));
  }, []);

  async function add(form: HTMLFormElement) {
    const fields = new FormData(form);
    setSaving(true);
    setMessage('');
    try {
      const item = await trpc.addFood.mutate({
        fridge: 'Station',
        name: String(fields.get('name')),
        portions: Number(fields.get('portions')),
      });
      setFood((old = []) => [...old, item]);
      setMessage(`Added: ${item.name}`);
      form.reset();
    } catch (error) {
      const code = error instanceof TRPCClientError ? error.data?.code : undefined;
      if (code === 'BAD_REQUEST') setMessage('Please check the name and the portions.');
      else if (code) setMessage('Not saved. Try again.');
      else setMessage('No answer. Reload the page before you try again.');
    }
    setSaving(false);
  }

  if (!food) return <p role="status">{message || 'Loading…'}</p>;

  return (
    <section>
      <h2>Fridge at the station</h2>
      <ul>
        {food.map((item) => <li key={item.id}>{item.portions} × {item.name}</li>)}
      </ul>
      <form onSubmit={(event) => { event.preventDefault(); add(event.currentTarget); }}>
        <fieldset disabled={saving}>
          <label>Food <input name="name" required /></label>
          <label>Portions <input name="portions" type="number" min="1" required /></label>
          <button>Add</button>
        </fieldset>
      </form>
      <p role="status">{message}</p>
    </section>
  );
}
```

Put the folders `server` and `client` next to `app`, and show `StationFridge` in `app/page.tsx`. The form is locked during a save, so a second click does not save twice. An error without a `code` means that no answer arrived. Then nobody knows whether the food was saved.

This was tested on 29 December 2026 with `@trpc/server` and `@trpc/client` 11.37.2, Zod 4.6.7, TypeScript 5.9.3 and React 19.3.1. Next.js has run none of these files: a small Node 22 server called `GET` and `POST` of the route file.

## What goes over the wire

The network tab shows plain HTTP. Here are the requests and answers of the app, without most headers. The list is a `GET`. Its input stands in the address, as JSON that is encoded for a URL:

```http
GET /api/trpc/listFood?input=%7B%22fridge%22%3A%22Station%22%7D HTTP/1.1

HTTP/1.1 200 OK
content-type: application/json

{"result":{"data":[{"id":1,"fridge":"Station","name":"Lentil soup","portions":4}]}}
```

Decoded, the input is `{"fridge":"Station"}`. In development you may see this `GET` twice, because React's Strict Mode runs effects twice.

A mutation is a `POST` with the input in the body, and the client sets [the content type](/javascript/trivia/http-content-types):

```http
POST /api/trpc/addFood HTTP/1.1
content-type: application/json

{"fridge":"Station","name":"Rice salad","portions":2}

HTTP/1.1 200 OK
content-type: application/json

{"result":{"data":{"id":3,"fridge":"Station","name":"Rice salad","portions":2}}}
```

The form does not send 0 portions, but anyone can send them by hand. Then the schema refuses the input, and the function in `.mutation()` does not run. This answer is shortened at the dots:

```http
HTTP/1.1 400 Bad Request
content-type: application/json

{"error":{"message":"[ … \"Too small: expected number to be >=1\" … ]","code":-32600,
"data":{"code":"BAD_REQUEST","httpStatus":400,"path":"addFood"}}}
```

`message` is written for developers. So the component reads `error.data.code` and shows a sentence of its own. You can ignore `-32600`: it comes from JSON-RPC, an older standard.

Another link, `httpBatchLink`, can take the place of `httpLink`. It packs queries that start at the same moment into one request, and mutations into another. Two fridges at once are then one `GET`:

```typescript
const [station, library] = await Promise.all([
  trpc.listFood.query({ fridge: 'Station' }),
  trpc.listFood.query({ fridge: 'Library' }),
]);
```

Here the address is decoded, and there are extra line breaks:

```http
GET /api/trpc/listFood,listFood?batch=1
  &input={"0":{"fridge":"Station"},"1":{"fridge":"Library"}} HTTP/1.1

HTTP/1.1 200 OK
content-type: application/json

[{"result":{"data":[{"id":1,"fridge":"Station","name":"Lentil soup","portions":4},
{"id":3,"fridge":"Station","name":"Rice salad","portions":2}]}},
{"result":{"data":[{"id":2,"fridge":"Library","name":"Apple cake","portions":6}]}}]
```

If one call in a batch works and another fails, the status is `207`, and each result says how its call went.

A batch waits for its slowest call. In a test, a call that takes 20 ms got its answer after 405 ms, because the other call took 400 ms. With `httpBatchStreamLink`, the server sends each result as soon as it is ready.

## Where the types come from, and what they cannot do

`typeof appRouter` is a type that TypeScript works out from the code of the router. `import type` takes only this type, and the build removes it. So nothing of `server/router.ts` reaches the browser. Do not import a value from that file, such as a schema. In a test, the server code came along, and the page stopped with an error.

The types also have limits:

- **They check nothing while the app runs.** By then they are [gone](/javascript/trivia/js-typescript-interface-vs-type). That is why every procedure with an input should have a schema.
- **They know less than the schema.** TypeScript accepts `portions: 0`, because 0 is a number. Only the schema asks for at least 1.
- **Someone has to check them.** `next build` normally does. esbuild and Vite only remove them, so let `tsc -b --noEmit` run before each release.
- **They stay in TypeScript.** A mobile app in Swift can send the same requests, but it gets no types. A TypeScript client in another repository gets them only if you publish them, for example as a package.

## How a procedure knows who is asking

For each request, tRPC builds a **context**, an object that every procedure gets as `ctx`. Usually it holds the signed-in user. Code that runs around a procedure, for example to write a log, is a **middleware**. This one checks the user, and other procedures start from it:

```typescript
// server/router.ts, in place of the old t
import { initTRPC, TRPCError } from '@trpc/server';

const t = initTRPC.context<{ user: string | null }>().create();

const signedInProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx: { user: ctx.user } }); // from here on, user is a string
});
```

Then `addFood` begins with `signedInProcedure` in place of `t.procedure`. An option of `fetchRequestHandler` fills the context: `createContext: async () => ({ user: await findUser(req) })`. `findUser` is your own function, and usually reads a cookie. In a test without a user, `addFood` answered with `401`. Whether this person may fill this fridge is [a second question](/javascript/trivia/authentication-vs-authorization).

## tRPC in Next.js: when you need it, and when not

tRPC helps most when components in the browser load a lot themselves: a list that refreshes, a search while you type, the same data in many places. Often something smaller is enough:

- **A server component** runs on the server, so it can read the data directly from its source. If only server components need the list, you do not need a procedure at all. If you already have one, `appRouter.createCaller(…)` calls it without HTTP.
- **A server action** is a server function that a form in the browser can call. From a form it gets a `FormData`, whose fields TypeScript does not know. Check its input too, because anyone can send a request. React's documentation does not recommend server actions for loading data.
- **A plain route handler** fits files, and addresses that others call, such as a payment service that reports a payment.

# Common Pitfall

- **"tRPC is a new protocol."** It is a library, and the requests above are ordinary HTTP. `curl` can send them too.
- **"The types replace the check of the input."** Anyone who can reach the address can send a request without your client. In a test, the schema refused `portions` as the text `"2"`. A procedure that only names a TypeScript type, `.input((value: NewFood) => value)`, let it through, and `portions + 1` became `"21"`.
- **"GraphQL is always faster."** It can save requests and fields. But the server still has to load everything, and a list can cost one more database query for each entry (the N+1 problem).
- **Offering tRPC as a public API.** Partners who do not write TypeScript get addresses and errors that nobody described for them. Give them REST with an OpenAPI file.
- **One router file for everything.** Give each area its own file and its own router, and join them: `t.router({ food: foodRouter, fridge: fridgeRouter })`. The call becomes `trpc.food.list.query(…)`, and the address `/api/trpc/food.list`. In a running app, this is a rename too: see the next point.
- **Renaming a procedure in one step.** TypeScript shows every call in your code that has to change. It cannot see the tabs that people opened before the release. In a test, such a tab still called the old name and got a `404` with `No procedure found on path "addFood"`. Release the server with both names first, `t.router({ putFoodIn, addFood: putFoodIn })`, and then the new form. Remove the old name when the server log no longer shows it. A new required input field also breaks old tabs, so make it optional first.
- **Letting raw errors out.** The text of an ordinary `Error` reaches the browser, in production too. In a test, that was `connect ECONNREFUSED 10.0.0.12:5432`, the address of a database. Catch such errors, or replace the text in `errorFormatter`, an option of `initTRPC.create()`.

# Follow-Up

**"Do you need Next.js or React for it?"** No. tRPC can also run in Express, Fastify, plain Node and others. The client is ordinary TypeScript, so an Angular or Vue app can use it in the same way.

**"Do you need TanStack Query as well?"** Not for one list. In bigger apps it is common: it keeps the answers, shares them between components and can load them again after a change.

**"What happens to a `Date`?"** JSON has no dates, so the browser gets a string such as `2026-12-24T09:00:00.000Z`. On the client, the type is `string` too. If you want a `Date` again, both sides need a **transformer** that packs and unpacks such values, for example superjson.

**"How do you test a procedure?"** Call it with `createCaller`, once with a good input and once with a bad one. With `portions: 0`, the caller throws a `TRPCError` with the code `BAD_REQUEST`.

**"How do you let a CDN keep a query?"** Set the header `Cache-Control: s-maxage=60` in `responseMeta`, an option of `fetchRequestHandler`. Then a CDN may keep the answer for 60 seconds. Do it only for answers that are the same for everyone, never for errors or personal ones.

# Takeaway

tRPC lets your own frontend call functions on your own server, normally over ordinary HTTP. The types help while you write the code. While the app runs, a schema has to check what arrives, and old tabs still need the old names. For callers you do not control, take REST or GraphQL.

# Incident Card

**It Works After a Reload.** A team renames the procedure `addFood` to `putFoodIn` and changes the form in the same commit. TypeScript finds no error, and all tests pass. After the release, some people read "Not saved. Try again." when they add food. The server log shows `404` for `/api/trpc/addFood`. Once they reload the page, it works. What do you do first?

- Let the router answer to `addFood` too, next to `putFoodIn`. The open pages still run the code from before the release. (correct)
- Build the client again and release it once more. Some people got a client with the old types, and those no longer fit the new router.
- Tell the browser not to keep answers from `/api/trpc`. It saved the failed answer and shows it again until the page is loaded anew.

Not quite. An open page keeps the code that it has loaded, so a new build does not reach it. The types are not in that code at all. The 404 stands in the server log, so the request did reach the server, and no saved answer was shown. The old code asks for a name that the router no longer has. Reread Common mistakes.
