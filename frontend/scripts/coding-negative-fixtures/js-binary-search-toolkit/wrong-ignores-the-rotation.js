// Wrong: runs an ordinary binary search on the rotated array, which only works when the rotation happens to keep the target's half in order.
// Fails: handles decimals and negative numbers
// Fails: searches a rotated sorted array
// Fails: handles a million-element array
// Fails: agrees with a brute-force model on generated inputs
// Fails: halves the search instead of scanning
// Fails: finds infinite targets, which are numbers
function assertArray(values, name) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${name} expects an array`);
  }
}

function assertNumber(value, name) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new TypeError(`${name} expects a number to search for`);
  }
}

function assertSafeCount(n, name) {
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new TypeError(`${name} expects a non-negative safe integer`);
  }
}

function binarySearch(sorted, target) {
  assertArray(sorted, 'binarySearch');
  assertNumber(target, 'binarySearch');
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] < target) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low < sorted.length && sorted[low] === target ? low : -1;
}

function searchRotated(rotated, target) {
  assertArray(rotated, 'searchRotated');
  assertNumber(target, 'searchRotated');
  let low = 0;
  let high = rotated.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (rotated[mid] === target) {
      return mid;
    }
    if (rotated[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -1;
}

function integerSqrt(n) {
  assertSafeCount(n, 'integerSqrt');
  let low = 0;
  let high = Math.min(n, 94906266);
  while (low < high) {
    const mid = Math.floor((low + high + 1) / 2);
    if (mid * mid <= n) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return low;
}

const search = { binarySearch, searchRotated, integerSqrt };
export default search;
