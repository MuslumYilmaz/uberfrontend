---
title: "How do npm versions work: ^, ~ and the lockfile?"
slug: "js-npm-versions-and-lockfile"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates, often in their first years, who have to explain a caret in package.json or say how their project keeps its packages up to date"
intent: "Say in half a minute what the ranges and the lockfile do, name the command for each kind of update, and explain how a team brings in a major version or a security fix."
target_words: 1800
primary_keyword: "caret vs tilde in package.json"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-27 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because every frontend project with npm has these two files, whatever the framework."
  - "Every command on the page was run on 2026-12-27 in new, empty folders with npm 10.9.9, 11.21.3 and 12.2.3, Node 22.24.0 and --ignore-scripts. All three gave the versions, files and blocks that the page shows. Only min-release-age needs npm 11 or 12. npm ci prints more lines around the one that is shown."
  - "What npm outdated and npm audit print changes when deepmerge, cookie or the advisory change, so the page names the day of the test. Run both again before the next update of the page. Versions 1.4.2 and 0.4.2 were chosen because the ranges behind them have been closed for years."
  - "Also run, without output on the page: a library with a lockfile (npm pack, then an app that installs it), merges in Git with a conflict in the lockfile (different packages, the same package, the lockfile deleted, a rebase), peers with an own small plugin and with react (lockfile only, nothing installed), two packages in one update and one package by name, npm audit with and without --omit=dev, npm ls and overrides with cookie-parser 1.4.6, npm update for a package of a package (minimist below mkdirp 0.5.5), a wrong checksum in the lockfile (EINTEGRITY), two versions of deepmerge in one folder and in one esbuild bundle, a devDependency that ends up in a bundle, and the story of the quiz on two dates with --before."
  - "min-release-age was run with npm 11.21.3 and 12.2.3. npm 10.9.9 ignores the line without a warning. The page advises the exclude line and not --min-release-age=0, because the next plain npm update takes the young version away again. The first versions with these settings, npm 11.10 and 11.17, come from the packages @npmcli/config 10.6.0, 10.7.0, 10.10.0 and 10.11.0. That npm 12 blocks install scripts was read in its documentation on npm approve-scripts. No script was run."
  - "docs.npmjs.com and semver.org could not be opened from the work machine. The npm documentation was read from the copy that ships inside npm (10.9.9, 11.21.3 and 12.2.3), and the rules for ranges in the README of the semver package 7.8.6. Of semver.org only a search excerpt was seen: version 0 is for first development, and anything may change."
  - "Two sentences rest on search excerpts only: Dependabot opens one pull request for each dependency by default (docs.github.com), and harmful versions are mostly removed from the registry within hours (release notes of pnpm 10.16)."
  - "The sentence on TypeScript was checked with one file: 5.4.5 accepts it, 5.9.3 reports TS2872. That a new Angular project lists TypeScript with a tilde was read in the template of @schematics/angular 21.2.24."
  - "npm-shrinkwrap.json, the one lockfile that a library could publish, is not mentioned. npm 12 no longer reads it."
  - "Internal links point to free pages only: js-structure-new-repository and js-unit-vs-integration-testing. js-resolve-package-exports and web-app-several-languages do not fit and are not linked."
search_intent: "A frontend candidate wants to know what ^ and ~ allow, what the lockfile adds, how npm install and npm ci differ, and how a team updates packages without breaking the app."
reader_promise: "You can say in half a minute how npm picks a version, name the command for each kind of update, and explain why a forced fix can break an app that worked."
unique_angle: "One folder with two real packages goes through every command. The versions, files and messages on the page are what npm printed on 27 December 2026."
what_this_adds_beyond_basics: "What a list of commands leaves out: a caret that accepts nothing newer, an install by name that stays inside the old range, a library whose lockfile nobody gets, a major version that changes a result without an error, and a forced fix that removes the function the app calls."
competitor_query: "caret vs tilde in package.json"
competitor_review_file: "content-reviews/trivia/javascript/js-npm-versions-and-lockfile.json"
competitor_takeaways:
  - "The npm documentation shows caret, tilde and a caret below version 1 with one invented package and its list of versions, and explains what npm update does when two packages want different ranges."
  - "The README of semver, the package npm uses for ranges, has the exact limits of every form, such as x-ranges, hyphen ranges, prereleases and missing numbers."
  - "The Node.js introduction to npm walks a beginner from the first install to scripts in three minutes and explains the short flags."
