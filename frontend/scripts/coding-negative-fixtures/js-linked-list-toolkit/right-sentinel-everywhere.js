// Right: the sentinel approach, which handles the head like any other node.
function assertList(head, name) {
  if (head !== null && (typeof head !== 'object' || !('next' in head))) {
    throw new TypeError(`${name} expects a list head: null or a node with a next property`);
  }
}

function fromArray(values) {
  if (!Array.isArray(values)) {
    throw new TypeError('fromArray expects an array');
  }
  const sentinel = { value: undefined, next: null };
  let tail = sentinel;
  for (const value of values) {
    tail.next = { value, next: null };
    tail = tail.next;
  }
  return sentinel.next;
}

function toArray(head) {
  assertList(head, 'toArray');
  const values = [];
  let node = head;
  while (node !== null) {
    values.push(node.value);
    node = node.next;
  }
  return values;
}

function deleteNode(head, value) {
  assertList(head, 'deleteNode');
  const sentinel = { value: undefined, next: head };
  let previous = sentinel;
  while (previous.next !== null) {
    if (previous.next.value === value) {
      previous.next = previous.next.next;
      break;
    }
    previous = previous.next;
  }
  return sentinel.next;
}

function removeDuplicates(head) {
  assertList(head, 'removeDuplicates');
  const sentinel = { value: undefined, next: head };
  const seen = new Set();
  let previous = sentinel;
  while (previous.next !== null) {
    if (seen.has(previous.next.value)) {
      previous.next = previous.next.next;
    } else {
      seen.add(previous.next.value);
      previous = previous.next;
    }
  }
  return sentinel.next;
}

const linkedList = { fromArray, toArray, deleteNode, removeDuplicates };
export default linkedList;
