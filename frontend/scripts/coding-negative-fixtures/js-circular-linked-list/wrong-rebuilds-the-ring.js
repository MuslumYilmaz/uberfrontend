// Wrong: insert and remove read the values into an array, edit it and build a new ring, so the caller's nodes are replaced.
// Fails: keeps the head and the existing nodes when inserting
// Fails: removing the head returns the next node and relinks the tail
// Fails: returns the same head, unchanged, when the value is absent
// Fails: compares values with strict equality in remove
// Fails: never matches NaN, tells null from undefined and matches objects by identity
// Fails: keeps the existing nodes instead of rebuilding the ring
// Fails: inserts a value as the new last node
// Fails: removes only the first node whose value matches
// Fails: accepts rings built by hand for insert and remove
function assertRing(head, name) {
  if (head !== null && (typeof head !== 'object' || !('next' in head))) {
    throw new TypeError(`${name} expects a ring head: null or a node with a next property`);
  }
}

function tailOf(head, name) {
  let node = head;
  while (node.next !== head) {
    node = node.next;
    if (node === null || typeof node !== 'object') {
      throw new TypeError(`${name} expects a ring: the last node must point back at the head`);
    }
  }
  return node;
}

function fromArray(values) {
  if (!Array.isArray(values)) {
    throw new TypeError('fromArray expects an array');
  }
  if (values.length === 0) {
    return null;
  }
  const head = { value: values[0], next: null };
  let tail = head;
  for (let i = 1; i < values.length; i++) {
    tail.next = { value: values[i], next: null };
    tail = tail.next;
  }
  tail.next = head;
  return head;
}

function toArray(head) {
  assertRing(head, 'toArray');
  if (head === null) {
    return [];
  }
  const values = [head.value];
  for (let node = head.next; node !== head; node = node.next) {
    if (node === null || typeof node !== 'object') {
      throw new TypeError('toArray expects a ring: the last node must point back at the head');
    }
    values.push(node.value);
  }
  return values;
}

function insert(head, value) {
  assertRing(head, 'insert');
  return fromArray([...toArray(head), value]);
}

function remove(head, value) {
  assertRing(head, 'remove');
  const values = toArray(head);
  const index = values.indexOf(value);
  if (index !== -1) {
    values.splice(index, 1);
  }
  return fromArray(values);
}

const circularList = { fromArray, toArray, insert, remove };
export default circularList;
