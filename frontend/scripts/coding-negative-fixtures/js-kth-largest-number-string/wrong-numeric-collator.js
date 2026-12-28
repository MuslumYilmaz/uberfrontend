// Wrong: a collator with the option `numeric` has the same limit as localeCompare with this option.
// Fails: works with bids of up to 1,000 digits
const collator = new Intl.Collator('en', { numeric: true });

export default function lowestWinningBid(bids, copies) {
  const ranking = [...bids].sort(collator.compare);
  return ranking[ranking.length - copies];
}
