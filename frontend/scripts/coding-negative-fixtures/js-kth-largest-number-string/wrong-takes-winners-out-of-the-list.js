// Wrong: takes the highest bid out of the list of the caller, once for each copy.
// Fails: leaves the list of bids as it was
export default function lowestWinningBid(bids, copies) {
  const isHigher = (a, b) => a.length > b.length || (a.length === b.length && a > b);
  let winner = '';
  for (let sold = 0; sold < copies; sold += 1) {
    const place = bids.reduce((best, bid, index) => (isHigher(bid, bids[best]) ? index : best), 0);
    [winner] = bids.splice(place, 1);
  }
  return winner;
}