competitor_gaps:
  - "The page of the npm documentation on npm update names the lockfile only in its list of options, and says nothing on how to bring in a new major version or on what can break."
  - "The README of semver explains ranges for people who call the package from code. It mentions neither package.json nor the lockfile."
  - "The Node.js page explains neither the caret nor the tilde, and does not mention the lockfile, npm ci, npm outdated or npm audit."
sources:
  - "https://docs.npmjs.com/cli/v11/configuring-npm/package-json"
  - "https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json"
  - "https://docs.npmjs.com/cli/v11/commands/npm-install"
  - "https://docs.npmjs.com/cli/v11/commands/npm-ci"
  - "https://docs.npmjs.com/cli/v11/commands/npm-update"
  - "https://docs.npmjs.com/cli/v11/commands/npm-outdated"
  - "https://docs.npmjs.com/cli/v11/commands/npm-audit"
  - "https://docs.npmjs.com/cli/v11/using-npm/config"
  - "https://semver.org/"
  - "https://www.npmjs.com/package/semver"
  - "https://nodejs.org/learn/getting-started/an-introduction-to-the-npm-package-manager"
  - "https://docs.github.com/en/code-security/tutorials/secure-your-dependencies/optimizing-pr-creation-version-updates"
  - "https://pnpm.io/blog/releases/10.16"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question has two forms. Someone points at a `^` in `package.json` and asks what it means, or asks how your last project kept its packages up to date. The follow-ups go to the lockfile, to the pipeline and to the update that broke something.

# Short Answer

An npm project keeps its versions in two files. `package.json` has the ranges you **accept**: `^1.4.2` takes newer versions below 2.0.0, and `~1.4.2` only new patches such as 1.4.4. The lockfile, `package-lock.json`, has the exact versions you **use**. Commit both, and everyone who runs `npm ci` gets the same packages.

To update, `npm outdated` shows what is new for the packages in `package.json`. `npm update` takes the newest versions that the ranges accept, and never goes past them. A new major version gets a pull request of its own: read the authors' changelog, then run `npm install name@latest`. Run the tests after every update.

# Deeper Explanation

## Caret vs tilde in package.json

By convention, npm packages follow semantic versioning, **semver** for short. In `1.4.2`, the 1 is the major version, the 4 the minor and the 2 the patch. A new version raises one of them:

- **Patch,** `1.4.3`: a bug is fixed.
- **Minor,** `1.5.0`: something is new, and old code keeps working.
- **Major,** `2.0.0`: code that uses the package may have to change.

Each number counts on its own, so `1.10.0` is newer than `1.9.0`. The sign in front of a version says how far npm may go: the caret `^` allows a new minor or patch, the tilde `~` only a new patch. Such an entry is called a **range**. Here are four, for two small packages: deepmerge joins two objects, and cookie reads and writes cookies.

*Each row was installed into an empty folder on 27 December 2026. The newest versions that day were deepmerge 4.3.1 and cookie 2.0.2.*

| In package.json | What npm may install | What it installed |
|---|---|---|
| deepmerge `^1.4.2` | 1.4.2 and newer, below 2.0.0 | 1.5.2 |
| deepmerge `~1.4.2` | 1.4.2 and newer, below 1.5.0 | 1.4.4 |
| deepmerge `1.4.2` | Only 1.4.2 | 1.4.2 |
| cookie `^0.4.2` | 0.4.2 and newer, below 0.5.0 | 0.4.2 |

**The last row is the trap.** The caret never changes the first number that is not 0. In `1.4.2` that is the 1, in `0.4.2` it is the 4. So `^0.4.2` accepts the same versions as `~0.4.2`, and `^0.0.3` accepts nothing but 0.0.3. The reason: version 0 means that a package is still in its first development, and many authors then raise the middle number when something breaks.

