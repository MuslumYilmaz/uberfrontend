// Wrong: fills up to the higher one of the two sides.
// Fails: counts the water when one side of the dip is higher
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
    highestLeft = Math.max(highestLeft, height);
    if (highestLeft > height && highestRight[i] > height) {
      water += Math.max(highestLeft, highestRight[i]) - height;
    }
  });
  return water;
}
