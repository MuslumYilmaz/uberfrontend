// Right: looks only at the columns before and after a column, leaves both ends out and never adds less than 0.
export default function waterAfterRain(heights) {
  if (heights.length < 3) {
    return 0;
  }
  const last = heights.length - 1;
  const before = [0];
  const after = [];
  after[last] = 0;
  for (let i = 1; i <= last; i += 1) {
    before[i] = Math.max(before[i - 1], heights[i - 1]);
  }
  for (let i = last - 1; i >= 0; i -= 1) {
    after[i] = Math.max(after[i + 1], heights[i + 1]);
  }
  let water = 0;
  for (let i = 1; i < last; i += 1) {
    const level = Math.min(before[i], after[i]);
    if (level > heights[i]) {
      water += level - heights[i];
    }
  }
  return water;
}
