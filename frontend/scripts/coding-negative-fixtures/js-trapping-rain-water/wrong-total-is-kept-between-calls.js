// Wrong: the total stands outside of the function, so the next call goes on with the old number.
// Fails: counts the water in one dip
// Fails: returns 0 for fewer than three columns
let water = 0;

export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  while (left <= right) {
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
