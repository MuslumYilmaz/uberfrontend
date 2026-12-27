---
title: "You take over a legacy frontend app: what do you do first?"
slug: "web-take-over-legacy-app"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates for senior and lead roles who are asked how they would take over a codebase that nobody on the team knows well"
intent: "Give an order of work for the first day, week and month, with commands, one old module that gets tests before it changes, a split of the work, and a report for people who do not write code."
target_words: 2400
primary_keyword: "take over a legacy codebase"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-27 into cdn/questions/javascript/trivia.json as a free trivia page. tech stays javascript because the order of work does not depend on a framework."
  - "The order of work, the split of the work and the Friday report are our advice, and the page says so. The music rooms, their numbers and the four findings of npm audit are invented."
  - "The old module, its nine tests and the new module were run in Node 22.24.0. The first attempt, without .catch(), failed one test. The page shows lines that node --test prints in a terminal, without times and without the other totals. Outside a terminal, for example in CI, Node 22 writes the same numbers after a # sign. Thirty-three typical mistakes, 23 in the old file and 10 in the new one, were put in one at a time, and the nine tests caught every one. The old and the new file gave the same answer for 4,212 combinations of room, member, start and hours."
  - "The tests were run with a db.js that writes a log line when it is loaded. The line never appeared, so nothing would connect to a real database. An earlier version of the test loaded db.js and did connect."
  - "Without bind, all nine tests pass, and a small client whose find uses this fails with every lookup. Both were run."
  - "The commands of month one were run as printed and in the printed order on a small project, with Prettier 3.10.2, ESLint 9.39.5 and TypeScript 5.9.3, and again with ESLint 10.16.0 and TypeScript 6.0.3. npm run build and npx playwright test were not part of that. Without eslint-suppressions.json in .prettierignore, the Prettier check fails, because ESLint writes this file without a line break at the end."
  - "When a file has fewer errors than written down, plain eslint ends with exit code 2, and with --pass-on-unpruned-suppressions it ends with 0. Without this option, two branches that each repair one error merge without a conflict and turn the main branch red. Both were run. That the option is new in ESLint 9.28 comes from a search extract of the release notes."
  - "The wizard behind npm init @eslint/config@latest was not run. That it asks for the framework and installs the React plugin comes from search extracts. ESLint 10 no longer brings the package with the recommended rules, and eslint . skips .jsx files until the config names them. Both were run."
  - "The five settings for tsconfig.json were run on a React file, on a server file and on the new module, all with // @ts-check, in TypeScript 5.9.3 and 6.0.3. Without them, TypeScript reports false errors there. It also reports syntax errors in unchecked files, so the page says type errors. One false alarm stays: a route that calls the new module with a callback. With // @ts-expect-error above that line, the check is green."
  - "npm audit with and without --omit=dev, npm update for one package, npm audit fix, --force and overrides were run with npm 10.9.9 against a small local registry with invented packages. npm update changed only the named package. npm audit fix changed every package that has a repair inside the ranges, and --force also set one package back to an older major version. npm explain was run on another package of this repository, not on react."
  - "A small server in which one route forgets a promise error was run in Node 22.24.0. The server ends, and the next request gets no answer. With --unhandled-rejections=warn, the default before Node 15, it goes on and logs UnhandledPromiseRejectionWarning. That the default changed with Node 15 comes from a search extract of the release notes."
  - "npm ci without a lockfile was run and stops with an error. ESLint also writes down the errors of the build folder when the config does not leave it out. git blame --ignore-revs-file was run with the commit of a formatter and shows the writer again."
  - "git log --all --full-history -- '*.env*' was run in two test repositories: one with .env, server/.env and web/.env.production, all three deleted later, and one in which a merged branch added server/.env and removed it again. In the second one, Git prints nothing without --full-history. In a clone with --depth 1, the command finds nothing at all, so the page asks for a full clone. Gitleaks was not run. That it reads the history of a repository comes from search extracts of several guides."
  - "That new versions of many packages need a newer React than 16 is general knowledge. Two examples were looked at: TanStack Query 5 needs React 18 (search extract of its migration guide), and so does one package installed in this repository. The installed react-dom 19.3.1 no longer has ReactDOM.render."
  - "That keys on an infected machine have to be replaced at once and from a different computer is what public advisories for malicious npm packages say (search extracts)."
  - "Four of the pages under sources were tried, on react.dev, eslint.org, typescriptlang.org and docs.npmjs.com, and the network of the work session blocked all four. The other pages and the three competitor pages were not tried after that. What the page says about React's warnings and createRoot, ESLint 9.28 and its wizard, Node 15, old versions of Node, DORA, the strangler fig pattern and Feathers' definition rests on search extracts, read on 2026-12-27."
  - "Internal links point to free pages only. js-npm-versions-and-lockfile is written at the same time and explains npm update, npm audit fix, --force and overrides, so this page links there instead of repeating it. It has to go live before this page or together with it."
