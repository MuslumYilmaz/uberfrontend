import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { syncCdnAssets } from './sync-cdn-assets.mjs';

test('copies canonical bytes and removes retired assets without publishing unrelated CDN files', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'fa-cdn-stage-'));
  try {
    const source = path.join(root, 'cdn');
    const target = path.join(root, 'staged');
    for (const entry of ['questions', 'incidents', 'tradeoff-battles', 'practice']) {
      await fs.mkdir(path.join(source, entry), { recursive: true });
      await fs.writeFile(path.join(source, entry, 'index.json'), `{"catalog":"${entry}"}\n`);
    }
    await fs.writeFile(path.join(source, 'data-version.json'), '{"dataVersion":"v1"}\n');
    await fs.writeFile(path.join(source, 'unrelated.txt'), 'not a public asset input');
    await syncCdnAssets(source, target);
    await fs.writeFile(path.join(target, 'questions', 'retired.json'), '{}');
    await fs.writeFile(path.join(source, 'data-version.json'), '{"dataVersion":"v2"}\n');
    await syncCdnAssets(source, target);

    for (const entry of ['questions', 'incidents', 'tradeoff-battles', 'practice']) {
      assert.deepEqual(await fs.readFile(path.join(target, entry, 'index.json')), await fs.readFile(path.join(source, entry, 'index.json')));
    }
    assert.deepEqual(await fs.readFile(path.join(target, 'data-version.json')), await fs.readFile(path.join(source, 'data-version.json')));
    await assert.rejects(fs.access(path.join(target, 'questions', 'retired.json')));
    await assert.rejects(fs.access(path.join(target, 'unrelated.txt')));
    assert.equal(await fs.readFile(path.join(source, 'unrelated.txt'), 'utf8'), 'not a public asset input');
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('cuts a bank into the list and the one file per question that the browser reads, and keeps the bank', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'fa-cdn-parts-'));
  try {
    const source = path.join(root, 'cdn');
    const target = path.join(root, 'staged');
    const read = async (file) => JSON.parse(await fs.readFile(path.join(target, 'questions', 'react', file), 'utf8'));
    for (const entry of ['questions/react', 'incidents', 'tradeoff-battles', 'practice']) {
      await fs.mkdir(path.join(source, entry), { recursive: true });
    }
    await fs.writeFile(path.join(source, 'data-version.json'), '{"dataVersion":"v1"}\n');
    const secret = { solutionBlock: { approaches: ['the solution'] }, tests: 'the tests', starterCode: 'the starter' };
    const counter = {
      id: 'react-counter', title: 'Counter', type: 'coding', technology: 'react', access: 'premium', difficulty: 'easy',
      tags: ['state'], importance: 4, companies: ['acme'], description: { summary: ' Build a\n counter. ', specs: {} }, ...secret,
    };
    // Debugging tasks leave out what their bank already says.
    const debugTask = { id: 'react-stale', title: 'Stale', difficulty: 'hard', description: { text: 'Fix it.' }, ...secret };
    const writeBanks = async (coding) => {
      await fs.writeFile(path.join(source, 'questions', 'react', 'coding.json'), `${JSON.stringify(coding, null, 2)}\n`);
      await fs.writeFile(path.join(source, 'questions', 'react', 'debug.json'), JSON.stringify([debugTask]));
      await syncCdnAssets(source, target);
    };

    await writeBanks([counter, { ...counter, id: 'react-retired' }]);
    assert.deepEqual((await read('coding.list.json')).map(({ id }) => id), ['react-counter', 'react-retired']);
    assert.deepEqual((await read('coding.list.json'))[0], {
      id: 'react-counter', title: 'Counter', type: 'coding', technology: 'react', access: 'premium', difficulty: 'easy',
      tags: ['state'], importance: 4, companies: ['acme'], description: 'Build a counter.',
    });
    assert.deepEqual(await read('coding/react-counter.json'), counter);
    assert.deepEqual(await read('debug.list.json'), [
      { id: 'react-stale', title: 'Stale', difficulty: 'hard', tags: [], importance: 0, companies: [], description: 'Fix it.' },
    ]);
    assert.deepEqual(await read('debug/react-stale.json'), debugTask);

    await writeBanks([counter]);
    assert.deepEqual(await fs.readdir(path.join(target, 'questions', 'react')), [
      'coding', 'coding.json', 'coding.list.json', 'debug', 'debug.json', 'debug.list.json',
    ]);
    assert.deepEqual(await fs.readdir(path.join(target, 'questions', 'react', 'coding')), ['react-counter.json']);
    assert.deepEqual(
      await fs.readFile(path.join(target, 'questions', 'react', 'coding.json')),
      await fs.readFile(path.join(source, 'questions', 'react', 'coding.json')),
    );
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
