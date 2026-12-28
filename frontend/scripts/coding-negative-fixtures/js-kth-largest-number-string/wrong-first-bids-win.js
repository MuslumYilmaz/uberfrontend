// Wrong: gives the copies to the first bids and returns the lowest of these.
// Fails: returns the lowest bid that wins a copy
// Fails: works with one copy and with a copy for every bid
// Fails: finds the right bid when some bids have more digits than others
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
export default function lowestWinningBid(bids, copies) {
  const winners = bids.slice(0, copies);
  winners.sort((a, b) => b.length - a.length || (a < b ? 1 : -1));
  return winners[copies - 1];
}
