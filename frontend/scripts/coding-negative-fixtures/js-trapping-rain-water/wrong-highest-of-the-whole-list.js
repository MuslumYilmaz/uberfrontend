// Wrong: takes the highest column of the whole list as the water level.
// Fails: counts the water when one side of the dip is higher
// Fails: lets the water run off at both ends
// Fails: handles a column in the middle of a wide dip
export default function waterAfterRain(heights) {
  let highest = 0;
  for (const height of heights) {
    highest = Math.max(highest, height);
  }
  let water = 0;
  for (const height of heights) {
    water += highest - height;
  }
  return water;
}
