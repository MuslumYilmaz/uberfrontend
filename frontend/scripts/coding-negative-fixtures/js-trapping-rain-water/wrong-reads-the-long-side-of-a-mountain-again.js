// Wrong: reads far more often than the list is long when the highest column stands in the middle. Its side is read again for each column.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  const count = heights.length;
  if (count < 3) return 0;

  // Start at the lower end of the landscape.
  const forward = heights[0] <= heights[count - 1];
  const at = (k) => heights[forward ? k : count - 1 - k];

  let water = 0;
  let i = 0;
  while (i < count - 1) {
    const wall = at(i);
    let end = i + 1;
    let best = i + 1;

    // Look for the next column that is at least as high, and remember the highest one on the way.
    while (end < count && at(end) < wall) {
      if (at(end) >= at(best)) best = end;
      end += 1;
    }
    if (end === count) end = best;

    const level = Math.min(wall, at(end));
    for (let k = i + 1; k < end; k += 1) water += level - at(k);
    i = end;
  }
  return water;
}
