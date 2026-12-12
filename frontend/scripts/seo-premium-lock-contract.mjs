import { parse } from 'parse5';

// Company guides keep Premium practice names and answer guides from a visitor without Premium while the text
// stays in the page for search: each locked part sits under a blur in an element marked .premium-locked and
// data-nosnippet, and the CollectionPage declares those parts as Premium.
export const PREMIUM_LOCK_SELECTOR = '.premium-locked';
const LOCK_CLASS = PREMIUM_LOCK_SELECTOR.slice(1);
/** The only words a visitor may read on a link to a Premium page: a generic label, never the page's name. */
export const PREMIUM_LINK_LABELS = new Set(['Premium task for this round', 'Premium task']);
// Google reads data-nosnippet only on these elements.
const NOSNIPPET_TAGS = new Set(['span', 'div', 'section']);

export const marksPremiumParts = (page) =>
  page?.isAccessibleForFree === false &&
  Array.isArray(page?.hasPart) &&
  page.hasPart.some((part) => part?.isAccessibleForFree === false && part?.cssSelector === PREMIUM_LOCK_SELECTOR);

const attrsOf = (node) => Object.fromEntries((node.attrs || []).map(({ name, value }) => [name, value]));
const isLock = (attrs) => (attrs.class || '').split(/\s+/).includes(LOCK_CLASS);

// Script and style text is neither visible nor a snippet source.
const SILENT_TAGS = new Set(['script', 'style', 'template', 'noscript']);

/** Text a visitor can read inside a node: everything outside its locked parts. */
function readableText(node) {
  if (node.nodeName === '#text') return node.value;
  if (SILENT_TAGS.has(node.tagName) || isLock(attrsOf(node))) return '';
  return (node.childNodes || []).map(readableText).join('');
}

/** The text a visitor without Premium, or a snippet, can read on a page: everything outside its locked parts. */
export function readableVisitorText(html) {
  return readableText(parse(html)).replace(/\s+/g, ' ').trim();
}

/**
 * What a visitor without Premium, or a search engine, would get wrong on one prerendered guide: a link to a
 * Premium page whose name can be read, a locked part a snippet could quote, or structured data out of step
 * with the locked parts.
 */
export function premiumLockViolations(html, { premiumRoutes, collectionPage }) {
  const problems = [];
  let locked = 0;
  const visit = (node, underLock) => {
    const attrs = attrsOf(node);
    const lock = isLock(attrs);
    if (lock) {
      locked += 1;
      if (!NOSNIPPET_TAGS.has(node.tagName) || !Object.hasOwn(attrs, 'data-nosnippet')) {
        problems.push(`<${node.tagName}> ${PREMIUM_LOCK_SELECTOR} without a usable data-nosnippet`);
      }
    }
    if (node.tagName === 'a' && !underLock && !lock && premiumRoutes.has((attrs.href || '').split(/[?#]/)[0])) {
      const name = readableText(node).replace(/\s+/g, ' ').trim();
      if (name && !PREMIUM_LINK_LABELS.has(name)) problems.push(`readable link to ${attrs.href}: "${name}"`);
    }
    for (const child of node.childNodes || []) visit(child, underLock || lock);
  };
  visit(parse(html), false);
  if (locked && !marksPremiumParts(collectionPage)) {
    problems.push(`${locked} locked parts, but the CollectionPage does not mark ${PREMIUM_LOCK_SELECTOR} as Premium`);
  }
  if (!locked && collectionPage?.isAccessibleForFree !== true) {
    problems.push('no locked parts, but the CollectionPage is not marked free');
  }
  return problems;
}

/**
 * What a search engine would get wrong on one prerendered Premium coding task page open to the index: a locked
 * part a snippet could quote, paid text (a check name after the first, a solution or starter line) readable
 * outside the locks, no locked part at all, or an article that does not declare the locked parts as Premium.
 */
export function premiumTaskLockViolations(html, { article, paidTexts = [] }) {
  const problems = [];
  let locked = 0;
  // data-nosnippet on a span, div or section also covers its descendants, so a lock inside such a wrapper
  // (the Premium card blurs the other checks' first words in one wrapper) is usable.
  const visit = (node, covered = false) => {
    const attrs = attrsOf(node);
    const coveredHere = covered || (NOSNIPPET_TAGS.has(node.tagName) && Object.hasOwn(attrs, 'data-nosnippet'));
    if (isLock(attrs)) {
      locked += 1;
      if (!coveredHere) problems.push(`<${node.tagName}> ${PREMIUM_LOCK_SELECTOR} without a usable data-nosnippet`);
    }
    for (const child of node.childNodes || []) visit(child, coveredHere);
  };
  const tree = parse(html);
  visit(tree);
  const readable = readableText(tree).replace(/\s+/g, ' ');
  for (const text of paidTexts) {
    const needle = String(text || '').replace(/\s+/g, ' ').trim();
    if (needle && readable.includes(needle)) problems.push(`paid text readable outside the locks: "${needle.slice(0, 60)}"`);
  }
  if (!locked) problems.push('no locked parts on a Premium task page');
  if (!marksPremiumParts(article)) problems.push(`the TechArticle does not mark ${PREMIUM_LOCK_SELECTOR} as Premium`);
  return problems;
}
