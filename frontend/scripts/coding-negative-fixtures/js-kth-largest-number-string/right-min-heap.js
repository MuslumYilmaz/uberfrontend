// Right: a heap that holds the winners so far, with the lowest of them on top.
const isLower = (a, b) => (a.length === b.length ? a < b : a.length < b.length);

export default function lowestWinningBid(bids, copies) {
  const heap = [];
  const swap = (i, j) => {
    [heap[i], heap[j]] = [heap[j], heap[i]];
  };
  const up = (index) => {
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (!isLower(heap[index], heap[parent])) return;
      swap(index, parent);
      index = parent;
    }
  };
  const down = (index) => {
    while (true) {
      let lowest = index;
      for (const child of [2 * index + 1, 2 * index + 2]) {
        if (child < heap.length && isLower(heap[child], heap[lowest])) lowest = child;
      }
      if (lowest === index) return;
      swap(index, lowest);
      index = lowest;
    }
  };
  for (const bid of bids) {
    if (heap.length < copies) {
      heap.push(bid);
      up(heap.length - 1);
    } else if (isLower(heap[0], bid)) {
      heap[0] = bid;
      down(0);
    }
  }
  return heap[0];
}
