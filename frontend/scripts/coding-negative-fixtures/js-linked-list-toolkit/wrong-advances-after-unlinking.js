// Wrong: moves previous forward right after unlinking a duplicate, so the node that slid into that place is never checked.
// Fails: removes later duplicates and keeps the first occurrence
// Fails: agrees with an array model on generated lists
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
      if (previous.next === null) {
        break;
      }
    } else {
      seen.add(previous.next.value);
    }
    previous = previous.next;
  }
  return head;
}

const linkedList = { fromArray, toArray, deleteNode, removeDuplicates };
export default linkedList;