search_intent: "A candidate wants to answer how to take over a legacy codebase: what to do on the first day, in the first week and in the first month, and why in this order."
reader_promise: "You can say what you decide, what you ask and what you leave for later, rank security problems by who can reach them, and change an old module without a surprise."
unique_angle: "One invented app is followed from day one to the Friday report. Its old module was really run: nine tests record what it answers, and the first attempt to modernize it broke one of them. The commands for Prettier, ESLint, TypeScript, npm audit and Git were run too."
what_this_adds_beyond_basics: "What general advice leaves open: why the labels of npm audit can give the wrong order, how an await that looks like a clean-up would have stopped every booking, how a linter starts on old code without thousands of errors, and what to write to people who do not write code."
competitor_query: "take over a legacy codebase"
competitor_review_file: "content-reviews/trivia/javascript/web-take-over-legacy-app.json"
competitor_takeaways:
  - "Dataford says what a good answer contains: an order of operations, unknown behavior, how to check a change, and the choice between refactoring in place, wrapping and extracting."
  - "freeCodeCamp shows characterization tests in TypeScript with Vitest, puts a seam in front of outside services, and keeps a bug fix apart from a refactoring."
  - "Thoughtworks tells of a real handover: read the code from its entry points, write a README and a one-step start, ask the old team for history and reasons, and do one production deployment early."
competitor_gaps:
  - "Dataford: the search extracts show no worked answer, no code and no security problems."
  - "freeCodeCamp: one function at a time. The extracts show nothing on the first day, security problems, the team or reports."
  - "Thoughtworks: the extracts show no commands, no tests before a change, no security problems and no upgrades."
sources:
  - "https://docs.npmjs.com/cli/v11/commands/npm-audit"
  - "https://docs.npmjs.com/cli/v11/commands/npm-ci"
  - "https://docs.npmjs.com/cli/v11/commands/npm-explain"
  - "https://docs.npmjs.com/cli/v11/commands/npm-update"
  - "https://eslint.org/docs/latest/use/suppressions"
  - "https://eslint.org/docs/latest/use/getting-started"
  - "https://eslint.org/blog/2025/05/eslint-v9.28.0-released/"
  - "https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html"
  - "https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-9.html"
  - "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html"
  - "https://prettier.io/docs/cli"
  - "https://prettier.io/docs/ignore"
  - "https://git-scm.com/docs/git-log"
  - "https://git-scm.com/docs/git-blame"
  - "https://react.dev/community/versioning-policy"
  - "https://react.dev/blog/2022/03/08/react-18-upgrade-guide"
  - "https://react.dev/blog/2024/04/25/react-19-upgrade-guide"
  - "https://nodejs.org/api/test.html"
  - "https://nodejs.org/api/util.html"
  - "https://nodejs.org/api/modules.html"
  - "https://nodejs.org/en/about/eol"
  - "https://nodejs.org/en/blog/release/v15.0.0"
  - "https://nodejs.org/api/cli.html"
  - "https://martinfowler.com/bliki/StranglerFigApplication.html"
  - "https://dora.dev/guides/dora-metrics/"
  - "https://www.oreilly.com/library/view/working-effectively-with/0131177052/"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question also comes as "How do you take over a legacy codebase?" The order below is our advice, not a standard.

