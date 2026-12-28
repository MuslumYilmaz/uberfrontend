// Right: writes down all squares first and multiplies the ones that the time needs.
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  const squares = [{ steps: 1, value: BigInt(seed) % size }];
  while (squares.at(-1).steps * 2 <= time) {
    const { steps, value } = squares.at(-1);
    squares.push({ steps: steps * 2, value: (value * value) % size });
  }

  let left = time;
  let star = 1n % size;
  while (squares.length > 0) {
    const { steps, value } = squares.pop();
    if (steps > left) continue;
    left -= steps;
    star = (star * value) % size;
  }
  return Number(star);
}
