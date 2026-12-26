// Wrong: one pass through the list moves the lowest bid to the end, but it does not sort the others.
// Fails: returns the lowest bid that wins a copy
// Fails: works with one copy and with a copy for every bid
// Fails: finds the right bid when some bids have more digits than others
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
export default function lowestWinningBid(bids, copies) {
  const ranking = bids.map((bid) => BigInt(bid));
  for (let i = 0; i + 1 < ranking.length; i += 1) {
    if (ranking[i] < ranking[i + 1]) {
      [ranking[i], ranking[i + 1]] = [ranking[i + 1], ranking[i]];
    }
  }
  return String(ranking[copies - 1]);
}
