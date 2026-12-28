// Wrong: fills from each peak only to the next one. A low peak splits a wide dip.
// Fails: handles a column in the middle of a wide dip
// Fails: counts the water in longer landscapes
export default function waterAfterRain(heights) {
  const peaks = [];
  for (let i = 0; i < heights.length; i += 1) {
    const before = i === 0 ? -1 : heights[i - 1];
    const after = i === heights.length - 1 ? -1 : heights[i + 1];
    if (heights[i] >= before && heights[i] >= after) {
      peaks.push(i);
    }
  }
  let water = 0;
  for (let p = 1; p < peaks.length; p += 1) {
    const level = Math.min(heights[peaks[p - 1]], heights[peaks[p]]);
    for (let i = peaks[p - 1] + 1; i < peaks[p]; i += 1) {
      water += Math.max(0, level - heights[i]);
    }
  }
  return water;
}
