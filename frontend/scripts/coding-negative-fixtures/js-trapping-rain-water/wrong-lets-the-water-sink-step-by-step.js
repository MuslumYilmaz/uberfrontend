// Wrong: starts with a full landscape and lets the water sink until nothing moves. The totals are right, but a long
// list needs far too many rounds.
// Fails: does not read the whole list again for each column
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  const last = heights.length - 1;
  const levels = heights.map((height, i) => (i === 0 || i === last ? height : Infinity));
  let moved = true;
  while (moved) {
    moved = false;
    for (let i = 1; i < last; i += 1) {
      const level = Math.max(heights[i], Math.min(levels[i], Math.max(heights[i], levels[i - 1]), Math.max(heights[i], levels[i + 1])));
      if (level !== levels[i]) {
        levels[i] = level;
        moved = true;
      }
    }
  }
  return levels.reduce((water, level, i) => water + level - heights[i], 0);
}
