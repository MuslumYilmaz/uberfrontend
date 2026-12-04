// Right: the merge picks its head without a sentinel and the group reversal collects each group into an array.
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
  if (a === null) {
    return b;
  }
  if (b === null) {
    return a;
  }
  let head;
  if (b.value < a.value) {
    head = b;
    b = b.next;
  } else {
    head = a;
    a = a.next;
  }
  let tail = head;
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
  return head;
}

function reverseInGroups(head, k) {
  assertList(head, 'reverseInGroups');
  if (!Number.isInteger(k) || k < 1) {
    throw new TypeError('reverseInGroups expects k to be an integer of at least 1');
  }
  const sentinel = { value: undefined, next: head };
  let before = sentinel;
  let node = head;
  while (node !== null) {
    const group = [];
    let probe = node;
    while (probe !== null && group.length < k) {
      group.push(probe);
      probe = probe.next;
    }
    if (group.length < k) {
      break;
    }
    for (let i = group.length - 1; i > 0; i--) {
      group[i].next = group[i - 1];
    }
    group[0].next = probe;
    before.next = group[group.length - 1];
    before = group[0];
    node = probe;
  }
  return sentinel.next;
}

const linkedListOps = { fromArray, toArray, mergeSorted, reverseInGroups };
export default linkedListOps;
