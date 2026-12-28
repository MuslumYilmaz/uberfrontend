// Wrong: a heap whose top moves down along the left children only. Short lists hide the mistake.
// Fails: finds the right bid among hundreds of bids
const isLower = (a, b) => (a.length === b.length ? a < b : a.length < b.length);

export default function lowestWinningBid(bids, copies) {
  const heap = [...bids].slice(0, copies).sort((a, b) => (isLower(a, b) ? -1 : 1));
  for (const bid of bids.slice(copies)) {
    if (!isLower(heap[0], bid)) continue;
    let index = 0;
    heap[0] = bid;
    while (2 * index + 1 < copies && isLower(heap[2 * index + 1], heap[index])) {
      const child = 2 * index + 1;
      [heap[index], heap[child]] = [heap[child], heap[index]];
      index = child;
    }
  }
  return heap[0];
}