A range also trusts the authors. npm does not check whether a minor version really breaks nothing. TypeScript, for example, can report an error after a minor update in code that passed before. A new Angular project lists it with `~`, so only patches come in.

# Example

## Example: one folder, two packages

A new folder gets the same two packages. The command asks for old versions, so that there is something to update:

```bash
mkdir shop && cd shop
npm init -y
npm install deepmerge@1.4.2 cookie@0.4.2
```

`package.json` now has two ranges. The command named exact versions, and npm still wrote a caret. With `--save-exact`, it leaves the caret out.

```json
"dependencies": {
  "cookie": "^0.4.2",
  "deepmerge": "^1.4.2"
}
```

`package-lock.json` has what npm really installed. This is the entry for deepmerge:

```json
"node_modules/deepmerge": {
  "version": "1.4.2",
  "resolved": "https://registry.npmjs.org/deepmerge/-/deepmerge-1.4.2.tgz",
  "integrity": "sha512-6nBV4+/HglUpCu9vkuG/dufqT/9rOQpiT5cqi7yTdF/1iAKuXdnBUZWh906U/jlrco6ALWuGmlkURAMJudKH1w==",
  "license": "MIT",
  "dependencies": {
    "is-mergeable-object": "~1.0.3"
  },
  "engines": {
    "node": ">=0.10.0"
  }
}
```

It holds one exact version, the address of the file and a checksum, `integrity`. The address leads to the registry, the server that npm installs from. If the downloaded file does not match the checksum, npm stops with an error. The other lines are copied from deepmerge's own `package.json`. It asks for `is-mergeable-object`, a package that is not in yours. The lockfile has an entry for that one too, with version 1.0.3.

`npm outdated` compares the packages in your `package.json` with what exists:

```text
Package    Current  Wanted  Latest  Location                Depended by
cookie       0.4.2   0.4.2   2.0.2  node_modules/cookie     shop
deepmerge    1.4.2   1.5.2   4.3.1  node_modules/deepmerge  shop
```

**Current** is what you have. **Wanted** is the newest version that the range accepts. **Latest** is the one that its authors mark as current, usually the highest number that is not a beta. cookie shows the trap again: Wanted stays at 0.4.2, although 2.0.2 exists.

## package.json vs package-lock.json

On that day, `^1.4.2` could already mean 1.5.2. The folder still kept 1.4.2 until a command moved it:

*Each row starts from the folder above, with deepmerge 1.4.2.*

| You run | deepmerge afterwards | What changes in the two files |
|---|---|---|
| `npm install` | 1.4.2 | Nothing. The lockfile fits `package.json`, so npm follows it |
| `npm ci` | 1.4.2 | Nothing. It never writes to them |
| `npm install`, after you delete the lockfile and `node_modules` | 1.5.2 | Only the lockfile, written anew |
| `npm update` | 1.5.2 | Only the lockfile |
| `npm install deepmerge` | 1.5.2 | Both. The range is now `^1.5.2` |
| `npm install deepmerge@latest` | 4.3.1 | Both. The range is now `^4.3.1` |

So the lockfile decides what you get. That is why it belongs in the repository:

- **The same versions for everyone.** A colleague, the build server and you in half a year get the same packages from the same commit.
- **Changes you can see.** The diff of a pull request shows every version that moves, also of packages you never asked for.
- **No surprise overnight.** A harmful version that is published tonight may fit a range, but it does not get in until someone updates or adds a package.

## npm install vs npm ci

- **`npm install`** is for your own machine. It adds packages, and it follows the lockfile as long as the lockfile fits `package.json`. Where a range does not fit, npm picks a new version of that package and rewrites the lockfile without asking.
- **`npm ci`** is for the pipeline, the server that tests and builds your code. It deletes `node_modules`, installs exactly what the lockfile says, and stops with an error if the two files do not match.

