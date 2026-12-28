// Known wrong solutions of the JavaScript tasks must fail the tests written to catch them, and some test in the
// TypeScript suite as well; known right alternatives must pass both suites. catalog-solution-execution.test.mjs runs
// the reference solutions; this is the other half. Each fixture under coding-negative-fixtures/<task id>/ starts with
// "// Wrong: <why>" and one "// Fails: <test name>" line per JavaScript test that must fail, or with "// Right: <why>".
// Up to three processes share the tasks, because one alone would need about 13 minutes in CI (2026-12-27).
import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { importSolution, runTaskTests } from './js-task-test-lib.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '../..');
const fixtureDir = path.join(scriptDir, 'coding-negative-fixtures');
const catalog = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'cdn/questions/javascript/coding.json'), 'utf8'),
);

const describeFailures = (results) =>
  results.filter((result) => !result.passed).map((result) => `${result.name}: ${result.error?.message ?? result.error}`).join('; ');

/** Judges every fixture of one task and returns how many wrong and right solutions it has. */
async function judgeTask(id) {
  const question = catalog.find((entry) => entry.id === id);
  assert.ok(question, `${id}: fixtures for a task that is not in the catalog`);
  const counts = { wrong: 0, right: 0 };
  for (const file of fs.readdirSync(path.join(fixtureDir, id)).sort()) {
    const label = `${id}/${file}`;
    const source = fs.readFileSync(path.join(fixtureDir, id, file), 'utf8');
    const right = /^\/\/ Right: /.test(source);
    const mustFail = [...source.matchAll(/^\/\/ Fails: (.+)$/gm)].map((match) => match[1].trim());
    assert.ok(right || (/^\/\/ Wrong: /.test(source) && mustFail.length), `${label}: start with "// Right:", or with "// Wrong:" and "// Fails:" lines`);

    for (const language of ['js', 'ts']) {
      const solution = await importSolution(source, 'js', `${label}-${language}`);
      const results = await runTaskTests(question, language, solution);
      if (right) {
        assert.ok(results.every((result) => result.passed), `${label} failed ${language} tests: ${describeFailures(results)}`);
        continue;
      }
      assert.ok(results.some((result) => !result.passed), `${label} passed every ${language} test`);
      if (language !== 'js') continue;
      for (const name of mustFail) {
        const result = results.find((entry) => entry.name === name);
        assert.ok(result, `${label}: the task has no test named "${name}"`);
        assert.equal(result.passed, false, `${label}: "${name}" passed`);
      }
    }
    counts[right ? 'right' : 'wrong'] += 1;
  }
  return counts;
}

/** Starts a process that takes one task after the other from `waiting` and adds its counts to `totals`. */
function startWorker(waiting, totals) {
  return new Promise((resolve, reject) => {
    const worker = fork(fileURLToPath(import.meta.url), ['--worker']);
    const sendNext = () => (waiting.length ? worker.send(waiting.shift()) : worker.disconnect());
    worker.on('message', (counts) => {
      totals.wrong += counts.wrong;
      totals.right += counts.right;
      sendNext();
    });
    worker.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('A task has a problem; the message is above.'))));
    sendNext();
  });
}

if (process.argv.includes('--worker')) {
  // A failed assertion is an unhandled rejection here, so it ends this process with its message and a code other than 0.
  process.on('message', async (id) => process.send(await judgeTask(id)));
} else {
  const waiting = fs.readdirSync(fixtureDir).sort();
  const totals = { wrong: 0, right: 0 };
  // One core stays free, because some tasks measure how long a solution takes.
  const processes = Math.max(1, Math.min(3, os.availableParallelism() - 1));
  await Promise.all(Array.from({ length: processes }, () => startWorker(waiting, totals)));
  console.log(
    `[coding-negative-fixtures] ${totals.wrong} wrong solutions fail their tests and ${totals.right} right alternatives pass, in JavaScript and TypeScript`,
  );
}
