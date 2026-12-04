// Wrong: skips the input checks, so a string target or a negative n is searched instead of throwing a TypeError.
// Fails: throws a TypeError for input that is not an array, a number or a safe count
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
  if (!Array.isArray(sorted)) {
    return -1;
  }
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
  if (!Array.isArray(rotated)) {
    return -1;
  }
  let low = 0;
  let high = rotated.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (rotated[mid] === target) {
      return mid;
    }
    if (rotated[low] <= rotated[mid]) {
      if (rotated[low] <= target && target < rotated[mid]) {
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    } else if (rotated[mid] < target && target <= rotated[high]) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -1;
}

function integerSqrt(n) {
  n = Math.floor(Math.abs(Number(n))) || 0;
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
