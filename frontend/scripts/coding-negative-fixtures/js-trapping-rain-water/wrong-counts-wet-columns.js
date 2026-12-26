// Wrong: counts the columns that hold water, not the blocks of water.
// Fails: counts the water in one dip
// Fails: counts the water on columns of height 0
// Fails: adds up several dips of different depth
export default function waterAfterRain(heights) {
  const highestRight = [];
  let highest = 0;
  for (let i = heights.length - 1; i >= 0; i -= 1) {
    highest = Math.max(highest, heights[i]);
    highestRight[i] = highest;
  }
  let highestLeft = 0;
  let wet = 0;
  heights.forEach((height, i) => {
    highestLeft = Math.max(highestLeft, height);
    if (Math.min(highestLeft, highestRight[i]) > height) {
      wet += 1;
    }
  });
  return wet;
}
