// Wrong: returns the water of the largest dip instead of all dips together.
// Fails: adds up several dips of different depth
export default function waterAfterRain(heights) {
  const highestRight = [];
  let highest = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let highestLeft = 0;
  let current = 0;
  let largest = 0;
  heights.forEach((height, i) => {
    highestLeft = Math.max(highestLeft, height);
    const amount = Math.min(highestLeft, highestRight[i]) - height;
    current = amount > 0 ? current + amount : 0;
    largest = Math.max(largest, current);
  });
  return largest;
}
