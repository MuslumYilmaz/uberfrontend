// Wrong: a side of a dip must be higher than both of its neighbours, so a flat top is never a side.
// Fails: handles columns of the same height side by side
export default function waterAfterRain(heights) {
  const at = (i) => (i < 0 || i >= heights.length ? -1 : heights[i]);
  const peaks = [];
  for (let i = 0; i < heights.length; i += 1) {
    if (heights[i] > at(i - 1) && heights[i] > at(i + 1)) {
      peaks.push(i);
    }
  }
  const highestLeft = new Array(heights.length).fill(0);
  const highestRight = new Array(heights.length).fill(0);
  const isPeak = new Set(peaks);
  for (let i = 1; i < heights.length; i += 1) {
    highestLeft[i] = Math.max(highestLeft[i - 1], isPeak.has(i - 1) ? heights[i - 1] : 0);
  }
  for (let i = heights.length - 2; i >= 0; i -= 1) {
    highestRight[i] = Math.max(highestRight[i + 1], isPeak.has(i + 1) ? heights[i + 1] : 0);
  }
  let water = 0;
  for (let i = 0; i < heights.length; i += 1) {
    water += Math.max(0, Math.min(highestLeft[i], highestRight[i]) - heights[i]);
  }
  return water;
}
