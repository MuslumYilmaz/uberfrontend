// Wrong: goes from the left to the first highest column and from the right to the last one. Nothing counts the water
// between the two.
// Fails: counts the water in one dip
// Fails: adds up several dips of different depth
export default function waterAfterRain(heights) {
  const highest = heights.reduce((max, height) => Math.max(max, height), 0);
  const first = heights.indexOf(highest);
  const last = heights.lastIndexOf(highest);
  let water = 0;
  let level = 0;
  for (let i = 0; i < first; i += 1) {
    level = Math.max(level, heights[i]);
    water += level - heights[i];
  }
  level = 0;
  for (let i = heights.length - 1; i > last; i -= 1) {
    level = Math.max(level, heights[i]);
    water += level - heights[i];
  }
  return water;
}
