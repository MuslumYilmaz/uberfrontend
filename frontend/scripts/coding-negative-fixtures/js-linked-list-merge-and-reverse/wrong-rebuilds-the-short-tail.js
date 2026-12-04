// Wrong: rebuilds the final short group as fresh nodes instead of leaving it in place.
// Fails: leaves a final group shorter than k in its order
// Fails: handles k of 1, k equal to the length and a huge k
// Fails: relinks the nodes so the new head is the old second node
// Fails: reverses empty and single-node lists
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
      let node = groupPrev.next;
      groupPrev.next = null;
      let tail = groupPrev;
      while (node !== null) {
        tail.next = { value: node.value, next: null };
        tail = tail.next;
        node = node.next;
      }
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
