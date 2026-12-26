// Right: keeps the winners in order and finds the place of a new one with a binary search.
export default function lowestWinningBid(bids, copies) {
  const isHigher = (a, b) => BigInt(a) > BigInt(b);
  const winners = [];
  for (const bid of bids) {
    let low = 0;
    let high = winners.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (isHigher(bid, winners[middle])) high = middle;
      else low = middle + 1;
    }
    winners.splice(low, 0, bid);
    winners.length = Math.min(winners.length, copies);
  }
  return winners[winners.length - 1];
}
