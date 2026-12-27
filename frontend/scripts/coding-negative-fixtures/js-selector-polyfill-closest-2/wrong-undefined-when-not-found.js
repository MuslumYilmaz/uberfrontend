// Wrong: the loop ends without a return, so the result is undefined and not null when nothing matches.
// Fails: finds closest matching ancestor
// Fails: returns null when not found
const SIMPLE_SELECTOR = /^(?:#[\w-]+|\.[\w-]+|[\w-]+(?:\.[\w-]+)?)$/;

function matches(node, selector) {
  if (selector.startsWith('#')) return node.id === selector.slice(1);
  const [tag, cls] = selector.split('.');
  if (tag && node.tagName.toLowerCase() !== tag.toLowerCase()) return false;
  return !cls || (node.className || '').split(/\s+/).includes(cls);
}

export default function closestSimple(node, selector) {
  const wanted = typeof selector === 'string' ? selector.trim() : '';
  if (!node || !SIMPLE_SELECTOR.test(wanted)) return null;

  for (let current = node; current; current = current.parentNode) {
    if (matches(current, wanted)) return current;
  }
}
