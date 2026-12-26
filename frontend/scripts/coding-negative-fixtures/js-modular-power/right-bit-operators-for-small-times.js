// Right: bit operators where the time has at most 31 binary digits, and a division above that.
export default function starNumber(seed, time, count) {
  const size = BigInt(count);
  let factor = BigInt(seed) % size;
  let result = 1n % size;
  while (time > 0) {
    const small = time < 2 ** 31;
    if (small ? time & 1 : time % 2) result = (result * factor) % size;
    factor = (factor * factor) % size;
    time = small ? time >> 1 : Math.floor(time / 2);
  }
  return Number(result);
}
