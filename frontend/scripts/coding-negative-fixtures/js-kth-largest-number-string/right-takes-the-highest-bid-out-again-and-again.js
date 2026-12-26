// Right: takes the highest bid out of a copy, once for each copy that is sold.
export default function lowestWinningBid(bids, copies) {
  const left = Array.from(bids, BigInt);
  let winner;
  for (let sold = 0; sold < copies; sold += 1) {
    winner = left.reduce((highest, bid) => (bid > highest ? bid : highest));
    left.splice(left.indexOf(winner), 1);
  }
  return winner.toString();
}
