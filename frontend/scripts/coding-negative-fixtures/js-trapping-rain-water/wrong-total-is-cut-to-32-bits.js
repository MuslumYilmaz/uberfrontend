// Wrong: `| 0` cuts the total to 32 bits.
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  let water = 0;
  while (left <= right) {
    highestLeft = Math.max(highestLeft, heights[left]);
    highestRight = Math.max(highestRight, heights[right]);
    if (highestLeft <= highestRight) {
      water = (water + highestLeft - heights[left]) | 0;
      left += 1;
    } else {
      water = (water + highestRight - heights[right]) | 0;
      right -= 1;
    }
  }
  return water;
}
