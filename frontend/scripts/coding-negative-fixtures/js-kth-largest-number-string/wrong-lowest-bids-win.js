// Wrong: sorts from low to high and counts from the front, so the lowest bids win.
// Fails: returns the lowest bid that wins a copy
// Fails: works with one copy and with a copy for every bid
// Fails: finds the right bid when some bids have more digits than others
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map((bid) => BigInt(bid));
  amounts.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return String(amounts[copies - 1]);
}
