// Wrong: takes the highest column on the left, but the highest column of the whole list for the right side.
// Fails: counts the water when one side of the dip is higher
// Fails: lets the water run off at both ends
// Fails: handles a column in the middle of a wide dip
export default function waterAfterRain(heights) {
  let highest = 0;
  for (const height of heights) {
    highest = Math.max(highest, height);
  }
  let highestLeft = 0;
  let water = 0;
  for (const height of heights) {
    highestLeft = Math.max(highestLeft, height);
    water += Math.min(highestLeft, highest) - height;
  }
  return water;
}
