// Right: makes a copy with `structuredClone` and takes the columns out of the copy.
export default function waterAfterRain(heights) {
  const columns = structuredClone(heights);
  const fromRight = [];
  while (columns.length > 0) {
    const height = columns.pop();
    fromRight.push(Math.max(height, fromRight.at(-1) ?? 0));
  }
  let highestLeft = 0;
  let water = 0;
  for (const height of heights) {
    highestLeft = Math.max(highestLeft, height);
    water += Math.min(highestLeft, fromRight.pop()) - height;
  }
  return water;
}
