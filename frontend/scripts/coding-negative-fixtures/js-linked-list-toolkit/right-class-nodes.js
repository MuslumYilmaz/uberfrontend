// Right: nodes created from a small class instead of object literals; the shape { value, next } is the same, and the edits walk with a loop.
class Node {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

function assertList(head, name) {
  if (head !== null && (typeof head !== 'object' || !('next' in head))) {
    throw new TypeError(`${name} expects a list head`);
  }
}

function fromArray(values) {
  if (!Array.isArray(values)) throw new TypeError('fromArray expects an array');
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new Node(values[i], head);
  return head;
}

function toArray(head) {
  assertList(head, 'toArray');
  const out = [];
  let node = head;
  while (node) {
    out.push(node.value);
    node = node.next;
  }
  return out;
}

function deleteNode(head, value) {
  assertList(head, 'deleteNode');
  if (!head) return null;
  if (head.value === value) return head.next;
  let prev = head;
  while (prev.next && prev.next.value !== value) prev = prev.next;
  if (prev.next) prev.next = prev.next.next;
  return head;
}

function removeDuplicates(head) {
  assertList(head, 'removeDuplicates');
  if (!head) return null;
  const seen = new Set([head.value]);
  let prev = head;
  while (prev.next) {
    if (seen.has(prev.next.value)) prev.next = prev.next.next;
    else {
      seen.add(prev.next.value);
      prev = prev.next;
    }
  }
  return head;
}

export default { fromArray, toArray, deleteNode, removeDuplicates };
