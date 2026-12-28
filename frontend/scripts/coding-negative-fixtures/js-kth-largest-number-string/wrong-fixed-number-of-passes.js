// Wrong: a bubble sort that stops after 100 passes, so the order of a long list is not finished.
// Fails: finds the right bid among hundreds of bids
export default function lowestWinningBid(bids, copies) {
  const ranking = bids.map((bid) => BigInt(bid));
  for (let pass = 0; pass < 100; pass += 1) {
    for (let i = 0; i + 1 < ranking.length; i += 1) {
      if (ranking[i] < ranking[i + 1]) {
        [ranking[i], ranking[i + 1]] = [ranking[i + 1], ranking[i]];
      }
    }
  }
  return String(ranking[copies - 1]);
}
