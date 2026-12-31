---
title: "What is a monorepo, and how do you structure and upgrade one?"
slug: "web-monorepo"
family: "trivia"
tech: "javascript"
audience: "Frontend and lead candidates who are asked how they would structure a frontend monorepo, what is hard about it, or how they bring a new major version of React into one"
intent: "Say in half a minute what a monorepo is and what it costs, draw its folders and import rules, find what a change affects, and explain an upgrade of React in twelve packages step by step."
target_words: 2600
primary_keyword: "frontend monorepo"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. js-npm-versions-and-lockfile explains ranges, the lockfile and peerDependencies, js-structure-new-repository the folders of one app and when to add workspaces, web-take-over-legacy-app the order of work in one old app. This page links all three and repeats none."
  - "Everything that the page prints was printed by a run on 2026-12-31 with Node.js 22.24.0, npm 10.9.9, pnpm 10.28.0, ESLint 10.16.0, React 18.3.1 and 19.3.1, Vite 7.3.6 and Chromium 159. The repository of the page was built from the code blocks of the page. The other code (formatPrice, the four tests, the second package.json files) follows the description on the page."
  - "React came from a small registry on the same machine, filled with copies that were already on its disk. The switch in one command and npm dedupe gave the same result with npm 11.21.3, which ran on Node.js 24.24.0. Editing the two package.json files by hand and running npm install left React 18.3.1 at the top too. npm update react also repaired it, and so did a peer range of only ^19.0.0 in design, with warnings."
  - "The page shows first the case in which all apps move at once. When only the office tool moves, React 18.3.1 stays at the top and the office tool is broken. After node_modules and the lockfile are deleted, npm puts 19.3.1 at the top and the shop is broken. If only one of the two is deleted, React 18.3.1 stays at the top. This was seen in Node.js, in the build of Vite and in a bundle of esbuild 0.28.1, with npm 10.9.9. resolve.dedupe in Vite and an alias to the app's own react and react-dom in esbuild repaired both states. resolve.alias of webpack 5.105.2 did the same. With pnpm 10.28 and without the setting injected, the app on React 18 was the broken one. With injected, both builds worked. In pnpm the setting is dependenciesMeta, then the package, then injected: true."
  - "Why the dev server works: Vite 7 prepares react once and hands this copy to every import of that name. This was seen in two runs, one with both apps switched and one with one app. It was not tried with Vite 8 or another bundler."
  - "defaultProps: the euro sign was lost with the automatic JSX runtime of React 19.3.1. With React.createElement it is still there. That is why the page says 'in JSX'. React 18.3.1 warned about it."
  - "ESLint's no-restricted-imports compares the text of static imports. import(), require(), ../office/label.js inside apps/shop and a circle of two packages are not found. This was run. ESLint reads .jsx and .tsx files only if the config names them. That the rule of Nx knows the projects and finds circles was read in search excerpts of nx.dev."
  - "Why React 18.3.1 stays at the top: with react alone in the lab, npm did move 19.3.1 to the top. With react-dom it did not, and a second npm install changed nothing. So the old react-dom probably holds it. The page only says what was seen. With react ^18.3.1 under devDependencies or dependencies of design, npm dedupe left 18.3.1 in the tree."
  - "In Node.js, React 18.3.1 logs Invalid hook call with console.error and then throws the TypeError. With NODE_ENV=production only the TypeError is there."
  - "@vitejs/plugin-react 4.7.0 sets resolve.dedupe for react and react-dom itself, and the broken build worked with it. With 5.2.0 it was empty. Both were run with Vite 7.3.6."
  - "pnpm 10.28: with * instead of workspace:* it asked the registry. A library that only the top package.json lists can be imported in every package. With injected, a changed line in the same file reached the copy at once, a replaced file and a new file only after pnpm install. The command with [origin/main] was run in a clone with a branch. A clone without origin/main stops with an error."
  - "npm links every workspace at the top of node_modules, also when a range does not fit. The app with the other range gets a copy of its own under apps/office/node_modules."
  - "Quiz: run with npm 10.9.9 and an old @pottery/design 1.4.0 in the local registry. npm install and npm ci both gave the office tool the published version, without a warning. After the range was corrected, npm ci alone ended without an error and changed nothing. npm install changed the lockfile and left the old copy on the disk, and npm ls called it invalid. npm ci after it, or a second npm install, removed the copy. npm 11.21.3 did the same. A relative import would show the new button too, but its reason is wrong: the shop imports by name and has the new button."
  - "Only yarnpkg.com and geeksforgeeks.org could be opened from the work machine. docs.npmjs.com, react.dev, pnpm.io, nx.dev, turborepo.dev, vite.dev, docs.github.com and git-scm.com are blocked there. The npm documentation was read from the copy inside npm 10.9.9, pnpm's from its own help. These statements rest on search excerpts: 18.3 is 18.2 with warnings and the React team offers codemods (react.dev), --affected, the shared cache, undeclared environment variables, and packages that deliver source or a build (turborepo.dev), affected, import rule, cache and migrate of Nx 24 (nx.dev), single version policy (nx.dev), code owners and merge queue (docs.github.com), Changesets (README)."
  - "The workspaces page of yarnpkg.com describes Yarn 6, which is a preview, and calls Yarn 4 the stable version. The page on constraints speaks of Yarn 4. That Yarn has a command for the affected packages (workspaces foreach with --since and --recursive) was read on yarnpkg.com. Yarn 1.22 was run: it does not know workspace:*."
  - "From general knowledge, not from a source: the order of the seven steps, who leads and who repairs, and when to choose several repositories."
  - "The partial clone and the sparse checkout were run with Git 2.43. In such a clone, npm ci worked, and npm install took the missing app out of the lockfile."
  - "Internal links point to free pages only: js-structure-new-repository, js-npm-versions-and-lockfile, web-take-over-legacy-app. The follow-up about module federation was cut after the readers, because the page does not need the word."
