// Wrong: the first winners get their order inside the loop. With a copy for every bid, the loop never runs.
// Fails: works with one copy and with a copy for every bid
export default function lowestWinningBid(bids, copies) {
  const winners = bids.slice(0, copies);
  for (const bid of bids.slice(copies)) {
    winners.push(bid);
    winners.sort((a, b) => b.length - a.length || (a < b ? 1 : -1));
    winners.pop();
  }
  return winners[copies - 1];
}