Say someone raises the range of deepmerge to `^4.0.0` by hand and commits only `package.json`. In the pipeline, `npm install` would take 4.3.1 and hide the mistake. `npm ci` stops. Near the top of its output it says why:

```text
npm error Invalid: lock file's deepmerge@1.4.2 does not satisfy deepmerge@4.3.1
```

To correct it, run `npm install` on your machine and commit the lockfile too.

## How to update npm packages

- **Look first.** `npm outdated` prints the table from above and changes nothing. With `--all`, it also lists the packages of your packages.
- **Inside the range:** `npm update` takes the newest versions that the ranges accept, also for the packages of your packages. It leaves `package.json` alone, and it never crosses a range.
- **Past the range:** `npm install deepmerge@latest` raises the range too. The table shows why `@latest` matters: without it, npm stays inside the old range.

The last step can change your app without an error. This code joins the sizes that a shop has saved with the new ones:

```javascript
const merge = require('deepmerge');

const saved = { sizes: ['S', 'M'] };
const next = { sizes: ['S', 'M', 'L'] };
console.log(merge(saved, next).sizes.join(' '));
```

With deepmerge 1.5.2 it prints `S M L`. With 4.3.1 it prints `S M S M L`. The changelog, the authors' list of changes, says why under 2.0.0: lists are merged in a new way. So read it for every major version on the way, and have [a test](/javascript/trivia/js-unit-vs-integration-testing) that would notice.

In a team, these habits help:

- **One update per pull request.** `npm update deepmerge` updates one package instead of all. Packages that belong together, such as react and react-dom, go in one step. If a test fails, you know where to look.
- **Both files in one commit.** To go back, revert the commit and run `npm ci`.
- **A bot opens the pull requests.** Dependabot or Renovate opens one for each update. The tests run on it, and a person reads the changelog and merges it.
- **Not on the first day.** Harmful versions are often found and removed within hours. From npm 11.10 on, the line `min-release-age=7` in the project's `.npmrc` file makes npm pick only versions older than seven days. npm 10, which comes with Node 22, ignores it without a warning. For an urgent security fix, add the line `min-release-age-exclude=name` (npm 11.17 or newer), and remove it a week later.
- **No install scripts by default.** A package can run a script while npm installs it, and a harmful one can use that. npm 12 blocks these scripts until you allow them with `npm approve-scripts`. In older versions, `ignore-scripts=true` in `.npmrc` blocks them.

## dependencies, devDependencies, peerDependencies

- **`dependencies`** are what the app needs when it runs.
- **`devDependencies`** are what you need to write, test and build it, such as a test runner. `npm install -D name` writes into this list. In a frontend app, the list does not decide what reaches the browser: the build takes whatever your code imports.
- **`peerDependencies`** are what a library expects from the app around it. A library of React components names React here, so that both share one copy. What only the library uses, such as a date package, stays in its `dependencies`. npm adds a peer that is missing. If a library does not fit your React, adding it stops with the error `ERESOLVE`. If you raise React past what a library accepts, `npm install react@latest` only warns, but the next `npm ci` stops.

## npm audit, and why a forced fix can break the app

`npm audit` sends the list of your packages to the registry and prints the security problems that are known for them. In the example folder:

```text
# npm audit report

cookie  <0.7.0
cookie accepts cookie name, path, and domain with out of bounds characters - https://github.com/advisories/GHSA-pxg6-pf52-xh8x
fix available via `npm audit fix --force`
Will install cookie@2.0.2, which is a breaking change
node_modules/cookie

1 low severity vulnerability

To address all issues (including breaking changes), run:
  npm audit fix --force
```

- **`npm audit fix`** stays inside your ranges. Here it changes nothing, because the fix starts at 0.7.0 and `^0.4.2` ends before 0.5.0.
- **`npm audit fix --force`** crosses them. It installed cookie 2.0.2 and printed `found 0 vulnerabilities`. Then code that calls `cookie.parse` stopped with `TypeError: cookie.parse is not a function`, because version 2 has that function under another name.
- **The smallest step that helps** is safer. The report names the affected versions: everything below 0.7.0. Back at 0.4.2, `npm install cookie@0.7` took the newest version that starts with 0.7, which was 0.7.2. The report was empty, and `cookie.parse` still worked.