search_intent: "A frontend candidate wants to answer what a monorepo is, how to structure one with apps and packages, how it compares with several repositories, what is hard about it, and how to upgrade React in it."
reader_promise: "You can say in half a minute what a monorepo gives and costs, draw the folders and the import rules, and explain how you would bring twelve packages to a new major version of React without a second copy of it."
unique_angle: "A small repository was really built and broken: a change passes its own test and breaks another app, and an upgrade of all apps in one command still leaves two versions of React, which only the finished build shows."
what_this_adds_beyond_basics: "What lists of pros and cons leave out: why the changed package can pass while another app breaks, when an app gets an old copy and not the folder, why both apps on React 19 can still load React 18, and why the dev server hides it."
competitor_query: "frontend monorepo interview questions monorepo vs polyrepo upgrade react in a monorepo"
competitor_review_file: "content-reviews/trivia/javascript/web-monorepo.json"
competitor_takeaways:
  - "The Nx documentation compares monorepo and polyrepo as a decision about the organization: who may read what, who owns what, and whether teams want the same versions."
  - "techinterview.org gives a candidate a layout with apps and packages, two ways to version packages, Turborepo next to Nx, and a list of reasons against a monorepo."
  - "GeeksforGeeks explains the idea in few words, names four tools and lists the steps from an empty folder to Turborepo."
competitor_gaps:
  - "None of the three shows a change that passes the tests of its own package and breaks an app."
  - "None of the three says how to bring a new major version of React into many packages, or what two copies of it look like."
  - "The GeeksforGeeks page names no rule for imports, no owner of a package and no disadvantage except that a large monorepo is hard to manage."
sources:
  - "https://docs.npmjs.com/cli/v11/using-npm/workspaces"
  - "https://docs.npmjs.com/cli/v11/commands/npm-dedupe"
  - "https://pnpm.io/workspaces"
  - "https://pnpm.io/filtering"
  - "https://yarnpkg.com/features/workspaces"
  - "https://yarnpkg.com/features/constraints"
  - "https://yarnpkg.com/cli/workspaces/foreach"
  - "https://turborepo.dev/docs/reference/run"
  - "https://turborepo.dev/docs/crafting-your-repository/caching"
  - "https://turborepo.dev/docs/core-concepts/internal-packages"
  - "https://nx.dev/docs/features/ci-features/affected"
  - "https://nx.dev/docs/features/enforce-module-boundaries"
  - "https://nx.dev/docs/concepts/decisions/dependency-management"
  - "https://react.dev/blog/2024/04/25/react-19-upgrade-guide"
  - "https://react.dev/warnings/invalid-hook-call-warning"
  - "https://vite.dev/config/shared-options"
  - "https://eslint.org/docs/latest/rules/no-restricted-imports"
  - "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners"
  - "https://git-scm.com/docs/git-sparse-checkout"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has several forms: how you would structure the code in a frontend monorepo, what is hard about working in one, or how you bring a new major version of React into it.

