// Wrong: goes through the bids once, but passes over a bid when an equal one already wins.
// Fails: gives equal bids a copy each
export default function lowestWinningBid(bids, copies) {
  const winners = [];
  for (const bid of bids) {
    if (winners.includes(bid)) continue;
    winners.push(bid);
    winners.sort((a, b) => b.length - a.length || (a < b ? 1 : -1));
    if (winners.length > copies) winners.pop();
  }
  return winners[winners.length - 1];
}
