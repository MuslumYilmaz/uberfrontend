// Wrong: a new winner replaces the last one, but the winners are not put in order again.
// Fails: returns the lowest bid that wins a copy
// Fails: finds the right bid when some bids have more digits than others
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
export default function lowestWinningBid(bids, copies) {
  const isHigher = (a, b) => a.length > b.length || (a.length === b.length && a > b);
  const winners = bids.slice(0, copies).sort((a, b) => (isHigher(a, b) ? -1 : 1));
  for (const bid of bids.slice(copies)) {
    if (isHigher(bid, winners[copies - 1])) winners[copies - 1] = bid;
  }
  return winners[copies - 1];
}
