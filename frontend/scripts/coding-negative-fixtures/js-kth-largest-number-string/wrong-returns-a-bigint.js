// Wrong: the bid is right, but it comes back as a BigInt and not as a string.
// Fails: returns the lowest bid that wins a copy
// Fails: works with one copy and with a copy for every bid
// Fails: finds the right bid when some bids have more digits than others
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map((bid) => BigInt(bid));
  amounts.sort((a, b) => (a === b ? 0 : a > b ? -1 : 1));
  return amounts[copies - 1];
}
