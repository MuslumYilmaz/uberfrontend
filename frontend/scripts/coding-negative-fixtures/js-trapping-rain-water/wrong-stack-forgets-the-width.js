// Wrong: the stack adds the height of each layer once and forgets how wide the layer is.
// Fails: handles columns of the same height side by side
export default function waterAfterRain(heights) {
  const open = [];
  let water = 0;
  for (let right = 0; right < heights.length; right += 1) {
    while (open.length > 0 && heights[right] > heights[open[open.length - 1]]) {
      const floor = heights[open.pop()];
      if (open.length === 0) {
        break;
      }
      const left = open[open.length - 1];
      water += Math.min(heights[left], heights[right]) - floor;
    }
    open.push(right);
  }
  return water;
}
