// Wrong: reverses the groups recursively, one call per group, which overflows the stack on a 100,000-node list with k of 2.
// Fails: reverses lists of 20,000 and 100,000 nodes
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
  const sentinel = { value: undefined, next: null };
  let tail = sentinel;
  while (a !== null && b !== null) {
    if (b.value < a.value) {
      tail.next = b;
      b = b.next;
    } else {
      tail.next = a;
      a = a.next;
    }
    tail = tail.next;
  }
  tail.next = a !== null ? a : b;
  return sentinel.next;
}

function reverseInGroups(head, k) {
  assertList(head, 'reverseInGroups');
  if (!Number.isInteger(k) || k < 1) {
    throw new TypeError('reverseInGroups expects k to be an integer of at least 1');
  }
  const reverseFrom = (start) => {
    let probe = start;
    let count = 0;
    while (probe !== null && count < k) {
      probe = probe.next;
      count++;
    }
    if (count < k) {
      return start;
    }
    let prev = reverseFrom(probe);
    let node = start;
    for (let i = 0; i < k; i++) {
      const next = node.next;
      node.next = prev;
      prev = node;
      node = next;
    }
    return prev;
  };
  return reverseFrom(head);
}

const linkedListOps = { fromArray, toArray, mergeSorted, reverseInGroups };
export default linkedListOps;
