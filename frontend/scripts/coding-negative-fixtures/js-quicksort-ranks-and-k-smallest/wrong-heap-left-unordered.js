// Wrong: keeps the k smallest values in a max-heap but returns the heap array as it is, which is not in ascending order.
// Fails: kSmallest returns the k smallest values in ascending order
// Fails: kSmallest handles 50,000 values with a small and a large k
// Fails: kSmallest agrees with sorted lists built on generated inputs
function assertValues(values, name) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${name} expects an array of finite numbers`);
  }
  for (let i = 0; i < values.length; i++) {
    if (!(i in values) || typeof values[i] !== 'number' || !Number.isFinite(values[i])) {
      throw new TypeError(`${name} expects every element to be a finite number`);
    }
  }
}

function assertCount(k, length) {
  if (typeof k !== 'number' || !Number.isInteger(k) || k < 0 || k > length) {
    throw new TypeError('kSmallest expects k to be an integer from 0 to the length of values');
  }
}

function sortCopy(list) {
  if (list.length <= 1) {
    return list.slice();
  }
  const pivot = list[list.length >> 1];
  const less = [];
  const same = [];
  const more = [];
  for (const value of list) {
    if (value < pivot) {
      less.push(value);
    } else if (value > pivot) {
      more.push(value);
    } else {
      same.push(value);
    }
  }
  const sorted = sortCopy(less);
  for (const value of same) {
    sorted.push(value);
  }
  for (const value of sortCopy(more)) {
    sorted.push(value);
  }
  return sorted;
}

function quickSort(values) {
  assertValues(values, 'quickSort');
  return sortCopy(values);
}

function countSmaller(values) {
  assertValues(values, 'countSmaller');
  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  const smaller = new Map();
  let seen = 0;
  for (const value of sortCopy([...counts.keys()])) {
    smaller.set(value, seen);
    seen += counts.get(value);
  }
  return values.map((value) => smaller.get(value));
}

function kSmallest(values, k) {
  assertValues(values, 'kSmallest');
  assertCount(k, values.length);
  const heap = [];
  const swap = (i, j) => {
    const held = heap[i];
    heap[i] = heap[j];
    heap[j] = held;
  };
  const siftUp = (i) => {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heap[parent] >= heap[i]) {
        return;
      }
      swap(parent, i);
      i = parent;
    }
  };
  const siftDown = (i) => {
    for (;;) {
      const left = 2 * i + 1;
      const right = left + 1;
      let largest = i;
      if (left < heap.length && heap[left] > heap[largest]) {
        largest = left;
      }
      if (right < heap.length && heap[right] > heap[largest]) {
        largest = right;
      }
      if (largest === i) {
        return;
      }
      swap(i, largest);
      i = largest;
    }
  };
  for (const value of values) {
    if (heap.length < k) {
      heap.push(value);
      siftUp(heap.length - 1);
    } else if (k > 0 && value < heap[0]) {
      heap[0] = value;
      siftDown(0);
    }
  }
  return heap;
}

const ordering = { quickSort, countSmaller, kSmallest };
export default ordering;
