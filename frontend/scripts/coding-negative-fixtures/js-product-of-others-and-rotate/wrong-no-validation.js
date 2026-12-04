// Wrong: skips the input checks, so a string element, NaN or a decimal k is processed instead of throwing a TypeError.
// Fails: productOfOthers throws a TypeError for a non-array or a bad element anywhere
// Fails: rotate throws a TypeError for a bad array, a bad element or a k that is not an integer
// Fails: rotateInPlace throws a TypeError before changing anything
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
  nums = Array.from(nums ?? [], Number);
  const result = new Array(nums.length).fill(1);
  let before = 1;
  for (let i = 0; i < nums.length; i++) {
    result[i] = before;
    before *= nums[i];
  }
  let after = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    result[i] *= after;
    after *= nums[i];
  }
  return result;
}

function rotate(nums, k) {
  nums = Array.from(nums ?? [], Number);
  k = Math.trunc(Number(k) || 0);
  const shift = normalizeShift(k, nums.length);
  return [...nums.slice(nums.length - shift), ...nums.slice(0, nums.length - shift)];
}

function reverseRange(nums, from, to) {
  while (from < to) {
    [nums[from], nums[to]] = [nums[to], nums[from]];
    from++;
    to--;
  }
}

function rotateInPlace(nums, k) {
  k = Math.trunc(Number(k) || 0);
  if (!Array.isArray(nums)) {
    return Array.from(nums ?? [], Number);
  }
  const shift = normalizeShift(k, nums.length);
  reverseRange(nums, 0, nums.length - 1);
  reverseRange(nums, 0, shift - 1);
  reverseRange(nums, shift, nums.length - 1);
  return nums;
}

const arrays = { productOfOthers, rotate, rotateInPlace };
export default arrays;
