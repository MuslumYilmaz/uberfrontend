// Right: raises one water level from the lower one of the two outer columns.
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let level = 0;
  let water = 0;
  while (left < right) {
    const lower = heights[heights[left] < heights[right] ? left++ : right--];
    level = Math.max(level, lower);
    water += level - lower;
  }
  return water;
}
