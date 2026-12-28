// Wrong: sorts bids that were filled up with zeros, and returns one of them with its zeros.
// Fails: finds the right bid when some bids have more digits than others
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const width = Math.max(...bids.map((bid) => bid.length));
  const padded = bids.map((bid) => bid.padStart(width, '0'));
  return padded.sort().reverse()[copies - 1];
}
