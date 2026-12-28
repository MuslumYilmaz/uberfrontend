// Wrong: `if (!height)` skips the columns without blocks, although they hold the most water.
// Fails: counts the water on columns of height 0
export default function waterAfterRain(heights) {
  const highestRight = [];
  let highest = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let highestLeft = 0;
  let water = 0;
  heights.forEach((height, i) => {
    if (!height) {
      return;
    }
    highestLeft = Math.max(highestLeft, height);
    water += Math.min(highestLeft, highestRight[i]) - height;
  });
  return water;
}
