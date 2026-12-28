// Wrong: converts the bids, but sort() without a comparison turns the BigInts back into text.
// Fails: finds the right bid when some bids have more digits than others
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map((bid) => BigInt(bid)).sort().reverse();
  return String(amounts[copies - 1]);
}
