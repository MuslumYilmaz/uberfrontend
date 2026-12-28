// Wrong: goes from right to left and counts a dip only when a column as high as its right side comes.
// Fails: counts the water when one side of the dip is higher
export default function waterAfterRain(heights) {
  let side = 0;
  let open = 0;
  let water = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    if (heights[i] >= side) {
      water += open;
      open = 0;
      side = heights[i];
    } else {
      open += side - heights[i];
    }
  }
  return water;
}