# Short Answer

A **monorepo** is one repository with several apps in it, and with the packages that these apps share. One pull request can change a package and every app that uses it.

- **Structure:** `apps/` has what goes live, `packages/` has what the apps share. Apps import packages. A package never imports an app, and an app never imports another app. A tool checks this.
- **Cost:** more tooling. CI must find out what a change affects, and test only that. All packages share one lockfile, so pull requests often conflict there.
- **Big upgrade:** prepare the packages one by one in small pull requests. Then switch all apps in one small pull request, and check that only one version of React is left.

A monorepo is not one big app. Each app is still built and released on its own.

# Deeper Explanation

## How to structure a frontend monorepo

A plant nursery has a shop for customers, and an office tool with which five colleagues print labels. Both show prices in the same way:

```text
plants/
  package.json        # says where the packages are
  package-lock.json   # one lockfile for all
  apps/
    shop/             # the site for customers
    office/           # the tool for colleagues
  packages/
    design/           # shared components, such as buttons
    prices/           # shared functions for prices
```

The `package.json` at the top turns the folders into **workspaces**. This is npm's word for packages that live in one repository:

```json
{
  "name": "plants",
  "private": true,
  "workspaces": ["apps/*", "packages/*"]
}
```

Each app and each package has a `package.json` of its own. This is the one in `apps/office`:

```json
{
  "name": "@plants/office",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": { "test": "node test.js" },
  "dependencies": { "@plants/design": "*" }
}
```

`@plants/` is a prefix for our own packages. `private` stops npm from publishing the package, and `*` accepts every version. Now `npm install` downloads nothing. It puts links into `node_modules`, and `npm ls` prints them as arrows. `deduped` marks a package that the tree shows in another place too. We cut the first line, the path of the folder:

```text
├─┬ @plants/design@1.0.0 -> ./packages/design
│ └── @plants/prices@1.0.0 deduped -> ./packages/prices
├─┬ @plants/office@1.0.0 -> ./apps/office
│ └── @plants/design@1.0.0 deduped -> ./packages/design
├── @plants/prices@1.0.0 -> ./packages/prices
└─┬ @plants/shop@1.0.0 -> ./apps/shop
  └── @plants/design@1.0.0 deduped -> ./packages/design
```

So `@plants/design` is the folder `packages/design` itself and not a copy. A change in it is in the code of both apps at once, and nobody has to publish a version.

**An app gets the folder only if the version of the folder fits its range.** If it does not fit, npm gives this app a copy from the registry, the server that it downloads packages from. If no copy there fits, the install stops with an error.

pnpm and Yarn (from version 2) know the range `workspace:*`, which accepts only the folder. pnpm 10 needs it by default, and wants the list of folders in `pnpm-workspace.yaml`. npm 10 and 11 stop with an error when they read it.

**Does a shared package deliver source or a build?** With source, the bundler of each app compiles it. A change shows up in the dev server at once, and nothing has to be built first. With a build, the package is compiled once, before the apps, and a cache can keep the result. We would start with source. A package that you publish usually needs a build.

## Who may import whom

- **Apps import packages.** What two apps need moves into a package.
- **A package never imports an app,** and an app never imports another app. Otherwise you cannot build and test one without the other.
- **No circles.** `design` imports `prices`, so `prices` must not import `design`.
- **Only through the front door.** The line `"exports": "./index.js"` in the `package.json` of `design` makes `index.js` the only file that others can import by the package's name.

A tool has to check these rules. npm does not: it links all packages into one `node_modules`, so `prices` can import `@plants/office/label.js` without listing it. This part of an ESLint config stops imports from an app, and paths into a package:

```javascript
// eslint.config.mjs
export default [
  {
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['@plants/shop', '@plants/office', '**/apps/**', '**/packages/**'],
          message: 'Import a package by its name, and never an app',
        }],
      }],
    },
  },
];
```

The rule reads only the text of a static import. `import('@plants/office')` gets through, and so does `../office/label.js` in a file of the shop. It does not find circles either. Nx has a rule that knows the projects and finds circles.

