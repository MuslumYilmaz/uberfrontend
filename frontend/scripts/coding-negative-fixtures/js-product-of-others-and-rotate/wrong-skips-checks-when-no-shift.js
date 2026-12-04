// Wrong: rotate and rotateInPlace return early when the shift works out to 0, before checking the elements.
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
  assertShift(k, 'rotate');
  if (!Array.isArray(nums)) {
    throw new TypeError('rotate expects an array');
  }
  const shift = normalizeShift(k, nums.length);
  if (shift === 0) {
    return nums.slice();
  }
  assertNumbers(nums, 'rotate');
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
  assertShift(k, 'rotateInPlace');
  if (!Array.isArray(nums)) {
    throw new TypeError('rotateInPlace expects an array');
  }
  const shift = normalizeShift(k, nums.length);
  if (shift === 0) {
    return nums;
  }
  assertNumbers(nums, 'rotateInPlace');
  reverseRange(nums, 0, nums.length - 1);
  reverseRange(nums, 0, shift - 1);
  reverseRange(nums, shift, nums.length - 1);
  return nums;
}

const arrays = { productOfOthers, rotate, rotateInPlace };
export default arrays;
