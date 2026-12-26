// Right: var, function and BigInt calls instead of literals.
export default function starNumber(seed, time, count) {
  var ZERO = BigInt(0);
  var ONE = BigInt(1);
  var TWO = BigInt(2);
  var size = BigInt(count);
  var factor = BigInt(seed) % size;
  var rest = BigInt(time);
  var result = ONE % size;
  for (; rest > ZERO; rest = rest / TWO) {
    if (rest % TWO === ONE) {
      result = (result * factor) % size;
    }
    factor = (factor * factor) % size;
  }
  return parseInt(result.toString(), 10);
}
