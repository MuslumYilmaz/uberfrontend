// Wrong: a change updates the node and its parent but not the nodes above, so higher sums go stale.
// Fails: turns a leaf or an inner node into a leaf with a new value
// Fails: gives a leaf children and sums them
// Fails: keeps separate trees independent
// Fails: answers 10,000 changes on a tree of 50,000 leaves
// Fails: answers changes in a chain 800 levels deep
// Fails: keeps every node equal to the sum of its children through generated changes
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
    this.#build(spec, null, staged, 'SumTree');
    this.#nodes = staged;
  }

  value(id) {
    return this.#find(id, 'value').sum;
  }

  setLeaf(id, value) {
    const node = this.#find(id, 'setLeaf');
    if (!Number.isSafeInteger(value)) {
      throw new TypeError('setLeaf expects the value to be a safe integer');
    }
    if (node.children !== null) {
      this.#forget(node.children);
      node.children = null;
    }
    this.#shift(node, value - node.sum);
  }

  addChildren(id, specs) {
    const node = this.#find(id, 'addChildren');
    if (node.children !== null) {
      throw new RangeError(`addChildren expects ${id} to be a leaf`);
    }
    assertSpecList(specs, 'addChildren');
    const staged = new Map();
    const children = specs.map((spec) => this.#build(spec, node, staged, 'addChildren'));
    for (const [key, child] of staged) {
      this.#nodes.set(key, child);
    }
    node.children = children;
    let total = 0;
    for (const child of children) {
      total += child.sum;
    }
    this.#shift(node, total - node.sum);
  }

  #find(id, name) {
    assertId(id, name);
    const node = this.#nodes.get(id);
    if (node === undefined) {
      throw new RangeError(`${name} found no node with the id ${id}`);
    }
    return node;
  }

  #build(spec, parent, staged, name) {
    const { id, value, children } = readSpec(spec, name);
    if (staged.has(id) || this.#nodes.has(id)) {
      throw new RangeError(`${name} found the id ${id} twice`);
    }
    const node = { id, parent, children: null, sum: 0 };
    staged.set(id, node);
    if (children === undefined) {
      node.sum = value;
      return node;
    }
    node.children = children.map((child) => this.#build(child, node, staged, name));
    for (const child of node.children) {
      node.sum += child.sum;
    }
    return node;
  }

  #shift(node, delta) {
    node.sum += delta;
    if (node.parent !== null) {
      node.parent.sum += delta;
    }
  }

  #forget(children) {
    const pending = [...children];
    while (pending.length > 0) {
      const node = pending.pop();
      this.#nodes.delete(node.id);
      if (node.children !== null) {
        pending.push(...node.children);
      }
    }
  }
}

const sumTree = { SumTree };
export default sumTree;
