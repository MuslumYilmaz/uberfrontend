// Right: after a change, each ancestor is recomputed from its children's stored sums, walking up to the root.
function assertId(id, name) {
  if (typeof id !== 'string' || id === '') {
    throw new TypeError(`${name} expects an id: a non-empty string`);
  }
}

function assertSpecList(specs, name) {
  if (!Array.isArray(specs) || specs.length === 0) {
    throw new TypeError(`${name} expects a non-empty array of specs`);
  }
  for (let i = 0; i < specs.length; i++) {
    if (!(i in specs)) {
      throw new TypeError(`${name} expects an array of specs without empty slots`);
    }
  }
}

function readSpec(spec, name) {
  if (typeof spec !== 'object' || spec === null || Array.isArray(spec)) {
    throw new TypeError(`${name} expects every spec to be an object`);
  }
  const { id, value, children } = spec;
  assertId(id, name);
  if ((value === undefined) === (children === undefined)) {
    throw new TypeError(`${name} expects every spec to have exactly one of value and children`);
  }
  if (children === undefined && !Number.isSafeInteger(value)) {
    throw new TypeError(`${name} expects a leaf value to be a safe integer`);
  }
  if (children !== undefined) {
    assertSpecList(children, name);
  }
  return { id, value, children };
}

class SumTree {
  #nodes = new Map();

  constructor(spec) {
    const staged = new Map();
    this.#make(spec, null, staged, 'SumTree');
    this.#nodes = staged;
  }

  value(id) {
    return this.#get(id, 'value').total;
  }

  setLeaf(id, value) {
    const node = this.#get(id, 'setLeaf');
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError('setLeaf expects a safe integer value');
    }
    const below = node.kids ?? [];
    while (below.length > 0) {
      const gone = below.pop();
      this.#nodes.delete(gone.name);
      below.push(...(gone.kids ?? []));
    }
    node.kids = null;
    node.total = value;
    this.#resum(node.up);
  }

  addChildren(id, specs) {
    const node = this.#get(id, 'addChildren');
    if (node.kids !== null) {
      throw new RangeError('addChildren expects a leaf');
    }
    assertSpecList(specs, 'addChildren');
    const staged = new Map();
    const kids = [];
    for (const spec of specs) {
      kids.push(this.#make(spec, node, staged, 'addChildren'));
    }
    staged.forEach((made, key) => this.#nodes.set(key, made));
    node.kids = kids;
    this.#resum(node);
  }

  #get(id, name) {
    assertId(id, name);
    if (!this.#nodes.has(id)) {
      throw new RangeError(`${name}: unknown id`);
    }
    return this.#nodes.get(id);
  }

  #make(spec, up, staged, name) {
    const { id, value, children } = readSpec(spec, name);
    if (this.#nodes.has(id) || staged.has(id)) {
      throw new RangeError(`${name}: repeated id`);
    }
    const made = { name: id, up, kids: null, total: 0 };
    staged.set(id, made);
    if (children !== undefined) {
      made.kids = [];
      for (const child of children) {
        made.kids.push(this.#make(child, made, staged, name));
        made.total += made.kids[made.kids.length - 1].total;
      }
    } else {
      made.total = value;
    }
    return made;
  }

  #resum(node) {
    for (let current = node; current !== null; current = current.up) {
      current.total = current.kids.reduce((sum, kid) => sum + kid.total, 0);
    }
  }
}

export default { SumTree };
