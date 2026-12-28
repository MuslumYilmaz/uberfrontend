// Wrong: goes through the landscape row by row. The totals are right, but high columns make it too slow.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  let water = 0;
  for (let row = 1; ; row += 1) {
    let first = -1;
    let last = -1;
    let ground = 0;
    for (let i = 0; i < heights.length; i += 1) {
      if (heights[i] >= row) {
        if (first === -1) {
          first = i;
        }
        last = i;
        ground += 1;
      }
    }
    if (ground === 0) {
      return water;
    }
    water += last - first + 1 - ground;
  }
}
