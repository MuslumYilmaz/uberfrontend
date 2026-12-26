// Wrong: takes the highest bid out with filter, and every equal bid goes with it.
// Fails: gives equal bids a copy each
export default function lowestWinningBid(bids, copies) {
  let left = bids.map((bid) => BigInt(bid));
  const highest = () => left.reduce((a, b) => (b > a ? b : a), 0n);
  for (let sold = 1; sold < copies; sold += 1) {
    const winner = highest();
    left = left.filter((amount) => amount !== winner);
  }
  return String(highest());
}
