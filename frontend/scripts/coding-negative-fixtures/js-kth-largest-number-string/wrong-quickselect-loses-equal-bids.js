// Wrong: quickselect that forgets the bids equal to the pivot, except for the pivot itself.
// Fails: gives equal bids a copy each
export default function lowestWinningBid(bids, copies) {
  let amounts = bids.map((bid) => BigInt(bid));
  let place = copies;
  while (amounts.length > 0) {
    const pivot = amounts[0];
    const higher = amounts.filter((amount) => amount > pivot);
    if (place === higher.length + 1) return String(pivot);
    if (place <= higher.length) {
      amounts = higher;
    } else {
      place -= higher.length + 1;
      amounts = amounts.filter((amount) => amount < pivot);
    }
  }
}
