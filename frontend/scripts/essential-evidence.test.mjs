#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const collectionPath = path.resolve(
  frontendRoot,
  '..',
  'cdn',
  'questions',
  'collections',
  'frontend-essential-60.json',
);

const collection = JSON.parse(await fs.readFile(collectionPath, 'utf8'));
assert.equal(collection.updatedAt, '2026-04-23', 'Essential must expose its canonical collection update date');
assert.deepEqual(
  collection.benchmarkSources,
  [],
  'Essential must not list external prep-site coverage references',
);

console.log('[essential-evidence] canonical date and empty coverage reference list passed');
