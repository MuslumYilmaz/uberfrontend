// Wrong: looks only at the highest column on the right, so water stays that runs off on the left.
// Fails: lets the water run off at both ends
export default function waterAfterRain(heights) {
  let highestRight = 0;
  let water = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highestRight = Math.max(highestRight, heights[i]);
    water += highestRight - heights[i];
  }
  return water;
}
