// Right: an explicit suffix array for the products, and a copy-and-write-back rotation (allowed for rotate; rotateInPlace still uses reversals).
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
  const suffix = new Array(nums.length + 1).fill(1);
  for (let i = nums.length - 1; i >= 0; i--) {
    suffix[i] = suffix[i + 1] * nums[i];
  }
  const result = [];
  let prefix = 1;
  for (let i = 0; i < nums.length; i++) {
    result.push(prefix * suffix[i + 1]);
    prefix *= nums[i];
  }
  return result;
}

function rotate(nums, k) {
  assertNumbers(nums, 'rotate');
  assertShift(k, 'rotate');
  const shift = normalizeShift(k, nums.length);
  return nums.map((_, i) => nums[(i - shift + nums.length) % nums.length]);
}

function rotateInPlace(nums, k) {
  assertNumbers(nums, 'rotateInPlace');
  assertShift(k, 'rotateInPlace');
  const shift = normalizeShift(k, nums.length);
  const reverse = (from, to) => {
    for (; from < to; from++, to--) {
      const held = nums[from];
      nums[from] = nums[to];
      nums[to] = held;
    }
  };
  reverse(0, nums.length - 1);
  reverse(0, shift - 1);
  reverse(shift, nums.length - 1);
  return nums;
}

export default { productOfOthers, rotate, rotateInPlace };
