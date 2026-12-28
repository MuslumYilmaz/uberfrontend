// Wrong: searches the rest of the list for the other side of each dip. Where the columns only get lower, that is the
// whole rest every time.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  let water = 0;
  let left = 0;
  while (left < heights.length - 1) {
    let right = left + 1;
    for (let i = left + 1; i < heights.length; i += 1) {
      if (heights[i] >= heights[right]) {
        right = i;
      }
      if (heights[i] >= heights[left]) {
        break;
      }
    }
    const level = Math.min(heights[left], heights[right]);
    for (let i = left + 1; i < right; i += 1) {
      water += level - heights[i];
    }
    left = right;
  }
  return water;
}
