// Wrong: fills up the bids with zeros in the list of the caller, and takes the zeros away only from the result.
// Fails: leaves the list of bids as it was
export default function lowestWinningBid(bids, copies) {
  const width = Math.max(...bids.map((bid) => bid.length));
  for (let i = 0; i < bids.length; i += 1) {
    bids[i] = bids[i].padStart(width, '0');
  }
  const ranking = [...bids].sort().reverse();
  return ranking[copies - 1].replace(/^0+/, '');
}
