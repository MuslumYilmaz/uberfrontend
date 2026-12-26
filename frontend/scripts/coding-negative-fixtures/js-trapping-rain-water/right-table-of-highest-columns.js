// Right: a table answers "how high is the highest column from here to there". It reads the list only once.
export default function waterAfterRain(heights) {
  const rows = [Array.from(heights)];
  for (let size = 1; size * 2 <= heights.length; size *= 2) {
    const below = rows[rows.length - 1];
    rows.push(below.slice(size).map((height, i) => Math.max(height, below[i])));
  }
  const highest = (from, to) => {
    const row = Math.floor(Math.log2(to - from + 1));
    return Math.max(rows[row][from], rows[row][to - 2 ** row + 1]);
  };
  return rows[0].reduce(
    (water, height, i) => water + Math.min(highest(0, i), highest(i, heights.length - 1)) - height,
    0,
  );
}
