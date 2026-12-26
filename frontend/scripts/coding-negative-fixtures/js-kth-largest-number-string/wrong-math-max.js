// Wrong: takes the highest number out again and again with Math.max.
// Fails: tells bids apart that differ in the last digit only
// Fails: works with bids of up to 1,000 digits
export default function lowestWinningBid(bids, copies) {
  const amounts = bids.map(Number);
  let highest;
  for (let sold = 0; sold < copies; sold += 1) {
    highest = Math.max(...amounts);
    amounts.splice(amounts.indexOf(highest), 1);
  }
  return String(highest);
}
