// Right: nodes from a small class, a tail found by walking, and an explicit length count used to stop walks.
class Node {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

function assertRing(head, name) {
  if (head !== null && (typeof head !== 'object' || !('next' in head))) throw new TypeError(`${name} expects a ring head`);
}

function walk(head, name) {
  const nodes = [head];
  let node = head.next;
  while (node !== head) {
    if (node === null || typeof node !== 'object') throw new TypeError(`${name} expects a ring`);
    nodes.push(node);
    node = node.next;
  }
  return nodes;
}

function fromArray(values) {
  if (!Array.isArray(values)) throw new TypeError('fromArray expects an array');
  let head = null;
  let tail = null;
  for (const value of values) {
    const node = new Node(value);
    if (head === null) head = node;
    else tail.next = node;
    tail = node;
  }
  if (tail !== null) tail.next = head;
  return head;
}

function toArray(head) {
  assertRing(head, 'toArray');
  return head === null ? [] : walk(head, 'toArray').map((node) => node.value);
}

function insert(head, value) {
  assertRing(head, 'insert');
  const node = new Node(value);
  if (head === null) {
    node.next = node;
    return node;
  }
  const nodes = walk(head, 'insert');
  nodes[nodes.length - 1].next = node;
  node.next = head;
  return head;
}

function remove(head, value) {
  assertRing(head, 'remove');
  if (head === null) return null;
  const nodes = walk(head, 'remove');
  const index = nodes.findIndex((node) => node.value === value);
  if (index === -1) return head;
  if (nodes.length === 1) return null;
  const before = nodes[(index + nodes.length - 1) % nodes.length];
  before.next = nodes[index].next;
  return index === 0 ? nodes[1] : head;
}

export default { fromArray, toArray, insert, remove };