**Legacy code** here means code that people still need and that nobody on the team knows well. Michael Feathers calls it code without tests.

The example is an invented app: a company rents out music rooms by the hour, and customers book and pay online. The pages use React 16, and a small server in Node.js sends the data.

# Short Answer

- **First I ask:** who uses the app, what breaks today, and what must never break. On day one, I run it myself.
- **I decide:** no rewrite for now. In week one, we fix only what is dangerous.
- **Week one:** we close the security holes that a stranger can reach, and I write about five tests around the flows that earn money. The build works on every machine, and we can go back to the last release. Errors from the browser and the server reach us.
- **Month one:** CI runs a formatter, a linter and type checks on every pull request. Code that we change gets tests first. Node goes up first. Then React follows, one major version at a time.
- **Later:** a new architecture, and old code that nobody touches.
- **Every Friday,** I report four numbers that the business understands.

# Deeper Explanation

## Day one: run it and ask

Nobody changes code today, unless strangers can get in. Get three answers:

**1. Does it run?** Look at the settings first. The database, the payment provider and the mail server must be test copies. Otherwise `npm test` may change real bookings. Then follow the README on a fresh computer, and note every missing step.

```bash
# Which version of Node? No such file: look at the server
cat .nvmrc

# No lockfile? This stops. Create one from the versions on the server
npm ci
npm run build
npm test

# Can strangers get in? Read this list today
npm audit --omit=dev

# Which files, apart from the lockfile, changed most often?
git log --since='1 year ago' --format= --name-only |
  sort | uniq -c | sort -rn | head
```

**2. Who uses it, and what breaks today?** Ask the front desk, the person who pays for the app, and somebody who worked on it. The server's log shows which routes people really use.

**3. What must never break, and when is it busy?** Here: booking, paying and canceling, above all on Saturday morning, when booking opens for the next week. So nobody releases on a Friday, except to close a hole.

Write the answers into the repository, and who can get into the hosting, the database, the domain and the payment provider. The company must own these accounts. This week, take away the last team's access, and change the passwords that it knows.

## Week one: four jobs

*When each job is done.*

| Job | Done when |
| --- | --- |
| Build | The CI server makes a release from an empty folder, with [`npm ci`](/javascript/trivia/js-npm-versions-and-lockfile) and `npm run build`. The main branch is the code that runs on the server. Somebody has tried a rollback, the way back to the last release, and has restored a backup into an empty database |
| Security holes | Those that a stranger can reach are closed on the live site. Passwords that were ever in the repository are replaced, and the new ones are only in the server's settings |
| Safety net | About five [tests in a real browser](/javascript/trivia/js-unit-vs-integration-testing), for example with Playwright: sign in, book and pay in test mode, cancel, open today's list at the front desk, and get refused at another customer's booking. They run on every pull request, with a database of their own |
| Error reports | [Errors from the browser](/javascript/trivia/js-blank-page-on-load) and the server arrive in one place, with the number of the release, without names or payment data |

The build comes first, because later fixes go live through it. But a hole that lets strangers in does not wait: release the repair the same day, the way the last team did. Until the five tests run, try booking and paying by hand before each release.

A rollback brings back the code, not the database. So a release may add a column, but not rename or delete one.

If the week is too short, all browser tests except booking and canceling can wait.

## Rank the holes: who can reach what?

`npm audit` compares your packages with a list of known holes (vulnerabilities). Its label, from low to critical, says how bad a hole is in general, not in your app. So ask two questions yourself: who can reach it, and what do they get? If your code never calls the part with the hole, nobody can reach it, and it waits.

*Sorted by the two answers. The labels alone give the opposite order.*

