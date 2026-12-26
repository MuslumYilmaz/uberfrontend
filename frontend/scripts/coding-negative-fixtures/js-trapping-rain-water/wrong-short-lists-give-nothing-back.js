// Wrong: leaves the function without a number when the list is too short.
// Fails: returns 0 for fewer than three columns
export default function waterAfterRain(heights) {
  if (heights.length < 3) {
    return;
  }
  const highestRight = [];
  let highest = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let highestLeft = 0;
  let water = 0;
  heights.forEach((height, i) => {
    highestLeft = Math.max(highestLeft, height);
    water += Math.min(highestLeft, highestRight[i]) - height;
  });
  return water;
}
