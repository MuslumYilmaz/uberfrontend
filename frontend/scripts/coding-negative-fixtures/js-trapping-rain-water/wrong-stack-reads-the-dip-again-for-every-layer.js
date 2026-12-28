// Wrong: the stack is right, but for every layer it goes over all columns between the two sides. The totals are right,
// but a wide valley is read again and again.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  const levels = [...heights];
  const open = [];
  for (let right = 0; right < heights.length; right += 1) {
    while (open.length > 0) {
      const left = open[open.length - 1];
      const level = Math.min(heights[left], heights[right]);
      for (let i = left + 1; i < right; i += 1) {
        if (heights[i] < level) levels[i] = Math.max(levels[i], level);
      }
      if (heights[left] > heights[right]) break;
      open.pop();
    }
    open.push(right);
  }
  return levels.reduce((water, level, i) => water + level - heights[i], 0);
}
