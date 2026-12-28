// Right: quickselect. It looks for the place of one bid and does not put the others in order.
export default function lowestWinningBid(bids, copies) {
  let amounts = bids.map((bid) => BigInt(bid));
  let place = copies;
  while (true) {
    const pivot = amounts[Math.floor(amounts.length / 2)];
    const higher = amounts.filter((amount) => amount > pivot);
    const equal = amounts.filter((amount) => amount === pivot);
    if (place <= higher.length) {
      amounts = higher;
    } else if (place <= higher.length + equal.length) {
      return String(pivot);
    } else {
      place -= higher.length + equal.length;
      amounts = amounts.filter((amount) => amount < pivot);
    }
  }
}
