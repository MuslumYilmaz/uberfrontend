// Wrong: cuts off the slopes at both ends and fills everything between them up to one level.
// Fails: adds up several dips of different depth
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  while (left < right && heights[left] <= heights[left + 1]) {
    left += 1;
  }
  while (left < right && heights[right] <= heights[right - 1]) {
    right -= 1;
  }
  const level = Math.min(heights[left] ?? 0, heights[right] ?? 0);
  let water = 0;
  for (let i = left; i <= right; i += 1) {
    water += Math.max(0, level - heights[i]);
  }
  return water;
}
