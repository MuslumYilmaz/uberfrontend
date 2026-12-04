// Wrong: mergeSorted reads both lists into an array, sorts it and builds a new list, so the caller's nodes are replaced.
// Fails: merges when one or both lists are empty
// Fails: keeps the node from the first list first when values tie
// Fails: merges lists holding Infinity and -Infinity
// Fails: reuses the existing nodes when merging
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

function mergeSorted(a, b) {
  assertList(a, 'mergeSorted');
  assertList(b, 'mergeSorted');
  return fromArray([...toArray(a), ...toArray(b)].sort((x, y) => x - y));
}

function reverseInGroups(head, k) {
  assertList(head, 'reverseInGroups');
  if (!Number.isInteger(k) || k < 1) {
    throw new TypeError('reverseInGroups expects k to be an integer of at least 1');
  }
  const sentinel = { value: undefined, next: head };
  let groupPrev = sentinel;
  while (true) {
    let probe = groupPrev.next;
    let count = 0;
    while (probe !== null && count < k) {
      probe = probe.next;
      count++;
    }
    if (count < k) {
      break;
    }
    const first = groupPrev.next;
    let prev = probe;
    let node = first;
    for (let i = 0; i < k; i++) {
      const next = node.next;
      node.next = prev;
      prev = node;
      node = next;
    }
    groupPrev.next = prev;
    groupPrev = first;
  }
  return sentinel.next;
}

const linkedListOps = { fromArray, toArray, mergeSorted, reverseInGroups };
export default linkedListOps;
