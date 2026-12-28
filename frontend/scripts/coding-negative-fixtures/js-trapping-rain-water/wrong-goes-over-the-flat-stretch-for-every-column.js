// Wrong: takes a flat stretch as one floor, but goes over the whole stretch again for each of its columns. The totals are
// right, but a wide flat floor makes it too slow.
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
    let start = i;
    let end = i;
    while (start > 0 && heights[start - 1] === heights[i]) start -= 1;
    while (end < count - 1 && heights[end + 1] === heights[i]) end += 1;
    water += Math.min(highestLeft[start], highestRight[end]) - heights[i];
  }
  return water;
}
