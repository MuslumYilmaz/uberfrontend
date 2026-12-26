// Right: no sorting. The answer is the bid that has fewer than `copies` higher bids and enough bids of its own height.
export default function lowestWinningBid(bids, copies) {
  const isHigher = (a, b) => a.length > b.length || (a.length === b.length && a > b);
  return bids.find((bid) => {
    const higher = bids.filter((other) => isHigher(other, bid)).length;
    const equal = bids.filter((other) => other === bid).length;
    return higher < copies && copies <= higher + equal;
  });
}
