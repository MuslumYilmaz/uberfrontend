// Wrong: advances mid after swapping a 2 to the high end, so the swapped-in value is never examined.
// Fails: sorts an array of 0s, 1s and 2s
// Fails: sortThreeValues agrees with a brute-force model on generated inputs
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

function assertThreeValues(nums) {
  if (!Array.isArray(nums)) {
    throw new TypeError('sortThreeValues expects an array');
  }
  for (const value of nums) {
    if (value !== 0 && value !== 1 && value !== 2) {
      throw new TypeError('sortThreeValues expects only the values 0, 1 and 2');
    }
  }
}

function secondLargest(nums) {
  assertNumbers(nums, 'secondLargest');
  const distinct = [...new Set(nums)].sort((a, b) => b - a);
  return distinct.length >= 2 ? distinct[1] : null;
}

function equalSumSplitIndex(nums) {
  assertNumbers(nums, 'equalSumSplitIndex');
  const prefix = [0];
  for (const value of nums) {
    prefix.push(prefix[prefix.length - 1] + value);
  }
  const total = prefix[nums.length];
  for (let i = 1; i < nums.length; i++) {
    if (prefix[i] * 2 === total) {
      return i;
    }
  }
  return -1;
}

function sortThreeValues(nums) {
  assertThreeValues(nums);
  const out = [...nums];
  let low = 0;
  let mid = 0;
  let high = out.length - 1;
  while (mid <= high) {
    if (out[mid] === 0) {
      [out[low], out[mid]] = [out[mid], out[low]];
      low++;
      mid++;
    } else if (out[mid] === 2) {
      [out[mid], out[high]] = [out[high], out[mid]];
      high--;
      mid++;
    } else {
      mid++;
    }
  }
  return out;
}

const warmUps = { secondLargest, equalSumSplitIndex, sortThreeValues };
export default warmUps;
