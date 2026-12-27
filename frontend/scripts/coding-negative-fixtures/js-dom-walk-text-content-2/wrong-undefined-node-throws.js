// Wrong: the loop only stops at null, so an undefined node throws instead of returning null.
// Fails: handles nullish node
function matches(node, selector) {
  const [tag, cls] = selector.split('.');
  if (tag && node.tagName.toLowerCase() !== tag.toLowerCase()) return false;
  if (cls && !(node.className || '').split(/\s+/).includes(cls)) return false;
  return true;
}

export default function closestWithin(node, selector, boundary) {
  let current = node;
  while (current !== null) {
    if (matches(current, selector)) return current;
    if (current === boundary) return null;
    current = current.parentNode;
  }
  return null;
}
