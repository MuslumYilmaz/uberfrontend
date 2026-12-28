// Right: the two lists with `map` and `reduceRight`, without a loop of its own.
export default function waterAfterRain(heights) {
  const highestSoFar = () => {
    let highest = 0;
    return (height) => (highest = Math.max(highest, height));
  };
  const highestLeft = heights.map(highestSoFar());
  const highestRight = [...heights].reverse().map(highestSoFar()).reverse();
  return heights.reduce((water, height, i) => water + Math.min(highestLeft[i], highestRight[i]) - height, 0);
}
