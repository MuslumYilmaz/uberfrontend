// Wrong: takes the columns out that are not higher than both of their neighbours, round after round, until nothing
// changes. The totals are right, but in a wide valley every round finds only the lowest columns.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  let sides = heights.map((_, i) => i);
  let size = -1;
  while (sides.length !== size) {
    size = sides.length;
    sides = sides.filter((at, k, all) => {
      if (k === 0 || k === all.length - 1) return true;
      return heights[at] > heights[all[k - 1]] || heights[at] > heights[all[k + 1]];
    });
  }
  let water = 0;
  for (let k = 1; k < sides.length; k += 1) {
    const level = Math.min(heights[sides[k - 1]], heights[sides[k]]);
    for (let i = sides[k - 1] + 1; i < sides[k]; i += 1) water += level - heights[i];
  }
  return water;
}
