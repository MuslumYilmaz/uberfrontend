// Wrong: deleteNode matches with Object.is, so 0 and -0 differ although the contract promises strict equality, where 0 === -0.
// Fails: compares values with strict equality in deleteNode
function assertList(head, name) {
  if (head !== null && (typeof head !== 'object' || !('next' in head))) {
    throw new TypeError(`${name} expects a list head: null or a node with a next property`);
  }
}

function fromArray(values) {
  if (!Array.isArray(values)) {
    throw new TypeError('fromArray expects an array');
  }
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head };
  }
  return head;
}

function toArray(head) {
  assertList(head, 'toArray');
  const values = [];
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value);
  }
  return values;
}

function deleteNode(head, value) {
  assertList(head, 'deleteNode');
  if (head === null) {
    return null;
  }
  if (Object.is(head.value, value)) {
    return head.next;
  }
  let previous = head;
  while (previous.next !== null && !Object.is(previous.next.value, value)) {
    previous = previous.next;
  }
  if (previous.next !== null) {
    previous.next = previous.next.next;
  }
  return head;
}

function removeDuplicates(head) {
  assertList(head, 'removeDuplicates');
  if (head === null) {
    return null;
  }
  const seen = new Set([head.value]);
  let previous = head;
  while (previous.next !== null) {
    if (seen.has(previous.next.value)) {
      previous.next = previous.next.next;
    } else {
      seen.add(previous.next.value);
      previous = previous.next;
    }
  }
  return head;
}

const linkedList = { fromArray, toArray, deleteNode, removeDuplicates };
export default linkedList;
