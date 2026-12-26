// Wrong: quickselect that moves the bids around in the list of the caller.
// Fails: leaves the list of bids as it was
const isHigher = (a, b) => (a.length === b.length ? a > b : a.length > b.length);

export default function lowestWinningBid(bids, copies) {
  let first = 0;
  let last = bids.length - 1;
  while (first < last) {
    const pivot = bids[last];
    let place = first;
    for (let i = first; i < last; i += 1) {
      if (isHigher(bids[i], pivot)) {
        [bids[i], bids[place]] = [bids[place], bids[i]];
        place += 1;
      }
    }
    [bids[last], bids[place]] = [bids[place], bids[last]];
    if (place === copies - 1) return pivot;
    if (place < copies - 1) first = place + 1;
    else last = place - 1;
  }
  return bids[copies - 1];
}
