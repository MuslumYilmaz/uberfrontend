// Wrong: a `Uint16Array` holds only numbers up to 65,535, and a column can be higher.
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  const highestRight = new Uint16Array(heights.length);
  let highest = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let highestLeft = 0;
  let water = 0;
  heights.forEach((height, i) => {
    highestLeft = Math.max(highestLeft, height);
    water += Math.max(0, Math.min(highestLeft, highestRight[i]) - height);
  });
  return water;
}
