// Wrong: adds the difference before it updates the highest column, so a new highest column adds a negative number.
// Fails: counts the water in one dip
// Fails: lets the water run off at both ends
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  let water = 0;
  while (left <= right) {
    if (highestLeft <= highestRight) {
      water += highestLeft - heights[left];
      highestLeft = Math.max(highestLeft, heights[left]);
      left += 1;
    } else {
      water += highestRight - heights[right];
      highestRight = Math.max(highestRight, heights[right]);
      right -= 1;
    }
  }
  return water;
}
