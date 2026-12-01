// Right: walks the tree with an explicit stack instead of recursion, pushing closing tags as work items, and collects the output in an array.
const VOID = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];

function escapeText(value) {
  let out = '';
  for (const char of value) {
    if (char === '&') out += '&amp;';
    else if (char === '<') out += '&lt;';
    else if (char === '>') out += '&gt;';
    else if (char === '"') out += '&quot;';
    else if (char === "'") out += '&#39;';
    else out += char;
  }
  return out;
}

function attributeText(attrs) {
  const parts = [];
  for (const name of Object.keys(attrs)) {
    if (!/^[A-Za-z_][\w:.-]*$/.test(name)) throw new TypeError('bad attribute name: ' + name);
    const value = attrs[name];
    switch (typeof value) {
      case 'undefined':
        break;
      case 'boolean':
        if (value) parts.push(name);
        break;
      case 'string':
      case 'number':
        parts.push(`${name}="${escapeText(String(value))}"`);
        break;
      default:
        if (value !== null) throw new TypeError('bad value for attribute ' + name);
    }
  }
  return parts.map((part) => ' ' + part).join('');
}

export default function toHtml(root) {
  const out = [];
  const work = [{ node: root }];
  while (work.length > 0) {
    const item = work.pop();
    if ('close' in item) {
      out.push(item.close);
      continue;
    }
    const { node } = item;
    if (node == null || node === true || node === false) continue;
    if (typeof node === 'string') {
      out.push(escapeText(node));
      continue;
    }
    if (typeof node === 'number') {
      out.push(String(node));
      continue;
    }
    if (typeof node !== 'object' || Array.isArray(node) || typeof node.tag !== 'string' || !/^[A-Za-z][A-Za-z\d-]*$/.test(node.tag)) {
      throw new TypeError('not a node');
    }
    const children = node.children || [];
    const attrs = node.attrs || {};
    out.push(`<${node.tag}${attributeText(attrs)}>`);
    if (VOID.includes(node.tag)) {
      if (children.length) throw new TypeError(`${node.tag} cannot have children`);
      continue;
    }
    work.push({ close: `</${node.tag}>` });
    for (let index = children.length - 1; index >= 0; index -= 1) work.push({ node: children[index] });
  }
  return out.join('');
}
