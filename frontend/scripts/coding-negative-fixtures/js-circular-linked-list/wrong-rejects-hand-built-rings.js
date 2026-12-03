// Wrong: insert and remove accept only rings this module built, so a ring of plain { value, next } objects closed by hand is rejected.
// Fails: accepts rings built by hand for insert and remove
const MADE_HERE = new WeakSet();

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
  MADE_HERE.add(head);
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
  const node = { value, next: null };
  if (head === null) {
    node.next = node;
    MADE_HERE.add(node);
    return node;
  }
  if (!MADE_HERE.has(head)) {
    throw new TypeError('insert expects a ring made by this module');
  }
  const tail = tailOf(head, 'insert');
  node.next = head;
  tail.next = node;
  return head;
}

function remove(head, value) {
  assertRing(head, 'remove');
  if (head === null) {
    return null;
  }
  if (!MADE_HERE.has(head)) {
    throw new TypeError('remove expects a ring made by this module');
  }
  const tail = tailOf(head, 'remove');
  if (head.value === value) {
    if (tail === head) {
      return null;
    }
    tail.next = head.next;
    MADE_HERE.add(head.next);
    return head.next;
  }
  let previous = head;
  while (previous.next !== head && previous.next.value !== value) {
    previous = previous.next;
  }
  if (previous.next !== head) {
    previous.next = previous.next.next;
  }
  return head;
}

const circularList = { fromArray, toArray, insert, remove };
export default circularList;
