// Wrong: puts a column of height 0 at the end of the caller's list so that the stack is always emptied.
// Fails: leaves the list of heights as it was
export default function waterAfterRain(heights) {
  heights.push(0);
  const open = [];
  let water = 0;
  for (let right = 0; right < heights.length; right += 1) {
    let filled = 0;
    while (open.length > 0) {
      const left = open[open.length - 1];
      const level = Math.min(heights[left], heights[right]);
      water += (level - filled) * (right - left - 1);
      filled = level;
      if (heights[left] > heights[right]) {
        break;
      }
      open.pop();
    }
    open.push(right);
  }
  return water;
}
