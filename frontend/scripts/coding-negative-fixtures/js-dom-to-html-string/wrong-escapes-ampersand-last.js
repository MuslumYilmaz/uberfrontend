// Wrong: replaces the characters one after another with & last, so the ampersand of every entity written before it is escaped again.
// Fails: escapes &, <, >, double quotes and single quotes in text, every time they appear
// Fails: escapes attribute values as it escapes text
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const TAG_NAME = /^[A-Za-z][A-Za-z0-9-]*$/;
const ATTRIBUTE_NAME = /^[A-Za-z_][A-Za-z0-9_:.-]*$/;
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const escapeHtml = (text) =>
  text
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('&', '&amp;');

function renderAttributes(attrs) {
  let html = '';
  for (const [name, value] of Object.entries(attrs)) {
    if (!ATTRIBUTE_NAME.test(name)) throw new TypeError(`toHtml: ${JSON.stringify(name)} is not a valid attribute name`);
    if (value === false || value === null || value === undefined) continue;
    if (value === true) {
      html += ` ${name}`;
    } else if (typeof value === 'string' || typeof value === 'number') {
      html += ` ${name}="${escapeHtml(String(value))}"`;
    } else {
      throw new TypeError(`toHtml: the value of ${name} must be a string, a number, a boolean, null or undefined`);
    }
  }
  return html;
}

function renderNode(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string') return escapeHtml(node);
  if (typeof node === 'number') return String(node);
  if (typeof node !== 'object' || Array.isArray(node)) {
    throw new TypeError('toHtml: a node must be an element, a string, a number, a boolean, null or undefined');
  }
  const { tag } = node;
  if (typeof tag !== 'string' || !TAG_NAME.test(tag)) throw new TypeError(`toHtml: ${String(tag)} is not a valid tag name`);
  const attrs = node.attrs ?? {};
  const children = node.children ?? [];
  const open = `<${tag}${renderAttributes(attrs)}>`;
  if (VOID_TAGS.has(tag)) {
    if (children.length > 0) throw new TypeError(`toHtml: <${tag}> is a void element and cannot have children`);
    return open;
  }
  return `${open}${children.map((child) => renderNode(child)).join('')}</${tag}>`;
}

export default function toHtml(node) {
  return renderNode(node);
}
