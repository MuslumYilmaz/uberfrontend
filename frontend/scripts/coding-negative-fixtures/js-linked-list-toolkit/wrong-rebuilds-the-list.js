// Wrong: deleteNode and removeDuplicates read the values into an array, edit the array and build a new list, so the caller's nodes are replaced.
// Fails: returns the same head, unchanged, when the value is absent
// Fails: compares values with strict equality in deleteNode
// Fails: keeps the existing node objects
// Fails: leaves a list without duplicates as it is
// Fails: deleting the first node returns the correct head
// Fails: accepts nodes that carry only a next property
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
  const values = toArray(head);
  const index = values.indexOf(value);
  if (index !== -1) {
    values.splice(index, 1);
  }
  return fromArray(values);
}

function removeDuplicates(head) {
  assertList(head, 'removeDuplicates');
  if (head === null) {
    return null;
  }
  return fromArray([...new Set(toArray(head))]);
}

const linkedList = { fromArray, toArray, deleteNode, removeDuplicates };
export default linkedList;
