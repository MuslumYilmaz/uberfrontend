// Right: converts both bids inside the comparison. That converts them again and again, but the order is right.
export default function lowestWinningBid(bids, copies) {
  const fromHighToLow = bids.slice();
  fromHighToLow.sort((a, b) => {
    if (BigInt(a) > BigInt(b)) return -1;
    if (BigInt(a) < BigInt(b)) return 1;
    return 0;
  });
  return fromHighToLow[copies - 1];
}