Read the report before you act. This problem matters only if a stranger can choose the name, path or domain of a cookie that your code writes. If your code only reads cookies, it is not affected. A weakness in a build tool often weighs less than one in the code you ship. Harmful code in a build tool does not: it runs on your machine. `npm audit --omit=dev` hides both.

# Common Pitfall

- **Deleting the lockfile to solve a merge conflict.** If `node_modules` is still there, npm writes down what your machine has, and a colleague's update can get lost. If you delete both, npm picks every version anew, and deepmerge jumps from 1.4.2 to 1.5.2. Instead, solve the conflict in `package.json` by hand and run `npm install`. npm reads both sides of the lockfile and writes a clean one. If both sides moved the same package, it keeps one version without a word. So compare the result with the main branch.
- **Committing `node_modules`.** It often has tens of thousands of files, and some of them fit only one operating system. The lockfile is enough to build it again. [How to structure a repository](/javascript/trivia/js-structure-new-repository) shows what else stays out.
- **Removing every `^` to be safe.** Then only the packages in your own `package.json` stay at one version. deepmerge 1.4.2 still asks for `is-mergeable-object` with `~1.0.3`, a range of its own. Only the lockfile covers them all.
- **Counting on the lockfile of a library.** npm does not publish it. In a test, a library had deepmerge 1.4.2 in its lockfile, and the app that installed the library got 1.5.2. Commit it anyway, for the team that works on it.

# Follow-Up

**"Why update at all when everything works?"** Because fixes often come only in newer versions. The one for cookie came in 0.7.0, and the 0.4 versions never got it. A small step every month is also easier than three major versions on the day you need a fix.

**"Why is one package in `node_modules` twice?"** Two packages ask for ranges that do not overlap, such as `^1.4.2` and `^4.0.0`. npm installs both and puts one inside the package that needs it. `npm ls deepmerge` shows who asked for it. In a frontend app, both copies can end up in the code that the browser loads.

**"The version with the problem belongs to a package of a package. What now?"** Try `npm update name` first: often the ranges accept the fixed version already. If not, `npm ls name` shows which package brings it. Update that one. If its newest version does not accept the fixed one either, set the version for the whole project in `package.json`, for example with `"overrides": { "cookie": "0.7.2" }`. Write down why, and remove it when the package has caught up.

**"Do Yarn and pnpm work the same way?"** They read the same ranges, but each has a lockfile of its own, `yarn.lock` or `pnpm-lock.yaml`. Use one tool per project, or two people can end up with different versions.

**"How do you do it in your own project?"** Say who opens the updates, which checks run on them and who decides about a major version. Then tell of one update that broke something, how you noticed it and what you changed.

# Takeaway

A range says what may come in, and the lockfile says what is in. `npm ci` repeats an install, `npm update` moves it inside the ranges, and going past a range is your own decision. Run your tests after every update.

# Incident Card

**Same Commit, Different Build.** Someone installs a calendar package and commits only package.json. On Friday the pipeline builds the shop, and everything works. On Monday it builds the same commit again, and customers can no longer choose a delivery day. One version is different: a package that the calendar brings along went from 3.1.4 to 3.2.0. package-lock.json is in the repository, and the pipeline runs npm install. What do you change, so that this cannot happen again?

- The ranges let the new version in. Take every ^ and ~ out of package.json, so that each build installs exactly the versions that are listed there.
- The committed lockfile does not know the calendar. Commit the one that has 3.1.4. The pipeline can keep npm install, because it follows the lockfile.
- The committed lockfile does not know the calendar, so each build chose the versions for it anew. Commit the one that has 3.1.4, and let the pipeline run npm ci. (correct)

Not quite. The package that changed is not in package.json, so taking out a ^ there does not hold it. The calendar asks for it with a range of its own. The right lockfile alone repairs this build, but npm install gave no error when the lockfile did not fit, and it will give none the next time. npm ci stops. Reread npm install vs npm ci.
