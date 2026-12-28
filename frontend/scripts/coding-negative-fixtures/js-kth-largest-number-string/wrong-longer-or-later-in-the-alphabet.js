// Wrong: `or` lets the text decide also when the first bid is shorter, so '95' counts as higher than '100'.
// Fails: finds the right bid when some bids have more digits than others
// Fails: works with bids of up to 1,000 digits
const isHigher = (a, b) => a.length > b.length || a > b;

export default function lowestWinningBid(bids, copies) {
  const winners = [];
  for (const bid of bids) {
    let place = winners.length;
    while (place > 0 && isHigher(bid, winners[place - 1])) place -= 1;
    winners.splice(place, 0, bid);
    if (winners.length > copies) winners.pop();
  }
  return winners[copies - 1];
}
