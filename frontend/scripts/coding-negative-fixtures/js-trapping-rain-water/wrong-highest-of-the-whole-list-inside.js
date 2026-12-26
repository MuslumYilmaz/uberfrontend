// Wrong: fills up to the highest column of the whole list, but only between the first and the last column.
// Fails: counts the water when one side of the dip is higher
// Fails: lets the water run off at both ends
// Fails: handles a column in the middle of a wide dip
export default function waterAfterRain(heights) {
  let highest = 0;
  for (const height of heights) {
    highest = Math.max(highest, height);
  }
  let water = 0;
  for (let i = 1; i < heights.length - 1; i += 1) {
    water += highest - heights[i];
  }
  return water;
}
