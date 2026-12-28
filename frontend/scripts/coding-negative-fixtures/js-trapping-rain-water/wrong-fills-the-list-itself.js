// Wrong: writes the water level into the list that belongs to the caller.
// Fails: leaves the list of heights as it was
export default function waterAfterRain(heights) {
  const highestRight = [];
  let highest = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let highestLeft = 0;
  let water = 0;
  for (let i = 0; i < heights.length; i += 1) {
    highestLeft = Math.max(highestLeft, heights[i]);
    const level = Math.min(highestLeft, highestRight[i]);
    water += level - heights[i];
    heights[i] = level;
  }
  return water;
}
