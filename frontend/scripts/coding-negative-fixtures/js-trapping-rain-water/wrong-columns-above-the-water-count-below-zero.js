// Wrong: compares only the columns before and after a column. One that stands out of the water adds a negative number.
// Fails: counts the water when one side of the dip is higher
// Fails: lets the water run off at both ends
export default function waterAfterRain(heights) {
  const last = heights.length - 1;
  const highestAfter = new Array(heights.length).fill(0);
  for (let i = last - 1; i >= 0; i -= 1) {
    highestAfter[i] = Math.max(highestAfter[i + 1], heights[i + 1]);
  }
  let highestBefore = 0;
  let water = 0;
  for (let i = 1; i < last; i += 1) {
    highestBefore = Math.max(highestBefore, heights[i - 1]);
    water += Math.min(highestBefore, highestAfter[i]) - heights[i];
  }
  return water;
}
