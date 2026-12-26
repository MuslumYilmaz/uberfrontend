// Right: adds up the total as a BigInt and returns it as a number.
export default function waterAfterRain(heights) {
  const fromRight = [...heights]
    .reduceRight((levels, height) => {
      levels.push(Math.max(height, levels.length ? levels[levels.length - 1] : 0));
      return levels;
    }, [])
    .reverse();
  let left = 0;
  const total = heights.reduce((sum, height, i) => {
    left = Math.max(left, height);
    return sum + BigInt(Math.min(left, fromRight[i]) - height);
  }, 0n);
  return Number(total);
}
