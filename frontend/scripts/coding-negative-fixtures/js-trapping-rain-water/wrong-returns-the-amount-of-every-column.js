// Wrong: returns a list with the water on every column instead of the total.
// Fails: counts the water in one dip
// Fails: returns 0 for fewer than three columns
export default function waterAfterRain(heights) {
  const highestRight = [];
  let highest = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let highestLeft = 0;
  return heights.map((height, i) => {
    highestLeft = Math.max(highestLeft, height);
    return Math.min(highestLeft, highestRight[i]) - height;
  });
}
