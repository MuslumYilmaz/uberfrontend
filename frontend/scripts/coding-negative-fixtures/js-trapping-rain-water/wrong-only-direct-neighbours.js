// Wrong: compares each column only with the two columns next to it.
// Fails: handles a column in the middle of a wide dip
// Fails: handles columns of the same height side by side
export default function waterAfterRain(heights) {
  let water = 0;
  for (let i = 1; i < heights.length - 1; i += 1) {
    water += Math.max(0, Math.min(heights[i - 1], heights[i + 1]) - heights[i]);
  }
  return water;
}
