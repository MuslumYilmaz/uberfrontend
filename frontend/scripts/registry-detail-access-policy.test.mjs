import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  INDEXABLE_PREMIUM_CODING_TECHS,
  isIndexablePremiumDetailRoute,
  shouldIncludeRegistryDetailInSitemap,
} from './registry-detail-access-policy.mjs';

test('the scripts read the staged index list from the app policy: JavaScript coding first', () => {
  assert.deepEqual([...INDEXABLE_PREMIUM_CODING_TECHS], ['javascript']);
  assert.equal(isIndexablePremiumDetailRoute('/javascript/coding/js-throttle'), true);
  assert.equal(isIndexablePremiumDetailRoute('https://frontendatlas.com/javascript/coding/js-throttle?src=x'), true);
  assert.equal(isIndexablePremiumDetailRoute('/react/coding/react-counter'), false);
  assert.equal(isIndexablePremiumDetailRoute('/javascript/debug/js-sort'), false);
  assert.equal(isIndexablePremiumDetailRoute('/javascript/trivia/js-closures'), false);
  assert.equal(isIndexablePremiumDetailRoute('/system-design/feed'), false);
});

test('a Premium detail route enters the sitemap only when it is open to search; free and unscoped routes always do', () => {
  assert.equal(shouldIncludeRegistryDetailInSitemap('/javascript/coding/js-throttle', 'premium'), true);
  assert.equal(shouldIncludeRegistryDetailInSitemap('/react/coding/react-counter', 'premium'), false);
  assert.equal(shouldIncludeRegistryDetailInSitemap('/javascript/debug/js-sort', 'premium'), false);
  assert.equal(shouldIncludeRegistryDetailInSitemap('/system-design/feed', 'premium'), false);
  assert.equal(shouldIncludeRegistryDetailInSitemap('/react/coding/react-counter', 'free'), true);
  assert.equal(shouldIncludeRegistryDetailInSitemap('/guides/interview-blueprint', 'premium'), true);
});
