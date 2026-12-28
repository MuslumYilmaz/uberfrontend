// Wrong: goes from right to left and searches the whole left side again when it has passed the highest column there. The
// totals are right, but in a list that gets higher from left to right, this happens at every second column.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  let water = 0;
  let highestRight = 0;
  let leftAt = heights.length;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highestRight = Math.max(highestRight, heights[i]);
    if (leftAt > i) {
      leftAt = 0;
      for (let j = 1; j <= i; j += 1) {
        if (heights[j] > heights[leftAt]) leftAt = j;
      }
    }
    water += Math.min(heights[leftAt], highestRight) - heights[i];
  }
  return water;
}
