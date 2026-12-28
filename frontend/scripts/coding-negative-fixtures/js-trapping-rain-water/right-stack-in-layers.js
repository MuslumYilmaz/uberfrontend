// Right: the third approach of the page, a stack that fills the dips in layers.
export default function waterAfterRain(heights) {
  // Positions of columns that can still be the left side of a dip.
  const open = [];
  let water = 0;

  for (let right = 0; right < heights.length; right += 1) {
    // How high the dip next to this column is filled so far.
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
