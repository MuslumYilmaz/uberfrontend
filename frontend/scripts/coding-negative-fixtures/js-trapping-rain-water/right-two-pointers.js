// Right: the second approach of the page, with two pointers and no extra list.
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  let water = 0;

  while (left <= right) {
    highestLeft = Math.max(highestLeft, heights[left]);
    highestRight = Math.max(highestRight, heights[right]);

    // Columns in the middle can only raise the higher side. The lower one decides.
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