# Example

## Example: one change, and which tests must run

`priceTag` returns text here, to keep the example short:

```javascript
// packages/design/index.js
import { formatPrice } from '@plants/prices';

export function priceTag(plant) {
  return `${plant.name}: ${formatPrice(plant.cents)}`;
}

// apps/office/label.js
import { priceTag } from '@plants/design';

// The label printer needs the name and the price on two lines
export const [name, price] = priceTag({ name: 'Fern', cents: 1250 }).split(': ');
```

Somebody wants `Fern for 12.50 €` in the shop, so they change the text in `design`, and its test. The option `-w` runs a script in one package only:

```bash
npm test -w @plants/design
npm test -w @plants/office
```

Without the lines that npm adds, the first command prints this:

```text
design: ok
```

The second one stops with an error:

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
+ actual - expected

+ undefined
- '12.50 €'
```

The new text has no `: `, so `split` finds only one part, and `price` is `undefined`. So CI has to test the changed package **and everybody who uses it**, also through another package. These are the **affected** packages.

A tool asks git which files changed. Then it reads every `package.json` to see who uses whom, and follows these links backwards:

*Which tests must run after a change. The first three rows are the answer of pnpm 10.28, the last one is our advice.*

| Change in | Test |
|---|---|
| `prices` | `prices`, `design`, `shop`, `office` |
| `design` | `design`, `shop`, `office` |
| `office` | `office` |
| A file at the top, such as the lockfile | Everything, to be safe |

npm has no command for this: `npm test --workspaces` tests everything. pnpm, Yarn, Turborepo and Nx have one. In pnpm it is `pnpm --filter "...[origin/main]" test`. The brackets mean "changed since the main branch", and the three dots add everybody who uses it.

## Monorepo vs polyrepo

A **polyrepo** is the opposite: each app and each shared package has a repository of its own.

*One change in a shared package, and what follows from it.*

| Question | Monorepo | Polyrepo |
|---|---|---|
| `design` changes, and two apps use it. How many pull requests? | One | One for `design`, then a new version, then one for each app |
| Which `design` does an app use? | Usually the one in the same commit | The version it updated to last. Two apps can differ for months |
| What if the change is wrong? | It can break both apps at once, so the tests must stop it | It reaches an app only when that app updates |
| What does CI need? | A list of what is affected, and soon a cache | Little, but shared packages usually need a registry |

**Use a monorepo if** the apps share code that often changes together, and the teams can agree on the same tools.

**Think twice if** one of these is true:

- There is one app and nothing to share. Then [folders in one package](/javascript/trivia/js-structure-new-repository) are enough.
- The teams share no code and no plans.
- Many people may see only a part of the code, for example agencies.
- Nobody has time to look after the tooling.

## How do you upgrade React in a monorepo?

The nursery has grown. Two apps and ten shared packages use React 18, and all twelve should move to React 19:

*Three ways to bring twelve packages to a new major version.*

| Way | Good | Bad |
|---|---|---|
| Everything in one branch | No package has to work with both versions | The branch lives for weeks, while others change the same files |
| One app after the other | Small steps | Two versions of React for weeks: an app can load both, and the packages must work with both |
| Prepare one by one, then switch together | Small steps, and the repository has one version of React at any time | For some weeks, the packages must work with both versions. One app that is not ready stops the switch |

We would take the third way:

**1. Look, and write down numbers.** `npm ls react` shows who uses which version. Note today's numbers: errors in the browser, size of the JavaScript, loading time, minutes in CI.

**2. Go to React 18.3 first.** It works like 18.2, but it warns about things that React 19 changes. One example is `defaultProps` on a function component. React 19 ignores it in JSX: in our test, `12.50 €` became `12.50`, without any error.

**3. Repair one package at a time.** Each one gets a small pull request, and it goes live with React 18. A shared package lists React under `peerDependencies`, which means "the app brings it". There it accepts both versions: `"peerDependencies": { "react": "^18.3.0 || ^19.0.0" }`. React never belongs in its `dependencies`, or an app can get a second copy. A second job in CI installs React 19 instead, runs `npm dedupe` (the next section says why), tests everything, and opens the finished apps. For work that repeats, use a **codemod**, a script that rewrites code. The React team offers some for this upgrade.

**4. Write an adapter** where no code works with both versions. This is a small package of your own, and the others import from it. At the switch, only this package has to change. For React 18.3 and 19 you rarely need one.

**5. Switch in one small pull request.** It changes `react` and `react-dom` in every `package.json` that installs them, also under `devDependencies`. The lockfile, the adapter and, with TypeScript, the two `@types` packages change too. Nothing else belongs in it. Run `npm dedupe` here too.

**6. Release one app at a time.** The office tool goes first, because five colleagues can call you. Then the shop follows, for a few visitors first if your hosting can do that. Compare the numbers from step 1. Do not wait long: the next urgent repair of the shop goes live with React 19 too.

**7. Keep the way back open, then clean up.** If the errors go up, put the last build online again, then revert the pull request. This works only as long as no code needs React 19. So wait a week or two before you use its new features. Then the old range, the adapter and the second job in CI can go.

A **feature flag**, a switch in the running app, can turn off a part that you rewrote in step 3. It cannot turn React 19 back into 18.

**Who does the work, and what if somebody is not ready?** One team leads. It keeps a list with an owner and a date for each package, and repairs the shared ones. The owners repair their own apps. If a library from outside does not accept React 19, update it while you are still on 18, or replace it. If an app misses the date, move the switch, or let this app stay on 18 for a short time, with a new date.

## The trap: two copies of React

We tried step 5 with two apps and `design`, in npm 10.9 and 11.21:

```bash
npm install react@19 react-dom@19 -w @plants/shop -w @plants/office
```

npm printed no warning. But `npm ls react` still showed two versions. The tree says who uses which copy, and not where the copy is (first line cut):

```text
├─┬ @plants/design@1.0.0 -> ./packages/design
│ └── react@18.3.1
├─┬ @plants/office@1.0.0 -> ./apps/office
│ ├─┬ react-dom@19.3.1
│ │ └── react@19.3.1 deduped
│ └── react@19.3.1
└─┬ @plants/shop@1.0.0 -> ./apps/shop
  ├─┬ react-dom@19.3.1
  │ └── react@19.3.1 deduped
  └── react@19.3.1
