// Wrong: moves the pointer on the higher side, where the other side is not known to be high enough.
// Fails: lets the water run off at both ends
// Fails: counts the water in longer landscapes
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  let water = 0;
  while (left <= right) {
    highestLeft = Math.max(highestLeft, heights[left]);
    highestRight = Math.max(highestRight, heights[right]);
    if (highestLeft > highestRight) {
      water += Math.max(0, highestRight - heights[left]);
      left += 1;
    } else {
      water += Math.max(0, highestLeft - heights[right]);
      right -= 1;
    }
  }
  return water;
}