| The report says | Who can reach it | What they get | When |
| --- | --- | --- | --- |
| Moderate, in the package that turns notes into HTML | Every customer, and anybody can sign up | Their script runs at the front desk and can cancel bookings | The same day. Then look for such scripts in the stored notes |
| Moderate, in the package that reads forms | Anybody, without signing in | They can make the server slow | This week |
| High, in the package that reads Excel files | Four colleagues who upload price lists | Their file can take over the server | Upload off today, new package this month |
| Critical, in the build tool | Somebody who can already change your code | Nothing new | With its next upgrade |

- **To close a hole,** [update that one package](/javascript/trivia/js-npm-versions-and-lockfile), or the package that brings it. If nobody repairs it any more, replace it. `npm audit fix` updates many packages at once, so use it only when the five tests run, and without `--force`.
- **A password in an old commit** comes before the whole table, if it still works and a stranger can use it. Run `git log --all --full-history --oneline -- '*.env*'` in the top folder of a full clone. For other files, let a scanner such as Gitleaks read the history.
- **To replace a password,** make a second user or key, give it to the live server, and try booking and paying. Check in the logs who still uses the old one (a stranger means an attack), then switch it off. Only the secret that signs the logins changes in one step, and everybody signs in again.
- **A package with malicious code** has probably run already, on every machine that installed it. Today, from a computer that never had it, replace every key that was on them. Set these machines up again before they get a new one.
- **`npm audit` sees only packages.** Check the rest yourself: Node, copied libraries, [user text inserted as HTML](/javascript/trivia/js-xss-dom-sinks), database queries built from user text, and admin routes without a check on the server.

## Month one: let a machine check the rules

Install Prettier, TypeScript with `@types/node`, and ESLint with `npm init @eslint/config@latest` (choose React). Tell all three to leave out the build folder and copied libraries. For Prettier, that goes into `.prettierignore`, together with `eslint-suppressions.json`, or its check is always red.

```bash
# First merge or close the open pull requests, or they get conflicts.
# One commit with nothing else in it, so that git blame can skip it
npx prettier . --write

# Write down the errors of today
npx eslint . --suppress-all

# From now on, CI runs these on every pull request
npx prettier . --check
npx eslint . --pass-on-unpruned-suppressions
npx tsc
npm run build
npm test
npx playwright test
```

Nobody merges while one of them is red. Once a week, compare `npm audit` with your table, because new holes are found in old packages.

- **Linter.** ESLint 9.28 or newer counts the old errors per file and rule in `eslint-suppressions.json`. The check fails only when a file gets more. Once a week, run `npx eslint . --prune-suppressions` and commit the smaller numbers.
- **Types.** Set `"allowJs": true`, `"noEmit": true`, `"strict": false`, `"jsx": "react"` and `"types": ["node"]` in `tsconfig.json`. TypeScript then reports type errors only in JavaScript files that start with `// @ts-check`. Add this line when you work on a file. For a false alarm, put `// @ts-expect-error` and the reason above the line. Do not change working code for it.

## Upgrade in small steps

**Node goes first,** because strangers reach the server, and the tools above may need a newer Node. Go straight to a version that still gets security fixes. But first search the server's log for `UnhandledPromiseRejectionWarning`, and repair these places: since Node 15, a promise error that nobody handles stops the whole server. If the old build tool fails on the new Node, build with the old one for now.

**React comes next,** because new versions of many packages no longer work with React 16. It goes to 17, to 18, to 19, each in a release of its own. If bookings fail on Saturday, you want one suspect, not twenty.

Before each step, update the packages around React (`npm explain react` shows what they accept), and fix React's warnings, because they show what a later version removes. Other changes come without one: React 17 [moved its event listeners](/react/trivia/react-17-whats-new). Only the browser tests can show those.

React 18 behaves like 17 until you start the app with [`createRoot`](/react/trivia/react-18-whats-new). Make that a step of its own, before React 19 removes the old start.

