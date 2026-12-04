// Wrong: rotateInPlace rotates first and checks the elements afterwards, restoring a backup copy when the check fails.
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
  if (!Array.isArray(nums)) {
    throw new TypeError('rotateInPlace expects an array');
  }
  assertShift(k, 'rotateInPlace');
  const backup = nums.slice();
  const shift = normalizeShift(k, nums.length);
  reverseRange(nums, 0, nums.length - 1);
  reverseRange(nums, 0, shift - 1);
  reverseRange(nums, shift, nums.length - 1);
  try {
    assertNumbers(nums, 'rotateInPlace');
  } catch (error) {
    for (let i = 0; i < backup.length; i++) {
      nums[i] = backup[i];
    }
    throw error;
  }
  return nums;
}

const arrays = { productOfOthers, rotate, rotateInPlace };
export default arrays;
