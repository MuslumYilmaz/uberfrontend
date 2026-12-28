// Wrong: `Math.max(...heights)` passes every height as an argument, and for a very long list the engine gives up.
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  const top = heights.indexOf(Math.max(...heights));
  let water = 0;
  let highest = 0;
  for (let i = 0; i < top; i += 1) {
    highest = Math.max(highest, heights[i]);
    water += highest - heights[i];
  }
  highest = 0;
  for (let i = heights.length - 1; i > top; i -= 1) {
    highest = Math.max(highest, heights[i]);
    water += highest - heights[i];
  }
  return water;
}
