// Wrong: takes the outer columns out of the list, so the caller is left with an empty one.
// Fails: leaves the list of heights as it was
export default function waterAfterRain(heights) {
  let highestLeft = 0;
  let highestRight = 0;
  let water = 0;
  while (heights.length > 0) {
    if (highestLeft <= highestRight) {
      const height = heights.shift();
      highestLeft = Math.max(highestLeft, height);
      water += Math.max(0, highestLeft - height);
    } else {
      const height = heights.pop();
      highestRight = Math.max(highestRight, height);
      water += Math.max(0, highestRight - height);
    }
  }
  return water;
}
