// Wrong: adds up the water level of every column and forgets to take away the stone below it.
// Fails: counts the water in one dip
// Fails: adds up several dips of different depth
export default function waterAfterRain(heights) {
  const highestRight = [];
  let highest = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let highestLeft = 0;
  let water = 0;
  heights.forEach((height, i) => {
    highestLeft = Math.max(highestLeft, height);
    const level = Math.min(highestLeft, highestRight[i]);
    if (level > height) {
      water += level;
    }
  });
  return water;
}
