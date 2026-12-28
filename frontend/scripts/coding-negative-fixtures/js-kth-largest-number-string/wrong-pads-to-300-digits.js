// Wrong: 300 digits look like enough, but a longer bid gets no zeros and is compared as text.
// Fails: works with bids of up to 1,000 digits
const WIDTH = 300;

export default function lowestWinningBid(bids, copies) {
  const ranking = [...bids].sort((a, b) => {
    const left = a.padStart(WIDTH, '0');
    const right = b.padStart(WIDTH, '0');
    if (left === right) return 0;
    return left > right ? -1 : 1;
  });
  return ranking[copies - 1];
}
