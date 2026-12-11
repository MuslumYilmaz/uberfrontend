import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  marksPremiumParts,
  premiumLockViolations,
  premiumTaskLockViolations,
  readableVisitorText,
} from './seo-premium-lock-contract.mjs';

const premiumRoutes = new Set(['/react/coding/react-chips-input-autocomplete']);
const marked = {
  isAccessibleForFree: false,
  hasPart: [{ '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.premium-locked' }],
};
const lockedLink =
  '<a href="/react/coding/react-chips-input-autocomplete" inert><span class="premium-locked" data-nosnippet>Chips input in React</span></a>';

test('accepts Premium links that show no name, locks kept out of snippets and schema that marks them', () => {
  const html = `<p>Practice: ${lockedLink}<span class="company-sr">A Premium task.</span></p>
    <div class="cq-guide cq-guide--locked premium-locked" data-nosnippet inert>
      <a href="/react/coding/react-chips-input-autocomplete">Practice the chips input</a>
    </div>
    <a href="/javascript/trivia/js-closures">Closures</a>`;
  assert.deepEqual(premiumLockViolations(html, { premiumRoutes, collectionPage: marked }), []);
  assert.deepEqual(
    premiumLockViolations('<a href="/javascript/trivia/js-closures">Closures</a>', { premiumRoutes, collectionPage: { isAccessibleForFree: true } }),
    [],
  );
});

test('accepts a Premium link whose readable words are a generic label, with the name under the lock', () => {
  const labelled = '<a href="/react/coding/react-chips-input-autocomplete" class="company-link--premium"><span class="company-link__label">Premium task for this round</span><span class="premium-locked company-link__name" data-nosnippet>Chips input in React</span></a>';
  assert.deepEqual(premiumLockViolations(labelled, { premiumRoutes, collectionPage: marked }), []);
  // The label of the prompt cards the question list replaced is no longer a generic label.
  const promptLabel = labelled.replace('Premium task for this round', 'Premium task for this prompt');
  assert.deepEqual(premiumLockViolations(promptLabel, { premiumRoutes, collectionPage: marked }), [
    'readable link to /react/coding/react-chips-input-autocomplete: "Premium task for this prompt"',
  ]);
  const named = '<a href="/react/coding/react-chips-input-autocomplete"><span class="company-link__label">Premium: Chips input in React</span></a>';
  assert.deepEqual(premiumLockViolations(named, { premiumRoutes, collectionPage: { isAccessibleForFree: true } }), [
    'readable link to /react/coding/react-chips-input-autocomplete: "Premium: Chips input in React"',
  ]);
});

test('flags a readable Premium name, a lock a snippet could quote and schema out of step with the locks', () => {
  assert.deepEqual(
    premiumLockViolations('<a href="/react/coding/react-chips-input-autocomplete?src=guide">Chips input in React</a>', {
      premiumRoutes,
      collectionPage: { isAccessibleForFree: true },
    }),
    ['readable link to /react/coding/react-chips-input-autocomplete?src=guide: "Chips input in React"'],
  );
  assert.deepEqual(
    premiumLockViolations('<p class="premium-locked" data-nosnippet>x</p><span class="premium-locked">y</span>', {
      premiumRoutes,
      collectionPage: marked,
    }),
    ['<p> .premium-locked without a usable data-nosnippet', '<span> .premium-locked without a usable data-nosnippet'],
  );
  assert.deepEqual(premiumLockViolations(lockedLink, { premiumRoutes, collectionPage: { isAccessibleForFree: true } }), [
    '1 locked parts, but the CollectionPage does not mark .premium-locked as Premium',
  ]);
  assert.deepEqual(premiumLockViolations('<p>An open guide</p>', { premiumRoutes, collectionPage: marked }), [
    'no locked parts, but the CollectionPage is not marked free',
  ]);
  assert.equal(
    marksPremiumParts({ isAccessibleForFree: false, hasPart: [{ isAccessibleForFree: false, cssSelector: '.company-locked' }] }),
    false,
  );
});

test('a Premium task page open to search keeps its paid text under the locks and declares them on the article', () => {
  const article = { '@type': 'TechArticle', ...marked };
  const lockedCheck = '<span class="premium-locked" data-nosnippet aria-hidden="true">passes arguments correctly</span>';
  const page = `<h1>Throttle Function</h1><p>Implement a leading-only throttle.</p>
    <li>executes immediately and ignores rapid calls</li>
    <li><span class="locked-sr">Premium check.</span>${lockedCheck}</li>
    <script id="ng-state" type="application/json">{"x":"calls fn with the this value"}</script>`;
  const paidTexts = ['passes arguments correctly', 'calls fn with the this value', 'if (now - lastTime >= interval) {'];
  assert.deepEqual(premiumTaskLockViolations(page, { article, paidTexts }), []);
  assert.equal(readableVisitorText(page).includes('passes arguments correctly'), false);
  assert.equal(readableVisitorText(page).includes('calls fn with the this value'), false);
  assert.equal(readableVisitorText(page).includes('executes immediately and ignores rapid calls'), true);
  assert.deepEqual(premiumTaskLockViolations(page.replace(lockedCheck, 'passes arguments correctly'), { article, paidTexts }), [
    'paid text readable outside the locks: "passes arguments correctly"',
    'no locked parts on a Premium task page',
  ]);
  assert.deepEqual(premiumTaskLockViolations(page, { article: { '@type': 'TechArticle', isAccessibleForFree: false }, paidTexts }), [
    'the TechArticle does not mark .premium-locked as Premium',
  ]);
  assert.deepEqual(premiumTaskLockViolations('<p class="premium-locked">x</p>', { article, paidTexts: [] }), [
    '<p> .premium-locked without a usable data-nosnippet',
  ]);
  // The Premium card blurs the other checks' first words inside one data-nosnippet wrapper; that wrapper covers them.
  const wrapped = '<h1>Throttle</h1><span class="premium-task-card__blur" data-nosnippet aria-hidden="true">'
    + '<span class="premium-locked">passes arguments</span><span class="premium-locked">calls fn with</span></span>';
  assert.deepEqual(premiumTaskLockViolations(wrapped, { article, paidTexts: ['passes arguments correctly'] }), []);
  // A wrapper Google ignores for data-nosnippet (li) does not cover the locks inside it.
  assert.deepEqual(premiumTaskLockViolations('<li data-nosnippet><span class="premium-locked">x</span></li>', { article, paidTexts: [] }), [
    '<span> .premium-locked without a usable data-nosnippet',
  ]);
});
