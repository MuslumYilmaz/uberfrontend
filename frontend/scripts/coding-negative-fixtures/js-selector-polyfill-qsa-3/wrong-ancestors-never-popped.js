// Wrong: never pops the ancestor stack, so #main still counts as an ancestor of the elements that come after it.
// Fails: supports descendant chains using ancestor logic
const UNSUPPORTED = /[>+~,:[\]]/;

function matchesStep(node, step) {
  if (step.startsWith('#')) return node.id === step.slice(1);
  const [tag, cls] = step.split('.');
  if (tag && node.tagName.toLowerCase() !== tag.toLowerCase()) return false;
  return !cls || (node.className || '').split(/\s+/).includes(cls);
}

function hasAncestors(ancestors, steps) {
  let next = steps.length - 1;
  for (let i = ancestors.length - 1; i >= 0 && next >= 0; i -= 1) {
    if (matchesStep(ancestors[i], steps[next])) next -= 1;
  }
  return next < 0;
}

export default function queryAllSimple(root, selector) {
  if (!root || root.nodeType !== 1) throw new TypeError('root must be an element node');
  if (typeof selector !== 'string' || !selector.trim() || UNSUPPORTED.test(selector)) {
    throw new TypeError('unsupported selector');
  }

  const steps = selector.trim().split(/\s+/);
  const target = steps.pop();
  const ancestors = [];
  const found = [];

  const walk = (node) => {
    if (node.nodeType !== 1) return;
    if (matchesStep(node, target) && hasAncestors(ancestors, steps)) found.push(node);
    ancestors.push(node);
    for (const child of node.childNodes || []) walk(child);
  };
  walk(root);
  return found;
}
