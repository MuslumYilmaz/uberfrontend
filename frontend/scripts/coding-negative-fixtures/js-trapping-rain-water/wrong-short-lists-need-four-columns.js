// Wrong: takes every list with fewer than four columns as too short.
// Fails: counts the water in one dip
// Fails: counts the water when one side of the dip is higher
export default function waterAfterRain(heights) {
  if (heights.length <= 3) {
    return 0;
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
