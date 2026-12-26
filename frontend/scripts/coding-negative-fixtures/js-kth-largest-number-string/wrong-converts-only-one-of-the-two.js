// Wrong: converts only one of the two bids. A BigInt minus a string throws a TypeError.
// Fails: returns the lowest bid that wins a copy
// Fails: works with one copy and with a copy for every bid
// Fails: finds the right bid when some bids have more digits than others
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
// Fails: leaves the list of bids as it was
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => Number(BigInt(b) - a))[copies - 1];
}
