// Wrong: answers another question: which two columns hold the most water when all the others are gone.
// Fails: counts the water in one dip
// Fails: adds up several dips of different depth
export default function waterAfterRain(heights) {
  let left = 0;
  let right = heights.length - 1;
  let most = 0;
  while (left < right) {
    most = Math.max(most, Math.min(heights[left], heights[right]) * (right - left - 1));
    if (heights[left] < heights[right]) {
      left += 1;
    } else {
      right -= 1;
    }
  }
  return most;
}
