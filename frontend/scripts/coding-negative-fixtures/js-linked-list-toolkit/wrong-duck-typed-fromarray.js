// Wrong: fromArray accepts anything with reduceRight, so a typed array builds a list instead of throwing a TypeError.
// Fails: throws a TypeError for input that is not a list or an array
function assertList(head, name) {
  if (head !== null && (typeof head !== 'object' || !('next' in head))) {
    throw new TypeError(`${name} expects a list head: null or a node with a next property`);
  }
}

function fromArray(values) {
  if (values === null || values === undefined || typeof values.reduceRight !== 'function') {
    throw new TypeError('fromArray expects an array');
  }
  return values.reduceRight((next, value) => ({ value, next }), null);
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
  if (head.value === value) {
    return head.next;
  }
  let previous = head;
  while (previous.next !== null && previous.next.value !== value) {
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
