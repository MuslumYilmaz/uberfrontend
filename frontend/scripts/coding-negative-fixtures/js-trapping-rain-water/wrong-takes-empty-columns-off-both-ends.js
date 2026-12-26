// Wrong: no water can stand on an empty column at one of the ends, so it takes these columns off, but from the list of
// the caller.
// Fails: leaves the list of heights as it was
export default function waterAfterRain(heights) {
  while (heights.length > 0 && heights[0] === 0) heights.shift();
  while (heights.length > 0 && heights[heights.length - 1] === 0) heights.pop();
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  let water = 0;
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
