// Wrong: calls itself for every column, and a very long list needs more nested calls than the engine allows.
// Fails: handles 200,000 columns and a total in the billions
export default function waterAfterRain(heights) {
  const next = (left, right, highestLeft, highestRight) => {
    if (left > right) {
      return 0;
    }
    const newLeft = Math.max(highestLeft, heights[left]);
    const newRight = Math.max(highestRight, heights[right]);
    return newLeft <= newRight
      ? newLeft - heights[left] + next(left + 1, right, newLeft, newRight)
      : newRight - heights[right] + next(left, right - 1, newLeft, newRight);
  };
  return next(0, heights.length - 1, 0, 0);
}
