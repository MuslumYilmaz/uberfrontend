// Wrong: tests every child as if it were an element, so a text node, which has no className, throws.
// Fails: ignores text nodes and keeps document order
function matchesStep(node, step) {
  if (step.startsWith('#')) return node.id === step.slice(1);
  const [tag, cls] = step.split('.');
  if (tag && node.tagName.toLowerCase() !== tag.toLowerCase()) return false;
  return !cls || node.className.split(/\s+/).includes(cls);
}

function matches(node, steps) {
  let last = steps.length - 1;
  if (!matchesStep(node, steps[last])) return false;
  for (let ancestor = node.parentNode; ancestor && last > 0; ancestor = ancestor.parentNode) {
    if (matchesStep(ancestor, steps[last - 1])) last -= 1;
  }
  return last === 0;
}

export default function queryAll(root, selector) {
  if (!root || root.nodeType !== 1) throw new TypeError('root must be an element node');
  if (typeof selector !== 'string' || !selector.trim()) throw new TypeError('selector must be a non-empty string');

  const steps = selector.trim().split(/\s+/);
  const found = [];
  const visit = (node) => {
    if (matches(node, steps)) found.push(node);
    for (const child of node.childNodes || []) visit(child);
  };
  visit(root);
  return found;
}
