// Right: zero counting with a safe division, index mapping and cycle juggling.
function assertNumbers(nums, name) {
  if (!Array.isArray(nums)) {
    throw new TypeError(`${name} expects an array of numbers`);
  }
  for (const value of nums) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new TypeError(`${name} expects every element to be a finite number`);
    }
  }
}

function assertShift(k, name) {
  if (typeof k !== 'number' || !Number.isInteger(k)) {
    throw new TypeError(`${name} expects k to be an integer`);
  }
}

function normalizeShift(k, length) {
  return length === 0 ? 0 : ((k % length) + length) % length;
}

function productOfOthers(nums) {
  assertNumbers(nums, 'productOfOthers');
  let zeros = 0;
  let productOfNonZeros = 1;
  for (const value of nums) {
    if (value === 0) {
      zeros++;
    } else {
      productOfNonZeros *= value;
    }
  }
  return nums.map((value) => {
    if (zeros > 1) {
      return 0;
    }
    if (zeros === 1) {
      return value === 0 ? productOfNonZeros : 0;
    }
    return productOfNonZeros / value;
  });
}

function rotate(nums, k) {
  assertNumbers(nums, 'rotate');
  assertShift(k, 'rotate');
  const shift = normalizeShift(k, nums.length);
  const result = new Array(nums.length);
  for (let i = 0; i < nums.length; i++) {
    result[(i + shift) % nums.length] = nums[i];
  }
  return result;
}

function rotateInPlace(nums, k) {
  assertNumbers(nums, 'rotateInPlace');
  assertShift(k, 'rotateInPlace');
  const n = nums.length;
  const shift = normalizeShift(k, n);
  if (shift === 0) {
    return nums;
  }
  let moved = 0;
  for (let start = 0; moved < n; start++) {
    let current = start;
    let carried = nums[start];
    do {
      const next = (current + shift) % n;
      const displaced = nums[next];
      nums[next] = carried;
      carried = displaced;
      current = next;
      moved++;
    } while (current !== start);
  }
  return nums;
}

const arrays = { productOfOthers, rotate, rotateInPlace };
export default arrays;