## What you do not do

- **No rewrite for now.** The old code knows things that nobody wrote down, such as the full price while the member list is down. And until a new app is finished, every new feature waits or is built twice.
- **No change only because code looks old or feels slow.** Class components [still work](/react/trivia/react-functional-vs-class-components), and speed is something you [measure](/javascript/trivia/js-performance-profiling-workflow) first.
- **No debates about style in reviews.** The team chooses the rules once, and the tools apply them.

## Share the work

- **Build and rollback,** with the error reports. From week two: the formatter, the linter and the types.
- **Holes and passwords.** From week two: the upgrades.
- **The browser tests:** take these yourself, because they teach you what must never break.

Somebody else reviews every pull request. Passwords and rollbacks show up in none, so two people do them together.

## Report to people who do not write code

Every Friday, send the same four numbers, next to the values from before you came. In week four:

- **Bookings that failed:** 4 of 1,000 (before: 11)
- **From "please change" to live:** 2 days (before: 9)
- **Releases in a week:** 3, none taken back (before: 1)
- **Known holes open to strangers:** 0 (before: 2)

Take the old values in week one, from the server's log, the last ten changes and your table of holes. Add one sentence about next week, and name no tools: "The new calendar goes live on Tuesday morning, when few people book."

## In the interview

**Ask first:** Is something burning now, such as an attack or a fixed date? What does the business want next? Who can still explain the old code?

An attack comes before any plan: save the logs, take the open part offline, and tell the management at once, because a legal deadline can run. Then replace the passwords, and find out what was taken.

# Example

## Example: tests first, then one safe change

The office wants a lower price for schools. For that, `room-price.js` on the server has to look into a third list. It has no tests, and two routes use it. So the first release only replaces the callbacks, and the new price comes later.

`db.js` connects to the database and has a method `find`:

```javascript
var db = require('./db');

module.exports = function getPrice(booking, done) {
  db.find('rooms', booking.roomId, function (err, room) {
    if (err) return done(err);
    if (!room) return done('unknown room');

    db.find('members', booking.memberId, function (err, member) {
      var hours = booking.hours || 1;
      var cents = room.cents * hours;

      if (member && member.active) {
        cents = cents * 0.75;
      }
      if (booking.start >= '18:00') {
        cents = cents + 300 * hours; // evening
      }
      done(null, cents);
    });
  });
};
```

First write **characterization tests**. They record what the code does today, right or wrong. Try normal cases and [edge cases](/javascript/trivia/js-testing-edge-cases-strategy). Write a wrong answer on purpose, run the test, and copy the real answer from the error message:

```javascript
// room-price.test.js
const test = require('node:test');
const assert = require('node:assert/strict');

const rows = {
  rooms: { 3: { cents: 1600 } },
  members: { 71: { active: true }, 72: { active: false } },
};
const db = {
  find(table, id, done) {
    if (id === 'down') done(new Error('timeout'));
    else done(null, rows[table][id]);
  },
};
// The old file gets this db. The real db.js never runs, so nothing connects
require.cache[require.resolve('./db')] = { loaded: true, exports: db };
const getPrice = require('./room-price');

// The form sends text
const normal = { roomId: 3, start: '17:30', hours: '1' };

// Name, what differs from the normal booking, what the old code answered
const recorded = [
  ['one hour', {}, null, 1600],
  ['hours left empty', { hours: '' }, null, 1600],
  ['zero hours are free (bug?)', { hours: '0' }, null, 0],
  ['member, two evening hours', { start: '18:00', hours: '2', memberId: 71 }, null, 3000],
  ['former member', { memberId: 72 }, null, 1600],
  ['9:30 pays the evening price (bug?)', { start: '9:30' }, null, 1900],
  ['unknown room', { roomId: 99 }, 'unknown room'],
  ['room list down', { roomId: 'down' }, new Error('timeout')],
  ['member list down', { memberId: 'down' }, null, 1600],
];

for (const [name, change, ...answer] of recorded) {
  test(name, async () => {
    const calls = [];
    getPrice({ ...normal, ...change }, (...args) => calls.push(args));
    await new Promise(setImmediate);
    assert.deepEqual(calls, [answer]); // one call, with this answer
  });
}
```

