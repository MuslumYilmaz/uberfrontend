// Wrong: compares equally long bids from the last digit to the first one, and the last digit that differs decides.
// Fails: returns the lowest bid that wins a copy
// Fails: works with one copy and with a copy for every bid
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
function compare(a, b) {
  if (a.length !== b.length) return b.length - a.length;
  for (let i = a.length - 1; i >= 0; i -= 1) {
    if (a[i] !== b[i]) return b[i] - a[i];
  }
  return 0;
}

export default function lowestWinningBid(bids, copies) {
  return [...bids].sort(compare)[copies - 1];
}
