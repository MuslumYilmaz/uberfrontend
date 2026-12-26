// Wrong: compares the lengths only, so equally long bids stay in the order of the list.
// Fails: returns the lowest bid that wins a copy
// Fails: works with one copy and with a copy for every bid
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
// Fails: gives equal bids a copy each
// Fails: finds the right bid among hundreds of bids
export default function lowestWinningBid(bids, copies) {
  return [...bids].sort((a, b) => b.length - a.length)[copies - 1];
}