All nine tests pass, but three answers are a surprise:

- **9:30 costs the evening price.** `'9:30' >= '18:00'` compares two texts, and `9` comes after `1`. This is a bug, but the form always sends `09:30`, so nobody has paid too much. Repair it later, in a release of its own. Otherwise nobody can tell which change moved a price.
- **Zero hours are free, and minus two hours give money back.** Check today that both routes refuse such a booking.
- **The member list is down, and nobody gets an error.** The old code never looks at the second `err`, so a member pays the full price. That looks like a bug too, but the front desk wants it: while the office imports a new list, people can still book, and members get the difference back later. So the price stays, but a later release should report the error.

Now the change, with `await` instead of callbacks:

```javascript
const { callbackify, promisify } = require('util');
const db = require('./db');

// find is a method of db, so it needs db as its `this`
const find = promisify(db.find).bind(db);

async function getPrice(booking) {
  const room = await find('rooms', booking.roomId);
  // Two routes compare this text
  if (!room) throw 'unknown room';

  // No answer from the member list: full price, as before
  const member = await find('members', booking.memberId).catch(() => null);
  const hours = booking.hours || 1;
  let cents = room.cents * hours;

  if (member && member.active) cents = cents * 0.75;
  if (booking.start >= '18:00') cents = cents + 300 * hours; // evening
  return cents;
}

// The routes still pass a callback
module.exports = callbackify(getPrice);
```

The first try had no `.catch()`, and the tests found it. The main lines that `node --test` prints in a terminal:

```text
# old code
ℹ pass 9
ℹ fail 0

# first try, without .catch()
✖ member list down
ℹ pass 8
ℹ fail 1

# with .catch()
ℹ pass 9
ℹ fail 0
```

A callback can ignore an error. `await` throws it, and the function stops. During an import, nobody could have booked.

**What these tests cannot see:** without `bind`, all nine still pass, but with the real `db.js` every lookup fails. So before the release, the browser tests run too, with a real test database. For a price, also compare both versions with last month's bookings.

# Common Pitfall

- **Tests everywhere.** A target of 80% coverage sends the team to code that nobody changes. Start with the flows that earn money and the files that change most often.

# Follow-Up

**"When is a rewrite right?"** When steps are not possible, for example because the app needs a browser plugin that is gone, or when a few weeks are enough. Otherwise go page by page: a new page goes live at its old address, and the old app serves the rest. This is called the strangler fig pattern.

**"How do you know that it gets better?"** From the four Friday numbers. They are close to the DORA metrics, such as how often you release and how many releases fail.

**"The business wants a new feature in week one."** We choose a small one together now, and it comes first in week two. If it cannot wait, I say which of the four jobs moves back, and they choose. The open holes do not move.

# Takeaway

Find out what must never break, and put a few tests around it. After that, every change can be small. Before each one, ask: how would we notice that it went wrong?

# Incident Card

**Sixty Guitars for Zero Euros**

The company also rents out guitars by the day. A developer tidies up the file with their prices. The code editor suggests `??` instead of `||` in `booking.days || 1`. The change looks harmless, and a colleague approves it. On Monday, 60 guitars cost 0 euros. The front desk had left the field for the days empty, as always when somebody takes a guitar for one day. What would have shown the mistake before the release?

- A target of 80% coverage. Then this line would have had a test.
- Tests that record what the old code answers, also for an empty field. (correct)
- A rule that the front desk always fills in the days. The new line is right.

Reread prompt: Not quite. An empty field arrives as an empty text. `||` replaces it with 1, but `??` keeps it, and a price times an empty text is 0. A test with one day runs this line too, but it does not see the difference. Reread Example: tests first, then one safe change.
