// Wrong: looks for the highest column on both sides again for every column. The totals are right, but it is too slow.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  let water = 0;
  for (let i = 0; i < heights.length; i += 1) {
    let highestLeft = 0;
    for (let j = 0; j <= i; j += 1) {
      highestLeft = Math.max(highestLeft, heights[j]);
    }
    let highestRight = 0;
    for (let j = i; j < heights.length; j += 1) {
      highestRight = Math.max(highestRight, heights[j]);
    }
    water += Math.min(highestLeft, highestRight) - heights[i];
  }
  return water;
}
