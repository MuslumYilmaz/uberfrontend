// Right: a radix sort. It sorts by one digit after the other, from the last digit to the first one.
export default function lowestWinningBid(bids, copies) {
  const width = bids.reduce((longest, bid) => Math.max(longest, bid.length), 0);
  let ranking = [...bids];
  for (let place = 1; place <= width; place += 1) {
    const buckets = Array.from({ length: 10 }, () => []);
    for (const bid of ranking) {
      buckets[9 - Number(bid[bid.length - place] ?? 0)].push(bid);
    }
    ranking = buckets.flat();
  }
  return ranking[copies - 1];
}
