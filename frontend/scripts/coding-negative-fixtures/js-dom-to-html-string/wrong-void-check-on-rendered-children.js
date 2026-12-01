// Wrong: decides whether a void element has children from what the children render, so children such as [null] or [false] slip through. From the round-1 review.
// Fails: throws a TypeError for a void element given children
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const TAG_NAME = /^[A-Za-z][A-Za-z0-9-]*$/;
const ATTRIBUTE_NAME = /^[A-Za-z_][A-Za-z0-9_:.-]*$/;
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const escapeHtml = (text) => text.replace(/[&<>"']/g, (char) => ENTITIES[char]);

function renderAttributes(attrs) {
  let html = '';
  for (const [name, value] of Object.entries(attrs)) {
    if (!ATTRIBUTE_NAME.test(name)) throw new TypeError('invalid attribute name');
    if (value === false || value === null || value === undefined) continue;
    if (value === true) {
      html += ` ${name}`;
    } else if (typeof value === 'string' || typeof value === 'number') {
      html += ` ${name}="${escapeHtml(String(value))}"`;
    } else {
      throw new TypeError('invalid attribute value');
    }
  }
  return html;
}

function renderNode(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string') return escapeHtml(node);
  if (typeof node === 'number') return String(node);
  if (typeof node !== 'object' || Array.isArray(node)) throw new TypeError('invalid node');
  const { tag } = node;
  if (typeof tag !== 'string' || !TAG_NAME.test(tag)) throw new TypeError('invalid tag');
  const children = node.children ?? [];
  const open = `<${tag}${renderAttributes(node.attrs ?? {})}>`;
  const inner = children.map((child) => renderNode(child)).join('');
  if (VOID_TAGS.has(tag)) {
    if (inner !== '') throw new TypeError('void element with children');
    return open;
  }
  return `${open}${inner}</${tag}>`;
}

export default function toHtml(node) {
  return renderNode(node);
}
