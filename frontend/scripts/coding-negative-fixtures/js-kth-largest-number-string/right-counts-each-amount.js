// Right: counts how often each amount is there and goes down from the highest amount until the copies are gone.
export default function lowestWinningBid(bids, copies) {
  const counts = new Map();
  for (const bid of bids) counts.set(bid, (counts.get(bid) ?? 0) + 1);
  const amounts = [...counts.keys()].sort((a, b) => b.length - a.length || (a < b ? 1 : -1));
  let left = copies;
  for (const amount of amounts) {
    left -= counts.get(amount);
    if (left <= 0) return amount;
  }
}
