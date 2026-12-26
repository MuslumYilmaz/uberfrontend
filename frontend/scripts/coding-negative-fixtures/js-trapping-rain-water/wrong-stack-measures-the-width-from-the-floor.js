// Wrong: the stack measures the width of a layer from its floor and not from the left side of the dip.
// Fails: counts the water in one dip
// Fails: handles a column in the middle of a wide dip
export default function waterAfterRain(heights) {
  const open = [];
  let water = 0;
  for (let right = 0; right < heights.length; right += 1) {
    while (open.length > 0 && heights[right] > heights[open[open.length - 1]]) {
      const floor = open.pop();
      if (open.length === 0) {
        break;
      }
      const left = open[open.length - 1];
      water += (Math.min(heights[left], heights[right]) - heights[floor]) * (right - floor);
    }
    open.push(right);
  }
  return water;
}
