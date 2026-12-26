// Right: splits the list in the middle and gives each half the highest column that stands outside of it.
export default function waterAfterRain(heights) {
  const highestIn = (from, to) => {
    let highest = 0;
    for (let i = from; i < to; i += 1) {
      highest = Math.max(highest, heights[i]);
    }
    return highest;
  };
  const fill = (from, to, highestLeft, highestRight) => {
    if (to - from <= 0) {
      return 0;
    }
    if (to - from === 1) {
      return Math.max(0, Math.min(highestLeft, highestRight) - heights[from]);
    }
    const middle = (from + to) >> 1;
    return (
      fill(from, middle, highestLeft, Math.max(highestRight, highestIn(middle, to))) +
      fill(middle, to, Math.max(highestLeft, highestIn(from, middle)), highestRight)
    );
  };
  return fill(0, heights.length, 0, 0);
}
