// Wrong: starts with the first and the last column. In an empty list there is none, and the result is NaN.
// Fails: returns 0 for fewer than three columns
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = heights[left];
  let highestRight = heights[right];
  let water = 0;
  do {
    if (highestLeft <= highestRight) {
      highestLeft = Math.max(highestLeft, heights[left]);
      water += highestLeft - heights[left];
      left += 1;
    } else {
      highestRight = Math.max(highestRight, heights[right]);
      water += highestRight - heights[right];
      right -= 1;
    }
  } while (left <= right);
  return water;
}
