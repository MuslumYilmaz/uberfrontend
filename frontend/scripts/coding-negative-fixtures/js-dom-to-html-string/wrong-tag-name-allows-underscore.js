// Wrong: checks tag names with the \w class, which also lets underscores through. From the round-1 review.
// Fails: throws a TypeError for a tag that is not a valid name
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const TAG_NAME = /^[A-Za-z][\w-]*$/;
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
  if (VOID_TAGS.has(tag)) {
    if (children.length > 0) throw new TypeError('void element with children');
    return open;
  }
  return `${open}${children.map((child) => renderNode(child)).join('')}</${tag}>`;
}

export default function toHtml(node) {
  return renderNode(node);
}
