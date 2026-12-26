// Right: compares the two columns at the pointers instead of the highest columns so far, and stops when they meet.
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  let water = 0;
  while (left < right) {
    if (heights[left] < heights[right]) {
      if (heights[left] >= highestLeft) {
        highestLeft = heights[left];
      } else {
        water += highestLeft - heights[left];
      }
      left += 1;
    } else {
      if (heights[right] >= highestRight) {
        highestRight = heights[right];
      } else {
        water += highestRight - heights[right];
      }
      right -= 1;
    }
  }
  return water;
}
