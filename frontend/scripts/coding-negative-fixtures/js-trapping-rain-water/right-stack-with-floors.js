// Right: the usual stack version, which takes the floor of a dip off the stack before it looks at the left side.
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
      water += (Math.min(heights[left], heights[right]) - heights[floor]) * (right - left - 1);
    }
    open.push(right);
  }
  return water;
}
