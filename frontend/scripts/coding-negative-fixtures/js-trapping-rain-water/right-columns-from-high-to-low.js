// Right: sorts the positions by height and lets the landscape grow from the highest column to both sides.
export default function waterAfterRain(heights) {
  const order = [...heights.keys()].sort((a, b) => heights[b] - heights[a]);
  if (order.length === 0) {
    return 0;
  }
  let first = order[0];
  let last = order[0];
  let filled = heights[order[0]];
  for (const i of order) {
    if (i < first) {
      filled += (first - i) * heights[i];
      first = i;
    } else if (i > last) {
      filled += (i - last) * heights[i];
      last = i;
    }
  }
  const ground = heights.slice(first, last + 1).reduce((sum, height) => sum + height, 0);
  return filled - ground;
}
