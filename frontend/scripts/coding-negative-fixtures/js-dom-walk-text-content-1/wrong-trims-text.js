// Wrong: trims every text node, so the space between two words disappears.
// Fails: collects text in document order
export default function collectText(node) {
  if (!node) return '';
  if (node.nodeType === 3) return (node.nodeValue || '').trim();

  let text = '';
  for (const child of node.childNodes || []) {
    text += collectText(child);
  }
  return text;
}
