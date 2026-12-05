// Wrong: returns the middle index as soon as it matches, so a repeated value may come back at any of its positions.
// Fails: returns the first occurrence when values repeat
// Fails: agrees with a brute-force model on generated inputs
// Fails: halves the search on an array full of repeated values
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
  let high = sorted.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] === target) {
      return mid;
    }
    if (sorted[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -1;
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
