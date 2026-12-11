import { srcSitemapPath } from './content-paths.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { buildPublicQuestionNavigation, publicQuestionNavigationText } from './public-question-navigation.mjs';
import { cdnPracticeRegistryPath, generatedAppDir } from './content-paths.mjs';

test('public navigation includes each free technology question and preserves debug routes', () => {
  const registry = JSON.parse(fs.readFileSync(cdnPracticeRegistryPath, 'utf8'));
  const entries = buildPublicQuestionNavigation(registry);
  const sitemap = fs.readFileSync(srcSitemapPath, 'utf8');
  const publicQuestions = [...sitemap.matchAll(/<loc>https:\/\/frontendatlas\.com(\/(?:javascript|react|angular|vue|html|css)\/(?:coding|trivia|debug)\/[^<]+)<\/loc>/g)]
    .map((match) => match[1]).sort();
  assert.deepEqual(entries.map((entry) => entry.route).sort(), publicQuestions);
  assert.equal(new Set(entries.map((entry) => entry.route)).size, entries.length);
  assert(entries.some((entry) => entry.kind === 'debug' && entry.route.includes('/debug/')));
  assert.equal(fs.readFileSync(`${generatedAppDir}/public-question-navigation.ts`, 'utf8'), publicQuestionNavigationText(entries));
});

test('premium questions enter public directories only when their technology is open to search; other families never do', () => {
  const entry = { family: 'question', route: '/react/trivia/example', title: 'Example', access: 'free' };
  assert.deepEqual(buildPublicQuestionNavigation([
    { ...entry, access: 'premium' },
    { ...entry, route: '/react/coding/example', access: 'premium' },
    { ...entry, family: 'incident' },
    { ...entry, route: '/system-design/example' },
  ]), []);
  assert.deepEqual(buildPublicQuestionNavigation([entry, { ...entry, route: '/javascript/coding/open', title: 'Open', access: 'premium' }]), [
    { tech: 'javascript', kind: 'coding', title: 'Open', route: '/javascript/coding/open', access: 'premium' },
    { tech: 'react', kind: 'trivia', title: 'Example', route: '/react/trivia/example', access: 'free' },
  ]);
});

test('duplicate routes fail generation and alphabetical order is deterministic', () => {
  const entry = { family: 'question', route: '/vue/coding/a', title: 'Alpha', access: 'free' };
  assert.throws(() => buildPublicQuestionNavigation([entry, entry]), /Duplicate public question route/);
  const other = { ...entry, route: '/vue/coding/z', title: 'Zulu' };
  assert.deepEqual(buildPublicQuestionNavigation([other, entry]), buildPublicQuestionNavigation([entry, other]));
});
