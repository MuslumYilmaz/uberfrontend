// Wrong: `sort()` without a comparison function sorts numbers as text, and then 9 is higher than 120.
// Fails: counts the water in longer landscapes
export default function waterAfterRain(heights) {
  const highest = [...heights].sort()[heights.length - 1];
  const top = heights.indexOf(highest);
  let water = 0;
  let level = 0;
  for (let i = 0; i < top; i += 1) {
    level = Math.max(level, heights[i]);
    water += level - heights[i];
  }
  level = 0;
  for (let i = heights.length - 1; i > top; i -= 1) {
    level = Math.max(level, heights[i]);
    water += level - heights[i];
  }
  return water;
}
