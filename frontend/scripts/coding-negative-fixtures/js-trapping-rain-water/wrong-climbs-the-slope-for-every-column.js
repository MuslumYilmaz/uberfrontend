// Wrong: climbs from every column to the top of the slope on both sides. The totals are right, but a long slope makes it
// too slow.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  const count = heights.length;
  const highestLeft = [];
  const highestRight = [];
  for (let i = 0, highest = 0; i < count; i += 1) {
    highest = Math.max(highest, heights[i]);
    highestLeft[i] = highest;
  }
  for (let i = count - 1, highest = 0; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let water = 0;
  for (let i = 0; i < count; i += 1) {
    let left = i;
    let right = i;
    while (left > 0 && heights[left - 1] >= heights[left]) left -= 1;
    while (right < count - 1 && heights[right + 1] >= heights[right]) right += 1;
    water += Math.min(highestLeft[left], highestRight[right]) - heights[i];
  }
  return water;
}
