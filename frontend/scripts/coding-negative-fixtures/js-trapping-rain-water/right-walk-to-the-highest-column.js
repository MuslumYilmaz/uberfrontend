// Right: finds the highest column first and then walks to it from both ends. No extra list, two passes.
export default function waterAfterRain(heights) {
  let top = 0;
  heights.forEach((height, i) => {
    if (height > heights[top]) {
      top = i;
    }
  });

  let water = 0;
  let highest = 0;
  for (let i = 0; i < top; i += 1) {
    highest = Math.max(highest, heights[i]);
    water += highest - heights[i];
  }
  highest = 0;
  for (let i = heights.length - 1; i > top; i -= 1) {
    highest = Math.max(highest, heights[i]);
    water += highest - heights[i];
  }
  return water;
}
