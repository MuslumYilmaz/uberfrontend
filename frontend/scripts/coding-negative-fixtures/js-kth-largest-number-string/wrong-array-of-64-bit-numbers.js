// Wrong: a BigUint64Array holds 64 bits for each entry. Of a longer number only the last 64 bits stay.
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const amounts = new BigUint64Array(bids.map((bid) => BigInt(bid))).sort();
  return String(amounts[amounts.length - copies]);
}
