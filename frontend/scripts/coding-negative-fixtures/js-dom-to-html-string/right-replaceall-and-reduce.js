// Right: a replaceAll chain with the ampersand first, attributes built with filter, map and join, and children rendered with reduce.
const voidElements = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));

const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const isName = (name, first) => typeof name === 'string' && name.length > 0 && first.test(name[0]) && /^[\w:.-]*$/.test(name.slice(1));

const writeAttributes = (attrs = {}) =>
  Object.entries(attrs ?? {})
    .map(([name, value]) => {
      if (!isName(name, /[A-Za-z_]/)) throw new TypeError(`attribute name ${name}`);
      if (value === true) return ` ${name}`;
      if (value === false || value == null) return '';
      if (typeof value === 'number' || typeof value === 'string') return ` ${name}="${escape(`${value}`)}"`;
      throw new TypeError(`attribute value for ${name}`);
    })
    .join('');

const write = (node) => {
  switch (typeof node) {
    case 'string':
      return escape(node);
    case 'number':
      return `${node}`;
    case 'boolean':
    case 'undefined':
      return '';
    case 'object': {
      if (node === null) return '';
      if (Array.isArray(node)) throw new TypeError('arrays are not nodes');
      const { tag, attrs, children = [] } = node;
      if (!isName(tag, /[A-Za-z]/) || /[_:.]/.test(tag)) throw new TypeError(`tag ${tag}`);
      const open = `<${tag}${writeAttributes(attrs)}>`;
      if (voidElements.has(tag)) {
        if ((children ?? []).length !== 0) throw new TypeError(`${tag} is void`);
        return open;
      }
      return (children ?? []).reduce((html, child) => html + write(child), open) + `</${tag}>`;
    }
    default:
      throw new TypeError(`cannot write a ${typeof node}`);
  }
};

export default write;
