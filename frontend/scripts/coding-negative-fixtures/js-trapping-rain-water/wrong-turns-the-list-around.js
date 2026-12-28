// Wrong: turns the list around for the second pass and leaves it that way.
// Fails: leaves the list of heights as it was
export default function waterAfterRain(heights) {
  const highestSoFar = () => {
    let highest = 0;
    return heights.map((height) => {
      highest = Math.max(highest, height);
      return highest;
    });
  };
  const highestLeft = highestSoFar();
  heights.reverse();
  const highestRight = highestSoFar();
  const last = heights.length - 1;
  let water = 0;
  heights.forEach((height, i) => {
    water += Math.min(highestLeft[last - i], highestRight[i]) - height;
  });
  return water;
}
