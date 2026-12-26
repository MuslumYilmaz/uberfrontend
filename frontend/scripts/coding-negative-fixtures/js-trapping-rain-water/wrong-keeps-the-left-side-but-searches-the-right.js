// Wrong: keeps the highest column on the left, but looks for the one on the right again for every column.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  let highestLeft = 0;
  let water = 0;
  for (let i = 0; i < heights.length; i += 1) {
    highestLeft = Math.max(highestLeft, heights[i]);
    let highestRight = 0;
    for (let j = i; j < heights.length && highestRight < highestLeft; j += 1) {
      highestRight = Math.max(highestRight, heights[j]);
    }
    water += Math.min(highestLeft, highestRight) - heights[i];
  }
  return water;
}
