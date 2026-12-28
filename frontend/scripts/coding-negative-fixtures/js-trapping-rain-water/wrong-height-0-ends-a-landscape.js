// Wrong: takes a column of height 0 as a gap where the water runs off.
// Fails: counts the water on columns of height 0
export default function waterAfterRain(heights) {
  const fill = (part) => {
    let left = 0;
    let right = part.length - 1;
    let highestLeft = 0;
    let highestRight = 0;
    let water = 0;
    while (left <= right) {
      highestLeft = Math.max(highestLeft, part[left]);
      highestRight = Math.max(highestRight, part[right]);
      if (highestLeft <= highestRight) {
        water += highestLeft - part[left];
        left += 1;
      } else {
        water += highestRight - part[right];
        right -= 1;
      }
    }
    return water;
  };
  let water = 0;
  let part = [];
  for (const height of heights) {
    if (height === 0) {
      water += fill(part);
      part = [];
    } else {
      part.push(height);
    }
  }
  return water + fill(part);
}
