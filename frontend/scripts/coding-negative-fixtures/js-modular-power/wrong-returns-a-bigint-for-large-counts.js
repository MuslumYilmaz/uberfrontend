// Wrong: Numbers for a small count, but a BigInt comes back for a large one.
// Fails: returns a value of type number every time
export default function starNumber(seed, time, count) {
  const power = (base, times, size, one, two) => {
    let factor = base % size;
    let result = one % size;
    while (times > 0) {
      if (times % 2 === 1) result = (result * factor) % size;
      factor = factor ** two % size;
      times = Math.floor(times / 2);
    }
    return result;
  };
  if (count <= 94906266) return power(seed, time, count, 1, 2);
  return power(BigInt(seed), time, BigInt(count), 1n, 2n);
}
