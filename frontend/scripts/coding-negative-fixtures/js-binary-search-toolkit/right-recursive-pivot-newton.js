// Right: a recursive lower bound, a pivot-first rotated search and Newton's method with integer division.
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

function firstAtLeast(sorted, target, low, high) {
  if (low >= high) {
    return low;
  }
  const mid = Math.floor((low + high) / 2);
  return sorted[mid] < target ? firstAtLeast(sorted, target, mid + 1, high) : firstAtLeast(sorted, target, low, mid);
}

function binarySearch(sorted, target) {
  assertArray(sorted, 'binarySearch');
  assertNumber(target, 'binarySearch');
  const index = firstAtLeast(sorted, target, 0, sorted.length);
  return index < sorted.length && sorted[index] === target ? index : -1;
}

function pivotOf(rotated) {
  let low = 0;
  let high = rotated.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (rotated[mid] > rotated[high]) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}

function searchRotated(rotated, target) {
  assertArray(rotated, 'searchRotated');
  assertNumber(target, 'searchRotated');
  if (rotated.length === 0) {
    return -1;
  }
  const pivot = pivotOf(rotated);
  let low;
  let high;
  if (pivot === 0 || target < rotated[0]) {
    low = pivot;
    high = rotated.length - 1;
  } else {
    low = 0;
    high = pivot - 1;
  }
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
  if (n < 2) {
    return n;
  }
  let guess = n;
  while (guess * guess > n) {
    guess = Math.floor((guess + Math.floor(n / guess)) / 2);
  }
  return guess;
}

const search = { binarySearch, searchRotated, integerSqrt };
export default search;
