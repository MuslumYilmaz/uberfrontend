// Wrong: an empty selector names no tag and no class, so nothing rules the node out and it matches.
// Fails: defensive: invalid inputs return false
export default function matchesSimple(node, selector) {
  if (!node || typeof selector !== 'string') return false;
  if (selector.startsWith('#')) return selector.length > 1 && node.id === selector.slice(1);

  const [tag, cls] = selector.split('.');
  const classes = (node.className || '').split(/\s+/).filter(Boolean);
  if (tag && tag.toLowerCase() !== node.tagName.toLowerCase()) return false;
  if (cls !== undefined && !classes.includes(cls)) return false;
  return true;
}
