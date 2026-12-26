// Wrong: goes from left to right and counts a dip only when a column as high as its left side comes.
// Fails: counts the water when one side of the dip is higher
export default function waterAfterRain(heights) {
  let side = 0;
  let open = 0;
  let water = 0;
  for (const height of heights) {
    if (height >= side) {
      water += open;
      open = 0;
      side = height;
    } else {
      open += side - height;
    }
  }
  return water;
}