```

React 18.3.1 was at the top, in `plants/node_modules`, and `design` accepts both versions. npm left this copy there and gave each app a React 19 of its own. A second `npm install` changed nothing.

Which copy does `design` find? `node_modules/@plants/design` is a link, and tools follow it to the real folder first. From `packages/design`, they go up folder by folder and look for `node_modules`. They find React 18 at the top, and never pass the folder of an app. This is a component in `design`:

```jsx
import { useState } from 'react'; // React 18.3.1

export function AmountPicker() {
  const [amount, setAmount] = useState(1);
  return <button onClick={() => setAmount(amount + 1)}>{amount} plants</button>;
}
```

The app draws the page with React 19, and the button calls `useState` of React 18. That React is not drawing anything, so the call fails. We saw this:

- **A test in Node.js** printed `Invalid hook call` and three possible reasons. Here it was the third: "You might have more than one copy of React in the same app". Then it stopped with `TypeError: Cannot read properties of null (reading 'useState')`.
- **The finished build** of Vite 7.3 showed an empty page, and only the `TypeError`.
- **The dev server** of Vite worked. There, the app and `design` got the same copy.

With version 4.7 of Vite's React plugin, the build worked too. Version 5.2 does not help.

**`npm dedupe` repaired it.** This command looks for packages that are there twice, and puts one fitting copy at the top for all. After it, there was only 19.3.1, and both builds worked. It cannot help while one `package.json` still asks for React 18. Read what it changed in the lockfile, look at `npm ls react`, and open the finished build before you release it.

**If one app has to stay on React 18 for a while,** both versions are needed, and `npm dedupe` cannot help. The peer range does not help either. It says which versions are fine, and not which copy is found.

We moved only the office tool to React 19, and it broke. Then, as a test, we deleted `node_modules` and the lockfile and installed again. Now `design` found React 19 at the top. So the shop, still on React 18, broke, although nobody had changed it. The bundler of each app has to take the app's own copy. In Vite, one setting does it:

```javascript
// add this to the vite.config.js of each app
export default {
  resolve: { dedupe: ['react', 'react-dom'] },
};
```

In webpack 5, `resolve.alias` did the same. A test that runs without a bundler reads neither of them. pnpm has the setting `injected`: the app gets its own copy of `design`, which finds the React of this app.

## What is hard about working in a monorepo?

*Seven problems, each with the usual answer.*

| Problem | Usual answer |
|---|---|
| CI gets slow | Test only what is affected, and keep results in a cache, so that the same files are not tested twice |
| One red test on the main branch stops everybody | Revert first, repair later. To prevent it, a merge queue tests each pull request together with those that wait before it |
| Nobody knows who decides | A `CODEOWNERS` file names a team for each folder. GitHub asks it for a review, and a branch rule can make this a must |
| Everything needs one package, so each change in it tests everything | Split it by topic, and move what only one app needs into that app |
| Versions and releases | Packages that only your own apps use can stay at 1.0.0. For published ones, a tool such as Changesets raises the versions and writes the changelog |
| Everybody can read everything | Put secret code into a repository of its own |
| The clone gets big | `git clone --filter=blob:none --sparse`, then `git sparse-checkout set apps/shop packages`. Install there with `npm ci`: in our test, `npm install` took the missing app out of the lockfile |

## npm, pnpm and Yarn workspaces, Turborepo and Nx

A package manager links the packages. Turborepo and Nx sit on top and run the scripts.

- **npm workspaces** (tried with 10.9 and 11.21): links, one lockfile, and a script in one package or in all.
- **pnpm workspaces** (tried with 10.28): by name, a package finds only what it lists itself, or what the top `package.json` lists. So `prices` cannot import `@plants/office`. A library that forgot to list something can break.
- **Yarn workspaces** (documentation, Yarn 4): also `workspace:*`, and constraints, for example the same React in all `package.json` files.
- **Turborepo** (documentation, 2.11): runs scripts in the order that you describe, and keeps their results in a cache that a team can share. `turbo run test --affected` tests the affected packages.
- **Nx** (documentation, 24): does the same, with `nx affected -t test`. It also has `nx migrate`, which updates packages and can change your code for them.

Start with the workspaces of the package manager that you have. Add Turborepo or Nx when CI gets slow.

# Common Pitfall

- **Imports like `../../packages/design/index.js`.** They go around `exports`, and the app does not list `design`. In our test, pnpm then did not count the office tool as affected.
- **A cache that knows too little.** If a build reads an environment variable that the cache was not told about, you can get the result of another environment.

# Follow-Up

**"Must all packages use the same version of everything?"** For React, yes, at least inside one app. Many teams want this for every library, a **single version policy**. Then nobody has to compare [ranges](/javascript/trivia/js-npm-versions-and-lockfile), but one slow package can hold up an update for all.

**"How do you start an upgrade in an old app without tests?"** With tests for the flows that earn money. [Taking over a legacy app](/javascript/trivia/web-take-over-legacy-app) shows the order.

# Takeaway

Apps at the top, shared packages below, and imports in one direction only. Test what a change affects, not only what it touches. For a new major version, prepare in small steps, switch once, and check that one copy is left.

# Incident Card

**The New Button in the Pottery Shop.** A pottery studio has a shop, an office tool and the package @pottery/design in one repository, with npm workspaces. A partner uses the package too, so its versions are also published. One pull request gives the button a new look, raises @pottery/design from 1.4.0 to 2.0.0 and sets the range ^2.0.0 in the shop. After the release, the shop has the new button, and the office tool has the old one. Nothing failed, and a build on an empty machine, without any cache, gives the same result. What do you change?

- The office tool still asks for ^1.4.0, so npm takes the published 1.4.0 and not the folder. Set ^2.0.0 there too. (correct)
- None of the files in the office tool changed, so its old result came out of the cache. Clear the cache and release the office tool again.
- An import by name always gives an app a copy, and this copy is old. Import the button from ../../packages/design, so that the office tool reads the folder.

Not quite. A build without any cache gave the same result. And the shop imports by name too, but it has the new button. What differs is the range: 2.0.0 does not fit ^1.4.0, so npm gives the office tool a copy from the registry and not the folder. A path into packages would only hide this use from the tools. After the correction, run npm install and then npm ci. In our test, npm install changed the lockfile but left the old copy on the disk, and npm ci alone changed neither. Reread How to structure a frontend monorepo.
