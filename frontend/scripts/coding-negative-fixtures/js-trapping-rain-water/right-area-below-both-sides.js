// Right: adds up both running maximums. What they count too much is the highest column, once for every column.
export default function waterAfterRain(heights) {
  const last = heights.length - 1;
  let highestLeft = 0;
  let highestRight = 0;
  let sum = 0;
  for (let i = 0; i <= last; i += 1) {
    highestLeft = Math.max(highestLeft, heights[i]);
    highestRight = Math.max(highestRight, heights[last - i]);
    sum += highestLeft + highestRight - heights[i];
  }
  return sum - highestLeft * heights.length;
}
