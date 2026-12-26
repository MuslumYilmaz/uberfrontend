// Wrong: sorts the list to find the highest column, so the order of the columns is lost, for the caller too.
// Fails: leaves the list of heights as it was
// Fails: counts the water when one side of the dip is higher
export default function waterAfterRain(heights) {
  const highest = heights.sort((a, b) => b - a)[0] ?? 0;
  let water = 0;
  let highestLeft = 0;
  for (const height of heights) {
    highestLeft = Math.max(highestLeft, height);
    water += Math.min(highest, highestLeft) - height;
  }
  return water;
}
