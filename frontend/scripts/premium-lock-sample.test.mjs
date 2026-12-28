#!/usr/bin/env node
// The Explain failure sample on every Premium JavaScript lock page must come from a free task: its check must be one that
// task really runs, and its hint must be the one the rules engine writes for that task. Otherwise a lock page would
// show a Premium check or hint, or an invented one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(frontendRoot, '..');
const read = (relativePath) => fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');

const sampleSource = read('frontend/src/app/core/content/premium-lock-sample.ts');
const field = (name) => {
  const match = sampleSource.match(new RegExp(`\\b${name}:\\s*'((?:[^'\\\\]|\\\\.)*)'`));
  assert.ok(match, `premium-lock-sample.ts names ${name}`);
  return match[1].replace(/\\'/g, "'");
};
const sample = { taskId: field('taskId'), taskTitle: field('taskTitle'), check: field('check'), title: field('title'), why: field('why') };

const tasks = JSON.parse(read('cdn/questions/javascript/coding.json'));
const task = tasks.find((item) => item.id === sample.taskId);
assert.ok(task, `${sample.taskId} is a JavaScript coding task`);
assert.equal(task.access, 'free', `${sample.taskId} is free: the lock page may not show a Premium task's check`);
assert.ok(String(task.title).startsWith(sample.taskTitle), `the sample names the task as the catalog does (${task.title})`);
const tests = Array.isArray(task.tests) ? task.tests.join('\n') : String(task.tests ?? '');
assert.ok(
  tests.includes(`'${sample.check}'`) || tests.includes(`"${sample.check}"`),
  `${sample.taskId} runs a check named "${sample.check}"`,
);

const rules = read('frontend/src/app/core/utils/failure-explain-rules.ts');
const ruleBlock = rules.slice(rules.indexOf(`questionId: '${sample.taskId}'`));
assert.ok(ruleBlock.includes(`title: '${sample.title}'`), `the ${sample.taskId} rules write the title "${sample.title}"`);
assert.ok(ruleBlock.includes(`'${sample.why}'`), `the ${sample.taskId} rules write the hint "${sample.why}"`);

console.log(`premium lock sample: ${sample.taskId} is free, runs the named check and the rules write the named hint`);
