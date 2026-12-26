// Wrong: the pointers stop one column too early, and the last column in the middle is never counted.
// Fails: counts the water in one dip
// Fails: counts the water in longer landscapes
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  let water = 0;
  while (left < right - 1) {
    highestLeft = Math.max(highestLeft, heights[left]);
    highestRight = Math.max(highestRight, heights[right]);
    if (highestLeft <= highestRight) {
      water += highestLeft - heights[left];
      left += 1;
    } else {
      water += highestRight - heights[right];
      right -= 1;
    }
  }
  return water;
}
