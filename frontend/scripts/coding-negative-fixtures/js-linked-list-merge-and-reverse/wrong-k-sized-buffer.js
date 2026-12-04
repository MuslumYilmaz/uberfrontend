// Wrong: allocates a buffer of k slots before probing, so a huge but valid k such as Number.MAX_SAFE_INTEGER throws a RangeError instead of leaving the list unchanged.
// Fails: handles k of 1, k equal to the length and a huge k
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
    const buffer = new Array(k);
    let probe = groupPrev.next;
    let count = 0;
    while (probe !== null && count < k) {
      buffer[count] = probe;
      probe = probe.next;
      count++;
    }
    if (count < k) {
      break;
    }
    const group = new Array(k);
    let node = groupPrev.next;
    for (let i = 0; i < k; i++) {
      group[i] = node;
      node = node.next;
    }
    for (let i = k - 1; i > 0; i--) {
      group[i].next = group[i - 1];
    }
    group[0].next = probe;
    groupPrev.next = group[k - 1];
    groupPrev = group[0];
  }
  return sentinel.next;
}

const linkedListOps = { fromArray, toArray, mergeSorted, reverseInGroups };
export default linkedListOps;
