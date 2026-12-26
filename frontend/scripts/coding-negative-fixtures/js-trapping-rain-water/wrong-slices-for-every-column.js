// Wrong: cuts out both sides again for every column. The totals are right, but it is too slow.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  return heights.reduce((water, height, i) => {
    const highestLeft = Math.max(...heights.slice(0, i + 1));
    const highestRight = Math.max(...heights.slice(i));
    return water + Math.min(highestLeft, highestRight) - height;
  }, 0);
}
