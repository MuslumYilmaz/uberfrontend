// Wrong: normalises with a plain k % n, which stays negative for a negative k.
// Fails: rotates left for a negative k
// Fails: rotateInPlace changes the given array and returns it
// Fails: rotate handles 1,200,000 numbers
// Fails: rotateInPlace handles 1,200,000 numbers
// Fails: rotate agrees with a brute-force model on generated inputs
// Fails: rotateInPlace agrees with a brute-force model on generated inputs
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
  return length === 0 ? 0 : k % length;
}

function productOfOthers(nums) {
  assertNumbers(nums, 'productOfOthers');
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
  assertNumbers(nums, 'rotate');
  assertShift(k, 'rotate');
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
  assertNumbers(nums, 'rotateInPlace');
  assertShift(k, 'rotateInPlace');
  const shift = normalizeShift(k, nums.length);
  reverseRange(nums, 0, nums.length - 1);
  reverseRange(nums, 0, shift - 1);
  reverseRange(nums, shift, nums.length - 1);
  return nums;
}

const arrays = { productOfOthers, rotate, rotateInPlace };
export default arrays;
