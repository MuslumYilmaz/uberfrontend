// Right: keeps the highest columns in typed arrays that are large enough for every allowed height.
export default function waterAfterRain(heights) {
  const columns = Int32Array.from(heights);
  const highestRight = new Int32Array(columns.length + 1);
  for (let i = columns.length - 1; i >= 0; i -= 1) {
    highestRight[i] = Math.max(columns[i], highestRight[i + 1]);
  }
  let highestLeft = 0;
  let water = 0;
  for (let i = 0; i < columns.length; i += 1) {
    highestLeft = Math.max(highestLeft, columns[i]);
    water += Math.min(highestLeft, highestRight[i]) - columns[i];
  }
  return water;
}
